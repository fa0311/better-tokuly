//! Trips ("on my way"): a destination, a live ETA, and arrival detection.
//! Also `TripService`.
//!
//! A trip's ETA is recomputed by the pipeline from the traveller's live
//! position ([`Geo::advance_trip`]): the remaining straight-line distance,
//! scaled by how the planned route compared to the straight line at the
//! start. A trip towards a friend follows them — as far as the traveller is
//! allowed to see them (ghost mode applies).
//!
//! A trip is made of the traveller's true position, so it is shown only to
//! the friends it is shared with who see the traveller precisely
//! ([`TripRow::viewers`]). A trip towards a friend also says where that
//! friend is (the distance left, the arrival): besides the friend, only
//! people who see both of them precisely get it, and only while the
//! traveller sees the friend precisely too. A trip to a plan is shared with
//! the traveller's friends in the plan ([`Geo::follow_plan`]).
//!
//! A trip remembers whose map it was put on (`seen_by`): whatever takes it from
//! somebody, they are told ([`Geo::tell_trip`]), and only they.
use std::time::Duration;

use chrono::{DateTime, Utc};
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    jobs::Turns,
    outbound::{self, Localized, NotificationRequest},
    outings::Outing,
    prelude::*,
};
use tokuly_proto::geo::{destination::Target, geo_event::Event, *};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::{OwnerCtx, TripCtx},
    geocode::Gazetteer,
    math::{self, Point},
    owed::{self, Owed},
    places::{self, PRIVATE, PUBLIC},
    routing,
    sight::{self, Onlookers},
    state::LiveState,
};

const ACTIVE: i16 = TripStatus::TRIP_STATUS_ACTIVE as i16;
const ARRIVED: i16 = TripStatus::TRIP_STATUS_ARRIVED as i16;
const CANCELLED: i16 = TripStatus::TRIP_STATUS_CANCELLED as i16;

/// Arrival radius around a bare point, and around a friend.
const POINT_RADIUS_M: f64 = 60.0;
const FRIEND_RADIUS_M: f64 = 50.0;
/// Trip progress is stored and pushed at most this often...
const PROGRESS_EVERY_MS: i64 = 20_000;
/// ...unless the ETA moved by at least this much.
const ETA_JUMP_MS: i64 = 60_000;

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct TripRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub dest_user_id: Option<Uuid>,
    pub dest_place_id: Option<Uuid>,
    /// The plan it leads to, for whose people it is.
    pub plan_id: Option<Uuid>,
    /// As the traveller reads it; others read [`TripRow::told_name`].
    pub dest_name: String,
    /// What others read instead, where that differs.
    pub dest_told_name: Option<String>,
    pub dest_lat: f64,
    pub dest_lng: f64,
    pub dest_hidden: bool,
    pub mode: i16,
    pub status: i16,
    pub started_at: DateTime<Utc>,
    pub ended_at: Option<DateTime<Utc>>,
    pub eta: Option<DateTime<Utc>>,
    pub distance_remaining_m: f64,
    pub route_polyline: String,
    pub shared_with: Vec<Uuid>,
    pub notify_on_arrival: bool,
    /// One more with every change: every `UPDATE` of what a trip says raises it.
    pub revision: i64,
    /// Whose map it was put on and not taken off since; never the traveller.
    pub seen_by: Vec<Uuid>,
}

/// What a trip is told for ([`Geo::tell_trip`]).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Told {
    /// It says something new, to everybody who sees it.
    News,
    /// Who sees it may have changed: only they hear of it.
    Sight,
}

const TRIP_COLUMNS: &str = "id, user_id, dest_user_id, dest_place_id, plan_id, dest_name, dest_told_name, dest_lat, dest_lng, dest_hidden, mode, status, started_at, ended_at, eta, \
                            distance_remaining_m, route_polyline, shared_with, notify_on_arrival, revision, seen_by";

/// A trip under way, or that ended within the day: what a plan shows of who is coming and who is there.
const OF_THE_DAY: &str = "(status = 1 OR ended_at > now() - interval '24 hours')";

/// A trip that was deleted, and whose map it was on ([`Geo::delete_trips`]).
#[derive(Debug, sqlx::FromRow)]
pub(crate) struct DeletedTrip {
    id: Uuid,
    pub user_id: Uuid,
    revision: i64,
    seen_by: Vec<Uuid>,
}

/// The trip is not the recipient's to see any more.
fn trip_gone(row: &TripRow) -> Event {
    let gone = TripGone { trip_id: row.id.to_string(), revision: row.revision, ..Default::default() };
    Event::TripGone(Box::new(gone))
}

fn trip_not_found() -> AppError {
    AppError::not_found("TRIP_NOT_FOUND", "trip not found")
}

/// A destination resolved to coordinates.
struct Resolved {
    user_id: Option<Uuid>,
    place_id: Option<Uuid>,
    plan_id: Option<Uuid>,
    point: Point,
    name: String,
    /// What others are told instead of `name`.
    told_name: Option<String>,
    arrive_radius_m: f64,
    /// Coordinates are for the traveller only.
    hidden: bool,
}

/// The ETA for what is left of a trip: the planned pace applied to the
/// remaining straight-line distance (a typical pace when there is no plan).
pub(crate) fn eta_seconds(trip: &TripCtx, remaining_m: f64) -> f64 {
    if trip.plan_distance_m > 1.0 && trip.plan_duration_s > 0 {
        remaining_m * trip.plan_duration_s as f64 / trip.plan_distance_m
    } else {
        let mode = routing::travel_mode(trip.mode.into());
        routing::typical_duration(mode, remaining_m)
    }
}

