//! Where things happened (`tokuly.common.v1.Where`): recording it for every
//! domain, and the one path that reads it. Also `WhereService`.
//!
//! Other domains reach this module through [`tokuly_core::wheres`] (they do
//! not depend on this crate) and keep at most the ID of a row. The activity
//! log, which puts things on the map, asks [`Geo::seen_wheres`],
//! [`Geo::wheres_near`] and [`Geo::who_may_have`].
//!
//! Who may have a `Where`:
//! - its owner, always;
//! - a place the owner **named**: whoever may see the thing it is on, which
//!   the caller has decided;
//! - the owner's **own position**: a friend who sees the owner's precise,
//!   live position at the moment of reading ([`visibility::sees_live`]), and
//!   already did when it was recorded (the stored [`Audience`]: lifting ghost
//!   mode does not reveal what was posted meanwhile). Everyone else gets the
//!   thing without it, exactly as if nothing had been recorded.
//!
//! A trip's recap is the traveller's position as a whole, for the friends
//! who could see the trip; towards a friend or a private place its route
//! ends where only the traveller may look, so it is the traveller's alone.
use std::collections::{HashMap, HashSet};

use async_trait::async_trait;
use chrono::{DateTime, Duration, Utc};
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use tokuly_core::{
    events, geoindex,
    outbound::{self, ActivityAudience, ActivityEntry, Localized},
    prelude::*,
    wheres::{NamedPlace, Route, Source, Spot, SubjectKey, Where, Whereabouts},
};
use tokuly_proto::geo::{RemoveWhereRequest, RemoveWhereResponse, WhereService, remove_where_request::Target};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::TripCtx,
    math::{self, Point},
    state::LiveState,
    trips::TripRow,
    visibility::{self, Audience},
};

/// `geo.recap.deleted`: trips' recaps are gone, and with them the entries
/// that show them.
pub const RECAP_DELETED: &str = "geo.recap.deleted";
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
/// Friends' recaps are looked up this far back, and at most so many.
const RECAP_DAYS: i64 = 30;
const MAX_RECAPS: i64 = 500;
/// Things shown along one recap.
const MAX_ALONG: i64 = 20;
const MAX_NAME_CHARS: usize = 120;

/// Payload of [`RECAP_DELETED`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecapDeleted {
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
    at: DateTime<Utc>,
}

