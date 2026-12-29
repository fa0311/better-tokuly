//! Background work of the spaces domain (worker processes only).
//!
//! | What | How often |
//! |---|---|
//! | event consumer `spaces` (see [`crate::cleanup`]) | — |
//! | job `spaces.reconcile`: reconciliation with LiveKit, then hand-over / end of rooms whose host is away or that are empty | `TOKULY_SPACES_RECONCILE_INTERVAL_SECONDS` (20 s) |
//! | job `spaces.housekeeping`: host nudges, rooms nobody started, LiveKit rooms left open, old history | 60 s |
//!
//! Every job is safe to run twice, and twice at once: each change is made
//! under the lock of the room it concerns.
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, Tick, Turns},
    takedown::RESTORED_TOPIC,
};

use crate::{
    Spaces,
    events::{
        CONTENT_REMOVED, CONVERSATION_CREATED, FRIEND_REMOVED, GROUP_ENDED, INVITATION_ENDED, MEMBER_LEFT,
        ROOM_STARTED, USER_BANNED, USER_BLOCKED, USER_DELETED,
    },
};

/// Compares who is inside with LiveKit and deals with rooms without a host, every `reconcile_interval_seconds`.
struct Reconcile;

impl Kind for Reconcile {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("spaces.reconcile");
}

/// The slow housekeeping ([`Spaces::sweep`]), every minute.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("spaces.housekeeping");
}

impl Spaces {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let spaces = self.clone();
        // Again after success: LiveKit and the rows agree.
        self.core.jobs.every(Reconcile, Schedule::about(self.cfg.reconcile_interval_seconds, 0), move || {
            let spaces = spaces.clone();
            async move {
                let mut turns = Turns::new("bringing rooms in line");
                turns.took("who is inside", spaces.reconcile().await);
                turns.took("rooms without a host", spaces.settle_rooms().await);
                turns.end()
            }
        });

        let spaces = self.clone();
        // Again after success: a nudge is marked, what was old is gone.
        self.core.jobs.every(Housekeeping, Schedule::EveryMinutes(1, 0), move || {
            let spaces = spaces.clone();
            async move { spaces.sweep().await }
        });
    }

    /// Starts the workers. Call once, in worker processes.
    pub fn spawn_workers(&self) {
        let spaces = self.clone();
        tokio::spawn(async move {
            let handler = spaces.clone();
            events::consume(
                spaces.core.bus.clone(),
                "spaces",
                &[
                    USER_DELETED,
                    USER_BANNED,
                    USER_BLOCKED,
                    FRIEND_REMOVED,
                    CONTENT_REMOVED,
                    RESTORED_TOPIC,
                    ROOM_STARTED,
                    CONVERSATION_CREATED,
                    MEMBER_LEFT,
                    INVITATION_ENDED,
                    GROUP_ENDED,
                ],
                // Telling a thousand friends that a room started takes a moment.
                ConsumeOptions::default(),
                spaces.core.shutdown.clone(),
                move |event| {
                    let spaces = handler.clone();
                    async move { spaces.handle_event(&event).await }
                },
            )
            .await;
        });
    }
}
