//! Account sanctions: warnings, suspensions and bans.
//!
//! Identity owns the lock on an account (`users.banned_at`, changed through
//! `Identity::set_banned`); this module adds who imposed a suspension, why and
//! until when (`user_suspensions`), writes the moderation and audit logs, and
//! lifts timed suspensions when they run out.
//!
//! The account lock is written on this domain's transaction
//! (`tokuly_identity::moderation::set_banned_on`), together with the
//! suspension record and the logs: either all of it commits or none of it,
//! and the transaction never waits for a second connection while it holds
//! the sanction lock. From the commit on the account's requests are refused
//! ([`Admin::after_suspension`] says so); signing it out follows, and
//! identity repeats that from the `identity.user.banned` event until it has
//! happened.
use chrono::{DateTime, Utc};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{
    mail::{self, Letter},
    outbound,
    prelude::*,
};
use tokuly_identity::{moderation::set_banned_on, session_source::AccountChanged};
use tokuly_proto::admin::ModerationActionKind::{
    self, MODERATION_ACTION_KIND_BAN as BAN, MODERATION_ACTION_KIND_SUSPEND as SUSPEND,
};

use crate::{
    Admin,
    actions::{ActionRow, NewAction},
    audit::Audit,
    cases::CaseRow,
    notices::{self, Mail},
    staff::{self, Staff},
};

/// Why a suspension stopped applying (`user_suspensions.end_cause`).
const END_LIFTED: &str = "lifted";
const END_EXPIRED: &str = "expired";
const END_SUPERSEDED: &str = "superseded";
/// An appeal found it wrong.
const END_REVERSED: &str = "reversed";

/// Suspensions lifted per pass of the expiry worker.
const EXPIRY_BATCH: i64 = 200;

/// The account a sanction is aimed at.
#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct Target {
    pub id: Uuid,
    pub roles: Vec<String>,
    pub email: Option<String>,
    pub locale: String,
    pub time_zone: String,
    pub banned_at: Option<DateTime<Utc>>,
}

impl Target {
    /// An existing (not deleted) account, or `USER_NOT_FOUND`.
    pub async fn load<'e, E: sqlx::PgExecutor<'e>>(executor: E, user_id: Uuid) -> AppResult<Self> {
        sqlx::query_as("SELECT id, roles, email::text AS email, locale, time_zone, banned_at FROM users WHERE id = $1 AND deleted_at IS NULL")
            .bind(user_id)
            .fetch_optional(executor)
            .await?
            .or_not_found("USER_NOT_FOUND", "user not found")
    }
}

/// What a sanction says and where it comes from.
#[derive(Debug, Clone, Copy)]
pub(crate) struct Sanction<'a> {
    /// Shown to the user.
    pub reason: &'a str,
    /// Internal.
    pub note: &'a str,
    /// The case being resolved, when the sanction is its outcome.
    pub case: Option<&'a CaseRow>,
    /// The decision it takes the place of, in answer to an appeal. The answer
    /// tells the person; it has no appeal of its own.
    pub replaces: Option<&'a ActionRow>,
    /// Days the person has to appeal.
    pub appeal_days: i32,
}

impl<'a> Sanction<'a> {
    /// A sanction from an account's page, without a case.
    pub fn direct(reason: &'a str, note: &'a str, appeal_days: i32) -> Self {
        Self { reason, note, case: None, replaces: None, appeal_days }
    }

    /// An audit entry about it: whatever it is for may hide its author.
    fn audit(&self, entry: Audit) -> Audit {
        match self.replaces {
            Some(replaced) => entry.about_hidden(replaced),
            None => entry.for_case(self.case),
        }
    }

    fn action(&self, kind: ModerationActionKind, staff: &Staff, target: &Target) -> NewAction<'a> {
        let action = NewAction::new(kind, Some(staff.id))
            .target(Some(target.id))
            .texts(self.reason, self.note)
            .appealable(self.appeal_days)
            .replacing(self.replaces.map(|action| action.id));
        if let Some(replaced) = self.replaces {
            let action = action.case(replaced.case_id).hidden_target(replaced.target_hidden);
            return match replaced.subject() {
                Some((subject_type, subject_id)) => action.subject(subject_type, subject_id, &replaced.subject_title),
                None => action,
            };
        }
        match self.case {
            Some(case) => action
                .case(Some(case.id))
                .subject(case.subject_type, case.subject_id, &case.subject_title)
                .hidden_target(case.owner_hidden),
            None => action,
        }
    }
}

