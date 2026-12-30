//! Keeping what was reported.
//!
//! A report quotes its subject, but the uploads in it (the photo in a chat
//! message, the file in a post) belong to the domain that keeps the content,
//! and media collects an upload nothing holds any more. Without a hold of
//! its own, a sender who unsends a reported message takes the photo with it
//! two days later, and the case has nothing left to judge.
//!
//! So a report about content that can go at any moment holds its uploads from
//! the transaction it is sent in (`SubjectResolver::lock_for_report`), however
//! long its way to the queue takes. The case takes them over when the report
//! files into it ([`ReportEvidence::take_over`]), and holds what the subject
//! has then, under the holder `admin:case:<case id>`. It lets go
//! `TOKULY_MODERATION_EVIDENCE_DAYS` after the case is resolved (a reopened
//! case keeps them). This domain may not depend on media or on the content
//! domains, so the server hands in the lookup ([`ReportEvidence`]); without
//! one nothing is held. A takedown still deletes the uploads: media drops
//! the holds of an upload it deletes on a domain's authority, except of one
//! that is on the list of known hashes, which stays withheld until the case
//! lets go of it.
use std::sync::Arc;

use async_trait::async_trait;
use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{
    jobs::Turns,
    prelude::*,
    staff_looks::{LookKind, SiteRole},
    takedown::{HandedOver, Taken},
};
use tokuly_proto::{
    admin::{CaseUpload, ModerationActionKind, ViewCaseUploadResponse},
    common::SubjectType,
};

use crate::{Admin, cases::CaseRow, screening::KNOWN, staff::Staff};

/// Holds and releases the uploads of reported content.
#[async_trait]
pub trait ReportEvidence: Send + Sync + 'static {
    /// Holds every upload the subject has now under `holder`, so that it
    /// outlives the subject being edited, unsent or deleted by its owner.
    /// Runs on the transaction that files the report; idempotent. Subject
    /// types the implementation does not know hold nothing.
    async fn hold(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        holder: &str,
    ) -> AppResult<()>;

    /// Has `holder` keep what the report kept since it was sent
    /// (`SubjectResolver::lock_for_report`), whatever became of the subject
    /// meanwhile. On the transaction that files the report.
    async fn take_over(&self, conn: &mut PgConnection, report_id: Uuid, holder: &str) -> AppResult<()>;

    /// Whether something that reporters handed in, which `holder` keeps, is on
    /// the operator's list of known hashes.
    async fn known_handed_in(&self, _conn: &mut PgConnection, _holder: &str) -> AppResult<bool> {
        Ok(false)
    }

    /// The cases that keep this upload.
    async fn cases_keeping(&self, _conn: &mut PgConnection, _asset_id: Uuid) -> AppResult<Vec<Uuid>> {
        Ok(Vec::new())
    }

    /// Keeps the uploads of content that is being taken down, where nobody sees
    /// them, until `admin.content.restored` or `admin.content.expunged` says
    /// how the takedown `action_id` ended: those the `used_by` holders have,
    /// and `upload` where that is what is taken down. Runs on the transaction
    /// that decides it, before anything lets go of them.
    async fn keep_taken_down(
        &self,
        _conn: &mut PgConnection,
        _action_id: Uuid,
        _used_by: &[String],
        _upload: Option<Uuid>,
    ) -> AppResult<()> {
        Ok(())
    }

    /// What one takedown handed to another: the uploads go with it. On the
    /// transaction that decides about either.
    async fn hand_taken_down_over(&self, _conn: &mut PgConnection, _handed: &HandedOver) -> AppResult<()> {
        Ok(())
    }

    /// Lets go of everything `holder` holds.
    async fn release(&self, conn: &mut PgConnection, holder: &str) -> AppResult<()>;

    /// The uploads of the subject, those `holder` holds and those kept of the
    /// `takedowns` ([`Self::keep_taken_down`]), for `staff_id`
    /// working the case, and what screening found; where a content domain lets
    /// site moderation into what shows an upload, it opens with their `role`. Without URLs: those are
    /// given by [`Self::view_upload`].
    async fn uploads(
        &self,
        _staff_id: Uuid,
        _role: &SiteRole,
        _subject_type: SubjectType,
        _subject_id: Uuid,
        _holder: &str,
        _takedowns: &[Uuid],
    ) -> AppResult<Vec<CaseUpload>> {
        Ok(Vec::new())
    }

    /// One of [`Self::uploads`] with URLs that work for a moderator, also
    /// while it is withheld. `None` when it is not one of them.
    async fn view_upload(
        &self,
        _subject_type: SubjectType,
        _subject_id: Uuid,
        _holder: &str,
        _takedowns: &[Uuid],
        _asset_id: Uuid,
    ) -> AppResult<Option<ViewCaseUploadResponse>> {
        Ok(None)
    }

    /// Whether the operator switched the screening of uploads off.
    fn screening_off(&self) -> bool {
        false
    }

    /// Since when uploads wait for a screening that does not come.
    async fn screening_stalled_since(&self) -> AppResult<Option<Time>> {
        Ok(None)
    }
}

