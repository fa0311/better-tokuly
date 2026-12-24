//! Calendar days in a time zone: which day an instant is, and when a day begins.
//!
//! A streak, the daily bonus, a recap, a birthday and a day of someone's history are cut where the day turns
//! in a time zone. Every domain asks here, so that one person's day has the same bounds everywhere.
//!
//! What the clocks do to a day is decided once ([`instant_of`]):
//!
//! - **A time the clocks skip** is the first instant after the jump. A day without a midnight begins when the
//!   clocks land (01:00 in Santiago when summer time starts there), and a day a zone left out altogether
//!   (30 December 2011 in Samoa) begins and ends at the start of the next one: nothing falls into it.
//! - **A time that happens twice** is the first of the two. A day with two midnights (Havana, when summer time
//!   ends) begins at the first.
//!
//! The rules of the zones come from the database `jiff` carries in the binary, never from the machine's, so
//! every server cuts days alike; `chrono-tz` only names the zones (its rules are older, so
//! `at.with_timezone(&zone)` can be an hour off). The caller has decided what a stored name that is no zone
//! means: a [`Tz`] is always one. SQL may ask for the date of an instant (`at AT TIME ZONE zone`), but not for
//! the start of a day: PostgreSQL takes the second of two midnights. Bind the instants from here instead.
use std::sync::OnceLock;

use chrono::{Datelike as _, Duration, NaiveDate, NaiveDateTime, NaiveTime, Timelike as _};
use chrono_tz::Tz;
use jiff::{
    Timestamp, civil,
    tz::{AmbiguousOffset, TimeZone, TimeZoneDatabase},
};

use crate::time::Time;

/// The calendar day it is at `at` in `zone`.
pub fn day_of(at: Time, zone: Tz) -> NaiveDate {
    clocks_at(at, zone).date()
}

/// What the clocks in `zone` show at `at`: the day and the time of it, for who needs both.
pub fn clocks_at(at: Time, zone: Tz) -> NaiveDateTime {
    match Timestamp::from_second(at.timestamp()) {
        Ok(instant) => at.naive_utc() + Duration::seconds(rules_of(zone).to_offset(instant).seconds().into()),
        Err(_) => at.naive_utc(),
    }
}

/// The first instant of `day` in `zone`.
pub fn start_of_day(day: NaiveDate, zone: Tz) -> Time {
    instant_of(day.and_time(NaiveTime::MIN), zone)
}

/// The instant `day` is over in `zone`: the start of the next day.
pub fn end_of_day(day: NaiveDate, zone: Tz) -> Time {
    start_of_day(day.succ_opt().unwrap_or(day), zone)
}

/// The instant the clocks in `zone` show `hour` o'clock (at most 23) on `day`.
pub fn at_hour(day: NaiveDate, hour: u32, zone: Tz) -> Time {
    instant_of(day.and_time(NaiveTime::MIN) + Duration::hours(i64::from(hour.min(23))), zone)
}

/// The instant the clocks in `zone` show `wall_clock`: the first instant after the jump when they skip it, the
/// first of the two when they show it twice. Outside the years −9999 to 9999, where no zone has rules, it is
/// read as UTC.
pub fn instant_of(wall_clock: NaiveDateTime, zone: Tz) -> Time {
    resolve(wall_clock, zone).unwrap_or_else(|| wall_clock.and_utc())
}

fn resolve(wall_clock: NaiveDateTime, zone: Tz) -> Option<Time> {
    let wall_clock = civil_of(wall_clock)?;
    let zone = rules_of(zone);
    let instant = match zone.to_ambiguous_timestamp(wall_clock).offset() {
        AmbiguousOffset::Unambiguous { offset } | AmbiguousOffset::Fold { before: offset, .. } => {
            offset.to_timestamp(wall_clock).ok()?
        }
        // Read with the offset the clocks jump to, a skipped time lies before the jump: the next change is it.
        AmbiguousOffset::Gap { after, .. } => zone.following(after.to_timestamp(wall_clock).ok()?).next()?.timestamp(),
    };
    Time::from_timestamp(instant.as_second(), instant.subsec_nanosecond().unsigned_abs())
}

