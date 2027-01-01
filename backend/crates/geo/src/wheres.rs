//! Where things happened (`tokuly.common.v1.Where`): recording it for every
//! domain, and the one path that reads it. Also `WhereService`.
//!
//! Other domains reach this module through [`tokuly_core::wheres`] (they do
//! not depend on this crate) and keep at most the ID of a row. The activity
//! log, which puts things on the map, asks [`Geo::seen_wheres`] and
//! [`Geo::wheres_near`]; its lists of entries that themselves say where
//! somebody was (check-ins, recaps) ask [`Sighted`].
//!
//! Who may have a `Where`, besides its owner:
//! - **what a person put on the map themselves** (a post, a story, a moment, a
//!   check-in, a plan, a stream) belongs to the thing: a place they named goes
//!   to whoever may see the thing, their own position to the friends who may.
//!   Ghost mode is not asked, neither as it was then nor as it is now;
//! - **what Tokuly recorded by itself** (`automatic`: a trip's recap, a region
//!   entered for the first time) follows the live position: whoever sees the
//!   owner on the map now ([`visibility::sees_precisely`]) has all of it, and
//!   nobody else has any. A recap is moreover for those the trip was shared
//!   with. The way along a stream is such a record too: the stream's place is
//!   the stream's, the route on it the trip's.
//!
//! Either is shown only while its thing is: the thing's own domain is asked
//! on every read ([`Geo::with_their_things`]), so what was deleted, taken
//! down or narrowed is off the map before any event about it arrived.
//!
//! A route stops short of the traveller's home and other private places
//! ([`shared_part`]). The recap of a trip towards a hidden destination, or of
//! one that never left private places, is the traveller's alone (`own_only`).
use std::collections::{HashMap, HashSet};

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, Postgres, QueryBuilder};
use tokuly_core::{
    events, geoindex,
    outbound::{self, ActivityAudience, ActivityEntry, ActivityKind, Localized},
    prelude::*,
    takedown,
    wheres::{NamedPlace, ReadNumber, Route, Source, Spot, SubjectKey, Where, Whereabouts},
};
use tokuly_proto::{
    common::SubjectType,
    feed::feed_event::Event as Push,
    geo::{PostedPlace, RemoveWhereRequest, RemoveWhereResponse, WhereService, remove_where_request::Target},
};
use tokuly_social::{graph, sight};

use crate::{
    Geo,
    ctx::{OwnerCtx, TripCtx},
    math::{self, Point},
    state::LiveState,
    trips::TripRow,
    visibility,
};

/// `geo.recap.deleted`: trips' recaps are gone, and with them the entries
/// that show them.
pub const RECAP_DELETED: &str = "geo.recap.deleted";
/// `geo.where.withdrawn`: these `Where`s were deleted. The activity log tells
/// the open maps they may be on.
pub const WHERE_WITHDRAWN: &str = "geo.where.withdrawn";

/// The points left out of a route lie within this distance of it...
pub const ROUTE_TOLERANCE_M: f64 = 20.0;
/// ...unless that leaves more points than this: then the distance grows.
pub const MAX_ROUTE_POINTS: usize = 200;
/// A trip's way is kept in steps of at least this many meters; the steps
/// double with every [`TRAIL_DOUBLES_AFTER`] points, which bounds a day's
/// drive to a few thousand.
const TRAIL_STEP_M: f64 = 25.0;
const TRAIL_DOUBLES_AFTER: f64 = 1000.0;
/// A route shown to others begins and ends at least this far outside the
/// traveller's private places.
const PRIVATE_MARGIN_M: f64 = 200.0;
/// Friends' recaps are listed for this long.
const RECAP_DAYS: i32 = 30;
const MAX_NAME_CHARS: usize = 120;
/// The longest span the map lists (`ListHappenings`).
const MAP_DAYS: i32 = 31;
/// Somebody who loses more of one person's happenings than this at once is
/// told that all of them are gone, and reads again what is left.
const MAX_ONE_BY_ONE: usize = 20;
/// `Where`s named by one [`WHERE_WITHDRAWN`].
const MAX_WITHDRAWN: usize = 500;

/// Payload of [`RECAP_DELETED`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecapDeleted {
    pub owner_id: Uuid,
    pub where_ids: Vec<Uuid>,
}

/// Payload of [`WHERE_WITHDRAWN`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WhereWithdrawn {
    pub owner_id: Uuid,
    pub where_ids: Vec<Uuid>,
}

/// The last point kept of a running trip's way.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct TrailMark {
    pub trip_id: Uuid,
    pub at: Point,
    pub count: u32,
}

/// What a statement that deletes `Where`s returns ([`Gone`]).
macro_rules! gone {
    () => {
        " RETURNING id, owner_id, recap"
    };
}

/// What [`Spot`] holds.
struct Recording {
    source: Source,
    point: Point,
    place: Option<(Option<Uuid>, String)>,
    /// Tokuly recorded it by itself: it follows the live position.
    automatic: bool,
    /// Nobody but the owner has it.
    own_only: bool,
    trip_id: Option<Uuid>,
    route: Option<Route>,
    recap: bool,
    /// The visit a check-in belongs to.
    visit_id: Option<Uuid>,
    at: DateTime<Utc>,
}

impl Recording {
    fn position(point: Point, at: DateTime<Utc>) -> Self {
        Self {
            source: Source::OwnPosition,
            point,
            place: None,
            automatic: false,
            own_only: false,
            trip_id: None,
            route: None,
            recap: false,
            visit_id: None,
            at,
        }
    }
}

/// Simplifies a way to at most [`MAX_ROUTE_POINTS`] points.
pub fn simplified(points: &[Point]) -> Vec<Point> {
    let mut tolerance = ROUTE_TOLERANCE_M;
    loop {
        let line = math::simplify(points, tolerance);
        if line.len() <= MAX_ROUTE_POINTS {
            return line;
        }
        tolerance *= 1.5;
    }
}

/// A kept point of a running trip's way.
#[derive(Debug, Clone, sqlx::FromRow)]
struct TrailPoint {
    at: DateTime<Utc>,
    lat: f64,
    lng: f64,
}

impl TrailPoint {
    fn point(&self) -> Point {
        (self.lat, self.lng)
    }
}

fn route_of(trail: &[TrailPoint]) -> Option<Route> {
    let points = simplified(&trail.iter().map(TrailPoint::point).collect::<Vec<_>>());
    let (started_at, ended_at) = (trail.first()?.at, trail.last()?.at);
    (points.len() >= 2 && started_at < ended_at).then_some(Route { points, started_at, ended_at })
}

/// A place whose address others are not told: its middle and its radius.
type PrivatePlace = (f64, f64, f64);

