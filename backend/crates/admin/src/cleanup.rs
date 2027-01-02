//! Personal data: erasing it when an account is deleted, and exporting it.
//!
//! When identity erases an account (`identity.user.deleted`) the moderation
//! record and the audit trail are kept — they document what staff did — but
//! every reference to the person is cut and the text they wrote is removed,
//! except the actor of audit entries: a staff member's actions stay theirs.
use async_trait::async_trait;
use sqlx::PgConnection;
use tokuly_core::{
    events::{self as core_events, Event},
    export::DataExporter,
    outbound,
    prelude::*,
    takedown::{self, EXPUNGED_TOPIC},
};
use tokuly_proto::common::SubjectType;

use crate::{Admin, appeals::outcome_name, chat_instructions, events::UserRef, notices};

impl Admin {
    /// An account's erasure ends the cases about it, open or decided: nobody
    /// is left to decide about. They no longer say which account it was, and
    /// cannot be opened again (`CASE_ACCOUNT_DELETED`). Whoever reported it
    /// in a case that was open is told so, as nobody's decision.
    ///
    /// The cases are locked first: a moderator who is deciding one is waited
    /// for, and what they wrote is found here.
    pub(crate) async fn end_cases_about_account(&self, conn: &mut PgConnection, user_id: Uuid) -> AppResult<()> {
        let account = SubjectType::SUBJECT_TYPE_USER as i32;
        let ended: Vec<(Uuid, bool)> = sqlx::query_as(
            "UPDATE moderation_cases
             SET subject_id = NULL, subject_owner_id = NULL, subject_title = '', subject_path = '',
                 reported_content = '', original_url = '', status = 'resolved',
                 resolved_at = COALESCE(resolved_at, now()),
                 resolution_reason = CASE WHEN status = 'open' THEN 'account deleted' ELSE resolution_reason END
             WHERE subject_type = $2 AND subject_id = $1
             RETURNING id, old.status = 'open'",
        )
        .bind(user_id)
        .bind(account)
        .fetch_all(&mut *conn)
        .await?;
        // A decision about an account is always one of a case about it.
        let (cases, _): (Vec<Uuid>, Vec<bool>) = ended.iter().copied().unzip();
        sqlx::query(
            "UPDATE moderation_actions SET subject_id = NULL, subject_title = '' WHERE case_id = ANY($1) AND subject_type = $2",
        )
        .bind(&cases)
        .bind(account)
        .execute(&mut *conn)
        .await?;
        let undecided: Vec<Uuid> = ended.into_iter().filter_map(|(id, was_open)| was_open.then_some(id)).collect();
        let reporters: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT DISTINCT r.case_id, reporter
             FROM moderation_reports r CROSS JOIN LATERAL existing_account(r.reporter_id) AS reporter
             WHERE r.case_id = ANY($1) AND reporter IS NOT NULL",
        )
        .bind(&undecided)
        .fetch_all(&mut *conn)
        .await?;
        let told: Vec<_> = reporters
            .into_iter()
            .map(|(case_id, reporter_id)| notices::reported_account_deleted(reporter_id, case_id))
            .collect();
        outbound::notify_all(conn, &told).await
    }

    /// Removes a deleted account's personal data from the admin tables.
    /// Idempotent: handling the event twice changes nothing more.
    pub(crate) async fn on_user_deleted(&self, event: &Event) -> AppResult<()> {
        let UserRef { user_id } = event.data()?;
        let mut tx = self.core.db.begin().await?;

        // In the order a decision and the answer to an appeal take them: cases, appeals, then what was decided.
        for held in [
            "SELECT 1 FROM moderation_cases WHERE subject_owner_id = $1 OR (subject_type = 1 AND subject_id = $1)
             ORDER BY id FOR NO KEY UPDATE",
            "SELECT 1 FROM moderation_appeals WHERE appellant_id = $1 ORDER BY id FOR UPDATE",
        ] {
            sqlx::query(held).bind(user_id).execute(&mut *tx).await?;
        }

        // Reports the user filed: keep the count, drop who and what they wrote.
        sqlx::query("UPDATE moderation_reports SET reporter_id = NULL, text = '' WHERE reporter_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // What a chat asked of the AI account goes with the content of the case, and with each of its authors.
        chat_instructions::forget_user(&mut tx, user_id).await?;

        // What the user said in a secret talk, as somebody reported it.
        sqlx::query(
            "UPDATE moderation_reports r SET opened = NULL FROM moderation_cases c
             WHERE c.id = r.case_id AND c.subject_owner_id = $1 AND r.opened IS NOT NULL",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;

        self.end_cases_about_account(&mut tx, user_id).await?;

        // Cases about the user's content. The owning domains delete it, so
        // open cases have nothing left to act on.
        sqlx::query(
            "UPDATE moderation_cases
             SET subject_owner_id = NULL, subject_title = '', subject_path = '', reported_content = '', original_url = '',
                 status = 'resolved',
                 resolved_at = COALESCE(resolved_at, now()),
                 resolution_reason = CASE WHEN status = 'open' THEN 'account deleted' ELSE resolution_reason END
             WHERE subject_owner_id = $1",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("UPDATE moderation_cases SET assignee_id = NULL, assigned_at = NULL WHERE assignee_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE moderation_cases SET resolved_by = NULL WHERE resolved_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE moderation_case_notes SET author_id = NULL WHERE author_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Their appeals and what was kept of removed content go; so does what
        // they had liked or written under somebody else's.
        let gone = takedown::erase_user(&mut tx, user_id).await?;
        core_events::emit_all(&mut tx, EXPUNGED_TOPIC, |gone| Key::of("subject", gone.subject_id), |_| None, &gone)
            .await?;
        sqlx::query("DELETE FROM moderation_appeals WHERE appellant_id = $1").bind(user_id).execute(&mut *tx).await?;
        for (table, column) in [
            ("moderation_appeals", "assignee_id"),
            ("moderation_appeals", "answered_by"),
            ("moderation_actions", "undone_by"),
        ] {
            let forget = format!("UPDATE {table} SET {column} = NULL WHERE {column} = $1");
            sqlx::query(sqlx::AssertSqlSafe(forget)).bind(user_id).execute(&mut *tx).await?;
        }

        // The moderation log keeps what was done, not to whom or by whom.
        sqlx::query(
            "UPDATE moderation_actions SET target_user_id = NULL, subject_title = '' WHERE target_user_id = $1",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        sqlx::query("UPDATE moderation_actions SET moderator_id = NULL WHERE moderator_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM user_suspensions WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("UPDATE user_suspensions SET moderator_id = NULL WHERE moderator_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("UPDATE user_suspensions SET ended_by = NULL WHERE ended_by = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        sqlx::query("UPDATE announcements SET author_id = NULL WHERE author_id = $1")
            .bind(user_id)
            .execute(&mut *tx)
            .await?;

        // Audit rows stay. What staff did stays theirs: the account is anonymized,
        // not removed, so the actor still resolves to the (erased) account and
        // the trail keeps saying who acted. As the affected account, the person
        // is nulled out, and the birthdates of a correction go with them. A look
        // is closed: without its target it is no longer told from another.
        sqlx::query(
            "UPDATE admin_audit_log
             SET target_user_id = NULL, look_hour = NULL, target_id = CASE WHEN target_type = 'user' THEN '' ELSE target_id END,
                 before = CASE WHEN action = 'user.birthdate_changed' THEN NULL ELSE before END,
                 after = CASE WHEN action = 'user.birthdate_changed' THEN NULL ELSE after END
             WHERE target_user_id = $1",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;

        let allow_listed = sqlx::query(
            "UPDATE feature_flags SET allow_user_ids = array_remove(allow_user_ids, $1) WHERE $1 = ANY(allow_user_ids)",
        )
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        if allow_listed.rows_affected() > 0 {
            self.core.flags.invalidate().await;
        }
        Ok(())
    }
}

/// The admin domain's section of a personal data export: the sanctions
/// taken against the account, and what it wrote against them. Internal notes and the names of the
/// moderators involved are not the user's data and stay out.
pub(crate) struct ModerationExporter {
    pub core: Core,
}

#[async_trait]
impl DataExporter for ModerationExporter {
    fn name(&self) -> &'static str {
        "moderation"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        #[derive(sqlx::FromRow)]
        struct Exported {
            kind: i32,
            reason: String,
            subject_title: String,
            expires_at: Option<Time>,
            created_at: Time,
            undone: bool,
            appeal: Option<String>,
            appealed_at: Option<Time>,
            answered_at: Option<Time>,
            outcome: Option<i32>,
            answer: Option<String>,
        }
        let actions: Vec<Exported> = sqlx::query_as(
            "SELECT a.kind, a.reason, a.subject_title, a.expires_at, a.created_at, a.undone_at IS NOT NULL AS undone,
                    p.text AS appeal, p.created_at AS appealed_at, p.answered_at, p.outcome, p.answer
             FROM moderation_actions a LEFT JOIN moderation_appeals p ON p.action_id = a.id
             WHERE a.target_user_id = $1 AND a.kind <> 1 ORDER BY a.id",
        )
        .bind(user_id)
        .fetch_all(&self.core.db)
        .await?;
        let actions: Vec<serde_json::Value> = actions
            .into_iter()
            .map(|action| {
                let outcome = action.outcome.and_then(|outcome| buffa::EnumValue::from(outcome).as_known());
                let appeal = action.appeal.map(|text| {
                    serde_json::json!({
                        "text": text,
                        "at": action.appealed_at,
                        "answered_at": action.answered_at,
                        "outcome": outcome.map(outcome_name),
                        "answer": action.answer,
                    })
                });
                serde_json::json!({
                    "action": export_action_name(action.kind),
                    "reason": action.reason,
                    "content": action.subject_title,
                    "expires_at": action.expires_at,
                    "at": action.created_at,
                    "undone": action.undone,
                    "appeal": appeal,
                })
            })
            .collect();
        Ok(serde_json::json!({ "actions": actions }))
    }
}

/// `ModerationActionKind` numbers as words. Dismissed reports (1) are not
/// exported: nothing happened to the account.
fn export_action_name(kind: i32) -> &'static str {
    match kind {
        2 => "content_removed",
        3 => "warning",
        4 => "suspension",
        5 => "ban",
        6 => "suspension_lifted",
        8 => "upload_withheld",
        7 => "birthdate_changed",
        9 => "marked_adults_only",
        _ => "other",
    }
}

#[cfg(test)]
mod tests {
    use tokuly_proto::admin::ModerationActionKind;

    use super::*;

    #[test]
    fn export_names_follow_the_proto_enum() {
        let name = |kind: ModerationActionKind| export_action_name(kind as i32);
        assert_eq!(ModerationActionKind::MODERATION_ACTION_KIND_DISMISS as i32, 1, "the export query skips kind 1");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT), "content_removed");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_WARN), "warning");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND), "suspension");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_BAN), "ban");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND), "suspension_lifted");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_HOLD), "upload_withheld");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_CHANGE_BIRTHDATE), "birthdate_changed");
        assert_eq!(name(ModerationActionKind::MODERATION_ACTION_KIND_MARK_ADULTS_ONLY), "marked_adults_only");
    }
}
