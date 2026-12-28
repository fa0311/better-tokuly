//! Plans (あそぶ予定): what a plan is, who may do what with it, and how it
//! is created, changed, cancelled, listed and shown.
//!
//! Whose plan it is ([`crate::circle`]) says who sees it. [`Access`] is the
//! entry point of every operation: it loads the plan together with the
//! caller's own participation and answers the authorization questions (host,
//! organizer, going). People join and answer in `participants`; the checklist,
//! the cost split and check-in have their own modules, and `view` shows a plan.
use std::time::Duration as StdDuration;

use buffa::Enumeration as _;
use chrono::{Duration, NaiveDate, TimeZone as _, Utc};
use chrono_tz::Tz;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    calendar, events as bus,
    outbound::{self, ActivityAudience, ActivityEntry, ActivityKind},
    prelude::*,
    text_tables::TextTable,
    wheres::NamedPlace,
};
use tokuly_media::{
    assets::{self, Audience},
    text_links,
};
use tokuly_proto::{
    common::{LatLng, PageInfo, SubjectType},
    media::AssetPurpose,
    plans::{plan_time, plans_event::Event as Push, *},
};
use tokuly_social::graph;

use crate::{
    Plans,
    circle::{Asker, Circle, StaffAct, StaffActKind},
    copy, dates,
    events::{PLAN_CREATED, PlanCreated},
    input,
    notices::{self, Update},
    outing, people,
};

const MAX_TITLE: usize = 100;
const MAX_DESCRIPTION: usize = 3000;
const MAX_PLACE_NAME: usize = 100;
const MAX_PLACE_ADDRESS: usize = 200;
const MAX_PLACE_ID: usize = 100;
const MAX_CANCEL_REASON: usize = 300;
const MAX_CAPACITY: i32 = 100_000;
/// Longest "minutes before" reminder: a week.
const MAX_REMIND_MINUTES: i32 = 10_080;
const DEFAULT_REMIND_MINUTES: i32 = 60;
const DEFAULT_CURRENCY: &str = "JPY";
/// A plan with a start time and no end counts as over this long after it starts.
const DEFAULT_LENGTH_HOURS: i64 = 3;
/// A plan may be written down after the fact (to split the bill), but not
/// long after.
const MAX_PAST_DAYS: i64 = 31;
const MAX_LENGTH_DAYS: i64 = 31;
/// Changes to their plans (and cancellations) one organizer may make in an hour.
const CHANGES_PER_HOUR: u32 = 60;
/// Changes of time or place one plan may see in an hour: each of them
/// notifies everyone in it.
const ANNOUNCED_CHANGES_PER_HOUR: u32 = 30;
/// Upload purposes accepted for the cover of a plan.
const COVER_PURPOSES: [AssetPurpose; 5] = [
    AssetPurpose::ASSET_PURPOSE_COMMUNITY_BANNER,
    AssetPurpose::ASSET_PURPOSE_BANNER,
    AssetPurpose::ASSET_PURPOSE_CHANNEL_BANNER,
    AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE,
    AssetPurpose::ASSET_PURPOSE_THUMBNAIL,
];

/// What the holders of covers begin with ([`cover_holder`]).
pub(crate) const COVER_HOLDER: &str = "plans:plan:";

/// The media holder of a plan's cover.
pub(crate) fn cover_holder(plan_id: Uuid) -> String {
    format!("{COVER_HOLDER}{plan_id}")
}

/// Path of a plan in the app.
pub(crate) fn plan_path(plan_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::PLAN.path(plan_id)
}

/// Someone who may not see a plan may not learn that it exists.
pub(crate) fn plan_not_found() -> AppError {
    AppError::not_found("PLAN_NOT_FOUND", "plan not found")
}

