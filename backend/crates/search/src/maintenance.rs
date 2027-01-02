//! Background work of the search domain: the indexer, the event consumer,
//! jobs, the trending timer, the retention sweep, account deletion and data
//! export.
use std::time::Duration;

use async_trait::async_trait;
use serde::{Deserialize, Serialize};
use tokuly_core::{
    events::{self, ConsumeOptions},
    export::DataExporter,
    jobs::{JobKind, Kind, Schedule, ServeOptions, Tick, Turns},
    prelude::*,
};

use crate::{
    Search,
    consumer::{CONSUMER_NAME, TOPICS},
    reindex::{Reindex, ReindexJob},
    users::{ReindexUsers, ReindexUsersJob},
};

/// Job that applies the stored synonym groups to every index.
pub struct ApplySynonyms;

impl Kind for ApplySynonyms {
    type Payload = ApplySynonymsJob;
    const KIND: JobKind = JobKind::worker("search.synonyms.apply");

    fn key(_: &ApplySynonymsJob) -> Option<String> {
        Some(Self::KIND.name().to_owned())
    }
}

/// Rows deleted per statement, so a backlog never holds one long lock.
const SWEEP_BATCH: i64 = 5000;
/// Tombstones are kept a day longer than the event stream keeps events
/// (7 days): after that no older upsert can arrive any more.
const TOMBSTONE_DAYS: i32 = 8;
/// A popular query that stopped qualifying is offered as a completion for
/// this long.
const POPULAR_QUERY_DAYS: i32 = 30;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct ApplySynonymsJob {}

/// What one retention sweep removed.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct SweepReport {
    pub tombstones: u64,
    pub popular_queries: u64,
}

/// Removes tombstones and popular queries past their keep-by date, every hour.
struct Retention;

impl Kind for Retention {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("search.retention");
}

/// Ranks what people search for, every `trending_refresh_seconds`.
struct Trending;

impl Kind for Trending {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("search.trending");
}

impl Search {
    /// Declares how this domain's jobs are done; their kinds say which processes do them.
    pub(crate) fn register_jobs(&self) {
        let search = self.clone();
        self.core.jobs.serve(
            ReindexUsers,
            // Again after success: every account's document is stored anew, as it is then.
            ServeOptions { concurrency: 1, time_limit: Duration::from_secs(6 * 3600) },
            move |_: ReindexUsersJob| {
                let search = search.clone();
                async move {
                    let report = search.reindex_users().await?;
                    tracing::info!(?report, "users reindexed");
                    Ok(())
                }
            },
        );

        // Again after success: it goes on behind the last page, and nothing is left of a kind that is done.
        let search = self.clone();
        self.core.jobs.serve(Reindex, ServeOptions::default(), move |job: ReindexJob| {
            let search = search.clone();
            async move { search.reindex_page(&job.kind).await.map(|_| ()) }
        });

        let search = self.clone();
        self.core.jobs.serve(
            ApplySynonyms,
            // Again after success: nothing differs, nothing is changed.
            ServeOptions { concurrency: 1, time_limit: Duration::from_secs(1800) },
            move |_: ApplySynonymsJob| {
                let search = search.clone();
                // Index setup compares the stored synonyms with what
                // each index has and changes only what differs.
                async move { search.ensure_indexes().await }
            },
        );

        let search = self.clone();
        // Again after success: what is past its keep-by date is gone.
        self.core.jobs.every(Retention, Schedule::HourlyAt(57), move || {
            let search = search.clone();
            async move {
                let report = search.run_retention().await?;
                if report != SweepReport::default() {
                    tracing::info!(?report, "search retention sweep");
                }
                Ok(())
            }
        });

        let search = self.clone();
        // Again after success: the same ranking.
        self.core.jobs.every(Trending, Schedule::about(self.cfg.trending_refresh_seconds, 31), move || {
            let search = search.clone();
            async move { search.refresh_trending().await.map(drop) }
        });
    }

