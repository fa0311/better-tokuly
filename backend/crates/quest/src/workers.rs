//! Background work of the quest domain.
//!
//! | Worker | Schedule | What it does |
//! |---|---|---|
//! | event consumer `quest` | on events | `Quest::handle_event` for every topic of the rule table and the housekeeping topics |
//! | analytics consumer `quest` | on analytics events | `Quest::handle_analytics` for the analytics names of the rule table |
//! | job `quest.flush` | every second | `Quest::flush_due`: Valkey counters whose delay is over → PostgreSQL |
//! | job `quest.streaks` | every minute | `Quest::sweep_streaks`: ends overdue streaks, sends "expires soon" reminders |
//! | job `quest.payouts` | every minute | `Quest::pay_stragglers`, `Quest::reward_stragglers`, `Quest::settle_pending_restores`: coins a stopped process left unpaid, restores it left unfinished |
//! | job `quest.seasons` | every 10 minutes | `Quest::finalize_due_seasons` |
//! | job `quest.rarity` | every `TOKULY_QUEST_RARITY_INTERVAL_SECONDS` | `Quest::recompute_rarity` |
//! | job `quest.prune` | every 6 hours | old missions, old per-day metric rows |
use std::time::{Duration, Instant};

use async_nats::jetstream::AckKind;
use futures::StreamExt as _;
use tokuly_core::{
    analytics::AnalyticsEvent,
    bus::{STREAM_ANALYTICS, StartAt},
    events::{self, ConsumeOptions},
    jobs::{JobKind, Kind, Schedule, Tick, Turns},
    prelude::*,
};

use crate::{
    Quest, ingest,
    rules::{self, Feed},
};

/// Durable name of both consumers (one per stream).
const DURABLE: &str = "quest";
/// Analytics events fetched per round, and handled at the same time.
const ANALYTICS_BATCH: usize = 200;
const ANALYTICS_CONCURRENCY: usize = 16;
/// Days of per-day metric rows kept: the longest period anything reads (a
/// season) plus the time its results stay open.
const METRIC_DAYS_KEPT: i64 = 70;

/// Writes the counters whose delay is over to PostgreSQL ([`Quest::flush_due`]), every second.
struct Flush;

impl Kind for Flush {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.flush");
}

/// Ends overdue streaks and reminds of those that end soon, every minute.
struct Streaks;

impl Kind for Streaks {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.streaks");
}

/// Pays and restores what a stopped process left undone, every minute.
struct Payouts;

impl Kind for Payouts {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.payouts");
}

/// Takes the final snapshot of the months that are over, every ten minutes.
struct Seasons;

impl Kind for Seasons {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.seasons");
}

/// Recomputes how rare each badge is, every `rarity_interval_seconds`.
struct Rarity;

impl Kind for Rarity {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.rarity");
}

/// Deletes what nothing reads any more, every six hours.
struct Prune;

impl Kind for Prune {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("quest.prune");
}

impl Quest {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let quest = self.clone();
        // Again after success: the counters are absolute, only the difference is applied.
        self.core.jobs.every(Flush, Schedule::EverySeconds(1), move || {
            let quest = quest.clone();
            async move {
                // Keep going while there is a backlog.
                while quest.flush_due().await? > 0 && !quest.core.shutdown.is_cancelled() {}
                Ok(())
            }
        });

        let quest = self.clone();
        // Right after a start the grace is waited out, so events that queued up
        // while the workers were down are handled before any streak ends.
        let started = Instant::now();
        let grace = Duration::from_secs(self.cfg.streak_grace_minutes.max(0) as u64 * 60);
        // Again after success: a streak ends once, a reminder is marked.
        self.core.jobs.every(Streaks, Schedule::EveryMinutes(1, 0), move || {
            let quest = quest.clone();
            async move {
                if started.elapsed() < grace {
                    return Ok(());
                }
                quest.sweep_streaks().await.map(drop)
            }
        });

        let quest = self.clone();
        // Again after success: a payment has its key, and is made once.
        self.core.jobs.every(Payouts, Schedule::EveryMinutes(1, 0), move || {
            let quest = quest.clone();
            async move {
                let mut turns = Turns::new("quest payouts");
                turns.took("claims", quest.pay_stragglers().await);
                turns.took("streak restores", quest.settle_pending_restores().await);
                turns.took("level-ups", quest.reward_stragglers().await);
                turns.end()
            }
        });

        let quest = self.clone();
        // Again after success: the season is final.
        self.core.jobs.every(Seasons, Schedule::EveryMinutes(10, 6), move || {
            let quest = quest.clone();
            async move { quest.finalize_due_seasons().await.map(drop) }
        });

        let quest = self.clone();
        // Again after success: the same numbers.
        self.core.jobs.every(Rarity, Schedule::about(self.cfg.rarity_interval_seconds, 29), move || {
            let quest = quest.clone();
            async move { quest.recompute_rarity().await }
        });

