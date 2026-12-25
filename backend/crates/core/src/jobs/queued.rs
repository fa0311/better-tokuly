//! What is on the PostgreSQL queue, by kind.
use chrono::{DateTime, Utc};
use sqlx::PgPool;

use crate::error::AppResult;

/// The jobs of one kind that are not given up on.
#[derive(Debug, Clone, Default, PartialEq, Eq, sqlx::FromRow)]
pub(crate) struct Queued {
    pub name: String,
    /// Their time has come and nobody does them yet.
    pub ready: i64,
    /// Their time is still to come: scheduled, or failed and waiting.
    pub later: i64,
    pub running: i64,
    /// Those of all of them that failed before.
    pub failed_before: i64,
    /// Since when the oldest of the ready ones could have been done.
    pub oldest_ready: Option<DateTime<Utc>>,
}

/// Every kind that ever had a job, by name.
pub(crate) async fn by_kind(db: &PgPool) -> AppResult<Vec<Queued>> {
    Ok(sqlx::query_as(
        "SELECT t.identifier AS name,
                count(j.id) FILTER (WHERE j.locked_at IS NULL AND j.run_at <= now()) AS ready,
                count(j.id) FILTER (WHERE j.locked_at IS NULL AND j.run_at > now()) AS later,
                count(j.id) FILTER (WHERE j.locked_at IS NOT NULL) AS running,
                count(j.id) FILTER (WHERE j.attempts > CASE WHEN j.locked_at IS NULL THEN 0 ELSE 1 END) AS failed_before,
                min(j.run_at) FILTER (WHERE j.locked_at IS NULL AND j.run_at <= now()) AS oldest_ready
         FROM graphile_worker._private_tasks t
         LEFT JOIN graphile_worker._private_jobs j
           ON j.task_id = t.id AND (j.locked_at IS NOT NULL OR j.attempts < j.max_attempts)
         GROUP BY t.identifier ORDER BY t.identifier",
    )
    .fetch_all(db)
    .await?)
}

/// The size of the queue's table with its indexes.
pub async fn bytes(db: &PgPool) -> AppResult<i64> {
    Ok(sqlx::query_scalar("SELECT pg_total_relation_size('graphile_worker._private_jobs')").fetch_one(db).await?)
}
