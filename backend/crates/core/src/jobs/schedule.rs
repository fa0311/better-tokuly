//! When the kinds that run by the clock do ([`super::Jobs::every`]).
use std::time::Duration;

use chrono::{DateTime, Timelike as _, Utc};
use graphile_worker::{CronJobKeyMode, Crontab, CrontabField, CrontabFill, CrontabTimer, CrontabValue};
use serde::{Deserialize, Serialize};

/// The payload of a kind that runs by the clock: there is nothing to say.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Tick {}

/// Times of the clock, in UTC. Kinds of the same period are given different
/// minutes, so they do not all start together.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Schedule {
    /// Every hour, at this minute.
    HourlyAt(u32),
    /// Every day, at this hour and minute.
    DailyAt(u32, u32),
    /// Whenever the hour is a multiple of the first, at the minute that is the second.
    EveryHours(u32, u32),
    /// Every so many minutes (the first), at the minute of them that is the
    /// second: `EveryMinutes(5, 2)` is at 2, 7, 12 past the hour.
    EveryMinutes(u32, u32),
    /// Whenever the second of the minute is a multiple of this, for what has to
    /// be looked at (another server, who fell silent) and says by itself
    /// nothing about when. A job for each time would be thousands of rows an
    /// hour: there is one a minute, whose run does the work at each time of
    /// that minute ([`next_time`]).
    EverySeconds(u32),
}

/// The part of `whole` that is the largest of those not larger than `wanted`
/// that divide it: what "every so many" means on a clock.
fn part_of(whole: u64, wanted: u64) -> u32 {
    let part = (1..=wanted.clamp(1, whole)).rev().find(|part| whole.is_multiple_of(*part)).unwrap_or(1);
    u32::try_from(part).unwrap_or(1)
}

impl Schedule {
    /// The schedule for an interval that somebody set: as often as that, or a
    /// little more often where the clock cannot be divided by it (every 45
    /// seconds is every 30), at least once a day. `minute` is the minute of the
    /// hour that one of a minute or slower runs at, among others when it runs
    /// several times an hour.
    pub fn about(seconds: u64, minute: u32) -> Self {
        match seconds {
            0..60 => Self::EverySeconds(part_of(60, seconds)),
            60..3600 => {
                let minutes = part_of(60, seconds / 60);
                Self::EveryMinutes(minutes, minute % minutes)
            }
            3600..7200 => Self::HourlyAt(minute),
            7200..86400 => Self::EveryHours(part_of(24, seconds / 3600), minute),
            // At night in Japan.
            _ => Self::DailyAt(18, minute),
        }
    }

    /// For one that is faster than the clock's minute: how often its run does
    /// the work.
    pub(super) fn within_the_minute(self) -> Option<u32> {
        match self {
            Self::EverySeconds(seconds) => Some(seconds),
            _ => None,
        }
    }

    pub(super) fn period(self) -> Duration {
        Duration::from_secs(match self {
            Self::HourlyAt(_) => 3600,
            Self::DailyAt(..) => 24 * 3600,
            Self::EveryHours(hours, _) => u64::from(hours) * 3600,
            Self::EveryMinutes(minutes, _) => u64::from(minutes) * 60,
            Self::EverySeconds(_) => 60,
        })
    }