impl TripRow {
    /// The destination's name for everyone but the traveller.
    pub(crate) fn told_name(&self) -> &str {
        self.dest_told_name.as_deref().unwrap_or(&self.dest_name)
    }

    /// Whether maps still show it: under way, or in the list of its plan.
    fn on_maps(&self) -> bool {
        self.status == ACTIVE || self.plan_id.is_some()
    }

    /// Whom the trip says something about: the traveller, and the friend they
    /// are heading to.
    fn people(&self) -> Vec<Uuid> {
        std::iter::once(self.user_id).chain(self.dest_user_id).collect()
    }

    /// The friends who may see the trip, given who sees its [`Self::people`]:
    /// those it is shared with (all friends when the list is empty) who see the
    /// traveller precisely — and, for a trip towards a friend, who are that
    /// friend or see them precisely as well, while the traveller does too.
    fn viewers(&self, onlookers: &Onlookers) -> Vec<Uuid> {
        let mut viewers = onlookers.of(self.user_id);
        viewers.retain(|friend| self.shared_with.is_empty() || self.shared_with.contains(friend));
        if let Some(destination) = self.dest_user_id {
            let traveller_sees = onlookers.sees(destination, self.user_id);
            viewers.retain(|viewer| *viewer == destination || (traveller_sees && onlookers.sees(destination, *viewer)));
        }
        viewers
    }

    /// The trip as `viewer` may see it. Where the destination is a friend or
    /// a private place, only the traveller gets coordinates and the route.
    fn message(&self, user: tokuly_proto::common::UserSummary, viewer: Uuid) -> Trip {
        let reveal = viewer == self.user_id || !self.dest_hidden || self.dest_user_id == Some(viewer);
        let target = match (self.dest_user_id, self.dest_place_id, self.plan_id) {
            (Some(user_id), _, _) => Some(Target::UserId(user_id.to_string())),
            (None, _, Some(plan_id)) => Some(Target::PlanId(plan_id.to_string())),
            (None, Some(place_id), None) if reveal => Some(Target::PlaceId(place_id.to_string())),
            (None, None, None) => Some(Target::Position(Box::new(math::lat_lng(self.dest_lat, self.dest_lng)))),
            _ => None,
        };
        Trip {
            id: self.id.to_string(),
            user: user.into(),
            destination: Destination {
                target,
                name: if viewer == self.user_id { self.dest_name.clone() } else { self.told_name().to_owned() },
                resolved: reveal.then(|| math::lat_lng(self.dest_lat, self.dest_lng)).into(),
                ..Default::default()
            }
            .into(),
            mode: (self.mode as i32).into(),
            status: (self.status as i32).into(),
            started_at: ts(self.started_at),
            eta: opt_ts(self.eta),
            distance_remaining_meters: self.distance_remaining_m,
            route_polyline: if reveal { self.route_polyline.clone() } else { String::new() },
            ended_at: opt_ts(self.ended_at),
            shared_with_user_ids: if viewer == self.user_id {
                self.shared_with.iter().map(Uuid::to_string).collect()
            } else {
                Vec::new()
            },
            notify_on_arrival: self.notify_on_arrival,
            revision: self.revision,
            ..Default::default()
        }
    }
}

