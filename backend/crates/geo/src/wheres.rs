//! Where things happened (`tokuly.common.v1.Where`): recording it for every
//! domain, and the one path that reads it. Also `WhereService`.
//!
//! Other domains reach this module through [`tokuly_core::wheres`] (they do
//! not depend on this crate) and keep at most the ID of a row. The activity
//! log, which puts things on the map, asks [`Geo::seen_wheres`],
//! [`Geo::wheres_near`] and [`Geo::who_may_have`]; its lists of entries that
//! themselves say where somebody was (check-ins, recaps) ask [`Sighted`].
//!
//! Who may have a `Where`:
//! - its owner, always;
//! - a place the owner **named**: whoever may see the thing it is on, which
//!   the caller has decided;
//! - the owner's **own position**: a friend who saw the owner precisely when
//!   it was recorded (the stored [`Audience`], which leaves out who is frozen
//!   out, and they were friends by then), and whom the owner does not hide
//!   from at the moment of reading ([`visibility::keeps_past`]: neither a
//!   freeze nor a silent phone takes back what a friend saw). Lifting ghost
//!   mode, or becoming friends (again), does
//!   not reveal what was posted meanwhile. Everyone else gets the thing
//!   without it, exactly as if nothing had been recorded.
//!
//! Either is shown only while its thing is: the thing's own domain is asked
//! on every read ([`Geo::with_their_things`]), so what was deleted, taken
//! down or narrowed is off the map before any event about it arrived.
//!
//! A route is the traveller's position all along it, so only who saw them at
//! every kept point of it has it. Its ends stop short of the traveller's
//! home and other private places ([`shared_part`]). A trip's recap is for
//! the friends who could see the trip; towards a friend or a private place
//! it is the traveller's alone.
//!
//! A check-in is its author's position, whatever place it names, and there is
//! no other rule for it: the entry, the place card with its counts, the
//! notification and the event all ask this module.
use std::collections::{HashMap, HashSet};

use async_trait::async_trait;
use chrono::{DateTime, Utc};
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use serde::{Deserialize, Serialize};
use sqlx::{PgConnection, Postgres, QueryBuilder};
use tokuly_core::{
    events, geoindex,
    outbound::{self, ActivityAudience, ActivityEntry, Localized},
    prelude::*,
    takedown,
    wheres::{NamedPlace, Route, Source, Spot, SubjectKey, Where, Whereabouts},
};
use tokuly_proto::{
    common::SubjectType,
    geo::{PostedPlace, RemoveWhereRequest, RemoveWhereResponse, WhereService, remove_where_request::Target},
};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::{OwnerCtx, TripCtx},
    math::{self, Point},
    state::LiveState,
    trips::TripRow,
    visibility::{self, Audience},
};

/// `geo.recap.deleted`: trips' recaps are gone, and with them the entries
/// that show them.
pub const RECAP_DELETED: &str = "geo.recap.deleted";
/// `geo.where.withdrawn`: these `Where`s were deleted, or are for fewer
/// people than before. The activity log takes them off the maps of those who
/// have them and may not any more ([`crate::holders`]).
pub const WHERE_WITHDRAWN: &str = "geo.where.withdrawn";
/// The kind of a recap's activity entry.
pub const RECAP_KIND: &str = "geo.trip";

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
/// Things shown along one recap.
const MAX_ALONG: i64 = 20;
const MAX_NAME_CHARS: usize = 120;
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
    /// Who may have it later, for the owner's own position.
    audience: Audience,
    trip_id: Option<Uuid>,
    route: Option<Route>,
    recap: bool,
    /// The visit a check-in belongs to.
    visit_id: Option<Uuid>,
    at: DateTime<Utc>,
}