/// What others may have of a way. It begins once they left the private places it started at and stops before
/// those it led to: a route would tell the address for good.
fn shared_part(trail: &[TrailPoint], private: &[PrivatePlace]) -> Option<Route> {
    let open = |kept: &TrailPoint| {
        private
            .iter()
            .all(|(lat, lng, radius_m)| math::distance((*lat, *lng), kept.point()) > radius_m + PRIVATE_MARGIN_M)
    };
    route_of(&trail[trail.iter().position(open)?..=trail.iter().rposition(open)?])
}

/// South, west, north and east of a point and its route.
fn extent(point: Point, route: Option<&Route>) -> (f64, f64, f64, f64) {
    route
        .into_iter()
        .flat_map(|route| route.points.iter().copied())
        .fold((point.0, point.1, point.0, point.1), |(south, west, north, east), (lat, lng)| {
            (south.min(lat), west.min(lng), north.max(lat), east.max(lng))
        })
}

#[derive(Debug, Clone, sqlx::FromRow)]
struct WhereRow {
    id: Uuid,
    owner_id: Uuid,
    source: i16,
    subject_type: Option<i32>,
    subject_id: Option<Uuid>,
    lat: f64,
    lng: f64,
    place_id: Option<Uuid>,
    place_name: String,
    automatic: bool,
    own_only: bool,
    trip_id: Option<Uuid>,
    /// Who the trip was shared with (empty: all friends).
    trip_shared_with: Option<Vec<Uuid>>,
    trip_hidden: Option<bool>,
    recap: bool,
    route: Option<sqlx::types::Json<Vec<Point>>>,
    route_started_at: Option<DateTime<Utc>>,
    route_ended_at: Option<DateTime<Utc>>,
    at: DateTime<Utc>,
}

/// Columns of [`WhereRow`]; read `FROM` [`WHERES`].
const WHERE_COLUMNS: &str =
    "w.id, w.owner_id, w.source, w.subject_type, w.subject_id, w.lat, w.lng, w.place_id, w.place_name,
    w.automatic, w.own_only, w.trip_id, t.shared_with AS trip_shared_with, t.dest_hidden AS trip_hidden, w.recap,
    w.route, w.route_started_at, w.route_ended_at, w.at";
const WHERES: &str = "geo_wheres w LEFT JOIN geo_trips t ON t.id = w.trip_id";
/// Whether `column` is among the sorted `ids` (`uuid[]`), as an SQL condition.
/// (`width_bucket` is PostgreSQL's binary search: the last of `ids` that is not
/// above `column`. This is asked of thousands of rows a page, and walking
/// through a thousand friends for each was most of its cost.)
fn among_sql(column: &str, ids: &str) -> String {
    format!("(({ids}::uuid[])[width_bucket({column}, {ids}::uuid[])] = {column})")
}

/// [`WhereRow::may_be_had`] as an SQL condition on the row `w`, for a `viewer`
/// other than its owner whose friends are `friends`, `live` those of them they
/// see on the map now ([`Sighted::sorted`]).
fn may_have_sql(viewer: &str, friends: &str, live: &str) -> String {
    format!(
        "(NOT w.own_only AND (w.source = 2 OR (NOT w.automatic AND {friend}) OR (w.automatic AND {seen} AND (NOT w.recap OR EXISTS (
             SELECT 1 FROM geo_trips shared WHERE shared.id = w.trip_id AND NOT shared.dest_hidden
                AND (shared.shared_with = '{{}}' OR {viewer} = ANY(shared.shared_with)))))))",
        friend = among_sql("w.owner_id", friends),
        seen = among_sql("w.owner_id", live),
    )
}

/// What one viewer may know at this moment about where some of their friends
/// were ([`Geo::sighted`]): the rule as a condition for the queries that list
/// entries or count visits, so that what is left out is neither on a page nor
/// in a number.
#[derive(Debug, Clone)]
pub struct Sighted {
    viewer: Option<Uuid>,
    /// Those asked about who are friends of the viewer.
    friends: HashSet<Uuid>,
    /// Those of them whom the viewer sees precisely now.
    live: HashSet<Uuid>,
}

impl Sighted {
    /// The friends, and those seen now, in the order [`among_sql`] needs.
    fn sorted(&self) -> (Vec<Uuid>, Vec<Uuid>) {
        let sorted = |ids: &HashSet<Uuid>| {
            let mut ids: Vec<Uuid> = ids.iter().copied().collect();
            // The order of `uuid` in PostgreSQL too: byte by byte.
            ids.sort_unstable();
            ids
        };
        (sorted(&self.friends), sorted(&self.live))
    }

    /// Whether the viewer sees `friend` on the map now, and so may know where
    /// they have been.
    pub fn sees(&self, friend: Uuid) -> bool {
        self.live.contains(&friend)
    }

    /// Adds `<the viewer may have the Where whose ID is in `column`>`. The
    /// viewer's own are not among them: what lists those does not ask.
    /// (`OFFSET 0`: asked of each row through the primary key, as in [`Geo::visitors`].)
    pub fn push_may_have(&self, query: &mut QueryBuilder<Postgres>, column: &str) {
        let (friends, live) = self.sorted();
        query
            .push("EXISTS (SELECT 1 FROM (SELECT ")
            .push_bind(self.viewer)
            .push("::uuid AS viewer, ")
            .push_bind(friends);
        query
            .push("::uuid[] AS friends, ")
            .push_bind(live)
            .push("::uuid[] AS live) AS sight, geo_wheres w WHERE w.id = ");
        query.push(column).push(format!(
            " AND {} AND (NOT w.recap OR w.at > now() - make_interval(days => {RECAP_DAYS})) OFFSET 0)",
            may_have_sql("sight.viewer", "sight.friends", "sight.live"),
        ));
    }
}

impl WhereRow {
    fn named(&self) -> bool {
        self.source == Source::NamedPlace as i16
    }

    /// Whether the trip it happened on was shared with `viewer`.
    fn on_a_shared_trip(&self, viewer: Option<Uuid>) -> bool {
        self.trip_hidden == Some(false)
            && self
                .trip_shared_with
                .as_ref()
                .is_some_and(|shared| shared.is_empty() || viewer.is_some_and(|viewer| shared.contains(&viewer)))
    }

    /// Whether the viewer may know the trip it happened on, which is a record
    /// of the traveller's way: it follows the live position.
    fn trip_shown(&self, sighted: &Sighted) -> bool {
        sighted.viewer == Some(self.owner_id) || (sighted.sees(self.owner_id) && self.on_a_shared_trip(sighted.viewer))
    }

    /// The rule (see the module documentation).
    fn may_be_had(&self, sighted: &Sighted) -> bool {
        if sighted.viewer == Some(self.owner_id) {
            return true;
        }
        if self.own_only {
            return false;
        }
        self.named()
            || if self.automatic {
                sighted.sees(self.owner_id) && (!self.recap || self.on_a_shared_trip(sighted.viewer))
            } else {
                sighted.friends.contains(&self.owner_id)
            }
    }

