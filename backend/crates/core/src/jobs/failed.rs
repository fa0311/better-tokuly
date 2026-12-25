//! Jobs that failed, in the library's own table: when they are tried again,
//! and those that were given up on, which stay there until an operator sends
//! them round again or they are too old ([`crate::dead_letters`]).
//!
//! The library has functions for some of this, but none that keeps the error
//! or tells a job that was given up on from one that was replaced by a newer
//! one with its key (marked in `_private_job_retirements`): the statements
//! here are what a change of its schema is checked against.
use std::time::Duration;

use chrono::{DateTime, Utc};
use sqlx::PgPool;

use super::{JobKind, Kind, Schedule, Tick};
use crate::{
    Core,
    dead_letters::{DeadLetter, MAX_ERROR_CHARS},
    error::AppResult,
};

/// A job (`j`) of a kind (`t`) that nobody will do by itself any more.
const GIVEN_UP: &str = "j.locked_at IS NULL AND j.attempts >= j.max_attempts
    AND NOT EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id)";

/// The name a kind has among the consumers: `job-dev-webhook-deliver`.
const CONSUMER: &str = "'job-' || replace(t.identifier, '.', '-')";

pub(super) enum Settled {
    Kept,
    /// The same job was queued again while this one ran: that one counts.
    Replaced,
}

/// Has a job that failed tried again after `retry_in`, or gives up on it.
pub(super) async fn settle(db: &PgPool, id: i64, error: &str, retry_in: Option<Duration>) -> AppResult<Settled> {
    let error: String = error.chars().take(MAX_ERROR_CHARS).collect();
    // Given up on: as many attempts as were made are all there are.
    let kept = sqlx::query(
        "UPDATE graphile_worker._private_jobs j
         SET last_error = $2,
             run_at = CASE WHEN $3::float8 IS NULL THEN run_at ELSE now() + make_interval(secs => $3) END,
             max_attempts = CASE WHEN $3::float8 IS NULL THEN attempts ELSE max_attempts END,
             updated_at = now()
         WHERE id = $1 AND locked_at IS NULL
           AND NOT EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id)",
    )
    .bind(id)
    .bind(error)
    .bind(retry_in.map(|wait| wait.as_secs_f64()))
    .execute(db)
    .await?
    .rows_affected();
    if kept > 0 {
        return Ok(Settled::Kept);
    }
    let replaced = sqlx::query(
        "DELETE FROM graphile_worker._private_jobs j
         WHERE id = $1 AND locked_at IS NULL
           AND EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id)",
    )
    .bind(id)
    .execute(db)
    .await?
    .rows_affected();
    // Neither: another process has it again already.
    Ok(if replaced > 0 { Settled::Replaced } else { Settled::Kept })
}

/// Has another process go on at once with a job whose own was told to stop. The
/// run that ends here is not counted. One that was queued again meanwhile is
/// left to that.
pub(super) async fn hand_over(db: &PgPool, id: i64) -> AppResult<()> {
    let handed_over = sqlx::query(
        "UPDATE graphile_worker._private_jobs j
         SET attempts = GREATEST(attempts - 1, 0), run_at = now(), last_error = NULL, updated_at = now()
         WHERE id = $1 AND locked_at IS NULL
           AND NOT EXISTS (SELECT 1 FROM graphile_worker._private_job_retirements r WHERE r.id = j.id)",
    )
    .bind(id)
    .execute(db)
    .await?
    .rows_affected();
    if handed_over == 0 {
        settle(db, id, "", None).await?;
    }
    Ok(())
}

/// The jobs that were given up on, oldest first, as letters with their IDs.
pub(crate) async fn list(
    db: &PgPool,
    consumer_prefix: Option<&str>,
    limit: usize,
) -> AppResult<Vec<(i64, DeadLetter)>> {
    page(db, consumer_prefix, now(db).await?, None, limit).await
}

/// The time by the clock that dates the jobs.
pub(crate) async fn now(db: &PgPool) -> AppResult<DateTime<Utc>> {
    Ok(sqlx::query_scalar("SELECT now()").fetch_one(db).await?)
}

