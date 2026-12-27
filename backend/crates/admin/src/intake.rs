//! Report intake: turns `engagement.report.created` events into the
//! moderation queue.
use tokuly_core::{events::Event, prelude::*, text::shorten};

use crate::{Admin, cases::normalize_category, chat_instructions, events::ReportCreated};

/// Stored lengths are bounded here because the payload comes from another
/// domain whose own limits may change.
const REPORT_TEXT_MAX_CHARS: usize = 2000;
const SUBJECT_TITLE_MAX_CHARS: usize = 300;
const SUBJECT_PATH_MAX_CHARS: usize = 500;
/// Longer, an address is left out: cut short, it leads elsewhere.
const ORIGINAL_URL_MAX_CHARS: usize = 2000;
/// All of the longest message with all its kept versions (`tokuly_chat::subjects`): once the message is gone, this is
/// the only place where its text is.
const REPORTED_CONTENT_MAX_CHARS: usize = 100_000;

impl Admin {
    /// Files a report into the open case of its subject, opening one when
    /// there is none. Idempotent on the report ID, so redelivered events do
    /// not inflate the report count.
    pub(crate) async fn on_report_created(&self, event: &Event) -> AppResult<()> {
        let report: ReportCreated = event.data()?;
        let category = normalize_category(&report.category);
        let title = shorten(report.subject_title.trim(), SUBJECT_TITLE_MAX_CHARS);
        let path = shorten(report.subject_path.trim(), SUBJECT_PATH_MAX_CHARS);
        let original_url = report
            .original_url
            .as_deref()
            .filter(|url| url.chars().count() <= ORIGINAL_URL_MAX_CHARS)
            .unwrap_or_default();
        let content = shorten(report.reported_content.trim(), REPORTED_CONTENT_MAX_CHARS);

        // Content that hides its author is reported without an owner; whoever
        // keeps it says who answers for it. Asked before the transaction, so
        // this handler never waits for a second connection while holding one.
        let (owner_id, owner_hidden) = match report.subject_owner_id.filter(|owner_id| !owner_id.is_nil()) {
            Some(owner_id) => (Some(owner_id), false),
            None => {
                let hidden = self.hidden_owner(report.subject_type, report.subject_id).await?;
                (hidden, hidden.is_some())
            }
        };

        let mut tx = self.core.db.begin().await?;
        let known: bool = sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM moderation_reports WHERE id = $1)")
            .bind(report.report_id)
            .fetch_one(&mut *tx)
            .await?;
        if known {
            return Ok(());
        }
        // Owner and reporter are looked up rather than trusted, so an event
        // about an account that has since been erased still files cleanly.
        // Whose the subject is and whether the case hides them are one: the report
        // gives an open case both or neither (`theirs`). It does when the case
        // knew nobody. It never puts one person in the place of another where
        // either is hidden: what was reported before was not theirs.
        // By name, what was handed on is its new owner's.
        let case_id: Uuid = sqlx::query_scalar(
            "INSERT INTO moderation_cases (subject_type, subject_id, subject_owner_id, subject_title, subject_path, report_count, categories, last_reported_at, owner_hidden, reported_content, original_url)
             VALUES ($1, $2, (SELECT id FROM users WHERE id = $3 AND deleted_at IS NULL), $4, $5, 1, ARRAY[$6], $7, $8, $9, $10)
             ON CONFLICT (subject_type, subject_id) WHERE status = 'open' DO UPDATE SET
                 report_count     = moderation_cases.report_count + 1,
                 categories       = CASE WHEN $6 = ANY(moderation_cases.categories) THEN moderation_cases.categories
                                         ELSE array_append(moderation_cases.categories, $6) END,
                 last_reported_at = greatest(moderation_cases.last_reported_at, EXCLUDED.last_reported_at),
                 (subject_owner_id, owner_hidden) = (
                     SELECT CASE WHEN theirs THEN EXCLUDED.subject_owner_id ELSE moderation_cases.subject_owner_id END,
                            CASE WHEN theirs THEN EXCLUDED.owner_hidden ELSE moderation_cases.owner_hidden END
                     FROM (SELECT CASE WHEN moderation_cases.subject_owner_id IS NULL
                                       THEN EXCLUDED.subject_owner_id IS NOT NULL OR EXCLUDED.owner_hidden
                                       ELSE EXCLUDED.subject_owner_id IS NOT NULL
                                            AND NOT (EXCLUDED.owner_hidden OR moderation_cases.owner_hidden) END AS theirs) o),
                 subject_title    = CASE WHEN EXCLUDED.subject_title <> '' THEN EXCLUDED.subject_title ELSE moderation_cases.subject_title END,
                 subject_path     = CASE WHEN EXCLUDED.subject_path <> '' THEN EXCLUDED.subject_path ELSE moderation_cases.subject_path END,
                 reported_content = CASE WHEN EXCLUDED.reported_content <> '' THEN EXCLUDED.reported_content ELSE moderation_cases.reported_content END,
                 original_url     = CASE WHEN EXCLUDED.original_url <> '' THEN EXCLUDED.original_url ELSE moderation_cases.original_url END
             RETURNING id",
        )
        .bind(report.subject_type)
        .bind(report.subject_id)
        .bind(owner_id)
        .bind(&title)
        .bind(&path)
        .bind(category)
        .bind(event.occurred_at)
        .bind(owner_hidden)
        .bind(&content)
        .bind(original_url)
        .fetch_one(&mut *tx)
        .await?;
        let filed = sqlx::query(
            "INSERT INTO moderation_reports (id, case_id, reporter_id, category, text, created_at)
             VALUES ($1, $2, (SELECT id FROM users WHERE id = $3 AND deleted_at IS NULL), $4, $5, $6)
             ON CONFLICT (id) DO NOTHING",
        )
        .bind(report.report_id)
        .bind(case_id)
        .bind(report.reporter_id)
        .bind(category)
        .bind(shorten(report.text.trim(), REPORT_TEXT_MAX_CHARS))
        .bind(event.occurred_at)
        .execute(&mut *tx)
        .await?;
        if filed.rows_affected() == 0 {
            // A concurrent delivery of the same event won the race; dropping
            // the transaction undoes our increment of the report count.
            return Ok(());
        }
        if let Some(instructions) = &report.chat_instructions {
            chat_instructions::keep(&mut tx, case_id, instructions).await?;
        }
        // From now on an unsend or an edit does not take the uploads with it.
        // One that was faster than this handler did not either: the report held them.
        self.take_over_evidence(&mut tx, case_id, report.report_id).await?;
        self.hold_evidence(&mut tx, case_id, report.subject_type, report.subject_id).await?;
        tx.commit().await?;
        Ok(())
    }
}
