//! `ModerationService`: the reports queue. Every RPC needs the `moderator` role.
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind, at_nobody},
};
use tokuly_proto::admin::*;

use crate::{
    Admin,
    actions::ActionFilter,
    audit::Audit,
    cases::{CaseFilter, CaseRow, NoteRow, account_deleted, case_columns, category_to_str, note_to_proto},
    first_page,
    resolution::Resolution,
    staff::{NOTE_MAX_CHARS, Staff, note_text, reason_text},
};

/// Reports included with `GetCase`; the rest is paged through `ListCaseReports`.
const CASE_PREVIEW_REPORTS: i64 = 20;
/// Moderation log entries included with `GetCase`.
const CASE_ACTIONS_LIMIT: i64 = 50;

impl Admin {
    /// Whether the account may be assigned cases: an active moderator or admin.
    async fn is_moderator(&self, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM users WHERE id = $1 AND deleted_at IS NULL AND banned_at IS NULL AND roles && ARRAY['admin', 'moderator'])",
        )
        .bind(user_id)
        .fetch_one(&self.core.db)
        .await?)
    }

    /// Refuses a staff member the case is about (their content or their
    /// account): they must not learn who reported them or what staff noted,
    /// nor steer the case.
    fn refuse_own_case(staff: &Staff, case: &CaseRow) -> AppResult<()> {
        ensure!(
            !case.is_about(staff.id),
            denied,
            "CONFLICT_OF_INTEREST",
            "this case is about you; another moderator has to handle it"
        );
        Ok(())
    }

    /// The reported account of a case about one, or `NOT_AN_ACCOUNT`;
    /// `CASE_ACCOUNT_DELETED` once it is erased.
    pub(crate) fn account_to_look_into(&self, case: &CaseRow) -> AppResult<Uuid> {
        ensure!(case.is_about_account(), invalid, "NOT_AN_ACCOUNT", "this case is about content, not an account");
        Ok(case.subject_to_act_on()?.1)
    }

    /// Whether `staff` may look at what the account of `case` shows nobody.
    pub(crate) async fn may_look_into(&self, staff: &Staff, case: &CaseRow) -> AppResult<()> {
        // A moderator who is the reported account takes no look past its audiences.
        Self::refuse_own_case(staff, case)?;
        // Nor one who reported it: filing a report must not open anyone's
        // account to the reporter.
        let reported_it: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM moderation_reports WHERE case_id = $1 AND reporter_id = $2)",
        )
        .bind(case.id)
        .bind(staff.id)
        .fetch_one(&self.core.db)
        .await?;
        ensure!(
            !reported_it,
            denied,
            "CONFLICT_OF_INTEREST",
            "you reported this account; another moderator has to look"
        );
        ensure!(case.is_open(), precondition, "CASE_CLOSED", "the case is resolved; reopen it to look again");
        Ok(())
    }
}

