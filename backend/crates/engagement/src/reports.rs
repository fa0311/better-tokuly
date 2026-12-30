//! Reports: a user tells the moderation team that something is wrong.
//!
//! This domain takes the report, keeps the reporter's copy with its status,
//! and hands it to the admin domain as `engagement.report.created`. A user
//! has one open report per subject (a partial unique index says so); an open
//! report that has gone unanswered for `report_repeat_days` is superseded by
//! the next one instead of blocking it.
//!
//! What a report is about stays for the moderation team: from its transaction
//! on the report holds the uploads its subject shows ([`report_holder`]), and
//! hands them to the case. The server cannot read a message of a secret talk,
//! so the reporter's device says what it says ([`Filing::openings`]), which its
//! domain compares with what the sender committed to, and hands in the keys of
//! its files, which media then decrypts (`assets::open_for_report`). For a
//! message without a commitment it brings the files, decrypted
//! ([`Filing::evidence`]). They are held by the same holder and go with the
//! rest; from the report on nobody but the case has them
//! (`assets::hand_in`).
use std::time::Duration;

use chrono::{DateTime, Utc};
use tokuly_core::{
    analytics::AnalyticsEvent,
    events,
    prelude::*,
    subject::{OpenedFile, Opening, SubjectInfo},
};
use tokuly_identity::existing;
use tokuly_media::assets;
use tokuly_proto::{
    common::{PageInfo, SubjectRef, SubjectType},
    engagement::{OpenedMessage, Report, ReportCategory, ReportStatus},
    media::AssetPurpose,
};

use crate::{
    Engagement,
    events::{REPORT_CATEGORIES, REPORT_CREATED, ReportCreated, ReportedFile, ReportedMessage},
    subjects::{Subject, SubjectKey, not_found},
    text,
};

const SUBMITTED: i32 = ReportStatus::REPORT_STATUS_SUBMITTED as i32;
const ACTION_TAKEN: i32 = ReportStatus::REPORT_STATUS_ACTION_TAKEN as i32;
const NO_ACTION: i32 = ReportStatus::REPORT_STATUS_NO_ACTION as i32;
const SUPERSEDED: i32 = ReportStatus::REPORT_STATUS_SUPERSEDED as i32;
const ACCOUNT_DELETED: i32 = ReportStatus::REPORT_STATUS_ACCOUNT_DELETED as i32;
const ACCOUNT: i32 = SubjectType::SUBJECT_TYPE_USER as i32;

const _: () = {
    // The migration's partial indexes are on `status = 1`.
    assert!(SUBMITTED == 1 && SUPERSEDED == 4);
    // The constraint `reports_subject_known`.
    assert!(ACCOUNT == 1);
    assert!(REPORT_CATEGORIES.len() == ReportCategory::REPORT_CATEGORY_OTHER as usize);
};

#[derive(Debug, Clone, sqlx::FromRow)]
pub(crate) struct ReportRow {
    pub id: Uuid,
    pub subject_type: i32,
    /// `None` of an account that is erased ([`end_about_account`]).
    pub subject_id: Option<Uuid>,
    pub subject_title: String,
    pub subject_path: String,
    pub category: i32,
    pub text: String,
    pub status: i32,
    pub created_at: DateTime<Utc>,
    pub resolved_at: Option<DateTime<Utc>>,
}

const REPORT_COLUMNS: &str =
    "id, subject_type, subject_id, subject_title, subject_path, category, text, status, created_at, resolved_at";

impl ReportRow {
    pub(crate) fn to_proto(&self) -> Report {
        Report {
            id: self.id.to_string(),
            subject: SubjectRef {
                r#type: self.subject_type.into(),
                id: self.subject_id.map(|id| id.to_string()).unwrap_or_default(),
                ..Default::default()
            }
            .into(),
            subject_title: self.subject_title.clone(),
            subject_path: self.subject_path.clone(),
            category: self.category.into(),
            text: self.text.clone(),
            status: self.status.into(),
            created_at: ts(self.created_at),
            resolved_at: opt_ts(self.resolved_at),
            ..Default::default()
        }
    }
}

