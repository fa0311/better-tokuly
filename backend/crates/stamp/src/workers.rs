//! Background work of the stamp domain: reacting to other domains' events
//! and the jobs by the clock.
use tokuly_core::{
    events::{self, ConsumeOptions, Event},
    jobs::{JobKind, Kind, Schedule, Tick},
    prelude::*,
};
use tokuly_identity::maintenance::UserRef;

use crate::{
    Stamp,
    events::{ASSET_DELETED, AssetDeleted, CONTENT_REMOVED, USER_DELETED},
    stats,
};

/// Recomputes the popularity ranking and the send counters, every `ranking_interval_seconds`.
struct Rankings;

impl Kind for Rankings {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("stamp.rankings");
}

/// Forgets usage past `usage_retention_days`, every hour.
struct Prune;

impl Kind for Prune {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("stamp.prune");
}

/// Settles the purchases nobody finished, every five minutes.
struct SettlePurchases;

impl Kind for SettlePurchases {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("stamp.settle_purchases");
}

impl Stamp {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let stamp = self.clone();
        // Again after success: the same scores.
        self.core.jobs.every(Rankings, Schedule::about(self.cfg.ranking_interval_seconds.max(10), 27), move || {
            let stamp = stamp.clone();
            async move { stats::refresh_rankings(&stamp.core).await.map(drop) }
        });

        let stamp = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(Prune, Schedule::HourlyAt(27), move || {
            let stamp = stamp.clone();
            async move {
                match stats::prune(&stamp.core, stamp.cfg.usage_retention_days).await? {
                    0 => {}
                    rows => tracing::info!(rows, "pruned the stamp usage log"),
                }
                Ok(())
            }
        });

        let stamp = self.clone();
        // Again after success: a purchase that is settled is not unfinished.
        self.core.jobs.every(SettlePurchases, Schedule::EveryMinutes(5, 0), move || {
            let stamp = stamp.clone();
            async move { stamp.settle_unfinished_purchases().await.map(drop) }
        });
    }

    /// Starts the stamp workers (worker processes only):
    /// - the consumer of `identity.user.deleted`, `media.asset.deleted` and
    ///   `admin.content.removed`;
    /// - once at startup, the seeding of the official packs.
    pub fn spawn_workers(&self) {
        let stamp = self.clone();
        tokio::spawn(async move {
            let handler = stamp.clone();
            events::consume(
                stamp.core.bus.clone(),
                "stamp",
                &[USER_DELETED, ASSET_DELETED, CONTENT_REMOVED],
                ConsumeOptions::default(),
                stamp.core.shutdown.clone(),
                move |event| {
                    let stamp = handler.clone();
                    async move { stamp.handle_event(event).await }
                },
            )
            .await;
        });

        if self.cfg.seed_official {
            let stamp = self.clone();
            tokio::spawn(async move {
                if let Err(e) = stamp.seed_official_packs().await {
                    tracing::error!(error = %e, "seeding the official stamp packs failed");
                }
            });
        }
    }

    /// Dispatches a consumed event (see [`cleanup`](crate::cleanup) for the
    /// reactions). Public so tests can deliver events without a running relay.
    pub async fn handle_event(&self, event: Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_DELETED => self.on_user_deleted(event.data::<UserRef>()?.user_id).await,
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetDeleted>()?.asset_id).await,
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            _ => Ok(()),
        }
    }
}
