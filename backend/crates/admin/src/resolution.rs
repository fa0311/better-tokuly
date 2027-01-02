//! Acting on reported content: resolving cases and taking content down.
//!
//! Both paths run in one transaction that locks the case, applies the
//! action (see [`crate::sanctions`] for account sanctions), emits
//! `admin.content.removed` for takedowns and `admin.report.resolved` for the
//! reports it settles, notifies the owner and the reporters, and writes the
//! moderation and audit logs.
use buffa::{EnumValue, Enumeration as _};
use chrono::Utc;
use sqlx::PgConnection;
use tokuly_core::{adults_only, events as core_events, outbound, prelude::*, subject::Authorship, takedown};
use tokuly_identity::session_source::AccountChanged;
use tokuly_proto::{admin::ModerationActionKind, common::SubjectType};

use crate::{
    Admin,
    actions::{ActionRow, NewAction},
    appeals::AnsweredAppeal,
    audit::Audit,
    cases::{CaseRow, STATUS_RESOLVED, case_columns},
    events::{CONTENT_REMOVED, ContentRemoved, REPORT_RESOLVED, ReportResolved},
    notices,
    sanctions::{Sanction, Target},
    staff::{Staff, note_text, reason_text, suspension_duration},
};

use ModerationActionKind::{
    MODERATION_ACTION_KIND_BAN as BAN, MODERATION_ACTION_KIND_CHANGE_BIRTHDATE as CHANGE_BIRTHDATE,
    MODERATION_ACTION_KIND_DISMISS as DISMISS, MODERATION_ACTION_KIND_MARK_ADULTS_ONLY as MARK_ADULTS_ONLY,
    MODERATION_ACTION_KIND_REMOVE_CONTENT as REMOVE_CONTENT, MODERATION_ACTION_KIND_SUSPEND as SUSPEND,
    MODERATION_ACTION_KIND_WARN as WARN,
};

/// A moderator's decision on a case, validated.
#[derive(Debug, Clone)]
pub(crate) struct Resolution {
    pub action: ModerationActionKind,
    /// Whether the content is taken down (always true for REMOVE_CONTENT).
    pub remove_content: bool,
    /// Shown to the owner; may be empty for a dismissal and a birthdate.
    pub reason: String,
    /// Internal.
    pub note: String,
    /// SUSPEND only.
    pub suspension: Option<chrono::Duration>,
}

impl Resolution {
    /// Validates the fields of a `ResolveCaseRequest`.
    pub fn parse(
        action: EnumValue<ModerationActionKind>,
        remove_content: bool,
        reason: &str,
        note: &str,
        suspension_seconds: i64,
    ) -> AppResult<Self> {
        let action = action
            .as_known()
            .filter(|a| {
                matches!(a, DISMISS | REMOVE_CONTENT | WARN | SUSPEND | BAN | CHANGE_BIRTHDATE | MARK_ADULTS_ONLY)
            })
            .ok_or_else(|| {
                AppError::invalid(
                    "ACTION_INVALID",
                    "action must be DISMISS, REMOVE_CONTENT, WARN, SUSPEND, BAN, CHANGE_BIRTHDATE or MARK_ADULTS_ONLY",
                )
            })?;
        ensure!(
            !(matches!(action, DISMISS | CHANGE_BIRTHDATE | MARK_ADULTS_ONLY) && remove_content),
            invalid,
            "ACTION_INVALID",
            "this action cannot remove content"
        );
        let reason = reason_text(reason, !matches!(action, DISMISS | CHANGE_BIRTHDATE))?;
        let note = note_text(note)?;
        let suspension = if action == SUSPEND {
            Some(suspension_duration(suspension_seconds)?)
        } else {
            ensure!(suspension_seconds == 0, invalid, "SUSPENSION_DURATION_INVALID", "only SUSPEND takes a duration");
            None
        };
        Ok(Self { action, remove_content: remove_content || action == REMOVE_CONTENT, reason, note, suspension })
    }

    /// A plain takedown, as issued by `TakedownContent`.
    pub fn takedown(reason: String, note: String) -> Self {
        Self { action: REMOVE_CONTENT, remove_content: true, reason, note, suspension: None }
    }

