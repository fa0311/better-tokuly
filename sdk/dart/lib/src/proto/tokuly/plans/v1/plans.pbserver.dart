// This is a generated file - do not edit.
//
// Generated from tokuly/plans/v1/plans.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'plans.pb.dart' as $2;
import 'plans.pbjson.dart';

export 'plans.pb.dart';

abstract class FreeServiceBase extends $pb.GeneratedService {
  $async.Future<$2.SetFreeStatusResponse> setFreeStatus(
      $pb.ServerContext ctx, $2.SetFreeStatusRequest request);
  $async.Future<$2.ClearFreeStatusResponse> clearFreeStatus(
      $pb.ServerContext ctx, $2.ClearFreeStatusRequest request);
  $async.Future<$2.GetFreeStatusResponse> getFreeStatus(
      $pb.ServerContext ctx, $2.GetFreeStatusRequest request);
  $async.Future<$2.ListFreeFriendsResponse> listFreeFriends(
      $pb.ServerContext ctx, $2.ListFreeFriendsRequest request);
  $async.Future<$2.AnswerFreeStatusResponse> answerFreeStatus(
      $pb.ServerContext ctx, $2.AnswerFreeStatusRequest request);
  $async.Future<$2.ListFreeAnswersResponse> listFreeAnswers(
      $pb.ServerContext ctx, $2.ListFreeAnswersRequest request);
  $async.Future<$2.SetFreeAlertResponse> setFreeAlert(
      $pb.ServerContext ctx, $2.SetFreeAlertRequest request);
  $async.Future<$2.ListFreeAlertsResponse> listFreeAlerts(
      $pb.ServerContext ctx, $2.ListFreeAlertsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SetFreeStatus':
        return $2.SetFreeStatusRequest();
      case 'ClearFreeStatus':
        return $2.ClearFreeStatusRequest();
      case 'GetFreeStatus':
        return $2.GetFreeStatusRequest();
      case 'ListFreeFriends':
        return $2.ListFreeFriendsRequest();
      case 'AnswerFreeStatus':
        return $2.AnswerFreeStatusRequest();
      case 'ListFreeAnswers':
        return $2.ListFreeAnswersRequest();
      case 'SetFreeAlert':
        return $2.SetFreeAlertRequest();
      case 'ListFreeAlerts':
        return $2.ListFreeAlertsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SetFreeStatus':
        return setFreeStatus(ctx, request as $2.SetFreeStatusRequest);
      case 'ClearFreeStatus':
        return clearFreeStatus(ctx, request as $2.ClearFreeStatusRequest);
      case 'GetFreeStatus':
        return getFreeStatus(ctx, request as $2.GetFreeStatusRequest);
      case 'ListFreeFriends':
        return listFreeFriends(ctx, request as $2.ListFreeFriendsRequest);
      case 'AnswerFreeStatus':
        return answerFreeStatus(ctx, request as $2.AnswerFreeStatusRequest);
      case 'ListFreeAnswers':
        return listFreeAnswers(ctx, request as $2.ListFreeAnswersRequest);
      case 'SetFreeAlert':
        return setFreeAlert(ctx, request as $2.SetFreeAlertRequest);
      case 'ListFreeAlerts':
        return listFreeAlerts(ctx, request as $2.ListFreeAlertsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => FreeServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FreeServiceBase$messageJson;
}

abstract class PlanServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreatePlanResponse> createPlan(
      $pb.ServerContext ctx, $2.CreatePlanRequest request);
  $async.Future<$2.GetPlanResponse> getPlan(
      $pb.ServerContext ctx, $2.GetPlanRequest request);
  $async.Future<$2.UpdatePlanResponse> updatePlan(
      $pb.ServerContext ctx, $2.UpdatePlanRequest request);
  $async.Future<$2.CancelPlanResponse> cancelPlan(
      $pb.ServerContext ctx, $2.CancelPlanRequest request);
  $async.Future<$2.ListPlansResponse> listPlans(
      $pb.ServerContext ctx, $2.ListPlansRequest request);
  $async.Future<$2.InviteToPlanResponse> inviteToPlan(
      $pb.ServerContext ctx, $2.InviteToPlanRequest request);
  $async.Future<$2.RemovePlanParticipantResponse> removePlanParticipant(
      $pb.ServerContext ctx, $2.RemovePlanParticipantRequest request);
  $async.Future<$2.LeavePlanResponse> leavePlan(
      $pb.ServerContext ctx, $2.LeavePlanRequest request);
  $async.Future<$2.SetPlanRoleResponse> setPlanRole(
      $pb.ServerContext ctx, $2.SetPlanRoleRequest request);
  $async.Future<$2.RespondToPlanResponse> respondToPlan(
      $pb.ServerContext ctx, $2.RespondToPlanRequest request);
  $async.Future<$2.AddChecklistItemResponse> addChecklistItem(
      $pb.ServerContext ctx, $2.AddChecklistItemRequest request);
  $async.Future<$2.UpdateChecklistItemResponse> updateChecklistItem(
      $pb.ServerContext ctx, $2.UpdateChecklistItemRequest request);
  $async.Future<$2.RemoveChecklistItemResponse> removeChecklistItem(
      $pb.ServerContext ctx, $2.RemoveChecklistItemRequest request);
  $async.Future<$2.AddExpenseResponse> addExpense(
      $pb.ServerContext ctx, $2.AddExpenseRequest request);
  $async.Future<$2.UpdateExpenseResponse> updateExpense(
      $pb.ServerContext ctx, $2.UpdateExpenseRequest request);
  $async.Future<$2.RemoveExpenseResponse> removeExpense(
      $pb.ServerContext ctx, $2.RemoveExpenseRequest request);
  $async.Future<$2.ListExpensesResponse> listExpenses(
      $pb.ServerContext ctx, $2.ListExpensesRequest request);
  $async.Future<$2.GetSplitResponse> getSplit(
      $pb.ServerContext ctx, $2.GetSplitRequest request);
  $async.Future<$2.SettleTransferResponse> settleTransfer(
      $pb.ServerContext ctx, $2.SettleTransferRequest request);
  $async.Future<$2.RemoveSettlementResponse> removeSettlement(
      $pb.ServerContext ctx, $2.RemoveSettlementRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePlan':
        return $2.CreatePlanRequest();
      case 'GetPlan':
        return $2.GetPlanRequest();
      case 'UpdatePlan':
        return $2.UpdatePlanRequest();
      case 'CancelPlan':
        return $2.CancelPlanRequest();
      case 'ListPlans':
        return $2.ListPlansRequest();
      case 'InviteToPlan':
        return $2.InviteToPlanRequest();
      case 'RemovePlanParticipant':
        return $2.RemovePlanParticipantRequest();
      case 'LeavePlan':
        return $2.LeavePlanRequest();
      case 'SetPlanRole':
        return $2.SetPlanRoleRequest();
      case 'RespondToPlan':
        return $2.RespondToPlanRequest();
      case 'AddChecklistItem':
        return $2.AddChecklistItemRequest();
      case 'UpdateChecklistItem':
        return $2.UpdateChecklistItemRequest();
      case 'RemoveChecklistItem':
        return $2.RemoveChecklistItemRequest();
      case 'AddExpense':
        return $2.AddExpenseRequest();
      case 'UpdateExpense':
        return $2.UpdateExpenseRequest();
      case 'RemoveExpense':
        return $2.RemoveExpenseRequest();
      case 'ListExpenses':
        return $2.ListExpensesRequest();
      case 'GetSplit':
        return $2.GetSplitRequest();
      case 'SettleTransfer':
        return $2.SettleTransferRequest();
      case 'RemoveSettlement':
        return $2.RemoveSettlementRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePlan':
        return createPlan(ctx, request as $2.CreatePlanRequest);
      case 'GetPlan':
        return getPlan(ctx, request as $2.GetPlanRequest);
      case 'UpdatePlan':
        return updatePlan(ctx, request as $2.UpdatePlanRequest);
      case 'CancelPlan':
        return cancelPlan(ctx, request as $2.CancelPlanRequest);
      case 'ListPlans':
        return listPlans(ctx, request as $2.ListPlansRequest);
      case 'InviteToPlan':
        return inviteToPlan(ctx, request as $2.InviteToPlanRequest);
      case 'RemovePlanParticipant':
        return removePlanParticipant(
            ctx, request as $2.RemovePlanParticipantRequest);
      case 'LeavePlan':
        return leavePlan(ctx, request as $2.LeavePlanRequest);
      case 'SetPlanRole':
        return setPlanRole(ctx, request as $2.SetPlanRoleRequest);
      case 'RespondToPlan':
        return respondToPlan(ctx, request as $2.RespondToPlanRequest);
      case 'AddChecklistItem':
        return addChecklistItem(ctx, request as $2.AddChecklistItemRequest);
      case 'UpdateChecklistItem':
        return updateChecklistItem(
            ctx, request as $2.UpdateChecklistItemRequest);
      case 'RemoveChecklistItem':
        return removeChecklistItem(
            ctx, request as $2.RemoveChecklistItemRequest);
      case 'AddExpense':
        return addExpense(ctx, request as $2.AddExpenseRequest);
      case 'UpdateExpense':
        return updateExpense(ctx, request as $2.UpdateExpenseRequest);
      case 'RemoveExpense':
        return removeExpense(ctx, request as $2.RemoveExpenseRequest);
      case 'ListExpenses':
        return listExpenses(ctx, request as $2.ListExpensesRequest);
      case 'GetSplit':
        return getSplit(ctx, request as $2.GetSplitRequest);
      case 'SettleTransfer':
        return settleTransfer(ctx, request as $2.SettleTransferRequest);
      case 'RemoveSettlement':
        return removeSettlement(ctx, request as $2.RemoveSettlementRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PlanServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PlanServiceBase$messageJson;
}

abstract class PollServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreatePollResponse> createPoll(
      $pb.ServerContext ctx, $2.CreatePollRequest request);
  $async.Future<$2.GetPollResponse> getPoll(
      $pb.ServerContext ctx, $2.GetPollRequest request);
  $async.Future<$2.UpdatePollResponse> updatePoll(
      $pb.ServerContext ctx, $2.UpdatePollRequest request);
  $async.Future<$2.ListPollsResponse> listPolls(
      $pb.ServerContext ctx, $2.ListPollsRequest request);
  $async.Future<$2.InviteToPollResponse> inviteToPoll(
      $pb.ServerContext ctx, $2.InviteToPollRequest request);
  $async.Future<$2.AnswerPollResponse> answerPoll(
      $pb.ServerContext ctx, $2.AnswerPollRequest request);
  $async.Future<$2.ClosePollResponse> closePoll(
      $pb.ServerContext ctx, $2.ClosePollRequest request);
  $async.Future<$2.ReopenPollResponse> reopenPoll(
      $pb.ServerContext ctx, $2.ReopenPollRequest request);
  $async.Future<$2.FinalizePollResponse> finalizePoll(
      $pb.ServerContext ctx, $2.FinalizePollRequest request);
  $async.Future<$2.DeletePollResponse> deletePoll(
      $pb.ServerContext ctx, $2.DeletePollRequest request);
  $async.Future<$2.LeavePollResponse> leavePoll(
      $pb.ServerContext ctx, $2.LeavePollRequest request);
  $async.Future<$2.RemovePollParticipantResponse> removePollParticipant(
      $pb.ServerContext ctx, $2.RemovePollParticipantRequest request);
  $async.Future<$2.RemindPollParticipantsResponse> remindPollParticipants(
      $pb.ServerContext ctx, $2.RemindPollParticipantsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePoll':
        return $2.CreatePollRequest();
      case 'GetPoll':
        return $2.GetPollRequest();
      case 'UpdatePoll':
        return $2.UpdatePollRequest();
      case 'ListPolls':
        return $2.ListPollsRequest();
      case 'InviteToPoll':
        return $2.InviteToPollRequest();
      case 'AnswerPoll':
        return $2.AnswerPollRequest();
      case 'ClosePoll':
        return $2.ClosePollRequest();
      case 'ReopenPoll':
        return $2.ReopenPollRequest();
      case 'FinalizePoll':
        return $2.FinalizePollRequest();
      case 'DeletePoll':
        return $2.DeletePollRequest();
      case 'LeavePoll':
        return $2.LeavePollRequest();
      case 'RemovePollParticipant':
        return $2.RemovePollParticipantRequest();
      case 'RemindPollParticipants':
        return $2.RemindPollParticipantsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePoll':
        return createPoll(ctx, request as $2.CreatePollRequest);
      case 'GetPoll':
        return getPoll(ctx, request as $2.GetPollRequest);
      case 'UpdatePoll':
        return updatePoll(ctx, request as $2.UpdatePollRequest);
      case 'ListPolls':
        return listPolls(ctx, request as $2.ListPollsRequest);
      case 'InviteToPoll':
        return inviteToPoll(ctx, request as $2.InviteToPollRequest);
      case 'AnswerPoll':
        return answerPoll(ctx, request as $2.AnswerPollRequest);
      case 'ClosePoll':
        return closePoll(ctx, request as $2.ClosePollRequest);
      case 'ReopenPoll':
        return reopenPoll(ctx, request as $2.ReopenPollRequest);
      case 'FinalizePoll':
        return finalizePoll(ctx, request as $2.FinalizePollRequest);
      case 'DeletePoll':
        return deletePoll(ctx, request as $2.DeletePollRequest);
      case 'LeavePoll':
        return leavePoll(ctx, request as $2.LeavePollRequest);
      case 'RemovePollParticipant':
        return removePollParticipant(
            ctx, request as $2.RemovePollParticipantRequest);
      case 'RemindPollParticipants':
        return remindPollParticipants(
            ctx, request as $2.RemindPollParticipantsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PollServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PollServiceBase$messageJson;
}

abstract class AnniversaryServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateCountdownResponse> createCountdown(
      $pb.ServerContext ctx, $2.CreateCountdownRequest request);
  $async.Future<$2.UpdateCountdownResponse> updateCountdown(
      $pb.ServerContext ctx, $2.UpdateCountdownRequest request);
  $async.Future<$2.DeleteCountdownResponse> deleteCountdown(
      $pb.ServerContext ctx, $2.DeleteCountdownRequest request);
  $async.Future<$2.GetCountdownResponse> getCountdown(
      $pb.ServerContext ctx, $2.GetCountdownRequest request);
  $async.Future<$2.ListCountdownsResponse> listCountdowns(
      $pb.ServerContext ctx, $2.ListCountdownsRequest request);
  $async.Future<$2.StartFriendshipCounterResponse> startFriendshipCounter(
      $pb.ServerContext ctx, $2.StartFriendshipCounterRequest request);
  $async.Future<$2.InviteCoupleResponse> inviteCouple(
      $pb.ServerContext ctx, $2.InviteCoupleRequest request);
  $async.Future<$2.RespondCoupleInviteResponse> respondCoupleInvite(
      $pb.ServerContext ctx, $2.RespondCoupleInviteRequest request);
  $async.Future<$2.UpdateAnniversaryResponse> updateAnniversary(
      $pb.ServerContext ctx, $2.UpdateAnniversaryRequest request);
  $async.Future<$2.EndAnniversaryResponse> endAnniversary(
      $pb.ServerContext ctx, $2.EndAnniversaryRequest request);
  $async.Future<$2.ListAnniversariesResponse> listAnniversaries(
      $pb.ServerContext ctx, $2.ListAnniversariesRequest request);
  $async.Future<$2.ListBirthdaysResponse> listBirthdays(
      $pb.ServerContext ctx, $2.ListBirthdaysRequest request);
  $async.Future<$2.GetPlansSettingsResponse> getPlansSettings(
      $pb.ServerContext ctx, $2.GetPlansSettingsRequest request);
  $async.Future<$2.UpdatePlansSettingsResponse> updatePlansSettings(
      $pb.ServerContext ctx, $2.UpdatePlansSettingsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateCountdown':
        return $2.CreateCountdownRequest();
      case 'UpdateCountdown':
        return $2.UpdateCountdownRequest();
      case 'DeleteCountdown':
        return $2.DeleteCountdownRequest();
      case 'GetCountdown':
        return $2.GetCountdownRequest();
      case 'ListCountdowns':
        return $2.ListCountdownsRequest();
      case 'StartFriendshipCounter':
        return $2.StartFriendshipCounterRequest();
      case 'InviteCouple':
        return $2.InviteCoupleRequest();
      case 'RespondCoupleInvite':
        return $2.RespondCoupleInviteRequest();
      case 'UpdateAnniversary':
        return $2.UpdateAnniversaryRequest();
      case 'EndAnniversary':
        return $2.EndAnniversaryRequest();
      case 'ListAnniversaries':
        return $2.ListAnniversariesRequest();
      case 'ListBirthdays':
        return $2.ListBirthdaysRequest();
      case 'GetPlansSettings':
        return $2.GetPlansSettingsRequest();
      case 'UpdatePlansSettings':
        return $2.UpdatePlansSettingsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateCountdown':
        return createCountdown(ctx, request as $2.CreateCountdownRequest);
      case 'UpdateCountdown':
        return updateCountdown(ctx, request as $2.UpdateCountdownRequest);
      case 'DeleteCountdown':
        return deleteCountdown(ctx, request as $2.DeleteCountdownRequest);
      case 'GetCountdown':
        return getCountdown(ctx, request as $2.GetCountdownRequest);
      case 'ListCountdowns':
        return listCountdowns(ctx, request as $2.ListCountdownsRequest);
      case 'StartFriendshipCounter':
        return startFriendshipCounter(
            ctx, request as $2.StartFriendshipCounterRequest);
      case 'InviteCouple':
        return inviteCouple(ctx, request as $2.InviteCoupleRequest);
      case 'RespondCoupleInvite':
        return respondCoupleInvite(
            ctx, request as $2.RespondCoupleInviteRequest);
      case 'UpdateAnniversary':
        return updateAnniversary(ctx, request as $2.UpdateAnniversaryRequest);
      case 'EndAnniversary':
        return endAnniversary(ctx, request as $2.EndAnniversaryRequest);
      case 'ListAnniversaries':
        return listAnniversaries(ctx, request as $2.ListAnniversariesRequest);
      case 'ListBirthdays':
        return listBirthdays(ctx, request as $2.ListBirthdaysRequest);
      case 'GetPlansSettings':
        return getPlansSettings(ctx, request as $2.GetPlansSettingsRequest);
      case 'UpdatePlansSettings':
        return updatePlansSettings(
            ctx, request as $2.UpdatePlansSettingsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AnniversaryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AnniversaryServiceBase$messageJson;
}

abstract class CalendarServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetCalendarResponse> getCalendar(
      $pb.ServerContext ctx, $2.GetCalendarRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetCalendar':
        return $2.GetCalendarRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetCalendar':
        return getCalendar(ctx, request as $2.GetCalendarRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => CalendarServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CalendarServiceBase$messageJson;
}