/// Sort position of plans whose time is to be decided: after every dated one.
pub(crate) fn far_future() -> Time {
    Utc.with_ymd_and_hms(9999, 1, 1, 0, 0, 0).single().expect("a valid date")
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct PlanRow {
    pub id: Uuid,
    /// `None`: the friends in it are its circle.
    pub community_id: Option<Uuid>,
    pub host_id: Uuid,
    pub title: String,
    pub emoji: String,
    pub description: String,
    pub start_at: Option<Time>,
    pub start_date: Option<NaiveDate>,
    pub end_at: Option<Time>,
    pub end_date: Option<NaiveDate>,
    pub time_zone: String,
    pub sort_at: Option<Time>,
    pub over_at: Option<Time>,
    pub place_name: String,
    pub place_lat: Option<f64>,
    pub place_lng: Option<f64>,
    pub place_id: String,
    pub place_address: String,
    pub online: bool,
    pub online_url: String,
    pub cover: Option<serde_json::Value>,
    pub guests_can_invite: bool,
    pub capacity: i32,
    pub remind_day_before: bool,
    pub remind_minutes_before: i32,
    pub currency: String,
    pub status: i16,
    pub cancelled_at: Option<Time>,
    pub cancel_reason: String,
    pub poll_id: Option<Uuid>,
    pub comment_count: i32,
    pub like_count: i64,
    #[sqlx(flatten)]
    pub erased: Erased,
    pub removed_at: Option<Time>,
    pub created_at: Time,
    pub updated_at: Time,
    #[sqlx(flatten)]
    pub link: text_links::Link,
}

/// Answers to a community's plan that was over by accounts erased since.
#[derive(Debug, Clone, Copy, sqlx::FromRow)]
pub(crate) struct Erased {
    pub erased_going: i32,
    pub erased_waitlisted: i32,
    pub erased_interested: i32,
    pub erased_maybe: i32,
    pub erased_attended: i32,
}

/// The plans among the tables whose texts have cards.
pub(crate) const TEXTS: TextTable = TextTable {
    table: "plans",
    key: "id",
    rows: "plans",
    text: "description",
    author: "host_id",
    live: "removed_at IS NULL",
    walked: true,
    changed: None,
};

macro_rules! plan_columns {
    () => {
        "p.id, p.community_id, p.host_id, p.title, p.emoji, p.description, p.start_at, p.start_date, p.end_at, p.end_date, p.time_zone, \
         p.sort_at, p.over_at, p.place_name, p.place_lat, p.place_lng, p.place_id, p.place_address, p.online, p.online_url, p.cover, p.guests_can_invite, p.capacity, \
         p.remind_day_before, p.remind_minutes_before, p.currency, p.status, p.cancelled_at, p.cancel_reason, p.poll_id, p.comment_count, p.like_count, \
         p.erased_going, p.erased_waitlisted, p.erased_interested, p.erased_maybe, p.erased_attended, p.removed_at, \
         p.created_at, p.updated_at, p.link_url, p.link_preview, p.link_checked_at"
    };
}
pub(crate) use plan_columns;

impl PlanRow {
    pub(crate) fn is_active(&self) -> bool {
        self.status == PlanStatus::PLAN_STATUS_ACTIVE as i32 as i16
    }

    pub(crate) fn is_over(&self, now: Time) -> bool {
        self.over_at.is_some_and(|over| over <= now)
    }

    pub(crate) fn schedule(&self) -> Schedule {
        let when = match (self.start_at, self.start_date) {
            (Some(start), _) => When::At { start, end: self.end_at },
            (None, Some(start)) => When::On { start, end: self.end_date },
            (None, None) => When::Undecided,
        };
        Schedule { when, zone: dates::zone(&self.time_zone) }
    }

    /// The plan as notification texts name it.
    pub(crate) fn name(&self) -> String {
        copy::plan_name(&self.emoji, &self.title)
    }

    /// What the plan says in words, as one text: the description, then the
    /// place and the address online on lines of their own. This is what the
    /// staff of a community reads of its earlier versions, so that no part of
    /// it can be reworded without a trace.
    pub(crate) fn wording(&self) -> String {
        [&self.description, &self.place_name, &self.place_address, &self.online_url]
            .into_iter()
            .filter(|text| !text.is_empty())
            .map(String::as_str)
            .collect::<Vec<_>>()
            .join("\n")
    }

    pub(crate) fn place(&self) -> Option<PlanPlace> {
        (!self.place_name.is_empty()).then(|| PlanPlace {
            name: self.place_name.clone(),
            location: self
                .place_lat
                .zip(self.place_lng)
                .map(|(lat, lng)| LatLng { lat, lng, ..Default::default() })
                .into(),
            place_id: self.place_id.clone(),
            address: self.place_address.clone(),
            ..Default::default()
        })
    }
}

/// When a plan happens.
#[derive(Debug, Clone, PartialEq)]
pub(crate) enum When {
    /// 未定.
    Undecided,
    /// At a time, with an optional end.
    At { start: Time, end: Option<Time> },
    /// On a day (or from one day to another), without a time.
    On { start: NaiveDate, end: Option<NaiveDate> },
}

#[derive(Debug, Clone, PartialEq)]
pub(crate) struct Schedule {
    pub when: When,
    /// The time zone the plan is written in.
    pub zone: Tz,
}

impl Schedule {
    /// Reads and validates the time of a new plan as written by a client.
    pub(crate) fn parse(time: Option<&PlanTime>, default_zone: Tz, now: Time) -> AppResult<Self> {
        let schedule = Self::read(time, default_zone)?;
        schedule.ensure_in_range(now)?;
        Ok(schedule)
    }

    /// Reads a time as written by a client, checking that it makes sense in
    /// itself (not yet that it is anywhere near the present).
    fn read(time: Option<&PlanTime>, default_zone: Tz) -> AppResult<Self> {
        let Some(time) = time else { return Ok(Self { when: When::Undecided, zone: default_zone }) };
        let zone = input::zone(&time.time_zone, default_zone)?;
        let when = match (&time.start, &time.end) {
            (None, None) => When::Undecided,
            (None, Some(_)) => bail!(invalid, "TIME_INVALID", "an end needs a start"),
            (Some(plan_time::Start::StartAt(start)), end) => {
                let start = from_ts(start);
                let end = match end {
                    None => None,
                    Some(plan_time::End::EndAt(end)) => Some(from_ts(end)),
                    Some(plan_time::End::EndDate(_)) => {
                        bail!(invalid, "TIME_INVALID", "start and end must both be times or both be days")
                    }
                };
                ensure!(
                    end.is_none_or(|end| end > start),
                    invalid,
                    "TIME_INVALID",
                    "the plan must end after it starts"
                );
                ensure!(
                    end.is_none_or(|end| end - start <= Duration::days(MAX_LENGTH_DAYS)),
                    invalid,
                    "TIME_INVALID",
                    "a plan lasts at most {MAX_LENGTH_DAYS} days"
                );
                When::At { start, end }
            }
            (Some(plan_time::Start::StartDate(start)), end) => {
                let start = input::date(start, "TIME_INVALID")?;
                let end = match end {
                    None => None,
                    Some(plan_time::End::EndDate(end)) => Some(input::date(end, "TIME_INVALID")?),
                    Some(plan_time::End::EndAt(_)) => {
                        bail!(invalid, "TIME_INVALID", "start and end must both be times or both be days")
                    }
                };
                ensure!(
                    end.is_none_or(|end| end >= start),
                    invalid,
                    "TIME_INVALID",
                    "the plan cannot end before it starts"
                );
                ensure!(
                    end.is_none_or(|end| (end - start).num_days() <= MAX_LENGTH_DAYS),
                    invalid,
                    "TIME_INVALID",
                    "a plan lasts at most {MAX_LENGTH_DAYS} days"
                );
                When::On { start, end }
            }
        };
        Ok(Self { when, zone })
    }

    /// A plan may be written down a while after the fact (to split the bill).
    fn ensure_in_range(&self, now: Time) -> AppResult<()> {
        if let Some(starts_at) = self.starts_at() {
            ensure!(
                starts_at >= now - Duration::days(MAX_PAST_DAYS),
                invalid,
                "TIME_INVALID",
                "the plan lies too far in the past"
            );
        }
        Ok(())
    }

    /// The instant the plan starts: local midnight for a plan on a day.
    pub(crate) fn starts_at(&self) -> Option<Time> {
        match &self.when {
            When::Undecided => None,
            When::At { start, .. } => Some(*start),
            When::On { start, .. } => Some(calendar::start_of_day(*start, self.zone)),
        }
    }

    /// The instant after which the plan counts as over.
    pub(crate) fn over_at(&self) -> Option<Time> {
        match &self.when {
            When::Undecided => None,
            When::At { start, end } => Some(end.unwrap_or(*start + Duration::hours(DEFAULT_LENGTH_HOURS))),
            When::On { start, end } => Some(calendar::end_of_day(end.unwrap_or(*start), self.zone)),
        }
    }

    fn stored(&self) -> Stored {
        let nothing = Stored { kind: 0, start_at: None, start_date: None, end_at: None, end_date: None };
        match &self.when {
            When::Undecided => nothing,
            When::At { start, end } => Stored { kind: 1, start_at: Some(*start), end_at: *end, ..nothing },
            When::On { start, end } => Stored { kind: 2, start_date: Some(*start), end_date: *end, ..nothing },
        }
    }

    pub(crate) fn to_proto(&self) -> PlanTime {
        let (start, end) = match &self.when {
            When::Undecided => (None, None),
            When::At { start, end } => (
                Some(plan_time::Start::StartAt(Box::new((*start).into()))),
                end.map(|end| plan_time::End::EndAt(Box::new(end.into()))),
            ),
            When::On { start, end } => (
                Some(plan_time::Start::StartDate(dates::format_date(*start))),
                end.map(|end| plan_time::End::EndDate(dates::format_date(end))),
            ),
        };
        PlanTime { start, end, time_zone: self.zone.name().to_owned(), ..Default::default() }
    }

    /// "11/24(火) 18:00" / "11/24(火)" / "日時未定", in the plan's time zone.
    pub(crate) fn text(&self) -> (String, String) {
        match &self.when {
            When::Undecided => (copy::TIME_UNDECIDED.0.to_owned(), copy::TIME_UNDECIDED.1.to_owned()),
            When::At { start, .. } => copy::time_text(*start, self.zone),
            When::On { start, .. } => dates::day_text(*start),
        }
    }

    /// When the reminders and the "attended" events of a plan with this
    /// schedule are due, seen from `now`. Anything whose moment has already
    /// passed is not due at all: a plan made an hour before it starts gets
    /// no "tomorrow" reminder, and one written down after the fact counts
    /// nobody as having attended. (A plan whose attendance was announced is
    /// never announced again, whatever its time is changed to: see
    /// `plans.attended_at`.)
    fn due(&self, remind_day_before: bool, remind_minutes_before: i32, day_before_hour: u32, now: Time) -> Due {
        let ahead = |time: Option<Time>| time.filter(|time| *time > now);
        let day_before = match &self.when {
            When::Undecided => None,
            When::At { start, .. } => Some(*start - Duration::days(1)),
            When::On { start, .. } => start.pred_opt().map(|eve| calendar::at_hour(eve, day_before_hour, self.zone)),
        };
        let before = match &self.when {
            When::At { start, .. } if remind_minutes_before > 0 => {
                Some(*start - Duration::minutes(remind_minutes_before as i64))
            }
            _ => None,
        };
        Due {
            day_before: ahead(day_before).filter(|_| remind_day_before),
            before: ahead(before),
            attended: self.over_at().filter(|_| self.starts_at().is_some_and(|starts_at| starts_at > now)),
        }
    }
}

/// A schedule as `plans` stores it.
struct Stored {
    kind: i16,
    start_at: Option<Time>,
    start_date: Option<NaiveDate>,
    end_at: Option<Time>,
    end_date: Option<NaiveDate>,
}

/// When the worker has something to do for a plan (see [`Schedule::due`]).
#[derive(Debug, Clone, Copy, PartialEq)]
struct Due {
    day_before: Option<Time>,
    before: Option<Time>,
    attended: Option<Time>,
}

/// Where a plan happens.
#[derive(Debug, Clone, PartialEq)]
pub(crate) struct Place {
    name: String,
    location: Option<(f64, f64)>,
    place_id: String,
    address: String,
}

impl Place {
    /// Reads a place written by a client; a place without a name is no place.
    pub(crate) fn parse(place: Option<&PlanPlace>) -> AppResult<Option<Self>> {
        let Some(place) = place else { return Ok(None) };
        let name = input::line(&place.name, MAX_PLACE_NAME, "PLACE_INVALID")?;
        if name.is_empty() {
            return Ok(None);
        }
        let place_id = place.place_id.trim();
        ensure!(
            place_id.len() <= MAX_PLACE_ID && !place_id.chars().any(char::is_control),
            invalid,
            "PLACE_INVALID",
            "the place ID is not valid"
        );
        Ok(Some(Self {
            name,
            location: input::coordinates(place.location.as_option(), "PLACE_INVALID")?,
            place_id: place_id.to_owned(),
            address: input::line(&place.address, MAX_PLACE_ADDRESS, "PLACE_INVALID")?,
        }))
    }

    fn of(row: &PlanRow) -> Option<Self> {
        (!row.place_name.is_empty()).then(|| Self {
            name: row.place_name.clone(),
            location: row.place_lat.zip(row.place_lng),
            place_id: row.place_id.clone(),
            address: row.place_address.clone(),
        })
    }
}

/// Everything needed to store a new plan.
pub(crate) struct NewPlan {
    pub title: String,
    pub emoji: String,
    pub description: String,
    pub schedule: Schedule,
    /// Where: a place, an address online, or not said.
    pub place: Option<Place>,
    pub online: Option<String>,
    pub cover: Option<Cover>,
    /// The community whose plan it is; `None`: friends.
    pub community: Option<Uuid>,
    pub guests_can_invite: bool,
    pub capacity: i32,
    pub remind_day_before: bool,
    pub remind_minutes_before: i32,
    pub currency: String,
    pub poll_id: Option<Uuid>,
}

/// An upload that was looked at and may be the cover of a plan.
#[derive(Debug, Clone)]
pub(crate) struct Cover {
    pub asset_id: Uuid,
    pub image: serde_json::Value,
    pub shown: assets::Shown,
}

pub(crate) fn plan_title(input: &str) -> AppResult<String> {
    input::required_line(input, MAX_TITLE, "TITLE_REQUIRED", "TITLE_TOO_LONG")
}

pub(crate) fn plan_description(input: &str) -> AppResult<String> {
    input::paragraph(input, MAX_DESCRIPTION, "DESCRIPTION_TOO_LONG")
}

fn capacity(value: i32) -> AppResult<i32> {
    ensure!(
        (0..=MAX_CAPACITY).contains(&value),
        invalid,
        "CAPACITY_INVALID",
        "capacity is 0 (no limit) or a number of people up to {MAX_CAPACITY}"
    );
    Ok(value)
}

fn remind_minutes(value: i32) -> AppResult<i32> {
    ensure!(
        (0..=MAX_REMIND_MINUTES).contains(&value),
        invalid,
        "REMINDER_INVALID",
        "the reminder is 0 (off) to {MAX_REMIND_MINUTES} minutes before the start"
    );
    Ok(value)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct ParticipantRow {
    pub plan_id: Uuid,
    pub user_id: Uuid,
    pub role: i16,
    pub rsvp: i16,
    pub comment: String,
    pub invited_by: Option<Uuid>,
    pub responded_at: Option<Time>,
    pub checked_in_at: Option<Time>,
}

macro_rules! participant_columns {
    () => {
        "plan_id, user_id, role, rsvp, comment, invited_by, responded_at, checked_in_at"
    };
}
pub(crate) use participant_columns;

impl ParticipantRow {
    pub(crate) fn role(&self) -> PlanRole {
        PlanRole::from_i32(self.role as i32).unwrap_or(PlanRole::PLAN_ROLE_UNSPECIFIED)
    }

    pub(crate) fn rsvp(&self) -> Rsvp {
        Rsvp::from_i32(self.rsvp as i32).unwrap_or(Rsvp::RSVP_UNSPECIFIED)
    }

    pub(crate) fn is_organizer(&self) -> bool {
        matches!(self.role(), PlanRole::PLAN_ROLE_HOST | PlanRole::PLAN_ROLE_CO_HOST)
    }

    /// The host of a community's plan who took their answer back.
    pub(crate) fn unanswered_host(plan: &PlanRow) -> Self {
        Self {
            plan_id: plan.id,
            user_id: plan.host_id,
            role: PlanRole::PLAN_ROLE_HOST as i32 as i16,
            rsvp: 0,
            comment: String::new(),
            invited_by: None,
            responded_at: None,
            checked_in_at: None,
        }
    }
}

/// How many people gave which answer.
pub(crate) fn counts_of<'a>(participants: impl IntoIterator<Item = &'a ParticipantRow>) -> PlanCounts {
    let mut counts = PlanCounts::default();
    for participant in participants {
        match participant.rsvp() {
            Rsvp::RSVP_GOING => counts.going += 1,
            Rsvp::RSVP_MAYBE => counts.maybe += 1,
            Rsvp::RSVP_DECLINED => counts.declined += 1,
            Rsvp::RSVP_INVITED => counts.invited += 1,
            Rsvp::RSVP_WAITLISTED => counts.waitlisted += 1,
            Rsvp::RSVP_INTERESTED => counts.interested += 1,
            Rsvp::RSVP_UNSPECIFIED => {}
        }
        counts.attended += i32::from(participant.checked_in_at.is_some());
    }
    counts
}

/// A plan together with the caller's place in it: the answer to "may they?".
pub(crate) struct Access {
    pub plan: PlanRow,
    pub circle: Circle,
    /// `None` without an account.
    pub user_id: Option<Uuid>,
    /// Their row in the plan. Always there among friends; a member of a
    /// community has one once they answered.
    pub me: Option<ParticipantRow>,
}

impl Access {
    pub(crate) fn rsvp(&self) -> Rsvp {
        self.me.as_ref().map_or(Rsvp::RSVP_UNSPECIFIED, ParticipantRow::rsvp)
    }

    pub(crate) fn is_host(&self) -> bool {
        self.user_id == Some(self.plan.host_id)
    }

    /// Whoever runs the plan: the host and co-hosts among friends; in a
    /// community its host, while a member, and the members who moderate.
    pub(crate) fn is_organizer(&self) -> bool {
        match &self.circle {
            Circle::Friends => self.me.as_ref().is_some_and(ParticipantRow::is_organizer),
            Circle::Community(standing) => standing.moderates() || (standing.is_member() && self.is_host()),
        }
    }

    /// "Anyone going": the organizers and whoever answered GOING.
    pub(crate) fn is_going(&self) -> bool {
        self.is_organizer() || self.rsvp() == Rsvp::RSVP_GOING
    }

    /// What the caller may do with the plan as it is at `now`.
    pub(crate) fn rights(&self, now: Time) -> PlanRights {
        let runs = self.ensure_organizer().is_ok();
        let active = self.plan.is_active();
        let takes_part = self.circle.ensure_takes_part().is_ok();
        let (cancels, deletes, answers, sees_people) = match &self.circle {
            // The host of a plan among friends is going, for as long as it is theirs.
            Circle::Friends => (self.is_host(), false, !self.is_host(), true),
            Circle::Community(standing) => (runs, runs, takes_part, standing.is_member()),
        };
        PlanRights {
            run: runs,
            cancel: cancels && active,
            delete: deletes,
            answer: answers && active && !self.plan.is_over(now),
            see_people: sees_people,
            ..Default::default()
        }
    }

    pub(crate) fn ensure_active(&self) -> AppResult<()> {
        ensure!(self.plan.is_active(), precondition, "PLAN_CANCELLED", "the plan was cancelled");
        Ok(())
    }

    /// The host among friends; whoever runs it in a community.
    pub(crate) fn ensure_host(&self) -> AppResult<()> {
        if let Circle::Community(_) = &self.circle {
            return self.ensure_organizer();
        }
        ensure!(self.is_host(), denied, "NOT_THE_HOST", "only the host can do this");
        Ok(())
    }

    pub(crate) fn ensure_organizer(&self) -> AppResult<()> {
        match &self.circle {
            Circle::Friends => {
                ensure!(self.is_organizer(), denied, "NOT_A_HOST", "only the host and co-hosts can do this");
                Ok(())
            }
            Circle::Community(standing) if !self.is_organizer() => Err(standing.refusal()),
            // A timeout silences: a host who is timed out does not edit, move
            // or call off (each of which tells everybody) until it is over.
            Circle::Community(standing) => standing.require_active(),
        }
    }

    pub(crate) fn ensure_going(&self) -> AppResult<()> {
        self.circle.ensure_takes_part()?;
        ensure!(self.is_going(), denied, "NOT_GOING", "only people who are going can do this");
        Ok(())
    }
}

/// Loads a plan of `circle` as far as `asker` is in it. `lock` takes the
/// plan's row lock for the rest of the transaction, which serializes
/// everything that changes who is in the plan (invitations, answers, the
/// waitlist).
pub(crate) async fn load_access(
    conn: &mut PgConnection,
    plan_id: Uuid,
    asker: &Asker,
    circle: &Circle,
    lock: bool,
) -> AppResult<Access> {
    let sql = if lock {
        concat!("SELECT ", plan_columns!(), " FROM plans p WHERE p.id = $1 AND p.removed_at IS NULL FOR UPDATE")
    } else {
        concat!("SELECT ", plan_columns!(), " FROM plans p WHERE p.id = $1 AND p.removed_at IS NULL")
    };
    let plan: Option<PlanRow> = sqlx::query_as(sql).bind(plan_id).fetch_optional(&mut *conn).await?;
    let me: Option<ParticipantRow> = match asker.user_id {
        Some(user_id) => {
            sqlx::query_as(concat!(
                "SELECT ",
                participant_columns!(),
                " FROM plan_participants WHERE plan_id = $1 AND user_id = $2"
            ))
            .bind(plan_id)
            .bind(user_id)
            .fetch_optional(&mut *conn)
            .await?
        }
        None => None,
    };
    let plan = plan.ok_or_else(plan_not_found)?;
    // Among friends, being in it is what lets somebody see it.
    if matches!(circle, Circle::Friends) && me.is_none() {
        return Err(plan_not_found());
    }
    asker.ensure_reaches(circle)?;
    Ok(Access { plan, circle: circle.clone(), user_id: asker.user_id, me })
}

/// Who is told when `actor` changes or cancels a plan: everyone who has not
/// declined, except the actor and the people in `hidden` — those in a block
/// with the actor, in either direction: nothing one of the two does reaches
/// the other. (`hidden` is looked up before the transaction starts.)
async fn participants_to_tell(
    conn: &mut PgConnection,
    plan_id: Uuid,
    actor: Uuid,
    hidden: &[Uuid],
) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT user_id FROM plan_participants WHERE plan_id = $1 AND rsvp <> $2 AND user_id <> $3 AND NOT (user_id = ANY($4))")
        .bind(plan_id)
        .bind(Rsvp::RSVP_DECLINED as i32 as i16)
        .bind(actor)
        .bind(hidden)
        .fetch_all(conn)
        .await?)
}