/// [`list`] of those given up on until `before`, from behind `after`: when the
/// last one of the page before was given up on, and its ID.
pub(crate) async fn page(
    db: &PgPool,
    consumer_prefix: Option<&str>,
    before: DateTime<Utc>,
    after: Option<(DateTime<Utc>, i64)>,
    limit: usize,
) -> AppResult<Vec<(i64, DeadLetter)>> {
    type Row = (i64, String, String, Option<String>, i16, DateTime<Utc>, serde_json::Value);
    let (after_time, after_id) = after.unzip();
    let rows: Vec<Row> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT j.id, {CONSUMER}, 'job.' || t.identifier, j.last_error, j.attempts, j.updated_at, j.payload
         FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE {GIVEN_UP} AND starts_with({CONSUMER}, $1) AND j.updated_at <= $2
           AND ($3::timestamptz IS NULL OR (j.updated_at, j.id) > ($3, $4::bigint))
         ORDER BY j.updated_at, j.id LIMIT $5"
    )))
    .bind(consumer_prefix.unwrap_or_default())
    .bind(before)
    .bind(after_time)
    .bind(after_id)
    .bind(i64::try_from(limit).unwrap_or(i64::MAX))
    .fetch_all(db)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(id, consumer, subject, error, attempts, died_at, payload)| {
            let letter = DeadLetter {
                consumer,
                subject,
                error: error.unwrap_or_default(),
                deliveries: i64::from(attempts),
                died_at,
                payload,
                raw: None,
            };
            (id, letter)
        })
        .collect())
}

/// How many [`page`] goes through.
pub(crate) async fn count_before(
    db: &PgPool,
    consumer_prefix: Option<&str>,
    before: DateTime<Utc>,
) -> AppResult<usize> {
    let count: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT count(*) FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE {GIVEN_UP} AND starts_with({CONSUMER}, $1) AND j.updated_at <= $2"
    )))
    .bind(consumer_prefix.unwrap_or_default())
    .bind(before)
    .fetch_one(db)
    .await?;
    Ok(usize::try_from(count).unwrap_or_default())
}

pub(crate) async fn count(db: &PgPool) -> AppResult<u64> {
    let count: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
        "SELECT count(*) FROM graphile_worker._private_jobs j WHERE {GIVEN_UP}"
    )))
    .fetch_one(db)
    .await?;
    Ok(count.unsigned_abs())
}

/// Has the job tried again from the start, now. `false`: it is not there any more.
pub(crate) async fn redrive(db: &PgPool, id: i64, tries: i16) -> AppResult<bool> {
    let redriven = sqlx::query(sqlx::AssertSqlSafe(format!(
        "UPDATE graphile_worker._private_jobs j
         SET attempts = 0, max_attempts = $2, run_at = now(), updated_at = now()
         WHERE j.id = $1 AND {GIVEN_UP}"
    )))
    .bind(id)
    .bind(tries)
    .execute(db)
    .await?;
    Ok(redriven.rows_affected() > 0)
}

/// Removes the jobs that nobody will do any more and that mention one of
/// `ids` (lowercase) anywhere: given up on, or replaced since by a newer one
/// with the same key, which is no letter but still there until [`prune`].
pub(crate) async fn erase_mentioning(db: &PgPool, ids: &[String]) -> AppResult<u64> {
    let erased = sqlx::query(
        "DELETE FROM graphile_worker._private_jobs j
         WHERE j.locked_at IS NULL AND j.attempts >= j.max_attempts AND EXISTS (
             SELECT 1 FROM unnest($1::text[]) AS id
             WHERE position(id IN lower(j.payload::text || ' ' || COALESCE(j.last_error, ''))) > 0)",
    )
    .bind(ids)
    .execute(db)
    .await?;
    Ok(erased.rows_affected())
}

/// Forgets what was given up on after `TOKULY_DEAD_LETTER_RETENTION_DAYS`, as
/// the `DEAD` stream does by itself. Every hour.
struct Prune;

impl Kind for Prune {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("core.prune_failed_jobs");
}

pub(crate) fn register_pruning(core: &Core) {
    let (db, retention) = (core.db.clone(), core.cfg.dead_letter_retention());
    core.jobs.every(Prune, Schedule::HourlyAt(52), move || {
        let db = db.clone();
        async move { prune(&db, retention).await.map(drop) }
    });
}

/// Removes the jobs that were given up on longer than `retention` ago, and
/// those that were replaced after that, or while a process that then died
/// had them.
pub(crate) async fn prune(db: &PgPool, retention: Duration) -> AppResult<u64> {
    let pruned = sqlx::query(
        "DELETE FROM graphile_worker._private_jobs
         WHERE locked_at IS NULL AND attempts >= max_attempts
           AND updated_at < now() - make_interval(secs => $1)",
    )
    .bind(retention.as_secs_f64())
    .execute(db)
    .await?;
    Ok(pruned.rows_affected())
}