fn action_id_of(action: Option<&ActionRow>) -> Option<Uuid> {
    action.map(|action| action.id)
}

/// Serializes every suspension change of one account (suspend, lift, expiry)
/// for the rest of the transaction. Without it the expiry worker could lift a
/// suspension a moderator has just replaced with a longer one.
async fn lock_sanctions(conn: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
    // 1600 namespaces the lock to this domain (its migration number).
    sqlx::query("SELECT pg_advisory_xact_lock(1600, hashtext($1))").bind(user_id.to_string()).execute(conn).await?;
    Ok(())
}

/// Locks staff out of the deployment only one change at a time, on the lock
/// role changes take (`SetUserRoles`): the caller must still be an active
/// admin at that moment, and the target must not be the last one. Without
/// it two admins suspending each other at once would both succeed.
async fn guard_staff_sanction(conn: &mut PgConnection, staff: &Staff, target: &Target) -> AppResult<()> {
    lock_admin_roles(conn).await?;
    let (caller_active, others_active): (bool, bool) = sqlx::query_as(
        "SELECT
             EXISTS(SELECT 1 FROM users WHERE id = $1 AND 'admin' = ANY(roles) AND deleted_at IS NULL AND banned_at IS NULL),
             EXISTS(SELECT 1 FROM users WHERE id <> $2 AND 'admin' = ANY(roles) AND deleted_at IS NULL AND banned_at IS NULL)",
    )
    .bind(staff.id)
    .bind(target.id)
    .fetch_one(&mut *conn)
    .await?;
    ensure!(caller_active, denied, "FORBIDDEN", "requires role admin");
    ensure!(
        others_active || !target.roles.iter().any(|r| r == "admin"),
        precondition,
        "LAST_ADMIN",
        "this is the last active admin of the deployment"
    );
    Ok(())
}

/// Serializes changes that could leave the deployment without an admin
/// (role changes, sanctions on staff) for the rest of the transaction.
pub(crate) async fn lock_admin_roles(conn: &mut PgConnection) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(1600, hashtext('admin.roles'))").execute(conn).await?;
    Ok(())
}

impl Admin {
    /// An existing (not deleted) account, or `USER_NOT_FOUND`.
    pub(crate) async fn target(&self, user_id: Uuid) -> AppResult<Target> {
        Target::load(&self.core.db, user_id).await
    }

    /// Rejects sanctions a staff member may not impose: on themselves, and —
    /// for moderators — on other staff.
    pub(crate) fn check_may_sanction(staff: &Staff, target: &Target) -> AppResult<()> {
        ensure!(staff.id != target.id, denied, "CANNOT_SANCTION_SELF", "you cannot sanction your own account");
        ensure!(
            staff.may_sanction(&target.roles),
            denied,
            "TARGET_IS_STAFF",
            "only admins can act against staff accounts"
        );
        Ok(())
    }

    /// The age decides what an account may do and who reaches it: a moderator
    /// does not set their own or a colleague's.
    pub(crate) fn check_may_correct_birthdate(staff: &Staff, target: &Target) -> AppResult<()> {
        ensure!(
            staff.may_sanction(&target.roles),
            denied,
            "TARGET_IS_STAFF",
            "only admins can change the birthdate of staff accounts"
        );
        Ok(())
    }

    /// Caps how many sanctions a moderator hands out per hour.
    pub(crate) async fn limit_sanctions(&self, staff: &Staff) -> AppResult<()> {
        if staff.is_admin {
            return Ok(());
        }
        self.core
            .cache
            .rate_limit(
                &format!("admin-sanction:{}", staff.id),
                self.cfg.moderator_sanctions_per_hour,
                std::time::Duration::from_secs(3600),
            )
            .await
    }