/// Everyone in a plan.
pub(crate) async fn participant_ids(conn: &mut PgConnection, plan_id: Uuid) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar("SELECT user_id FROM plan_participants WHERE plan_id = $1")
        .bind(plan_id)
        .fetch_all(conn)
        .await?)
}

impl Plans {
    /// The plan `plan_id` and the asker's place in it (`PLAN_NOT_FOUND` when
    /// they may not see it).
    pub(crate) async fn plan_access(&self, plan_id: Uuid, asker: &Asker) -> AppResult<Access> {
        let circle = self.circle_of(asker, plan_id).await?;
        let mut conn = self.core.db.acquire().await?;
        load_access(&mut conn, plan_id, asker, &circle, false).await
    }

    /// `plan_id` in full, as the asker sees it.
    pub(crate) async fn get_plan(&self, plan_id: Uuid, asker: &Asker) -> AppResult<Plan> {
        let access = self.plan_access(plan_id, asker).await?;
        self.plan_for(access).await
    }

    /// `plan_id` as it is after `asker` changed it.
    pub(crate) async fn plan_after(&self, plan_id: Uuid, asker: &Asker) -> AppResult<Plan> {
        self.get_plan(plan_id, asker).await
    }

    /// Creates a plan hosted by the asker: among friends, whom it invites, or
    /// of a community, on whose calendar it is from then on.
    pub(crate) async fn create_plan(&self, asker: &Asker, req: &CreatePlanRequest) -> AppResult<Plan> {
        let core = &self.core;
        let user_id = asker.account()?;
        let circle = if req.community_id.is_empty() {
            Circle::Friends
        } else {
            let standing = self.communities()?.standing(asker, &req.community_id).await?;
            standing.require_planner()?;
            standing.require_active()?;
            Circle::Community(standing)
        };
        asker.ensure_reaches(&circle)?;
        let zone = dates::zone_of(core, user_id).await?;
        let online = req.online.then(|| input::online_url(&req.online_url)).transpose()?;
        let mut new = NewPlan {
            title: plan_title(&req.title)?,
            emoji: input::emoji(&req.emoji)?,
            description: plan_description(&req.description)?,
            schedule: Schedule::parse(req.time.as_option(), zone, now())?,
            place: if online.is_some() { None } else { Place::parse(req.place.as_option())? },
            online,
            cover: None,
            community: circle.community().map(|community| community.id),
            guests_can_invite: req.guests_can_invite,
            capacity: capacity(req.capacity)?,
            remind_day_before: req.remind_day_before.unwrap_or(true),
            remind_minutes_before: remind_minutes(req.remind_minutes_before.unwrap_or(DEFAULT_REMIND_MINUTES))?,
            currency: input::currency(&req.currency, DEFAULT_CURRENCY)?,
            poll_id: None,
        };
        let invitees = input::people(&req.invitee_ids, user_id)?;
        core.cache.rate_limit(limits::PLANS_CREATE, user_id, 30, StdDuration::from_secs(3600)).await?;
        if !invitees.is_empty() {
            circle.ensure_friends()?;
        }
        ensure!(
            (invitees.len() as i64) < self.cfg.max_participants,
            invalid,
            "TOO_MANY_PARTICIPANTS",
            "a plan holds at most {} people",
            self.cfg.max_participants
        );
        people::require_friends(core, user_id, &invitees).await?;
        new.cover = self.cover(&req.cover_asset_id, user_id, &circle).await?;
        people::limit_invitations(core, user_id, &invitees).await?;

        let mut tx = core.db.begin().await?;
        let row = self.insert_plan(&mut tx, user_id, &new, &invitees).await?;
        tx.commit().await?;

        self.tell(&row, invitees, plan_changed(row.id, PlanChange::PLAN_CHANGE_INVITED)).await;
        self.plan_after(row.id, asker).await
    }

