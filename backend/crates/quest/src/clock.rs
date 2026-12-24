//! Calendar arithmetic in a player's own time zone.
//!
//! Everything in the quest domain turns over at the player's local midnight:
//! the daily XP caps and missions, the week (Monday to Sunday), the season
//! (calendar month) and each friend's part of a streak day. Where a day begins
//! is [`tokuly_core::calendar`]'s; the arithmetic on dates is here, and
//! [`crate::Quest::zone_of`] supplies the zone.
use chrono::{DateTime, Datelike as _, Duration, NaiveDate, NaiveTime, TimeZone as _, Utc};
use chrono_tz::Tz;

/// The zone of accounts that never set one, and of unparsable values.
pub const DEFAULT_ZONE: Tz = chrono_tz::Asia::Tokyo;

/// Parses a stored zone name, falling back to [`DEFAULT_ZONE`].
pub fn parse_zone(name: &str) -> Tz {
    name.parse().unwrap_or(DEFAULT_ZONE)
}

pub fn next_day(date: NaiveDate) -> NaiveDate {
    date.succ_opt().unwrap_or(date)
}

pub fn previous_day(date: NaiveDate) -> NaiveDate {
    date.pred_opt().unwrap_or(date)
}

/// The Monday of the week `date` falls in.
pub fn week_start(date: NaiveDate) -> NaiveDate {
    date - Duration::days(date.weekday().num_days_from_monday() as i64)
}

/// The Sunday of the week `date` falls in.
pub fn week_end(date: NaiveDate) -> NaiveDate {
    week_start(date) + Duration::days(6)
}

/// The first day of the month `date` falls in.
pub fn month_start(date: NaiveDate) -> NaiveDate {
    date.with_day(1).unwrap_or(date)
}

/// The first day of the month after the one `date` falls in.
pub fn next_month_start(date: NaiveDate) -> NaiveDate {
    let (year, month) = if date.month() == 12 { (date.year() + 1, 1) } else { (date.year(), date.month() + 1) };
    NaiveDate::from_ymd_opt(year, month, 1).unwrap_or(date)
}

/// The last day of the month `date` falls in.
pub fn month_end(date: NaiveDate) -> NaiveDate {
    previous_day(next_month_start(date))
}

/// `YYYY-MM` of the month `date` falls in: the ID of a season.
pub fn month_id(date: NaiveDate) -> String {
    format!("{:04}-{:02}", date.year(), date.month())
}

/// `YYYY-MM-DD`, the way dates travel in the API and in Valkey keys.
pub fn date_text(date: NaiveDate) -> String {
    date.format("%Y-%m-%d").to_string()
}

pub fn parse_date(text: &str) -> Option<NaiveDate> {
    NaiveDate::parse_from_str(text, "%Y-%m-%d").ok()
}

/// A calendar month is over everywhere on Earth 12 hours after it ended in
/// UTC (the last zone, UTC−12, leaves it then). Season results are final
/// from this instant on.
pub fn month_over_everywhere(month: NaiveDate) -> DateTime<Utc> {
    Utc.from_utc_datetime(&next_month_start(month).and_time(NaiveTime::MIN)) + Duration::hours(12)
}

#[cfg(test)]
mod tests {
    use tokuly_core::calendar::day_of;

    use super::*;

    fn date(y: i32, m: u32, d: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(y, m, d).unwrap()
    }

    #[test]
    fn weeks_run_monday_to_sunday() {
        // 2026-11-22 is a Sunday.
        assert_eq!(week_start(date(2026, 11, 22)), date(2026, 11, 16));
        assert_eq!(week_end(date(2026, 11, 22)), date(2026, 11, 22));
        assert_eq!(week_start(date(2026, 11, 23)), date(2026, 11, 23));
        assert_eq!(week_end(date(2026, 11, 16)), date(2026, 11, 22));
    }

    #[test]
    fn months_know_their_borders() {
        assert_eq!(month_start(date(2026, 11, 22)), date(2026, 11, 1));
        assert_eq!(month_end(date(2026, 11, 22)), date(2026, 11, 30));
        assert_eq!(next_month_start(date(2026, 12, 31)), date(2027, 1, 1));
        assert_eq!(month_end(date(2028, 2, 10)), date(2028, 2, 29));
        assert_eq!(month_id(date(2026, 3, 9)), "2026-03");
    }

    #[test]
    fn a_month_is_over_everywhere_twelve_hours_after_utc() {
        let over = month_over_everywhere(date(2026, 11, 1));
        assert_eq!(over, Utc.with_ymd_and_hms(2026, 12, 1, 12, 0, 0).unwrap());
        // The westernmost zone is still in November one second earlier.
        let baker = chrono_tz::Etc::GMTPlus12;
        assert_eq!(day_of(over - Duration::seconds(1), baker), date(2026, 11, 30));
        assert_eq!(day_of(over, baker), date(2026, 12, 1));
    }

    #[test]
    fn dates_round_trip_through_text_and_bad_zones_fall_back() {
        assert_eq!(parse_date(&date_text(date(2026, 1, 5))), Some(date(2026, 1, 5)));
        assert_eq!(parse_date("yesterday"), None);
        assert_eq!(parse_zone("Mars/Olympus"), DEFAULT_ZONE);
        assert_eq!(parse_zone("Europe/Paris"), chrono_tz::Europe::Paris);
    }
}
