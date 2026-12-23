//! Background workers of the monetization domain.
//!
//! | Worker | Schedule | What it does |
//! |---|---|---|
//! | event consumer `monetization` | on events | admits view events, closes impressions of taken-down content and erases deleted-account references |
//! | job `monetization.settle` | every `TOKULY_MONETIZATION_SETTLE_INTERVAL_SECONDS` | turns pending impressions into wallet earnings |
use tokuly_core::{
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, Tick},
};

use crate::{Monetization, ingest};

/// Turns pending impressions into earnings, every `settle_interval_seconds`.
struct Settle;

impl Kind for Settle {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("monetization.settle");
}

impl Monetization {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let monetization = self.clone();
        // Again after success: what was settled is not pending.
        self.core.jobs.every(Settle, Schedule::about(self.cfg.settle_interval_seconds, 19), move || {
            let monetization = monetization.clone();
            async move { monetization.settle_pending().await.map(drop) }
        });
    }

    /// Starts the workers (worker processes only).
    pub fn spawn_workers(&self) {
        let monetization = self.clone();
        tokio::spawn(async move {
            let handler = monetization.clone();
            events::consume(
                monetization.core.bus.clone(),
                "monetization",
                ingest::TOPICS,
                ConsumeOptions::default(),
                monetization.core.shutdown.clone(),
                move |event| {
                    let monetization = handler.clone();
                    async move { monetization.handle_event(event).await }
                },
            )
            .await;
        });
    }
}
