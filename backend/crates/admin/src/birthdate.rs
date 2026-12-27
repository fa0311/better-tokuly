//! Changes of a birthdate that a person asked for and a moderator decides.
//!
//! What waits, what may be asked and what follows is identity's
//! (`tokuly_identity::birthdate`); here is the case about it
//! (`SUBJECT_TYPE_BIRTHDATE_REQUEST`, its subject the request, its owner the
//! person). It has no reporter and is marked `automatic`, like one screening
//! opens, and is worked in the same queue: CHANGE_BIRTHDATE puts the date asked
//! for on record, every other action refuses it. The person is told either
//! way, nobody else. No date is in the case, the logs or the notices: a
//! moderator reads the record on its own ([`Admin::case_birthdate`]), and that
//! they did is in the audit log.
use std::collections::HashMap;

use connectrpc::RequestContext;
use sqlx::PgConnection;
use tokuly_core::{events::Event, outbound, prelude::*, staff_looks::LookKind};
use tokuly_identity::{birthdate::BirthdateAsked, session_source::AccountChanged};
use tokuly_proto::{
    admin::{BirthdateChange, BirthdateChangeOrigin, BirthdateChangeState, ModerationActionKind},
    common::SubjectType,
};

use crate::{Admin, actions::NewAction, audit::Audit, cases::CaseRow, notices, resolution::Resolution, staff::Staff};

const BIRTHDATE_REQUEST: i32 = SubjectType::SUBJECT_TYPE_BIRTHDATE_REQUEST as i32;

impl CaseRow {
    /// The case decides a change of a birthdate.
    pub(crate) fn is_birthdate_request(&self) -> bool {
        self.subject_type == BIRTHDATE_REQUEST
    }
}

impl Admin {
    /// `identity.birthdate.asked`: opens the case. A redelivered event, or one
    /// about a request that waits no more, changes nothing.
    pub(crate) async fn on_birthdate_asked(&self, event: &Event) -> AppResult<()> {
        let BirthdateAsked { request_id, user_id } = event.data()?;
        if !self.identity.birthdate_waits(request_id).await? {
            return Ok(());
        }
        // The event is the case's ID, as for screening: no second case.
        sqlx::query(
            "INSERT INTO moderation_cases (id, subject_type, subject_id, subject_owner_id, last_reported_at, automatic)
             SELECT $1, $2, $3, owner, $5, true FROM existing_account($4) AS owner WHERE owner IS NOT NULL
             ON CONFLICT DO NOTHING",
        )
        .bind(event.id)
        .bind(BIRTHDATE_REQUEST)
        .bind(request_id)
        .bind(user_id)
        .bind(event.occurred_at)
        .execute(&self.core.db)
        .await?;
        Ok(())
    }

    /// Whether `staff` may decide `case` with `resolution`, as far as a change
    /// of a birthdate has rules of its own.
    pub(crate) async fn check_birthdate_resolution(
        &self,
        staff: &Staff,
        case: &CaseRow,
        resolution: &Resolution,
    ) -> AppResult<()> {
        let changes = resolution.action == ModerationActionKind::MODERATION_ACTION_KIND_CHANGE_BIRTHDATE;
        ensure!(
            case.is_birthdate_request() || !changes,
            invalid,
            "ACTION_NOT_APPLICABLE",
            "nobody asked for a birthdate in this case"
        );
        if !case.is_birthdate_request() {
            return Ok(());
        }
        ensure!(
            !resolution.remove_content,
            invalid,
            "ACTION_NOT_APPLICABLE",
            "a change of a birthdate is accepted or refused; there is no content to remove"
        );
        let gone = || AppError::precondition("ACTION_NOT_APPLICABLE", "the account no longer exists");
        let person = case.subject_owner_id.ok_or_else(gone)?;
        let target = self.target(person).await.map_err(|e| if e.is_not_found() { gone() } else { e })?;
        // The age decides what an account may do and who reaches it: a
        // moderator does not decide a colleague's.
        ensure!(
            staff.may_sanction(&target.roles),
            denied,
            "TARGET_IS_STAFF",
            "only admins can decide the birthdate of staff accounts"
        );
        Ok(())
    }

