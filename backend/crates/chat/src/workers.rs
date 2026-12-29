//! Background work of the chat domain (worker processes only).
//!
//! | What | How often |
//! |---|---|
//! | event consumer `chat` (other domains' events, see [`crate::cleanup`]) | — |
//! | typing and co-presence fan-out (gateway signals, queue groups) | — |
//! | `chat.bot_reply` job (Tokuly Bot's answers) | — |
//! | `chat.bot_note` job (its answers to notes) | — |
//! | job `chat.bot_answers`: answers of Tokuly Bot whose writer is gone ([`crate::assist::writing`]) | 10 s |
//! | job `chat.ringing`: ends the ringing of a call nobody answered | when its ringing time is up |
//! | job `chat.presence`: co-presence of members who went away silently | 10 s |
//! | job `chat.calls`: calls that ring past their time, reconciliation of live calls with LiveKit | 30 s |
//! | job `chat.disappear`: messages whose time is over ([`crate::disappearing`]) | 10 s |
//! | job `chat.view_once`: photos and videos everyone has opened ([`crate::view_once`]) | 10 s |
//! | job `chat.secret_devices`: secret talks' devices of ended sessions ([`Chat::end_secret_devices`]) | 10 s |
//! | job `chat.povs`: POV expiry (unanswered requests, unsaved answers) | 1 min |
//! | job `chat.housekeeping`: texts kept for reports after an edit or unsend, past their 30 days; what secret talks kept for devices that are gone; where stamps that are gone were sent | 1 h |
//! | job `chat.link_preview`: hands the looks at links that the release before queued on to media ([`crate::links`]) | — |
//! | direct conversations of two erased accounts left by earlier erasures | at start |
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
};

use crate::{
    Chat,
    assist::{
        bot::{BotReply, BotReplyJob},
        notes::{BotNote, BotNoteJob},
    },
    calls::{Ringing, RingingJob},
    events::{
        ASSET_DELETED, ASSET_FAILED, ASSET_PLAYABLE, ASSET_READY, CONTENT_REMOVED, FRIEND_ACCEPTED, NOTE_ASKED,
        NOTE_DELETED, USER_BLOCKED, USER_DELETED, USER_UNBLOCKED,
    },
    server_notices::{NoticeBatch, Notices},
};

/// Announces members whose co-presence ran out without a goodbye, every ten seconds.
struct Presence;

impl Kind for Presence {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.presence");
}

/// Ends ringing that no `chat.ringing` ended ([`Chat::expire_ringing_calls`]) and
/// compares live calls with LiveKit ([`Chat::reconcile_calls`]), every 30 seconds.
struct Calls;

impl Kind for Calls {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.calls");
}

/// Expires POV requests and the answers nobody saved, every minute.
struct Povs;

impl Kind for Povs {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.povs");
}

/// Takes the devices of ended sessions out of the secret talks and tells the others, every ten seconds:
/// a device may be waiting for that to open its talk.
struct SecretDevices;

impl Kind for SecretDevices {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.secret_devices");
}

/// Deletes removed texts past their retention and what secret talks kept for devices that are gone, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.housekeeping");
}

/// Takes away the messages whose time is over (see [`crate::disappearing`]).
struct Disappear;

impl Kind for Disappear {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.disappear");
}

/// Takes away the photos and videos nobody is left to open (see [`crate::view_once`]).
struct ViewOnce;

impl Kind for ViewOnce {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.view_once");
}

/// Ends the answers of Tokuly Bot whose writer is gone (see [`crate::assist::writing`]).
struct BotAnswers;

impl Kind for BotAnswers {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("chat.bot_answers");
}

impl Chat {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let chat = self.clone();
        // Again after success, or twice at once: the message is claimed before
        // the AI service is asked. Only a failure before that is tried again.
        let options = ServeOptions { concurrency: 8, ..Default::default() };
        self.core.jobs.serve(BotReply, options, move |job: BotReplyJob| {
            let chat = chat.clone();
            async move { chat.answer_as_bot(job.message_id).await }
        });

        let chat = self.clone();
        // Again after success, or twice at once: as above, for a note with the words it had.
        let options = ServeOptions { concurrency: 8, ..Default::default() };
        self.core.jobs.serve(BotNote, options, move |job: BotNoteJob| {
            let chat = chat.clone();
            async move { chat.answer_note(job).await }
        });

        let chat = self.clone();
        // Again after success: an answer that ended is not being written.
        self.core.jobs.every(BotAnswers, Schedule::EverySeconds(10), move || {
            let chat = chat.clone();
            async move { chat.end_abandoned_answers().await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: a conversation has a notice of the same key once.
        self.core.jobs.serve(Notices, ServeOptions::default(), move |batch: NoticeBatch| {
            let chat = chat.clone();
            async move { chat.post_notice_batch(batch).await }
        });

        let chat = self.clone();
        // Again after success: what is settled or erased is not due any more.
        self.core.jobs.every(Disappear, Schedule::EverySeconds(10), move || {
            let chat = chat.clone();
            async move { chat.disappear().await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: what is over or erased is marked so.
        self.core.jobs.every(ViewOnce, Schedule::EverySeconds(10), move || {
            let chat = chat.clone();
            async move { chat.sweep_view_once().await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: the rows are gone. A run that dies before it told of them leaves the
        // others to find out when they next open the talk or write in it.
        self.core.jobs.every(SecretDevices, Schedule::EverySeconds(10), move || {
            let chat = chat.clone();
            async move { chat.end_secret_devices().await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(33), move || {
            let chat = chat.clone();
            async move {
                let texts = chat.purge_removed_texts().await;
                let devices = chat.sweep_secret_devices().await;
                chat.forget_gone_stamps().await?;
                devices?;
                texts.map(drop)
            }
        });

        let chat = self.clone();
        // Again after success: nobody is being rung any more.
        self.core.jobs.serve(Ringing, ServeOptions::default(), move |job: RingingJob| {
            let chat = chat.clone();
            async move { chat.end_ringing(job.call_id).await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: who was announced is out of the list. They are
        // taken off it first, so those of a run that dies half-way are not
        // announced; whoever opens the conversation reads that they are gone.
        self.core.jobs.every(Presence, Schedule::EverySeconds(10), move || {
            let chat = chat.clone();
            async move { chat.sweep_presence().await.map(drop) }
        });

        let chat = self.clone();
        // Again after success: nothing rings past its time, LiveKit and the rows agree.
        self.core.jobs.every(Calls, Schedule::EverySeconds(30), move || {
            let chat = chat.clone();
            async move {
                // Neither waits for the other to work.
                let rang = chat.expire_ringing_calls().await;
                let reconciled = chat.reconcile_calls().await;
                rang.and(reconciled).map(drop)
            }
        });

        let chat = self.clone();
        // Again after success: what has expired is marked in the transaction
        // that removes it. The pushes follow the commit: a run that dies in
        // between leaves the screens of those who have it open as they were.
        self.core.jobs.every(Povs, Schedule::EveryMinutes(1, 0), move || {
            let chat = chat.clone();
            async move { chat.expire_povs().await.map(drop) }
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
                    USER_DELETED,
                    USER_BLOCKED,
                    USER_UNBLOCKED,
                    FRIEND_ACCEPTED,
                    ASSET_PLAYABLE,
                    ASSET_READY,
                    ASSET_FAILED,
                    ASSET_DELETED,
                    CONTENT_REMOVED,
                    NOTE_ASKED,
                    NOTE_DELETED,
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
    }
}