/// The holder of the uploads a report is about, from its transaction until
/// the case it files into has them (`tokuly_admin::ReportEvidence::take_over`).
pub fn report_holder(report_id: Uuid) -> String {
    format!("engagement:report:{report_id}")
}

/// The category of a request; `REPORT_CATEGORY_INVALID` when unset or unknown.
pub(crate) fn requested_category(value: buffa::EnumValue<ReportCategory>) -> AppResult<ReportCategory> {
    match value.as_known() {
        Some(category) if category != ReportCategory::REPORT_CATEGORY_UNSPECIFIED => Ok(category),
        _ => Err(AppError::invalid("REPORT_CATEGORY_INVALID", "choose what is wrong with it")),
    }
}

/// What a reporter is shown of a subject they may no longer see (withdrawn,
/// hidden from them, or behind a block): what it was, never what it said.
pub(crate) fn withheld_title(kind: SubjectType) -> &'static str {
    match kind {
        SubjectType::SUBJECT_TYPE_COMMENT => "コメント",
        SubjectType::SUBJECT_TYPE_CHAT_MESSAGE => "メッセージ",
        SubjectType::SUBJECT_TYPE_USER | SubjectType::SUBJECT_TYPE_REMOTE_ACCOUNT => "アカウント",
        _ => "投稿",
    }
}

/// The category as the admin domain reads it: `SPAM`, `HARASSMENT`, ...
pub(crate) fn category_name(category: ReportCategory) -> &'static str {
    REPORT_CATEGORIES.get((category as usize).wrapping_sub(1)).copied().unwrap_or("OTHER")
}

/// What a reporter says, and sends along, of the subject they report.
pub(crate) struct Filing<'a> {
    pub category: ReportCategory,
    pub text: &'a str,
    pub forward_to_remote: bool,
    /// Uploads for `ASSET_PURPOSE_REPORT_EVIDENCE`: the files of a message that the server cannot read.
    pub evidence: &'a [Uuid],
    /// What such a message, and its edits, say.
    pub openings: Vec<Opening>,
}

/// The most that the openings of one report may say, in bytes: they travel in one event, which the bus
/// drops when it is too large.
const OPENINGS_MAX_BYTES: usize = 256 * 1024;

/// The openings of a request, whatever they say.
pub(crate) fn requested_openings(opened: &[OpenedMessage]) -> AppResult<Vec<Opening>> {
    let said = || opened.iter().map(|message| message.said.as_str());
    ensure!(
        // JSON has none of these as they are, and in an event each takes six bytes.
        said().map(str::len).sum::<usize>() <= OPENINGS_MAX_BYTES && !said().any(|it| it.bytes().any(|b| b < b' ')),
        invalid,
        "OPENED_INVALID",
        "what the message says cannot be taken"
    );
    opened
        .iter()
        .map(|message| {
            let files = message.files.iter().map(|file| Ok((parse_id(&file.asset_id)?, file.key.to_vec())));
            Ok(Opening {
                message_id: parse_id(&message.message_id)?,
                said: message.said.clone(),
                salt: message.salt.to_vec(),
                files: files.collect::<AppResult<_>>()?,
            })
        })
        .collect()
}

/// What a report may bring of what it is about.
const EVIDENCE_PURPOSES: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE];