fn civil_of(wall_clock: NaiveDateTime) -> Option<civil::DateTime> {
    let small = |value: u32| i8::try_from(value).ok();
    civil::DateTime::new(
        i16::try_from(wall_clock.year()).ok()?,
        small(wall_clock.month())?,
        small(wall_clock.day())?,
        small(wall_clock.hour())?,
        small(wall_clock.minute())?,
        small(wall_clock.second())?,
        i32::try_from(wall_clock.nanosecond()).ok()?,
    )
    .ok()
}

/// The rules of `zone` in the bundled database, which has every zone a [`Tz`] can be (tested below).
fn rules_of(zone: Tz) -> TimeZone {
    static ZONES: OnceLock<TimeZoneDatabase> = OnceLock::new();
    ZONES.get_or_init(TimeZoneDatabase::bundled).get(zone.name()).expect("the bundled database has every zone")
}

#[cfg(test)]
mod tests {
    use chrono::TimeZone as _;
    use chrono_tz::{Africa, America, Asia, Europe, Pacific, TZ_VARIANTS};

    use super::*;

    fn date(text: &str) -> NaiveDate {
        text.parse().unwrap()
    }

    fn at(rfc3339: &str) -> Time {
        rfc3339.parse().unwrap()
    }

    /// `day` runs from `start` until `end` in `zone`, by every function here.
    #[track_caller]
    fn runs(zone: Tz, day: &str, start: &str, end: &str) {
        let (day, start, end) = (date(day), at(start), at(end));
        assert_eq!((start_of_day(day, zone), end_of_day(day, zone)), (start, end), "{zone} {day}");
        let moment = Duration::nanoseconds(1);
        assert_eq!(day_of(start, zone), day, "{zone} {day}");
        assert_eq!(day_of(start - moment, zone), day.pred_opt().unwrap(), "{zone} {day}");
        assert_eq!(day_of(end - moment, zone), day, "{zone} {day}");
        assert_eq!(day_of(end, zone), day.succ_opt().unwrap(), "{zone} {day}");
    }

    #[test]
    fn a_day_runs_from_midnight_to_midnight() {
        runs(Asia::Tokyo, "2026-11-28", "2026-11-27T15:00:00Z", "2026-11-28T15:00:00Z");
        runs(Tz::UTC, "2026-11-28", "2026-11-28T00:00:00Z", "2026-11-29T00:00:00Z");
        runs(Asia::Kathmandu, "2026-11-28", "2026-11-27T18:15:00Z", "2026-11-28T18:15:00Z");
        runs(Pacific::Kiritimati, "2027-01-01", "2026-12-31T10:00:00Z", "2027-01-01T10:00:00Z");
    }

    #[test]
    fn a_day_the_clocks_change_in_is_shorter_or_longer() {
        runs(Europe::London, "2026-03-29", "2026-03-29T00:00:00Z", "2026-03-29T23:00:00Z");
        runs(Europe::London, "2026-10-25", "2026-10-24T23:00:00Z", "2026-10-26T00:00:00Z");
        runs(America::New_York, "2026-03-08", "2026-03-08T05:00:00Z", "2026-03-09T04:00:00Z");
        // The southern hemisphere: summer time ends in April and begins in October.
        runs(chrono_tz::Australia::Sydney, "2026-04-05", "2026-04-04T13:00:00Z", "2026-04-05T14:00:00Z");
        runs(chrono_tz::Australia::Sydney, "2026-10-04", "2026-10-03T14:00:00Z", "2026-10-04T13:00:00Z");
        // Half an hour only.
        runs(chrono_tz::Australia::Lord_Howe, "2026-04-05", "2026-04-04T13:00:00Z", "2026-04-05T13:30:00Z");
    }

