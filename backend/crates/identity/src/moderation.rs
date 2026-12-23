//! Account-level moderation actions, called by the admin domain.
use chrono::{NaiveDate, Utc};
use sqlx::PgConnection;
use tokuly_core::{events, prelude::*};

use crate::{
    Identity,
    age::{self, AgeBand},
    answers,
    maintenance::{BirthdateGiven, UserRef},
    session_source::AccountChanged,
    settings,
};

/// Whose word a birthdate is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum BirthdateFrom {
    /// The account's own answer (`SetBirthdate`): once, where none is stored.
    Owner,
    /// A moderator's correction ([`Identity::correct_birthdate_on`]): replaces
    /// the answer.
    Moderator,
}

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

    /// Replaces the birthdate of an account with what a moderator found it to
    /// be, on the caller's transaction, so that the caller records it there too.
    /// The limits follow the new age at once and the defaults of a minor are put
    /// in place; a correction to an adult's age opens nothing
    /// ([`BirthdateGiven::replaces`]), and a date under the minimum age holds the
    /// account as too young: once the transaction has committed, hand
    /// [`StoredBirthdate::changed`] to [`Identity::account_changed`]. The same
    /// date again changes nothing and tells nobody. What the person answered
    /// before they were old enough by the replaced date stays void, whatever
    /// the new one ([`crate::answers`]). A bot has no birthdate of its own: it
    /// goes by its owner's.
    pub async fn correct_birthdate_on(
        &self,
        conn: &mut PgConnection,
        user_id: Uuid,
        birthdate: NaiveDate,
    ) -> AppResult<StoredBirthdate> {
        self.store_birthdate_on(conn, user_id, birthdate, BirthdateFrom::Moderator).await
    }

    /// Stores `birthdate` for `user_id` and tells every domain which age group
    /// the account is in on this day (`identity.user.birthdate_given`).
    pub(crate) async fn store_birthdate_on(
        &self,
        conn: &mut PgConnection,
        user_id: Uuid,
        birthdate: NaiveDate,
        from: BirthdateFrom,
    ) -> AppResult<StoredBirthdate> {
        let today = Utc::now().date_naive();
        let minor = age::minor_on(Some(birthdate), today);
        let band = AgeBand::on(Some(birthdate), today);
        #[derive(sqlx::FromRow)]
        struct Stored {
            birthdate: Option<NaiveDate>,
            privacy: serde_json::Value,
            bot: bool,
            time_zone: String,
            created_at: Time,
        }
        let stored: Option<Stored> = sqlx::query_as(
            "SELECT birthdate, privacy, bot, time_zone, created_at FROM users
             WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
        )
        .bind(user_id)
        .fetch_optional(&mut *conn)
        .await?;
        let Stored { birthdate: previous, privacy: stored, bot, time_zone, created_at } =
            stored.or_not_found("USER_NOT_FOUND", "user not found")?;
        let replaces = match from {
            BirthdateFrom::Owner => {
                ensure!(previous.is_none(), precondition, "BIRTHDATE_ALREADY_SET", "the birthdate is already set");
                None
            }
            BirthdateFrom::Moderator => {
                ensure!(!bot, precondition, "BOT_HAS_NO_BIRTHDATE", "a bot goes by the birthdate of its owner");
                if previous == Some(birthdate) {
                    return Ok(StoredBirthdate { previous, changed: AccountChanged::of(user_id) });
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
        let void = answers::void_from(previous, &time_zone, self.cfg.min_age, created_at, Utc::now());
        // (`GREATEST` passes over NULL: an earlier correction's stays.)
        sqlx::query(
            "UPDATE users SET birthdate = $2, privacy = COALESCE($3, privacy),
                answers_void_before = GREATEST(answers_void_before, $4) WHERE id = $1",
        )
        .bind(user_id)
        .bind(birthdate)
        .bind(&privacy)
        .bind(void)
        .execute(&mut *conn)
        .await?;
        events::emit(
            &mut *conn,
            "identity.user.birthdate_given",
            Key::of("user", user_id),
            Some(user_id),
            &BirthdateGiven { user_id, minor, band: Some(band), replaces },
        )
        .await?;
        // What applies changed either way: a minor got the defaults, an
        // adult is out of the limits an account without a birthdate has.
        events::emit(
            &mut *conn,
            "identity.user.privacy_changed",
            Key::of("user", user_id),
            Some(user_id),
            &UserRef { user_id },
        )
        .await?;
        Ok(StoredBirthdate { previous, changed: AccountChanged::of(user_id) })
    }
}

/// What [`Identity::correct_birthdate_on`] found.
#[derive(Debug)]
pub struct StoredBirthdate {
    /// The birthdate stored before.
    pub previous: Option<NaiveDate>,
    /// For [`Identity::account_changed`], once the transaction has committed:
    /// an account that is too young by the new date is held from its next
    /// request on, on every device, and one that no longer is is let in.
    pub changed: AccountChanged,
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