impl Engagement {
    /// Files a report (`ReportService.CreateReport`). `subject` is what the
    /// reporter received (`SubjectResolver::resolve_for_report`, without
    /// regard to blocks): its title goes to the moderation team only, as
    /// `reported_content`. What is stored with the reporter's copy, and
    /// sent as `subject_title`, is `shown_title`: what they may see now.
    pub(crate) async fn create_report(
        &self,
        reporter_id: Uuid,
        subject: &Subject,
        shown_title: &str,
        Filing { category, text, forward_to_remote, evidence, openings }: Filing<'_>,
    ) -> AppResult<ReportRow> {
        let text = text::report_text(text)?;
        ensure!(
            !subject.is_owned_by(reporter_id),
            precondition,
            "CANNOT_REPORT_OWN",
            "you cannot report yourself or your own content"
        );
        self.core
            .cache
            .rate_limit(limits::ENGAGEMENT_REPORT, reporter_id, self.cfg.reports_per_hour, Duration::from_secs(3600))
            .await?;

        for asset_id in evidence {
            assets::require_ready(&self.core, *asset_id, reporter_id, EVIDENCE_PURPOSES).await?;
        }

        let key = subject.key;
        let mut tx = self.core.db.begin().await?;
        // An account that is erased from here on takes this report with it (`end_about_account`).
        if key.kind == ACCOUNT {
            existing::account(&mut *tx, key.id).await?.ok_or_else(not_found)?;
        }
        // An open report nobody answered for long enough gives way.
        sqlx::query(
            "UPDATE reports SET status = $4, resolved_at = now()
             WHERE reporter_id = $1 AND subject_type = $2 AND subject_id = $3 AND status = $5
               AND created_at < now() - make_interval(days => $6)",
        )
        .bind(reporter_id)
        .bind(key.kind)
        .bind(key.id)
        .bind(SUPERSEDED)
        .bind(SUBMITTED)
        .bind(self.cfg.report_repeat_days.max(0))
        .execute(&mut *tx)
        .await?;
        let report: Option<ReportRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "INSERT INTO reports (reporter_id, subject_type, subject_id, subject_owner_id, subject_title, subject_path, category, text)
             VALUES ($1, $2, $3, existing_account($4), $5, $6, $7, $8)
             ON CONFLICT (reporter_id, subject_type, subject_id) WHERE status = 1 DO NOTHING
             RETURNING {REPORT_COLUMNS}"
        )))
        .bind(reporter_id)
        .bind(key.kind)
        .bind(key.id)
        .bind(subject.owner())
        .bind(shown_title)
        .bind(subject.info.path.as_str())
        .bind(category as i32)
        .bind(&text)
        .fetch_optional(&mut *tx)
        .await?;
        let report = report.ok_or_else(|| {
            AppError::already_exists("ALREADY_REPORTED", "you already reported this; the team is looking into it")
        })?;
        // From here on nothing takes the uploads away, however late the case is opened.
        let holder = report_holder(report.id);
        self.core.subjects.lock_for_report(&mut tx, key.subject_type(), key.id).await?;
        assets::keep_shown_by(&mut tx, key.subject_type(), key.id, &holder).await?;
        if !evidence.is_empty() || !openings.is_empty() {
            ensure!(
                self.core.subjects.is_sealed(&mut tx, key.subject_type(), key.id).await?,
                precondition,
                "EVIDENCE_NOT_TAKEN",
                "the moderation team can look at this itself; a report about it does not bring it"
            );
            for asset_id in evidence {
                assets::hand_in(&mut tx, *asset_id, &holder).await?;
            }
        }
        let mut opened = Vec::with_capacity(openings.len());
        for message in self.core.subjects.check_openings(&mut tx, key.subject_type(), key.id, openings).await? {
            let mut files = Vec::with_capacity(message.files.len());
            for OpenedFile { asset_id, sealed } in message.files {
                let upload_id = match sealed {
                    Some(file) => {
                        Some(assets::open_for_report(&self.core, &mut tx, asset_id, file, reporter_id, &holder).await?)
                    }
                    None => None,
                };
                files.push(ReportedFile { asset_id, upload_id });
            }
            opened.push(ReportedMessage {
                message_id: message.message_id,
                said: message.said,
                check: message.check,
                edit: message.edit,
                files,
            });
        }
        let chat_instructions = self.core.subjects.chat_instructions(&mut tx, key.subject_type(), key.id).await?;
        let original_url = self.core.subjects.original_url(&mut tx, key.subject_type(), key.id).await?;
        let event = ReportCreated {
            report_id: report.id,
            reporter_id,
            subject_type: key.kind,
            subject_id: key.id,
            subject_owner_id: subject.owner(),
            category: category_name(category).to_owned(),
            text,
            subject_title: shown_title.to_owned(),
            subject_path: subject.info.path.clone(),
            reported_content: subject.info.title.clone(),
            original_url,
            chat_instructions,
            opened,
            forward_to_remote,
        };
        events::emit(&mut *tx, REPORT_CREATED, Key::of("report", report.id), Some(reporter_id), &event).await?;
        tx.commit().await?;

        let mut tracked = AnalyticsEvent::new("engagement.report")
            .user(Some(reporter_id))
            .subject("subject", key.id)
            .props(serde_json::json!({ "subject_type": key.kind, "category": event.category }));
        if let Some(owner_id) = subject.owner() {
            tracked = tracked.owner(owner_id);
        }
        self.core.analytics.track(tracked).await;
        Ok(report)
    }

    /// The caller's reports, newest first (`ReportService.ListMyReports`).
    pub(crate) async fn reports_by(
        &self,
        reporter_id: Uuid,
        language: &str,
        page: &Page,
    ) -> AppResult<(Vec<ReportRow>, PageInfo)> {
        let after: Option<Uuid> = page.decode()?;
        let mut rows: Vec<ReportRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "SELECT {REPORT_COLUMNS} FROM reports WHERE reporter_id = $1 AND ($2::uuid IS NULL OR id < $2) ORDER BY id DESC LIMIT $3"
        )))
        .bind(reporter_id)
        .bind(after)
        .bind(page.fetch())
        .fetch_all(&self.core.db)
        .await?;
        let info = page.finish(&mut rows, |row| row.id);
        // The title is what it said then; a warning may be over that by now.
        let subjects = rows.iter().filter_map(|row| Some((row.subject_type, row.subject_id?)));
        let warned = self.core.subjects.behind_warning(subjects, Some(reporter_id)).await?;
        for row in &mut rows {
            if let Some(warning) = row.subject_id.and_then(|id| warned.get(&id)) {
                row.subject_title = warning.pick(language).to_owned();
            }
        }
        Ok((rows, info))
    }

    /// The moderation team decided about these reports. That holds also for
    /// one whose account was erased before the decision arrived here.
    pub(crate) async fn resolve_reports(&self, report_ids: &[Uuid], action_taken: bool) -> AppResult<u64> {
        let resolved =
            sqlx::query("UPDATE reports SET status = $2, resolved_at = now() WHERE id = ANY($1) AND status = ANY($3)")
                .bind(report_ids)
                .bind(if action_taken { ACTION_TAKEN } else { NO_ACTION })
                .bind([SUBMITTED, ACCOUNT_DELETED])
                .execute(&self.core.db)
                .await?;
        Ok(resolved.rows_affected())
    }
}