impl Geo {
    async fn trip_row(&self, trip_id: Uuid) -> AppResult<Option<TripRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {TRIP_COLUMNS} FROM geo_trips WHERE id = $1")))
            .bind(trip_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    async fn trip_message(&self, row: &TripRow, viewer: Uuid) -> AppResult<Trip> {
        Ok(row.message(tokuly_identity::summary(&self.core, row.user_id).await?, viewer))
    }

    /// A trip that `viewer` asks for, if it is theirs to see. If so it is
    /// written down first that they have it, and read again after that: a loss
    /// or an end from then on finds them there and is told, and one from before
    /// is in what they get.
    async fn readable(&self, row: TripRow, viewer: Uuid) -> AppResult<Option<TripRow>> {
        if row.user_id == viewer {
            return Ok(Some(row));
        }
        let sees = self.trip_viewers(&row).await?.contains(&viewer);
        if !sees || !row.on_maps() || row.seen_by.contains(&viewer) {
            return Ok(sees.then_some(row));
        }
        // Not on one that ended meanwhile, which is on nobody's map any more ([`TripRow::on_maps`]).
        sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE geo_trips SET seen_by = array_append(seen_by, $2)
             WHERE id = $1 AND $2 <> ALL(seen_by) AND (status = {ACTIVE} OR plan_id IS NOT NULL)"
        )))
        .bind(row.id)
        .bind(viewer)
        .execute(&self.core.db)
        .await?;
        let Some(row) = self.trip_row(row.id).await? else { return Ok(None) };
        Ok(self.trip_viewers(&row).await?.contains(&viewer).then_some(row))
    }

    /// Those of these trips that `viewer` may see right now, as they see them.
    async fn trips_seen_by(&self, rows: Vec<TripRow>, viewer: Uuid) -> AppResult<Vec<Trip>> {
        let mut visible = Vec::with_capacity(rows.len());
        for row in rows {
            visible.extend(self.readable(row, viewer).await?);
        }
        let users =
            tokuly_identity::summaries(&self.core, &visible.iter().map(|row| row.user_id).collect::<Vec<_>>()).await?;
        Ok(visible.iter().map(|row| row.message(tokuly_identity::users::pick(&users, row.user_id), viewer)).collect())
    }

    /// The friends who may see a trip right now.
    async fn trip_viewers(&self, row: &TripRow) -> AppResult<Vec<Uuid>> {
        Ok(row.viewers(&self.onlookers(&row.people()).await?))
    }

    /// Tells `row`'s viewers, on the transaction that asked who they are.
    async fn tell_of_trip(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        row: &TripRow,
        onlookers: &Onlookers,
        kind: &str,
        title: Localized,
    ) -> AppResult<()> {
        for recipient in row.viewers(onlookers) {
            let notification = NotificationRequest::new(
                recipient,
                kind,
                title.clone(),
                Localized::default(),
                tokuly_core::pages::map_friend(row.user_id),
            )
            .actor(row.user_id)
            .collapse(format!("geo.trip:{}", row.id))
            .data(serde_json::json!({ "trip_id": row.id }));
            outbound::notify(&mut **tx, &notification).await?;
        }
        Ok(())
    }

    /// Tells of a trip as it is now, each in their own view, and takes it off
    /// the maps of those who saw it and may not any more. The only place that
    /// pushes a trip.
    ///
    /// Who sees it is read from the rows, with the people it is about held and
    /// the trip locked, so what is delivered goes by the rules of its delivery.
    /// Two of these about one trip come one after the other. A push of the
    /// first that arrives after the second took the trip away carries no higher
    /// revision than that did, and an app leaves it out. Gives the trip as it was told.
    async fn tell_trip(&self, trip_id: Uuid, told: Told) -> AppResult<Option<TripRow>> {
        let Some(about) = self.trip_row(trip_id).await? else { return Ok(None) };
        // Asked outside: the transaction uses its own connection only.
        let user = tokuly_identity::summary(&self.core, about.user_id).await?;
        let mut tx = self.core.db.begin().await?;
        let held = sight::hold(&mut tx, &about.people()).await?;
        let row: Option<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {TRIP_COLUMNS} FROM geo_trips WHERE id = $1 FOR UPDATE"
        )))
        .bind(trip_id)
        .fetch_optional(&mut *tx)
        .await?;
        // Deleted meanwhile: whoever did told of it.
        let Some(mut row) = row else { return Ok(None) };
        let viewers = row.viewers(&self.onlookers_in(&mut tx, &held).await?);
        let lost: Vec<Uuid> = row.seen_by.iter().copied().filter(|viewer| !viewers.contains(viewer)).collect();
        let gained: Vec<Uuid> = viewers.iter().copied().filter(|viewer| !row.seen_by.contains(viewer)).collect();
        let hearing: Vec<Uuid> = match told {
            Told::News if row.status == ACTIVE => viewers.iter().copied().chain([row.user_id]).collect(),
            // One that is over is no news for whoever could see it from now on.
            Told::News => {
                viewers.iter().copied().filter(|viewer| row.seen_by.contains(viewer)).chain([row.user_id]).collect()
            }
            Told::Sight if row.status == ACTIVE => gained.clone(),
            Told::Sight => Vec::new(),
        };
        // Said before it is written down: should this end here, it is said again.
        self.push_many(lost.iter().copied(), trip_gone(&row)).await;
        let over = row.status != ACTIVE;
        if over {
            // Neither does its revision change below.
            self.push_trip(&row, &user, &hearing).await;
        }
        let on_maps: Vec<Uuid> = if row.on_maps() {
            let kept = row.seen_by.iter().filter(|viewer| !lost.contains(viewer));
            kept.chain(hearing.iter().filter(|viewer| gained.contains(viewer))).copied().collect()
        } else {
            // Over, and on nobody's map any more.
            Vec::new()
        };
        if on_maps != row.seen_by {
            // Whoever has it again after it was taken away must not take it for one that was late.
            let back = row.status == ACTIVE && !gained.is_empty();
            row = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "UPDATE geo_trips SET seen_by = $2, revision = revision + $3 WHERE id = $1 RETURNING {TRIP_COLUMNS}"
            )))
            .bind(trip_id)
            .bind(&on_maps)
            .bind(i64::from(back))
            .fetch_one(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        if !over {
            self.push_trip(&row, &user, &hearing).await;
        }
        Ok(Some(row))
    }

    /// Part of [`Self::tell_trip`]: the trip as each of these sees it.
    async fn push_trip(&self, row: &TripRow, user: &tokuly_proto::common::UserSummary, hearing: &[Uuid]) {
        for viewer in hearing {
            self.push(*viewer, Event::TripUpdated(Box::new(row.message(user.clone(), *viewer)))).await;
        }
    }

    /// Tells that a trip is over, and shows the traveller's pin without it.
    pub(crate) async fn tell_trip_ended(&self, trip_id: Uuid) -> AppResult<()> {
        let Some(row) = self.tell_trip(trip_id, Told::News).await? else { return Ok(()) };
        // Whoever stored it may have ended before the cached context was dropped.
        self.invalidate_ctx(&[row.user_id]).await;
        self.refresh_friends_live(row.user_id).await
    }

    /// Who sees `person` has changed: so may have who sees the trips that say
    /// where they are, their own and those towards them.
    pub(crate) async fn settle_trips(&self, person: Uuid) -> AppResult<()> {
        let trips: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT id FROM geo_trips WHERE status = {ACTIVE} AND (user_id = $1 OR dest_user_id = $1)
             UNION SELECT id FROM geo_trips WHERE user_id = $1 AND plan_id IS NOT NULL AND {OF_THE_DAY}"
        )))
        .bind(person)
        .fetch_all(&self.core.db)
        .await?;
        for trip_id in trips {
            self.tell_trip(trip_id, Told::Sight).await?;
        }
        Ok(())
    }

    /// Deletes trips on the transaction of whoever deletes what they come from.
    /// Once that is committed, [`Self::tell_deleted_trips`] takes them off maps.
    pub(crate) async fn delete_trips(&self, conn: &mut PgConnection, ids: &[Uuid]) -> AppResult<Vec<DeletedTrip>> {
        Ok(sqlx::query_as("DELETE FROM geo_trips WHERE id = ANY($1) RETURNING id, user_id, revision, seen_by")
            .bind(ids)
            .fetch_all(conn)
            .await?)
    }

    /// Takes deleted trips off the maps they were on, and off their traveller's.
    pub(crate) async fn tell_deleted_trips(&self, trips: Vec<DeletedTrip>) {
        for DeletedTrip { id, user_id, revision, seen_by } in trips {
            let gone = TripGone { trip_id: id.to_string(), revision, ..Default::default() };
            self.push_many(seen_by.into_iter().chain([user_id]), Event::TripGone(Box::new(gone))).await;
        }
    }

    async fn resolve_destination(
        &self,
        caller: Uuid,
        destination: Option<&Destination>,
        ja: bool,
    ) -> AppResult<Resolved> {
        let missing = || AppError::invalid("MISSING_DESTINATION", "a destination is required");
        let destination = destination.ok_or_else(missing)?;
        let given_name = destination.name.trim();
        ensure!(
            given_name.chars().count() <= 60 && !given_name.chars().any(char::is_control),
            invalid,
            "INVALID_NAME",
            "a destination name has at most 60 characters"
        );
        let named = |fallback: String| if given_name.is_empty() { fallback } else { given_name.to_owned() };
        match destination.target.as_ref().ok_or_else(missing)? {
            Target::UserId(user_id) => {
                let friend = parse_id(user_id)?;
                ensure!(
                    friend != caller && graph::are_friends(&self.core, caller, friend).await?,
                    precondition,
                    "NOT_FRIENDS",
                    "you can only head to a friend"
                );
                // Where the caller has the friend on their map: under FROZEN the
                // copy they were left with, like any pin that stopped moving.
                let point = self.seen_pin(friend, caller).await?.map(|seen| seen.position).ok_or_else(|| {
                    AppError::precondition(
                        "DESTINATION_UNAVAILABLE",
                        "this friend's location is not available to you right now",
                    )
                })?;
                let name = tokuly_identity::summary(&self.core, friend).await?.display_name;
                Ok(Resolved {
                    user_id: Some(friend),
                    place_id: None,
                    plan_id: None,
                    point,
                    name: named(name),
                    told_name: None,
                    arrive_radius_m: FRIEND_RADIUS_M,
                    hidden: true,
                })
            }
            Target::PlaceId(place_id) => {
                let place = self.visible_place(caller, place_id).await?;
                // A friend's place for friends is not the traveller's to show:
                // others get neither the spot nor its name, only the area. Nor
                // the name in the request: an app sends the place's own there.
                let anothers = place.owner_id != caller && place.visibility != PUBLIC;
                let told_name = anothers.then(|| {
                    let (lat, lng) = place.center();
                    Gazetteer::shared().nearest(lat, lng).map(|found| found.locality(ja).to_owned()).unwrap_or_default()
                });
                Ok(Resolved {
                    user_id: None,
                    place_id: Some(place.id),
                    plan_id: None,
                    point: place.center(),
                    name: named(place.name.clone()),
                    told_name,
                    arrive_radius_m: place.radius_m,
                    hidden: anothers || place.visibility == PRIVATE,
                })
            }
            Target::PlanId(plan_id) => {
                let plan_id = parse_id(plan_id)?;
                let plan = self.outing_of(plan_id, caller).await?;
                ensure!(plan.ahead, precondition, "PLAN_OVER", "the plan is over");
                let (point, name) =
                    plan.place.ok_or_else(|| AppError::precondition("PLAN_WITHOUT_PLACE", "the plan has no place"))?;
                Ok(Resolved {
                    user_id: None,
                    place_id: None,
                    plan_id: Some(plan_id),
                    point,
                    name: named(name),
                    told_name: None,
                    arrive_radius_m: POINT_RADIUS_M,
                    hidden: false,
                })
            }
            Target::Position(position) => {
                let point = places::clean_point(Some(position))?;
                let locality = Gazetteer::shared()
                    .nearest(point.0, point.1)
                    .map(|found| found.locality(ja).to_owned())
                    .unwrap_or_default();
                Ok(Resolved {
                    user_id: None,
                    place_id: None,
                    plan_id: None,
                    point,
                    name: named(locality),
                    told_name: None,
                    arrive_radius_m: POINT_RADIUS_M,
                    hidden: false,
                })
            }
        }
    }

    /// A plan `person` is in and has not declined, or `PLAN_NOT_FOUND`.
    async fn outing_of(&self, plan_id: Uuid, person: Uuid) -> AppResult<Outing> {
        self.core
            .outings
            .get(plan_id)
            .await?
            .filter(|plan| plan.people.contains(&person))
            .or_not_found("PLAN_NOT_FOUND", "plan not found")
    }

    /// Whom a trip of `traveller` to a plan is shared with: their friends in
    /// it, and themselves, so that the list is never the empty one of a trip
    /// for all friends.
    async fn company(&self, traveller: Uuid, plan: Option<&Outing>) -> AppResult<Vec<Uuid>> {
        let mut company = match plan.filter(|plan| plan.people.contains(&traveller)) {
            Some(plan) => graph::friend_ids(&self.core, traveller)
                .await?
                .into_iter()
                .filter(|friend| plan.people.contains(friend))
                .collect(),
            None => Vec::new(),
        };
        company.push(traveller);
        company.sort();
        Ok(company)
    }

    /// Brings the trips to a plan in line with who is in it now. Two of these
    /// may cross; whoever wrote looks again, so what stands in the end is what
    /// was last true.
    pub(crate) async fn follow_plan(&self, plan_id: Uuid) -> AppResult<()> {
        loop {
            let trips: Vec<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT {TRIP_COLUMNS} FROM geo_trips WHERE plan_id = $1 AND {OF_THE_DAY}"
            )))
            .bind(plan_id)
            .fetch_all(&self.core.db)
            .await?;
            if trips.is_empty() {
                return Ok(());
            }
            let plan = self.core.outings.get(plan_id).await?;
            let mut settled = true;
            for before in trips {
                let traveller = before.user_id;
                let company = self.company(traveller, plan.as_ref()).await?;
                let changed = company != before.shared_with;
                if changed {
                    settled = false;
                    sqlx::query("UPDATE geo_trips SET shared_with = $2, revision = revision + 1 WHERE id = $1")
                        .bind(before.id)
                        .bind(&company)
                        .execute(&self.core.db)
                        .await?;
                }
                // Also with nothing left to write: the event comes again when its handling
                // failed, and it may have written the company and told nobody.
                self.invalidate_ctx(&[traveller]).await;
                self.tell_trip(before.id, Told::Sight).await?;
                if changed && before.status == ACTIVE {
                    self.refresh_friends_live(traveller).await?;
                }
            }
            if settled {
                return Ok(());
            }
        }
    }

    /// Two people became friends: each is in the company of the other's trip
    /// to a plan both are in.
    pub(crate) async fn follow_plans_of(&self, a: Uuid, b: Uuid) -> AppResult<()> {
        let plans: Vec<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "SELECT DISTINCT plan_id FROM geo_trips WHERE user_id IN ($1, $2) AND plan_id IS NOT NULL AND {OF_THE_DAY}"
        )))
        .bind(a)
        .bind(b)
        .fetch_all(&self.core.db)
        .await?;
        for plan_id in plans {
            self.follow_plan(plan_id).await?;
        }
        Ok(())
    }

    /// The caller's last known position, or `LOCATION_UNKNOWN`.
    async fn position_of(&self, user_id: Uuid) -> AppResult<Point> {
        self.load_state(user_id)
            .await?
            .filter(|state| state.located())
            .map(|state| state.pin.position())
            .ok_or_else(|| AppError::precondition("LOCATION_UNKNOWN", "your location is not known yet"))
    }

    /// Ends a trip with `status`. Everyone watching it is told ([`Owed::TripEnded`]).
    /// Both this and the announcement of an arrival (when asked for) are requested in
    /// the same transaction: nobody finds the end again, and an arrival is announced
    /// exactly once however often it is detected.
    ///
    /// `completed`: the traveller arrived or ended it themselves, so it gets
    /// its recap ([`crate::wheres`]); one that was abandoned, replaced or cut
    /// off with a friendship gets none.
    async fn finish_trip(&self, trip_id: Uuid, status: i16, completed: bool) -> AppResult<Option<TripRow>> {
        let Some(before) = self.trip_row(trip_id).await?.filter(|row| row.status == ACTIVE) else { return Ok(None) };
        // (What the traveller is called says nothing about where anyone is.)
        let name = tokuly_identity::summary(&self.core, before.user_id).await?.display_name;
        let mut tx = self.core.db.begin().await?;
        let held = sight::hold(&mut tx, &before.people()).await?;
        let row: Option<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE geo_trips SET status = $2, ended_at = now(), revision = revision + 1,
                    distance_remaining_m = CASE WHEN $2 = {ARRIVED} THEN 0 ELSE distance_remaining_m END
             WHERE id = $1 AND status = {ACTIVE} RETURNING {TRIP_COLUMNS}"
        )))
        .bind(trip_id)
        .bind(status)
        .fetch_optional(&mut *tx)
        .await?;
        let Some(row) = row else { return Ok(None) };
        let onlookers = self.onlookers_in(&mut tx, &held).await?;
        if status == ARRIVED && row.notify_on_arrival {
            let destination = row.told_name();
            let title = if destination.is_empty() {
                Localized::new(format!("{name}さんが到着したよ！"), format!("{name} has arrived"))
            } else {
                Localized::new(
                    format!("{name}さんが{destination}に到着したよ！"),
                    format!("{name} arrived at {destination}"),
                )
            };
            self.tell_of_trip(&mut tx, &row, &onlookers, "geo.trip_arrived", title).await?;
        }
        let recap =
            completed && onlookers.ctx(row.user_id).is_some_and(|ctx| ctx.active && ctx.privacy.share_posts_on_map);
        self.close_trail(&mut tx, &row, recap).await?;
        owed::owe(&mut tx, &Owed::TripEnded { trip_id }).await?;
        tx.commit().await?;
        self.invalidate_ctx(&[row.user_id]).await;
        Ok(Some(row))
    }

    /// Recomputes the active trip of `user_id` from their new position:
    /// follows a moving friend, updates the ETA, detects arrival. Called by
    /// the pipeline for live samples.
    pub(crate) async fn advance_trip(&self, user_id: Uuid, ctx: &OwnerCtx, state: &mut LiveState) -> AppResult<()> {
        let Some(trip) = &ctx.trip else { return Ok(()) };
        let now = Utc::now();
        let mut destination = (trip.dest_lat, trip.dest_lng);
        if let Some(friend) = trip.dest_user_id {
            // Only as far as the traveller may see the friend; otherwise the last known spot stands.
            if let Some(seen) = self.seen_pin(friend, user_id).await? {
                destination = seen.position;
            }
        }
        let remaining_m = math::distance(state.pin.position(), destination);
        if remaining_m <= trip.arrive_radius_m {
            return self.arrive(trip.id).await;
        }
        let eta_ms = now.timestamp_millis() + (eta_seconds(trip, remaining_m) * 1000.0) as i64;
        let due = state.pin.recorded_ms - state.trip_pushed_ms >= PROGRESS_EVERY_MS
            || (eta_ms - state.trip_eta_ms).abs() >= ETA_JUMP_MS;
        if !due {
            return Ok(());
        }
        let row: Option<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE geo_trips SET eta = $2, distance_remaining_m = $3, dest_lat = $4, dest_lng = $5, updated_at = now(), revision = revision + 1
             WHERE id = $1 AND status = {ACTIVE} RETURNING {TRIP_COLUMNS}"
        )))
        .bind(trip.id)
        .bind(DateTime::from_timestamp_millis(eta_ms))
        .bind(remaining_m)
        .bind(destination.0)
        .bind(destination.1)
        .fetch_optional(&self.core.db)
        .await?;
        state.trip_pushed_ms = state.pin.recorded_ms;
        state.trip_eta_ms = eta_ms;
        if let Some(row) = row {
            if destination != (trip.dest_lat, trip.dest_lng) {
                self.invalidate_ctx(&[user_id]).await;
            }
            self.tell_trip(row.id, Told::News).await?;
        }
        Ok(())
    }

    /// The traveller reached the destination.
    async fn arrive(&self, trip_id: Uuid) -> AppResult<()> {
        self.finish_trip(trip_id, ARRIVED, true).await.map(|_| ())
    }

    /// Cancels trips that were abandoned: running for a day, or without
    /// progress for six hours.
    pub async fn expire_trips(&self) -> AppResult<u64> {
        let stale: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM geo_trips WHERE status = 1 AND (started_at < now() - interval '24 hours' OR updated_at < now() - interval '6 hours')",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut ended = 0;
        let mut turns = Turns::new("ending a trip nobody ended");
        for trip_id in stale {
            let went = self.finish_trip(trip_id, CANCELLED, false).await;
            ended += u64::from(turns.took(trip_id, went).flatten().is_some());
        }
        turns.end().map(|()| ended)
    }

    /// A friendship ended: trips towards the other are cancelled and neither
    /// keeps the other on a share list.
    pub(crate) async fn drop_trips_between(&self, a: Uuid, b: Uuid) -> AppResult<()> {
        let towards: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM geo_trips WHERE status = 1 AND ((user_id = $1 AND dest_user_id = $2) OR (user_id = $2 AND dest_user_id = $1))")
            .bind(a)
            .bind(b)
            .fetch_all(&self.core.db)
            .await?;
        for trip_id in towards {
            self.finish_trip(trip_id, CANCELLED, false).await?;
        }
        // A trip shared with nobody but the other ends: an empty list would mean "all friends".
        let only: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM geo_trips WHERE status = 1 AND ((user_id = $1 AND shared_with = ARRAY[$2]::uuid[]) OR (user_id = $2 AND shared_with = ARRAY[$1]::uuid[]))",
        )
        .bind(a)
        .bind(b)
        .fetch_all(&self.core.db)
        .await?;
        for trip_id in only {
            self.finish_trip(trip_id, CANCELLED, false).await?;
        }
        let unshared = sqlx::query(
            "UPDATE geo_trips SET shared_with = array_remove(array_remove(shared_with, $1), $2), revision = revision + 1
             WHERE status = 1 AND ((user_id = $1 AND $2 = ANY(shared_with)) OR (user_id = $2 AND $1 = ANY(shared_with)))",
        )
        .bind(a)
        .bind(b)
        .execute(&self.core.db)
        .await?
        .rows_affected();
        if unshared > 0 {
            self.invalidate_ctx(&[a, b]).await;
        }
        Ok(())
    }
}