    /// As the viewer gets it, who may have it. The trip it happened on and the
    /// way along it are records of the trip: they follow the live position.
    fn shown_to(self, sighted: &Sighted) -> Where {
        let trip_shown = self.trip_shown(sighted);
        Where {
            id: self.id,
            owner_id: self.owner_id,
            subject: self.subject_type.zip(self.subject_id),
            source: if self.named() { Source::NamedPlace } else { Source::OwnPosition },
            point: (self.lat, self.lng),
            place_id: self.place_id,
            place_name: self.place_name,
            route: self
                .route
                .filter(|_| trip_shown)
                .zip(self.route_started_at)
                .zip(self.route_ended_at)
                .map(|((points, started_at), ended_at)| Route { points: points.0, started_at, ended_at }),
            trip_id: self.trip_id.filter(|_| trip_shown),
            recap: self.recap,
            at: self.at,
        }
    }
}

/// What [`Geo::record_position`] records.
pub(crate) struct SaidPosition {
    /// The visit it is a check-in of.
    pub visit_id: Option<Uuid>,
    pub point: Point,
    /// The place as everyone who may have it is told.
    pub place: Option<(Option<Uuid>, String)>,
    /// Tokuly recorded it by itself: it follows the live position.
    pub automatic: bool,
    pub at: DateTime<Utc>,
}

/// What [`Geo::wheres_near`] looks for: the newest first.
#[derive(Debug, Clone)]
pub struct Nearby<'a> {
    /// Friends of the viewer, or the viewer.
    pub owners: &'a [Uuid],
    pub from: DateTime<Utc>,
    pub to: DateTime<Utc>,
    /// South-west and north-east corner.
    pub bounds: Option<(Point, Point)>,
    /// Only what comes after this one (`Where::at`, `Where::id`).
    pub after: Option<(DateTime<Utc>, Uuid)>,
    /// Only those of things of these kinds.
    pub kinds: Option<&'a [i32]>,
    pub limit: i64,
}

/// A page of [`Geo::wheres_near`].
#[derive(Debug)]
pub struct Found {
    pub wheres: Vec<Where>,
    /// Where the next page goes on (`Nearby::after`), when there may be one.
    pub next: Option<(DateTime<Utc>, Uuid)>,
}

/// A trip whose things [`Geo::along_trips`] looks for: the oldest first.
#[derive(Debug, Clone)]
pub struct Stretch {
    pub trip_id: Uuid,
    /// Whose trip it is.
    pub owner_id: Uuid,
    /// Only what comes after this one (`Where::at`, `Where::id`).
    pub after: Option<(DateTime<Utc>, Uuid)>,
}

impl Geo {
    /// What `viewer` (`None`: a visitor) may know right now about where these
    /// people were.
    async fn sight_of(&self, viewer: Option<Uuid>, owners: &[Uuid]) -> AppResult<Sighted> {
        let nobody = Sighted { viewer, friends: HashSet::new(), live: HashSet::new() };
        let Some(id) = viewer.filter(|viewer| owners.iter().any(|owner| owner != viewer)) else { return Ok(nobody) };
        let owners: HashSet<Uuid> = owners.iter().copied().collect();
        let mut friends = graph::friend_ids(&self.core, id).await?;
        friends.retain(|friend| owners.contains(friend));
        let contexts = self.ctx_many(&friends).await?;
        let now = Utc::now();
        let seen = |friend: &Uuid| contexts.get(friend).is_some_and(|ctx| visibility::sees_precisely(ctx, id, now));
        let live = friends.iter().copied().filter(seen).collect();
        Ok(Sighted { friends: friends.into_iter().collect(), live, ..nobody })
    }

    /// Leaves those whose thing `viewer` may see at this moment, as the
    /// domain that has the thing answers. (The owner has their own; a kind
    /// nobody answers for has nothing to be asked about.)
    async fn with_their_things(&self, viewer: Option<Uuid>, mut rows: Vec<WhereRow>) -> AppResult<Vec<WhereRow>> {
        let answered = |kind: i32| {
            let known = buffa::EnumValue::<SubjectType>::from(kind).as_known();
            known.is_some_and(|kind| self.core.subjects.is_registered(kind))
        };
        let things = rows.iter().filter(|row| viewer != Some(row.owner_id));
        let asked: HashSet<sight::Key> =
            things.filter_map(|row| row.subject_type.zip(row.subject_id)).filter(|(kind, _)| answered(*kind)).collect();
        let seen = sight::seen(&self.core, viewer, asked.iter().copied()).await?;
        rows.retain(|row| {
            let thing = row.subject_type.zip(row.subject_id);
            viewer == Some(row.owner_id) || thing.is_none_or(|key| !asked.contains(&key) || seen.contains(&key))
        });
        Ok(rows)
    }

    /// What `viewer` may have of these rows by the rule. The caller makes
    /// sure they may see the things ([`Self::with_their_things`]).
    async fn shown(&self, viewer: Option<Uuid>, rows: Vec<WhereRow>) -> AppResult<Vec<Where>> {
        let owners: Vec<Uuid> = rows.iter().filter(|row| !row.named()).map(|row| row.owner_id).collect();
        let sighted = self.sight_of(viewer, &owners).await?;
        Ok(rows.into_iter().filter(|row| row.may_be_had(&sighted)).map(|row| row.shown_to(&sighted)).collect())
    }

    /// Those of these `Where`s that `viewer` (`None`: a visitor) may have
    /// right now, by ID.
    pub async fn seen_wheres(&self, viewer: Option<Uuid>, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<WhereRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {WHERE_COLUMNS} FROM {WHERES} WHERE w.id = ANY($1)")))
                .bind(ids)
                .fetch_all(&self.core.db)
                .await?;
        let rows = self.with_their_things(viewer, rows).await?;
        Ok(self.shown(viewer, rows).await?.into_iter().map(|place| (place.id, place)).collect())
    }