    /// Accepts or refuses the change `case` is about, on the transaction that
    /// resolves it, and tells the person. Hand the result to
    /// `Identity::account_changed` after the commit.
    pub(crate) async fn decide_birthdate(
        &self,
        conn: &mut PgConnection,
        staff: &Staff,
        case: &CaseRow,
        resolution: &Resolution,
    ) -> AppResult<Option<AccountChanged>> {
        if !case.is_birthdate_request() {
            return Ok(None);
        }
        let accept = resolution.action == ModerationActionKind::MODERATION_ACTION_KIND_CHANGE_BIRTHDATE;
        let (_, request_id) = case.subject_to_act_on()?;
        let decided = self.identity.decide_birthdate_on(&mut *conn, request_id, staff.id, accept).await?;
        let (Some(changed), Some(person)) = (decided, case.subject_owner_id) else {
            ensure!(!accept, precondition, "ACTION_NOT_APPLICABLE", "this change does not wait any more");
            return Ok(None);
        };
        if accept {
            Audit::by(staff, "user.birthdate_changed")
                .user(person)
                .reason(resolution.note.clone())
                .after(serde_json::json!({ "case_id": case.id }))
                .record(&mut *conn)
                .await?;
        }
        let notice = match accept {
            true => notices::birthdate_changed(person),
            false => notices::birthdate_kept(person, &resolution.reason),
        };
        outbound::notify(&mut *conn, &notice).await?;
        Ok(Some(changed))
    }

    /// The moderation log's entry for an accepted change.
    pub(crate) fn birthdate_action<'a>(staff: &Staff, case: &'a CaseRow, resolution: &'a Resolution) -> NewAction<'a> {
        NewAction::new(ModerationActionKind::MODERATION_ACTION_KIND_CHANGE_BIRTHDATE, Some(staff.id))
            .target(case.subject_owner_id)
            .case(Some(case.id))
            .subject(case.subject(), "")
            .texts("", &resolution.note)
    }

    /// The record of the birthdate of the account an open `case` is about.
    pub(crate) async fn case_birthdate(
        &self,
        ctx: &RequestContext,
        staff: &Staff,
        case: &CaseRow,
    ) -> AppResult<Vec<BirthdateChange>> {
        let person = match case.subject_owner_id {
            Some(person) if case.is_birthdate_request() => person,
            _ => self.account_to_look_into(case)?,
        };
        self.may_look_into(staff, case).await?;
        // On record before anything is shown.
        self.core.staff_looks.record(ctx, case.look(LookKind::CaseBirthdate)).await?;
        let changes = self.identity.birthdate_record(person).await?;
        let moderators: Vec<Uuid> = changes.iter().filter_map(|change| change.decided_by).collect();
        let people = tokuly_identity::summaries(&self.core, &moderators).await?;
        Ok(changes.into_iter().map(|change| change_to_proto(change, &people)).collect())
    }
}

fn change_to_proto(
    change: tokuly_identity::birthdate::BirthdateChange,
    people: &HashMap<Uuid, tokuly_proto::common::UserSummary>,
) -> BirthdateChange {
    BirthdateChange {
        id: change.id.to_string(),
        origin: match change.origin.as_str() {
            "first" => BirthdateChangeOrigin::BIRTHDATE_CHANGE_ORIGIN_FIRST,
            "correction" => BirthdateChangeOrigin::BIRTHDATE_CHANGE_ORIGIN_CORRECTION,
            "request" => BirthdateChangeOrigin::BIRTHDATE_CHANGE_ORIGIN_REQUEST,
            "moderator" => BirthdateChangeOrigin::BIRTHDATE_CHANGE_ORIGIN_MODERATOR,
            _ => BirthdateChangeOrigin::BIRTHDATE_CHANGE_ORIGIN_UNSPECIFIED,
        }
        .into(),
        state: match change.state.as_str() {
            "done" => BirthdateChangeState::BIRTHDATE_CHANGE_STATE_DONE,
            "waiting" => BirthdateChangeState::BIRTHDATE_CHANGE_STATE_WAITING,
            "refused" => BirthdateChangeState::BIRTHDATE_CHANGE_STATE_REFUSED,
            _ => BirthdateChangeState::BIRTHDATE_CHANGE_STATE_UNSPECIFIED,
        }
        .into(),
        previous: change.previous.map(|date| date.to_string()).unwrap_or_default(),
        birthdate: change.birthdate.to_string(),
        reason: change.reason,
        created_at: ts(change.created_at),
        decided_by: change.decided_by.and_then(|id| people.get(&id).cloned()).into(),
        decided_at: opt_ts(change.decided_at),
        ..Default::default()
    }
}
