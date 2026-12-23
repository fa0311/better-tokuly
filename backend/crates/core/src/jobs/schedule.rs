//! When the kinds that run by the clock do ([`super::Jobs::every`]).
use std::time::Duration;

use graphile_worker::{CronJobKeyMode, Crontab, CrontabFill, CrontabTimer};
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
    /// Whenever the minute of the hour is a multiple of this.
    EveryMinutes(u32),
}

impl Schedule {
    pub(super) fn period(self) -> Duration {
        Duration::from_secs(match self {
            Self::HourlyAt(_) => 3600,
            Self::DailyAt(..) => 24 * 3600,
            Self::EveryMinutes(minutes) => u64::from(minutes) * 60,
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
            Self::EveryMinutes(minutes) => CrontabTimer::every_n_minutes(minutes),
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