    fn sanctions_owner(&self) -> bool {
        matches!(self.action, WARN | SUSPEND | BAN)
    }
}

/// Outcome of resolving a case.
#[derive(Debug)]
pub(crate) struct Resolved {
    pub case: CaseRow,
    /// Moderation log entries written, in the order applied.
    pub actions: Vec<ActionRow>,
}

/// Outcome of a takedown by reference.
#[derive(Debug)]
pub(crate) struct Takedown {
    pub action: ActionRow,
    /// The open case the takedown resolved, if there was one.
    pub resolved_case: Option<CaseRow>,
}

/// What follows from a resolution: the mails in its transaction, the rest once
/// it has committed.
struct Afterwards {
    /// The owner was suspended ([`Admin::mail_suspension`], [`Admin::after_suspension`]).
    suspended: Option<(AccountChanged, ActionRow)>,
    /// The held upload the case was about had been appealed ([`Admin::mail_answer`]).
    answered: Option<AnsweredAppeal>,
    /// A change of a birthdate was decided (`Identity::account_changed`).
    birthdate: Option<AccountChanged>,
}

/// The content a takedown removes.
struct Removal<'a> {
    subject_type: i32,
    subject_id: Uuid,
    owner_id: Option<Uuid>,
    /// The content hides its author, who is `owner_id` if anybody (`owners.rs`).
    owner_hidden: bool,
    title: &'a str,
    reason: &'a str,
    note: &'a str,
    case_id: Option<Uuid>,
}

/// What we could find out about a subject referenced in a takedown.
struct LocatedSubject {
    id: Uuid,
    author: Authorship,
    title: String,
}

impl Admin {
    /// Closes an open case with the moderator's decision.
    pub(crate) async fn apply_resolution(
        &self,
        staff: &Staff,
        case_id: Uuid,
        resolution: &Resolution,
    ) -> AppResult<Resolved> {
        // Everything that can refuse the request is checked before the
        // transaction opens, so the case row is locked only for the writes.
        let owner = self.check_resolution(staff, &self.case(case_id).await?, resolution).await?;
        if resolution.action != DISMISS {
            self.limit_sanctions(staff).await?;
        }
        let mut tx = self.core.db.begin().await?;
        let (resolved, afterwards) = self.resolve_on(&mut tx, staff, case_id, resolution, owner.as_ref()).await?;
        if let (Some((_, action)), Some(owner)) = (&afterwards.suspended, &owner) {
            self.mail_suspension(&mut tx, owner, action).await?;
        }
        if let Some(answered) = &afterwards.answered {
            self.mail_answer(&mut tx, answered).await?;
        }
        tx.commit().await?;

        if let Some(changed) = afterwards.birthdate {
            self.identity.account_changed(changed).await;
        }
        if let (Some((changed, _)), Some(owner)) = (afterwards.suspended, &owner) {
            self.after_suspension(owner, changed).await;
        }
        Ok(resolved)
    }