        let quest = self.clone();
        // Again after success: the rows are gone.
        self.core.jobs.every(Prune, Schedule::EveryHours(6, 51), move || {
            let quest = quest.clone();
            async move { quest.prune().await }
        });
    }

    /// Starts the quest workers (worker processes only).
    pub fn spawn_workers(&self) {
        let quest = self.clone();
        tokio::spawn(async move {
            let handler = quest.clone();
            let topics = ingest::event_topics();
            events::consume(
                quest.core.bus.clone(),
                DURABLE,
                &topics,
                ConsumeOptions::default(),
                quest.core.shutdown.clone(),
                move |event| {
                    let quest = handler.clone();
                    async move { quest.handle_event(event).await }
                },
            )
            .await;
        });

        let quest = self.clone();
        tokio::spawn(async move { quest.run_analytics_consumer().await });
    }

    /// Consumes the analytics events the rule table names, until shutdown.
    /// The stream keeps them for the analytics sink anyway; this is a
    /// second, independent reader with its own position.
    async fn run_analytics_consumer(&self) {
        let filters: Vec<String> =
            rules::topics(Feed::Analytics).into_iter().map(|name| format!("an.{name}")).collect();
        let shutdown = self.core.shutdown.clone();
        while !shutdown.is_cancelled() {
            let consumer = match self
                .core
                .bus
                .durable_consumer(STREAM_ANALYTICS, DURABLE, filters.clone(), Duration::from_secs(30), 8, StartAt::All)
                .await
            {
                Ok(consumer) => consumer,
                Err(e) => {
                    tracing::error!(error = %e, "quest: analytics consumer setup failed; retrying");
                    tokio::time::sleep(Duration::from_secs(2)).await;
                    continue;
                }
            };
            tracing::info!(?filters, "quest: analytics consumer started");
            while !shutdown.is_cancelled() {
                let fetched = tokio::select! {
                    _ = shutdown.cancelled() => return,
                    fetched = consumer.fetch().max_messages(ANALYTICS_BATCH).expires(Duration::from_secs(1)).messages() => fetched,
                };
                let batch = match fetched {
                    Ok(batch) => batch,
                    Err(e) => {
                        tracing::warn!(error = %e, "quest: analytics fetch failed; reconnecting");
                        break;
                    }
                };
                batch
                    .for_each_concurrent(ANALYTICS_CONCURRENCY, |message| async move {
                        let Ok(message) = message else { return };
                        let outcome = match serde_json::from_slice::<AnalyticsEvent>(&message.payload) {
                            Ok(tracked) => self.handle_analytics(tracked).await,
                            // Not an analytics event: nothing to retry.
                            Err(_) => Ok(()),
                        };
                        let acked = match outcome {
                            Ok(()) => message.ack().await,
                            Err(e) => {
                                tracing::warn!(error = %e, "quest: analytics event failed; will retry");
                                message.ack_with(AckKind::Nak(Some(Duration::from_secs(5)))).await
                            }
                        };
                        if let Err(e) = acked {
                            tracing::warn!(error = %e, "quest: analytics ack failed");
                        }
                    })
                    .await;
            }
            tokio::time::sleep(Duration::from_millis(500)).await;
        }
    }

    /// Handles whatever analytics events are waiting right now and returns
    /// how many there were. The consumer loop does the same continuously;
    /// this is for tests and one-off catch-ups.
    pub async fn drain_analytics(&self) -> AppResult<usize> {
        let filters: Vec<String> =
            rules::topics(Feed::Analytics).into_iter().map(|name| format!("an.{name}")).collect();
        let consumer = self
            .core
            .bus
            .durable_consumer(STREAM_ANALYTICS, DURABLE, filters, Duration::from_secs(30), 8, StartAt::All)
            .await?;
        let mut handled = 0;
        loop {
            let mut batch = consumer
                .fetch()
                .max_messages(ANALYTICS_BATCH)
                .expires(Duration::from_millis(500))
                .messages()
                .await
                .map_err(|e| AppError::unavailable("BUS_UNAVAILABLE", format!("analytics fetch failed: {e}")))?;
            let mut in_batch = 0;
            while let Some(message) = batch.next().await {
                let Ok(message) = message else { break };
                if let Ok(tracked) = serde_json::from_slice::<AnalyticsEvent>(&message.payload) {
                    self.handle_analytics(tracked).await?;
                }
                let _ = message.ack().await;
                in_batch += 1;
            }
            handled += in_batch;
            if in_batch < ANALYTICS_BATCH {
                return Ok(handled);
            }
        }
    }

    /// Grants level-up coins a stopped process left ungranted. Returns how
    /// many players were behind. One whose coins cannot be granted keeps no
    /// other from theirs; the first failure is returned at the end.
    pub async fn reward_stragglers(&self) -> AppResult<usize> {
        let behind: Vec<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM quest_profiles
             WHERE rewarded_level < level AND updated_at < now() - interval '1 minute' ORDER BY user_id",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut turns = Turns::new("granting level-up coins");
        for user_id in &behind {
            turns.took(user_id, self.reward_straggler(*user_id).await);
        }
        turns.end().map(|()| behind.len())
    }

    async fn reward_straggler(&self, user_id: Uuid) -> AppResult<()> {
        let profile = self.profile(user_id).await?;
        self.reward_levels(user_id, profile.rewarded_level, profile.level).await.map(drop)
    }

    /// Deletes what nothing reads any more.
    pub async fn prune(&self) -> AppResult<()> {
        let missions = self.prune_missions().await?;
        let before = chrono::Utc::now().date_naive() - chrono::Duration::days(METRIC_DAYS_KEPT);
        let days = sqlx::query("DELETE FROM quest_metric_days WHERE day < $1")
            .bind(before)
            .execute(&self.core.db)
            .await?
            .rows_affected();
        let once = sqlx::query("DELETE FROM quest_once WHERE expires_on < $1")
            .bind(chrono::Utc::now().date_naive() - chrono::Duration::days(1))
            .execute(&self.core.db)
            .await?
            .rows_affected();
        if missions > 0 || days > 0 || once > 0 {
            tracing::info!(missions, metric_days = days, once, "quest: pruned old rows");
        }
        Ok(())
    }
}