    /// What `viewer` may have of these owners' `Where`s in a time span and a
    /// viewport, newest first.
    pub async fn wheres_near(&self, viewer: Uuid, query: &Nearby<'_>) -> AppResult<Found> {
        let sighted = self.sighted(viewer, query.owners).await?;
        let (friends, live) = sighted.sorted();
        let (south_west, north_east) = query.bounds.unwrap_or(((-90.0, -180.0), (90.0, 180.0)));
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES}
             WHERE w.owner_id = ANY($2) AND w.at >= $4 AND w.at < $5
               AND (w.owner_id = $1 OR {may_have})
               AND w.south <= $8 AND w.north >= $6
               AND CASE WHEN $7 <= $9 THEN w.west <= $9 AND w.east >= $7 ELSE w.east >= $7 OR w.west <= $9 END
               AND ($10::timestamptz IS NULL OR (w.at, w.id) < ($10, $11))
               AND ($14::int[] IS NULL OR w.subject_type = ANY($14))
             ORDER BY w.at DESC, w.id DESC LIMIT $12",
            may_have = may_have_sql("$1", "$3", "$13"),
        )))
        .bind(viewer)
        .bind(query.owners)
        .bind(friends)
        .bind(query.from)
        .bind(query.to)
        .bind(south_west.0)
        .bind(south_west.1)
        .bind(north_east.0)
        .bind(north_east.1)
        .bind(query.after.map(|(at, _)| at))
        .bind(query.after.map(|(_, id)| id))
        .bind(query.limit)
        .bind(live)
        .bind(query.kinds)
        .fetch_all(&self.core.db)
        .await?;
        let next = rows.last().filter(|_| rows.len() as i64 == query.limit).map(|row| (row.at, row.id));
        let rows = self.with_their_things(Some(viewer), rows).await?;
        let wheres = rows
            .into_iter()
            .filter(|row| row.may_be_had(&sighted))
            .map(|row| row.shown_to(&sighted))
            // A way the viewer does not get brings nothing into the viewport.
            .filter(|place| place.route.is_some() || query.bounds.is_none_or(|bounds| within(bounds, place.point)))
            .collect();
        Ok(Found { wheres, next })
    }

    /// What `viewer` may know right now about where these friends were.
    pub async fn sighted(&self, viewer: Uuid, friends: &[Uuid]) -> AppResult<Sighted> {
        self.sight_of(Some(viewer), friends).await
    }

    /// How often `viewer`, and those of `friends` they may know it of, have
    /// been to each of these places: `(place, visitor, visits)`, most often
    /// first. Stays are recorded by themselves, so they count for whoever sees
    /// the friend on the map now; a visit with a check-in counts for every friend.
    /// (A check-in on its own is a moment and no stay: taken off the map, it counts for nobody else.)
    pub(crate) async fn visitors(
        &self,
        viewer: Uuid,
        friends: &[Uuid],
        place_ids: &[Uuid],
    ) -> AppResult<Vec<(Uuid, Uuid, i64)>> {
        if place_ids.is_empty() {
            return Ok(Vec::new());
        }
        let (friends, live) = self.sighted(viewer, friends).await?.sorted();
        // (`OFFSET 0`: asked of each visit through its index. Without it the
        // planner may read everybody's `Where`s into a hash table instead.)
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT v.place_id, v.user_id, count(*) FROM geo_visits v
             WHERE v.place_id = ANY($1)
               AND (v.user_id = $2 OR ({seen} AND v.departed_at IS DISTINCT FROM v.arrived_at)
                    OR ({friend} AND EXISTS (SELECT 1 FROM geo_wheres w WHERE w.visit_id = v.id AND NOT w.automatic OFFSET 0)))
             GROUP BY v.place_id, v.user_id ORDER BY count(*) DESC, v.user_id",
            seen = among_sql("v.user_id", "$4"),
            friend = among_sql("v.user_id", "$3"),
        )))
        .bind(place_ids)
        .bind(viewer)
        .bind(friends)
        .bind(live)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// What `viewer` may have of the things that happened on each of these
    /// trips, up to `limit` a trip, oldest first. Of a trip the viewer
    /// may not know of there is nothing.
    pub async fn along_trips(&self, viewer: Uuid, trips: &[Stretch], limit: i64) -> AppResult<HashMap<Uuid, Found>> {
        if trips.is_empty() {
            return Ok(HashMap::new());
        }
        let owners: Vec<Uuid> = trips.iter().map(|trip| trip.owner_id).collect();
        let sighted = self.sighted(viewer, &owners).await?;
        let (friends, live) = sighted.sorted();
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM unnest($4::uuid[], $5::timestamptz[], $6::uuid[]) AS trip (id, after_at, after_id)
             CROSS JOIN LATERAL (
                 SELECT * FROM geo_wheres w
                 WHERE w.trip_id = trip.id AND NOT w.recap AND (w.owner_id = $1 OR {may_have})
                   AND (trip.after_at IS NULL OR (w.at, w.id) > (trip.after_at, trip.after_id))
                 ORDER BY w.at, w.id LIMIT $7) w
             LEFT JOIN geo_trips t ON t.id = w.trip_id
             ORDER BY w.at, w.id",
            may_have = may_have_sql("$1", "$2", "$3"),
        )))
        .bind(viewer)
        .bind(friends)
        .bind(live)
        .bind(trips.iter().map(|trip| trip.trip_id).collect::<Vec<_>>())
        .bind(trips.iter().map(|trip| trip.after.map(|(at, _)| at)).collect::<Vec<_>>())
        .bind(trips.iter().map(|trip| trip.after.map(|(_, id)| id)).collect::<Vec<_>>())
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?
        .into_iter()
        .filter(|row: &WhereRow| row.trip_shown(&sighted))
        .collect();
        let mut pages: HashMap<Uuid, Found> = HashMap::new();
        for trip in trips {
            let of_trip = || rows.iter().filter(|row| row.trip_id == Some(trip.trip_id));
            let next = of_trip().next_back().filter(|_| of_trip().count() as i64 == limit).map(|row| (row.at, row.id));
            pages.insert(trip.trip_id, Found { wheres: Vec::new(), next });
        }
        for row in self.with_their_things(Some(viewer), rows).await?.into_iter().filter(|row| row.may_be_had(&sighted))
        {
            if let Some(page) = row.trip_id.and_then(|trip_id| pages.get_mut(&trip_id)) {
                page.wheres.push(row.shown_to(&sighted));
            }
        }
        Ok(pages)
    }

    /// Those of these `Where`s that are still there, whoever may have them.
    pub async fn wheres_left(&self, ids: &[Uuid]) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar("SELECT id FROM geo_wheres WHERE id = ANY($1)")
            .bind(ids)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// The `Where`s of these owners' things of one kind since `since`, by
    /// owner, whoever may have them.
    pub async fn wheres_of_kind(
        &self,
        owners: &[Uuid],
        subject_type: SubjectType,
        since: DateTime<Utc>,
    ) -> AppResult<Vec<(Uuid, Vec<Uuid>)>> {
        Ok(sqlx::query_as(
            "SELECT owner_id, array_agg(id) FROM geo_wheres
             WHERE owner_id = ANY($1) AND at >= $3 AND subject_type = $2 GROUP BY owner_id",
        )
        .bind(owners)
        .bind(subject_type as i32)
        .bind(since)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// The `Where`s of one thing, by whose they are, whoever may have them.
    pub async fn wheres_of_subject(&self, subject_type: SubjectType, id: Uuid) -> AppResult<Vec<(Uuid, Vec<Uuid>)>> {
        Ok(sqlx::query_as(
            "SELECT owner_id, array_agg(id) FROM geo_wheres
             WHERE subject_type = $1 AND subject_id = $2 GROUP BY owner_id",
        )
        .bind(subject_type as i32)
        .bind(id)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// Friends who do not see `owner` on the map now may have none of what was
    /// recorded by itself: open maps drop it, as far as they list.
    pub(crate) async fn take_records_off_maps(&self, owner: Uuid) -> AppResult<()> {
        let records: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM geo_wheres
             WHERE owner_id = $1 AND automatic AND NOT own_only AND at > now() - make_interval(days => $2)
             ORDER BY at DESC LIMIT $3",
        )
        .bind(owner)
        .bind(MAP_DAYS)
        .bind(MAX_ONE_BY_ONE as i64 + 1)
        .fetch_all(&self.core.db)
        .await?;
        if records.is_empty() {
            return Ok(());
        }
        let ctx = self.ctx_of(owner).await?;
        let now = Utc::now();
        let mut hidden = graph::friend_ids(&self.core, owner).await?;
        hidden.retain(|friend| !visibility::sees_precisely(&ctx, *friend, now));
        self.tell_gone(&hidden, owner, &records).await
    }

    /// Tells the open maps of `viewers` that these `Where`s of `owner`'s are
    /// gone for them. Of many at once they are told that everything of this
    /// person is, and read again what is left. The caller has read that they are
    /// gone, and nothing it goes by is read after this.
    pub async fn tell_gone(&self, viewers: &[Uuid], owner: Uuid, where_ids: &[Uuid]) -> AppResult<()> {
        if viewers.is_empty() || where_ids.is_empty() {
            return Ok(());
        }
        if where_ids.len() > MAX_ONE_BY_ONE {
            return self.tell_all_gone(viewers, owner).await;
        }
        let read = self.read_number().await?;
        for id in where_ids {
            self.push_gone(viewers, Push::GoneWhereId(id.to_string()), read).await;
        }
        Ok(())
    }

    /// Tells the open maps of `viewers` that everything of `owner`'s is gone
    /// for them: they read again what is left.
    pub async fn tell_all_gone(&self, viewers: &[Uuid], owner: Uuid) -> AppResult<()> {
        if viewers.is_empty() {
            return Ok(());
        }
        let read = self.read_number().await?;
        self.push_gone(viewers, Push::GoneUserId(owner.to_string()), read).await;
        Ok(())
    }

    /// Draws a [`ReadNumber`], higher than all before, whichever process drew them.
    pub async fn read_number(&self) -> AppResult<ReadNumber> {
        Ok(ReadNumber(self.core.cache.moment("geo:reading").await?))
    }

    /// Deletes these `Where`s, with the entries that showed them.
    pub async fn forget_wheres(&self, conn: &mut PgConnection, ids: &[Uuid]) -> AppResult<()> {
        if !ids.is_empty() {
            let gone: Vec<Gone> = sqlx::query_as(concat!("DELETE FROM geo_wheres WHERE id = ANY($1)", gone!()))
                .bind(ids)
                .fetch_all(&mut *conn)
                .await?;
            withdrawn(conn, gone).await?;
        }
        Ok(())
    }

    /// Deletes the owner's own positions recorded in `[from, to)`: those on
    /// their things and the recaps whose way touches the range. The places
    /// they named stay.
    pub(crate) async fn forget_positions(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        from: DateTime<Utc>,
        to: DateTime<Utc>,
    ) -> AppResult<()> {
        let gone: Vec<Gone> = sqlx::query_as(concat!(
            "DELETE FROM geo_wheres
             WHERE owner_id = $1 AND source = 1
               AND ((at >= $2 AND at < $3) OR (route_started_at < $3 AND route_ended_at >= $2))",
            gone!()
        ))
        .bind(owner)
        .bind(from)
        .bind(to)
        .fetch_all(&mut *conn)
        .await?;
        // Nor do they come back with content that a moderator took down.
        takedown::forget_copies(
            "geo_wheres",
            "r.owner_id = $1 AND r.source = 1
               AND ((r.at >= $2 AND r.at < $3) OR (r.route_started_at < $3 AND r.route_ended_at >= $2))",
        )
        .bind(owner)
        .bind(from)
        .bind(to)
        .execute(&mut *conn)
        .await?;
        sqlx::query(
            "DELETE FROM geo_trip_points p USING geo_trips t
             WHERE t.id = p.trip_id AND t.user_id = $1 AND p.at >= $2 AND p.at < $3",
        )
        .bind(owner)
        .bind(from)
        .bind(to)
        .execute(&mut *conn)
        .await?;
        withdrawn(conn, gone).await
    }

    /// Deletes everything of a deleted account.
    pub(crate) async fn forget_all_wheres(&self, conn: &mut PgConnection, owner: Uuid) -> AppResult<()> {
        let gone: Vec<Gone> = sqlx::query_as(concat!("DELETE FROM geo_wheres WHERE owner_id = $1", gone!()))
            .bind(owner)
            .fetch_all(&mut *conn)
            .await?;
        withdrawn(conn, gone).await
    }

    /// Deletes the recaps of trips that are about to be deleted.
    pub(crate) async fn forget_recaps(&self, conn: &mut PgConnection, trip_ids: &[Uuid]) -> AppResult<()> {
        let gone: Vec<Gone> =
            sqlx::query_as(concat!("DELETE FROM geo_wheres WHERE recap AND trip_id = ANY($1)", gone!()))
                .bind(trip_ids)
                .fetch_all(&mut *conn)
                .await?;
        withdrawn(conn, gone).await
    }

    /// The person said where they are, or it follows from where they were:
    /// recorded whatever [`Privacy::share_posts_on_map`] says.
    ///
    /// [`Privacy::share_posts_on_map`]: crate::ctx::Privacy
    pub(crate) async fn record_position(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        position: SaidPosition,
        trip: Option<&TripCtx>,
    ) -> AppResult<Uuid> {
        let SaidPosition { visit_id, point, place, automatic, at } = position;
        let recording = Recording {
            place,
            trip_id: trip.map(|trip| trip.id),
            visit_id,
            automatic,
            ..Recording::position(point, at)
        };
        self.insert_where(conn, owner, None, &recording, false).await
    }

    async fn insert_where(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        recording: &Recording,
        ongoing: bool,
    ) -> AppResult<Uuid> {
        let (south, west, north, east) = extent(recording.point, recording.route.as_ref());
        let (place_id, place_name) = recording.place.clone().unwrap_or_default();
        // A place, trip or visit deleted meanwhile leaves no link.
        Ok(sqlx::query_scalar(
            "INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, place_id, place_name, automatic,
                                     own_only, trip_id, recap, ongoing, route, route_started_at, route_ended_at,
                                     south, west, north, east, at, visit_id)
             VALUES ($1, $2, $3, $4, $5, $6, (SELECT id FROM geo_places WHERE id = $7), $8, $9, $10,
                     (SELECT id FROM geo_trips WHERE id = $11), $12, $13, $14, $15, $16, $17, $18, $19, $20, $21,
                     (SELECT id FROM geo_visits WHERE id = $22))
             RETURNING id",
        )
        .bind(owner)
        .bind(recording.source as i16)
        .bind(subject.map(|(subject_type, _)| subject_type))
        .bind(subject.map(|(_, id)| id))
        .bind(recording.point.0)
        .bind(recording.point.1)
        .bind(place_id)
        .bind(place_name)
        .bind(recording.automatic)
        .bind(recording.own_only)
        .bind(recording.trip_id)
        .bind(recording.recap)
        .bind(ongoing)
        .bind(recording.route.as_ref().map(|route| sqlx::types::Json(route.points.clone())))
        .bind(recording.route.as_ref().map(|route| route.started_at))
        .bind(recording.route.as_ref().map(|route| route.ended_at))
        .bind(south)
        .bind(west)
        .bind(north)
        .bind(east)
        .bind(recording.at)
        .bind(recording.visit_id)
        .fetch_one(conn)
        .await?)
    }

    // ── Trips ────────────────────────────────────────────────────────────

    /// Keeps a fix of someone on a trip for the trip's recap.
    pub(crate) async fn leave_trail(
        &self,
        ctx: &OwnerCtx,
        state: &mut LiveState,
        point: Point,
        at_ms: i64,
    ) -> AppResult<()> {
        let Some(trip) = &ctx.trip else { return Ok(()) };
        let mark = state.trail.filter(|mark| mark.trip_id == trip.id);
        let count = mark.map_or(0, |mark| mark.count);
        let step = TRAIL_STEP_M * 2f64.powf(f64::from(count) / TRAIL_DOUBLES_AFTER);
        if at_ms < trip.started_ms || mark.is_some_and(|mark| math::distance(mark.at, point) < step) {
            return Ok(());
        }
        sqlx::query(
            "INSERT INTO geo_trip_points (trip_id, at, lat, lng)
             SELECT id, $2, $3, $4 FROM geo_trips WHERE id = $1 AND status = 1 ON CONFLICT DO NOTHING",
        )
        .bind(trip.id)
        // A phone's clock may run ahead.
        .bind(DateTime::from_timestamp_millis(at_ms).unwrap_or_default().min(Utc::now()))
        .bind(point.0)
        .bind(point.1)
        .execute(&self.core.db)
        .await?;
        state.trail = Some(TrailMark { trip_id: trip.id, at: point, count: count + 1 });
        Ok(())
    }

    async fn trail(&self, conn: &mut PgConnection, trip_id: Uuid, since: DateTime<Utc>) -> AppResult<Vec<TrailPoint>> {
        Ok(sqlx::query_as("SELECT at, lat, lng FROM geo_trip_points WHERE trip_id = $1 AND at >= $2 ORDER BY at")
            .bind(trip_id)
            .bind(since)
            .fetch_all(conn)
            .await?)
    }

    /// The places whose address a route of this trip must not tell: the
    /// traveller's private ones (home, work and school always are), and a
    /// destination that is hidden from others.
    async fn private_places(&self, conn: &mut PgConnection, trip_id: Uuid) -> AppResult<Vec<PrivatePlace>> {
        Ok(sqlx::query_as(
            "SELECT p.lat, p.lng, p.radius_m FROM geo_places p JOIN geo_trips t ON t.user_id = p.owner_id
             WHERE t.id = $1 AND p.visibility = 5
             UNION ALL
             SELECT dest_lat, dest_lng, arrive_radius_m FROM geo_trips WHERE id = $1 AND dest_hidden",
        )
        .bind(trip_id)
        .fetch_all(conn)
        .await?)
    }

    /// A trip ended: what was going on along it (a stream) gets its way so
    /// far, a recap is recorded (`with_recap`), and the kept way goes.
    pub(crate) async fn close_trail(&self, conn: &mut PgConnection, trip: &TripRow, with_recap: bool) -> AppResult<()> {
        let ongoing: Vec<Ongoing> =
            sqlx::query_as("SELECT id, trip_id, at FROM geo_wheres WHERE trip_id = $1 AND ongoing FOR UPDATE")
                .bind(trip.id)
                .fetch_all(&mut *conn)
                .await?;
        for thing in ongoing {
            self.add_route(&mut *conn, &thing).await?;
        }
        let recap = if with_recap {
            let trail = self.trail(&mut *conn, trip.id, DateTime::UNIX_EPOCH).await?;
            let private = self.private_places(&mut *conn, trip.id).await?;
            shared_part(&trail, &private)
                .filter(|_| !trip.dest_hidden)
                .map(|route| (route, false))
                // Nothing of it is for others: the traveller has all of it.
                .or_else(|| Some((route_of(&trail)?, true)))
        } else {
            None
        };
        if let Some((route, own_only)) = recap {
            let point = route.points[0];
            let recording = Recording {
                at: route.ended_at,
                trip_id: Some(trip.id),
                route: Some(route),
                recap: true,
                automatic: true,
                own_only,
                ..Recording::position(point, Utc::now())
            };
            let where_id = self.insert_where(&mut *conn, trip.user_id, None, &recording, false).await?;
            let destination = trip.told_name();
            let summary = if destination.is_empty() {
                Localized::new("おでかけしたよ！", "Went on a trip")
            } else {
                Localized::new(format!("{destination}までおでかけしたよ！"), format!("Went to {destination}"))
            };
            let audience = if own_only { ActivityAudience::Private } else { ActivityAudience::Friends };
            let entry = ActivityEntry::new(trip.user_id, ActivityKind::TripEnded, audience, summary)
                .path(tokuly_core::pages::MAP)
                .data(serde_json::json!({ "trip_id": trip.id, "mode": trip.mode }))
                .happened_at(Some(where_id))
                .needing_where();
            outbound::activity(&mut *conn, &entry).await?;
        }
        sqlx::query("DELETE FROM geo_trip_points WHERE trip_id = $1").bind(trip.id).execute(conn).await?;
        Ok(())
    }

    /// Gives something that lasted the way its owner went meanwhile.
    async fn add_route(&self, conn: &mut PgConnection, thing: &Ongoing) -> AppResult<()> {
        let Some(trip_id) = thing.trip_id else { return Ok(()) };
        let trail = self.trail(&mut *conn, trip_id, thing.at).await?;
        let private = self.private_places(&mut *conn, trip_id).await?;
        let Some(route) = shared_part(&trail, &private) else { return Ok(()) };
        let (south, west, north, east) = extent(route.points[0], Some(&route));
        sqlx::query(
            "UPDATE geo_wheres SET route = $2, route_started_at = $3, route_ended_at = $4, south = LEAST(south, $5),
                    west = LEAST(west, $6), north = GREATEST(north, $7), east = GREATEST(east, $8)
             WHERE id = $1",
        )
        .bind(thing.id)
        .bind(sqlx::types::Json(route.points))
        .bind(route.started_at)
        .bind(route.ended_at)
        .bind(south)
        .bind(west)
        .bind(north)
        .bind(east)
        .execute(&mut *conn)
        .await?;
        Ok(())
    }
}

/// A `Where` recorded as ongoing, for its route.
#[derive(sqlx::FromRow)]
struct Ongoing {
    id: Uuid,
    trip_id: Option<Uuid>,
    at: DateTime<Utc>,
}

/// A deleted `Where`. Every statement that deletes from `geo_wheres` returns
/// these ([`gone!`]) for [`withdrawn`], on the same transaction.
#[derive(sqlx::FromRow)]
struct Gone {
    id: Uuid,
    owner_id: Uuid,
    recap: bool,
}

/// `Where`s were deleted: maps that show them are told, and the entries that
/// are nothing without them (recaps) go too.
async fn withdrawn(conn: &mut PgConnection, gone: Vec<Gone>) -> AppResult<()> {
    let mut by_owner: HashMap<Uuid, Vec<Gone>> = HashMap::new();
    for row in gone {
        by_owner.entry(row.owner_id).or_default().push(row);
    }
    for (owner_id, gone) in by_owner {
        let ids: Vec<Uuid> = gone.iter().map(|row| row.id).collect();
        for ids in ids.chunks(MAX_WITHDRAWN) {
            let withdrawn = WhereWithdrawn { owner_id, where_ids: ids.to_vec() };
            events::emit(&mut *conn, WHERE_WITHDRAWN, Key::of("user", owner_id), None, &withdrawn).await?;
        }
        let recaps: Vec<Uuid> = gone.iter().filter(|row| row.recap).map(|row| row.id).collect();
        if !recaps.is_empty() {
            let deleted = RecapDeleted { owner_id, where_ids: recaps };
            events::emit(&mut *conn, RECAP_DELETED, Key::of("user", owner_id), None, &deleted).await?;
        }
    }
    Ok(())
}

/// Whether `point` lies between these corners (the west one may be east of the
/// other: across the date line).
fn within(((south, west), (north, east)): (Point, Point), (lat, lng): Point) -> bool {
    let between = if west <= east { (west..=east).contains(&lng) } else { lng >= west || lng <= east };
    (south..=north).contains(&lat) && between
}

/// The position something `ctx`'s owner posts at `now` is given, or why it is
/// given none. The one check for what is posted ([`Whereabouts::here`]) and
/// for what the author is told before ([`Geo::own_location`]).
pub(crate) fn postable<'a>(
    state: Option<&'a LiveState>,
    ctx: &OwnerCtx,
    now: DateTime<Utc>,
) -> Result<&'a LiveState, PostedPlace> {
    if !ctx.active || !ctx.privacy.share_posts_on_map {
        return Err(PostedPlace::POSTED_PLACE_OFF);
    }
    match state.filter(|state| visibility::is_live(&state.pin, now)) {
        None => Err(PostedPlace::POSTED_PLACE_NO_POSITION),
        Some(state) if state.mocked => Err(PostedPlace::POSTED_PLACE_MOCKED),
        Some(state) => Ok(state),
    }
}