    /// Warns an account inside the caller's transaction: notification,
    /// moderation log entry and audit entry.
    pub(crate) async fn warn(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        target: &Target,
        sanction: Sanction<'_>,
    ) -> AppResult<ActionRow> {
        let action =
            sanction.action(ModerationActionKind::MODERATION_ACTION_KIND_WARN, staff, target).insert(conn).await?;
        if sanction.replaces.is_none() {
            outbound::notify(&mut *conn, &notices::warning(target.id, action.id, sanction.reason)).await?;
        }
        sanction
            .audit(Audit::by(staff, "user.warned").user(target.id))
            .reason(sanction.reason)
            .after(serde_json::json!({ "note": sanction.note, "case_id": action.case_id, "replaces": action_id_of(sanction.replaces) }))
            .record(&mut *conn)
            .await?;
        Ok(action)
    }

    /// Suspends an account until `expires_at`, or bans it when `None`, inside
    /// the caller's transaction. An existing suspension is replaced. Hand
    /// the second part to [`Self::after_suspension`] once it has committed.
    pub(crate) async fn suspend(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        target: &Target,
        sanction: Sanction<'_>,
        expires_at: Option<DateTime<Utc>>,
    ) -> AppResult<(ActionRow, AccountChanged)> {
        if staff::is_staff(&target.roles) {
            guard_staff_sanction(conn, staff, target).await?;
        }
        lock_sanctions(conn, target.id).await?;
        let changed = set_banned_on(conn, target.id, Some(sanction.reason)).await?;

        let replaced: Option<Uuid> = sqlx::query_scalar(
            "UPDATE user_suspensions SET ended_at = now(), end_cause = $2, ended_by = $3 WHERE user_id = $1 AND ended_at IS NULL RETURNING id",
        )
        .bind(target.id)
        .bind(END_SUPERSEDED)
        .bind(staff.id)
        .fetch_optional(&mut *conn)
        .await?;
        let kind = match expires_at {
            Some(_) => SUSPEND,
            None => BAN,
        };
        let action = sanction.action(kind, staff, target).expires(expires_at).insert(&mut *conn).await?;
        let suspension_id: Uuid =
            sqlx::query_scalar("INSERT INTO user_suspensions (user_id, moderator_id, case_id, reason, expires_at) VALUES ($1, $2, $3, $4, $5) RETURNING id")
                .bind(target.id)
                .bind(staff.id)
                .bind(action.case_id)
                .bind(sanction.reason)
                .bind(expires_at)
                .fetch_one(&mut *conn)
                .await?;
        sanction
            .audit(Audit::by(staff, "user.suspended").user(target.id))
            .reason(sanction.reason)
            .before(serde_json::json!({ "suspended": target.banned_at.is_some(), "replaced_suspension_id": replaced }))
            .after(serde_json::json!({
                "suspension_id": suspension_id,
                "permanent": expires_at.is_none(),
                "expires_at": expires_at,
                "note": sanction.note,
                "case_id": action.case_id,
                "replaces": action_id_of(sanction.replaces),
            }))
            .record(&mut *conn)
            .await?;
        Ok((action, changed))
    }

