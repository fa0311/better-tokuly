//! What is dated for a person, asked of the domains that have it: the calendar
//! of the plans domain shows events, exams, assignments, rooms and streams
//! beside its own plans.
//!
//! Each domain answers for its own things ([`DatedSource`]), with what the
//! person may see at that moment by that domain's rule; the calendar adds
//! nothing and asks nothing again. A domain that has something with a date
//! registers a source with `core.dated`, and gets a [`Kind`] of its own.
use std::sync::Arc;

use async_trait::async_trait;
use chrono::NaiveDate;
use chrono_tz::Tz;
use parking_lot::RwLock;
use uuid::Uuid;

use crate::{calendar, error::AppResult, pages::PagePath, time::Time};

/// The days asked about, the first and the last included, with the instants
/// they begin and are over in the person's time zone.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Days {
    pub first: NaiveDate,
    pub last: NaiveDate,
    pub from: Time,
    /// The first instant after the last day.
    pub until: Time,
}

impl Days {
    pub fn new(first: NaiveDate, last: NaiveDate, zone: Tz) -> Self {
        Self { first, last, from: calendar::start_of_day(first, zone), until: calendar::end_of_day(last, zone) }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum When {
    /// It begins, or is due, at an instant.
    At(Time),
    /// It goes on from an instant until another one.
    Between(Time, Time),
    /// Whole days, the first and the last included.
    Days(NaiveDate, NaiveDate),
}

impl When {
    /// The first and the last day it is on in `zone`: what ends at midnight is not on the day that begins then.
    pub fn days(self, zone: Tz) -> (NaiveDate, NaiveDate) {
        match self {
            Self::At(at) => (calendar::day_of(at, zone), calendar::day_of(at, zone)),
            Self::Between(from, to) => {
                let first = calendar::day_of(from, zone);
                (first, calendar::day_of(to - chrono::Duration::microseconds(1), zone).max(first))
            }
            Self::Days(first, last) => (first, last),
        }
    }

    /// When it begins, for one that has a time.
    pub fn starts(self) -> Option<Time> {
        match self {
            Self::At(at) | Self::Between(at, _) => Some(at),
            Self::Days(..) => None,
        }
    }

    /// When it is over, for one that says so.
    pub fn ends(self) -> Option<Time> {
        match self {
            Self::Between(_, to) => Some(to),
            Self::At(_) | Self::Days(..) => None,
        }
    }
}

/// What it is: the calendar gives each a colour and a chip to filter by.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// An event of a community.
    Event,
    Exam,
    /// When it is due.
    Assignment,
    /// An audio room.
    Room,
    /// A live stream.
    Stream,
}

/// One thing with a date.
#[derive(Debug, Clone, PartialEq)]
pub struct Dated {
    pub kind: Kind,
    pub id: Uuid,
    pub when: When,
    pub title: String,
    /// Where the thing itself opens.
    pub path: PagePath,
}

#[async_trait]
pub trait DatedSource: Send + Sync + 'static {
    /// The scope that reads these things with this domain's own RPCs
    /// (`<domain>:read`): a token without it is not shown them here either.
    fn scope(&self) -> &'static str;
    /// What `user_id` has on any of `days` and may see now, in any order.
    async fn dated(&self, user_id: Uuid, days: &Days) -> AppResult<Vec<Dated>>;
}

#[derive(Default)]
pub struct DatedSources {
    list: RwLock<Vec<Arc<dyn DatedSource>>>,
}

impl DatedSources {
    pub fn register(&self, source: Arc<dyn DatedSource>) {
        self.list.write().push(source);
    }

    /// What every source has for `user_id` on `days`, of those whose scope is allowed.
    pub async fn of(&self, user_id: Uuid, days: &Days, allowed: impl Fn(&str) -> bool) -> AppResult<Vec<Dated>> {
        let sources: Vec<_> = self.list.read().iter().filter(|source| allowed(source.scope())).cloned().collect();
        let found = futures::future::try_join_all(sources.iter().map(|source| source.dated(user_id, days))).await?;
        Ok(found.into_iter().flatten().collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_thing_is_on_every_day_from_its_begin_to_its_end() {
        let zone: Tz = "Asia/Tokyo".parse().unwrap();
        let day = |text: &str| text.parse::<NaiveDate>().unwrap();
        let at = |text: &str| text.parse::<Time>().unwrap();
        let (friday, saturday) = (day("2026-12-25"), day("2026-12-26"));
        // 10:00 on Friday in Tokyo.
        let begins = at("2026-12-25T01:00:00Z");
        for (when, days) in [
            (When::At(begins), (friday, friday)),
            (When::Between(begins, at("2026-12-26T08:00:00Z")), (friday, saturday)),
            // Until midnight in Tokyo.
            (When::Between(begins, at("2026-12-25T15:00:00Z")), (friday, friday)),
            (When::Days(friday, saturday), (friday, saturday)),
        ] {
            assert_eq!(when.days(zone), days, "{when:?}");
        }
        assert_eq!(When::Days(friday, saturday).starts(), None);
        assert_eq!(When::Between(begins, at("2026-12-26T08:00:00Z")).starts(), Some(begins));
    }
}