#[protovalidate_buffa::connect_impl]
impl TripService for Geo {
    async fn start_trip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, StartTripRequest>,
    ) -> ServiceResult<StartTripResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            let ja = self.speaks_japanese(user_id).await?;
            let mode = routing::travel_mode(req.mode);
            let mut sharees = parse_ids(&req.share_with_user_ids)?;
            sharees.sort();
            sharees.dedup();
            if !sharees.is_empty() {
                let friends = graph::friend_ids(&self.core, user_id).await?;
                ensure!(sharees.iter().all(|id| friends.contains(id)), precondition, "NOT_FRIENDS", "a trip can only be shared with friends");
            }
            let destination = self.resolve_destination(user_id, req.destination.as_option(), ja).await?;
            if let Some(plan_id) = destination.plan_id {
                ensure!(sharees.is_empty(), invalid, "PLAN_TRIP_SHARED", "a trip to a plan is for the people in it");
                sharees = self.company(user_id, Some(&self.outing_of(plan_id, user_id).await?)).await?;
            }
            let origin = self.position_of(user_id).await?;
            self.core.cache.rate_limit(&format!("geo-trip:{user_id}"), 30, Duration::from_secs(3600)).await?;

            let route = self.route(origin, destination.point, mode, ja).await;
            let straight_m = math::distance(origin, destination.point);
            let name = tokuly_identity::summary(&self.core, user_id).await?.display_name;
            let mut tx = self.core.db.begin().await?;
            let people: Vec<Uuid> = std::iter::once(user_id).chain(destination.user_id).collect();
            let held = sight::hold(&mut tx, &people).await?;
            let replaced: Option<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "UPDATE geo_trips SET status = {CANCELLED}, ended_at = now(), revision = revision + 1 WHERE user_id = $1 AND status = {ACTIVE} RETURNING {TRIP_COLUMNS}"
            )))
            .bind(user_id)
            .fetch_optional(&mut *tx)
            .await?;
            if let Some(replaced) = &replaced {
                self.close_trail(&mut tx, replaced, false).await?;
                owed::owe(&mut tx, &Owed::TripEnded { trip_id: replaced.id }).await?;
            }
            let mut row: TripRow = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "INSERT INTO geo_trips
                     (user_id, dest_user_id, dest_place_id, dest_name, dest_lat, dest_lng, arrive_radius_m, dest_hidden, mode, eta,
                      distance_remaining_m, route_polyline, plan_distance_m, plan_duration_s, shared_with, notify_on_arrival, dest_told_name, plan_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(secs => $10), $11, $12, $13, $14, $15, $16, $17, $18)
                 RETURNING {TRIP_COLUMNS}"
            )))
            .bind(user_id)
            .bind(destination.user_id)
            .bind(destination.place_id)
            .bind(&destination.name)
            .bind(destination.point.0)
            .bind(destination.point.1)
            .bind(destination.arrive_radius_m)
            .bind(destination.hidden)
            .bind(mode as i16)
            .bind(route.duration_s as f64)
            .bind(straight_m)
            .bind(&route.polyline)
            .bind(straight_m)
            .bind(route.duration_s)
            .bind(&sharees)
            .bind(req.notify_on_arrival)
            .bind(&destination.told_name)
            .bind(destination.plan_id)
            .fetch_one(&mut *tx)
            .await?;
            // People picked by name are told — those who may see the trip;
            // "all friends" just see it on the map.
            if !sharees.is_empty() {
                let destination = row.told_name();
                let title = if destination.is_empty() {
                    Localized::new(format!("{name}さんが移動を開始したよ"), format!("{name} is on the way"))
                } else {
                    Localized::new(format!("{name}さんが{destination}に向かっているよ"), format!("{name} is heading to {destination}"))
                };
                let onlookers = self.onlookers_in(&mut tx, &held).await?;
                self.tell_of_trip(&mut tx, &row, &onlookers, "geo.trip_started", title).await?;
            }
            tx.commit().await?;
            self.invalidate_ctx(&[user_id]).await;
            if let Some(plan_id) = row.plan_id {
                // Whoever came or left since the plan was asked: that event found no trip yet.
                self.follow_plan(plan_id).await?;
            }
            if let Some(told) = self.tell_trip(row.id, Told::News).await? {
                row = told;
            }
            // The pin now carries the trip.
            self.refresh_friends_live(user_id).await?;
            ok(StartTripResponse { trip: self.trip_message(&row, user_id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn end_trip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, EndTripRequest>,
    ) -> ServiceResult<EndTripResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let trip_id = parse_id(request.trip_id)?;
            let existing =
                self.trip_row(trip_id).await?.filter(|row| row.user_id == user_id).ok_or_else(trip_not_found)?;
            let row = match self.finish_trip(trip_id, CANCELLED, true).await? {
                Some(row) => row,
                // Already over: return it as it ended.
                None => self.trip_row(trip_id).await?.unwrap_or(existing),
            };
            ok(EndTripResponse { trip: self.trip_message(&row, user_id).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn get_trip(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetTripRequest>,
    ) -> ServiceResult<GetTripResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let row = self.trip_row(parse_id(request.trip_id)?).await?.ok_or_else(trip_not_found)?;
            let row = self.readable(row, viewer).await?.ok_or_else(trip_not_found)?;
            ok(GetTripResponse { trip: self.trip_message(&row, viewer).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn list_active_trips(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, ListActiveTripsRequest>,
    ) -> ServiceResult<ListActiveTripsResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let friends = graph::friend_ids(&self.core, viewer).await?;
            let rows: Vec<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT {TRIP_COLUMNS} FROM geo_trips
                 WHERE status = {ACTIVE} AND (user_id = $1 OR (user_id = ANY($2) AND (shared_with = '{{}}' OR $1 = ANY(shared_with))))
                 ORDER BY (user_id = $1) DESC, started_at DESC"
            )))
            .bind(viewer)
            .bind(&friends)
            .fetch_all(&self.core.db)
            .await?;
            let mut trips = self.trips_seen_by(rows, viewer).await?;
            // One may have ended while it was read.
            trips.retain(|trip| trip.status == TripStatus::TRIP_STATUS_ACTIVE);
            ok(ListActiveTripsResponse { trips, ..Default::default() })
        })
        .await
    }

    async fn list_plan_trips(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListPlanTripsRequest>,
    ) -> ServiceResult<ListPlanTripsResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let plan_id = parse_id(request.plan_id)?;
            self.outing_of(plan_id, viewer).await?;
            let rows: Vec<TripRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT DISTINCT ON (user_id) {TRIP_COLUMNS} FROM geo_trips
                 WHERE plan_id = $1 AND $2 = ANY(shared_with) AND status <> {CANCELLED} AND {OF_THE_DAY}
                 ORDER BY user_id, started_at DESC"
            )))
            .bind(plan_id)
            .bind(viewer)
            .fetch_all(&self.core.db)
            .await?;
            let mut trips = self.trips_seen_by(rows, viewer).await?;
            // As above: called off while it was read.
            trips.retain(|trip| trip.status != TripStatus::TRIP_STATUS_CANCELLED);
            ok(ListPlanTripsResponse { trips, ..Default::default() })
        })
        .await
    }

    async fn get_directions(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetDirectionsRequest>,
    ) -> ServiceResult<GetDirectionsResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let req = request.to_owned_message();
            self.core.cache.rate_limit(&format!("geo-directions:{user_id}"), 60, Duration::from_secs(60)).await?;
            let ja = self.speaks_japanese(user_id).await?;
            let destination = self.resolve_destination(user_id, req.destination.as_option(), ja).await?;
            let origin = match req.origin.as_option() {
                Some(origin) => places::clean_point(Some(origin))?,
                None => self.position_of(user_id).await?,
            };
            let route = self.route(origin, destination.point, routing::travel_mode(req.mode), ja).await;
            ok(GetDirectionsResponse {
                distance_meters: route.distance_m,
                duration_seconds: route.duration_s,
                polyline: route.polyline,
                provider: route.provider.to_owned(),
                steps: route.steps,
                ..Default::default()
            })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn trip(plan_distance_m: f64, plan_duration_s: i32, mode: TravelMode) -> TripCtx {
        TripCtx {
            id: Uuid::now_v7(),
            dest_user_id: None,
            dest_lat: 35.68,
            dest_lng: 139.76,
            arrive_radius_m: 60.0,
            mode: mode as i32,
            started_ms: 0,
            plan_distance_m,
            plan_duration_s,
            shared_with: vec![],
            notify_on_arrival: false,
        }
    }

    #[test]
    fn the_eta_scales_the_plan_by_what_is_left() {
        // Planned: 6 km in 30 minutes. Half way: 15 minutes.
        let planned = trip(6000.0, 1800, TravelMode::TRAVEL_MODE_DRIVE);
        assert_eq!(eta_seconds(&planned, 3000.0), 900.0);
        assert_eq!(eta_seconds(&planned, 0.0), 0.0);
        // Further away than at the start (a detour): proportionally longer.
        assert_eq!(eta_seconds(&planned, 9000.0), 2700.0);
    }

    #[test]
    fn without_a_plan_the_eta_is_a_typical_pace() {
        let unplanned = trip(0.0, 0, TravelMode::TRAVEL_MODE_WALK);
        let seconds = eta_seconds(&unplanned, 1000.0);
        assert!((900.0..1000.0).contains(&seconds), "{seconds}");
    }

    fn row(dest_user: Option<Uuid>, dest_place: Option<Uuid>, hidden: bool) -> TripRow {
        TripRow {
            id: Uuid::now_v7(),
            user_id: Uuid::now_v7(),
            dest_user_id: dest_user,
            dest_place_id: dest_place,
            plan_id: None,
            dest_name: "自宅".into(),
            dest_told_name: None,
            dest_lat: 35.68,
            dest_lng: 139.76,
            dest_hidden: hidden,
            mode: 1,
            status: ACTIVE,
            started_at: Utc::now(),
            ended_at: None,
            eta: Some(Utc::now()),
            distance_remaining_m: 1200.0,
            route_polyline: "abc".into(),
            shared_with: vec![Uuid::now_v7()],
            notify_on_arrival: true,
            revision: 1,
            seen_by: Vec::new(),
        }
    }

    #[test]
    fn a_private_destination_is_only_a_name_and_an_eta_to_others() {
        let home_trip = row(None, Some(Uuid::now_v7()), true);
        let user = tokuly_proto::common::UserSummary::default();
        let own = home_trip.message(user.clone(), home_trip.user_id);
        let destination = own.destination.as_option().unwrap();
        assert!(destination.resolved.as_option().is_some() && matches!(destination.target, Some(Target::PlaceId(_))));
        assert_eq!(own.route_polyline, "abc");
        assert_eq!(own.shared_with_user_ids.len(), 1);

        let seen = home_trip.message(user, Uuid::now_v7());
        let destination = seen.destination.as_option().unwrap();
        assert!(destination.resolved.as_option().is_none() && destination.target.is_none());
        assert_eq!((destination.name.as_str(), seen.route_polyline.as_str()), ("自宅", ""));
        assert_eq!(seen.distance_remaining_meters, 1200.0);
        assert!(seen.eta.as_option().is_some() && seen.shared_with_user_ids.is_empty());
    }

    #[test]
    fn a_trip_towards_a_friend_shows_their_position_only_to_the_two() {
        let friend = Uuid::now_v7();
        let to_friend = row(Some(friend), None, true);
        let user = tokuly_proto::common::UserSummary::default();
        let outsider = to_friend.message(user.clone(), Uuid::now_v7());
        let destination = outsider.destination.as_option().unwrap();
        assert!(matches!(&destination.target, Some(Target::UserId(id)) if *id == friend.to_string()));
        assert!(destination.resolved.as_option().is_none());
        let the_friend = to_friend.message(user, friend);
        assert!(the_friend.destination.as_option().unwrap().resolved.as_option().is_some());
    }

    #[test]
    fn a_public_destination_is_shown_to_everyone_the_trip_is_shared_with() {
        let to_point = row(None, None, false);
        let seen = to_point.message(tokuly_proto::common::UserSummary::default(), Uuid::now_v7());
        let destination = seen.destination.as_option().unwrap();
        assert!(matches!(destination.target, Some(Target::Position(_))) && destination.resolved.as_option().is_some());
        assert_eq!(seen.route_polyline, "abc");
    }
}
