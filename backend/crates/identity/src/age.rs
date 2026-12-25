//! Who counts as a minor, for every domain.
//!
//! An account's settings never start or change by its age. What the age still
//! decides (`docs/product.md`, "One Tokuly for every age") follows the age
//! today: [`is_minor`]. An account that has not given its
//! birthdate yet counts as a minor until it does; a bot goes by its owner.
//!
//! Neither says who reaches whom: that is everybody's same rule, whatever the
//! two ages (`tokuly_social::reach`).
//!
//! An account under the minimum age ([`crate::Identity::too_young`]) cannot use the app
//! until that birthday, from midnight in the account's time zone: its
//! sessions reach signing in and out, `GetMe` and the deletion of the
//! account only (`tokuly_core::auth::reachable_while_too_young`).
//!
//! The ages this server decides something by are named here and nowhere else
//! ([`crate::Identity::age_lines`]): the minimum age, [`ADULT_AGE`], and every
//! age an operator sets in another domain's settings. That domain gets an
//! [`AgeLine`] for it ([`crate::Identity::decide_by_age`]) and can ask only
//! through the line whether somebody has reached the age. Nobody moves
//! themselves across a line by changing their birthdate.
use std::collections::{BTreeMap, BTreeSet};

use chrono::{Datelike, Months, NaiveDate, Utc};
use chrono_tz::Tz;
use tokuly_core::{
    calendar::{day_of, start_of_day},
    prelude::*,
};

/// The age from which the limits for minors no longer apply.
pub const ADULT_AGE: u32 = 18;

/// Under [`ADULT_AGE`] on `today`; no birthdate counts as under.
pub fn minor_on(birthdate: Option<NaiveDate>, today: NaiveDate) -> bool {
    birthdate.is_none_or(|born| today.years_since(born).is_none_or(|age| age < ADULT_AGE))
}

/// Under the minimum age (`min_age`) on `today`. No birthdate is not too
/// young: it counts as a minor ([`minor_on`]).
pub(crate) fn too_young_on(birthdate: Option<NaiveDate>, today: NaiveDate, min_age: u32) -> bool {
    birthdate.is_some_and(|born| today.years_since(born).is_none_or(|age| age < min_age))
}

/// What another domain decides by an age its operator sets.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum DecidedByAge {
    /// Asking for one's earnings to be paid out.
    Payouts,
}

/// An age another domain decides by, which [`crate::Identity::decide_by_age`]
/// hands out: whoever has one has named the age for the changes of a
/// birthdate as well.
#[derive(Debug, Clone, Copy)]
pub struct AgeLine {
    years: u32,
}

impl AgeLine {
    pub fn years(self) -> u32 {
        self.years
    }

    /// Whether `user_id` is that old today; no birthdate is not.
    pub async fn reached_by(self, core: &Core, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM users
                            WHERE id = $1 AND birthdate <= current_date - make_interval(years => $2))",
        )
        .bind(user_id)
        .bind(self.years as i32)
        .fetch_one(&core.db)
        .await?)
    }
}

/// The ages other domains decide by, as they named them when they were built.
#[derive(Debug, Default)]
pub(crate) struct AgeLines(parking_lot::RwLock<BTreeMap<DecidedByAge, u32>>);

/// Whether born on `a` and born on `b` are on different sides of one of
/// `lines` ([`crate::Identity::age_lines`]) on any of `days` (the limits turn
/// by the date in UTC, the minimum age by the one of the account's time zone).
pub(crate) fn crosses_a_line(a: NaiveDate, b: NaiveDate, days: &[NaiveDate], lines: &BTreeSet<u32>) -> bool {
    let reached = |born, day: &NaiveDate, line| !too_young_on(Some(born), *day, line);
    days.iter().any(|day| lines.iter().any(|line| reached(a, day, *line) != reached(b, day, *line)))
}

/// The first day someone born on `born` is no longer [`too_young_on`]: the
/// birthday of `min_age`, the 1st of March for the 29th of February.
pub(crate) fn old_enough_on(born: NaiveDate, min_age: u32) -> NaiveDate {
    let birthday = born.checked_add_months(Months::new(12 * min_age)).unwrap_or(NaiveDate::MAX);
    if birthday.day() == born.day() { birthday } else { birthday.succ_opt().unwrap_or(NaiveDate::MAX) }
}

