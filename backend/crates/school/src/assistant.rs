//! What a person's own assistant may be told about timetables: Tokuly Bot
//! answering 「明日の1限なんだっけ？」 or 「あおい、午後ひま？」 in their direct
//! conversation with it, once they let it (chat's
//! `BotTool.BOT_TOOL_TIMETABLE`). The chat domain reaches this through a
//! bridge (`crates/server/src/bridges.rs`).
//!
//! It is what the person's own timetable screens show: their own days, and
//! those of friends who share theirs with them, both read through
//! [`Calendar::load`], which decides who sees what for every screen. Memos are
//! left out of friends' classes there; exams and assignments are not part of
//! it. Whether a friend lets an AI service see theirs is the caller's to ask.
use chrono::{Duration, NaiveDate};
use tokuly_core::prelude::*;
use tokuly_proto::school::{ClassStatus, DayKind};
use tokuly_social::graph;

use crate::{
    School,
    timetable::{ResolvedClass, calendar::Calendar},
};

/// The most days of the person's own timetable in one answer.
pub const ASSISTANT_DAYS: i64 = 14;
/// The most days of friends' timetables in one answer.
pub const ASSISTANT_FRIEND_DAYS: i64 = 3;
/// The most friends whose timetables are in one answer. The caller's to apply, once it knows who
/// lets an AI service see theirs.
pub const ASSISTANT_FRIENDS: usize = 30;
/// How far from today a date may be, in days.
const REACH_DAYS: i64 = 366;

/// Somebody's timetable over a few days.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AssistantTimetable {
    pub owner: Uuid,
    /// The terms the days are from.
    pub terms: Vec<Uuid>,
    /// Dates and times are in it (IANA name).
    pub time_zone: String,
    /// The owner's date at the time of asking.
    pub today: NaiveDate,
    pub days: Vec<AssistantDay>,
}

/// A friend's timetable, as far as they share it.
#[derive(Debug, Clone, PartialEq, Eq, sqlx::FromRow)]
pub struct SharedTimetable {
    pub owner: Uuid,
    /// Every term of theirs that is shared with the person: each has an audience of its own.
    pub terms: Vec<Uuid>,
}

/// One date of a timetable.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AssistantDay {
    pub date: NaiveDate,
    pub kind: DayKind,
    /// Name of the holiday or of the special day.
    pub label: String,
    pub classes: Vec<AssistantClass>,
}

/// One class of a date, those that do not take place included.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AssistantClass {
    pub period: i32,
    /// `08:50`.
    pub starts: String,
    pub ends: String,
    pub subject: String,
    pub teacher: String,
    pub room: String,
    /// The person's own note; always empty for a friend's class.
    pub memo: String,
    pub status: ClassStatus,
}

fn clock(minute: i32) -> String {
    format!("{:02}:{:02}", minute / 60, minute % 60)
}

impl Calendar {
    fn class_for_assistant(&self, class: &ResolvedClass) -> AssistantClass {
        let shown = self.class_proto(class);
        AssistantClass {
            period: class.period,
            starts: clock(class.start_minute),
            ends: clock(class.end_minute),
            subject: shown.subject.as_option().map(|subject| subject.name.clone()).unwrap_or_default(),
            teacher: shown.teacher,
            room: shown.room,
            memo: shown.memo,
            status: class.status,
        }
    }

    fn for_assistant(&self, today: NaiveDate, from: NaiveDate, days: i64) -> AssistantTimetable {
        let days = (0..days)
            .map(|ahead| {
                let (_, day) = self.resolve(from + Duration::days(ahead));
                AssistantDay {
                    date: day.date,
                    kind: day.kind,
                    label: day.label.clone(),
                    classes: day.classes.iter().map(|class| self.class_for_assistant(class)).collect(),
                }
            })
            .collect();
        AssistantTimetable {
            owner: self.owner,
            terms: self.term_ids(),
            time_zone: self.tz.name().to_owned(),
            today,
            days,
        }
    }
}

impl School {
    /// `user_id`'s own timetable from `from` (today) on, for at most [`ASSISTANT_DAYS`]. A date
    /// out of reach is refused, in words an assistant can read: `DATE_OUT_OF_REACH`.
    pub async fn timetable_for_assistant(
        &self,
        user_id: Uuid,
        from: Option<NaiveDate>,
        days: i64,
    ) -> AppResult<Option<AssistantTimetable>> {
        self.ensure_in_reach(user_id, from).await?;
        self.seen_for_assistant(user_id, user_id, from, days.clamp(1, ASSISTANT_DAYS)).await
    }

    /// A date an assistant asks with. One far off has no classes, and no place in a calendar either.
    async fn ensure_in_reach(&self, user_id: Uuid, from: Option<NaiveDate>) -> AppResult<()> {
        let Some(from) = from else { return Ok(()) };
        let today = self.today_of(user_id).await?;
        ensure!(
            (from - today).num_days().abs() <= REACH_DAYS,
            invalid,
            "DATE_OUT_OF_REACH",
            "{from} is out of range: dates up to {REACH_DAYS} days from today ({today}) can be looked up"
        );
        Ok(())
    }

    /// The friends who share their current term with `user_id`, all of them, as the list of friends'
    /// timetables has them. `from` is the date their timetables will be asked for
    /// ([`Self::friend_timetable_for_assistant`]), refused as for one's own.
    pub async fn timetable_friends_for_assistant(
        &self,
        user_id: Uuid,
        from: Option<NaiveDate>,
    ) -> AppResult<Vec<SharedTimetable>> {
        self.ensure_in_reach(user_id, from).await?;
        let friends = graph::friend_ids(&self.core, user_id).await?;
        self.shared_terms(user_id, &friends).await
    }

    /// The timetable `friend` shares with `user_id`, from `from` (the friend's today) on, for at
    /// most [`ASSISTANT_FRIEND_DAYS`]; `None`: they share none.
    pub async fn friend_timetable_for_assistant(
        &self,
        user_id: Uuid,
        friend: Uuid,
        from: Option<NaiveDate>,
        days: i64,
    ) -> AppResult<Option<AssistantTimetable>> {
        self.seen_for_assistant(friend, user_id, from, days.clamp(1, ASSISTANT_FRIEND_DAYS)).await
    }

    /// `owner`'s timetable as `viewer` sees it; `None`: nothing of it.
    async fn seen_for_assistant(
        &self,
        owner: Uuid,
        viewer: Uuid,
        from: Option<NaiveDate>,
        days: i64,
    ) -> AppResult<Option<AssistantTimetable>> {
        let today = self.today_of(owner).await?;
        let from = from.unwrap_or(today);
        let calendar = Calendar::load(&self.core, owner, viewer, from, from + Duration::days(days - 1)).await?;
        Ok(calendar.map(|calendar| calendar.for_assistant(today, from, days)))
    }
}