/// An account's erasure ends the reports about it: they no longer say which
/// account it was, and those that were open are closed as nobody's decision.
/// The admin domain ends its cases the same way and tells the reporters.
pub(crate) async fn end_about_account(conn: &mut sqlx::PgConnection, user_id: Uuid) -> AppResult<()> {
    sqlx::query(
        "UPDATE reports
         SET subject_id = NULL, subject_owner_id = NULL, subject_title = '', subject_path = '',
             status = CASE WHEN status = $3 THEN $4 ELSE status END, resolved_at = COALESCE(resolved_at, now())
         WHERE subject_type = $1 AND subject_id = $2",
    )
    .bind(ACCOUNT)
    .bind(user_id)
    .bind(SUBMITTED)
    .bind(ACCOUNT_DELETED)
    .execute(conn)
    .await?;
    Ok(())
}

/// The content was taken down: every open report about it led to action.
pub(crate) async fn resolve_for_subject(conn: &mut sqlx::PgConnection, key: SubjectKey) -> AppResult<u64> {
    let resolved = sqlx::query(
        "UPDATE reports SET status = $3, resolved_at = now() WHERE subject_type = $1 AND subject_id = $2 AND status = $4",
    )
    .bind(key.kind)
    .bind(key.id)
    .bind(ACTION_TAKEN)
    .bind(SUBMITTED)
    .execute(conn)
    .await?;
    Ok(resolved.rows_affected())
}

/// The message is over for its readers: a reporter's own copy keeps none of its
/// text either. (What names other content is no more than its title.)
pub(crate) async fn withhold_message(conn: &mut sqlx::PgConnection, key: SubjectKey) -> AppResult<()> {
    let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    if key.kind != kind as i32 {
        return Ok(());
    }
    sqlx::query("UPDATE reports SET subject_title = $3 WHERE subject_type = $1 AND subject_id = $2")
        .bind(key.kind)
        .bind(key.id)
        .bind(withheld_title(kind))
        .execute(conn)
        .await?;
    Ok(())
}

