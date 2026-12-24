//! When accounts were last here, as other domains ask: staff who look at an
//! account, the dashboard's numbers, an announcement to everyone still around.
//!
//! It is read from the sessions, which only this crate reads. What another
//! domain keeps per session and must join is the view `live_sessions`.
use std::collections::HashMap;

use chrono::{DateTime, Utc};
use sqlx::PgExecutor;
use tokuly_core::prelude::*;

/// The sessions an account is signed in with.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct SignedIn {
    pub sessions: i64,
    /// When one of them was last used.
    pub last_active_at: Option<DateTime<Utc>>,
}

/// Where each of `user_ids` is signed in; one that is nowhere is absent.
pub async fn signed_in(core: &Core, user_ids: &[Uuid]) -> AppResult<HashMap<Uuid, SignedIn>> {
    if user_ids.is_empty() {
        return Ok(HashMap::new());
    }
    let rows: Vec<(Uuid, i64, Option<DateTime<Utc>>)> = sqlx::query_as(
        "SELECT user_id, count(*), max(last_active_at) FROM sessions
         WHERE user_id = ANY($1) AND revoked_at IS NULL AND expires_at > now() GROUP BY user_id",
    )
    .bind(user_ids)
    .fetch_all(&core.db)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(user_id, sessions, last_active_at)| (user_id, SignedIn { sessions, last_active_at }))
        .collect())
}

/// Up to `limit` accounts in good standing that are signed in and were here in
/// the last `days` days, by ID, from the one after `after`.
pub async fn active_accounts<'e>(
    db: impl PgExecutor<'e>,
    days: i32,
    after: Option<Uuid>,
    limit: i64,
) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT u.id FROM users u
         WHERE ($1::uuid IS NULL OR u.id > $1) AND u.deleted_at IS NULL AND u.banned_at IS NULL
           AND EXISTS (
               SELECT 1 FROM sessions s
               WHERE s.user_id = u.id AND s.revoked_at IS NULL AND s.expires_at > now()
                 AND s.last_active_at > now() - make_interval(days => $2)
           )
         ORDER BY u.id LIMIT $3",
    )
    .bind(after)
    .bind(days)
    .bind(limit)
    .fetch_all(db)
    .await?)
}

/// How many are here, over the whole server.
#[derive(Debug, Clone, Copy, sqlx::FromRow)]
pub struct Activity {
    /// Sessions signed in now.
    pub live_sessions: i64,
    /// Accounts last seen since the start of the day, and in the last 7 and 30
    /// days, those that have signed out since included.
    pub today: i64,
    pub last_7_days: i64,
    pub last_30_days: i64,
}

/// The server's [`Activity`], with a day that started at `today`.
pub async fn activity(core: &Core, today: DateTime<Utc>) -> AppResult<Activity> {
    Ok(sqlx::query_as(
        "SELECT count(*) FILTER (WHERE revoked_at IS NULL AND expires_at > now()) AS live_sessions,
                count(DISTINCT user_id) FILTER (WHERE last_active_at >= $1) AS today,
                count(DISTINCT user_id) FILTER (WHERE last_active_at >= now() - interval '7 days') AS last_7_days,
                count(DISTINCT user_id) FILTER (WHERE last_active_at >= now() - interval '30 days') AS last_30_days
         FROM sessions",
    )
    .bind(today)
    .fetch_one(&core.db)
    .await?)
}
