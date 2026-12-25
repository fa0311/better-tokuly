//! How many follow an account and how many it follows: stored in
//! `follow_counts` and read with a profile, never counted from the follows.
//!
//! Only active accounts count, neither suspended nor deleted. Each follow
//! carries whether its two sides are (`follower_active`, `followee_active`),
//! and the triggers of `follows` keep the counts what the rows say, whoever
//! writes them. So a suspension that is told late or twice cannot count twice:
//! [`Social::settle_follows_of`] makes the rows say what the account is now, and
//! rows that say so already move nothing. A new follow takes both sides from
//! `follow_counts.active`, whose rows it locks.
//!
//! A viewer in a block with some of them is told fewer ([`seen_by`]): only the
//! follows of those are read.
use chrono::{DateTime, Utc};
use sqlx::{Postgres, Transaction};
use tokuly_core::prelude::*;

use crate::Social;

/// Follows one transaction settles: each writes the counts of as many accounts.
const BATCH: i64 = 1000;

/// Followers and following of `owner`, without the accounts in `hidden`.
pub(crate) async fn seen_by(core: &Core, owner: Uuid, hidden: &[Uuid]) -> AppResult<(i64, i64)> {
    let counts: Option<(i64, i64)> = sqlx::query_as(
        // A join, not `= ANY`: that reads every follow of a popular account when the plan is made for an ordinary one.
        "SELECT c.followers - (SELECT count(*) FROM unnest($2) AS h(id)
                               JOIN follows f ON f.follower_id = h.id AND f.followee_id = $1 WHERE f.follower_active),
                c.following - (SELECT count(*) FROM unnest($2) AS h(id)
                               JOIN follows f ON f.follower_id = $1 AND f.followee_id = h.id WHERE f.followee_active)
         FROM follow_counts c WHERE c.user_id = $1",
    )
    .bind(owner)
    .bind(hidden)
    .fetch_optional(&core.db)
    .await?;
    Ok(counts.unwrap_or_default())
}

/// One change of an account's follows as a whole at a time, for the rest of
/// the transaction. Taken before the rows.
pub(crate) async fn lock_state(tx: &mut Transaction<'_, Postgres>, user_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("social:follow-state:{}", user_id.simple()))
        .execute(&mut **tx)
        .await?;
    Ok(())
}

/// Records whether `user_id` is active now: follows made from here on count
/// accordingly. In a transaction of its own, which holds no follow.
pub(crate) async fn note_state(core: &Core, user_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    lock_state(&mut tx, user_id).await?;
    sqlx::query(
        "INSERT INTO follow_counts AS c (user_id, active)
         SELECT id, banned_at IS NULL AND deleted_at IS NULL FROM users WHERE id = $1
         ON CONFLICT (user_id) DO UPDATE SET active = EXCLUDED.active WHERE c.active <> EXCLUDED.active",
    )
    .bind(user_id)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(())
}

impl Social {
    /// Counts the follows of `user_id`, both ways, as the account is now:
    /// active, or suspended or deleted. Whatever was told before and however
    /// often it is repeated, the counts end as the account is.
    pub async fn settle_follows_of(&self, user_id: Uuid) -> AppResult<()> {
        note_state(&self.core, user_id).await?;
        // (the other side, the account, what the row says of the account)
        for (other, account, says) in
            [("followee_id", "follower_id", "follower_active"), ("follower_id", "followee_id", "followee_active")]
        {
            let sql = format!(
                "WITH batch AS (
                     SELECT created_at, {other} AS other FROM follows
                     WHERE {account} = $1 AND {says} <> (SELECT active FROM follow_counts WHERE user_id = $1)
                       AND (created_at, {other}) < (COALESCE($2, 'infinity'::timestamptz),
                                                    COALESCE($3, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid))
                     ORDER BY created_at DESC, {other} DESC LIMIT $4 FOR UPDATE
                 ), settled AS (
                     UPDATE follows f SET {says} = NOT f.{says} FROM batch b WHERE f.{account} = $1 AND f.{other} = b.other
                 )
                 SELECT created_at, other FROM batch ORDER BY created_at, other LIMIT 1"
            );
            let mut after: Option<(DateTime<Utc>, Uuid)> = None;
            loop {
                let mut tx = self.core.db.begin().await?;
                lock_state(&mut tx, user_id).await?;
                let (time, id) = after.unzip();
                after = sqlx::query_as(sqlx::AssertSqlSafe(sql.clone()))
                    .bind(user_id)
                    .bind(time)
                    .bind(id)
                    .bind(BATCH)
                    .fetch_optional(&mut *tx)
                    .await?;
                tx.commit().await?;
                if after.is_none() {
                    break;
                }
            }
        }
        Ok(())
    }

    /// [`Self::settle_follows_of`] for every account that became another than
    /// its follows say. Once after the migration that stored the counts.
    pub async fn settle_all_follows(&self) -> AppResult<()> {
        let changed: Vec<Uuid> = sqlx::query_scalar(
            "SELECT u.id FROM users u LEFT JOIN follow_counts c ON c.user_id = u.id
             WHERE COALESCE(c.active, true) <> (u.banned_at IS NULL AND u.deleted_at IS NULL)",
        )
        .fetch_all(&self.core.db)
        .await?;
        for user_id in changed {
            self.settle_follows_of(user_id).await?;
        }
        Ok(())
    }
}
