//! `PlanService`: thin RPC handlers. Each one authenticates the caller,
//! parses the request and delegates to the module that owns the behaviour
//! and its authorization (`plan`, `participants`, `checklist`, `expenses`,
//! `check_in`, `community`).
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::plans::*;

use crate::{Plans, checklist::ItemChange, circle::Asker};

/// Largest page of any list in this service.
const MAX_PAGE: i64 = 100;

#[protovalidate_buffa::connect_impl]
impl PlanService for Plans {
    async fn create_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CreatePlanRequest>,
    ) -> ServiceResult<CreatePlanResponse> {
        handle(async {
            let plan = Plans::create_plan(self, &Asker::writing(&ctx)?, &request.to_owned_message()).await?;
            ok(CreatePlanResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn get_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetPlanRequest>,
    ) -> ServiceResult<GetPlanResponse> {
        handle(async {
            let asker = Asker::reading(&self.core, &ctx)?;
            let plan = Plans::get_plan(self, parse_id(request.plan_id)?, &asker).await?;
            ok(GetPlanResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn update_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdatePlanRequest>,
    ) -> ServiceResult<UpdatePlanResponse> {
        handle(async {
            let plan = Plans::update_plan(self, &Asker::writing(&ctx)?, &request.to_owned_message()).await?;
            ok(UpdatePlanResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn cancel_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CancelPlanRequest>,
    ) -> ServiceResult<CancelPlanResponse> {
        handle(async {
            let plan =
                Plans::cancel_plan(self, &Asker::writing(&ctx)?, parse_id(request.plan_id)?, request.reason).await?;
            ok(CancelPlanResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn list_plans(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListPlansRequest>,
    ) -> ServiceResult<ListPlansResponse> {
        handle(async {
            let filter = request.filter.as_known().unwrap_or(PlanListFilter::PLAN_LIST_FILTER_UNSPECIFIED);
            let page = Page::from_view(request.page.as_option(), MAX_PAGE);
            let (plans, page) =
                Plans::list_plans(self, &Asker::listing(&ctx)?, filter, request.include_declined, &page).await?;
            ok(ListPlansResponse { plans, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn invite_to_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, InviteToPlanRequest>,
    ) -> ServiceResult<InviteToPlanResponse> {
        handle(async {
            let req = request.to_owned_message();
            let (plan, invited_count) =
                Plans::invite_to_plan(self, &Asker::writing(&ctx)?, parse_id(&req.plan_id)?, &req.user_ids).await?;
            ok(InviteToPlanResponse { plan: plan.into(), invited_count, ..Default::default() })
        })
        .await
    }

    async fn remove_plan_participant(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemovePlanParticipantRequest>,
    ) -> ServiceResult<RemovePlanParticipantResponse> {
        handle(async {
            let plan = Plans::remove_plan_participant(
                self,
                &Asker::writing(&ctx)?,
                parse_id(request.plan_id)?,
                parse_id(request.user_id)?,
            )
            .await?;
            ok(RemovePlanParticipantResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn leave_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, LeavePlanRequest>,
    ) -> ServiceResult<LeavePlanResponse> {
        handle(async {
            Plans::leave_plan(self, &Asker::writing(&ctx)?, parse_id(request.plan_id)?).await?;
            ok(LeavePlanResponse::default())
        })
        .await
    }

    async fn set_plan_role(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetPlanRoleRequest>,
    ) -> ServiceResult<SetPlanRoleResponse> {
        handle(async {
            let role = request.role.as_known().unwrap_or(PlanRole::PLAN_ROLE_UNSPECIFIED);
            let plan = Plans::set_plan_role(
                self,
                &Asker::writing(&ctx)?,
                parse_id(request.plan_id)?,
                parse_id(request.user_id)?,
                role,
            )
            .await?;
            ok(SetPlanRoleResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn respond_to_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RespondToPlanRequest>,
    ) -> ServiceResult<RespondToPlanResponse> {
        handle(async {
            let wanted = request.rsvp.as_known().unwrap_or(Rsvp::RSVP_UNSPECIFIED);
            let (plan, rsvp) = Plans::respond_to_plan(
                self,
                &Asker::writing(&ctx)?,
                parse_id(request.plan_id)?,
                wanted,
                request.comment,
            )
            .await?;
            ok(RespondToPlanResponse { plan: plan.into(), rsvp: rsvp.into(), ..Default::default() })
        })
        .await
    }

    async fn add_checklist_item(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AddChecklistItemRequest>,
    ) -> ServiceResult<AddChecklistItemResponse> {
        handle(async {
            let kind = request.kind.as_known().unwrap_or(ChecklistKind::CHECKLIST_KIND_UNSPECIFIED);
            let item =
                Plans::add_checklist_item(self, &Asker::writing(&ctx)?, parse_id(request.plan_id)?, kind, request.text)
                    .await?;
            ok(AddChecklistItemResponse { item: item.into(), ..Default::default() })
        })
        .await
    }

    async fn update_checklist_item(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateChecklistItemRequest>,
    ) -> ServiceResult<UpdateChecklistItemResponse> {
        handle(async {
            let change = ItemChange {
                text: request.text,
                kind: request.kind.and_then(|kind| kind.as_known()),
                claimed: request.claimed,
                done: request.done,
            };
            let item =
                Plans::update_checklist_item(self, &Asker::writing(&ctx)?, parse_id(request.item_id)?, change).await?;
            ok(UpdateChecklistItemResponse { item: item.into(), ..Default::default() })
        })
        .await
    }

    async fn remove_checklist_item(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveChecklistItemRequest>,
    ) -> ServiceResult<RemoveChecklistItemResponse> {
        handle(async {
            Plans::remove_checklist_item(self, &Asker::writing(&ctx)?, parse_id(request.item_id)?).await?;
            ok(RemoveChecklistItemResponse::default())
        })
        .await
    }

    async fn add_expense(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, AddExpenseRequest>,
    ) -> ServiceResult<AddExpenseResponse> {
        handle(async {
            let req = request.to_owned_message();
            let input = req.expense.as_option().cloned().unwrap_or_default();
            let expense = Plans::add_expense(self, &Asker::writing(&ctx)?, parse_id(&req.plan_id)?, &input).await?;
            ok(AddExpenseResponse { expense: expense.into(), ..Default::default() })
        })
        .await
    }

    async fn update_expense(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, UpdateExpenseRequest>,
    ) -> ServiceResult<UpdateExpenseResponse> {
        handle(async {
            let req = request.to_owned_message();
            let input = req.expense.as_option().cloned().unwrap_or_default();
            let expense =
                Plans::update_expense(self, &Asker::writing(&ctx)?, parse_id(&req.expense_id)?, &input).await?;
            ok(UpdateExpenseResponse { expense: expense.into(), ..Default::default() })
        })
        .await
    }

    async fn remove_expense(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveExpenseRequest>,
    ) -> ServiceResult<RemoveExpenseResponse> {
        handle(async {
            Plans::remove_expense(self, &Asker::writing(&ctx)?, parse_id(request.expense_id)?).await?;
            ok(RemoveExpenseResponse::default())
        })
        .await
    }

    async fn list_expenses(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListExpensesRequest>,
    ) -> ServiceResult<ListExpensesResponse> {
        handle(async {
            let page = Page::from_view(request.page.as_option(), MAX_PAGE);
            let (expenses, page) =
                Plans::list_expenses(self, &Asker::reading(&self.core, &ctx)?, parse_id(request.plan_id)?, &page)
                    .await?;
            ok(ListExpensesResponse { expenses, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn get_split(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetSplitRequest>,
    ) -> ServiceResult<GetSplitResponse> {
        handle(async {
            ok(Plans::get_split(self, &Asker::reading(&self.core, &ctx)?, parse_id(request.plan_id)?).await?)
        })
        .await
    }

    async fn settle_transfer(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SettleTransferRequest>,
    ) -> ServiceResult<SettleTransferResponse> {
        handle(async {
            let settlement = Plans::settle_transfer(self, &Asker::writing(&ctx)?, &request.to_owned_message()).await?;
            ok(SettleTransferResponse { settlement: settlement.into(), ..Default::default() })
        })
        .await
    }

    async fn remove_settlement(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveSettlementRequest>,
    ) -> ServiceResult<RemoveSettlementResponse> {
        handle(async {
            Plans::remove_settlement(self, &Asker::writing(&ctx)?, parse_id(request.settlement_id)?).await?;
            ok(RemoveSettlementResponse::default())
        })
        .await
    }

    async fn delete_plan(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeletePlanRequest>,
    ) -> ServiceResult<DeletePlanResponse> {
        handle(async {
            Plans::delete_plan(self, &Asker::writing(&ctx)?, parse_id(request.plan_id)?).await?;
            ok(DeletePlanResponse::default())
        })
        .await
    }

    async fn list_community_plans(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListCommunityPlansRequest>,
    ) -> ServiceResult<ListCommunityPlansResponse> {
        handle(async {
            let req = request.to_owned_message();
            let page = Page::from_request(req.page.as_option(), MAX_PAGE);
            let range = match (req.from.as_option(), req.to.as_option()) {
                (None, None) => None,
                (Some(from), Some(to)) => Some((from_ts(from), from_ts(to))),
                _ => bail!(invalid, "RANGE_INVALID", "a range has a start and an end"),
            };
            let asker = Asker::reading(&self.core, &ctx)?;
            let (plans, page) =
                Plans::list_community_plans(self, &asker, &req.community_id, range, req.past, &page).await?;
            ok(ListCommunityPlansResponse { plans, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn list_plan_participants(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListPlanParticipantsRequest>,
    ) -> ServiceResult<ListPlanParticipantsResponse> {
        handle(async {
            let asker = Asker::reading(&self.core, &ctx)?;
            let page = Page::from_view(request.page.as_option(), MAX_PAGE);
            let rsvp = request.rsvp.as_known().unwrap_or(Rsvp::RSVP_UNSPECIFIED);
            let plan_id = parse_id(request.plan_id)?;
            let (participants, page) =
                Plans::list_plan_participants(self, &asker, plan_id, rsvp, request.checked_in_only, &page).await?;
            ok(ListPlanParticipantsResponse { participants, page: page.into(), ..Default::default() })
        })
        .await
    }

    async fn get_check_in_code(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetCheckInCodeRequest>,
    ) -> ServiceResult<GetCheckInCodeResponse> {
        handle(async {
            let (code, expires_at) =
                self.current_check_in_code(&Asker::writing(&ctx)?, parse_id(request.plan_id)?).await?;
            ok(GetCheckInCodeResponse { code, expires_at: ts(expires_at), ..Default::default() })
        })
        .await
    }

    async fn check_in(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CheckInRequest>,
    ) -> ServiceResult<CheckInResponse> {
        handle(async {
            let plan = Plans::check_in(self, &Asker::writing(&ctx)?, parse_id(request.plan_id)?, request.code).await?;
            ok(CheckInResponse { plan: plan.into(), ..Default::default() })
        })
        .await
    }

    async fn check_in_participant(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, CheckInParticipantRequest>,
    ) -> ServiceResult<CheckInParticipantResponse> {
        handle(async {
            let (plan_id, user_id) = (parse_id(request.plan_id)?, parse_id(request.user_id)?);
            let participant = Plans::check_in_participant(self, &Asker::writing(&ctx)?, plan_id, user_id).await?;
            ok(CheckInParticipantResponse { participant: participant.into(), ..Default::default() })
        })
        .await
    }
}
