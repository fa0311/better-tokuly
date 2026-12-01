// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/plans/v1/plans.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_plans.hpp"

namespace tokuly {
namespace plans {
namespace v1 {
// tokuly.plans.v1.AnniversaryService — 14 RPCs.
class AnniversaryServiceClient {
 public:
  explicit AnniversaryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.plans.v1.AnniversaryService"; }

  ::tokuly::plans::v1::CreateCountdownResponse createCountdown(const ::tokuly::plans::v1::CreateCountdownRequest& request) {
    return client_.call<::tokuly::plans::v1::CreateCountdownRequest, ::tokuly::plans::v1::CreateCountdownResponse>("/tokuly.plans.v1.AnniversaryService/CreateCountdown", request);
  }
  ::tokuly::plans::v1::UpdateCountdownResponse updateCountdown(const ::tokuly::plans::v1::UpdateCountdownRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdateCountdownRequest, ::tokuly::plans::v1::UpdateCountdownResponse>("/tokuly.plans.v1.AnniversaryService/UpdateCountdown", request);
  }
  ::tokuly::plans::v1::DeleteCountdownResponse deleteCountdown(const ::tokuly::plans::v1::DeleteCountdownRequest& request) {
    return client_.call<::tokuly::plans::v1::DeleteCountdownRequest, ::tokuly::plans::v1::DeleteCountdownResponse>("/tokuly.plans.v1.AnniversaryService/DeleteCountdown", request);
  }
  ::tokuly::plans::v1::GetCountdownResponse getCountdown(const ::tokuly::plans::v1::GetCountdownRequest& request) {
    return client_.call<::tokuly::plans::v1::GetCountdownRequest, ::tokuly::plans::v1::GetCountdownResponse>("/tokuly.plans.v1.AnniversaryService/GetCountdown", request);
  }
  ::tokuly::plans::v1::ListCountdownsResponse listCountdowns(const ::tokuly::plans::v1::ListCountdownsRequest& request) {
    return client_.call<::tokuly::plans::v1::ListCountdownsRequest, ::tokuly::plans::v1::ListCountdownsResponse>("/tokuly.plans.v1.AnniversaryService/ListCountdowns", request);
  }
  ::tokuly::plans::v1::StartFriendshipCounterResponse startFriendshipCounter(const ::tokuly::plans::v1::StartFriendshipCounterRequest& request) {
    return client_.call<::tokuly::plans::v1::StartFriendshipCounterRequest, ::tokuly::plans::v1::StartFriendshipCounterResponse>("/tokuly.plans.v1.AnniversaryService/StartFriendshipCounter", request);
  }
  ::tokuly::plans::v1::InviteCoupleResponse inviteCouple(const ::tokuly::plans::v1::InviteCoupleRequest& request) {
    return client_.call<::tokuly::plans::v1::InviteCoupleRequest, ::tokuly::plans::v1::InviteCoupleResponse>("/tokuly.plans.v1.AnniversaryService/InviteCouple", request);
  }
  ::tokuly::plans::v1::RespondCoupleInviteResponse respondCoupleInvite(const ::tokuly::plans::v1::RespondCoupleInviteRequest& request) {
    return client_.call<::tokuly::plans::v1::RespondCoupleInviteRequest, ::tokuly::plans::v1::RespondCoupleInviteResponse>("/tokuly.plans.v1.AnniversaryService/RespondCoupleInvite", request);
  }
  ::tokuly::plans::v1::UpdateAnniversaryResponse updateAnniversary(const ::tokuly::plans::v1::UpdateAnniversaryRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdateAnniversaryRequest, ::tokuly::plans::v1::UpdateAnniversaryResponse>("/tokuly.plans.v1.AnniversaryService/UpdateAnniversary", request);
  }
  ::tokuly::plans::v1::EndAnniversaryResponse endAnniversary(const ::tokuly::plans::v1::EndAnniversaryRequest& request) {
    return client_.call<::tokuly::plans::v1::EndAnniversaryRequest, ::tokuly::plans::v1::EndAnniversaryResponse>("/tokuly.plans.v1.AnniversaryService/EndAnniversary", request);
  }
  ::tokuly::plans::v1::ListAnniversariesResponse listAnniversaries(const ::tokuly::plans::v1::ListAnniversariesRequest& request) {
    return client_.call<::tokuly::plans::v1::ListAnniversariesRequest, ::tokuly::plans::v1::ListAnniversariesResponse>("/tokuly.plans.v1.AnniversaryService/ListAnniversaries", request);
  }
  ::tokuly::plans::v1::ListBirthdaysResponse listBirthdays(const ::tokuly::plans::v1::ListBirthdaysRequest& request) {
    return client_.call<::tokuly::plans::v1::ListBirthdaysRequest, ::tokuly::plans::v1::ListBirthdaysResponse>("/tokuly.plans.v1.AnniversaryService/ListBirthdays", request);
  }
  ::tokuly::plans::v1::GetPlansSettingsResponse getPlansSettings(const ::tokuly::plans::v1::GetPlansSettingsRequest& request) {
    return client_.call<::tokuly::plans::v1::GetPlansSettingsRequest, ::tokuly::plans::v1::GetPlansSettingsResponse>("/tokuly.plans.v1.AnniversaryService/GetPlansSettings", request);
  }
  ::tokuly::plans::v1::UpdatePlansSettingsResponse updatePlansSettings(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdatePlansSettingsRequest, ::tokuly::plans::v1::UpdatePlansSettingsResponse>("/tokuly.plans.v1.AnniversaryService/UpdatePlansSettings", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

namespace tokuly {
namespace plans {
namespace v1 {
// tokuly.plans.v1.CalendarService — 1 RPCs.
class CalendarServiceClient {
 public:
  explicit CalendarServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.plans.v1.CalendarService"; }

  ::tokuly::plans::v1::GetCalendarResponse getCalendar(const ::tokuly::plans::v1::GetCalendarRequest& request) {
    return client_.call<::tokuly::plans::v1::GetCalendarRequest, ::tokuly::plans::v1::GetCalendarResponse>("/tokuly.plans.v1.CalendarService/GetCalendar", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

namespace tokuly {
namespace plans {
namespace v1 {
// tokuly.plans.v1.FreeService — 8 RPCs.
class FreeServiceClient {
 public:
  explicit FreeServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.plans.v1.FreeService"; }

  ::tokuly::plans::v1::SetFreeStatusResponse setFreeStatus(const ::tokuly::plans::v1::SetFreeStatusRequest& request) {
    return client_.call<::tokuly::plans::v1::SetFreeStatusRequest, ::tokuly::plans::v1::SetFreeStatusResponse>("/tokuly.plans.v1.FreeService/SetFreeStatus", request);
  }
  ::tokuly::plans::v1::ClearFreeStatusResponse clearFreeStatus(const ::tokuly::plans::v1::ClearFreeStatusRequest& request) {
    return client_.call<::tokuly::plans::v1::ClearFreeStatusRequest, ::tokuly::plans::v1::ClearFreeStatusResponse>("/tokuly.plans.v1.FreeService/ClearFreeStatus", request);
  }
  ::tokuly::plans::v1::GetFreeStatusResponse getFreeStatus(const ::tokuly::plans::v1::GetFreeStatusRequest& request) {
    return client_.call<::tokuly::plans::v1::GetFreeStatusRequest, ::tokuly::plans::v1::GetFreeStatusResponse>("/tokuly.plans.v1.FreeService/GetFreeStatus", request);
  }
  ::tokuly::plans::v1::ListFreeFriendsResponse listFreeFriends(const ::tokuly::plans::v1::ListFreeFriendsRequest& request) {
    return client_.call<::tokuly::plans::v1::ListFreeFriendsRequest, ::tokuly::plans::v1::ListFreeFriendsResponse>("/tokuly.plans.v1.FreeService/ListFreeFriends", request);
  }
  ::tokuly::plans::v1::AnswerFreeStatusResponse answerFreeStatus(const ::tokuly::plans::v1::AnswerFreeStatusRequest& request) {
    return client_.call<::tokuly::plans::v1::AnswerFreeStatusRequest, ::tokuly::plans::v1::AnswerFreeStatusResponse>("/tokuly.plans.v1.FreeService/AnswerFreeStatus", request);
  }
  ::tokuly::plans::v1::ListFreeAnswersResponse listFreeAnswers(const ::tokuly::plans::v1::ListFreeAnswersRequest& request) {
    return client_.call<::tokuly::plans::v1::ListFreeAnswersRequest, ::tokuly::plans::v1::ListFreeAnswersResponse>("/tokuly.plans.v1.FreeService/ListFreeAnswers", request);
  }
  ::tokuly::plans::v1::SetFreeAlertResponse setFreeAlert(const ::tokuly::plans::v1::SetFreeAlertRequest& request) {
    return client_.call<::tokuly::plans::v1::SetFreeAlertRequest, ::tokuly::plans::v1::SetFreeAlertResponse>("/tokuly.plans.v1.FreeService/SetFreeAlert", request);
  }
  ::tokuly::plans::v1::ListFreeAlertsResponse listFreeAlerts(const ::tokuly::plans::v1::ListFreeAlertsRequest& request) {
    return client_.call<::tokuly::plans::v1::ListFreeAlertsRequest, ::tokuly::plans::v1::ListFreeAlertsResponse>("/tokuly.plans.v1.FreeService/ListFreeAlerts", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

namespace tokuly {
namespace plans {
namespace v1 {
// tokuly.plans.v1.PlanService — 20 RPCs.
class PlanServiceClient {
 public:
  explicit PlanServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.plans.v1.PlanService"; }

  ::tokuly::plans::v1::CreatePlanResponse createPlan(const ::tokuly::plans::v1::CreatePlanRequest& request) {
    return client_.call<::tokuly::plans::v1::CreatePlanRequest, ::tokuly::plans::v1::CreatePlanResponse>("/tokuly.plans.v1.PlanService/CreatePlan", request);
  }
  ::tokuly::plans::v1::GetPlanResponse getPlan(const ::tokuly::plans::v1::GetPlanRequest& request) {
    return client_.call<::tokuly::plans::v1::GetPlanRequest, ::tokuly::plans::v1::GetPlanResponse>("/tokuly.plans.v1.PlanService/GetPlan", request);
  }
  ::tokuly::plans::v1::UpdatePlanResponse updatePlan(const ::tokuly::plans::v1::UpdatePlanRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdatePlanRequest, ::tokuly::plans::v1::UpdatePlanResponse>("/tokuly.plans.v1.PlanService/UpdatePlan", request);
  }
  ::tokuly::plans::v1::CancelPlanResponse cancelPlan(const ::tokuly::plans::v1::CancelPlanRequest& request) {
    return client_.call<::tokuly::plans::v1::CancelPlanRequest, ::tokuly::plans::v1::CancelPlanResponse>("/tokuly.plans.v1.PlanService/CancelPlan", request);
  }
  ::tokuly::plans::v1::ListPlansResponse listPlans(const ::tokuly::plans::v1::ListPlansRequest& request) {
    return client_.call<::tokuly::plans::v1::ListPlansRequest, ::tokuly::plans::v1::ListPlansResponse>("/tokuly.plans.v1.PlanService/ListPlans", request);
  }
  ::tokuly::plans::v1::InviteToPlanResponse inviteToPlan(const ::tokuly::plans::v1::InviteToPlanRequest& request) {
    return client_.call<::tokuly::plans::v1::InviteToPlanRequest, ::tokuly::plans::v1::InviteToPlanResponse>("/tokuly.plans.v1.PlanService/InviteToPlan", request);
  }
  ::tokuly::plans::v1::RemovePlanParticipantResponse removePlanParticipant(const ::tokuly::plans::v1::RemovePlanParticipantRequest& request) {
    return client_.call<::tokuly::plans::v1::RemovePlanParticipantRequest, ::tokuly::plans::v1::RemovePlanParticipantResponse>("/tokuly.plans.v1.PlanService/RemovePlanParticipant", request);
  }
  ::tokuly::plans::v1::LeavePlanResponse leavePlan(const ::tokuly::plans::v1::LeavePlanRequest& request) {
    return client_.call<::tokuly::plans::v1::LeavePlanRequest, ::tokuly::plans::v1::LeavePlanResponse>("/tokuly.plans.v1.PlanService/LeavePlan", request);
  }
  ::tokuly::plans::v1::SetPlanRoleResponse setPlanRole(const ::tokuly::plans::v1::SetPlanRoleRequest& request) {
    return client_.call<::tokuly::plans::v1::SetPlanRoleRequest, ::tokuly::plans::v1::SetPlanRoleResponse>("/tokuly.plans.v1.PlanService/SetPlanRole", request);
  }
  ::tokuly::plans::v1::RespondToPlanResponse respondToPlan(const ::tokuly::plans::v1::RespondToPlanRequest& request) {
    return client_.call<::tokuly::plans::v1::RespondToPlanRequest, ::tokuly::plans::v1::RespondToPlanResponse>("/tokuly.plans.v1.PlanService/RespondToPlan", request);
  }
  ::tokuly::plans::v1::AddChecklistItemResponse addChecklistItem(const ::tokuly::plans::v1::AddChecklistItemRequest& request) {
    return client_.call<::tokuly::plans::v1::AddChecklistItemRequest, ::tokuly::plans::v1::AddChecklistItemResponse>("/tokuly.plans.v1.PlanService/AddChecklistItem", request);
  }
  ::tokuly::plans::v1::UpdateChecklistItemResponse updateChecklistItem(const ::tokuly::plans::v1::UpdateChecklistItemRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdateChecklistItemRequest, ::tokuly::plans::v1::UpdateChecklistItemResponse>("/tokuly.plans.v1.PlanService/UpdateChecklistItem", request);
  }
  ::tokuly::plans::v1::RemoveChecklistItemResponse removeChecklistItem(const ::tokuly::plans::v1::RemoveChecklistItemRequest& request) {
    return client_.call<::tokuly::plans::v1::RemoveChecklistItemRequest, ::tokuly::plans::v1::RemoveChecklistItemResponse>("/tokuly.plans.v1.PlanService/RemoveChecklistItem", request);
  }
  ::tokuly::plans::v1::AddExpenseResponse addExpense(const ::tokuly::plans::v1::AddExpenseRequest& request) {
    return client_.call<::tokuly::plans::v1::AddExpenseRequest, ::tokuly::plans::v1::AddExpenseResponse>("/tokuly.plans.v1.PlanService/AddExpense", request);
  }
  ::tokuly::plans::v1::UpdateExpenseResponse updateExpense(const ::tokuly::plans::v1::UpdateExpenseRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdateExpenseRequest, ::tokuly::plans::v1::UpdateExpenseResponse>("/tokuly.plans.v1.PlanService/UpdateExpense", request);
  }
  ::tokuly::plans::v1::RemoveExpenseResponse removeExpense(const ::tokuly::plans::v1::RemoveExpenseRequest& request) {
    return client_.call<::tokuly::plans::v1::RemoveExpenseRequest, ::tokuly::plans::v1::RemoveExpenseResponse>("/tokuly.plans.v1.PlanService/RemoveExpense", request);
  }
  ::tokuly::plans::v1::ListExpensesResponse listExpenses(const ::tokuly::plans::v1::ListExpensesRequest& request) {
    return client_.call<::tokuly::plans::v1::ListExpensesRequest, ::tokuly::plans::v1::ListExpensesResponse>("/tokuly.plans.v1.PlanService/ListExpenses", request);
  }
  ::tokuly::plans::v1::GetSplitResponse getSplit(const ::tokuly::plans::v1::GetSplitRequest& request) {
    return client_.call<::tokuly::plans::v1::GetSplitRequest, ::tokuly::plans::v1::GetSplitResponse>("/tokuly.plans.v1.PlanService/GetSplit", request);
  }
  ::tokuly::plans::v1::SettleTransferResponse settleTransfer(const ::tokuly::plans::v1::SettleTransferRequest& request) {
    return client_.call<::tokuly::plans::v1::SettleTransferRequest, ::tokuly::plans::v1::SettleTransferResponse>("/tokuly.plans.v1.PlanService/SettleTransfer", request);
  }
  ::tokuly::plans::v1::RemoveSettlementResponse removeSettlement(const ::tokuly::plans::v1::RemoveSettlementRequest& request) {
    return client_.call<::tokuly::plans::v1::RemoveSettlementRequest, ::tokuly::plans::v1::RemoveSettlementResponse>("/tokuly.plans.v1.PlanService/RemoveSettlement", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

namespace tokuly {
namespace plans {
namespace v1 {
// tokuly.plans.v1.PollService — 13 RPCs.
class PollServiceClient {
 public:
  explicit PollServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.plans.v1.PollService"; }

  ::tokuly::plans::v1::CreatePollResponse createPoll(const ::tokuly::plans::v1::CreatePollRequest& request) {
    return client_.call<::tokuly::plans::v1::CreatePollRequest, ::tokuly::plans::v1::CreatePollResponse>("/tokuly.plans.v1.PollService/CreatePoll", request);
  }
  ::tokuly::plans::v1::GetPollResponse getPoll(const ::tokuly::plans::v1::GetPollRequest& request) {
    return client_.call<::tokuly::plans::v1::GetPollRequest, ::tokuly::plans::v1::GetPollResponse>("/tokuly.plans.v1.PollService/GetPoll", request);
  }
  ::tokuly::plans::v1::UpdatePollResponse updatePoll(const ::tokuly::plans::v1::UpdatePollRequest& request) {
    return client_.call<::tokuly::plans::v1::UpdatePollRequest, ::tokuly::plans::v1::UpdatePollResponse>("/tokuly.plans.v1.PollService/UpdatePoll", request);
  }
  ::tokuly::plans::v1::ListPollsResponse listPolls(const ::tokuly::plans::v1::ListPollsRequest& request) {
    return client_.call<::tokuly::plans::v1::ListPollsRequest, ::tokuly::plans::v1::ListPollsResponse>("/tokuly.plans.v1.PollService/ListPolls", request);
  }
  ::tokuly::plans::v1::InviteToPollResponse inviteToPoll(const ::tokuly::plans::v1::InviteToPollRequest& request) {
    return client_.call<::tokuly::plans::v1::InviteToPollRequest, ::tokuly::plans::v1::InviteToPollResponse>("/tokuly.plans.v1.PollService/InviteToPoll", request);
  }
  ::tokuly::plans::v1::AnswerPollResponse answerPoll(const ::tokuly::plans::v1::AnswerPollRequest& request) {
    return client_.call<::tokuly::plans::v1::AnswerPollRequest, ::tokuly::plans::v1::AnswerPollResponse>("/tokuly.plans.v1.PollService/AnswerPoll", request);
  }
  ::tokuly::plans::v1::ClosePollResponse closePoll(const ::tokuly::plans::v1::ClosePollRequest& request) {
    return client_.call<::tokuly::plans::v1::ClosePollRequest, ::tokuly::plans::v1::ClosePollResponse>("/tokuly.plans.v1.PollService/ClosePoll", request);
  }
  ::tokuly::plans::v1::ReopenPollResponse reopenPoll(const ::tokuly::plans::v1::ReopenPollRequest& request) {
    return client_.call<::tokuly::plans::v1::ReopenPollRequest, ::tokuly::plans::v1::ReopenPollResponse>("/tokuly.plans.v1.PollService/ReopenPoll", request);
  }
  ::tokuly::plans::v1::FinalizePollResponse finalizePoll(const ::tokuly::plans::v1::FinalizePollRequest& request) {
    return client_.call<::tokuly::plans::v1::FinalizePollRequest, ::tokuly::plans::v1::FinalizePollResponse>("/tokuly.plans.v1.PollService/FinalizePoll", request);
  }
  ::tokuly::plans::v1::DeletePollResponse deletePoll(const ::tokuly::plans::v1::DeletePollRequest& request) {
    return client_.call<::tokuly::plans::v1::DeletePollRequest, ::tokuly::plans::v1::DeletePollResponse>("/tokuly.plans.v1.PollService/DeletePoll", request);
  }
  ::tokuly::plans::v1::LeavePollResponse leavePoll(const ::tokuly::plans::v1::LeavePollRequest& request) {
    return client_.call<::tokuly::plans::v1::LeavePollRequest, ::tokuly::plans::v1::LeavePollResponse>("/tokuly.plans.v1.PollService/LeavePoll", request);
  }
  ::tokuly::plans::v1::RemovePollParticipantResponse removePollParticipant(const ::tokuly::plans::v1::RemovePollParticipantRequest& request) {
    return client_.call<::tokuly::plans::v1::RemovePollParticipantRequest, ::tokuly::plans::v1::RemovePollParticipantResponse>("/tokuly.plans.v1.PollService/RemovePollParticipant", request);
  }
  ::tokuly::plans::v1::RemindPollParticipantsResponse remindPollParticipants(const ::tokuly::plans::v1::RemindPollParticipantsRequest& request) {
    return client_.call<::tokuly::plans::v1::RemindPollParticipantsRequest, ::tokuly::plans::v1::RemindPollParticipantsResponse>("/tokuly.plans.v1.PollService/RemindPollParticipants", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