impl Recording {
    fn position(point: Point, audience: Audience, at: DateTime<Utc>) -> Self {
        Self { source: Source::OwnPosition, point, place: None, audience, trip_id: None, route: None, recap: false, at }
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

fn route_of(trail: &[(DateTime<Utc>, f64, f64)]) -> Option<Route> {
    let points = simplified(&trail.iter().map(|(_, lat, lng)| (*lat, *lng)).collect::<Vec<_>>());
    let (started_at, ended_at) = (trail.first()?.0, trail.last()?.0);
    (points.len() >= 2 && started_at < ended_at).then_some(Route { points, started_at, ended_at })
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

impl WhereRow {
    fn named(&self) -> bool {
        self.source == Source::NamedPlace as i16
    }

    fn audience(&self) -> Audience {
        Audience::from_stored(self.audience, &self.audience_ids)
    }

    /// The rule (see the module documentation). `live`: the owners among
    /// `viewer`'s friends whose precise, live position they see now.
    fn may_be_had(&self, viewer: Option<Uuid>, live: &HashSet<Uuid>) -> bool {
        self.named()
            || viewer.is_some_and(|viewer| {
                viewer == self.owner_id || (live.contains(&self.owner_id) && self.audience().includes(viewer))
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

impl Geo {
    /// Those of `owners` who are friends of `viewer` and whose precise, live
    /// position the viewer sees right now.
    async fn seen_live(&self, viewer: Uuid, owners: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        if owners.iter().all(|owner| *owner == viewer) {
            return Ok(HashSet::new());
        }
        let owners: HashSet<Uuid> = owners.iter().copied().filter(|owner| *owner != viewer).collect();
        let friends: Vec<Uuid> =
            graph::friend_ids(&self.core, viewer).await?.into_iter().filter(|friend| owners.contains(friend)).collect();
        let contexts = self.ctx_many(&friends).await?;
        let states = self.load_states(&friends).await?;
        let now = Utc::now();
        Ok(friends
            .into_iter()
            .zip(states)
            .filter(|(friend, state)| {
                contexts
                    .get(friend)
                    .is_some_and(|ctx| visibility::sees_live(ctx, state.as_ref().map(|state| &state.pin), viewer, now))
            })
            .map(|(friend, _)| friend)
            .collect())
    }

    async fn shown(&self, viewer: Option<Uuid>, rows: Vec<WhereRow>) -> AppResult<Vec<Where>> {
        let owners: Vec<Uuid> = rows.iter().filter(|row| !row.named()).map(|row| row.owner_id).collect();
        let live = match viewer {
            Some(viewer) => self.seen_live(viewer, &owners).await?,
            None => HashSet::new(),
        };
        Ok(rows.into_iter().filter(|row| row.may_be_had(viewer, &live)).map(|row| row.shown_to(viewer)).collect())
    }

    /// Those of these `Where`s that `viewer` (`None`: a visitor) may have
    /// right now, by ID. The caller has made sure they may see the things.
    pub async fn seen_wheres(&self, viewer: Option<Uuid>, ids: &[Uuid]) -> AppResult<HashMap<Uuid, Where>> {
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let rows: Vec<WhereRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {WHERE_COLUMNS} FROM {WHERES} WHERE w.id = ANY($1)")))
                .bind(ids)
                .fetch_all(&self.core.db)
                .await?;
        Ok(self.shown(viewer, rows).await?.into_iter().map(|place| (place.id, place)).collect())
    }

    /// What `viewer` may have of these owners' `Where`s in a time span and a
    /// viewport, newest first. A page that is full may have more after it.
    /// The caller drops those whose thing the viewer may not see.
    pub async fn wheres_near(&self, viewer: Uuid, query: &Nearby<'_>) -> AppResult<Vec<Where>> {
        let live = self.seen_live(viewer, query.owners).await?;
        let (south_west, north_east) = query.bounds.unwrap_or(((-90.0, -180.0), (90.0, 180.0)));
        let rows: Vec<WhereRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {WHERE_COLUMNS} FROM {WHERES}
             WHERE w.owner_id = ANY($2) AND w.at >= $4 AND w.at < $5
               AND (w.source = 2 OR w.owner_id = $1 OR (w.owner_id = ANY($3) AND {had}))
               AND w.south <= $8 AND w.north >= $6
               AND CASE WHEN $7 <= $9 THEN w.west <= $9 AND w.east >= $7 ELSE w.east >= $7 OR w.west <= $9 END
               AND ($10::timestamptz IS NULL OR (w.at, w.id) < ($10, $11))
             ORDER BY w.at DESC, w.id DESC LIMIT $12",
            had = Audience::sql_includes("w.audience", "w.audience_ids", "$1"),
        )))
        .bind(viewer)
        .bind(query.owners)
        .bind(Vec::from_iter(live.iter().copied()))
        .bind(query.from)
        .bind(query.to)
        .bind(south_west.0)
        .bind(south_west.1)
        .bind(north_east.0)
        .bind(north_east.1)
        .bind(query.after.map(|(at, _)| at))
        .bind(query.after.map(|(_, id)| id))
        .bind(query.limit)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .filter(|row| row.may_be_had(Some(viewer), &live))
            .map(|row| row.shown_to(Some(viewer)))
            .collect())
    }

    /// The recaps of these friends that `viewer` may have right now: the
    /// entries that show them exist for the viewer only then.
    pub async fn recaps_seen(&self, viewer: Uuid, owners: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let live = Vec::from_iter(self.seen_live(viewer, owners).await?);
        if live.is_empty() {
            return Ok(Vec::new());
        }
        Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT w.id FROM geo_wheres w
             WHERE w.owner_id = ANY($2) AND w.recap AND w.at > $3 AND {had}
             ORDER BY w.at DESC LIMIT {MAX_RECAPS}",
            had = Audience::sql_includes("w.audience", "w.audience_ids", "$1"),
        )))
        .bind(viewer)
        .bind(live)
        .bind(Utc::now() - Duration::days(RECAP_DAYS))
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
        let mut along: HashMap<Uuid, Vec<Where>> = HashMap::new();
        for place in self.shown(Some(viewer), rows).await? {
            if let Some(trip_id) = place.trip_id {
                along.entry(trip_id).or_default().push(place);
            }
        }
        Ok(along)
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
        let ctx = self.ctx_of(row.owner_id).await?;
        let state = self.load_state(row.owner_id).await?;
        let (pin, now) = (state.as_ref().map(|state| &state.pin), Utc::now());
        let audience = row.audience();
        Ok(friends
            .iter()
            .copied()
            .filter(|friend| audience.includes(*friend) && visibility::sees_live(&ctx, pin, *friend, now))
            .collect())
    }