    /// The upload `asset_id` as the cover of a plan of `circle`; `None` for "".
    /// A community's cover is for whoever may come across it.
    async fn cover(&self, asset_id: &str, user_id: Uuid, circle: &Circle) -> AppResult<Option<Cover>> {
        let Some(asset_id) = parse_opt_id(asset_id)? else { return Ok(None) };
        let image = assets::require_image_json(&self.core, asset_id, user_id, &COVER_PURPOSES).await?;
        let shown = match circle {
            Circle::Friends => assets::Shown::CHOSEN,
            Circle::Community(_) => assets::admit(&self.core, &[asset_id], Audience::OPEN).await?,
        };
        Ok(Some(Cover { asset_id, image, shown }))
    }

    /// Stores a new plan with its host and invitees. Among friends it is
    /// announced (`plans.plan.created`, an entry in the host's activity log)
    /// and the invitees are invited. Shared by `CreatePlan` and by date polls
    /// that turn into a plan.
    pub(crate) async fn insert_plan(
        &self,
        conn: &mut Transaction<'_, Postgres>,
        host: Uuid,
        new: &NewPlan,
        invitees: &[Uuid],
    ) -> AppResult<PlanRow> {
        let mut due =
            new.schedule.due(new.remind_day_before, new.remind_minutes_before, self.cfg.day_before_hour, now());
        if new.community.is_some() {
            // Who came to a community's plan is who checked in.
            due.attended = None;
        }
        let stored = new.schedule.stored();
        let mut row: PlanRow = sqlx::query_as(concat!(
            "INSERT INTO plans AS p (host_id, title, emoji, description, start_kind, start_at, start_date, end_at, end_date, time_zone,
                                     sort_at, over_at, place_name, place_lat, place_lng, place_id, place_address, guests_can_invite, capacity,
                                     remind_day_before, remind_minutes_before, day_before_due_at, before_due_at, attended_due_at, currency, poll_id,
                                     title_authors, place_authors, community_id, online, online_url, cover, cover_asset_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26,
                     ARRAY[$1]::uuid[], CASE WHEN $13 <> '' OR $17 <> '' THEN ARRAY[$1]::uuid[] ELSE '{}' END, $27, $28, $29, $30, $31)
             RETURNING ",
            plan_columns!()
        ))
        .bind(host)
        .bind(&new.title)
        .bind(&new.emoji)
        .bind(&new.description)
        .bind(stored.kind)
        .bind(stored.start_at)
        .bind(stored.start_date)
        .bind(stored.end_at)
        .bind(stored.end_date)
        .bind(new.schedule.zone.name())
        .bind(new.schedule.starts_at())
        .bind(new.schedule.over_at())
        .bind(new.place.as_ref().map(|place| place.name.as_str()).unwrap_or_default())
        .bind(new.place.as_ref().and_then(|place| place.location).map(|(lat, _)| lat))
        .bind(new.place.as_ref().and_then(|place| place.location).map(|(_, lng)| lng))
        .bind(new.place.as_ref().map(|place| place.place_id.as_str()).unwrap_or_default())
        .bind(new.place.as_ref().map(|place| place.address.as_str()).unwrap_or_default())
        .bind(new.guests_can_invite)
        .bind(new.capacity)
        .bind(new.remind_day_before)
        .bind(new.remind_minutes_before)
        .bind(due.day_before)
        .bind(due.before)
        .bind(due.attended)
        .bind(&new.currency)
        .bind(new.poll_id)
        .bind(new.community)
        .bind(new.online.is_some())
        .bind(new.online.as_deref().unwrap_or_default())
        .bind(new.cover.as_ref().map(|cover| &cover.image))
        .bind(new.cover.as_ref().map(|cover| cover.asset_id))
        .fetch_one(&mut **conn)
        .await?;