/// What is in a spot that this domain sealed.
fn opened(spot: Spot) -> AppResult<Recording> {
    spot.open().ok_or_else(|| AppError::internal(anyhow::anyhow!("a spot that is not from the geo domain")))
}

#[async_trait]
impl Whereabouts for Geo {
    async fn read_number(&self) -> AppResult<ReadNumber> {
        Geo::read_number(self).await
    }

    async fn here(&self, owner: Uuid, acted_at: Time) -> AppResult<Option<Spot>> {
        let now = Utc::now();
        // What is handled late says nothing about where they are now.
        if now - acted_at > geoindex::LIVE_WINDOW {
            return Ok(None);
        }
        let state = self.load_state(owner).await?;
        let ctx = self.ctx_of(owner).await?;
        let Ok(state) = postable(state.as_ref(), &ctx, now) else { return Ok(None) };
        let trip_id = ctx.trip.as_ref().map(|trip| trip.id);
        Ok(Some(Spot::seal(Recording { trip_id, ..Recording::position(state.pin.position(), acted_at.min(now)) })))
    }

    fn named(&self, place: NamedPlace) -> Option<Spot> {
        geoindex::valid_coordinates(place.lat, place.lng).then(|| {
            Spot::seal(Recording {
                source: Source::NamedPlace,
                place: Some((place.place_id, place.name.chars().take(MAX_NAME_CHARS).collect())),
                ..Recording::position((place.lat, place.lng), Utc::now())
            })
        })
    }