    /// Deletes these `Where`s, with the entries that showed them.
    pub async fn forget_wheres(&self, conn: &mut PgConnection, ids: &[Uuid]) -> AppResult<()> {
        if !ids.is_empty() {
            sqlx::query("DELETE FROM geo_wheres WHERE id = ANY($1)").bind(ids).execute(conn).await?;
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
        let recaps: Vec<Uuid> = sqlx::query_scalar(
            "WITH gone AS (
                 DELETE FROM geo_wheres
                 WHERE owner_id = $1 AND source = 1
                   AND ((at >= $2 AND at < $3) OR (route_started_at < $3 AND route_ended_at >= $2))
                 RETURNING id, recap
             )
             SELECT id FROM gone WHERE recap",
        )
        .bind(owner)
        .bind(from)
        .bind(to)
        .fetch_all(&mut *conn)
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
        recaps_deleted(conn, owner, recaps).await
    }

    /// Deletes the recaps of trips that are about to be deleted.
    pub(crate) async fn forget_recaps(&self, conn: &mut PgConnection, trip_ids: &[Uuid]) -> AppResult<()> {
        let gone: Vec<(Uuid, Uuid)> =
            sqlx::query_as("DELETE FROM geo_wheres WHERE recap AND trip_id = ANY($1) RETURNING owner_id, id")
                .bind(trip_ids)
                .fetch_all(&mut *conn)
                .await?;
        let mut by_owner: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
        for (owner, id) in gone {
            by_owner.entry(owner).or_default().push(id);
        }
        for (owner, ids) in by_owner {
            recaps_deleted(&mut *conn, owner, ids).await?;
        }
        Ok(())
    }

