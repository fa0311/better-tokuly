//! Whether an account here moved to another one: the one place that says so, for every domain.
//!
//! The owner decides it and the federation domain does it (its `leaving` module: the checks, what other servers are
//! told, taking the followers along). It is kept here because notes, follows and profiles ask too, and none of them
//! knows of federation. An account that moved stays usable for everything but being followed anew and publishing new
//! notes for everyone: whoever does one of the two calls [`ensure_not_moved`] (or [`moved_to`]) first.
use std::collections::HashSet;

use sqlx::{PgConnection, PgExecutor};
use tokuly_core::prelude::*;
use tokuly_proto::identity::MovedAccount;

/// The last move of an account.
#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Move {
    pub id: Uuid,
    /// The new account's actor.
    pub target_uri: String,
    /// `@name@host`.
    pub target_address: String,
    /// The new account, when it is one of this server's.
    pub target_user_id: Option<Uuid>,
    pub moved_at: Time,
    /// Set: the account is back.
    pub undone_at: Option<Time>,
}

impl Move {
    pub fn stands(&self) -> bool {
        self.undone_at.is_none()
    }
}

/// Where an account moves to.
#[derive(Debug, Clone)]
pub struct MoveTarget {
    pub uri: String,
    pub address: String,
    pub user_id: Option<Uuid>,
}

const COLUMNS: &str = "id, target_uri, target_address, target_user_id, moved_at, undone_at";

/// The account's last move, undone or not.
pub async fn last_move<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<Option<Move>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {COLUMNS} FROM account_moves WHERE user_id = $1")))
        .bind(user_id)
        .fetch_optional(executor)
        .await?)
}

/// Where the account moved to, if it did.
pub async fn moved_to<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<Option<Move>> {
    Ok(last_move(executor, user_id).await?.filter(Move::stands))
}

/// Those of `user_ids` that moved.
pub async fn moved_among<'e>(executor: impl PgExecutor<'e>, user_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let moved: Vec<Uuid> =
        sqlx::query_scalar("SELECT user_id FROM account_moves WHERE user_id = ANY($1) AND undone_at IS NULL")
            .bind(user_ids)
            .fetch_all(executor)
            .await?;
    Ok(moved.into_iter().collect())
}

/// Every account that moved, with the new account's actor.
pub async fn standing<'e>(executor: impl PgExecutor<'e>) -> AppResult<Vec<(Uuid, String)>> {
    Ok(sqlx::query_as("SELECT user_id, target_uri FROM account_moves WHERE undone_at IS NULL")
        .fetch_all(executor)
        .await?)
}

/// `ACCOUNT_MOVED` for an account that moved: nobody newly follows it, and it publishes nothing new.
pub async fn ensure_not_moved<'e>(executor: impl PgExecutor<'e>, user_id: Uuid) -> AppResult<()> {
    ensure!(
        moved_to(executor, user_id).await?.is_none(),
        precondition,
        "ACCOUNT_MOVED",
        "the account moved to another one"
    );
    Ok(())
}

/// Records that the account moves to `target` now, unless its last move is less than `cooldown` ago: then `None`.
/// One statement, so of two at once one gets it.
pub async fn record(
    conn: &mut PgConnection,
    user_id: Uuid,
    target: &MoveTarget,
    cooldown: chrono::Duration,
) -> AppResult<Option<Move>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "INSERT INTO account_moves AS m (user_id, id, target_uri, target_address, target_user_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (user_id) DO UPDATE SET id = $2, target_uri = $3, target_address = $4, target_user_id = $5,
             moved_at = now(), undone_at = NULL
         WHERE m.moved_at <= now() - make_interval(secs => $6)
         RETURNING {COLUMNS}"
    )))
    .bind(user_id)
    .bind(new_id())
    .bind(&target.uri)
    .bind(&target.address)
    .bind(target.user_id)
    .bind(cooldown.num_seconds() as f64)
    .fetch_optional(conn)
    .await?)
}

/// The account is back. Whether it had moved.
pub async fn undo(conn: &mut PgConnection, user_id: Uuid) -> AppResult<bool> {
    let undone = sqlx::query("UPDATE account_moves SET undone_at = now() WHERE user_id = $1 AND undone_at IS NULL")
        .bind(user_id)
        .execute(conn)
        .await?;
    Ok(undone.rows_affected() > 0)
}

/// Forgets a move nobody was told to follow, as if it had not been: it costs no waiting either. Whether it stood.
pub async fn take_back(conn: &mut PgConnection, user_id: Uuid, move_id: Uuid) -> AppResult<bool> {
    let taken = sqlx::query("DELETE FROM account_moves WHERE user_id = $1 AND id = $2 AND undone_at IS NULL")
        .bind(user_id)
        .bind(move_id)
        .execute(conn)
        .await?;
    Ok(taken.rows_affected() > 0)
}

/// Whether the move still stands, holding it so until the transaction ends.
pub async fn stands_locked(conn: &mut PgConnection, user_id: Uuid, move_id: Uuid) -> AppResult<bool> {
    let standing: Option<i32> = sqlx::query_scalar(
        "SELECT 1 FROM account_moves WHERE user_id = $1 AND id = $2 AND undone_at IS NULL FOR SHARE",
    )
    .bind(user_id)
    .bind(move_id)
    .fetch_optional(conn)
    .await?;
    Ok(standing.is_some())
}

/// As clients see it: with the handle and the address the new account has now, when it is one of this server's.
pub async fn moved_account(core: &Core, moved: &Move) -> AppResult<MovedAccount> {
    let handle: Option<String> = match moved.target_user_id {
        Some(user_id) => {
            sqlx::query_scalar("SELECT handle::text FROM users WHERE id = $1 AND deleted_at IS NULL")
                .bind(user_id)
                .fetch_optional(&core.db)
                .await?
        }
        None => None,
    };
    let address = match (&handle, moved.target_address.rsplit_once('@')) {
        (Some(handle), Some((_, host))) => format!("@{handle}@{host}"),
        _ => moved.target_address.clone(),
    };
    Ok(MovedAccount {
        actor_url: moved.target_uri.clone(),
        address,
        handle: handle.unwrap_or_default(),
        moved_at: ts(moved.moved_at),
        ..Default::default()
    })
}
