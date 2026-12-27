//! `DecisionService`: what was decided about the caller, and their appeals.
//! `AppealService`: the queue of appeals; every RPC of it needs the
//! `moderator` role.
use std::{collections::HashMap, time::Duration};

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::{
    prelude::*,
    staff_looks::{Look, LookKind},
    takedown::{self, Return},
};
use tokuly_proto::{
    admin::*,
    common::{SubjectRef, UserSummary},
};

use crate::{
    Admin,
    actions::{ActionRow, Shown},
    appeals::{AppealRow, MayAnswer, Verdict, content_return, kind_of},
    staff::Staff,
};

/// Calls with an appeal token one address makes in [`TOKEN_WINDOW`].
const TOKEN_CALLS: u32 = 120;
const TOKEN_WINDOW: Duration = Duration::from_secs(300);

/// What a view of an appeal may say.
struct AppealView {
    shown: Shown,
    may: MayAnswer,
    /// With what was written: only the view of one appeal, and not for somebody
    /// with a part in it.
    texts: bool,
}

impl AppealRow {
    fn state(&self) -> AppealState {
        match (self.answered_at, self.taken_at) {
            (Some(_), _) => AppealState::APPEAL_STATE_ANSWERED,
            (None, Some(_)) => AppealState::APPEAL_STATE_IN_REVIEW,
            (None, None) => AppealState::APPEAL_STATE_SENT,
        }
    }
}

