//! Cases that nobody had to report: the media domain screens uploads
//! (`docs/domains/media.md`, "Screening") and asks for a case about the
//! upload itself (`SUBJECT_TYPE_UPLOAD`) when it finds something.
//!
//! Such a case has no reporter: it is marked `automatic`. It is worked like
//! any other. Removing the upload is the ordinary takedown; every other
//! decision releases it ([`CONTENT_RELEASED`]). The owner of an upload that
//! is withheld, or that cannot be shown to everyone for now, is told so, and told
//! the outcome, in the same words whoever they are and whatever was found.
use sqlx::PgConnection;
use tokuly_core::{
    events::{self as core_events, Event},
    outbound,
    prelude::*,
};
use tokuly_proto::{
    admin::{AppealOutcome, ModerationActionKind},
    common::SubjectType,
};

use crate::{
    Admin,
    actions::{ActionRow, NewAction, action_columns},
    appeals::{Answer, AnsweredAppeal},
    cases::CaseRow,
    events::{ASSET_FLAGGED, AssetFlagged, CONTENT_RELEASED, ContentReleased},
    notices,
    resolution::Resolution,
    staff::Staff,
};

const HOLD: ModerationActionKind = ModerationActionKind::MODERATION_ACTION_KIND_HOLD;
const UPLOAD: i32 = SubjectType::SUBJECT_TYPE_UPLOAD as i32;

/// The report category of what is on the list of known hashes.
pub(crate) const KNOWN: &str = "ILLEGAL";

/// The report category a finding is filed under.
fn category(flagged: &AssetFlagged) -> &'static str {
    if flagged.matched {
        KNOWN
    } else if flagged.violence > flagged.sexual {
        "VIOLENCE"
    } else {
        "SEXUAL"
    }
}

impl Admin {
    /// [`ASSET_FLAGGED`]: opens the case. Media asks once per upload; a
    /// redelivered event changes nothing.
    pub(crate) async fn on_asset_flagged(&self, event: &Event) -> AppResult<()> {
        debug_assert_eq!(event.topic, ASSET_FLAGGED);
        let flagged: AssetFlagged = event.data()?;
        if flagged.evidence {
            return self.known_evidence(flagged.asset_id).await;
        }
        let (owner_id, owner_hidden) = match flagged.owner_id {
            Some(owner_id) => (Some(owner_id), false),
            None => {
                let hidden = self.hidden_owner(UPLOAD, flagged.asset_id).await?;
                (hidden, hidden.is_some())
            }
        };
        let mut tx = self.core.db.begin().await?;
        // The event is the case's ID, so a delivery that comes twice, also
        // after the case was decided, opens nothing. One that is open keeps its
        // owner, and whether it hides them.
        let case: Option<(Uuid, Option<Uuid>, bool)> = sqlx::query_as(
            "INSERT INTO moderation_cases (id, subject_type, subject_id, subject_owner_id, owner_hidden, categories, last_reported_at, automatic, urgent, upload_held, upload_refused)
             SELECT $1, $2, $3, (SELECT id FROM users WHERE id = $4 AND deleted_at IS NULL), $5, ARRAY[$6], $7, true, $8, $9, $10
             WHERE NOT EXISTS (SELECT 1 FROM moderation_cases WHERE id = $1)
             ON CONFLICT (subject_type, subject_id) WHERE status = 'open' DO UPDATE SET
                 urgent      = moderation_cases.urgent OR EXCLUDED.urgent,
                 upload_held = moderation_cases.upload_held OR EXCLUDED.upload_held,
                 upload_refused = moderation_cases.upload_refused OR EXCLUDED.upload_refused,
                 categories  = CASE WHEN $6 = ANY(moderation_cases.categories) THEN moderation_cases.categories
                                    ELSE array_append(moderation_cases.categories, $6) END
             RETURNING id, subject_owner_id, owner_hidden",
        )
        .bind(event.id)
        .bind(UPLOAD)
        .bind(flagged.asset_id)
        .bind(owner_id)
        .bind(owner_hidden)
        .bind(category(&flagged))
        .bind(event.occurred_at)
        .bind(flagged.matched)
        .bind(flagged.held)
        .bind(flagged.refused)
        .fetch_optional(&mut *tx)
        .await?;
        let Some((case_id, owner_id, owner_hidden)) = case else { return Ok(()) };
        self.hold_evidence(&mut tx, case_id, UPLOAD, flagged.asset_id).await?;
        let subject = (UPLOAD, flagged.asset_id);
        let notice = match owner_id {
            Some(owner_id) if flagged.held => self
                .record_hold(&mut tx, case_id, owner_id, owner_hidden, flagged.asset_id)
                .await?
                .map(|hold| notices::content_held(owner_id, hold, subject)),
            Some(owner_id) if flagged.refused => Some(notices::content_not_open_yet(owner_id, subject)),
            _ => None,
        };
        if let Some(notice) = notice {
            outbound::notify(&mut *tx, &notice).await?;
        }
        tx.commit().await?;
        tracing::info!(%case_id, held = flagged.held, refused = flagged.refused, "screening opened a moderation case");
        Ok(())
    }