    /// The entry of the kind `name`, tried `tries` times.
    ///
    /// The key and the queue are the kind's name: a run that is late or
    /// retried is replaced by the next one instead of piling up, and one that
    /// is still going holds the next one back, in every process.
    pub(super) fn entry(self, name: &'static str, tries: i16) -> Crontab {
        let timer = match self {
            Self::HourlyAt(minute) => CrontabTimer::hourly_at(minute),
            Self::DailyAt(hour, minute) => CrontabTimer::daily_at(hour, minute),
            Self::EveryHours(hours, minute) => CrontabTimer::hourly_at(minute).and_then(|timer| {
                Ok(CrontabTimer { hours: vec![CrontabValue::step(CrontabField::Hour, hours)?], ..timer })
            }),
            Self::EveryMinutes(minutes, minute) => {
                assert!(minute < minutes, "the schedule of {name} names a minute that is not one of its {minutes}");
                (minute..60)
                    .step_by(minutes as usize)
                    .map(|minute| CrontabValue::number(CrontabField::Minute, minute))
                    .collect::<Result<_, _>>()
                    .map(|minutes| CrontabTimer { minutes, ..CrontabTimer::every_minute() })
            }
            Self::EverySeconds(seconds) => {
                assert!((1..60).contains(&seconds), "the schedule of {name} is not a part of a minute");
                Ok(CrontabTimer::every_minute())
            }
        }
        .unwrap_or_else(|e| panic!("the schedule of {name} is not a time of the clock: {e}"));
        let mut entry = Crontab::new(timer, name);
        // Without a payload the job carries `null`, which is no `Tick`.
        entry.payload = Some(serde_json::json!({}));
        entry.options.max = u16::try_from(tries).ok();
        entry.options.fill = u32::try_from(self.period().as_secs()).ok().map(CrontabFill::seconds);
        entry.options.queue = Some(name.to_owned());
        entry.options.job_key = Some(name.to_owned());
        entry.options.job_key_mode = Some(CronJobKeyMode::Replace);
        entry
    }
}

/// How long the run of a minute that began at `began` waits, at `now`, until it
/// does its work again; `None` when the rest is for the run of the next minute.
pub(super) fn next_time(every: u32, began: DateTime<Utc>, now: DateTime<Utc>) -> Option<Duration> {
    let minute = began.with_second(0)?.with_nanosecond(0)?;
    let into = (now - minute).to_std().ok()?;
    let times = into.as_secs() / u64::from(every) + 1;
    let next = Duration::from_secs(times * u64::from(every));
    (next < Duration::from_secs(60)).then(|| next - into)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_interval_becomes_a_part_of_the_clock() {
        let about = |seconds| Schedule::about(seconds, 7);
        assert_eq!([0, 1, 7, 45, 59].map(about), [1, 1, 6, 30, 30].map(Schedule::EverySeconds));
        assert_eq!(
            [60, 119, 300, 2700, 3599].map(about),
            [(1, 0), (1, 0), (5, 2), (30, 7), (30, 7)].map(|(minutes, minute)| Schedule::EveryMinutes(minutes, minute))
        );
        assert_eq!(about(3600), Schedule::HourlyAt(7));
        assert_eq!([7200, 5 * 3600, 23 * 3600].map(about), [2, 4, 12].map(|hours| Schedule::EveryHours(hours, 7)));
        assert_eq!(about(30 * 86400), Schedule::DailyAt(18, 7));
        for seconds in [0, 7, 60, 2700, 3600, 5 * 3600, 86400] {
            about(seconds).entry("jobtest.any", 1);
        }
    }

    #[test]
    fn kinds_of_the_same_period_get_different_minutes() {
        let minutes = |schedule: Schedule| schedule.entry("jobtest.any", 1).timer.minutes;
        let numbers = |minutes: &[u32]| minutes.iter().copied().map(CrontabValue::Number).collect::<Vec<_>>();
        assert_eq!(minutes(Schedule::EveryMinutes(20, 3)), numbers(&[3, 23, 43]));
        assert_eq!(minutes(Schedule::EveryMinutes(1, 0)).len(), 60);
        assert_eq!(minutes(Schedule::about(1800, 49)), numbers(&[19, 49]));
    }

    #[test]
    fn a_minute_has_its_times_and_ends() {
        let at = |millis: i64| DateTime::from_timestamp_millis(1_800_000_000_000 + millis).unwrap();
        let wait = |every, began, now| next_time(every, at(began), at(now)).map(|wait| wait.as_millis());
        assert_eq!(wait(20, 30, 40), Some(19_960));
        assert_eq!(wait(20, 30, 20_000), Some(20_000), "not the time that is now");
        assert_eq!(wait(20, 30, 45_000), None, "the next time is the next minute's");
        assert_eq!(wait(20, 25_000, 25_500), Some(14_500), "one that took over goes on with the times of the clock");
        assert_eq!(wait(20, 30, 61_000), None, "the work took longer than the minute");
        assert_eq!(wait(20, 5_000, 4_000), Some(16_000), "the clock was set back");
        assert_eq!(wait(20, 5_000, -4_000), None);
    }
}
