//! Background workers of the monetization domain.
//!
//! | Worker | Schedule | What it does |
//! |---|---|---|
//! | event consumer `monetization` | on events | admits view events, closes impressions of taken-down content and erases deleted-account references |
//! | settlement | every `TOKULY_MONETIZATION_SETTLE_INTERVAL_SECONDS` | turns pending impressions into wallet earnings |
use std::time::Duration;

use tokuly_core::events::{self, ConsumeOptions};

use crate::{Monetization, ingest};

impl Monetization {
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

        let monetization = self.clone();
        let interval = Duration::from_secs(self.cfg.settle_interval_seconds);
        tokio::spawn(async move {
            let mut tick = tokio::time::interval(interval);
            tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            loop {
                tokio::select! {
                    _ = monetization.core.shutdown.cancelled() => break,
                    _ = tick.tick() => {
                        if let Err(e) = monetization.settle_pending().await {
                            tracing::error!(error = %e, "monetization: settlement failed");
                        }
                    }
                }
            }
        });
    }
}