/// A decision as the person it is about sees it.
fn decision_to_proto(row: &ActionRow, appeal: Option<&AppealRow>, replacement: Option<&ActionRow>) -> Decision {
    let subject =
        row.subject().map(|(kind, id)| SubjectRef { r#type: kind.into(), id: id.to_string(), ..Default::default() });
    let appeal = appeal.map(|appeal| DecisionAppeal {
        text: appeal.text.clone(),
        state: appeal.state().into(),
        created_at: ts(appeal.created_at),
        answered_at: opt_ts(appeal.answered_at),
        outcome: appeal.outcome.unwrap_or_default().into(),
        answer: appeal.answer.clone(),
        changed_to: replacement.map(kind_of).unwrap_or_default().into(),
        changed_until: opt_ts(replacement.and_then(|replacement| replacement.expires_at)),
        content_return: appeal.content_return.unwrap_or_default().into(),
        content_stands_on: appeal.content_stands_on.unwrap_or_default().into(),
        ..Default::default()
    });
    Decision {
        id: row.id.to_string(),
        kind: row.kind.into(),
        subject: subject.into(),
        subject_title: row.subject_title.clone(),
        reason: row.reason.clone(),
        expires_at: opt_ts(row.expires_at),
        created_at: ts(row.created_at),
        appeal_until: opt_ts(row.appeal_until),
        can_appeal: Admin::can_appeal(row),
        appeal: appeal.into(),
        undone: row.undone_at.is_some(),
        ..Default::default()
    }
}

impl Admin {
    /// Who asks: the session's account, or the suspended one an appeal token
    /// stands for.
    async fn decided_about(&self, ctx: &RequestContext, appeal_token: &str) -> AppResult<Uuid> {
        if appeal_token.is_empty() {
            return ctx.user_id();
        }
        let ip = ctx.client().ip;
        self.core.cache.rate_limit(&format!("appeal-token:ip:{ip}"), TOKEN_CALLS, TOKEN_WINDOW).await?;
        self.identity.suspended_account(appeal_token).await
    }

    async fn decisions_to_proto(&self, rows: &[ActionRow]) -> AppResult<Vec<Decision>> {
        let ids: Vec<Uuid> = rows.iter().filter(|row| row.appeal_id.is_some()).map(|row| row.id).collect();
        let appeals: HashMap<Uuid, AppealRow> =
            self.appeals_of(&ids).await?.into_iter().map(|appeal| (appeal.action_id, appeal)).collect();
        let replacements: HashMap<Uuid, ActionRow> = self.replacements_of(&ids).await?.into_iter().collect();
        Ok(rows.iter().map(|row| decision_to_proto(row, appeals.get(&row.id), replacements.get(&row.id))).collect())
    }

    async fn decision_for(&self, user_id: Uuid, decision_id: Uuid) -> AppResult<Decision> {
        let row = self.decision_about(user_id, decision_id).await?;
        Ok(self.decisions_to_proto(std::slice::from_ref(&row)).await?.remove(0))
    }

    fn appeal_to_proto(
        row: &AppealRow,
        people: &HashMap<Uuid, UserSummary>,
        action: ModerationAction,
        replacement: Option<ModerationAction>,
        view: &AppealView,
    ) -> Appeal {
        let person = |id: Option<Uuid>| id.and_then(|id| people.get(&id).cloned());
        let opaque = view.shown == Shown::WithoutTarget;
        let time = |at| if opaque { crate::logs::day_of(at) } else { at };
        let text = |text: &str| if view.texts { text.to_owned() } else { String::new() };
        Appeal {
            id: row.id.to_string(),
            action: action.into(),
            appellant: person((!opaque).then_some(row.appellant_id)).into(),
            text: text(&row.text),
            created_at: ts(time(row.created_at)),
            state: row.state().into(),
            taken_by: person(row.assignee_id).into(),
            taken_at: opt_ts(row.taken_at.map(time)),
            block: view.may.block.into(),
            own_decision: view.may.own_decision,
            outcome: row.outcome.unwrap_or_default().into(),
            answer: text(&row.answer),
            note: text(&row.note),
            answered_by: person(row.answered_by).into(),
            answered_at: opt_ts(row.answered_at.map(time)),
            replacement: replacement.into(),
            ..Default::default()
        }
    }

    /// Appeals as the queue lists them: without what was written, and without
    /// the author of an anonymous post.
    async fn appeals_listed(&self, staff: &Staff, rows: &[AppealRow]) -> AppResult<Vec<Appeal>> {
        let ids: Vec<Uuid> = rows.iter().map(|row| row.action_id).collect();
        let actions = self.actions_by_id(&ids).await?;
        let shown = self.actions_listed(staff, &actions).await?;
        let mut actions: HashMap<Uuid, (ActionRow, ModerationAction)> =
            actions.into_iter().zip(shown).map(|(row, action)| (row.id, (row, action))).collect();
        let people: Vec<Uuid> =
            rows.iter().flat_map(|row| [Some(row.appellant_id), row.assignee_id, row.answered_by]).flatten().collect();
        let people = tokuly_identity::summaries(&self.core, &people).await?;
        let may = MayAnswer { block: AppealBlock::APPEAL_BLOCK_UNSPECIFIED, own_decision: false };
        Ok(rows
            .iter()
            .filter_map(|row| {
                let (decided, action) = actions.remove(&row.action_id)?;
                let shown = if decided.target_hidden { Shown::WithoutTarget } else { Shown::All };
                let view = AppealView { shown, may, texts: false };
                Some(Self::appeal_to_proto(row, &people, action, None, &view))
            })
            .collect())
    }

    /// One appeal as the moderator who opened it sees it. The author of an
    /// anonymous post is named as in `GetCase`: to a moderator who is not
    /// involved, counted and on record.
    async fn opened_appeal(&self, ctx: &RequestContext, staff: &Staff, appeal_id: Uuid) -> AppResult<Appeal> {
        let row = self.appeal_row(appeal_id).await?;
        let decided = self.action_of(&row).await?;
        let may = self.may_answer(staff, &decided).await?;
        let party = may.block == AppealBlock::APPEAL_BLOCK_CONFLICT_OF_INTEREST;
        let look = |kind| {
            let look = Look::at(kind, "appeal", row.id, decided.target_user_id);
            if decided.target_hidden { look.hiding(decided.subject()) } else { look }
        };
        self.core.staff_looks.record(ctx, look(LookKind::Appeal)).await?;
        if decided.target_hidden && !party {
            self.limit_reveals(staff, decided.case_id.unwrap_or(decided.id)).await?;
            self.core.staff_looks.record(ctx, look(LookKind::AppealAuthor)).await?;
        }
        let replacement = self.replacements_of(&[decided.id]).await?.pop().map(|(_, action)| action);
        let mut entries = vec![decided.clone()];
        entries.extend(replacement);
        let mut shown = self.case_actions(staff, &entries, !party).await?.into_iter();
        let action = shown.next().unwrap_or_default();
        let ids: Vec<Uuid> = [Some(row.appellant_id), row.assignee_id, row.answered_by].into_iter().flatten().collect();
        let people = tokuly_identity::summaries(&self.core, &ids).await?;
        let view = AppealView {
            shown: if decided.target_hidden && party { Shown::WithoutTarget } else { Shown::All },
            may,
            texts: !party,
        };
        let mut appeal = Self::appeal_to_proto(&row, &people, action, shown.next(), &view);
        let (content_return, stands_on) =
            if row.answered_at.is_some() || !decided.is(ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT) {
                (row.content_return.unwrap_or_default(), row.content_stands_on)
            } else {
                let mut conn = self.core.db.acquire().await?;
                let outlook = takedown::outlook(&self.core.takedowns, &mut conn, decided.id).await?;
                let stands_on = if let Return::Waits(waits) = outlook { waits.stands_on } else { None };
                (content_return(outlook) as i32, stands_on)
            };
        appeal.content_return = content_return.into();
        appeal.content_stands_on = stands_on.unwrap_or_default().into();
        appeal.suspension_in_force = Self::suspension_in_force(&self.core.db, &decided).await?;
        Ok(appeal)
    }
}

#[protovalidate_buffa::connect_impl]
impl DecisionService for Admin {
    async fn list_my_decisions(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMyDecisionsRequest>,
    ) -> ServiceResult<ListMyDecisionsResponse> {
        handle(async {
            let user_id = self.decided_about(&ctx, request.appeal_token).await?;
            let page = Page::from_view(request.page.as_option(), 50);
            let (rows, info) = self.decisions_about(user_id, &page).await?;
            ok(ListMyDecisionsResponse {
                decisions: self.decisions_to_proto(&rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_my_decision(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetMyDecisionRequest>,
    ) -> ServiceResult<GetMyDecisionResponse> {
        handle(async {
            let user_id = self.decided_about(&ctx, request.appeal_token).await?;
            let decision = self.decision_for(user_id, parse_id(request.decision_id)?).await?;
            ok(GetMyDecisionResponse { decision: decision.into(), ..Default::default() })
        })
        .await
    }

    async fn appeal_decision(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AppealDecisionRequest>,
    ) -> ServiceResult<AppealDecisionResponse> {
        handle(async {
            let user_id = self.decided_about(&ctx, request.appeal_token).await?;
            let decision_id = parse_id(request.decision_id)?;
            self.appeal(user_id, decision_id, request.text).await?;
            let decision = self.decision_for(user_id, decision_id).await?;
            ok(AppealDecisionResponse { decision: decision.into(), ..Default::default() })
        })
        .await
    }
}

#[protovalidate_buffa::connect_impl]
impl AppealService for Admin {
    async fn list_appeals(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListAppealsRequest>,
    ) -> ServiceResult<ListAppealsResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let page = Page::from_view(request.page.as_option(), 100);
            let (rows, info) = self.find_appeals(request.answered, &page).await?;
            ok(ListAppealsResponse {
                appeals: self.appeals_listed(&staff, &rows).await?,
                page: info.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn get_appeal(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetAppealRequest>,
    ) -> ServiceResult<GetAppealResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let appeal = self.opened_appeal(&ctx, &staff, parse_id(request.appeal_id)?).await?;
            ok(GetAppealResponse { appeal: appeal.into(), ..Default::default() })
        })
        .await
    }

    async fn take_appeal(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, TakeAppealRequest>,
    ) -> ServiceResult<TakeAppealResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let appeal_id = parse_id(request.appeal_id)?;
            self.take_appeal(&staff, appeal_id).await?;
            ok(TakeAppealResponse {
                appeal: self.opened_appeal(&ctx, &staff, appeal_id).await?.into(),
                ..Default::default()
            })
        })
        .await
    }

    async fn answer_appeal(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AnswerAppealRequest>,
    ) -> ServiceResult<AnswerAppealResponse> {
        handle(async {
            let staff = Staff::moderator(&ctx)?;
            let appeal_id = parse_id(request.appeal_id)?;
            let verdict = Verdict::parse(
                request.outcome,
                request.answer,
                request.note,
                request.change_to,
                request.suspension_seconds,
            )?;
            self.answer_appeal(&staff, appeal_id, &verdict).await?;
            ok(AnswerAppealResponse {
                appeal: self.opened_appeal(&ctx, &staff, appeal_id).await?.into(),
                ..Default::default()
            })
        })
        .await
    }
}