#[protovalidate_buffa::connect_impl]
impl ModerationService for Admin {
    async fn list_cases(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListCasesRequest>,
    ) -> ServiceResult<ListCasesResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let category = match request.category.as_known() {
                None | Some(ReportCategory::REPORT_CATEGORY_UNSPECIFIED) => None,
                Some(category) => category_to_str(category),
            };
            let filter = CaseFilter {
                open: request.status.as_known() != Some(CaseStatus::CASE_STATUS_RESOLVED),
                assignee: request.assignee.as_known().unwrap_or(AssigneeFilter::ASSIGNEE_FILTER_UNSPECIFIED),
                assignee_id: parse_opt_id(request.assignee_id)?,
                subject_type: request.subject_type.to_i32(),
                category,
                owner_id: parse_opt_id(request.owner_id)?,
                sort: request.sort.as_known().unwrap_or(CaseSort::CASE_SORT_UNSPECIFIED),
            };
            match filter.owner_id {
                Some(owner) => {
                    self.core.staff_looks.record(&ctx, Look::at_person(LookKind::UserCases, owner)).await?;
                }
                None => at_nobody(&ctx),
            }
            let page = Page::from_view(request.page.as_option(), 100);
            let (rows, info) = self.find_cases(staff.id, &filter, &page).await?;
            ok(ListCasesResponse {
                cases: self.cases_to_proto(&rows).await?,
                page: info.into(),
                screening_off: self.screening_off(),
                screening_stalled_since: opt_ts(self.screening_stalled_since().await?),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_case(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetCaseRequest>,
    ) -> ServiceResult<GetCaseResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case = self.case(parse_id(request.case_id)?).await?;
            let action_filter = ActionFilter { case_id: Some(case.id), ..Default::default() };
            let (actions, _) = self.list_actions(&staff, &action_filter, &first_page(CASE_ACTIONS_LIMIT)).await?;
            if case.is_about(staff.id) {
                // A case about the caller: that it exists and what was done, not
                // who reported them, what they wrote, or what staff noted.
                at_nobody(&ctx);
                let mut moderation_case = self.case_to_proto(&case).await?;
                moderation_case.conflict_of_interest = true;
                moderation_case.about_you = true;
                let actions = self.case_actions(&staff, &actions, false).await?;
                return ok(GetCaseResponse { moderation_case: moderation_case.into(), actions, ..Default::default() });
            }
            self.core.staff_looks.record(&ctx, case.look(LookKind::Case)).await?;
            // A hidden author is named here, to a moderator who is not involved, and nowhere else.
            let (mut moderation_case, owner_named) = self.opened_case(&ctx, &staff, &case).await?;
            // Who else reported it, and what staff noted, is for whoever handles the case.
            let involved = moderation_case.conflict_of_interest;
            let (reports, _) =
                self.case_reports(case.id, involved.then_some(staff.id), &first_page(CASE_PREVIEW_REPORTS)).await?;
            let notes = if involved { Vec::new() } else { self.case_notes(case.id).await? };
            // The content as its reporters can still see it, also after its
            // owner hid it; not for a moderator involved in a hidden author's post.
            if !involved
                && let Some((subject_type, subject_id)) = case.subject()
                && let Some(subject) = self.reported_subject(&staff, subject_type, subject_id).await?
            {
                moderation_case.current_subject =
                    CaseSubject { title: subject.title, path: subject.path.into(), ..Default::default() }.into();
            }
            // The owner's record counts their anonymous posts only where this view named them: this one.
            let revealed = case.subject().filter(|_| case.owner_hidden && owner_named);
            let owner_record = match case.subject_owner_id.filter(|_| owner_named) {
                Some(owner_id) => Some(self.moderation_summary(&staff, owner_id, revealed).await?),
                None => None,
            };
            let actions = self.case_actions(&staff, &actions, !case.owner_hidden || owner_named).await?;
            let uploads = if involved { Vec::new() } else { self.case_uploads(&staff, &case).await? };
            ok(GetCaseResponse {
                chat_instructions: self.case_chat_instructions(case.id).await?.into(),
                moderation_case: moderation_case.into(),
                reports,
                notes,
                actions,
                owner_record: owner_record.into(),
                uploads,
                ..Default::default()
            })
        })
        .await
    }

    async fn get_reported_profile(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetReportedProfileRequest>,
    ) -> ServiceResult<GetReportedProfileResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case = self.case(parse_id(request.case_id)?).await?;
            let account = self.account_to_look_into(&case)?;
            self.may_look_into(&staff, &case).await?;
            // On record before anything is shown.
            self.core.staff_looks.record(&ctx, case.look(LookKind::CaseProfile)).await?;
            let extras = self.identity.extras_for_moderation(account).await?;
            let user = tokuly_identity::summary(&self.core, account).await?;
            ok(GetReportedProfileResponse { user: user.into(), extras: extras.into(), ..Default::default() })
        })
        .await
    }

    async fn get_case_birthdate(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetCaseBirthdateRequest>,
    ) -> ServiceResult<GetCaseBirthdateResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case = self.case(parse_id(request.case_id)?).await?;
            ok(GetCaseBirthdateResponse {
                changes: self.case_birthdate(&ctx, &staff, &case).await?,
                ..Default::default()
            })
        })
        .await
    }

    async fn view_case_upload(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ViewCaseUploadRequest>,
    ) -> ServiceResult<ViewCaseUploadResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case = self.case(parse_id(request.case_id)?).await?;
            Self::refuse_own_case(&staff, &case)?;
            ensure!(
                !self.involved_in(&mut *self.core.db.acquire().await?, &staff, &case).await?,
                denied,
                "CONFLICT_OF_INTEREST",
                "you are involved in this post; another moderator has to handle the case"
            );
            ok(self.view_case_upload(&ctx, &case, parse_id(request.asset_id)?).await?)
        })
        .await
    }

    async fn list_case_reports(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListCaseReportsRequest>,
    ) -> ServiceResult<ListCaseReportsResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case = self.case(parse_id(request.case_id)?).await?;
            Self::refuse_own_case(&staff, &case)?;
            let page = Page::from_view(request.page.as_option(), 100);
            let only_by =
                self.involved_in(&mut *self.core.db.acquire().await?, &staff, &case).await?.then_some(staff.id);
            self.core.staff_looks.record(&ctx, case.look(LookKind::Case)).await?;
            let (reports, info) = self.case_reports(case.id, only_by, &page).await?;
            ok(ListCaseReportsResponse { reports, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn assign_case(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AssignCaseRequest>,
    ) -> ServiceResult<AssignCaseResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case_id = parse_id(request.case_id)?;
            let assignee = match (request.unassign, parse_opt_id(request.assignee_id)?) {
                (true, _) => None,
                (false, None) => Some(staff.id),
                (false, Some(assignee_id)) => {
                    ensure!(
                        assignee_id == staff.id || self.is_moderator(assignee_id).await?,
                        invalid,
                        "ASSIGNEE_NOT_MODERATOR",
                        "cases can only be assigned to moderators"
                    );
                    Some(assignee_id)
                }
            };
            let mut tx = self.core.db.begin().await?;
            let case = self.lock_case(&mut tx, case_id).await?;
            Self::refuse_own_case(&staff, &case)?;
            ensure!(case.is_open(), precondition, "CASE_ALREADY_RESOLVED", "this case has already been resolved");
            let updated: CaseRow = sqlx::query_as(concat!(
                "UPDATE moderation_cases SET assignee_id = $2, assigned_at = CASE WHEN $2::uuid IS NULL THEN NULL ELSE now() END
                 WHERE id = $1 RETURNING ",
                case_columns!()
            ))
            .bind(case.id)
            .bind(assignee)
            .fetch_one(&mut *tx)
            .await?;
            Audit::by(&staff, if assignee.is_some() { "case.assigned" } else { "case.unassigned" })
                .case(&case)
                .before(serde_json::json!({ "assignee_id": case.assignee_id }))
                .after(serde_json::json!({ "assignee_id": assignee }))
                .record(&mut *tx)
                .await?;
            tx.commit().await?;
            ok(AssignCaseResponse { moderation_case: self.case_to_proto(&updated).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn add_case_note(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AddCaseNoteRequest>,
    ) -> ServiceResult<AddCaseNoteResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let body = note_text(request.body)?;
            ensure!(!body.is_empty(), invalid, "NOTE_INVALID", "a note needs 1-{NOTE_MAX_CHARS} characters");
            let case = self.case(parse_id(request.case_id)?).await?;
            Self::refuse_own_case(&staff, &case)?;
            let mut tx = self.core.db.begin().await?;
            let note: NoteRow =
                sqlx::query_as("INSERT INTO moderation_case_notes (case_id, author_id, body) VALUES ($1, $2, $3) RETURNING id, author_id, body, created_at")
                    .bind(case.id)
                    .bind(staff.id)
                    .bind(&body)
                    .fetch_one(&mut *tx)
                    .await?;
            Audit::by(&staff, "case.note_added").case(&case).after(serde_json::json!({ "note_id": note.id })).record(&mut *tx).await?;
            tx.commit().await?;
            let people = tokuly_identity::summaries(&self.core, &[staff.id]).await?;
            ok(AddCaseNoteResponse { note: note_to_proto(note, &people).into(), ..Default::default() })
        })
        .await
    }

    async fn resolve_case(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ResolveCaseRequest>,
    ) -> ServiceResult<ResolveCaseResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case_id = parse_id(request.case_id)?;
            let resolution = Resolution::parse(
                request.action,
                request.remove_content,
                request.reason,
                request.note,
                request.suspension_seconds,
            )?;
            let resolved = self.apply_resolution(&staff, case_id, &resolution).await?;
            ok(ResolveCaseResponse {
                moderation_case: self.case_to_proto(&resolved.case).await?.into(),
                actions: self.actions_to_proto(&resolved.actions).await?,
                ..Default::default()
            })
        })
        .await
    }

    async fn reopen_case(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ReopenCaseRequest>,
    ) -> ServiceResult<ReopenCaseResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let case_id = parse_id(request.case_id)?;
            let note = note_text(request.note)?;
            let mut tx = self.core.db.begin().await?;
            let case = self.lock_case(&mut tx, case_id).await?;
            Self::refuse_own_case(&staff, &case)?;
            ensure!(!case.is_open(), precondition, "CASE_NOT_RESOLVED", "only resolved cases can be reopened");
            // Its decision was carried out: the person asks again, or a
            // moderator corrects the date.
            ensure!(
                !case.is_birthdate_request(),
                precondition,
                "ACTION_NOT_APPLICABLE",
                "a decided change of a birthdate is not opened again"
            );
            // Nobody is left to decide about, also while the erasure is on its way here.
            let (subject_type, subject_id) = case.subject_to_act_on()?;
            if case.is_about_account() {
                tokuly_identity::existing::account(&mut *tx, subject_id).await?.ok_or_else(account_deleted)?;
            }
            // Only one case per subject may be open; reports that arrived
            // since the resolution already opened a newer one.
            let superseded: bool =
                sqlx::query_scalar("SELECT EXISTS(SELECT 1 FROM moderation_cases WHERE subject_type = $1 AND subject_id = $2 AND status = 'open')")
                    .bind(subject_type)
                    .bind(subject_id)
                    .fetch_one(&mut *tx)
                    .await?;
            ensure!(!superseded, precondition, "CASE_SUPERSEDED", "a newer open case exists for the same subject");
            let reopened: CaseRow = sqlx::query_as(concat!(
                "UPDATE moderation_cases
                 SET status = 'open', resolution = NULL, content_removed = false, resolution_reason = '', resolved_by = NULL, resolved_at = NULL
                 WHERE id = $1 RETURNING ",
                case_columns!()
            ))
            .bind(case.id)
            .fetch_one(&mut *tx)
            .await?;
            if !note.is_empty() {
                sqlx::query("INSERT INTO moderation_case_notes (case_id, author_id, body) VALUES ($1, $2, $3)")
                    .bind(case.id)
                    .bind(staff.id)
                    .bind(&note)
                    .execute(&mut *tx)
                    .await?;
            }
            Audit::by(&staff, "case.reopened")
                .case(&case)
                .reason(note)
                .before(serde_json::json!({
                    "status": case.status,
                    "resolution": case.resolution,
                    "content_removed": case.content_removed,
                    "resolved_by": case.resolved_by,
                    "resolved_at": case.resolved_at,
                }))
                .after(serde_json::json!({ "status": reopened.status }))
                .record(&mut *tx)
                .await?;
            tx.commit().await?;
            ok(ReopenCaseResponse { moderation_case: self.case_to_proto(&reopened).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn takedown_content(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, TakedownContentRequest>,
    ) -> ServiceResult<TakedownContentResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let subject = request
                .subject
                .as_option()
                .ok_or_else(|| AppError::invalid("SUBJECT_INVALID", "a subject is required"))?;
            let resolution = Resolution::takedown(reason_text(request.reason, true)?, note_text(request.note)?);
            let takedown = self.takedown(&staff, subject.r#type, subject.id, resolution).await?;
            let resolved_case = match &takedown.resolved_case {
                Some(case) => Some(self.case_to_proto(case).await?),
                None => None,
            };
            ok(TakedownContentResponse {
                action: self.action_to_proto(&takedown.action).await?.into(),
                resolved_case: resolved_case.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn list_moderation_actions(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListModerationActionsRequest>,
    ) -> ServiceResult<ListModerationActionsResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let filter = ActionFilter {
                target_user_id: parse_opt_id(request.user_id)?,
                moderator_id: parse_opt_id(request.moderator_id)?,
                kind: request.kind.to_i32(),
                case_id: parse_opt_id(request.case_id)?,
            };
            // Every entry, or those of a moderator or a kind.
            at_nobody(&ctx);
            if let Some(person) = filter.target_user_id {
                self.core.staff_looks.record(&ctx, Look::at_person(LookKind::UserActions, person)).await?;
            }
            // What was done in one case, with the notes, is a part of that case.
            if let Some(case) = self.find_case(filter.case_id).await? {
                self.core.staff_looks.record(&ctx, case.look(LookKind::Case)).await?;
            }
            let page = Page::from_view(request.page.as_option(), 100);
            let (rows, info) = self.list_actions(&staff, &filter, &page).await?;
            ok(ListModerationActionsResponse {
                actions: self.log_listed(&staff, &rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }
}