    /// Starts the search workers (worker processes only):
    /// index setup followed by the indexer, and the event consumer.
    pub fn spawn_workers(&self) {
        // The indexer starts once the indexes exist with their settings.
        let search = self.clone();
        tokio::spawn(async move {
            let mut attempt: u32 = 0;
            loop {
                match search.ensure_indexes().await {
                    Ok(()) => break,
                    Err(error) => {
                        attempt = attempt.saturating_add(1);
                        tracing::error!(%error, attempt, "search index setup failed; will retry");
                        let pause = Duration::from_secs((1u64 << attempt.min(5)).min(30));
                        tokio::select! {
                            _ = search.core.shutdown.cancelled() => return,
                            _ = tokio::time::sleep(pause) => {}
                        }
                    }
                }
            }
            search.run_indexer().await;
        });

        let search = self.clone();
        tokio::spawn(async move {
            let handler = search.clone();
            events::consume(
                search.core.bus.clone(),
                CONSUMER_NAME,
                TOPICS,
                ConsumeOptions::default(),
                search.core.shutdown.clone(),
                move |event| {
                    let search = handler.clone();
                    async move { search.handle_event(event).await }
                },
            )
            .await;
        });
    }

    /// Removes what is past its keep-by date: tombstones no older event can
    /// reach any more, and popular queries nobody has searched in a month.
    pub async fn run_retention(&self) -> AppResult<SweepReport> {
        let mut turns = Turns::new("search retention");
        let report = SweepReport {
            tombstones: turns.took("tombstones", self.sweep_tombstones().await).unwrap_or(0),
            popular_queries: turns
                .took("popular queries", self.sweep_popular_queries(POPULAR_QUERY_DAYS).await)
                .unwrap_or(0),
        };
        turns.end().map(|()| report)
    }

    /// Removes the documents that left every index long ago; how many.
    async fn sweep_tombstones(&self) -> AppResult<u64> {
        let mut gone = 0;
        loop {
            let done = sqlx::query(
                "DELETE FROM search_documents WHERE (kind, doc_id) IN (
                     SELECT kind, doc_id FROM search_documents
                     WHERE doc IS NULL AND synced_generation >= generation
                       AND updated_at < now() - make_interval(days => $1)
                     LIMIT $2
                 )",
            )
            .bind(TOMBSTONE_DAYS)
            .bind(SWEEP_BATCH)
            .execute(&self.core.db)
            .await?;
            gone += done.rows_affected();
            if done.rows_affected() < SWEEP_BATCH as u64 {
                return Ok(gone);
            }
        }
    }

    /// Handles `identity.user.deleted`: everything the user owns leaves the
    /// indexes for good (their own document included), and their search
    /// history and settings are deleted. `version` is the event's ID.
    pub async fn purge_user(&self, version: Uuid, user_id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        Search::remove_owner_documents(&mut *tx, version, user_id).await?;
        sqlx::query("DELETE FROM search_recent WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM search_user_settings WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        // The word lists stay; who entered them is forgotten.
        sqlx::query("UPDATE search_blocked_terms SET added_by = NULL WHERE added_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE search_synonym_groups SET updated_by = NULL WHERE updated_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        self.indexer_wake.notify_one();
        Ok(())
    }
}

/// The search section of a personal data export.
pub struct SearchExporter {
    pub core: Core,
}

#[async_trait]
impl DataExporter for SearchExporter {
    fn name(&self) -> &'static str {
        "search"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let recent: Vec<(String, String, Time)> = sqlx::query_as(
            "SELECT query, kind, searched_at FROM search_recent WHERE user_id = $1 ORDER BY searched_at DESC, id DESC",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        let paused: Option<bool> =
            sqlx::query_scalar("SELECT history_paused FROM search_user_settings WHERE user_id = $1")
                .bind(user_id)
                .fetch_optional(&self.core.db)
                .await?;
        Ok(serde_json::json!({
            "history_paused": paused.unwrap_or(false),
            "recent_searches": recent
                .into_iter()
                .map(|(query, kind, searched_at)| serde_json::json!({
                    "query": query,
                    "kind": if kind.is_empty() { "all" } else { kind.as_str() },
                    "searched_at": searched_at.to_rfc3339(),
                }))
                .collect::<Vec<_>>(),
        }))
    }
}