    /// Resolves a case inside the caller's transaction. The second part is
    /// what follows from it.
    async fn resolve_on(
        &self,
        tx: &mut PgConnection,
        staff: &Staff,
        case_id: Uuid,
        resolution: &Resolution,
        owner: Option<&Target>,
    ) -> AppResult<(Resolved, Afterwards)> {
        let case = self.lock_case(&mut *tx, case_id).await?;
        // Re-checked under the lock: another moderator may have been faster.
        ensure!(case.is_open(), precondition, "CASE_ALREADY_RESOLVED", "this case has already been resolved");
        // So is this: the moderator may have reported it or written there since.
        self.refuse_involved(&mut *tx, staff, &case).await?;
        let (subject_type, subject_id) = case.subject_to_act_on()?;

        let sanction = Sanction {
            case: Some(&case),
            ..Sanction::direct(&resolution.reason, &resolution.note, self.cfg.moderation_appeal_days)
        };
        let mut actions = Vec::new();
        let mut suspended = None;
        match (resolution.action, owner) {
            (WARN, Some(owner)) => actions.push(self.warn(&mut *tx, staff, owner, sanction).await?),
            (SUSPEND | BAN, Some(owner)) => {
                let expires_at = resolution.suspension.map(|length| Utc::now() + length);
                let (action, changed) = self.suspend(&mut *tx, staff, owner, sanction, expires_at).await?;
                actions.push(action.clone());
                suspended = Some((changed, action));
            }
            (DISMISS, _) => {
                // Nothing happened to the owner: a hidden author is not even recorded.
                let dismissal = NewAction::new(DISMISS, Some(staff.id))
                    .target(case.subject_owner_id.filter(|_| !case.owner_hidden))
                    .hidden_target(case.owner_hidden)
                    .case(Some(case.id))
                    .subject(case.subject(), &case.subject_title)
                    .texts("", &resolution.note);
                actions.push(dismissal.insert(&mut *tx).await?);
            }
            (MARK_ADULTS_ONLY, _) => actions.push(self.mark_adults_only(&mut *tx, staff, &case, resolution).await?),
            (CHANGE_BIRTHDATE, _) => {
                actions.push(Self::birthdate_action(staff, &case, resolution).insert(&mut *tx).await?);
            }
            _ => {}
        }
        let birthdate = self.decide_birthdate(&mut *tx, staff, &case, resolution).await?;
        if resolution.remove_content {
            let removal = Removal {
                subject_type,
                subject_id,
                owner_id: case.subject_owner_id,
                owner_hidden: case.owner_hidden,
                title: &case.subject_title,
                reason: &resolution.reason,
                note: &resolution.note,
                case_id: Some(case.id),
            };
            actions.push(self.remove_content(&mut *tx, staff, removal).await?);
        }
        let answered = self.settle_hold(&mut *tx, staff, &case, resolution).await?;
        if !resolution.remove_content {
            self.release_upload(&mut *tx, staff.id, &case, answered.is_none()).await?;
        }
        self.settle_reports(&mut *tx, staff, case.id, resolution.action != DISMISS).await?;

        let resolved: CaseRow = sqlx::query_as(concat!(
            "UPDATE moderation_cases
             SET status = $2, resolution = $3, content_removed = $4, resolution_reason = $5, resolved_by = $6, resolved_at = now()
             WHERE id = $1 RETURNING ",
            case_columns!()
        ))
        .bind(case.id)
        .bind(STATUS_RESOLVED)
        .bind(resolution.action as i32)
        .bind(resolution.remove_content)
        .bind(&resolution.reason)
        .bind(staff.id)
        .fetch_one(&mut *tx)
        .await?;
        Audit::by(staff, "case.resolved")
            .case(&case)
            .reason(resolution.reason.clone())
            .before(serde_json::json!({ "status": case.status, "report_count": case.report_count, "assignee_id": case.assignee_id }))
            .after(serde_json::json!({
                "status": resolved.status,
                "action": action_name(resolution.action),
                "content_removed": resolution.remove_content,
                "note": resolution.note,
            }))
            .record(&mut *tx)
            .await?;
        Ok((Resolved { case: resolved, actions }, Afterwards { suspended, answered, birthdate }))
    }

    /// Takes content down by reference. An open case about the same subject
    /// is resolved through the regular path so its reporters hear back.
    pub(crate) async fn takedown(
        &self,
        staff: &Staff,
        subject_type: EnumValue<SubjectType>,
        reference: &str,
        resolution: Resolution,
    ) -> AppResult<Takedown> {
        let subject_type = subject_type
            .as_known()
            .filter(|t| *t != SubjectType::SUBJECT_TYPE_UNSPECIFIED)
            .ok_or_else(|| AppError::invalid("SUBJECT_INVALID", "a subject type is required"))?;
        ensure!(
            subject_type != SubjectType::SUBJECT_TYPE_USER,
            invalid,
            "ACTION_NOT_APPLICABLE",
            "an account cannot be removed as content; suspend or ban it instead"
        );
        ensure!(
            subject_type != SubjectType::SUBJECT_TYPE_BIRTHDATE_REQUEST,
            invalid,
            "ACTION_NOT_APPLICABLE",
            "a change of a birthdate is decided in its case"
        );
        let subject = self.locate_subject(staff, subject_type, reference).await?;

        let open_case: Option<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moderation_cases WHERE subject_type = $1 AND subject_id = $2 AND status = 'open'",
        )
        .bind(subject_type as i32)
        .bind(subject.id)
        .fetch_optional(&self.core.db)
        .await?;
        if let Some(case_id) = open_case {
            match self.apply_resolution(staff, case_id, &resolution).await {
                Ok(resolved) => {
                    let removal = resolved.actions.iter().find(|a| a.kind == REMOVE_CONTENT as i32).cloned();
                    let action = removal.ok_or_else(|| {
                        AppError::internal(anyhow::anyhow!("takedown resolution wrote no removal entry"))
                    })?;
                    return Ok(Takedown { action, resolved_case: Some(resolved.case) });
                }
                // Another moderator closed it in the meantime: take the content down directly.
                Err(e) if e.reason == "CASE_ALREADY_RESOLVED" => {}
                Err(e) => return Err(e),
            }
        }

