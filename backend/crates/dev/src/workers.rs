//! Background work of the developer platform (worker processes only).
use std::time::Duration;

use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick},
    prelude::*,
};

use crate::{
    Dev, cleanup,
    delivery::Deliver,
    events::DeliverJob,
    fanout,
    mini_app_consents::{ClearMiniApp, ClearMiniAppJob},
};

/// Removes what is past its keep-by date, every hour.
struct Housekeeping;

impl Kind for Housekeeping {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("dev.housekeeping");
}

impl Dev {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let dev = self.clone();
        // Longer than the slowest attempt: a connect and a full timeout.
        let time_limit = dev.cfg.webhook_timeout() * 2 + Duration::from_secs(30);
        self.core.jobs.serve(Deliver, ServeOptions { concurrency: 16, time_limit }, move |job: DeliverJob| {
            let dev = dev.clone();
            async move { dev.deliver(job.delivery_id).await.map(drop) }
        });
        // Run again: it finds what is left.
        let dev = self.clone();
        self.core.jobs.serve(ClearMiniApp, ServeOptions::default(), move |job: ClearMiniAppJob| {
            let dev = dev.clone();
            async move { dev.clear_mini_app(&job).await.map(drop) }
        });
        let dev = self.clone();
        self.core.jobs.every(Housekeeping, Schedule::HourlyAt(37), move || {
            let dev = dev.clone();
            async move { dev.housekeep().await }
        });
    }

    /// Each part is tried whatever becomes of the others; one that failed has
    /// the whole tried again.
    async fn housekeep(&self) -> AppResult<()> {
        let deliveries = self.purge_old_deliveries().await;
        let tokens = self.purge_dead_oauth_tokens().await;
        let webhooks = self.purge_ended_webhooks().await;
        let destinations = self.purge_unused_destinations().await;
        let bots = self.purge_bot_records().await;
        let payments = self.purge_unpaid_payments().await;
        deliveries?;
        tokens?;
        webhooks?;
        destinations?;
        bots?;
        payments?;
        Ok(())
    }

    /// Starts the event consumers (webhook fan-out; account bans, deletions,
    /// takedowns and bot hand-overs).
    pub fn spawn_workers(&self) {
        let core = &self.core;

        let dev = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            let topics = fanout::source_topics();
            events::consume(bus, "dev-webhooks", &topics, ConsumeOptions::default(), cancel, move |event| {
                let dev = dev.clone();
                async move { dev.fan_out(&event).await.map(|_| ()) }
            })
            .await;
        });

        let dev = self.clone();
        let (bus, cancel) = (core.bus.clone(), core.shutdown.clone());
        tokio::spawn(async move {
            events::consume(
                bus,
                "dev-accounts",
                cleanup::ACCOUNT_TOPICS,
                ConsumeOptions::default(),
                cancel,
                move |event| {
                    let dev = dev.clone();
                    async move { dev.on_account_event(&event).await }
                },
            )
            .await;
        });
    }
}