    #[test]
    fn a_day_without_a_midnight_begins_when_the_clocks_land() {
        // 00:00 → 01:00.
        runs(America::Santiago, "2026-09-06", "2026-09-06T04:00:00Z", "2026-09-07T03:00:00Z");
        runs(America::Sao_Paulo, "2018-11-04", "2018-11-04T03:00:00Z", "2018-11-05T02:00:00Z");
        runs(Africa::Cairo, "2026-04-24", "2026-04-23T22:00:00Z", "2026-04-24T21:00:00Z");
        runs(Asia::Beirut, "2022-03-27", "2022-03-26T22:00:00Z", "2022-03-27T21:00:00Z");
        // 23:30 → 00:30: midnight lies inside the jump, not at its start.
        runs(America::Toronto, "1919-03-31", "1919-03-31T04:30:00Z", "1919-04-01T04:00:00Z");
    }

    #[test]
    fn a_day_with_two_midnights_begins_at_the_first() {
        // 01:00 → 00:00.
        runs(America::Havana, "2025-11-02", "2025-11-02T04:00:00Z", "2025-11-03T05:00:00Z");
        // 24:00 → 23:00: the hour that repeats belongs to the day before.
        runs(America::Santiago, "2026-04-04", "2026-04-04T03:00:00Z", "2026-04-05T04:00:00Z");
    }

    #[test]
    fn a_day_a_zone_left_out_is_empty() {
        // Samoa and Tokelau went from the end of 29 December 2011 to 31 December; Kwajalein left out 21 August 1993.
        for (zone, left_out, turn) in [
            (Pacific::Apia, "2011-12-30", "2011-12-30T10:00:00Z"),
            (Pacific::Fakaofo, "2011-12-30", "2011-12-30T11:00:00Z"),
            (Pacific::Kwajalein, "1993-08-21", "1993-08-21T12:00:00Z"),
        ] {
            let (left_out, turn) = (date(left_out), at(turn));
            assert_eq!((start_of_day(left_out, zone), end_of_day(left_out, zone)), (turn, turn), "{zone}");
            assert_eq!(day_of(turn, zone), left_out.succ_opt().unwrap(), "{zone}");
            let before = left_out.pred_opt().unwrap();
            assert_eq!(day_of(turn - Duration::seconds(1), zone), before, "{zone}");
            assert_eq!(turn - start_of_day(before, zone), Duration::hours(24), "{zone}");
        }
    }

    #[test]
    fn a_wall_clock_time_is_one_instant() {
        let new_york = |text: &str| instant_of(text.parse().unwrap(), America::New_York);
        assert_eq!(new_york("2026-11-28T18:00:00"), at("2026-11-28T23:00:00Z"));
        // 02:00 → 03:00: what is skipped is the moment of the jump, wherever in the hour it lies.
        assert_eq!(new_york("2026-03-08T02:00:00"), at("2026-03-08T07:00:00Z"));
        assert_eq!(new_york("2026-03-08T02:30:00"), at("2026-03-08T07:00:00Z"));
        assert_eq!(new_york("2026-03-08T03:00:00"), at("2026-03-08T07:00:00Z"));
        // 02:00 → 01:00: the first 01:30.
        assert_eq!(new_york("2026-11-01T01:30:00"), at("2026-11-01T05:30:00Z"));

        assert_eq!(at_hour(date("2026-11-24"), 18, Asia::Tokyo), at("2026-11-24T09:00:00Z"));
        assert_eq!(at_hour(date("2026-11-24"), 99, Asia::Tokyo), at("2026-11-24T14:00:00Z"), "the last hour");
        assert_eq!(at_hour(date("2026-03-08"), 2, America::New_York), at("2026-03-08T07:00:00Z"));
    }