        self.limit_sanctions(staff).await?;
        let mut tx = self.core.db.begin().await?;
        // Taking the post down tells its author, and the moderation log names
        // them: not something for a moderator who is involved in it.
        ensure!(
            !(subject.author.hidden
                && self.is_party_to_hidden(&mut tx, staff.id, subject_type as i32, subject.id).await?),
            denied,
            "CONFLICT_OF_INTEREST",
            "you are involved in this post; another moderator has to handle it"
        );
        let removal = Removal {
            subject_type: subject_type as i32,
            subject_id: subject.id,
            owner_id: subject.author.account,
            owner_hidden: subject.author.hidden,
            title: &subject.title,
            reason: &resolution.reason,
            note: &resolution.note,
            case_id: None,
        };
        let action = self.remove_content(&mut tx, staff, removal).await?;
        tx.commit().await?;
        Ok(Takedown { action, resolved_case: None })
    }

    /// An anonymous post: whoever is involved in it leaves the case to another
    /// moderator, as they would inside the community.
    async fn refuse_involved(&self, conn: &mut PgConnection, staff: &Staff, case: &CaseRow) -> AppResult<()> {
        ensure!(
            !self.involved_in(conn, staff, case).await?,
            denied,
            "CONFLICT_OF_INTEREST",
            "you are involved in this post; another moderator has to handle the case"
        );
        Ok(())
    }

    /// Whether `staff` may apply `resolution` to `case`. Returns the content
    /// owner when the resolution sanctions them.
    async fn check_resolution(
        &self,
        staff: &Staff,
        case: &CaseRow,
        resolution: &Resolution,
    ) -> AppResult<Option<Target>> {
        ensure!(case.is_open(), precondition, "CASE_ALREADY_RESOLVED", "this case has already been resolved");
        ensure!(
            !case.is_about(staff.id),
            denied,
            "CONFLICT_OF_INTEREST",
            "you cannot resolve a case about yourself or your own content"
        );
        // Before anything that a refusal below would say about the author.
        self.refuse_involved(&mut *self.core.db.acquire().await?, staff, case).await?;
        ensure!(
            !(resolution.remove_content && case.is_about_account()),
            invalid,
            "ACTION_NOT_APPLICABLE",
            "an account cannot be removed as content; suspend or ban it instead"
        );
        ensure!(
            resolution.action != MARK_ADULTS_ONLY || self.marks_of(case.subject_type).is_some(),
            invalid,
            "ACTION_NOT_APPLICABLE",
            "this cannot be marked as for adults only"
        );
        self.check_birthdate_resolution(staff, case, resolution).await?;
        // Whatever else is decided about a known picture, only finding that it
        // is none gives it back.
        ensure!(
            !(case.urgent && resolution.action != DISMISS && !resolution.remove_content),
            invalid,
            "REMOVAL_REQUIRED",
            "an upload on the list of known pictures is removed with any other action, or the case is dismissed"
        );
        if !resolution.sanctions_owner() {
            return Ok(None);
        }
        let gone = || AppError::precondition("ACTION_NOT_APPLICABLE", "the owner's account no longer exists");
        let owner_id = case.subject_owner_id.ok_or_else(gone)?;
        let owner = self.target(owner_id).await.map_err(|e| if e.is_not_found() { gone() } else { e })?;
        Self::check_may_sanction(staff, &owner)?;
        Ok(Some(owner))
    }

    /// Where content of this type is marked as for adults only.
    pub(crate) fn marks_of(&self, subject_type: i32) -> Option<(SubjectType, adults_only::Marks)> {
        let subject_type = SubjectType::from_i32(subject_type)?;
        Some((subject_type, self.core.subjects.marks(subject_type).filter(|marks| marks.from_cases)?))
    }

    /// Marks the content of a case as for adults only, tells its owner, and
    /// logs it.
    async fn mark_adults_only(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        case: &CaseRow,
        resolution: &Resolution,
    ) -> AppResult<ActionRow> {
        let gone = || AppError::precondition("ACTION_NOT_APPLICABLE", "the content no longer exists");
        let subject = case.subject_to_act_on()?;
        let (subject_type, marks) = self.marks_of(case.subject_type).ok_or_else(gone)?;
        if !adults_only::mark_by_staff(&mut *conn, marks, subject_type, subject.1, true).await? {
            return Err(gone());
        }
        let action = NewAction::new(MARK_ADULTS_ONLY, Some(staff.id))
            .target(case.subject_owner_id)
            .hidden_target(case.owner_hidden)
            .subject(Some(subject), &case.subject_title)
            .case(Some(case.id))
            .texts(&resolution.reason, &resolution.note)
            .appealable(self.cfg.moderation_appeal_days)
            .insert(&mut *conn)
            .await?;
        // Who the entry names: they may be erased since the case was read.
        if let Some(owner_id) = action.target_user_id {
            let notice =
                notices::marked_adults_only(owner_id, action.id, subject, &case.subject_title, &resolution.reason);
            outbound::notify(&mut *conn, &notice).await?;
        }
        Audit::by(staff, "content.marked_adults_only")
            .subject(subject.0, subject.1, case.subject_owner_id, case.owner_hidden)
            .reason(resolution.reason.clone())
            .after(serde_json::json!({ "title": case.subject_title, "case_id": case.id, "note": resolution.note }))
            .record(&mut *conn)
            .await?;
        Ok(action)
    }

    /// Announces a takedown to the owning domain and the owner, and logs it.
    /// What it takes is copied first, for as long as the owner can appeal.
    async fn remove_content(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        removal: Removal<'_>,
    ) -> AppResult<ActionRow> {
        let action = NewAction::new(REMOVE_CONTENT, Some(staff.id))
            .target(removal.owner_id)
            .hidden_target(removal.owner_hidden)
            .subject(Some((removal.subject_type, removal.subject_id)), removal.title)
            .case(removal.case_id)
            .texts(removal.reason, removal.note)
            .appealable(self.cfg.moderation_appeal_days)
            .insert(&mut *conn)
            .await?;
        // Nobody can appeal for content without an owner, or whose owner was erased while this was decided: nothing is
        // kept of it. What a takedown of the content it hangs on has of it is taken from there, or it would come back
        // with that.
        let owner_id = action.target_user_id;
        let subject = (removal.subject_type, removal.subject_id);
        let takedowns = &self.core.takedowns;
        if owner_id.is_some() || takedown::is_held_by_another(takedowns, &mut *conn, subject).await? {
            for taken in takedown::keep(takedowns, &mut *conn, action.id, subject, owner_id).await? {
                self.keep_uploads(&mut *conn, &taken).await?;
            }
            if owner_id.is_none() {
                self.let_go_of(&mut *conn, action.id, Some(staff.id)).await?;
            }
        }
        // What cannot stand without it goes with it, and is told of like any other content.
        let parts = self.core.takedowns.parts_of(removal.subject_type);
        for subject_type in std::iter::once(removal.subject_type).chain(parts) {
            let event = ContentRemoved {
                subject_type,
                subject_id: removal.subject_id,
                reason: removal.reason.to_owned(),
                moderator_id: staff.id,
                part: subject_type != removal.subject_type,
            };
            core_events::emit(
                &mut *conn,
                CONTENT_REMOVED,
                Key::of("subject", removal.subject_id),
                Some(staff.id),
                &event,
            )
            .await?;
        }
        if let Some(owner_id) = owner_id {
            let notice = notices::content_removed(
                owner_id,
                action.id,
                (removal.subject_type, removal.subject_id),
                removal.title,
                removal.reason,
            );
            outbound::notify(&mut *conn, &notice).await?;
        }
        Audit::by(staff, "content.removed")
            .subject(removal.subject_type, removal.subject_id, owner_id, removal.owner_hidden)
            .reason(removal.reason)
            .after(serde_json::json!({ "title": removal.title, "case_id": removal.case_id, "note": removal.note }))
            .record(&mut *conn)
            .await?;
        Ok(action)
    }

    /// Tells everyone who reported the subject that the case was handled, and
    /// the domain that took the reports which of them are settled and how.
    async fn settle_reports(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        case_id: Uuid,
        action_taken: bool,
    ) -> AppResult<()> {
        let reports: Vec<(Uuid, Option<Uuid>)> =
            sqlx::query_as("SELECT id, existing_account(reporter_id) FROM moderation_reports WHERE case_id = $1 ORDER BY created_at, id")
                .bind(case_id)
                .fetch_all(&mut *conn)
                .await?;
        if reports.is_empty() {
            return Ok(());
        }
        let mut reporters: Vec<Uuid> = reports.iter().filter_map(|(_, reporter_id)| *reporter_id).collect();
        reporters.sort_unstable();
        reporters.dedup();
        let told: Vec<_> = reporters
            .into_iter()
            .map(|reporter_id| notices::report_resolved(reporter_id, case_id, action_taken))
            .collect();
        outbound::notify_all(&mut *conn, &told).await?;
        let settled =
            ReportResolved { report_ids: reports.into_iter().map(|(report_id, _)| report_id).collect(), action_taken };
        core_events::emit(&mut *conn, REPORT_RESOLVED, Key::of("case", case_id), Some(staff.id), &settled).await?;
        Ok(())
    }

    /// Finds the subject of a takedown: its UUID, and its owner and title
    /// when anything knows them.
    async fn locate_subject(
        &self,
        staff: &Staff,
        subject_type: SubjectType,
        reference: &str,
    ) -> AppResult<LocatedSubject> {
        let reference = reference.trim();
        ensure!(!reference.is_empty(), invalid, "SUBJECT_INVALID", "a subject id is required");

        // The owning domain knows best, when it registered a resolver and
        // the content is visible to this moderator.
        if self.core.subjects.is_registered(subject_type) {
            let role = staff.site_role(&self.core.staff_looks);
            let asked = self.core.subjects.resolve_asked_for(subject_type, reference, Some(staff.id), &role).await;
            let found = match asked {
                Ok(info) => Some(info),
                // Private content is hidden from the resolver's viewer check.
                // Reported, it resolves the way its reporters see it (not for
                // its owner or reporters); otherwise by UUID below.
                Err(e) if e.is_not_found() => match Uuid::parse_str(reference) {
                    Ok(id) => self.reported_subject(staff, subject_type as i32, id).await?,
                    Err(_) => None,
                },
                Err(e) => return Err(e),
            };
            if let Some(info) = found {
                let author = self.authorship(Some(info.owner_id), subject_type as i32, info.id).await?;
                return Ok(LocatedSubject { id: info.id, author, title: info.title });
            }
        }

        let id = Uuid::parse_str(reference).map_err(|_| {
            AppError::not_found(
                "SUBJECT_NOT_FOUND",
                "the item was not found; private content must be referenced by its UUID",
            )
        })?;
        // Earlier reports know its owner and title.
        let known: Option<(Option<Uuid>, bool, String)> =
            sqlx::query_as("SELECT subject_owner_id, owner_hidden, subject_title FROM moderation_cases WHERE subject_type = $1 AND subject_id = $2 ORDER BY id DESC LIMIT 1")
                .bind(subject_type as i32)
                .bind(id)
                .fetch_optional(&self.core.db)
                .await?;
        let was_reported = known.is_some();
        let (owner_id, was_hidden, title) = known.unwrap_or_default();
        let author = match owner_id {
            Some(_) => Authorship { hidden: was_hidden, account: owner_id },
            // A case that hid somebody still does, whom nobody knows any more.
            None => {
                // Away with other content that was taken down: the row kept with that says whose it is.
                let subject = (subject_type as i32, id);
                let mut conn = self.core.db.acquire().await?;
                let kept = takedown::owner_kept(&self.core.takedowns, &mut conn, subject).await?;
                drop(conn);
                let now = self.authorship(kept, subject.0, id).await?;
                Authorship { hidden: was_hidden || now.hidden, ..now }
            }
        };
        // The decision would be about nobody and nothing: a question nobody
        // answered, given for an answer.
        ensure!(
            was_reported || author != Authorship::default() || !self.core.subjects.open_to_staff(subject_type),
            not_found,
            "SUBJECT_NOT_FOUND",
            "the item was not found"
        );
        Ok(LocatedSubject { id, author, title })
    }

    /// `user_id` if that account exists and is not deleted.
    pub(crate) async fn existing_user(&self, user_id: Uuid) -> AppResult<Option<Uuid>> {
        tokuly_identity::existing::account(&self.core.db, user_id).await
    }
}