    /// Puts the withholding on the moderation log, as a decision the owner can
    /// appeal like any other. Once per case: `None` when it is there already.
    async fn record_hold(
        &self,
        conn: &mut PgConnection,
        case_id: Uuid,
        owner_id: Uuid,
        owner_hidden: bool,
        asset_id: Uuid,
    ) -> AppResult<Option<Uuid>> {
        let recorded: bool =
            sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM moderation_actions WHERE case_id = $1 AND kind = $2)")
                .bind(case_id)
                .bind(HOLD as i32)
                .fetch_one(&mut *conn)
                .await?;
        if recorded {
            return Ok(None);
        }
        let hold = NewAction::new(HOLD, None)
            .target(Some(owner_id))
            .hidden_target(owner_hidden)
            .case(Some(case_id))
            .subject(UPLOAD, asset_id, "")
            .appealable(self.cfg.moderation_appeal_days)
            .insert(conn)
            .await?;
        Ok(Some(hold.id))
    }

    /// Ends the withholding of a case that is being resolved: undone where the
    /// upload is released, and in either case nothing to appeal any more. An
    /// open appeal against it is answered by the resolution, whichever way
    /// that came about.
    pub(crate) async fn settle_hold(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        case: &CaseRow,
        resolution: &Resolution,
    ) -> AppResult<Option<AnsweredAppeal>> {
        let hold: Option<ActionRow> = sqlx::query_as(concat!(
            "UPDATE moderation_actions SET appeal_days = NULL,
                    undone_at = CASE WHEN $3 THEN NULL ELSE now() END, undone_by = CASE WHEN $3 THEN NULL ELSE $4 END
             WHERE case_id = $1 AND kind = $2 AND undone_at IS NULL RETURNING ",
            action_columns!()
        ))
        .bind(case.id)
        .bind(HOLD as i32)
        .bind(resolution.remove_content)
        .bind(staff.id)
        .fetch_optional(&mut *conn)
        .await?;
        let Some(hold) = hold else { return Ok(None) };
        let answer = Answer {
            outcome: if resolution.remove_content {
                AppealOutcome::APPEAL_OUTCOME_UPHELD
            } else {
                AppealOutcome::APPEAL_OUTCOME_REVERSED
            },
            answer: &resolution.reason,
            note: &resolution.note,
            content: notices::Content::Back,
            replacement: None,
        };
        self.record_answer(conn, staff, &hold, answer).await
    }

    /// A case about an upload was decided without removing it: media shows
    /// it again, and its owner is told if they were told that it is reviewed
    /// (`tell`: not when the answer to an appeal has just said so).
    pub(crate) async fn release_upload(
        &self,
        conn: &mut PgConnection,
        staff_id: Uuid,
        case: &CaseRow,
        tell: bool,
    ) -> AppResult<()> {
        if case.subject_type != UPLOAD {
            return Ok(());
        }
        let released = ContentReleased { subject_type: UPLOAD, subject_id: case.subject_id };
        core_events::emit(
            &mut *conn,
            CONTENT_RELEASED,
            Key::of("subject", released.subject_id),
            Some(staff_id),
            &released,
        )
        .await?;
        let subject = (UPLOAD, case.subject_id);
        let notice = match case.subject_owner_id.filter(|_| tell) {
            Some(owner_id) if case.upload_held => Some(notices::content_released(owner_id, subject)),
            Some(owner_id) if case.upload_refused => Some(notices::content_open_now(owner_id, subject)),
            _ => None,
        };
        if let Some(notice) = notice {
            outbound::notify(&mut *conn, &notice).await?;
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_finding_is_filed_under_what_was_found() {
        let flagged = |matched, sexual, violence| AssetFlagged {
            asset_id: Uuid::nil(),
            owner_id: None,
            matched,
            held: true,
            refused: false,
            evidence: false,
            sexual,
            violence,
        };
        assert_eq!(category(&flagged(true, None, None)), "ILLEGAL");
        assert_eq!(category(&flagged(false, Some(0.9), Some(0.1))), "SEXUAL");
        assert_eq!(category(&flagged(false, Some(0.1), Some(0.9))), "VIOLENCE");
    }
}