    #[test]
    fn the_clocks_show_a_day_and_a_time() {
        let shown = |at_: &str, zone| clocks_at(at(at_), zone).to_string();
        assert_eq!(shown("2026-11-22T16:30:15Z", Asia::Tokyo), "2026-11-23 01:30:15");
        assert_eq!(shown("2026-07-10T02:30:00Z", Europe::Paris), "2026-07-10 04:30:00");
        assert_eq!(shown("2026-11-22T16:30:00.25Z", America::Los_Angeles), "2026-11-22 08:30:00.250");
        // British Columbia stays on summer time from November 2026 on.
        assert_eq!(shown("2026-12-24T07:30:00Z", America::Vancouver), "2026-12-24 00:30:00");
    }

    #[test]
    fn days_no_zone_has_rules_for_are_read_as_utc() {
        for day in [NaiveDate::MIN, NaiveDate::from_ymd_opt(20_000, 1, 1).unwrap()] {
            assert_eq!(start_of_day(day, Asia::Tokyo), day.and_time(NaiveTime::MIN).and_utc());
            assert_eq!(day_of(start_of_day(day, Asia::Tokyo), Asia::Tokyo), day);
        }
        assert_eq!(end_of_day(NaiveDate::MAX, Asia::Tokyo), start_of_day(NaiveDate::MAX, Asia::Tokyo));
    }

    #[test]
    fn the_bundled_database_has_every_zone() {
        for zone in TZ_VARIANTS {
            rules_of(zone);
        }
    }

    /// What the domains had each for itself: the first quarter of an hour of the day that exists.
    fn by_quarters(day: NaiveDate, zone: Tz) -> Time {
        let midnight = day.and_time(NaiveTime::MIN);
        (0..24 * 4)
            .map(|quarter| midnight + Duration::minutes(15 * quarter))
            .find_map(|wall_clock| zone.from_local_datetime(&wall_clock).earliest())
            .map_or_else(|| midnight.and_utc(), |start| start.to_utc())
    }

    /// Whether `start` is the first instant of `day`, by the calendar dates `chrono-tz` gives.
    fn begins(start: Time, day: NaiveDate, zone: Tz) -> bool {
        let date = |at: Time| at.with_timezone(&zone).date_naive();
        date(start) >= day && date(start - Duration::seconds(1)) < day
    }

    /// In every zone, around every change of its clocks and in between: the day begins where its date does, and
    /// where the domains found that instant by themselves, it is the same one.
    #[test]
    fn a_day_begins_where_its_date_does_in_every_zone() {
        let (first, last) = (at("1976-01-02T00:00:00Z"), at("2037-12-30T00:00:00Z"));
        // Outside these years the rules of the two libraries differ in some zones.
        let agreed = at("2000-01-01T00:00:00Z")..at("2026-01-01T00:00:00Z");
        for zone in TZ_VARIANTS {
            let changes = rules_of(zone)
                .following(Timestamp::from_second(first.timestamp()).unwrap())
                .map(|change| Time::from_timestamp(change.timestamp().as_second(), 0).unwrap())
                .take_while(|at| *at < last)
                .collect::<Vec<_>>();
            let between = (0..).map(|step| first + Duration::days(97 * step)).take_while(|at| *at < last);
            for instant in changes.into_iter().chain(between) {
                for days in -1..=1 {
                    let day = day_of(instant, zone) + Duration::days(days);
                    let start = start_of_day(day, zone);
                    assert!(day_of(start, zone) >= day, "{zone} {day}: {start}");
                    assert!(day_of(start - Duration::seconds(1), zone) < day, "{zone} {day}: {start}");
                    if !agreed.contains(&start) {
                        continue;
                    }
                    assert!(begins(start, day, zone), "{zone} {day}: {start}");
                    let old = by_quarters(day, zone);
                    assert!(old == start || !begins(old, day, zone), "{zone} {day}: {old}, now {start}");
                    assert_eq!(clocks_at(start, zone), start.with_timezone(&zone).naive_local(), "{zone} {start}");
                }
            }
        }
    }
}