/// The holder string of a case's evidence.
pub(crate) fn case_holder(case_id: Uuid) -> String {
    format!("admin:case:{case_id}")
}

/// What reporters handed in with these cases is known to be illegal: they go before the others.
async fn known_in(conn: &mut PgConnection, cases: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "UPDATE moderation_cases SET urgent = true,
                categories = CASE WHEN $2 = ANY(categories) THEN categories ELSE array_append(categories, $2) END
         WHERE id = ANY($1)",
    )
    .bind(cases)
    .bind(KNOWN)
    .execute(conn)
    .await?;
    Ok(())
}

impl Admin {
    /// Hands in the lookup that holds the uploads of reported content (see
    /// [`ReportEvidence`]). Call once at startup; a second call is ignored.
    pub fn set_report_evidence(&self, evidence: Arc<dyn ReportEvidence>) {
        let _ = self.evidence.set(evidence);
    }

    /// Holds the subject's uploads for `case_id`, on the transaction filing
    /// a report into it.
    pub(crate) async fn hold_evidence(
        &self,
        conn: &mut PgConnection,
        case_id: Uuid,
        subject_type: i32,
        subject_id: Uuid,
    ) -> AppResult<()> {
        let (Some(evidence), Some(subject_type)) =
            (self.evidence.get(), buffa::EnumValue::<SubjectType>::from(subject_type).as_known())
        else {
            return Ok(());
        };
        evidence.hold(&mut *conn, subject_type, subject_id, &case_holder(case_id)).await?;
        sqlx::query("UPDATE moderation_cases SET evidence_held = true WHERE id = $1 AND NOT evidence_held")
            .bind(case_id)
            .execute(&mut *conn)
            .await?;
        Ok(())
    }

    /// Moves to the case what one of its reports holds, on the transaction
    /// filing it.
    pub(crate) async fn take_over_evidence(
        &self,
        conn: &mut PgConnection,
        case_id: Uuid,
        report_id: Uuid,
    ) -> AppResult<()> {
        let Some(evidence) = self.evidence.get() else { return Ok(()) };
        let holder = case_holder(case_id);
        evidence.take_over(&mut *conn, report_id, &holder).await?;
        // Screening was faster than the queue.
        if evidence.known_handed_in(&mut *conn, &holder).await? {
            known_in(conn, &[case_id]).await?;
        }
        Ok(())
    }

    /// Screening found a file that came with a report on the list of known
    /// hashes. One whose report is not filed yet has no case: filing it asks
    /// ([`Self::take_over_evidence`]), and both lock the upload.
    pub(crate) async fn known_evidence(&self, asset_id: Uuid) -> AppResult<()> {
        let Some(evidence) = self.evidence.get() else { return Ok(()) };
        let mut tx = self.core.db.begin().await?;
        let cases = evidence.cases_keeping(&mut tx, asset_id).await?;
        known_in(&mut tx, &cases).await?;
        tx.commit().await?;
        Ok(())
    }

    /// The uploads of a case, for a moderator who may look at it.
    pub(crate) async fn case_uploads(&self, staff: &Staff, case: &CaseRow) -> AppResult<Vec<CaseUpload>> {
        let (Some(evidence), Some(subject_type), Some(subject_id)) =
            (self.evidence.get(), buffa::EnumValue::<SubjectType>::from(case.subject_type).as_known(), case.subject_id)
        else {
            return Ok(Vec::new());
        };
        let takedowns = self.takedowns_of(case).await?;
        let role = staff.site_role(&self.core.staff_looks);
        evidence.uploads(staff.id, &role, subject_type, subject_id, &case_holder(case.id), &takedowns).await
    }

    /// The takedowns that resolved the case.
    async fn takedowns_of(&self, case: &CaseRow) -> AppResult<Vec<Uuid>> {
        Ok(sqlx::query_scalar("SELECT id FROM moderation_actions WHERE case_id = $1 AND kind = $2")
            .bind(case.id)
            .bind(ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT as i32)
            .fetch_all(&self.core.db)
            .await?)
    }