impl Recording {
    fn position(point: Point, audience: Audience, at: DateTime<Utc>) -> Self {
        Self {
            source: Source::OwnPosition,
            point,
            place: None,
            audience,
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
    /// Who saw the traveller there and then ([`Audience`]).
    audience: i16,
    audience_ids: Vec<Uuid>,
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

/// What others may have of a way, and who saw the traveller all along it. It
/// begins once they left the private places it started at and stops before
/// those it led to: a route would tell the address for good.
fn shared_part(trail: &[TrailPoint], private: &[PrivatePlace]) -> Option<(Route, Audience)> {
    let open = |kept: &TrailPoint| {
        private
            .iter()
            .all(|(lat, lng, radius_m)| math::distance((*lat, *lng), kept.point()) > radius_m + PRIVATE_MARGIN_M)
    };
    let shared = &trail[trail.iter().position(open)?..=trail.iter().rposition(open)?];
    let seen_by = shared.iter().fold(Audience::Friends, |seen_by, kept| {
        seen_by.and(&Audience::from_stored(kept.audience, &kept.audience_ids))
    });
    Some((route_of(shared)?, seen_by))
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
    audience: i16,
    audience_ids: Vec<Uuid>,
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
    w.audience, w.audience_ids, w.trip_id, t.shared_with AS trip_shared_with, t.dest_hidden AS trip_hidden, w.recap,
    w.route, w.route_started_at, w.route_ended_at, w.at";
const WHERES: &str = "geo_wheres w LEFT JOIN geo_trips t ON t.id = w.trip_id";
/// [`WhereRow::began`] in SQL.
const BEGAN: &str = "LEAST(w.at, w.route_started_at)";

/// The friends whose past a viewer keeps ([`visibility::keeps_past`]), each
/// with since when the two are friends.
type Kept = HashMap<Uuid, DateTime<Utc>>;

/// Whether a viewer who is somebody's friend since `since` saw them at one
/// moment, when `audience` did: [`had_sql`] in Rust.
fn had(audience: &Audience, began: DateTime<Utc>, viewer: Uuid, since: DateTime<Utc>) -> bool {
    since <= began && audience.includes(viewer)
}

/// [`had`] as an SQL condition: whether the viewer bound as `viewer`, who keeps
/// the past of `owners` (`uuid[]`, sorted) and is their friend since the times in
/// `since` (`timestamptz[]`, in the same order), saw `owner` at `began`
/// ([`Sighted::friends`] has both). `row` is the alias of the table with the stored `audience`.
/// (`width_bucket` is PostgreSQL's binary search: the last of `owners` that is
/// not above `owner`, which has to be `owner`. This is asked of thousands of rows
/// a page, and walking through a thousand friends for each was most of its cost.)
fn had_sql(row: &str, owner: &str, began: &str, viewer: &str, owners: &str, since: &str) -> String {
    let place = format!("width_bucket({row}.{owner}, {owners}::uuid[])");
    format!(
        "({included} AND ({owners}::uuid[])[{place}] = {row}.{owner} AND ({since}::timestamptz[])[{place}] <= {began})",
        included = Audience::sql_includes(&format!("{row}.audience"), &format!("{row}.audience_ids"), viewer),
    )
}

/// What one viewer may know at this moment about where some of their friends
/// were ([`Geo::sighted`]): the rule as a condition for the queries that list
/// entries or count visits, so that what is left out is neither on a page nor
/// in a number.
#[derive(Debug, Clone)]
pub struct Sighted {
    viewer: Uuid,
    kept: Kept,
}

impl Sighted {
    /// The friends whose past the viewer keeps, sorted, and since when each is a
    /// friend, for [`had_sql`].
    fn friends(&self) -> (Vec<Uuid>, Vec<DateTime<Utc>>) {
        let mut kept: Vec<_> = self.kept.iter().map(|(owner, since)| (*owner, *since)).collect();
        // The order of `uuid` in PostgreSQL too: byte by byte.
        kept.sort_unstable();
        kept.into_iter().unzip()
    }

    /// Whether the viewer keeps the past of `friend` and was a friend at `at`.
    pub fn since_before(&self, friend: Uuid, at: DateTime<Utc>) -> bool {
        self.kept.get(&friend).is_some_and(|since| *since <= at)
    }

    /// Adds `<the viewer may have the Where whose ID is in `column`>`. The
    /// viewer's own are not among them: what lists those does not ask.
    /// (`OFFSET 0`: asked of each row through the primary key, as in [`Geo::visitors`].)
    pub fn push_may_have(&self, query: &mut QueryBuilder<Postgres>, column: &str) {
        let (owners, since) = self.friends();
        query
            .push("EXISTS (SELECT 1 FROM (SELECT ")
            .push_bind(self.viewer)
            .push("::uuid AS viewer, ")
            .push_bind(owners);
        query
            .push("::uuid[] AS owners, ")
            .push_bind(since)
            .push("::timestamptz[] AS since) AS sight, geo_wheres w WHERE w.id = ");
        query.push(column).push(format!(
            " AND (w.source = 2 OR {}) AND (NOT w.recap OR w.at > now() - make_interval(days => {RECAP_DAYS})) OFFSET 0)",
            had_sql("w", "owner_id", BEGAN, "sight.viewer", "sight.owners", "sight.since"),
        ));
    }
}

impl WhereRow {
    fn named(&self) -> bool {
        self.source == Source::NamedPlace as i16
    }

    fn audience(&self) -> Audience {
        Audience::from_stored(self.audience, &self.audience_ids)
    }

    /// The first moment it tells about ([`BEGAN`]).
    fn began(&self) -> DateTime<Utc> {
        self.route_started_at.map_or(self.at, |started_at| started_at.min(self.at))
    }

    /// Whether `friend`, a friend of the owner since `since`, saw the owner
    /// when it was recorded.
    fn was_seen_by(&self, friend: Uuid, since: DateTime<Utc>) -> bool {
        had(&self.audience(), self.began(), friend, since)
    }

    /// The rule (see the module documentation).
    fn may_be_had(&self, viewer: Option<Uuid>, kept: &Kept) -> bool {
        self.named()
            || viewer.is_some_and(|viewer| {
                viewer == self.owner_id
                    || kept.get(&self.owner_id).is_some_and(|since| self.was_seen_by(viewer, *since))
            })
    }

    fn shown_to(self, viewer: Option<Uuid>) -> Where {
        let trip_shown = viewer == Some(self.owner_id)
            || (self.trip_hidden == Some(false)
                && self
                    .trip_shared_with
                    .as_ref()
                    .is_some_and(|shared| shared.is_empty() || viewer.is_some_and(|viewer| shared.contains(&viewer))));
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
    pub audience: Audience,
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
    pub limit: i64,
}

/// A page of [`Geo::wheres_near`].
#[derive(Debug)]
pub struct Found {
    pub wheres: Vec<Where>,
    /// Where the next page goes on (`Nearby::after`), when there may be one.
    pub next: Option<(DateTime<Utc>, Uuid)>,
}

impl Geo {
    /// Those of `owners` who are friends of `viewer` and do not hide from
    /// them right now.
    async fn kept(&self, viewer: Uuid, owners: &[Uuid]) -> AppResult<Kept> {
        if owners.iter().all(|owner| *owner == viewer) {
            return Ok(Kept::new());
        }
        let owners: HashSet<Uuid> = owners.iter().copied().filter(|owner| *owner != viewer).collect();
        let mut kept: Kept = graph::friend_links(&self.core, viewer)
            .await?
            .into_iter()
            .filter(|link| owners.contains(&link.friend_id))
            .map(|link| (link.friend_id, link.since))
            .collect();
        let friends: Vec<Uuid> = kept.keys().copied().collect();
        let contexts = self.ctx_many(&friends).await?;
        let now = Utc::now();
        kept.retain(|friend, _| contexts.get(friend).is_some_and(|ctx| visibility::keeps_past(ctx, viewer, now)));
        Ok(kept)
    }

    /// Leaves those whose thing `viewer` may see at this moment, as the
    /// domain that has the thing answers. (The owner has their own; a kind
    /// nobody answers for has nothing to be asked about.)
    async fn with_their_things(&self, viewer: Option<Uuid>, mut rows: Vec<WhereRow>) -> AppResult<Vec<WhereRow>> {
        let mut asked: HashMap<i32, Vec<Uuid>> = HashMap::new();
        for row in rows.iter().filter(|row| viewer != Some(row.owner_id)) {
            if let Some((subject_type, id)) = row.subject_type.zip(row.subject_id) {
                asked.entry(subject_type).or_default().push(id);
            }
        }
        for (number, ids) in asked {
            let Some(subject_type) = buffa::EnumValue::<SubjectType>::from(number).as_known() else { continue };
            if !self.core.subjects.is_registered(subject_type) {
                continue;
            }
            let seen = self.core.subjects.seen_among(subject_type, &ids, viewer).await?;
            rows.retain(|row| {
                viewer == Some(row.owner_id)
                    || row.subject_type != Some(number)
                    || row.subject_id.is_none_or(|id| seen.contains(&id))
            });
        }
        Ok(rows)
    }

    /// What `viewer` may have of these rows by the rule. The caller makes
    /// sure they may see the things ([`Self::with_their_things`]).
    async fn shown(&self, viewer: Option<Uuid>, rows: Vec<WhereRow>) -> AppResult<Vec<Where>> {
        let owners: Vec<Uuid> = rows.iter().filter(|row| !row.named()).map(|row| row.owner_id).collect();
        let kept = match viewer {
            Some(viewer) => self.kept(viewer, &owners).await?,
            None => Kept::new(),
        };
        Ok(rows.into_iter().filter(|row| row.may_be_had(viewer, &kept)).map(|row| row.shown_to(viewer)).collect())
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
        let (seen, since) = sighted.friends();
        let (south_west, north_east) = query.bounds.unwrap_or(((-90.0, -180.0), (90.0, 180.0)));
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES}
             WHERE w.owner_id = ANY($2) AND w.at >= $4 AND w.at < $5
               AND (w.source = 2 OR w.owner_id = $1 OR {had})
               AND w.south <= $8 AND w.north >= $6
               AND CASE WHEN $7 <= $9 THEN w.west <= $9 AND w.east >= $7 ELSE w.east >= $7 OR w.west <= $9 END
               AND ($10::timestamptz IS NULL OR (w.at, w.id) < ($10, $11))
             ORDER BY w.at DESC, w.id DESC LIMIT $12",
            had = had_sql("w", "owner_id", BEGAN, "$1", "$3", "$13"),
        )))
        .bind(viewer)
        .bind(query.owners)
        .bind(seen)
        .bind(query.from)
        .bind(query.to)
        .bind(south_west.0)
        .bind(south_west.1)
        .bind(north_east.0)
        .bind(north_east.1)
        .bind(query.after.map(|(at, _)| at))
        .bind(query.after.map(|(_, id)| id))
        .bind(query.limit)
        .bind(since)
        .fetch_all(&self.core.db)
        .await?;
        let next = rows.last().filter(|_| rows.len() as i64 == query.limit).map(|row| (row.at, row.id));
        let rows = self.with_their_things(Some(viewer), rows).await?;
        let wheres = rows
            .into_iter()
            .filter(|row| row.may_be_had(Some(viewer), &sighted.kept))
            .map(|row| row.shown_to(Some(viewer)))
            .collect();
        Ok(Found { wheres, next })
    }

    /// What `viewer` may know right now about where these friends were.
    pub async fn sighted(&self, viewer: Uuid, friends: &[Uuid]) -> AppResult<Sighted> {
        Ok(Sighted { viewer, kept: self.kept(viewer, friends).await? })
    }

    /// How often `viewer`, and those of `friends` they may know it of, have
    /// been to each of these places: `(place, visitor, visits)`, most often
    /// first. A stay is where the friend's pin was, so it counts for whoever
    /// saw the pin there and keeps what they saw; a visit counts as well for
    /// whoever may have one of the check-ins made during it.
    pub(crate) async fn visitors(
        &self,
        viewer: Uuid,
        friends: &[Uuid],
        place_ids: &[Uuid],
    ) -> AppResult<Vec<(Uuid, Uuid, i64)>> {
        if place_ids.is_empty() {
            return Ok(Vec::new());
        }
        let (seen, since) = self.sighted(viewer, friends).await?.friends();
        // (`OFFSET 0`: asked of each visit through its index. Without it the
        // planner may read everybody's `Where`s into a hash table instead.)
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT v.place_id, v.user_id, count(*) FROM geo_visits v
             WHERE v.place_id = ANY($1)
               AND (v.user_id = $2
                    OR (v.user_id = ANY($3)
                        AND ({stayed} OR EXISTS (SELECT 1 FROM geo_wheres w WHERE w.visit_id = v.id AND {checked_in}
                                                 OFFSET 0))))
             GROUP BY v.place_id, v.user_id ORDER BY count(*) DESC, v.user_id",
            stayed = had_sql("v", "user_id", "v.arrived_at", "$2", "$3", "$4"),
            checked_in = had_sql("w", "owner_id", BEGAN, "$2", "$3", "$4"),
        )))
        .bind(place_ids)
        .bind(viewer)
        .bind(seen)
        .bind(since)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// What `viewer` may have of the things that happened on these trips,
    /// per trip, oldest first.
    pub async fn along_trips(&self, viewer: Uuid, trip_ids: &[Uuid]) -> AppResult<HashMap<Uuid, Vec<Where>>> {
        if trip_ids.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM unnest($1::uuid[]) AS trip (id)
             CROSS JOIN LATERAL (SELECT * FROM geo_wheres WHERE trip_id = trip.id AND NOT recap
                                 ORDER BY at, id LIMIT {MAX_ALONG}) w
             LEFT JOIN geo_trips t ON t.id = w.trip_id
             ORDER BY w.at, w.id"
        )))
        .bind(trip_ids)
        .fetch_all(&self.core.db)
        .await?;
        let rows = self.with_their_things(Some(viewer), rows).await?;
        let mut along: HashMap<Uuid, Vec<Where>> = HashMap::new();
        for place in self.shown(Some(viewer), rows).await? {
            if let Some(trip_id) = place.trip_id {
                along.entry(trip_id).or_default().push(place);
            }
        }
        Ok(along)
    }

    /// Those of these `Where`s that are still there, whoever may have them.
    pub async fn wheres_left(&self, ids: &[Uuid]) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar("SELECT id FROM geo_wheres WHERE id = ANY($1)")
            .bind(ids)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Those of `friends` (friends of its owner) who may have this `Where`
    /// right now, for telling them that something happened. The caller has
    /// made sure they may see the thing.
    pub async fn who_may_have(&self, where_id: Uuid, friends: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let row: Option<WhereRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {WHERE_COLUMNS} FROM {WHERES} WHERE w.id = $1")))
                .bind(where_id)
                .fetch_optional(&self.core.db)
                .await?;
        let Some(row) = row else { return Ok(Vec::new()) };
        if row.named() {
            return Ok(friends.to_vec());
        }
        self.who_saw(row.owner_id, &row.audience(), row.began(), friends).await
    }

    /// Those of `owner`'s `where_ids` that at least one of `friends` (friends of theirs) may have
    /// right now: [`Geo::who_may_have`] for many at once.
    pub async fn had_by_any(&self, owner: Uuid, where_ids: &[Uuid], friends: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        if where_ids.is_empty() || friends.is_empty() {
            return Ok(HashSet::new());
        }
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES} WHERE w.owner_id = $1 AND w.id = ANY($2)"
        )))
        .bind(owner)
        .bind(where_ids)
        .fetch_all(&self.core.db)
        .await?;
        let ctx = self.ctx_of(owner).await?;
        let now = Utc::now();
        let mut since = graph::friends_since_many(&self.core, owner, friends).await?;
        since.retain(|friend, _| visibility::keeps_past(&ctx, *friend, now));
        Ok(rows
            .iter()
            .filter(|row| {
                let (audience, began) = (row.audience(), row.began());
                row.named() || since.iter().any(|(friend, since)| had(&audience, began, *friend, *since))
            })
            .map(|row| row.id)
            .collect())
    }

    /// Those of `friends` who saw `owner` precisely at `began`, when that was
    /// `audience`, and whom they do not hide from now.
    pub(crate) async fn who_saw(
        &self,
        owner: Uuid,
        audience: &Audience,
        began: DateTime<Utc>,
        friends: &[Uuid],
    ) -> AppResult<Vec<Uuid>> {
        let ctx = self.ctx_of(owner).await?;
        let now = Utc::now();
        let since = graph::friends_since_many(&self.core, owner, friends).await?;
        Ok(friends
            .iter()
            .copied()
            .filter(|friend| {
                since.get(friend).is_some_and(|since| had(audience, began, *friend, *since))
                    && visibility::keeps_past(&ctx, *friend, now)
            })
            .collect())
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
    /// recorded whatever [`Privacy::share_posts_on_map`] says, for the
    /// friends in its audience alone.
    ///
    /// [`Privacy::share_posts_on_map`]: crate::ctx::Privacy
    pub(crate) async fn record_position(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        position: SaidPosition,
        trip: Option<&TripCtx>,
    ) -> AppResult<Uuid> {
        let SaidPosition { visit_id, point, place, audience, at } = position;
        let recording = Recording {
            place,
            trip_id: trip.map(|trip| trip.id),
            visit_id,
            ..Recording::position(point, audience, at)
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
        let (audience, audience_ids) = recording.audience.to_stored();
        let (south, west, north, east) = extent(recording.point, recording.route.as_ref());
        let (place_id, place_name) = recording.place.clone().unwrap_or_default();
        // A place, trip or visit deleted meanwhile leaves no link.
        Ok(sqlx::query_scalar(
            "INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, place_id, place_name, audience,
                                     audience_ids, trip_id, recap, ongoing, route, route_started_at, route_ended_at,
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
        .bind(audience)
        .bind(audience_ids)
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

    /// Keeps a live fix of someone on a trip for the trip's recap, with who
    /// sees them there. A fix that arrives late is left out: nobody saw them
    /// live then, and who might have can no longer be told.
    pub(crate) async fn leave_trail(
        &self,
        ctx: &OwnerCtx,
        state: &mut LiveState,
        point: Point,
        at_ms: i64,
    ) -> AppResult<()> {
        let Some(trip) = &ctx.trip else { return Ok(()) };
        let now = Utc::now();
        if now.timestamp_millis() - at_ms > geoindex::LIVE_WINDOW.num_milliseconds() {
            return Ok(());
        }
        let mark = state.trail.filter(|mark| mark.trip_id == trip.id);
        let count = mark.map_or(0, |mark| mark.count);
        let step = TRAIL_STEP_M * 2f64.powf(f64::from(count) / TRAIL_DOUBLES_AFTER);
        if at_ms < trip.started_ms || mark.is_some_and(|mark| math::distance(mark.at, point) < step) {
            return Ok(());
        }
        let seen_by = Audience::of(ctx, now);
        let (audience, audience_ids) = seen_by.to_stored();
        sqlx::query(
            "INSERT INTO geo_trip_points (trip_id, at, lat, lng, audience, audience_ids)
             SELECT id, $2, $3, $4, $5, $6 FROM geo_trips WHERE id = $1 AND status = 1 ON CONFLICT DO NOTHING",
        )
        .bind(trip.id)
        // A phone's clock may run ahead: what is seen now must not count as
        // later than a friendship that begins in a moment.
        .bind(DateTime::from_timestamp_millis(at_ms).unwrap_or_default().min(now))
        .bind(point.0)
        .bind(point.1)
        .bind(audience)
        .bind(audience_ids)
        .execute(&self.core.db)
        .await?;
        state.trail = Some(TrailMark { trip_id: trip.id, at: point, count: count + 1 });
        Ok(())
    }

    async fn trail(&self, conn: &mut PgConnection, trip_id: Uuid, since: DateTime<Utc>) -> AppResult<Vec<TrailPoint>> {
        Ok(sqlx::query_as(
            "SELECT at, lat, lng, audience, audience_ids FROM geo_trip_points WHERE trip_id = $1 AND at >= $2 ORDER BY at",
        )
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

    /// Who may have the recap of a trip that is about to end, asked before
    /// the transaction that ends it; `None` when there is to be none.
    pub(crate) async fn recap_audience(&self, trip: &TripRow) -> AppResult<Option<Audience>> {
        let ctx = self.ctx_of(trip.user_id).await?;
        if !ctx.active || !ctx.privacy.share_posts_on_map {
            return Ok(None);
        }
        if trip.dest_hidden {
            return Ok(Some(Audience::nobody()));
        }
        if trip.shared_with.is_empty() {
            return Ok(Some(Audience::of(&ctx, Utc::now())));
        }
        Ok(Some(Audience::Only(self.trip_viewers(trip).await?)))
    }

    /// A trip ended: what was going on along it (a stream) gets its way so
    /// far, the recap is recorded for `audience`, and the kept way goes.
    pub(crate) async fn close_trail(
        &self,
        conn: &mut PgConnection,
        trip: &TripRow,
        audience: Option<Audience>,
    ) -> AppResult<()> {
        let ongoing: Vec<Ongoing> = sqlx::query_as(
            "SELECT id, owner_id, trip_id, at, audience, audience_ids FROM geo_wheres WHERE trip_id = $1 AND ongoing FOR UPDATE",
        )
        .bind(trip.id)
        .fetch_all(&mut *conn)
        .await?;
        for thing in ongoing {
            self.add_route(&mut *conn, &thing).await?;
        }
        let recap = match audience {
            Some(audience) => {
                let trail = self.trail(&mut *conn, trip.id, DateTime::UNIX_EPOCH).await?;
                let private = self.private_places(&mut *conn, trip.id).await?;
                shared_part(&trail, &private)
                    .map(|(route, seen_by)| (route, audience.and(&seen_by)))
                    .filter(|(_, audience)| !audience.is_nobody())
                    // Nothing of it is for others: the traveller has all of it.
                    .or_else(|| Some((route_of(&trail)?, Audience::nobody())))
            }
            None => None,
        };
        if let Some((route, audience)) = recap {
            let private = audience.is_nobody();
            let point = route.points[0];
            let recording = Recording {
                at: route.ended_at,
                trip_id: Some(trip.id),
                route: Some(route),
                recap: true,
                ..Recording::position(point, audience, Utc::now())
            };
            let where_id = self.insert_where(&mut *conn, trip.user_id, None, &recording, false).await?;
            let destination = trip.told_name();
            let summary = if destination.is_empty() {
                Localized::new("おでかけしたよ！", "Went on a trip")
            } else {
                Localized::new(format!("{destination}までおでかけしたよ！"), format!("Went to {destination}"))
            };
            let audience = if private { ActivityAudience::Private } else { ActivityAudience::Friends };
            let entry = ActivityEntry::new(trip.user_id, RECAP_KIND, audience, summary)
                .path("/map")
                .data(serde_json::json!({ "trip_id": trip.id, "mode": trip.mode }))
                .happened_at(Some(where_id))
                .needing_where();
            outbound::activity(&mut *conn, &entry).await?;
        }
        sqlx::query("DELETE FROM geo_trip_points WHERE trip_id = $1").bind(trip.id).execute(conn).await?;
        Ok(())
    }

    /// Who sees `owner` precisely has changed. What is going on along a trip
    /// becomes a way at its end, which is for those who saw all of it: whoever
    /// is shut out now will not have it, and loses it at once, as they lose
    /// the trip. Left to the end ([`Self::add_route`]), it would go or stay by
    /// whether the owner moved after that.
    pub(crate) async fn narrow_ongoing(&self, owner: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let ongoing: Vec<Ongoing> = sqlx::query_as(
            "SELECT id, owner_id, trip_id, at, audience, audience_ids FROM geo_wheres
             WHERE owner_id = $1 AND ongoing AND trip_id IS NOT NULL FOR UPDATE",
        )
        .bind(owner)
        .fetch_all(&mut *tx)
        .await?;
        if ongoing.is_empty() {
            return Ok(());
        }
        let seen_by = Audience::of(&self.ctx_of(owner).await?, Utc::now());
        let mut narrowed = Vec::new();
        for thing in &ongoing {
            let before = Audience::from_stored(thing.audience, &thing.audience_ids);
            let audience = before.clone().and(&seen_by);
            if audience == before {
                continue;
            }
            let (audience, audience_ids) = audience.to_stored();
            sqlx::query("UPDATE geo_wheres SET audience = $2, audience_ids = $3 WHERE id = $1")
                .bind(thing.id)
                .bind(audience)
                .bind(audience_ids)
                .execute(&mut *tx)
                .await?;
            narrowed.push(thing.id);
        }
        withdrawn_from_some(&mut tx, owner, &narrowed).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Gives something that lasted the way its owner went meanwhile. It is
    /// then for those who saw the whole of it.
    async fn add_route(&self, conn: &mut PgConnection, thing: &Ongoing) -> AppResult<()> {
        let Some(trip_id) = thing.trip_id else { return Ok(()) };
        let trail = self.trail(&mut *conn, trip_id, thing.at).await?;
        let private = self.private_places(&mut *conn, trip_id).await?;
        let Some((route, seen_by)) = shared_part(&trail, &private) else { return Ok(()) };
        let before = Audience::from_stored(thing.audience, &thing.audience_ids);
        let audience = before.clone().and(&seen_by);
        let narrowed = audience != before;
        let (audience, audience_ids) = audience.to_stored();
        let (south, west, north, east) = extent(route.points[0], Some(&route));
        sqlx::query(
            "UPDATE geo_wheres SET route = $2, route_started_at = $3, route_ended_at = $4, south = LEAST(south, $5),
                    west = LEAST(west, $6), north = GREATEST(north, $7), east = GREATEST(east, $8),
                    audience = $9, audience_ids = $10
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
        .bind(audience)
        .bind(audience_ids)
        .execute(&mut *conn)
        .await?;
        if narrowed {
            withdrawn_from_some(conn, thing.owner_id, &[thing.id]).await?;
        }
        Ok(())
    }
}

/// A `Where` recorded as ongoing, for its route.
#[derive(sqlx::FromRow)]
struct Ongoing {
    id: Uuid,
    owner_id: Uuid,
    trip_id: Option<Uuid>,
    at: DateTime<Utc>,
    audience: i16,
    audience_ids: Vec<Uuid>,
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
        withdrawn_from_some(&mut *conn, owner_id, &ids).await?;
        let recaps: Vec<Uuid> = gone.iter().filter(|row| row.recap).map(|row| row.id).collect();
        if !recaps.is_empty() {
            let deleted = RecapDeleted { owner_id, where_ids: recaps };
            events::emit(&mut *conn, RECAP_DELETED, Key::of("user", owner_id), None, &deleted).await?;
        }
    }
    Ok(())
}

/// Some people may not have these any more (deleted ones: nobody may).
async fn withdrawn_from_some(conn: &mut PgConnection, owner_id: Uuid, where_ids: &[Uuid]) -> AppResult<()> {
    for ids in where_ids.chunks(MAX_WITHDRAWN) {
        let withdrawn = WhereWithdrawn { owner_id, where_ids: ids.to_vec() };
        events::emit(&mut *conn, WHERE_WITHDRAWN, Key::of("user", owner_id), None, &withdrawn).await?;
    }
    Ok(())
}

/// What something `ctx`'s owner posts at `now` says of where it happened: their last position with
/// who sees it, or why it says nothing. The one check for what is posted ([`Whereabouts::here`]) and
/// for what the author is told before ([`Geo::own_location`]).
pub(crate) fn postable<'a>(
    state: Option<&'a LiveState>,
    ctx: &OwnerCtx,
    now: DateTime<Utc>,
) -> Result<(&'a LiveState, Audience), PostedPlace> {
    if !ctx.active || !ctx.privacy.share_posts_on_map {
        return Err(PostedPlace::POSTED_PLACE_OFF);
    }
    let state = state
        .filter(|state| !state.mocked && visibility::is_live(&state.pin, now))
        .ok_or(PostedPlace::POSTED_PLACE_NO_POSITION)?;
    let audience = Audience::of(ctx, now);
    if audience.is_nobody() {
        return Err(PostedPlace::POSTED_PLACE_SEEN_BY_NOBODY);
    }
    Ok((state, audience))
}

#[async_trait]
impl Whereabouts for Geo {
    async fn here(&self, owner: Uuid, acted_at: Time) -> AppResult<Option<Spot>> {
        let now = Utc::now();
        // What is handled late says nothing about where they are now.
        if now - acted_at > geoindex::LIVE_WINDOW {
            return Ok(None);
        }
        // The position before the rules: whoever these let see it saw it then.
        // The other way round a freeze and a step in between would show it.
        let state = self.load_state(owner).await?;
        let ctx = self.ctx_of(owner).await?;
        let Ok((state, audience)) = postable(state.as_ref(), &ctx, now) else { return Ok(None) };
        let trip_id = ctx.trip.as_ref().map(|trip| trip.id);
        Ok(Some(Spot::seal(Recording {
            trip_id,
            ..Recording::position(state.pin.position(), audience, acted_at.min(now))
        })))
    }

    fn named(&self, place: NamedPlace) -> Option<Spot> {
        geoindex::valid_coordinates(place.lat, place.lng).then(|| {
            Spot::seal(Recording {
                source: Source::NamedPlace,
                place: Some((place.place_id, place.name.chars().take(MAX_NAME_CHARS).collect())),
                ..Recording::position((place.lat, place.lng), Audience::Friends, Utc::now())
            })
        })
    }

    async fn record(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        subject: Option<SubjectKey>,
        spot: Spot,
        ongoing: bool,
    ) -> AppResult<Uuid> {
        let recording = spot
            .open::<Recording>()
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("a spot that is not from the geo domain")))?;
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
             RETURNING id, owner_id, trip_id, at, audience, audience_ids",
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

    /// A way straight to the north, a point every 100 m, seen by all friends.
    fn way(points: u32) -> Vec<TrailPoint> {
        let now = Utc::now();
        (0..points)
            .map(|i| {
                let (lat, lng) = math::destination(10.0, 20.0, 0.0, f64::from(i) * 100.0);
                TrailPoint { at: now + Duration::minutes(i.into()), lat, lng, audience: 0, audience_ids: Vec::new() }
            })
            .collect()
    }

    #[test]
    fn what_others_have_of_a_way_stops_short_of_private_places() {
        let trail = way(21);
        let (route, seen_by) = shared_part(&trail, &[]).unwrap();
        assert_eq!((route.points.len(), seen_by), (2, Audience::Friends));
        let private = |i: usize, radius_m| (trail[i].lat, trail[i].lng, radius_m);
        // From home (80 m) to work (150 m), past a private place on the way.
        let (route, _) = shared_part(&trail, &[private(0, 80.0), private(20, 150.0), private(10, 50.0)]).unwrap();
        assert_eq!(route.points, vec![trail[3].point(), trail[16].point()]);
        assert_eq!((route.started_at, route.ended_at), (trail[3].at, trail[16].at), "nor when they were there");
        assert!(shared_part(&trail, &[private(10, 5000.0)]).is_none(), "all of it was at home");
        assert!(shared_part(&trail[..4], &[private(0, 80.0)]).is_none(), "one point is no way");
    }

    #[test]
    fn a_way_is_for_who_saw_all_of_it() {
        let (ren, kai) = (Uuid::now_v7(), Uuid::now_v7());
        let mut trail = way(6);
        (trail[2].audience, trail[2].audience_ids) = (1, vec![ren]);
        assert_eq!(shared_part(&trail, &[]).unwrap().1, Audience::FriendsExcept(vec![ren]));
        (trail[4].audience, trail[4].audience_ids) = (2, vec![ren, kai]);
        assert_eq!(shared_part(&trail, &[]).unwrap().1, Audience::Only(vec![kai]));
        (trail[5].audience, trail[5].audience_ids) = (2, Vec::new());
        assert!(shared_part(&trail, &[]).unwrap().1.is_nobody());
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
