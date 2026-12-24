//! Taking notifications off the screen when what they tell of is gone (a
//! message that disappears): a push says when it ends, and at that time the
//! devices that showed it are told to take it down.
//!
//! Which push stands where is known here ([`Notify::note_shown`]): one of the
//! same conversation takes the place of the one before, and with it its end. A
//! channel that cannot tell a device ([`PushChannel::take_down`]) leaves it to
//! the app, which looks when it is opened.
//!
//! [`PushChannel::take_down`]: crate::push::PushChannel::take_down
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, Schedule, Tick},
    prelude::*,
};

use crate::{
    Notify,
    delivery::{PushJob, SERVE},
    devices,
    push::{PushOutcome, TakeDown, collapse_id},
};

/// Finds what ended.
struct Ended;

impl Kind for Ended {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("notify.ended");
}

/// Tells the devices of one person.
pub struct TakeDownPush;

impl Kind for TakeDownPush {
    type Payload = TakeDownJob;
    const KIND: JobKind = JobKind::worker("notify.take_down");
    /// About a day: it is still on the screen.
    const RETRIES: Retries =
        Retries { tries: 32, first: Duration::from_secs(10), longest: Duration::from_secs(60 * 60) };
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TakeDownJob {
    pub user_id: Uuid,
    pub shown_as: String,
    pub sent_at: Time,
}

/// Rows handled per transaction.
const BATCH: i64 = 500;

impl Notify {
    pub(crate) fn register_ended_jobs(&self) {
        let notify = self.clone();
        self.core.jobs.serve(TakeDownPush, SERVE, move |job: TakeDownJob| {
            let notify = notify.clone();
            async move { notify.take_down(&job).await }
        });
        let notify = self.clone();
        self.core.jobs.every(Ended, Schedule::EverySeconds(10), move || {
            let notify = notify.clone();
            async move { notify.queue_ended().await.map(|_| ()) }
        });
    }

    /// Writes down that `job` is what its place on the screen shows from now on.
    pub(crate) async fn note_shown(&self, job: &PushJob) -> AppResult<()> {
        let shown_as = job.shown_as();
        match job.shown_until {
            Some(end) => {
                sqlx::query(
                    "INSERT INTO notify_shown (user_id, shown_as, ends_at) VALUES ($1, $2, $3)
                     ON CONFLICT (user_id, shown_as) DO UPDATE SET ends_at = EXCLUDED.ends_at",
                )
                .bind(job.user_id)
                .bind(shown_as)
                .bind(end)
                .execute(&self.core.db)
                .await?;
            }
            // Only one that shares a place can stand where another did.
            None if job.collapse_key.is_some() => {
                sqlx::query("DELETE FROM notify_shown WHERE user_id = $1 AND shown_as = $2")
                    .bind(job.user_id)
                    .bind(shown_as)
                    .execute(&self.core.db)
                    .await?;
            }
            None => {}
        }
        Ok(())
    }

    /// Queues the taking down of everything that ended. Returns how much that was.
    pub async fn queue_ended(&self) -> AppResult<usize> {
        let mut queued = 0;
        loop {
            let mut tx = self.core.db.begin().await?;
            let ended: Vec<(Uuid, String)> = sqlx::query_as(
                "DELETE FROM notify_shown WHERE (user_id, shown_as) IN (
                     SELECT user_id, shown_as FROM notify_shown WHERE ends_at <= now()
                     ORDER BY ends_at LIMIT $1 FOR UPDATE SKIP LOCKED
                 ) RETURNING user_id, shown_as",
            )
            .bind(BATCH)
            .fetch_all(&mut *tx)
            .await?;
            let sent_at = now();
            for (user_id, shown_as) in &ended {
                let job = TakeDownJob { user_id: *user_id, shown_as: shown_as.clone(), sent_at };
                jobs::enqueue(&mut tx, TakeDownPush, &job, EnqueueOptions::default()).await?;
            }
            tx.commit().await?;
            queued += ended.len();
            if (ended.len() as i64) < BATCH {
                return Ok(queued);
            }
        }
    }

    /// Tells every device of the job's user that can be told. Run again it
    /// tells them again, which changes nothing there.
    pub async fn take_down(&self, job: &TakeDownJob) -> AppResult<()> {
        let what = TakeDown { shown_as: job.shown_as.clone(), sent_at: job.sent_at };
        let mut unreached = 0;
        for device in devices::for_delivery(&self.core, job.user_id).await? {
            if device.session_ended {
                continue;
            }
            let Some(channel) = self.channels.get(&device.channel) else { continue };
            match channel.take_down(&device.target(), &what).await {
                None | Some(PushOutcome::Delivered) => {}
                Some(PushOutcome::Gone(_)) => devices::delete(&self.core, device.id).await?,
                Some(PushOutcome::Rejected(reason)) => {
                    tracing::warn!(device = %device.id, %reason, "taking a notification down was rejected");
                }
                Some(PushOutcome::Retry(reason)) => {
                    tracing::warn!(device = %device.id, %reason, "taking a notification down failed; will retry");
                    unreached += 1;
                }
            }
        }
        ensure!(unreached == 0, unavailable, "PUSH_RETRY", "{unreached} device(s) could not be reached");
        Ok(())
    }
}

impl PushJob {
    /// [`PushMessage::shown_as`](crate::push::PushMessage::shown_as) of the messages this job sends.
    pub(crate) fn shown_as(&self) -> String {
        self.collapse_key.as_deref().map_or_else(|| collapse_id(&self.id.to_string()), collapse_id)
    }
}
