//! Account-level moderation actions, called by the admin domain.
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};

use crate::{Identity, maintenance::UserRef, session_source::AccountChanged};

impl Identity {
    /// Suspends an account (`reason` set) or lifts the suspension (`None`).
    /// A suspended user is signed out everywhere and cannot sign in; nothing
    /// of a session they have is let in from their next request on.
    pub async fn set_banned(&self, user_id: Uuid, reason: Option<&str>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let changed = set_banned_on(&mut tx, user_id, reason).await?;
        tx.commit().await?;
        self.account_changed(changed).await;
        if reason.is_some() {
            self.revoke_all_sessions(user_id, None).await?;
        }
        Ok(())
    }

    /// Replaces a user's roles (`admin`, `moderator`, `staff`), from their
    /// next request on.
    pub async fn set_roles(&self, user_id: Uuid, roles: &[String]) -> AppResult<()> {
        let changed = set_roles_on(&mut *self.core.db.acquire().await?, user_id, roles).await?;
        self.account_changed(changed).await;
        Ok(())
    }
}

/// [`Identity::set_banned`] on the caller's transaction, for a domain that
/// records the sanction in the same transaction (the admin domain): the
/// account is locked if and only if the caller commits, and no second
/// connection is needed while the caller holds its locks. Once the
/// transaction has committed, hand the result to
/// [`Identity::account_changed`]: from then on a suspended account
/// (`reason` set) is refused on every session it has or gets. Its sessions
/// are not revoked here: call [`Identity::revoke_all_sessions`] then too.
pub async fn set_banned_on(conn: &mut PgConnection, user_id: Uuid, reason: Option<&str>) -> AppResult<AccountChanged> {
    let done = match reason {
        Some(reason) => sqlx::query("UPDATE users SET banned_at = COALESCE(banned_at, now()), ban_reason = $2 WHERE id = $1 AND deleted_at IS NULL")
            .bind(user_id)
            .bind(reason)
            .execute(&mut *conn)
            .await?,
        None => sqlx::query("UPDATE users SET banned_at = NULL, ban_reason = '' WHERE id = $1 AND deleted_at IS NULL")
            .bind(user_id)
            .execute(&mut *conn)
            .await?,
    };
    ensure!(done.rows_affected() == 1, not_found, "USER_NOT_FOUND", "user not found");
    let topic = if reason.is_some() { "identity.user.banned" } else { "identity.user.unbanned" };
    events::emit(&mut *conn, topic, Key::of("user", user_id), None, &UserRef { user_id }).await?;
    Ok(AccountChanged::of(user_id))
}

/// [`Identity::set_roles`] on the caller's transaction: once it has
/// committed, hand the result to [`Identity::account_changed`].
pub async fn set_roles_on(conn: &mut PgConnection, user_id: Uuid, roles: &[String]) -> AppResult<AccountChanged> {
    for role in roles {
        ensure!(
            matches!(role.as_str(), "admin" | "moderator" | "staff"),
            invalid,
            "ROLE_INVALID",
            "unknown role {role}"
        );
    }
    let done = sqlx::query("UPDATE users SET roles = $2 WHERE id = $1 AND deleted_at IS NULL")
        .bind(user_id)
        .bind(roles)
        .execute(&mut *conn)
        .await?;
    ensure!(done.rows_affected() == 1, not_found, "USER_NOT_FOUND", "user not found");
    Ok(AccountChanged::of(user_id))
}

/// Grants or removes the verified badge on the caller's transaction, so that
/// the caller records it there too. Returns whether the account had the badge
/// before, read under the row's lock.
pub async fn set_verified_on(conn: &mut PgConnection, user_id: Uuid, verified: bool) -> AppResult<bool> {
    let before: Option<bool> =
        sqlx::query_scalar("SELECT verified FROM users WHERE id = $1 AND deleted_at IS NULL FOR UPDATE")
            .bind(user_id)
            .fetch_optional(&mut *conn)
            .await?;
    let before = before.or_not_found("USER_NOT_FOUND", "user not found")?;
    sqlx::query("UPDATE users SET verified = $2 WHERE id = $1")
        .bind(user_id)
        .bind(verified)
        .execute(&mut *conn)
        .await?;
    events::emit(&mut *conn, "identity.user.updated", Key::of("user", user_id), None, &UserRef { user_id }).await?;
    Ok(before)
}
