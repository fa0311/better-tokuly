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
    /// A moderator's correction ([`Identity::correct_birthdate`]): replaces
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

    /// Grants or removes the verified badge.
    pub async fn set_verified(&self, user_id: Uuid, verified: bool) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let done = sqlx::query("UPDATE users SET verified = $2 WHERE id = $1 AND deleted_at IS NULL")
            .bind(user_id)
            .bind(verified)
            .execute(&mut *tx)
            .await?;
        ensure!(done.rows_affected() == 1, not_found, "USER_NOT_FOUND", "user not found");
        events::emit(&mut *tx, "identity.user.updated", None, &UserRef { user_id }).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Replaces the birthdate of an account with what a moderator found it to
    /// be, and returns the one stored before. The account is from then on
    /// what it would be had it answered so today: the limits follow the new
    /// age at once, the defaults of a minor are put in place where the person
    /// did not choose more narrowly (they only narrow, so a correction to an
    /// adult's age changes no setting), and a date under the minimum age
    /// holds the account as too young. A bot has no birthdate of its own: it
    /// goes by its owner's.
    pub async fn correct_birthdate(&self, user_id: Uuid, birthdate: NaiveDate) -> AppResult<Option<NaiveDate>> {
        self.store_birthdate(user_id, birthdate, BirthdateFrom::Moderator).await
    }

    /// Stores `birthdate` for `user_id` and tells every domain which age
    /// group the account is in on this day (`identity.user.birthdate_given`).
    /// Returns the birthdate stored before; the same date again changes
    /// nothing and tells nobody.
    pub(crate) async fn store_birthdate(
        &self,
        user_id: Uuid,
        birthdate: NaiveDate,
        from: BirthdateFrom,
    ) -> AppResult<Option<NaiveDate>> {
        let core = &self.core;
        let today = Utc::now().date_naive();
        let minor = age::minor_on(Some(birthdate), today);
        let band = AgeBand::on(Some(birthdate), today);
        let mut tx = core.db.begin().await?;
        let stored: Option<(Option<NaiveDate>, serde_json::Value, String, bool)> = sqlx::query_as(
            "SELECT birthdate, privacy, time_zone, bot FROM users WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
        )
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let (previous, stored, time_zone, bot) = stored.or_not_found("USER_NOT_FOUND", "user not found")?;
        match from {
            BirthdateFrom::Owner => {
                ensure!(previous.is_none(), precondition, "BIRTHDATE_ALREADY_SET", "the birthdate is already set");
            }
            BirthdateFrom::Moderator => {
                ensure!(!bot, precondition, "BOT_HAS_NO_BIRTHDATE", "a bot goes by the birthdate of its owner");
                if previous == Some(birthdate) {
                    return Ok(previous);
                }
            }
        }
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
            .execute(&mut *tx)
            .await?;
        events::emit(
            &mut *tx,
            "identity.user.birthdate_given",
            Some(user_id),
            &BirthdateGiven { user_id, minor, band: Some(band) },
        )
        .await?;
        // What applies changed either way: a minor got the defaults, an
        // adult is out of the limits an account without a birthdate has.
        events::emit(&mut *tx, "identity.user.privacy_changed", Some(user_id), &UserRef { user_id }).await?;
        tx.commit().await?;
        if self.too_young(Some(birthdate), &time_zone) {
            // Not only from the next token on: the ones that are out
            // (this device's and the others') reach no more either.
            core.hold_too_young(user_id).await;
        }
        Ok(previous)
    }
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
