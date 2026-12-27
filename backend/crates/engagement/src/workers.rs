//! Background work of the engagement domain: reacting to other domains'
//! events, and forgetting the comment texts kept for reports once they are
//! old enough. Counters are exact by construction and need no timer.
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, Tick},
    prelude::*,
    takedown::RESTORED_TOPIC,
};
use tokuly_identity::maintenance::UserRef;
use tokuly_social::events::{BlockChanged, FriendPrefsChanged, FriendRemoved};

use crate::{
    Engagement,
    events::{
        ASSET_DELETED, AssetDeleted, CONTENT_REMOVED, FRIEND_PREFS_CHANGED, FRIEND_REMOVED, MUTE_CHANGED, MuteChanged,
        REPORT_RESOLVED, SUBJECT_DELETED, SUBJECT_EMPTIED, USER_BLOCKED, USER_DELETED,
    },
};

/// Forgets the removed comment texts past their retention, every hour.
struct PurgeRemovedTexts;

impl Kind for PurgeRemovedTexts {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("engagement.purge_removed_texts");
}

impl Engagement {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let engagement = self.clone();
        self.core.jobs.every(PurgeRemovedTexts, Schedule::HourlyAt(7), move || {
            let engagement = engagement.clone();
            async move { engagement.purge_removed_comment_texts().await.map(drop) }
        });
    }

    /// Starts the engagement workers (worker processes only): the durable
    /// consumer `engagement` of `identity.user.deleted`,
    /// `social.user.blocked`, `social.friend.removed`,
    /// `social.friend.prefs_changed`, `notify.mute.changed`,
    /// `media.asset.deleted`, `admin.content.removed`,
    /// `admin.content.restored`, `subject.deleted`, `subject.emptied` and
    /// `admin.report.resolved`.
    pub fn spawn_workers(&self) {
        let engagement = self.clone();
        tokio::spawn(async move {
            let handler = engagement.clone();
            events::consume(
                engagement.core.bus.clone(),
                "engagement",
                &[
                    USER_DELETED,
                    USER_BLOCKED,
                    FRIEND_REMOVED,
                    FRIEND_PREFS_CHANGED,
                    MUTE_CHANGED,
                    ASSET_DELETED,
                    CONTENT_REMOVED,
                    RESTORED_TOPIC,
                    SUBJECT_DELETED,
                    SUBJECT_EMPTIED,
                    REPORT_RESOLVED,
                ],
                // Erasing an account or purging a busy subject takes a while.
                ConsumeOptions::default(),
                engagement.core.shutdown.clone(),
                move |event| {
                    let engagement = handler.clone();
                    async move { engagement.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Dispatches a consumed event (see [`cleanup`](crate::cleanup) for the
    /// reactions). Public so tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            USER_BLOCKED => {
                let block: BlockChanged = event.data()?;
                self.on_user_blocked(block.user_id, block.blocked_id).await
            }
            FRIEND_REMOVED => {
                let removed: FriendRemoved = event.data()?;
                self.on_friend_removed(removed.user_id, removed.friend_id).await;
                Ok(())
            }
            FRIEND_PREFS_CHANGED => {
                let changed: FriendPrefsChanged = event.data()?;
                self.on_mute_changed(changed.user_id, changed.friend_id, changed.muted, event.committed_at()).await
            }
            MUTE_CHANGED => {
                let changed: MuteChanged = event.data()?;
                self.on_mute_changed(changed.user_id, changed.muted_user_id, changed.muted, event.committed_at()).await
            }
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetDeleted>()?.asset_id).await,
            CONTENT_REMOVED => self.on_content_removed(event.data()?, event.committed_at()).await,
            RESTORED_TOPIC => self.on_content_restored(event.data()?).await,
            SUBJECT_DELETED => self.on_subject_deleted(event.data()?, event.committed_at()).await,
            SUBJECT_EMPTIED => self.on_subject_emptied(event.data()?, event.committed_at()).await,
            REPORT_RESOLVED => self.on_report_resolved(event.data()?).await,
            _ => Ok(()),
        }
    }
}