/// Reporters asked in turn by [`Engagement::resolve_reported_subject`].
const REPORTERS_ASKED: i64 = 20;

impl Engagement {
    /// A reported subject as the moderation team may see it while working
    /// its case: the way the owning domain answers the people who reported
    /// it (`SubjectResolver::resolve_for_report`), so content the normal
    /// lookup now refuses to the moderator — a video made private, a
    /// comment hidden after the report — still resolves. It asks as each
    /// reporter in turn, latest report first (at most 20), and returns the
    /// first answer; its `title` is the moderators' view (for content edited
    /// or withdrawn since, every version).
    ///
    /// `None` when nobody reported the subject, when it resolves for none of
    /// its reporters, or when `staff_id` is a party to it (its owner, or one
    /// of its reporters): staff powers are not for one's own cases.
    ///
    /// For the admin domain's case view only, which the server wires to it.
    /// No RPC of this domain calls it, and nothing else may show its answer:
    /// it reveals content its owner hid from everyone else.
    pub async fn resolve_reported_subject(
        &self,
        staff_id: Uuid,
        subject_type: SubjectType,
        subject_id: Uuid,
    ) -> AppResult<Option<SubjectInfo>> {
        let kind = subject_type as i32;
        let party: bool = sqlx::query_scalar(
            "SELECT EXISTS (
                 SELECT 1 FROM reports
                 WHERE subject_type = $1 AND subject_id = $2 AND (reporter_id = $3 OR subject_owner_id = $3)
             )",
        )
        .bind(kind)
        .bind(subject_id)
        .bind(staff_id)
        .fetch_one(&self.core.db)
        .await?;
        if party {
            return Ok(None);
        }
        let reporters: Vec<Uuid> = sqlx::query_scalar(
            "SELECT reporter_id FROM reports WHERE subject_type = $1 AND subject_id = $2
             GROUP BY reporter_id ORDER BY max(created_at) DESC, reporter_id LIMIT $3",
        )
        .bind(kind)
        .bind(subject_id)
        .bind(REPORTERS_ASKED)
        .fetch_all(&self.core.db)
        .await?;
        for reporter_id in reporters {
            match self.core.subjects.resolve_for_report(subject_type, &subject_id.to_string(), Some(reporter_id)).await
            {
                // Owned by the moderator since (a channel changed hands): theirs, not a case to work.
                Ok(info) if info.owner_id == staff_id => return Ok(None),
                Ok(info) => return Ok(Some(info)),
                Err(error) if error.is_not_found() => continue,
                Err(error) => return Err(error),
            }
        }
        Ok(None)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn categories_travel_under_the_names_the_admin_domain_knows() {
        let names: Vec<&str> = [
            ReportCategory::REPORT_CATEGORY_SPAM,
            ReportCategory::REPORT_CATEGORY_HARASSMENT,
            ReportCategory::REPORT_CATEGORY_HATE,
            ReportCategory::REPORT_CATEGORY_SEXUAL,
            ReportCategory::REPORT_CATEGORY_VIOLENCE,
            ReportCategory::REPORT_CATEGORY_SELF_HARM,
            ReportCategory::REPORT_CATEGORY_ILLEGAL,
            ReportCategory::REPORT_CATEGORY_IMPERSONATION,
            ReportCategory::REPORT_CATEGORY_COPYRIGHT,
            ReportCategory::REPORT_CATEGORY_OTHER,
        ]
        .into_iter()
        .map(category_name)
        .collect();
        assert_eq!(names, REPORT_CATEGORIES);
        assert_eq!(category_name(ReportCategory::REPORT_CATEGORY_UNSPECIFIED), "OTHER");
    }

    #[test]
    fn a_report_needs_a_known_category() {
        assert_eq!(
            requested_category(ReportCategory::REPORT_CATEGORY_HATE.into()).unwrap(),
            ReportCategory::REPORT_CATEGORY_HATE
        );
        assert_eq!(
            requested_category(ReportCategory::REPORT_CATEGORY_UNSPECIFIED.into()).unwrap_err().reason,
            "REPORT_CATEGORY_INVALID"
        );
        assert_eq!(requested_category(buffa::EnumValue::from(77)).unwrap_err().reason, "REPORT_CATEGORY_INVALID");
    }
}