/// The time zone an account's days are counted in, from its name
/// (`users.time_zone`); UTC for a name that is not a time zone.
pub fn zone_of(time_zone: &str) -> Tz {
    time_zone.parse().unwrap_or(Tz::UTC)
}

impl crate::Identity {
    /// Names an age another domain decides `what` by, once, when that domain
    /// is built. It has to stay the same while the server runs: a setting that
    /// takes a restart. An age under the minimum age is a mistake in the
    /// settings: nobody that young uses the server.
    pub fn decide_by_age(&self, what: DecidedByAge, years: u32) -> anyhow::Result<AgeLine> {
        let min_age = self.cfg.min_age;
        anyhow::ensure!(
            years >= min_age,
            "the age set for {what:?} ({years}) is below the minimum age of this server (TOKULY_MIN_AGE, {min_age})"
        );
        let named = *self.age_lines.0.write().entry(what).or_insert(years);
        anyhow::ensure!(named == years, "{what:?} is decided by the age of {named} already, not of {years}");
        Ok(AgeLine { years })
    }

    /// Every age this server decides something by. Only a moderator moves
    /// somebody across one of them; every other change of
    /// a birthdate is the person's own to make.
    pub fn age_lines(&self) -> BTreeSet<u32> {
        let named = self.age_lines.0.read();
        [self.cfg.min_age, ADULT_AGE].into_iter().chain(named.values().copied()).collect()
    }

    /// The age other domains decide `what` by, if one of them does.
    pub(crate) fn age_for(&self, what: DecidedByAge) -> Option<u32> {
        self.age_lines.0.read().get(&what).copied()
    }

    /// The age this server is for (`TOKULY_MIN_AGE`), as it is told to people.
    pub fn min_age(&self) -> u32 {
        self.cfg.min_age
    }

    /// Under the minimum age today in the account's time zone; no birthdate is
    /// not. Other domains ask it for what acts for an account without a
    /// session of its own (API tokens, bots, webhooks, the applications it
    /// owns).
    pub fn too_young(&self, birthdate: Option<NaiveDate>, time_zone: &str) -> bool {
        too_young_on(birthdate, day_of(Utc::now(), zone_of(time_zone)), self.cfg.min_age)
    }

    /// When a [`Self::too_young`] account is let in (`Me.too_young_until`):
    /// the start of that birthday in its time zone.
    pub fn too_young_until(&self, birthdate: Option<NaiveDate>, time_zone: &str) -> Option<Time> {
        let born = birthdate.filter(|_| self.too_young(birthdate, time_zone))?;
        Some(start_of_day(old_enough_on(born, self.cfg.min_age), zone_of(time_zone)))
    }
}

/// Born on this day or before: of age ([`ADULT_AGE`]) on `today`.
pub fn adult_if_born_by(today: NaiveDate) -> NaiveDate {
    today.checked_sub_months(Months::new(12 * ADULT_AGE)).unwrap_or(NaiveDate::MIN)
}

