//! Background work of the chat domain (worker processes only).
//!
//! | What | How often |
//! |---|---|
//! | event consumer `chat` (other domains' events, see [`crate::cleanup`]) | — |
//! | typing and co-presence fan-out (gateway signals, queue groups) | — |
//! | `chat.link_preview` job | — |
//! | `chat.bot_reply` job (Tokuly Bot's answers) | — |
//! | co-presence sweep (members who went away silently) | 10 s |
//! | ringing time-out of calls | 5 s |
//! | reconciliation of live calls with LiveKit | 30 s |
//! | POV expiry (unanswered requests, unsaved answers) | 60 s |
//! | link previews whose job was lost | 5 min |
//! | texts kept for reports after an edit or unsend, past their 30 days; devices of ended sessions | 1 h (`chat.housekeeping`) |
//! | direct conversations of two erased accounts left by earlier erasures | at start |
use std::time::Duration;

use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, JobOptions, Kind, Schedule, Tick},
    prelude::*,
};

use crate::{
    Chat,
    assist::bot::{BotReplyJob, JOB_BOT_REPLY},
    events::{
        ASSET_DELETED, ASSET_FAILED, ASSET_PLAYABLE, ASSET_READY, BIRTHDATE_GIVEN, CONTENT_REMOVED, FRIEND_ACCEPTED,
        USER_BLOCKED, USER_CREATED, USER_DELETED, USER_UNBLOCKED,
    },
    send::{JOB_LINK_PREVIEW, LinkPreviewJob},
    server_notices::{JOB_NOTICES, NoticeBatch},
};

const PRESENCE_SWEEP_INTERVAL: Duration = Duration::from_secs(10);
const RINGING_SWEEP_INTERVAL: Duration = Duration::from_secs(5);
const CALL_RECONCILE_INTERVAL: Duration = Duration::from_secs(30);
const POV_SWEEP_INTERVAL: Duration = Duration::from_secs(60);
const LINK_SWEEP_INTERVAL: Duration = Duration::from_secs(300);

/// Deletes removed texts past their retention and the secret chats' devices of ended sessions, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.housekeeping");
}

impl Chat {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let chat = self.clone();
        self.core.jobs.handle(
            JOB_LINK_PREVIEW,
            JobOptions { concurrency: 8, lease: Duration::from_secs(60), max_deliver: 3 },
            move |job: LinkPreviewJob| {
                let chat = chat.clone();
                async move { chat.resolve_link_preview(job.message_id).await }
            },
        );

        let chat = self.clone();
        self.core.jobs.handle(
            JOB_BOT_REPLY,
            // A retry does nothing once the message is claimed: only
            // a failure before that is tried again.
            JobOptions { concurrency: 8, lease: Duration::from_secs(120), max_deliver: 3 },
            move |job: BotReplyJob| {
                let chat = chat.clone();
                async move { chat.answer_as_bot(job.message_id).await }
            },
        );

        let chat = self.clone();
        self.core.jobs.handle(
            JOB_NOTICES,
            JobOptions { concurrency: 4, lease: Duration::from_secs(120), max_deliver: 5 },
            move |batch: NoticeBatch| {
                let chat = chat.clone();
                async move { chat.post_notice_batch(batch).await }
            },
        );

        let chat = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(33), move || {
            let chat = chat.clone();
            async move {
                let texts = chat.purge_removed_texts().await;
                // Devices of ended sessions are out of every listing already; this
                // only deletes the rows (and their KeyPackages and welcomes).
                chat.sweep_secret_devices().await?;
                texts.map(drop)
            }
        });
    }

    /// Starts the chat workers. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let chat = self.clone();
        tokio::spawn(async move {
            let handler = chat.clone();
            events::consume(
                chat.core.bus.clone(),
                "chat",
                &[
                    USER_CREATED,
                    BIRTHDATE_GIVEN,
                    USER_DELETED,
                    USER_BLOCKED,
                    USER_UNBLOCKED,
                    FRIEND_ACCEPTED,
                    ASSET_PLAYABLE,
                    ASSET_READY,
                    ASSET_FAILED,
                    ASSET_DELETED,
                    CONTENT_REMOVED,
                ],
                // Removing a member of many groups takes a moment.
                ConsumeOptions::default(),
                chat.core.shutdown.clone(),
                move |event| {
                    let chat = handler.clone();
                    async move { chat.handle_event(&event).await }
                },
            )
            .await;
        });

        let chat = self.clone();
        tokio::spawn(async move { chat.run_typing_fanout().await });
        let chat = self.clone();
        tokio::spawn(async move { chat.run_presence_fanout().await });

        let chat = self.clone();
        tokio::spawn(async move {
            if let Err(e) = chat.sweep_erased_directs().await {
                tracing::error!(error = %e, "sweeping the direct conversations of erased accounts failed");
            }
        });

        self.spawn_periodic("co-presence sweep", PRESENCE_SWEEP_INTERVAL, |chat| async move {
            chat.sweep_presence().await.map(|_| ())
        });
        self.spawn_periodic("call ringing time-out", RINGING_SWEEP_INTERVAL, |chat| async move {
            chat.expire_ringing_calls().await.map(|_| ())
        });
        self.spawn_periodic("call reconciliation", CALL_RECONCILE_INTERVAL, |chat| async move {
            chat.reconcile_calls().await.map(|_| ())
        });
        self.spawn_periodic(
            "POV expiry",
            POV_SWEEP_INTERVAL,
            |chat| async move { chat.expire_povs().await.map(|_| ()) },
        );
        self.spawn_periodic("link preview sweep", LINK_SWEEP_INTERVAL, |chat| async move {
            chat.sweep_link_previews().await.map(|_| ())
        });
    }

    /// Runs `job` every `every` until shutdown, logging failures.
    fn spawn_periodic<F, Fut>(&self, name: &'static str, every: Duration, job: F)
    where
        F: Fn(Chat) -> Fut + Send + 'static,
        Fut: Future<Output = AppResult<()>> + Send + 'static,
    {
        let chat = self.clone();
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(every);
            tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                tokio::select! {
                    _ = chat.core.shutdown.cancelled() => break,
                    _ = tick.tick() => {
                        if let Err(e) = job(chat.clone()).await {
                            tracing::error!(job = name, error = %e, "periodic chat job failed");
                        }
                    }
                }
            }
        });
    }
}
