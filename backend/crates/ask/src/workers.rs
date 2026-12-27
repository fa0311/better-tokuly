//! Background work: the event consumer and the timers.
//!
//! One durable consumer, `ask`, handles both this domain's own delivery
//! events (see `delivery.rs`) and what other domains announce (see
//! `cleanup.rs` and `friends.rs`).
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, Tick},
    prelude::*,
    takedown::{EXPUNGED_TOPIC, RESTORED_TOPIC},
};
use tokuly_identity::maintenance::UserRef;

use crate::{
    Ask,
    events::{
        ANSWER_PUBLISHED, ASSET_DELETED, AssetDeleted, CONSUMED, CONTENT_REMOVED, FLAME_STORED, FRIEND_REMOVED,
        PROMPT_OPENED, QUESTION_STORED, RESPONSE_STORED, Stored, USER_BANNED, USER_BLOCKED, USER_DELETED,
        USER_UNBANNED,
    },
};

/// Durable name of this domain's event consumer.
const CONSUMER: &str = "ask";

/// Removes what expired, every ten minutes.
struct Purge;

impl Kind for Purge {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("ask.purge");
}

/// Pays the rewards of poll rounds that could not be paid when the round ended, every minute.
struct Rewards;

impl Kind for Rewards {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("ask.rewards");
}

impl Ask {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let ask = self.clone();
        self.core.jobs.every(Purge, Schedule::EveryMinutes(10, 5), move || {
            let ask = ask.clone();
            async move {
                match ask.purge().await? {
                    0 => {}
                    rows => tracing::info!(rows, "purged expired ask data"),
                }
                Ok(())
            }
        });

        let ask = self.clone();
        // Again after success: a reward has its key, and is paid once.
        self.core.jobs.every(Rewards, Schedule::EveryMinutes(1, 0), move || {
            let ask = ask.clone();
            async move {
                match ask.settle_unpaid_rounds().await? {
                    0 => {}
                    rounds => tracing::info!(rounds, "settled rewards of poll rounds that were still owed"),
                }
                Ok(())
            }
        });
    }

    /// Starts the event consumer. Also
    /// copies the built-in poll questions into the database.
    pub fn spawn_workers(&self) {
        let ask = self.clone();
        tokio::spawn(async move {
            if let Err(e) = ask.ensure_bank().await {
                tracing::error!(error = %e, "loading the built-in poll questions failed; the first poll will try again");
            }
        });

        let ask = self.clone();
        tokio::spawn(async move {
            let handler = ask.clone();
            events::consume(
                ask.core.bus.clone(),
                CONSUMER,
                CONSUMED,
                ConsumeOptions::default(),
                ask.core.shutdown.clone(),
                move |event| {
                    let ask = handler.clone();
                    async move { ask.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Handles one consumed event. Events are delivered at least once, so
    /// everything behind this is safe to repeat.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            QUESTION_STORED => self.deliver_question(event.data::<Stored>()?.id).await,
            RESPONSE_STORED => self.deliver_response(event.data::<Stored>()?.id).await,
            FLAME_STORED => self.deliver_flame(event.data::<Stored>()?.id).await,
            ANSWER_PUBLISHED => self.tell_asker(event.data()?).await,
            PROMPT_OPENED => self.tell_friends(event.data()?).await,
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BANNED => self.on_ban_changed(event.data::<UserRef>()?.user_id, true).await,
            USER_UNBANNED => self.on_ban_changed(event.data::<UserRef>()?.user_id, false).await,
            USER_BLOCKED => self.on_user_blocked(event.data()?).await,
            FRIEND_REMOVED => self.on_friend_removed(event.data()?).await,
            CONTENT_REMOVED => self.on_content_removed(event.data()?, event.committed_at()).await,
            RESTORED_TOPIC => self.on_content_restored(event.data()?).await,
            EXPUNGED_TOPIC => self.on_content_gone(event.data()?).await,
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetDeleted>()?.asset_id).await,
            _ => Ok(()),
        }
    }
}