/// Whether the limits for minors apply to `user_id` today. An unknown
/// account counts as a minor.
pub async fn is_minor(core: &Core, user_id: Uuid) -> AppResult<bool> {
    let adult: bool = sqlx::query_scalar("SELECT is_adult($1)").bind(user_id).fetch_one(&core.db).await?;
    Ok(!adult)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(y: i32, m: u32, d: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(y, m, d).unwrap()
    }

    #[test]
    fn eighteen_on_the_birthday() {
        let born = day(2008, 11, 27);
        assert!(minor_on(Some(born), day(2026, 11, 26)));
        assert!(!minor_on(Some(born), day(2026, 11, 27)));
    }

    #[test]
    fn each_line_is_crossed_both_ways_and_nothing_else_is() {
        let today = day(2026, 6, 1);
        let lines = BTreeSet::from([13, 16, 18]);
        let crosses = |a, b| crosses_a_line(a, b, &[today], &lines);
        for line in [13, 16, 18] {
            let turns = today.checked_sub_months(Months::new(12 * line)).unwrap();
            assert!(crosses(turns, turns.succ_opt().unwrap()), "{line}");
            assert!(crosses(turns.succ_opt().unwrap(), turns), "{line}, the other way");
            assert!(!crosses(turns, turns.pred_opt().unwrap()), "{line}, both past it");
        }
        let ages: Vec<NaiveDate> = (8..30).map(|age| today - Months::new(12 * age)).collect();
        for a in &ages {
            for b in &ages {
                let differs = minor_on(Some(*a), today) != minor_on(Some(*b), today)
                    || [13, 16]
                        .iter()
                        .any(|age| too_young_on(Some(*a), today, *age) != too_young_on(Some(*b), today, *age));
                assert_eq!(crosses(*a, *b), differs, "{a} {b}");
            }
        }
        // Thirteen already where the account is, not yet by the date in UTC.
        let (born, older) = (day(2013, 6, 2), day(2013, 5, 1));
        assert!(crosses_a_line(born, older, &[today, day(2026, 6, 2)], &lines));
    }

    #[test]
    fn no_birthdate_counts_as_a_minor() {
        assert!(minor_on(None, day(2026, 11, 27)));
    }

    #[test]
    fn of_age_by_the_same_rule() {
        let today = day(2026, 11, 27);
        assert_eq!(adult_if_born_by(today), day(2008, 11, 27));
        for born in [day(2008, 11, 27), day(2008, 11, 28), day(1990, 1, 1)] {
            assert_eq!(born <= adult_if_born_by(today), !minor_on(Some(born), today), "{born}");
        }
        // Born on the 29th of February: of age on the 1st of March.
        assert!(minor_on(Some(day(2008, 2, 29)), day(2026, 2, 28)));
        assert!(day(2008, 2, 29) > adult_if_born_by(day(2026, 2, 28)));
    }

    #[test]
    fn too_young_until_the_birthday_of_the_minimum_age() {
        let born = day(2013, 11, 28);
        assert!(too_young_on(Some(born), day(2026, 11, 27), 13));
        assert!(!too_young_on(Some(born), day(2026, 11, 28), 13));
        assert!(!too_young_on(None, day(2026, 11, 27), 13), "no birthdate counts as a minor, not as too young");
    }

    #[test]
    fn old_enough_on_the_first_day_that_is_not_too_young() {
        for born in [day(2013, 11, 28), day(2012, 2, 29), day(2013, 12, 31)] {
            let on = old_enough_on(born, 13);
            assert!(too_young_on(Some(born), on.pred_opt().unwrap(), 13), "{born}");
            assert!(!too_young_on(Some(born), on, 13), "{born}");
        }
        assert_eq!(old_enough_on(day(2012, 2, 29), 13), day(2025, 3, 1));
    }

    fn at(rfc3339: &str) -> Time {
        chrono::DateTime::parse_from_rfc3339(rfc3339).unwrap().with_timezone(&Utc)
    }

    #[test]
    fn the_date_is_the_one_of_the_account_s_time_zone() {
        // 09:00 in Tokyo is midnight UTC: before it, Tokyo is a day ahead.
        assert_eq!(day_of(at("2026-11-27T20:00:00Z"), zone_of("Asia/Tokyo")), day(2026, 11, 28));
        assert_eq!(day_of(at("2026-11-28T05:00:00Z"), zone_of("America/Los_Angeles")), day(2026, 11, 27));
        assert_eq!(day_of(at("2026-11-27T20:00:00Z"), zone_of("not a zone")), day(2026, 11, 27));
    }

    /// `too_young_until` (what a session's lookup goes by) turns at the very
    /// instant `too_young` (what everything else goes by) does.
    #[test]
    fn the_instant_an_account_is_let_in_is_the_one_its_date_turns() {
        for zone in ["Asia/Tokyo", "UTC", "America/Los_Angeles", "Pacific/Kiritimati", "America/Santiago", "nowhere"] {
            let zone = zone_of(zone);
            for born in [day(2013, 11, 28), day(2012, 2, 29), day(2013, 9, 6), day(2013, 12, 31)] {
                let until = start_of_day(old_enough_on(born, 13), zone);
                let too_young = |at: Time| too_young_on(Some(born), day_of(at, zone), 13);
                assert!(too_young(until - chrono::Duration::milliseconds(1)), "{born} {zone}");
                assert!(!too_young(until), "{born} {zone}");
            }
        }
    }
}