    /// The person said where they are, or it follows from where they were:
    /// recorded whatever [`Privacy::share_posts_on_map`] says, for the
    /// friends in `audience` alone.
    ///
    /// [`Privacy::share_posts_on_map`]: crate::ctx::Privacy
    pub(crate) async fn record_position(
        &self,
        conn: &mut PgConnection,
        owner: Uuid,
        point: Point,
        place: Option<(Option<Uuid>, String)>,
        audience: Audience,
        trip: Option<&TripCtx>,
    ) -> AppResult<Uuid> {
        let trip_id = trip.map(|trip| trip.id);
        let recording = Recording { place, trip_id, ..Recording::position(point, audience, Utc::now()) };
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
        // A place or trip deleted meanwhile leaves no link.
        Ok(sqlx::query_scalar(
            "INSERT INTO geo_wheres (owner_id, source, subject_type, subject_id, lat, lng, place_id, place_name, audience,
                                     audience_ids, trip_id, recap, ongoing, route, route_started_at, route_ended_at,
                                     south, west, north, east, at)
             VALUES ($1, $2, $3, $4, $5, $6, (SELECT id FROM geo_places WHERE id = $7), $8, $9, $10,
                     (SELECT id FROM geo_trips WHERE id = $11), $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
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
        .fetch_one(conn)
        .await?)
    }

    // ── Trips ────────────────────────────────────────────────────────────

    /// Keeps a live fix of someone on a trip for the trip's recap.
    pub(crate) async fn leave_trail(
        &self,
        trip: &TripCtx,
        state: &mut LiveState,
        point: Point,
        at_ms: i64,
    ) -> AppResult<()> {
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
        .bind(DateTime::from_timestamp_millis(at_ms).unwrap_or_default())
        .bind(point.0)
        .bind(point.1)
        .execute(&self.core.db)
        .await?;
        state.trail = Some(TrailMark { trip_id: trip.id, at: point, count: count + 1 });
        Ok(())
    }

    async fn trail(
        &self,
        conn: &mut PgConnection,
        trip_id: Uuid,
        since: DateTime<Utc>,
    ) -> AppResult<Vec<(DateTime<Utc>, f64, f64)>> {
        Ok(sqlx::query_as("SELECT at, lat, lng FROM geo_trip_points WHERE trip_id = $1 AND at >= $2 ORDER BY at")
            .bind(trip_id)
            .bind(since)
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
            return Ok(Some(Audience::Only(Vec::new())));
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
        let ongoing: Vec<(Uuid, DateTime<Utc>)> =
            sqlx::query_as("SELECT id, at FROM geo_wheres WHERE trip_id = $1 AND ongoing")
                .bind(trip.id)
                .fetch_all(&mut *conn)
                .await?;
        for (id, since) in ongoing {
            self.add_route(&mut *conn, id, trip.id, since).await?;
        }
        if let Some(audience) = audience
            && let Some(route) = route_of(&self.trail(&mut *conn, trip.id, DateTime::UNIX_EPOCH).await?)
        {
            let private = matches!(&audience, Audience::Only(viewers) if viewers.is_empty());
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

    async fn add_route(
        &self,
        conn: &mut PgConnection,
        where_id: Uuid,
        trip_id: Uuid,
        since: DateTime<Utc>,
    ) -> AppResult<()> {
        let Some(route) = route_of(&self.trail(&mut *conn, trip_id, since).await?) else { return Ok(()) };
        let (south, west, north, east) = extent(route.points[0], Some(&route));
        sqlx::query(
            "UPDATE geo_wheres SET route = $2, route_started_at = $3, route_ended_at = $4, south = LEAST(south, $5),
                    west = LEAST(west, $6), north = GREATEST(north, $7), east = GREATEST(east, $8)
             WHERE id = $1",
        )
        .bind(where_id)
        .bind(sqlx::types::Json(route.points))
        .bind(route.started_at)
        .bind(route.ended_at)
        .bind(south)
        .bind(west)
        .bind(north)
        .bind(east)
        .execute(conn)
        .await?;
        Ok(())
    }
}

/// Says that recaps are gone, so their entries go too.
async fn recaps_deleted(conn: &mut PgConnection, owner_id: Uuid, where_ids: Vec<Uuid>) -> AppResult<()> {
    if where_ids.is_empty() {
        return Ok(());
    }
    let deleted = RecapDeleted { owner_id, where_ids };
    events::emit(conn, RECAP_DELETED, Key::of("user", owner_id), None, &deleted).await
}

#[async_trait]
impl Whereabouts for Geo {
    async fn here(&self, owner: Uuid, acted_at: Time) -> AppResult<Option<Spot>> {
        let now = Utc::now();
        // What is handled late says nothing about where they are now.
        if now - acted_at > geoindex::LIVE_WINDOW {
            return Ok(None);
        }
        let ctx = self.ctx_of(owner).await?;
        if !ctx.active || !ctx.privacy.share_posts_on_map {
            return Ok(None);
        }
        let Some(state) = self.load_state(owner).await? else { return Ok(None) };
        if state.mocked || !visibility::is_live(&state.pin, now) {
            return Ok(None);
        }
        let audience = Audience::of(&ctx, now);
        if matches!(&audience, Audience::Only(viewers) if viewers.is_empty()) {
            return Ok(None);
        }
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
        let over: Vec<(Uuid, Option<Uuid>, DateTime<Utc>)> = sqlx::query_as(
            "UPDATE geo_wheres SET ongoing = false
             WHERE owner_id = $1 AND subject_type = $2 AND subject_id = $3 AND ongoing RETURNING id, trip_id, at",
        )
        .bind(owner)
        .bind(subject.0)
        .bind(subject.1)
        .fetch_all(&mut *conn)
        .await?;
        for (id, trip_id, since) in over {
            if let Some(trip_id) = trip_id {
                // (Without a kept way the trip ended first, and gave it one.)
                self.add_route(&mut *conn, id, trip_id, since).await?;
            }
        }
        Ok(())
    }

    async fn forget(&self, conn: &mut PgConnection, subject: SubjectKey) -> AppResult<()> {
        sqlx::query("DELETE FROM geo_wheres WHERE subject_type = $1 AND subject_id = $2")
            .bind(subject.0)
            .bind(subject.1)
            .execute(conn)
            .await?;
        Ok(())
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
            let recaps: Vec<Uuid> = sqlx::query_scalar(
                "WITH gone AS (
                     DELETE FROM geo_wheres
                     WHERE owner_id = $1 AND (id = $2 OR (subject_type = $3 AND subject_id = $4)) RETURNING id, recap
                 )
                 SELECT id FROM gone WHERE recap",
            )
            .bind(user_id)
            .bind(where_id)
            .bind(subject.map(|(subject_type, _)| subject_type))
            .bind(subject.map(|(_, id)| id))
            .fetch_all(&mut *tx)
            .await?;
            recaps_deleted(&mut tx, user_id, recaps).await?;
            tx.commit().await?;
            ok(RemoveWhereResponse::default())
        })
        .await
    }
}

#[cfg(test)]
mod tests {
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

    #[test]
    fn standing_still_is_no_route() {
        let now = Utc::now();
        assert_eq!(route_of(&[]), None);
        assert_eq!(route_of(&[(now, 10.0, 20.0)]), None);
        let route = route_of(&[(now, 10.0, 20.0), (now + Duration::minutes(5), 10.01, 20.0)]).unwrap();
        assert_eq!(route.points, vec![(10.0, 20.0), (10.01, 20.0)]);
        assert_eq!(extent(route.points[0], Some(&route)), (10.0, 20.0, 10.01, 20.0));
    }
}
