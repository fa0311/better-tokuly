//! Background work of the school domain: the consumer of other domains'
//! events and the sweep, a job by the clock.
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, Tick},
    prelude::*,
};

use crate::{
    School,
    events::{CONTENT_REMOVED, FRIEND_REMOVED, USER_BANNED, USER_BLOCKED, USER_DELETED},
};

/// One pass of [`School::sweep`], every `sweep_interval_seconds`.
struct Sweep;

impl Kind for Sweep {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("school.sweep");
}

/// What one pass of the sweep did.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct SweepReport {
    /// Study rooms whose timer moved on to its next phase.
    pub phases_announced: usize,
    /// Sessions ended because their client fell silent or a limit was reached.
    pub sessions_ended: usize,
    /// Rooms closed after standing empty.
    pub rooms_closed: usize,
    pub class_reminders: usize,
    pub assignment_reminders: usize,
}

impl School {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let school = self.clone();
        // Again after success: what was due has been marked in the transaction that did it.
        self.core.jobs.every(Sweep, Schedule::about(self.cfg.sweep_interval_seconds, 0), move || {
            let school = school.clone();
            async move { school.sweep(school.now()).await.map(drop) }
        });
    }

    /// Starts the school workers (worker processes only): the consumer of
    /// `identity.user.deleted`, `identity.user.banned`,
    /// `social.friend.removed`, `social.user.blocked` and
    /// `admin.content.removed`.
    pub fn spawn_workers(&self) {
        let school = self.clone();
        tokio::spawn(async move {
            let handler = school.clone();
            events::consume(
                school.core.bus.clone(),
                "school",
                &[USER_DELETED, USER_BANNED, FRIEND_REMOVED, USER_BLOCKED, CONTENT_REMOVED],
                ConsumeOptions::default(),
                school.core.shutdown.clone(),
                move |event| {
                    let school = handler.clone();
                    async move { school.handle_event(&event).await }
                },
            )
            .await;
        });
    }

    /// One pass over everything that happens by the clock rather than by a
    /// request: study room phases that ended, sessions nobody is behind
    /// anymore, rooms standing empty, and reminders that are due. Each step
    /// is safe to run in several processes at once. A step that fails keeps no
    /// other from running; the pass then fails with the first error.
    pub async fn sweep(&self, at: Time) -> AppResult<SweepReport> {
        let phases_announced = self.announce_room_phases(at).await;
        let sessions_ended = self.end_overdue_sessions(at).await;
        let rooms_closed = self.close_empty_rooms(at).await;
        let class_reminders = self.send_class_reminders(at).await;
        let assignment_reminders = self.send_assignment_reminders(at).await;
        Ok(SweepReport {
            phases_announced: phases_announced?,
            sessions_ended: sessions_ended?,
            rooms_closed: rooms_closed?,
            class_reminders: class_reminders?,
            assignment_reminders: assignment_reminders?,
        })
    }
}