/// Stable lowercase name of an action for audit JSON.
pub(crate) fn action_name(action: ModerationActionKind) -> &'static str {
    match action {
        DISMISS => "dismiss",
        REMOVE_CONTENT => "remove_content",
        WARN => "warn",
        SUSPEND => "suspend",
        BAN => "ban",
        CHANGE_BIRTHDATE => "change_birthdate",
        MARK_ADULTS_ONLY => "mark_adults_only",
        ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND => "unsuspend",
        ModerationActionKind::MODERATION_ACTION_KIND_HOLD => "hold",
        ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED => "unspecified",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn parse(action: ModerationActionKind, remove_content: bool, reason: &str, seconds: i64) -> AppResult<Resolution> {
        Resolution::parse(action.into(), remove_content, reason, "", seconds)
    }

    #[test]
    fn dismissals_need_no_reason_and_cannot_remove_content() {
        let dismissal = parse(DISMISS, false, "", 0).unwrap();
        assert!(!dismissal.remove_content && dismissal.reason.is_empty() && !dismissal.sanctions_owner());
        assert_eq!(parse(DISMISS, true, "", 0).unwrap_err().reason, "ACTION_INVALID");
    }

    #[test]
    fn every_other_action_needs_a_reason() {
        for action in [REMOVE_CONTENT, WARN, SUSPEND, BAN] {
            assert_eq!(parse(action, false, "  ", 86_400).unwrap_err().reason, "REASON_REQUIRED", "{action:?}");
        }
    }

    #[test]
    fn remove_content_always_removes_and_sanctions_can_opt_in() {
        assert!(parse(REMOVE_CONTENT, false, "spam", 0).unwrap().remove_content);
        assert!(!parse(WARN, false, "spam", 0).unwrap().remove_content);
        let both = parse(BAN, true, "spam", 0).unwrap();
        assert!(both.remove_content && both.sanctions_owner() && both.suspension.is_none());
    }

    #[test]
    fn only_suspensions_take_a_duration() {
        assert_eq!(parse(SUSPEND, false, "spam", 86_400).unwrap().suspension, Some(chrono::Duration::days(1)));
        assert_eq!(parse(SUSPEND, false, "spam", 0).unwrap_err().reason, "SUSPENSION_DURATION_INVALID");
        assert_eq!(parse(BAN, false, "spam", 86_400).unwrap_err().reason, "SUSPENSION_DURATION_INVALID");
        assert_eq!(parse(WARN, false, "spam", 60).unwrap_err().reason, "SUSPENSION_DURATION_INVALID");
    }

    #[test]
    fn unknown_and_internal_actions_are_rejected() {
        assert_eq!(
            parse(ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED, false, "x", 0).unwrap_err().reason,
            "ACTION_INVALID"
        );
        assert_eq!(
            parse(ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND, false, "x", 0).unwrap_err().reason,
            "ACTION_INVALID"
        );
        assert_eq!(Resolution::parse(EnumValue::from(99), false, "x", "", 0).unwrap_err().reason, "ACTION_INVALID");
    }
}
