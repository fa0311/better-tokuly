//! Account-level moderation actions, called by the admin domain.
use chrono::{NaiveDate, Utc};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};

use crate::{
    Identity,
    age::{self, AgeBand},
    maintenance::{BirthdateGiven, UserRef},
    settings,
};

/// Whose word a birthdate is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum BirthdateFrom {
    /// The account's own answer (`SetBirthdate`): once, where none is stored.
    Owner,
    /// A moderator's correction ([`correct_birthdate_on`]): replaces
    /// the answer.
    Moderator,
}

impl Identity {
    /// Suspends an account (`reason` set) or lifts the suspension (`None`).
    /// A suspended user is signed out everywhere and cannot sign in.
    pub async fn set_banned(&self, user_id: Uuid, reason: Option<&str>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        set_banned_on(&mut tx, user_id, reason).await?;
        tx.commit().await?;
        if reason.is_some() {
            self.revoke_all_sessions(user_id, None).await?;
        }
        Ok(())
    }

    /// Replaces a user's roles (`admin`, `moderator`, `staff`). Takes effect
    /// when their access token is next refreshed.
    pub async fn set_roles(&self, user_id: Uuid, roles: &[String]) -> AppResult<()> {
        set_roles_on(&mut *self.core.db.acquire().await?, user_id, roles).await
    }

    /// What follows a stored birthdate once its transaction has committed:
    /// under the minimum age the account is held as too young at once, not
    /// only from its next token on (the ones that are out, on every device,
    /// reach no more either). Safe to repeat.
    pub async fn after_birthdate(&self, user_id: Uuid, birthdate: NaiveDate, time_zone: &str) {
        if self.too_young(Some(birthdate), time_zone) {
            self.core.hold_too_young(user_id).await;
        }
    }
}

/// What [`correct_birthdate_on`] found.
#[derive(Debug, Clone)]
pub struct StoredBirthdate {
    /// The birthdate stored before.
    pub previous: Option<NaiveDate>,
    /// The account's time zone, for [`Identity::after_birthdate`].
    pub time_zone: String,
}

/// Replaces the birthdate of an account with what a moderator found it to
/// be, on the caller's transaction, so that the caller records it there too.
/// The limits follow the new age at once and the defaults of a minor are put
/// in place; a correction to an adult's age opens nothing
/// ([`BirthdateGiven::replaces`]), and a date under the minimum age holds the
/// account as too young: once the transaction has committed, call
/// [`Identity::after_birthdate`]. The same date again changes nothing and
/// tells nobody. A bot has no birthdate of its own: it goes by its owner's.
pub async fn correct_birthdate_on(
    conn: &mut PgConnection,
    user_id: Uuid,
    birthdate: NaiveDate,
) -> AppResult<StoredBirthdate> {
    store_birthdate_on(conn, user_id, birthdate, BirthdateFrom::Moderator).await
}

/// Stores `birthdate` for `user_id` and tells every domain which age group
/// the account is in on this day (`identity.user.birthdate_given`).
pub(crate) async fn store_birthdate_on(
    conn: &mut PgConnection,
    user_id: Uuid,
    birthdate: NaiveDate,
    from: BirthdateFrom,
) -> AppResult<StoredBirthdate> {
    let today = Utc::now().date_naive();
    let minor = age::minor_on(Some(birthdate), today);
    let band = AgeBand::on(Some(birthdate), today);
    let stored: Option<(Option<NaiveDate>, serde_json::Value, String, bool)> = sqlx::query_as(
        "SELECT birthdate, privacy, time_zone, bot FROM users WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
    )
    .bind(user_id)
    .fetch_optional(&mut *conn)
    .await?;
    let (previous, stored, time_zone, bot) = stored.or_not_found("USER_NOT_FOUND", "user not found")?;
    let replaces = match from {
        BirthdateFrom::Owner => {
            ensure!(previous.is_none(), precondition, "BIRTHDATE_ALREADY_SET", "the birthdate is already set");
            None
        }
        BirthdateFrom::Moderator => {
            ensure!(!bot, precondition, "BOT_HAS_NO_BIRTHDATE", "a bot goes by the birthdate of its owner");
            if previous == Some(birthdate) {
                return Ok(StoredBirthdate { previous, time_zone });
            }
            Some(AgeBand::on(previous, today))
        }
    };
    // The defaults of the age group, as at sign-up. A minor's settings so
    // far were chosen with the defaults for adults in place.
    let privacy = match minor {
        true => Some(
            serde_json::to_value(settings::minor_defaults(settings::privacy_from_json(&stored)))
                .map_err(|e| AppError::internal(anyhow::anyhow!("settings encode: {e}")))?,
        ),
        false => None,
    };
    sqlx::query("UPDATE users SET birthdate = $2, privacy = COALESCE($3, privacy) WHERE id = $1")
        .bind(user_id)
        .bind(birthdate)
        .bind(&privacy)
        .execute(&mut *conn)
        .await?;
    events::emit(
        &mut *conn,
        "identity.user.birthdate_given",
        Some(user_id),
        &BirthdateGiven { user_id, minor, band: Some(band), replaces },
    )
    .await?;
    // What applies changed either way: a minor got the defaults, an
    // adult is out of the limits an account without a birthdate has.
    events::emit(&mut *conn, "identity.user.privacy_changed", Some(user_id), &UserRef { user_id }).await?;
    Ok(StoredBirthdate { previous, time_zone })
}

/// [`Identity::set_banned`] on the caller's transaction, for a domain that
/// records the sanction in the same transaction (the admin domain): the
/// account is locked if and only if the caller commits, and no second
/// connection is needed while the caller holds its locks. A suspension
/// (`reason` set) does not sign the account out here: once the transaction
/// has committed, call [`Identity::revoke_all_sessions`].
pub async fn set_banned_on(conn: &mut PgConnection, user_id: Uuid, reason: Option<&str>) -> AppResult<()> {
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
    events::emit(&mut *conn, topic, None, &UserRef { user_id }).await?;
    Ok(())
}

/// [`Identity::set_roles`] on the caller's transaction.
pub async fn set_roles_on(conn: &mut PgConnection, user_id: Uuid, roles: &[String]) -> AppResult<()> {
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
    Ok(())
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
    events::emit(&mut *conn, "identity.user.updated", None, &UserRef { user_id }).await?;
    Ok(before)
}
