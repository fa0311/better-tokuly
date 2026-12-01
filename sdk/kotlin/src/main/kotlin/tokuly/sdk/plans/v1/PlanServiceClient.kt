// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.plans.v1

import tokuly.plans.v1.Plans
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.plans.v1.PlanService`.
 *
 * All 20 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PlanServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.plans.v1.PlanService"
  }

  /** Connect unary RPC `tokuly.plans.v1.PlanService/CreatePlan`. */
  public suspend fun createPlan(
    request: Plans.CreatePlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.CreatePlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/CreatePlan",
    request = request,
    responseDefault = Plans.CreatePlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/GetPlan`. */
  public suspend fun getPlan(
    request: Plans.GetPlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetPlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/GetPlan",
    request = request,
    responseDefault = Plans.GetPlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/UpdatePlan`. */
  public suspend fun updatePlan(
    request: Plans.UpdatePlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdatePlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/UpdatePlan",
    request = request,
    responseDefault = Plans.UpdatePlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/CancelPlan`. */
  public suspend fun cancelPlan(
    request: Plans.CancelPlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.CancelPlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/CancelPlan",
    request = request,
    responseDefault = Plans.CancelPlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/ListPlans`. */
  public suspend fun listPlans(
    request: Plans.ListPlansRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListPlansResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/ListPlans",
    request = request,
    responseDefault = Plans.ListPlansResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/InviteToPlan`. */
  public suspend fun inviteToPlan(
    request: Plans.InviteToPlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.InviteToPlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/InviteToPlan",
    request = request,
    responseDefault = Plans.InviteToPlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/RemovePlanParticipant`. */
  public suspend fun removePlanParticipant(
    request: Plans.RemovePlanParticipantRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemovePlanParticipantResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/RemovePlanParticipant",
    request = request,
    responseDefault = Plans.RemovePlanParticipantResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/LeavePlan`. */
  public suspend fun leavePlan(
    request: Plans.LeavePlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.LeavePlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/LeavePlan",
    request = request,
    responseDefault = Plans.LeavePlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/SetPlanRole`. */
  public suspend fun setPlanRole(
    request: Plans.SetPlanRoleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.SetPlanRoleResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/SetPlanRole",
    request = request,
    responseDefault = Plans.SetPlanRoleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/RespondToPlan`. */
  public suspend fun respondToPlan(
    request: Plans.RespondToPlanRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RespondToPlanResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/RespondToPlan",
    request = request,
    responseDefault = Plans.RespondToPlanResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/AddChecklistItem`. */
  public suspend fun addChecklistItem(
    request: Plans.AddChecklistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.AddChecklistItemResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/AddChecklistItem",
    request = request,
    responseDefault = Plans.AddChecklistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/UpdateChecklistItem`. */
  public suspend fun updateChecklistItem(
    request: Plans.UpdateChecklistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdateChecklistItemResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/UpdateChecklistItem",
    request = request,
    responseDefault = Plans.UpdateChecklistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/RemoveChecklistItem`. */
  public suspend fun removeChecklistItem(
    request: Plans.RemoveChecklistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemoveChecklistItemResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/RemoveChecklistItem",
    request = request,
    responseDefault = Plans.RemoveChecklistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/AddExpense`. */
  public suspend fun addExpense(
    request: Plans.AddExpenseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.AddExpenseResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/AddExpense",
    request = request,
    responseDefault = Plans.AddExpenseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/UpdateExpense`. */
  public suspend fun updateExpense(
    request: Plans.UpdateExpenseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdateExpenseResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/UpdateExpense",
    request = request,
    responseDefault = Plans.UpdateExpenseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/RemoveExpense`. */
  public suspend fun removeExpense(
    request: Plans.RemoveExpenseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemoveExpenseResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/RemoveExpense",
    request = request,
    responseDefault = Plans.RemoveExpenseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/ListExpenses`. */
  public suspend fun listExpenses(
    request: Plans.ListExpensesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListExpensesResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/ListExpenses",
    request = request,
    responseDefault = Plans.ListExpensesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/GetSplit`. */
  public suspend fun getSplit(
    request: Plans.GetSplitRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetSplitResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/GetSplit",
    request = request,
    responseDefault = Plans.GetSplitResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/SettleTransfer`. */
  public suspend fun settleTransfer(
    request: Plans.SettleTransferRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.SettleTransferResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/SettleTransfer",
    request = request,
    responseDefault = Plans.SettleTransferResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PlanService/RemoveSettlement`. */
  public suspend fun removeSettlement(
    request: Plans.RemoveSettlementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemoveSettlementResponse = transport.unary(
    path = "/tokuly.plans.v1.PlanService/RemoveSettlement",
    request = request,
    responseDefault = Plans.RemoveSettlementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
