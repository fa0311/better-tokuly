//! Blocks, mirrored from the social domain.
//!
//! Producers are expected to leave blocked people out, but a block is the
//! one setting nobody may get around, so this domain enforces it as well:
//! nothing is delivered across a block in either direction, and blocking
//! someone removes what they caused from the blocker's inbox. The blocked
//! person's inbox is left as it is: blocks are silent. (A request of the
//! blocker's that waits there goes as one taken back does: `withdraw`.)
//!
//! The mirror keeps one row per pair with the time the event that set it was
//! committed. The events of a pair arrive in that order; one that was redriven
//! is older than what the row reflects and changes nothing.
//! A block between two people stands between everything each of them answers
//! for (`account_principals`: themselves and their bots), as in the social
//! domain, so the pair is looked up through the principals of both sides.
use sqlx::PgExecutor;
use tokuly_core::{events::Event, prelude::*};

use crate::{Notify, events::UserBlocked, locks, withdraw::UNWITHDRAWABLE_CATEGORY};

/// Whether the two users are in a block, whoever blocked whom.
pub(crate) async fn either_blocked<'e, E: PgExecutor<'e>>(executor: E, a: Uuid, b: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM notify_blocks n
             JOIN account_principals a ON a.account_id = $1
             JOIN account_principals b ON b.account_id = $2
             WHERE n.blocked AND ((n.user_id = a.principal_id AND n.blocked_id = b.principal_id)
                                  OR (n.user_id = b.principal_id AND n.blocked_id = a.principal_id))
         )",
    )
    .bind(a)
    .bind(b)
    .fetch_one(executor)
    .await?)
}

/// Whether nothing caused by `actor_id` may reach `user_id` any more: they
/// are in a block, or `user_id` muted them.
pub(crate) async fn silenced<'e, E: PgExecutor<'e>>(executor: E, user_id: Uuid, actor_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
                    SELECT 1 FROM notify_blocks n
                    JOIN account_principals a ON a.account_id = $1
                    JOIN account_principals b ON b.account_id = $2
                    WHERE n.blocked AND ((n.user_id = a.principal_id AND n.blocked_id = b.principal_id)
                                         OR (n.user_id = b.principal_id AND n.blocked_id = a.principal_id))
                ) OR EXISTS (
                    SELECT 1 FROM notify_mutes WHERE user_id = $1 AND muted_user_id = $2 AND muted
                )",
    )
    .bind(user_id)
    .bind(actor_id)
    .fetch_one(executor)
    .await?)
}

impl Notify {
    /// Handles `social.user.blocked` (`blocked = true`) and
    /// `social.user.unblocked`.
    pub async fn handle_block(&self, event: &Event, blocked: bool) -> AppResult<()> {
        let change: UserBlocked = event.data()?;
        if change.user_id == change.blocked_id {
            return Ok(());
        }
        let mut tx = self.core.db.begin().await?;
        locks::lock(&mut tx, locks::pair_key(change.user_id, change.blocked_id)).await?;
        // The join skips accounts that no longer exist (events outlive them).
        let applied: Option<bool> = sqlx::query_scalar(
            "INSERT INTO notify_blocks (user_id, blocked_id, blocked, changed_at)
             SELECT a.id, b.id, $3, $4 FROM users a, users b WHERE a.id = $1 AND b.id = $2
             ON CONFLICT (user_id, blocked_id) DO UPDATE SET blocked = EXCLUDED.blocked, changed_at = EXCLUDED.changed_at
             WHERE notify_blocks.changed_at <= EXCLUDED.changed_at
             RETURNING blocked",
        )
        .bind(change.user_id)
        .bind(change.blocked_id)
        .bind(blocked)
        .bind(event.committed_at())
        .fetch_optional(&mut *tx)
        .await?;
        let removed: Vec<(Uuid, Uuid)> = if applied == Some(true) {
            sqlx::query_as(
                // What the blocked person or their bots caused. Entries whose
                // actor is unnamed show no one: removing them would tell the
                // blocker who was behind them.
                "DELETE FROM notifications
                 WHERE user_id = $1 AND actor_id IN (SELECT account_id FROM account_principals WHERE principal_id = $2)
                   AND category <> $3 AND NOT actor_unnamed
                 RETURNING user_id, id",
            )
            .bind(change.user_id)
            .bind(change.blocked_id)
            .bind(UNWITHDRAWABLE_CATEGORY)
            .fetch_all(&mut *tx)
            .await?
        } else {
            Vec::new()
        };
        tx.commit().await?;
        self.announce_removed(removed).await
    }
}