    /// Keeps the uploads of content that is being taken down
    /// ([`ReportEvidence::keep_taken_down`]), after what changed hands with it.
    pub(crate) async fn keep_uploads(&self, conn: &mut PgConnection, taken: &Taken) -> AppResult<()> {
        for handed in &taken.handed_over {
            self.follow(&mut *conn, handed).await?;
        }
        let Some(evidence) = self.evidence.get() else { return Ok(()) };
        let (subject_type, subject_id) = taken.subject;
        let upload = (subject_type == SubjectType::SUBJECT_TYPE_UPLOAD as i32).then_some(subject_id);
        evidence.keep_taken_down(conn, taken.id, &taken.holders, upload).await
    }

    /// Has the uploads follow what one takedown handed to another
    /// ([`ReportEvidence::hand_taken_down_over`]).
    pub(crate) async fn hand_uploads_over(&self, conn: &mut PgConnection, handed: &HandedOver) -> AppResult<()> {
        match self.evidence.get() {
            Some(evidence) => evidence.hand_taken_down_over(conn, handed).await,
            None => Ok(()),
        }
    }

    /// One upload of a case with URLs, on record before it is given out.
    pub(crate) async fn view_case_upload(
        &self,
        ctx: &RequestContext,
        case: &CaseRow,
        asset_id: Uuid,
    ) -> AppResult<ViewCaseUploadResponse> {
        let subject_type = buffa::EnumValue::<SubjectType>::from(case.subject_type).as_known();
        let found = match (self.evidence.get(), subject_type, case.subject_id) {
            (Some(evidence), Some(subject_type), Some(subject_id)) => {
                let takedowns = self.takedowns_of(case).await?;
                evidence.view_upload(subject_type, subject_id, &case_holder(case.id), &takedowns, asset_id).await?
            }
            _ => None,
        };
        let found = found.or_not_found("CASE_UPLOAD_NOT_FOUND", "this upload is not one of the case, or it is gone")?;
        let look = case.look(LookKind::CaseUpload).part(serde_json::json!({ "asset_id": asset_id }));
        self.core.staff_looks.record(ctx, look).await?;
        Ok(found)
    }

    pub(crate) fn screening_off(&self) -> bool {
        self.evidence.get().is_some_and(|evidence| evidence.screening_off())
    }

    pub(crate) async fn screening_stalled_since(&self) -> AppResult<Option<Time>> {
        match self.evidence.get() {
            Some(evidence) => evidence.screening_stalled_since().await,
            None => Ok(None),
        }
    }

    /// Lets go of the evidence of cases resolved more than
    /// `TOKULY_MODERATION_EVIDENCE_DAYS` ago. Returns how many cases let go.
    /// Safe to run from several workers at once.
    pub async fn release_due_evidence(&self) -> AppResult<u64> {
        let Some(evidence) = self.evidence.get() else {
            return Ok(0);
        };
        let due: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moderation_cases
             WHERE evidence_held AND status = 'resolved' AND resolved_at < now() - make_interval(days => $1)
             ORDER BY resolved_at",
        )
        .bind(self.cfg.moderation_evidence_days)
        .fetch_all(&self.core.db)
        .await?;
        let mut released = 0;
        let mut turns = Turns::new("releasing the evidence of a case");
        for case_id in due {
            let went = self.release_evidence_of(evidence, case_id).await;
            released += u64::from(turns.took(case_id, went).unwrap_or(false));
        }
        turns.end().map(|()| released)
    }

    async fn release_evidence_of(&self, evidence: &Arc<dyn ReportEvidence>, case_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        // Re-checked on the row: a reopened case, or another worker, wins.
        let still_due: bool = sqlx::query_scalar(
            "UPDATE moderation_cases SET evidence_held = false
             WHERE id = $1 AND evidence_held AND status = 'resolved' AND resolved_at < now() - make_interval(days => $2)
             RETURNING true",
        )
        .bind(case_id)
        .bind(self.cfg.moderation_evidence_days)
        .fetch_optional(&mut *tx)
        .await?
        .unwrap_or(false);
        if !still_due {
            return Ok(false);
        }
        evidence.release(&mut tx, &case_holder(case_id)).await?;
        // What was said in a secret talk is here for the case only, like its files.
        sqlx::query("UPDATE moderation_reports SET opened = NULL WHERE case_id = $1 AND opened IS NOT NULL")
            .bind(case_id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(true)
    }
}