    async fn inherited(&self, owner: Uuid, from: SubjectKey) -> AppResult<Option<Spot>> {
        // The way along it is the trip's record, and stays with what was under way.
        let row: Option<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES}
             WHERE w.owner_id = $1 AND w.subject_type = $2 AND w.subject_id = $3 AND NOT w.automatic AND NOT w.own_only
             ORDER BY w.at DESC, w.id DESC LIMIT 1"
        )))
        .bind(owner)
        .bind(from.0)
        .bind(from.1)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(row) = row else { return Ok(None) };
        if !row.named() {
            let ctx = self.ctx_of(owner).await?;
            if !ctx.active || !ctx.privacy.share_posts_on_map {
                return Ok(None);
            }
        }
        Ok(Some(Spot::seal(Recording {
            source: if row.named() { Source::NamedPlace } else { Source::OwnPosition },
            place: row.named().then_some((row.place_id, row.place_name)),
            trip_id: row.trip_id,
            // They were there then: `DeleteHistory` of that time takes this one too.
            ..Recording::position((row.lat, row.lng), row.at)
        })))
    }

    async fn record(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        spot: Spot,
        ongoing: bool,
    ) -> AppResult<Uuid> {
        let recording = opened(spot)?;
        self.insert_where(conn, owner, subject, &recording, ongoing).await
    }

    async fn recorded(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<Option<Uuid>> {
        Ok(sqlx::query_scalar(
            "SELECT id FROM geo_wheres WHERE owner_id = $1 AND subject_type = $2 AND subject_id = $3
             ORDER BY at DESC, id DESC LIMIT 1",
        )
        .bind(owner)
        .bind(subject.0)
        .bind(subject.1)
        .fetch_optional(conn)
        .await?)
    }

    async fn finish(&self, conn: &mut PgConnection, owner: Uuid, subject: SubjectKey) -> AppResult<()> {
        let over: Vec<Ongoing> = sqlx::query_as(
            "UPDATE geo_wheres SET ongoing = false
             WHERE owner_id = $1 AND subject_type = $2 AND subject_id = $3 AND ongoing
             RETURNING id, trip_id, at",
        )
        .bind(owner)
        .bind(subject.0)
        .bind(subject.1)
        .fetch_all(&mut *conn)
        .await?;
        for thing in over {
            // (Without a kept way the trip ended first, and gave it one.)
            self.add_route(&mut *conn, &thing).await?;
        }
        Ok(())
    }

    async fn rename(&self, conn: &mut PgConnection, subject: SubjectKey, spot: Spot) -> AppResult<Vec<Uuid>> {
        let recording = opened(spot)?;
        let (lat, lng) = recording.point;
        let (place_id, place_name) = recording.place.unwrap_or_default();
        Ok(sqlx::query_scalar(
            "UPDATE geo_wheres SET lat = $4, lng = $5, south = $4, north = $4, west = $5, east = $5,
                    place_id = (SELECT id FROM geo_places WHERE id = $6), place_name = $7
             WHERE subject_type = $1 AND subject_id = $2 AND source = $3 RETURNING id",
        )
        .bind(subject.0)
        .bind(subject.1)
        .bind(Source::NamedPlace as i16)
        .bind(lat)
        .bind(lng)
        .bind(place_id)
        .bind(place_name)
        .fetch_all(conn)
        .await?)
    }

    async fn forget(&self, conn: &mut PgConnection, subject: SubjectKey) -> AppResult<()> {
        let gone: Vec<Gone> =
            sqlx::query_as(concat!("DELETE FROM geo_wheres WHERE subject_type = $1 AND subject_id = $2", gone!()))
                .bind(subject.0)
                .bind(subject.1)
                .fetch_all(&mut *conn)
                .await?;
        withdrawn(conn, gone).await
    }

    async fn seen(&self, viewer: Uuid, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        self.seen_wheres(Some(viewer), ids).await
    }

    async fn of_subjects(
        &self,
        viewer: Uuid,
        subject_type: i32,
        subject_ids: &[Uuid],
    ) -> AppResult<HashMap<Uuid, Where>> {
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES} WHERE w.subject_type = $1 AND w.subject_id = ANY($2) ORDER BY w.at, w.id"
        )))
        .bind(subject_type)
        .bind(subject_ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(self
            .shown(Some(viewer), rows)
            .await?
            .into_iter()
            .filter_map(|place| place.subject.map(|(_, id)| (id, place)))
            .collect())
    }
}

