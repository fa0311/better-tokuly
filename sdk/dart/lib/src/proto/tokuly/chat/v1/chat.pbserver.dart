// This is a generated file - do not edit.
//
// Generated from tokuly/chat/v1/chat.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'chat.pb.dart' as $3;
import 'chat.pbjson.dart';

export 'chat.pb.dart';

abstract class ConversationServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetCapabilitiesResponse> getCapabilities(
      $pb.ServerContext ctx, $3.GetCapabilitiesRequest request);
  $async.Future<$3.OpenDirectResponse> openDirect(
      $pb.ServerContext ctx, $3.OpenDirectRequest request);
  $async.Future<$3.CreateGroupResponse> createGroup(
      $pb.ServerContext ctx, $3.CreateGroupRequest request);
  $async.Future<$3.GetConversationResponse> getConversation(
      $pb.ServerContext ctx, $3.GetConversationRequest request);
  $async.Future<$3.ListConversationsResponse> listConversations(
      $pb.ServerContext ctx, $3.ListConversationsRequest request);
  $async.Future<$3.UpdateGroupResponse> updateGroup(
      $pb.ServerContext ctx, $3.UpdateGroupRequest request);
  $async.Future<$3.ListMembersResponse> listMembers(
      $pb.ServerContext ctx, $3.ListMembersRequest request);
  $async.Future<$3.AddMembersResponse> addMembers(
      $pb.ServerContext ctx, $3.AddMembersRequest request);
  $async.Future<$3.RemoveMemberResponse> removeMember(
      $pb.ServerContext ctx, $3.RemoveMemberRequest request);
  $async.Future<$3.SetMemberRoleResponse> setMemberRole(
      $pb.ServerContext ctx, $3.SetMemberRoleRequest request);
  $async.Future<$3.LeaveConversationResponse> leaveConversation(
      $pb.ServerContext ctx, $3.LeaveConversationRequest request);
  $async.Future<$3.UpdatePreferencesResponse> updatePreferences(
      $pb.ServerContext ctx, $3.UpdatePreferencesRequest request);
  $async.Future<$3.HideConversationResponse> hideConversation(
      $pb.ServerContext ctx, $3.HideConversationRequest request);
  $async.Future<$3.RespondToRequestResponse> respondToRequest(
      $pb.ServerContext ctx, $3.RespondToRequestRequest request);
  $async.Future<$3.MarkReadResponse> markRead(
      $pb.ServerContext ctx, $3.MarkReadRequest request);
  $async.Future<$3.GetUnreadCountsResponse> getUnreadCounts(
      $pb.ServerContext ctx, $3.GetUnreadCountsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetCapabilities':
        return $3.GetCapabilitiesRequest();
      case 'OpenDirect':
        return $3.OpenDirectRequest();
      case 'CreateGroup':
        return $3.CreateGroupRequest();
      case 'GetConversation':
        return $3.GetConversationRequest();
      case 'ListConversations':
        return $3.ListConversationsRequest();
      case 'UpdateGroup':
        return $3.UpdateGroupRequest();
      case 'ListMembers':
        return $3.ListMembersRequest();
      case 'AddMembers':
        return $3.AddMembersRequest();
      case 'RemoveMember':
        return $3.RemoveMemberRequest();
      case 'SetMemberRole':
        return $3.SetMemberRoleRequest();
      case 'LeaveConversation':
        return $3.LeaveConversationRequest();
      case 'UpdatePreferences':
        return $3.UpdatePreferencesRequest();
      case 'HideConversation':
        return $3.HideConversationRequest();
      case 'RespondToRequest':
        return $3.RespondToRequestRequest();
      case 'MarkRead':
        return $3.MarkReadRequest();
      case 'GetUnreadCounts':
        return $3.GetUnreadCountsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetCapabilities':
        return getCapabilities(ctx, request as $3.GetCapabilitiesRequest);
      case 'OpenDirect':
        return openDirect(ctx, request as $3.OpenDirectRequest);
      case 'CreateGroup':
        return createGroup(ctx, request as $3.CreateGroupRequest);
      case 'GetConversation':
        return getConversation(ctx, request as $3.GetConversationRequest);
      case 'ListConversations':
        return listConversations(ctx, request as $3.ListConversationsRequest);
      case 'UpdateGroup':
        return updateGroup(ctx, request as $3.UpdateGroupRequest);
      case 'ListMembers':
        return listMembers(ctx, request as $3.ListMembersRequest);
      case 'AddMembers':
        return addMembers(ctx, request as $3.AddMembersRequest);
      case 'RemoveMember':
        return removeMember(ctx, request as $3.RemoveMemberRequest);
      case 'SetMemberRole':
        return setMemberRole(ctx, request as $3.SetMemberRoleRequest);
      case 'LeaveConversation':
        return leaveConversation(ctx, request as $3.LeaveConversationRequest);
      case 'UpdatePreferences':
        return updatePreferences(ctx, request as $3.UpdatePreferencesRequest);
      case 'HideConversation':
        return hideConversation(ctx, request as $3.HideConversationRequest);
      case 'RespondToRequest':
        return respondToRequest(ctx, request as $3.RespondToRequestRequest);
      case 'MarkRead':
        return markRead(ctx, request as $3.MarkReadRequest);
      case 'GetUnreadCounts':
        return getUnreadCounts(ctx, request as $3.GetUnreadCountsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ConversationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ConversationServiceBase$messageJson;
}

abstract class MessageServiceBase extends $pb.GeneratedService {
  $async.Future<$3.SendMessageResponse> sendMessage(
      $pb.ServerContext ctx, $3.SendMessageRequest request);
  $async.Future<$3.SendHelloResponse> sendHello(
      $pb.ServerContext ctx, $3.SendHelloRequest request);
  $async.Future<$3.EditMessageResponse> editMessage(
      $pb.ServerContext ctx, $3.EditMessageRequest request);
  $async.Future<$3.DeleteMessageResponse> deleteMessage(
      $pb.ServerContext ctx, $3.DeleteMessageRequest request);
  $async.Future<$3.GetMessageResponse> getMessage(
      $pb.ServerContext ctx, $3.GetMessageRequest request);
  $async.Future<$3.ListMessagesResponse> listMessages(
      $pb.ServerContext ctx, $3.ListMessagesRequest request);
  $async.Future<$3.SearchMessagesResponse> searchMessages(
      $pb.ServerContext ctx, $3.SearchMessagesRequest request);
  $async.Future<$3.ForwardMessagesResponse> forwardMessages(
      $pb.ServerContext ctx, $3.ForwardMessagesRequest request);
  $async.Future<$3.AddReactionResponse> addReaction(
      $pb.ServerContext ctx, $3.AddReactionRequest request);
  $async.Future<$3.RemoveReactionResponse> removeReaction(
      $pb.ServerContext ctx, $3.RemoveReactionRequest request);
  $async.Future<$3.ListReactionsResponse> listReactions(
      $pb.ServerContext ctx, $3.ListReactionsRequest request);
  $async.Future<$3.PinMessageResponse> pinMessage(
      $pb.ServerContext ctx, $3.PinMessageRequest request);
  $async.Future<$3.UnpinMessageResponse> unpinMessage(
      $pb.ServerContext ctx, $3.UnpinMessageRequest request);
  $async.Future<$3.ListPinnedMessagesResponse> listPinnedMessages(
      $pb.ServerContext ctx, $3.ListPinnedMessagesRequest request);
  $async.Future<$3.ListReadReceiptsResponse> listReadReceipts(
      $pb.ServerContext ctx, $3.ListReadReceiptsRequest request);
  $async.Future<$3.ListSharedMediaResponse> listSharedMedia(
      $pb.ServerContext ctx, $3.ListSharedMediaRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SendMessage':
        return $3.SendMessageRequest();
      case 'SendHello':
        return $3.SendHelloRequest();
      case 'EditMessage':
        return $3.EditMessageRequest();
      case 'DeleteMessage':
        return $3.DeleteMessageRequest();
      case 'GetMessage':
        return $3.GetMessageRequest();
      case 'ListMessages':
        return $3.ListMessagesRequest();
      case 'SearchMessages':
        return $3.SearchMessagesRequest();
      case 'ForwardMessages':
        return $3.ForwardMessagesRequest();
      case 'AddReaction':
        return $3.AddReactionRequest();
      case 'RemoveReaction':
        return $3.RemoveReactionRequest();
      case 'ListReactions':
        return $3.ListReactionsRequest();
      case 'PinMessage':
        return $3.PinMessageRequest();
      case 'UnpinMessage':
        return $3.UnpinMessageRequest();
      case 'ListPinnedMessages':
        return $3.ListPinnedMessagesRequest();
      case 'ListReadReceipts':
        return $3.ListReadReceiptsRequest();
      case 'ListSharedMedia':
        return $3.ListSharedMediaRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SendMessage':
        return sendMessage(ctx, request as $3.SendMessageRequest);
      case 'SendHello':
        return sendHello(ctx, request as $3.SendHelloRequest);
      case 'EditMessage':
        return editMessage(ctx, request as $3.EditMessageRequest);
      case 'DeleteMessage':
        return deleteMessage(ctx, request as $3.DeleteMessageRequest);
      case 'GetMessage':
        return getMessage(ctx, request as $3.GetMessageRequest);
      case 'ListMessages':
        return listMessages(ctx, request as $3.ListMessagesRequest);
      case 'SearchMessages':
        return searchMessages(ctx, request as $3.SearchMessagesRequest);
      case 'ForwardMessages':
        return forwardMessages(ctx, request as $3.ForwardMessagesRequest);
      case 'AddReaction':
        return addReaction(ctx, request as $3.AddReactionRequest);
      case 'RemoveReaction':
        return removeReaction(ctx, request as $3.RemoveReactionRequest);
      case 'ListReactions':
        return listReactions(ctx, request as $3.ListReactionsRequest);
      case 'PinMessage':
        return pinMessage(ctx, request as $3.PinMessageRequest);
      case 'UnpinMessage':
        return unpinMessage(ctx, request as $3.UnpinMessageRequest);
      case 'ListPinnedMessages':
        return listPinnedMessages(ctx, request as $3.ListPinnedMessagesRequest);
      case 'ListReadReceipts':
        return listReadReceipts(ctx, request as $3.ListReadReceiptsRequest);
      case 'ListSharedMedia':
        return listSharedMedia(ctx, request as $3.ListSharedMediaRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MessageServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MessageServiceBase$messageJson;
}

abstract class PovServiceBase extends $pb.GeneratedService {
  $async.Future<$3.RequestPovResponse> requestPov(
      $pb.ServerContext ctx, $3.RequestPovRequest request);
  $async.Future<$3.AnswerPovResponse> answerPov(
      $pb.ServerContext ctx, $3.AnswerPovRequest request);
  $async.Future<$3.DeclinePovResponse> declinePov(
      $pb.ServerContext ctx, $3.DeclinePovRequest request);
  $async.Future<$3.CancelPovResponse> cancelPov(
      $pb.ServerContext ctx, $3.CancelPovRequest request);
  $async.Future<$3.SavePovResponse> savePov(
      $pb.ServerContext ctx, $3.SavePovRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'RequestPov':
        return $3.RequestPovRequest();
      case 'AnswerPov':
        return $3.AnswerPovRequest();
      case 'DeclinePov':
        return $3.DeclinePovRequest();
      case 'CancelPov':
        return $3.CancelPovRequest();
      case 'SavePov':
        return $3.SavePovRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'RequestPov':
        return requestPov(ctx, request as $3.RequestPovRequest);
      case 'AnswerPov':
        return answerPov(ctx, request as $3.AnswerPovRequest);
      case 'DeclinePov':
        return declinePov(ctx, request as $3.DeclinePovRequest);
      case 'CancelPov':
        return cancelPov(ctx, request as $3.CancelPovRequest);
      case 'SavePov':
        return savePov(ctx, request as $3.SavePovRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PovServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PovServiceBase$messageJson;
}

abstract class CallServiceBase extends $pb.GeneratedService {
  $async.Future<$3.StartCallResponse> startCall(
      $pb.ServerContext ctx, $3.StartCallRequest request);
  $async.Future<$3.JoinCallResponse> joinCall(
      $pb.ServerContext ctx, $3.JoinCallRequest request);
  $async.Future<$3.DeclineCallResponse> declineCall(
      $pb.ServerContext ctx, $3.DeclineCallRequest request);
  $async.Future<$3.LeaveCallResponse> leaveCall(
      $pb.ServerContext ctx, $3.LeaveCallRequest request);
  $async.Future<$3.GetCallResponse> getCall(
      $pb.ServerContext ctx, $3.GetCallRequest request);
  $async.Future<$3.ListCallsResponse> listCalls(
      $pb.ServerContext ctx, $3.ListCallsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'StartCall':
        return $3.StartCallRequest();
      case 'JoinCall':
        return $3.JoinCallRequest();
      case 'DeclineCall':
        return $3.DeclineCallRequest();
      case 'LeaveCall':
        return $3.LeaveCallRequest();
      case 'GetCall':
        return $3.GetCallRequest();
      case 'ListCalls':
        return $3.ListCallsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'StartCall':
        return startCall(ctx, request as $3.StartCallRequest);
      case 'JoinCall':
        return joinCall(ctx, request as $3.JoinCallRequest);
      case 'DeclineCall':
        return declineCall(ctx, request as $3.DeclineCallRequest);
      case 'LeaveCall':
        return leaveCall(ctx, request as $3.LeaveCallRequest);
      case 'GetCall':
        return getCall(ctx, request as $3.GetCallRequest);
      case 'ListCalls':
        return listCalls(ctx, request as $3.ListCallsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => CallServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CallServiceBase$messageJson;
}

abstract class AssistServiceBase extends $pb.GeneratedService {
  $async.Future<$3.RewriteDraftResponse> rewriteDraft(
      $pb.ServerContext ctx, $3.RewriteDraftRequest request);
  $async.Future<$3.SuggestRepliesResponse> suggestReplies(
      $pb.ServerContext ctx, $3.SuggestRepliesRequest request);
  $async.Future<$3.TranslateMessageResponse> translateMessage(
      $pb.ServerContext ctx, $3.TranslateMessageRequest request);
  $async.Future<$3.GetAssistSettingsResponse> getAssistSettings(
      $pb.ServerContext ctx, $3.GetAssistSettingsRequest request);
  $async.Future<$3.ChooseAssistProviderResponse> chooseAssistProvider(
      $pb.ServerContext ctx, $3.ChooseAssistProviderRequest request);
  $async.Future<$3.SetOwnApiKeyResponse> setOwnApiKey(
      $pb.ServerContext ctx, $3.SetOwnApiKeyRequest request);
  $async.Future<$3.RemoveOwnApiKeyResponse> removeOwnApiKey(
      $pb.ServerContext ctx, $3.RemoveOwnApiKeyRequest request);
  $async.Future<$3.SetAiMessageConsentResponse> setAiMessageConsent(
      $pb.ServerContext ctx, $3.SetAiMessageConsentRequest request);
  $async.Future<$3.OpenBotConversationResponse> openBotConversation(
      $pb.ServerContext ctx, $3.OpenBotConversationRequest request);
  $async.Future<$3.SetBotEnabledResponse> setBotEnabled(
      $pb.ServerContext ctx, $3.SetBotEnabledRequest request);
  $async.Future<$3.SetBotToolAllowedResponse> setBotToolAllowed(
      $pb.ServerContext ctx, $3.SetBotToolAllowedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'RewriteDraft':
        return $3.RewriteDraftRequest();
      case 'SuggestReplies':
        return $3.SuggestRepliesRequest();
      case 'TranslateMessage':
        return $3.TranslateMessageRequest();
      case 'GetAssistSettings':
        return $3.GetAssistSettingsRequest();
      case 'ChooseAssistProvider':
        return $3.ChooseAssistProviderRequest();
      case 'SetOwnApiKey':
        return $3.SetOwnApiKeyRequest();
      case 'RemoveOwnApiKey':
        return $3.RemoveOwnApiKeyRequest();
      case 'SetAiMessageConsent':
        return $3.SetAiMessageConsentRequest();
      case 'OpenBotConversation':
        return $3.OpenBotConversationRequest();
      case 'SetBotEnabled':
        return $3.SetBotEnabledRequest();
      case 'SetBotToolAllowed':
        return $3.SetBotToolAllowedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'RewriteDraft':
        return rewriteDraft(ctx, request as $3.RewriteDraftRequest);
      case 'SuggestReplies':
        return suggestReplies(ctx, request as $3.SuggestRepliesRequest);
      case 'TranslateMessage':
        return translateMessage(ctx, request as $3.TranslateMessageRequest);
      case 'GetAssistSettings':
        return getAssistSettings(ctx, request as $3.GetAssistSettingsRequest);
      case 'ChooseAssistProvider':
        return chooseAssistProvider(
            ctx, request as $3.ChooseAssistProviderRequest);
      case 'SetOwnApiKey':
        return setOwnApiKey(ctx, request as $3.SetOwnApiKeyRequest);
      case 'RemoveOwnApiKey':
        return removeOwnApiKey(ctx, request as $3.RemoveOwnApiKeyRequest);
      case 'SetAiMessageConsent':
        return setAiMessageConsent(
            ctx, request as $3.SetAiMessageConsentRequest);
      case 'OpenBotConversation':
        return openBotConversation(
            ctx, request as $3.OpenBotConversationRequest);
      case 'SetBotEnabled':
        return setBotEnabled(ctx, request as $3.SetBotEnabledRequest);
      case 'SetBotToolAllowed':
        return setBotToolAllowed(ctx, request as $3.SetBotToolAllowedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => AssistServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AssistServiceBase$messageJson;
}

abstract class AssistAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetAssistInstanceResponse> getAssistInstance(
      $pb.ServerContext ctx, $3.GetAssistInstanceRequest request);
  $async.Future<$3.UpdateAssistProviderResponse> updateAssistProvider(
      $pb.ServerContext ctx, $3.UpdateAssistProviderRequest request);
  $async.Future<$3.SetDefaultAssistProviderResponse> setDefaultAssistProvider(
      $pb.ServerContext ctx, $3.SetDefaultAssistProviderRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetAssistInstance':
        return $3.GetAssistInstanceRequest();
      case 'UpdateAssistProvider':
        return $3.UpdateAssistProviderRequest();
      case 'SetDefaultAssistProvider':
        return $3.SetDefaultAssistProviderRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetAssistInstance':
        return getAssistInstance(ctx, request as $3.GetAssistInstanceRequest);
      case 'UpdateAssistProvider':
        return updateAssistProvider(
            ctx, request as $3.UpdateAssistProviderRequest);
      case 'SetDefaultAssistProvider':
        return setDefaultAssistProvider(
            ctx, request as $3.SetDefaultAssistProviderRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AssistAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AssistAdminServiceBase$messageJson;
}