        row.link = text_links::posted(conn, &TEXTS, row.id, &row.description).await?;
        if let Some(cover) = &new.cover {
            assets::attach(&mut **conn, cover.asset_id, &cover_holder(row.id), cover.shown).await?;
        }

        // The host is in their own plan, and going.
        sqlx::query(
            "INSERT INTO plan_participants (plan_id, user_id, role, rsvp, responded_at) VALUES ($1, $2, $3, $4, now())",
        )
        .bind(row.id)
        .bind(host)
        .bind(PlanRole::PLAN_ROLE_HOST as i32 as i16)
        .bind(Rsvp::RSVP_GOING as i32 as i16)
        .execute(&mut **conn)
        .await?;
        if row.community_id.is_some() {
            return Ok(row);
        }
        self.invite(conn, &row, host, invitees).await?;

        let created = PlanCreated {
            plan_id: row.id,
            host_id: host,
            invitee_ids: invitees.to_vec(),
            starts_at: row.sort_at,
            poll_id: row.poll_id,
        };
        bus::emit(&mut **conn, PLAN_CREATED, Key::of("plan", row.id), Some(host), &created).await?;
        // Only the host sees the entry (in their own log): a plan is nobody else's business.
        let where_id = self.record_place(conn, &row, host, true).await?;
        let entry = ActivityEntry::new(
            host,
            ActivityKind::PlanCreated,
            ActivityAudience::Private,
            copy::plan_created_summary(&row.name()),
        )
        .subject(SubjectType::SUBJECT_TYPE_PLAN, row.id)
        .with(invitees.iter().copied().take(20))
        .path(plan_path(row.id))
        .happened_at(where_id);
        outbound::activity(&mut **conn, &entry).await?;
        Ok(row)
    }

    /// The place of a plan, for an entry in `user_id`'s own log. It is a
    /// place somebody named, not where anyone was. `own`: the plan is theirs.
    pub(crate) async fn record_place(
        &self,
        conn: &mut PgConnection,
        plan: &PlanRow,
        user_id: Uuid,
        own: bool,
    ) -> AppResult<Option<Uuid>> {
        let spot = plan.place_lat.zip(plan.place_lng).and_then(|(lat, lng)| {
            self.core.wheres.named(NamedPlace {
                place_id: plan.place_id.parse().ok(),
                name: plan.place_name.clone(),
                lat,
                lng,
            })
        });
        let subject = own.then_some((SubjectType::SUBJECT_TYPE_PLAN as i32, plan.id));
        self.core.wheres.record(conn, user_id, subject, spot).await
    }

    /// Changes a plan (whoever runs it).
    pub(crate) async fn update_plan(&self, asker: &Asker, req: &UpdatePlanRequest) -> AppResult<Plan> {
        let core = &self.core;
        let user_id = asker.account()?;
        let plan_id = parse_id(&req.plan_id)?;
        let now = now();
        // Asked before the plan is locked: inside the transaction nothing goes through the pool.
        let circle = self.plan_access(plan_id, asker).await?.circle;
        // A change of time or place notifies everyone in the plan.
        core.cache.rate_limit(limits::PLANS_UPDATE, user_id, CHANGES_PER_HOUR, StdDuration::from_secs(3600)).await?;
        let hidden = self.unheard(&circle, user_id).await?;
        // `Some(None)` takes the cover away.
        let cover = match req.cover_asset_id.as_deref() {
            Some(asset_id) => Some(self.new_cover(asset_id, plan_id, user_id, &circle).await?),
            None => None,
        };

        let mut tx = core.db.begin().await?;
        let access = load_access(&mut tx, plan_id, asker, &circle, true).await?;
        access.ensure_organizer()?;
        access.ensure_active()?;
        let old = &access.plan;

        let title = req.title.as_deref().map(plan_title).transpose()?.unwrap_or_else(|| old.title.clone());
        let emoji = req.emoji.as_deref().map(input::emoji).transpose()?.unwrap_or_else(|| old.emoji.clone());
        let description =
            req.description.as_deref().map(plan_description).transpose()?.unwrap_or_else(|| old.description.clone());
        let old_schedule = old.schedule();
        let schedule = match req.time.as_option() {
            // A plan keeps its time zone unless the request names another one.
            // A time that stays the same is not checked against the present
            // again: an old plan can still be edited.
            Some(time) => {
                let schedule = Schedule::read(Some(time), old_schedule.zone)?;
                if schedule != old_schedule {
                    schedule.ensure_in_range(now)?;
                }
                schedule
            }
            None => old_schedule.clone(),
        };
        let old_place = Place::of(old);
        let named = if req.place.is_set() { Place::parse(req.place.as_option())? } else { None };
        // A place makes it a plan in person; `online` makes it one online.
        let online = named.is_none() && req.online.unwrap_or(old.online);
        let online_url = match (online, req.online_url.as_deref()) {
            (false, _) => String::new(),
            (true, Some(url)) => input::online_url(url)?,
            (true, None) => old.online_url.clone(),
        };
        let place = match (online, req.place.is_set()) {
            (true, _) => None,
            (false, true) => named,
            (false, false) => old_place.clone(),
        };
        let guests_can_invite = req.guests_can_invite.unwrap_or(old.guests_can_invite);
        let capacity = req.capacity.map(capacity).transpose()?.unwrap_or(old.capacity);
        let remind_day_before = req.remind_day_before.unwrap_or(old.remind_day_before);
        let remind_minutes_before =
            req.remind_minutes_before.map(remind_minutes).transpose()?.unwrap_or(old.remind_minutes_before);
        let currency = req
            .currency
            .as_deref()
            .map(|code| input::currency(code, DEFAULT_CURRENCY))
            .transpose()?
            .unwrap_or_else(|| old.currency.clone());

        let time_changed = schedule != old_schedule;
        let place_changed = place != old_place || online != old.online || online_url != old.online_url;
        // Who changed the words joins their authors (`title_authors`, `place_authors`).
        let title_written = title != old.title || emoji != old.emoji;
        let place_words = |place: &Option<Place>| {
            place.as_ref().map(|place| (place.name.clone(), place.address.clone())).unwrap_or_default()
        };
        let place_written = place_words(&place) != place_words(&old_place);
        // People in a community hear of a new start, friends also of a new place.
        let announced = match &circle {
            Circle::Friends => time_changed || place_changed,
            Circle::Community(_) => schedule.starts_at() != old_schedule.starts_at(),
        };
        if announced {
            // (Valkey, not the pool: nothing here waits for a database connection.)
            core.cache
                .rate_limit(
                    limits::PLANS_UPDATE_ANNOUNCED,
                    plan_id,
                    ANNOUNCED_CHANGES_PER_HOUR,
                    StdDuration::from_secs(3600),
                )
                .await?;
        }
        if old.community_id.is_some()
            && (title_written || place_written || description != old.description || online_url != old.online_url)
        {
            self.communities()?.reworded(&mut tx, plan_id, &old.name(), &old.wording()).await?;
        }
        let reminders_changed = time_changed
            || remind_day_before != old.remind_day_before
            || remind_minutes_before != old.remind_minutes_before;
        let mut due = schedule.due(remind_day_before, remind_minutes_before, self.cfg.day_before_hour, now);
        if old.community_id.is_some() {
            due.attended = None;
        }
        let stored = schedule.stored();
        let mut row: PlanRow = sqlx::query_as(concat!(
            "UPDATE plans p SET
                 title = $2, emoji = $3, description = $4, start_kind = $5, start_at = $6, start_date = $7, end_at = $8, end_date = $9,
                 time_zone = $10, sort_at = $11, over_at = $12, place_name = $13, place_lat = $14, place_lng = $15, place_id = $16,
                 place_address = $17, guests_can_invite = $18, capacity = $19, remind_day_before = $20, remind_minutes_before = $21,
                 currency = $22,
                 day_before_due_at = CASE WHEN $23 THEN $24 ELSE day_before_due_at END,
                 before_due_at = CASE WHEN $23 THEN $25 ELSE before_due_at END,
                 attended_due_at = CASE WHEN $26 AND attended_at IS NULL THEN $27 ELSE attended_due_at END,
                 title_authors = CASE WHEN $28 AND NOT $30 = ANY(title_authors) THEN title_authors || $30 ELSE title_authors END,
                 place_authors = CASE WHEN $29 AND NOT $30 = ANY(place_authors) THEN place_authors || $30 ELSE place_authors END,
                 online = $31, online_url = $32,
                 cover = CASE WHEN $33 THEN $34 ELSE cover END,
                 cover_asset_id = CASE WHEN $33 THEN $35 ELSE cover_asset_id END
             WHERE p.id = $1 RETURNING ",
            plan_columns!()
        ))
        .bind(plan_id)
        .bind(&title)
        .bind(&emoji)
        .bind(&description)
        .bind(stored.kind)
        .bind(stored.start_at)
        .bind(stored.start_date)
        .bind(stored.end_at)
        .bind(stored.end_date)
        .bind(schedule.zone.name())
        .bind(schedule.starts_at())
        .bind(schedule.over_at())
        .bind(place.as_ref().map(|place| place.name.as_str()).unwrap_or_default())
        .bind(place.as_ref().and_then(|place| place.location).map(|(lat, _)| lat))
        .bind(place.as_ref().and_then(|place| place.location).map(|(_, lng)| lng))
        .bind(place.as_ref().map(|place| place.place_id.as_str()).unwrap_or_default())
        .bind(place.as_ref().map(|place| place.address.as_str()).unwrap_or_default())
        .bind(guests_can_invite)
        .bind(capacity)
        .bind(remind_day_before)
        .bind(remind_minutes_before)
        .bind(&currency)
        .bind(reminders_changed)
        .bind(due.day_before)
        .bind(due.before)
        .bind(time_changed)
        .bind(due.attended)
        .bind(title_written)
        .bind(place_written)
        .bind(user_id)
        .bind(online)
        .bind(&online_url)
        .bind(matches!(cover, Some(NewCover::Is(_) | NewCover::None)))
        .bind(cover.as_ref().and_then(NewCover::upload).map(|cover| &cover.image))
        .bind(cover.as_ref().and_then(NewCover::upload).map(|cover| cover.asset_id))
        .fetch_one(&mut *tx)
        .await?;

        row.link = text_links::edited(&mut tx, &TEXTS, row.id, &row.description).await?;
        match &cover {
            Some(NewCover::Is(cover)) => {
                assets::replace(&mut tx, &cover_holder(plan_id), &[cover.asset_id], cover.shown).await?;
            }
            Some(NewCover::None) => {
                assets::detach_holder(&mut tx, &cover_holder(plan_id)).await?;
            }
            Some(NewCover::Same) | None => {}
        }

        // More room lets people on the waitlist in.
        let community = circle.community();
        let promoted =
            if capacity != old.capacity { self.promote_waitlisted(&mut tx, &row).await? } else { Vec::new() };

        if announced {
            let update = Update::Moved {
                time_changed,
                place: place_changed.then(|| {
                    if online { copy::ONLINE.0 } else { place.as_ref().map_or("", |place| place.name.as_str()) }
                }),
            };
            for participant in participants_to_tell(&mut tx, plan_id, user_id, &hidden).await? {
                let request = notices::update(participant, &row, community.as_ref(), &update).actor(user_id);
                outbound::notify(&mut *tx, &request).await?;
            }
        }
        let everyone = participant_ids(&mut tx, plan_id).await?;
        tx.commit().await?;

        self.tell(&row, everyone, plan_changed(plan_id, PlanChange::PLAN_CHANGE_UPDATED)).await;
        self.push_rsvps(&row, &promoted).await?;
        self.plan_after(plan_id, asker).await
    }

    /// The upload an edit names as the cover of `plan_id`. The one it has is
    /// not looked at again: whoever edits the plan need not be who uploaded it.
    async fn new_cover(&self, asset_id: &str, plan_id: Uuid, user_id: Uuid, circle: &Circle) -> AppResult<NewCover> {
        let Some(id) = parse_opt_id(asset_id)? else { return Ok(NewCover::None) };
        let same: bool = sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM plans WHERE id = $1 AND cover_asset_id = $2)")
            .bind(plan_id)
            .bind(id)
            .fetch_one(&self.core.db)
            .await?;
        if same {
            return Ok(NewCover::Same);
        }
        Ok(self.cover(asset_id, user_id, circle).await?.map_or(NewCover::None, NewCover::Is))
    }

    /// Who does not hear what `actor` does to a plan: among friends whoever
    /// is in a block with them, in either direction. In a community a plan
    /// speaks for the community.
    async fn unheard(&self, circle: &Circle, actor: Uuid) -> AppResult<Vec<Uuid>> {
        match circle {
            Circle::Friends => graph::blocked_ids_either(&self.core, actor).await,
            Circle::Community(_) => Ok(Vec::new()),
        }
    }

    /// Calls a plan off (the host; a community's: whoever runs it). It stays
    /// readable for everyone who could read it.
    pub(crate) async fn cancel_plan(&self, asker: &Asker, plan_id: Uuid, reason: &str) -> AppResult<Plan> {
        let core = &self.core;
        let user_id = asker.account()?;
        let reason = input::line(reason, MAX_CANCEL_REASON, "REASON_TOO_LONG")?;
        let circle = self.plan_access(plan_id, asker).await?.circle;
        core.cache.rate_limit(limits::PLANS_UPDATE, user_id, CHANGES_PER_HOUR, StdDuration::from_secs(3600)).await?;
        let hidden = self.unheard(&circle, user_id).await?;

        let mut tx = core.db.begin().await?;
        let access = load_access(&mut tx, plan_id, asker, &circle, true).await?;
        access.ensure_host()?;
        access.ensure_active()?;
        let row: PlanRow = sqlx::query_as(concat!(
            "UPDATE plans p SET status = $2, cancelled_at = now(), cancel_reason = $3,
                    day_before_due_at = NULL, before_due_at = NULL, attended_due_at = NULL
             WHERE p.id = $1 RETURNING ",
            plan_columns!()
        ))
        .bind(plan_id)
        .bind(PlanStatus::PLAN_STATUS_CANCELLED as i32 as i16)
        .bind(&reason)
        .fetch_one(&mut *tx)
        .await?;

        let community = circle.community();
        for participant in participants_to_tell(&mut tx, plan_id, user_id, &hidden).await? {
            let update = Update::Cancelled { reason: &reason };
            let request = notices::update(participant, &row, community.as_ref(), &update).actor(user_id);
            outbound::notify(&mut *tx, &request).await?;
        }
        self.log_of_staff(&mut tx, &row, user_id, StaffActKind::Cancelled, &reason).await?;
        let everyone = participant_ids(&mut tx, plan_id).await?;
        tx.commit().await?;

        self.tell(&row, everyone, plan_changed(plan_id, PlanChange::PLAN_CHANGE_CANCELLED)).await;
        self.plan_after(plan_id, asker).await
    }

    /// Takes a community's plan off its calendar, for good. What it said and
    /// its cover stay on file until the community's retention is over
    /// ([`Self::purge_removed`]), the cover off its public address.
    pub(crate) async fn delete_plan(&self, asker: &Asker, plan_id: Uuid) -> AppResult<()> {
        let user_id = asker.account()?;
        let circle = self.plan_access(plan_id, asker).await?.circle;
        ensure!(
            matches!(circle, Circle::Community(_)),
            precondition,
            "OF_FRIENDS",
            "a plan among friends is called off, not deleted"
        );
        self.core
            .cache
            .rate_limit(limits::PLANS_UPDATE, user_id, CHANGES_PER_HOUR, StdDuration::from_secs(3600))
            .await?;
        let mut tx = self.core.db.begin().await?;
        let access = load_access(&mut tx, plan_id, asker, &circle, true).await?;
        access.ensure_organizer()?;
        remove_plan(&mut tx, plan_id).await?;
        self.log_of_staff(&mut tx, &access.plan, user_id, StaffActKind::Deleted, "").await?;
        tx.commit().await?;
        self.tell(&access.plan, [], plan_changed(plan_id, PlanChange::PLAN_CHANGE_REMOVED)).await;
        Ok(())
    }

    /// What somebody other than its host did to a community's plan goes into
    /// the community's log.
    async fn log_of_staff(
        &self,
        conn: &mut PgConnection,
        plan: &PlanRow,
        by: Uuid,
        how: StaffActKind,
        reason: &str,
    ) -> AppResult<()> {
        let Some(community_id) = plan.community_id.filter(|_| by != plan.host_id) else { return Ok(()) };
        let title = plan.name();
        let act = StaffAct { plan_id: plan.id, host_id: plan.host_id, title: &title, reason, how, by: Some(by) };
        self.communities()?.log(conn, community_id, &act).await
    }

    /// Says on the screens that show a plan that something about it changed:
    /// to `people` among friends, and to whoever has the community open.
    pub(crate) async fn tell(&self, plan: &PlanRow, people: impl IntoIterator<Item = Uuid>, event: Push) {
        match (plan.community_id, self.communities.get()) {
            (Some(community_id), Some(communities)) => communities.plan_changed(community_id, plan.id).await,
            _ => self.push(people, event).await,
        }
    }

    /// The asker's plans, by `filter`: those they are in, and the ones they
    /// answered of the communities they are in.
    pub(crate) async fn list_plans(
        &self,
        asker: &Asker,
        filter: PlanListFilter,
        include_declined: bool,
        page: &Page,
    ) -> AppResult<(Vec<Plan>, PageInfo)> {
        let user_id = asker.account()?;
        let past = filter == PlanListFilter::PLAN_LIST_FILTER_PAST;
        let invited_only = filter == PlanListFilter::PLAN_LIST_FILTER_INVITED;
        let cursor: Option<(Time, Uuid)> = page.decode()?;
        let joined = if asker.reach.communities { self.joined(user_id).await? } else { Vec::new() };
        let mut rows: Vec<PlanRow> = if past {
            // Over or cancelled, most recent first.
            sqlx::query_as(concat!(
                "SELECT ",
                plan_columns!(),
                " FROM plans p JOIN plan_participants me ON me.plan_id = p.id AND me.user_id = $1
                  WHERE p.removed_at IS NULL AND (p.status = 2 OR p.over_at <= now()) AND ($2 OR me.rsvp <> 4)
                    AND CASE WHEN p.community_id IS NULL THEN $6 ELSE p.community_id = ANY($7) END
                    AND ($3::timestamptz IS NULL OR (COALESCE(p.sort_at, p.cancelled_at, p.created_at), p.id) < ($3, $4))
                  ORDER BY COALESCE(p.sort_at, p.cancelled_at, p.created_at) DESC, p.id DESC
                  LIMIT $5"
            ))
            .bind(user_id)
            .bind(include_declined)
            .bind(cursor.map(|(key, _)| key))
            .bind(cursor.map(|(_, id)| id))
            .bind(page.fetch())
            .bind(asker.reach.friends)
            .bind(&joined)
            .fetch_all(&self.core.db)
            .await?
        } else {
            // Still ahead, soonest first; plans without a time at the end.
            sqlx::query_as(concat!(
                "SELECT ",
                plan_columns!(),
                " FROM plans p JOIN plan_participants me ON me.plan_id = p.id AND me.user_id = $1
                  WHERE p.removed_at IS NULL AND p.status = 1 AND (p.over_at IS NULL OR p.over_at > now())
                    AND CASE WHEN p.community_id IS NULL THEN $8 ELSE p.community_id = ANY($9) END
                    AND ($2 OR me.rsvp <> 4) AND (NOT $3 OR me.rsvp = 1)
                    AND ($4::timestamptz IS NULL OR (COALESCE(p.sort_at, $6), p.id) > ($4, $5))
                  ORDER BY COALESCE(p.sort_at, $6), p.id
                  LIMIT $7"
            ))
            .bind(user_id)
            .bind(include_declined)
            .bind(invited_only)
            .bind(cursor.map(|(key, _)| key))
            .bind(cursor.map(|(_, id)| id))
            .bind(far_future())
            .bind(page.fetch())
            .bind(asker.reach.friends)
            .bind(&joined)
            .fetch_all(&self.core.db)
            .await?
        };
        let info = page.finish(&mut rows, |row| {
            let key = if past {
                row.sort_at.or(row.cancelled_at).unwrap_or(row.created_at)
            } else {
                row.sort_at.unwrap_or_else(far_future)
            };
            (key, row.id)
        });
        Ok((self.plans_listed(rows, asker).await?, info))
    }
}