#[protovalidate_buffa::connect_impl]
impl WhereService for Geo {
    async fn remove_where(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveWhereRequest>,
    ) -> ServiceResult<RemoveWhereResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let (where_id, subject) = match request.to_owned_message().target {
                Some(Target::WhereId(id)) => (Some(parse_id(&id)?), None),
                Some(Target::Subject(subject)) => (None, Some((subject.r#type.to_i32(), parse_id(&subject.id)?))),
                None => bail!(invalid, "MISSING_TARGET", "say whose place to remove: a where_id or a subject"),
            };
            let mut tx = self.core.db.begin().await?;
            // The rest of a thing stays without its place; of a drop nothing does.
            let is_a_drop: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM geo_wheres
                 WHERE owner_id = $1 AND subject_type = $5 AND (id = $2 OR (subject_type = $3 AND subject_id = $4)))",
            )
            .bind(user_id)
            .bind(where_id)
            .bind(subject.map(|(subject_type, _)| subject_type))
            .bind(subject.map(|(_, id)| id))
            .bind(SubjectType::SUBJECT_TYPE_DROP as i32)
            .fetch_one(&mut *tx)
            .await?;
            ensure!(!is_a_drop, precondition, "DROP_IS_ITS_PLACE", "a drop is nothing without its place: delete it");
            let gone: Vec<Gone> = sqlx::query_as(concat!(
                "DELETE FROM geo_wheres WHERE owner_id = $1 AND (id = $2 OR (subject_type = $3 AND subject_id = $4))",
                gone!()
            ))
            .bind(user_id)
            .bind(where_id)
            .bind(subject.map(|(subject_type, _)| subject_type))
            .bind(subject.map(|(_, id)| id))
            .fetch_all(&mut *tx)
            .await?;
            withdrawn(&mut tx, gone).await?;
            tx.commit().await?;
            ok(RemoveWhereResponse::default())
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use chrono::Duration;

    use super::*;

    #[test]
    fn a_route_is_bounded_and_stays_close_to_the_way() {
        // A winding way: 5000 points of a sine wave, 2 km from side to side.
        let way: Vec<Point> =
            (0..5000).map(|i| (10.0 + f64::from(i) * 1e-4, 20.0 + 0.01 * (f64::from(i) / 7.0).sin())).collect();
        let line = simplified(&way);
        assert!((2..=MAX_ROUTE_POINTS).contains(&line.len()), "{}", line.len());
        assert_eq!((line.first(), line.last()), (way.first(), way.last()));

        // A straight walk with 5 m of noise is its two ends.
        let walk: Vec<Point> =
            (0..300).map(|i| (10.0 + f64::from(i) * 1e-4, if i % 2 == 0 { 20.0 } else { 20.00004 })).collect();
        assert_eq!(simplified(&walk).len(), 2);
    }

    /// A way straight to the north, a point every 100 m.
    fn way(points: u32) -> Vec<TrailPoint> {
        let now = Utc::now();
        (0..points)
            .map(|i| {
                let (lat, lng) = math::destination(10.0, 20.0, 0.0, f64::from(i) * 100.0);
                TrailPoint { at: now + Duration::minutes(i.into()), lat, lng }
            })
            .collect()
    }

    #[test]
    fn what_others_have_of_a_way_stops_short_of_private_places() {
        let trail = way(21);
        let route = shared_part(&trail, &[]).unwrap();
        assert_eq!(route.points.len(), 2);
        let private = |i: usize, radius_m| (trail[i].lat, trail[i].lng, radius_m);
        // From home (80 m) to work (150 m), past a private place on the way.
        let route = shared_part(&trail, &[private(0, 80.0), private(20, 150.0), private(10, 50.0)]).unwrap();
        assert_eq!(route.points, vec![trail[3].point(), trail[16].point()]);
        assert_eq!((route.started_at, route.ended_at), (trail[3].at, trail[16].at), "nor when they were there");
        assert!(shared_part(&trail, &[private(10, 5000.0)]).is_none(), "all of it was at home");
        assert!(shared_part(&trail[..4], &[private(0, 80.0)]).is_none(), "one point is no way");
    }

    #[test]
    fn a_viewport_may_lie_across_the_date_line() {
        assert!(within(((10.0, 20.0), (11.0, 21.0)), (10.5, 20.5)));
        assert!(!within(((10.0, 20.0), (11.0, 21.0)), (10.5, 21.5)));
        assert!(!within(((10.0, 20.0), (11.0, 21.0)), (11.5, 20.5)));
        let across = ((10.0, 179.0), (11.0, -179.0));
        assert!(within(across, (10.5, 179.5)) && within(across, (10.5, -179.5)) && !within(across, (10.5, 0.0)));
    }

    #[test]
    fn standing_still_is_no_route() {
        let trail = way(2);
        assert_eq!(route_of(&[]), None);
        assert_eq!(route_of(&trail[..1]), None);
        let far = TrailPoint { lat: 10.01, lng: 20.0, ..trail[1].clone() };
        let start = TrailPoint { lat: 10.0, lng: 20.0, ..trail[0].clone() };
        let route = route_of(&[start, far]).unwrap();
        assert_eq!(route.points, vec![(10.0, 20.0), (10.01, 20.0)]);
        assert_eq!(extent(route.points[0], Some(&route)), (10.0, 20.0, 10.01, 20.0));
    }
}