    /// Lifts an account's suspension or ban on a staff member's request.
    pub(crate) async fn lift_suspension(&self, staff: &Staff, target: &Target, note: &str) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let changed = self.lift_on(&mut tx, staff, target, note, END_LIFTED).await?;
        self.queue_mail(&mut tx, target, notices::suspension_lifted_mail(&target.locale)).await?;
        tx.commit().await?;
        self.identity.account_changed(changed).await;
        Ok(())
    }

    /// Lifts the suspension in force inside the caller's transaction.
    async fn lift_on(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        target: &Target,
        note: &str,
        cause: &str,
    ) -> AppResult<AccountChanged> {
        lock_sanctions(conn, target.id).await?;
        // Re-read under the lock: the expiry worker may have lifted it already.
        let banned: bool = sqlx::query_scalar("SELECT banned_at IS NOT NULL FROM users WHERE id = $1")
            .bind(target.id)
            .fetch_one(&mut *conn)
            .await?;
        ensure!(banned, precondition, "USER_NOT_SUSPENDED", "this account is not suspended");
        let changed = set_banned_on(conn, target.id, None).await?;
        let ended: Option<Uuid> = sqlx::query_scalar(
            "UPDATE user_suspensions SET ended_at = now(), end_cause = $2, ended_by = $3 WHERE user_id = $1 AND ended_at IS NULL RETURNING id",
        )
        .bind(target.id)
        .bind(cause)
        .bind(staff.id)
        .fetch_optional(&mut *conn)
        .await?;
        NewAction::new(ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND, Some(staff.id))
            .target(Some(target.id))
            .texts("", note)
            .insert(&mut *conn)
            .await?;
        Audit::by(staff, "user.unsuspended")
            .user(target.id)
            .reason(note)
            .before(serde_json::json!({ "suspended": true, "suspension_id": ended }))
            .after(serde_json::json!({ "suspended": false }))
            .record(&mut *conn)
            .await?;
        Ok(changed)
    }

    /// Whether the suspension that `action` imposed is the one in force.
    pub(crate) async fn suspension_in_force<'e, E: sqlx::PgExecutor<'e>>(
        executor: E,
        action: &ActionRow,
    ) -> AppResult<bool> {
        Ok(Self::suspension_by(executor, action).await?.is_some())
    }

    /// The suspension in force, if `action` imposed it. The two were written in
    /// one transaction, whose start is the `created_at` of both, and an account
    /// is suspended at most once in one.
    async fn suspension_by<'e, E: sqlx::PgExecutor<'e>>(executor: E, action: &ActionRow) -> AppResult<Option<Uuid>> {
        if !action.is(SUSPEND) && !action.is(BAN) {
            return Ok(None);
        }
        Ok(sqlx::query_scalar(
            "SELECT id FROM user_suspensions WHERE user_id = $1 AND created_at = $2 AND ended_at IS NULL",
        )
        .bind(action.target_user_id)
        .bind(action.created_at)
        .fetch_optional(executor)
        .await?)
    }

    /// Takes back the suspension that `action` imposed, inside the caller's
    /// transaction that marks the action undone. Where it is in force, the
    /// account gets back the standing it had: free, or suspended by the
    /// decision this one had replaced, if that still stands and has not run
    /// out. Where it is not, only the mark goes. Returns what to announce after
    /// the commit ([`Identity::account_changed`]) when the account changed.
    ///
    /// [`Identity::account_changed`]: tokuly_identity::Identity::account_changed
    pub(crate) async fn reverse_suspension(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        target: &Target,
        action: &ActionRow,
        note: &str,
    ) -> AppResult<Option<AccountChanged>> {
        lock_sanctions(conn, target.id).await?;
        let Some(suspension_id) = Self::suspension_by(&mut *conn, action).await? else { return Ok(None) };
        // The last one before it that was not itself taken back, if this one
        // replaced it and it has not run out.
        let earlier: Option<(Uuid, String, Option<DateTime<Utc>>)> = sqlx::query_as(
            "SELECT id, reason, expires_at FROM (
                 SELECT s.id, s.reason, s.expires_at, s.end_cause FROM user_suspensions s
                 WHERE s.user_id = $1 AND s.created_at < $2 AND s.end_cause <> $4
                   AND NOT EXISTS (SELECT 1 FROM moderation_actions a
                                   WHERE a.target_user_id = s.user_id AND a.created_at = s.created_at
                                     AND a.kind IN (4, 5) AND a.undone_at IS NOT NULL)
                 ORDER BY s.created_at DESC LIMIT 1
             ) before
             WHERE end_cause = $3 AND (expires_at IS NULL OR expires_at > now())",
        )
        .bind(target.id)
        .bind(action.created_at)
        .bind(END_SUPERSEDED)
        .bind(END_REVERSED)
        .fetch_optional(&mut *conn)
        .await?;
        let Some((earlier_id, reason, expires_at)) = earlier else {
            return self.lift_on(conn, staff, target, note, END_REVERSED).await.map(Some);
        };
        sqlx::query("UPDATE user_suspensions SET ended_at = now(), end_cause = $2, ended_by = $3 WHERE id = $1")
            .bind(suspension_id)
            .bind(END_REVERSED)
            .bind(staff.id)
            .execute(&mut *conn)
            .await?;
        sqlx::query("UPDATE user_suspensions SET ended_at = NULL, end_cause = '', ended_by = NULL WHERE id = $1")
            .bind(earlier_id)
            .execute(&mut *conn)
            .await?;
        let changed = set_banned_on(conn, target.id, Some(&reason)).await?;
        Audit::by(staff, "user.suspension_resumed")
            .user(target.id)
            .about_hidden(action)
            .reason(note)
            .before(serde_json::json!({ "suspended": true, "suspension_id": suspension_id }))
            .after(serde_json::json!({ "suspended": true, "suspension_id": earlier_id, "expires_at": expires_at }))
            .record(&mut *conn)
            .await?;
        Ok(Some(changed))
    }

    /// Lifts every timed suspension that has run out. Returns how many were
    /// lifted. Safe to run from several workers at once.
    pub async fn expire_due_suspensions(&self) -> AppResult<u64> {
        let due: Vec<(Uuid, Uuid)> =
            sqlx::query_as("SELECT id, user_id FROM user_suspensions WHERE ended_at IS NULL AND expires_at <= now() ORDER BY expires_at LIMIT $1")
                .bind(EXPIRY_BATCH)
                .fetch_all(&self.core.db)
                .await?;
        let mut lifted = 0;
        for (suspension_id, user_id) in due {
            match self.expire_suspension(suspension_id, user_id).await {
                Ok(true) => lifted += 1,
                Ok(false) => {}
                Err(e) => {
                    tracing::error!(%suspension_id, %user_id, error = %e, "lifting an expired suspension failed")
                }
            }
        }
        Ok(lifted)
    }

    /// Lifts one expired suspension unless it ended or was replaced meanwhile.
    async fn expire_suspension(&self, suspension_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        lock_sanctions(&mut tx, user_id).await?;
        let still_due: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM user_suspensions WHERE id = $1 AND ended_at IS NULL AND expires_at <= now())",
        )
        .bind(suspension_id)
        .fetch_one(&mut *tx)
        .await?;
        if !still_due {
            return Ok(false);
        }
        let changed = match set_banned_on(&mut tx, user_id, None).await {
            Ok(changed) => Some(changed),
            // The account was deleted while suspended: nothing left to unlock.
            Err(e) if e.is_not_found() => None,
            Err(e) => return Err(e),
        };
        sqlx::query("UPDATE user_suspensions SET ended_at = now(), end_cause = $2 WHERE id = $1")
            .bind(suspension_id)
            .bind(END_EXPIRED)
            .execute(&mut *tx)
            .await?;
        NewAction::new(ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND, None)
            .target(Some(user_id))
            .texts("", "suspension expired")
            .untimed()
            .insert(&mut tx)
            .await?;
        Audit::system("user.suspension_expired")
            .user(user_id)
            .untimed()
            .before(serde_json::json!({ "suspended": true, "suspension_id": suspension_id }))
            .after(serde_json::json!({ "suspended": false }))
            .record(&mut *tx)
            .await?;
        // `None`: the account is gone, and nobody is there to be told.
        if changed.is_some() {
            let target = Target::load(&mut *tx, user_id).await?;
            self.queue_mail(&mut tx, &target, notices::suspension_lifted_mail(&target.locale)).await?;
        }
        tx.commit().await?;
        if let Some(changed) = changed {
            self.identity.account_changed(changed).await;
        }
        Ok(true)
    }

    /// Tells the owner of an account that it is suspended, by mail since they
    /// cannot sign in, in the transaction that suspends it.
    pub(crate) async fn mail_suspension(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        target: &Target,
        action: &ActionRow,
    ) -> AppResult<()> {
        self.queue_mail(tx, target, notices::suspension_mail(target, action, &self.core.web_url("login"))).await
    }

    /// What follows a suspension once its transaction has committed: the
    /// account's requests are refused, and it is signed out everywhere.
    pub(crate) async fn after_suspension(&self, target: &Target, changed: AccountChanged) {
        self.identity.account_changed(changed).await;
        // At once, as a rule. Should it fail, identity's own consumer of
        // `identity.user.banned` (committed with the suspension) signs the
        // account out when the event arrives.
        if let Err(e) = self.identity.revoke_all_sessions(target.id, None).await {
            tracing::warn!(user_id = %target.id, error = %e, "signing a suspended account out failed");
        }
    }

    /// Queues a mail to `target`, if it has an address, in the transaction
    /// that does what the mail reports.
    pub(crate) async fn queue_mail(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        target: &Target,
        mail: Mail,
    ) -> AppResult<()> {
        let Some(to) = target.email.clone() else { return Ok(()) };
        let letter = Letter { to, subject: mail.subject, text: mail.text, html: mail.html };
        mail::queue(tx, &self.core.keys, target.id, &letter).await
    }
}