/// What an edit makes of the cover.
enum NewCover {
    /// The one it has.
    Same,
    None,
    Is(Cover),
}

impl NewCover {
    fn upload(&self) -> Option<&Cover> {
        match self {
            Self::Is(cover) => Some(cover),
            Self::Same | Self::None => None,
        }
    }
}

/// Marks a plan removed: nobody sees it from now on. Its cover is off its
/// public address. False when it was gone.
pub(crate) async fn remove_plan(conn: &mut PgConnection, plan_id: Uuid) -> AppResult<bool> {
    let removed = sqlx::query(
        "UPDATE plans SET removed_at = now(), day_before_due_at = NULL, before_due_at = NULL, attended_due_at = NULL
         WHERE id = $1 AND removed_at IS NULL",
    )
    .bind(plan_id)
    .execute(&mut *conn)
    .await?;
    if removed.rows_affected() == 0 {
        return Ok(false);
    }
    assets::withdraw(conn, &[cover_holder(plan_id)]).await?;
    outing::people_changed(conn, plan_id).await?;
    Ok(true)
}

/// The realtime event saying that a plan changed in some way.
pub(crate) fn plan_changed(plan_id: Uuid, change: PlanChange) -> Push {
    Push::PlanChanged(Box::new(PlanChanged {
        plan_id: plan_id.to_string(),
        change: change.into(),
        ..Default::default()
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    const TOKYO: Tz = chrono_tz::Asia::Tokyo;

    fn tokyo(year: i32, month: u32, day: u32, hour: u32, minute: u32) -> Time {
        TOKYO.with_ymd_and_hms(year, month, day, hour, minute, 0).unwrap().with_timezone(&Utc)
    }

    fn date(text: &str) -> NaiveDate {
        dates::parse_date(text).unwrap()
    }

    fn at(start: Time, end: Option<Time>) -> PlanTime {
        PlanTime {
            start: Some(plan_time::Start::StartAt(Box::new(start.into()))),
            end: end.map(|end| plan_time::End::EndAt(Box::new(end.into()))),
            ..Default::default()
        }
    }

    fn on(start: &str, end: Option<&str>) -> PlanTime {
        PlanTime {
            start: Some(plan_time::Start::StartDate(start.to_owned())),
            end: end.map(|end| plan_time::End::EndDate(end.to_owned())),
            ..Default::default()
        }
    }

    #[test]
    fn a_time_a_day_or_nothing_yet() {
        let now = tokyo(2026, 11, 22, 12, 0);
        let start = tokyo(2026, 11, 24, 18, 0);

        let timed = Schedule::parse(Some(&at(start, None)), TOKYO, now).unwrap();
        assert_eq!(timed.when, When::At { start, end: None });
        assert_eq!(timed.starts_at(), Some(start));
        // Without an end a plan is over three hours after it starts.
        assert_eq!(timed.over_at(), Some(tokyo(2026, 11, 24, 21, 0)));
        assert_eq!(timed.text().0, "11/24(火) 18:00");

        let day = Schedule::parse(Some(&on("2026-11-24", Some("2026-11-25"))), TOKYO, now).unwrap();
        assert_eq!(day.when, When::On { start: date("2026-11-24"), end: Some(date("2026-11-25")) });
        // A day begins and ends at local midnight.
        assert_eq!(day.starts_at(), Some(tokyo(2026, 11, 24, 0, 0)));
        assert_eq!(day.over_at(), Some(tokyo(2026, 11, 26, 0, 0)));
        assert_eq!(day.text().0, "11/24(火)");

        for undecided in [
            Schedule::parse(None, TOKYO, now).unwrap(),
            Schedule::parse(Some(&PlanTime::default()), TOKYO, now).unwrap(),
        ] {
            assert_eq!(undecided.when, When::Undecided);
            assert_eq!((undecided.starts_at(), undecided.over_at()), (None, None));
            assert_eq!(undecided.text().0, "日時未定");
        }
    }

    #[test]
    fn times_round_trip_through_the_api_form() {
        let now = tokyo(2026, 11, 22, 12, 0);
        for time in [
            at(tokyo(2026, 11, 24, 18, 0), Some(tokyo(2026, 11, 24, 21, 30))),
            on("2026-12-24", None),
            PlanTime::default(),
        ] {
            let schedule = Schedule::parse(Some(&time), TOKYO, now).unwrap();
            assert_eq!(Schedule::parse(Some(&schedule.to_proto()), chrono_tz::UTC, now).unwrap(), schedule);
        }
        // The zone named in the request wins over the caller's.
        let paris = PlanTime { time_zone: "Europe/Paris".into(), ..on("2026-12-24", None) };
        assert_eq!(Schedule::parse(Some(&paris), TOKYO, now).unwrap().zone, chrono_tz::Europe::Paris);
    }

    #[test]
    fn impossible_times_are_rejected() {
        let now = tokyo(2026, 11, 22, 12, 0);
        let start = tokyo(2026, 11, 24, 18, 0);
        let mixed = PlanTime { end: Some(plan_time::End::EndDate("2026-11-25".into())), ..at(start, None) };
        let end_only = PlanTime { end: Some(plan_time::End::EndDate("2026-11-25".into())), ..Default::default() };
        let rejected = [
            at(start, Some(start)),
            at(start, Some(start - Duration::hours(1))),
            at(start, Some(start + Duration::days(32))),
            at(now - Duration::days(40), None),
            on("2026-11-24", Some("2026-11-23")),
            on("2026-13-01", None),
            on("tomorrow", None),
            mixed,
            end_only,
        ];
        for time in rejected {
            assert_eq!(Schedule::parse(Some(&time), TOKYO, now).unwrap_err().reason, "TIME_INVALID", "{time:?}");
        }
        let bad_zone = PlanTime { time_zone: "Mars/Olympus".into(), ..on("2026-11-24", None) };
        assert_eq!(Schedule::parse(Some(&bad_zone), TOKYO, now).unwrap_err().reason, "TIME_ZONE_INVALID");
        // Yesterday's dinner can still be written down, to split the bill.
        assert!(Schedule::parse(Some(&on("2026-11-21", None)), TOKYO, now).is_ok());
    }

    #[test]
    fn reminders_are_due_the_day_before_and_shortly_before() {
        let now = tokyo(2026, 11, 22, 12, 0);
        let start = tokyo(2026, 11, 24, 18, 0);
        let timed = Schedule { when: When::At { start, end: None }, zone: TOKYO };
        let due = timed.due(true, 60, 18, now);
        assert_eq!(
            due,
            Due {
                day_before: Some(tokyo(2026, 11, 23, 18, 0)),
                before: Some(tokyo(2026, 11, 24, 17, 0)),
                attended: Some(tokyo(2026, 11, 24, 21, 0))
            }
        );
        // Switched off.
        assert_eq!(
            timed.due(false, 0, 18, now),
            Due { day_before: None, before: None, attended: Some(tokyo(2026, 11, 24, 21, 0)) }
        );

        // A plan on a day is announced the evening before, at the configured hour; it has no "minutes before".
        let day = Schedule { when: When::On { start: date("2026-11-24"), end: None }, zone: TOKYO };
        assert_eq!(
            day.due(true, 60, 18, now),
            Due {
                day_before: Some(tokyo(2026, 11, 23, 18, 0)),
                before: None,
                attended: Some(tokyo(2026, 11, 25, 0, 0))
            }
        );

        let undecided = Schedule { when: When::Undecided, zone: TOKYO };
        assert_eq!(undecided.due(true, 60, 18, now), Due { day_before: None, before: None, attended: None });
    }

    #[test]
    fn what_has_already_passed_is_not_due() {
        // Made at noon for 12:30 today: too late for "tomorrow", in time for "soon" only if it is still ahead.
        let now = tokyo(2026, 11, 22, 12, 0);
        let soon = Schedule { when: When::At { start: tokyo(2026, 11, 22, 12, 30), end: None }, zone: TOKYO };
        assert_eq!(
            soon.due(true, 60, 18, now),
            Due { day_before: None, before: None, attended: Some(tokyo(2026, 11, 22, 15, 30)) }
        );
        assert_eq!(soon.due(true, 15, 18, now).before, Some(tokyo(2026, 11, 22, 12, 15)));
        // Written down after it started: nobody "attended" it as far as rewards go.
        let earlier = Schedule { when: When::At { start: tokyo(2026, 11, 22, 10, 0), end: None }, zone: TOKYO };
        assert_eq!(earlier.due(true, 60, 18, now), Due { day_before: None, before: None, attended: None });
    }

    #[test]
    fn a_place_needs_a_name() {
        let named = PlanPlace {
            name: " 駅前のカラオケ ".into(),
            location: LatLng { lat: 35.66, lng: 139.7, ..Default::default() }.into(),
            ..Default::default()
        };
        let place = Place::parse(Some(&named)).unwrap().unwrap();
        assert_eq!((place.name.as_str(), place.location), ("駅前のカラオケ", Some((35.66, 139.7))));
        assert_eq!(Place::parse(None).unwrap(), None);
        assert_eq!(Place::parse(Some(&PlanPlace { address: "somewhere".into(), ..Default::default() })).unwrap(), None);
        let off_earth = PlanPlace {
            name: "月".into(),
            location: LatLng { lat: 123.0, lng: 0.0, ..Default::default() }.into(),
            ..Default::default()
        };
        assert_eq!(Place::parse(Some(&off_earth)).unwrap_err().reason, "PLACE_INVALID");
        assert_eq!(
            Place::parse(Some(&PlanPlace { name: "あ".repeat(101), ..Default::default() })).unwrap_err().reason,
            "PLACE_INVALID"
        );
    }

    #[test]
    fn numbers_have_sensible_ranges() {
        assert_eq!(capacity(0).unwrap(), 0);
        assert_eq!(capacity(-1).unwrap_err().reason, "CAPACITY_INVALID");
        assert_eq!(capacity(MAX_CAPACITY + 1).unwrap_err().reason, "CAPACITY_INVALID");
        assert_eq!(remind_minutes(MAX_REMIND_MINUTES).unwrap(), MAX_REMIND_MINUTES);
        assert_eq!(remind_minutes(-5).unwrap_err().reason, "REMINDER_INVALID");
        assert_eq!(plan_title("  ").unwrap_err().reason, "TITLE_REQUIRED");
        assert_eq!(plan_title(&"あ".repeat(101)).unwrap_err().reason, "TITLE_TOO_LONG");
    }
}
