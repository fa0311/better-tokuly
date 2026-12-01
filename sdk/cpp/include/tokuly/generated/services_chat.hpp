// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/chat/v1/chat.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_chat.hpp"

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.AssistAdminService — 3 RPCs.
class AssistAdminServiceClient {
 public:
  explicit AssistAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.AssistAdminService"; }

  ::tokuly::chat::v1::GetAssistInstanceResponse getAssistInstance(const ::tokuly::chat::v1::GetAssistInstanceRequest& request) {
    return client_.call<::tokuly::chat::v1::GetAssistInstanceRequest, ::tokuly::chat::v1::GetAssistInstanceResponse>("/tokuly.chat.v1.AssistAdminService/GetAssistInstance", request);
  }
  ::tokuly::chat::v1::UpdateAssistProviderResponse updateAssistProvider(const ::tokuly::chat::v1::UpdateAssistProviderRequest& request) {
    return client_.call<::tokuly::chat::v1::UpdateAssistProviderRequest, ::tokuly::chat::v1::UpdateAssistProviderResponse>("/tokuly.chat.v1.AssistAdminService/UpdateAssistProvider", request);
  }
  ::tokuly::chat::v1::SetDefaultAssistProviderResponse setDefaultAssistProvider(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& request) {
    return client_.call<::tokuly::chat::v1::SetDefaultAssistProviderRequest, ::tokuly::chat::v1::SetDefaultAssistProviderResponse>("/tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.AssistService — 11 RPCs.
class AssistServiceClient {
 public:
  explicit AssistServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.AssistService"; }

  ::tokuly::chat::v1::RewriteDraftResponse rewriteDraft(const ::tokuly::chat::v1::RewriteDraftRequest& request) {
    return client_.call<::tokuly::chat::v1::RewriteDraftRequest, ::tokuly::chat::v1::RewriteDraftResponse>("/tokuly.chat.v1.AssistService/RewriteDraft", request);
  }
  ::tokuly::chat::v1::SuggestRepliesResponse suggestReplies(const ::tokuly::chat::v1::SuggestRepliesRequest& request) {
    return client_.call<::tokuly::chat::v1::SuggestRepliesRequest, ::tokuly::chat::v1::SuggestRepliesResponse>("/tokuly.chat.v1.AssistService/SuggestReplies", request);
  }
  ::tokuly::chat::v1::TranslateMessageResponse translateMessage(const ::tokuly::chat::v1::TranslateMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::TranslateMessageRequest, ::tokuly::chat::v1::TranslateMessageResponse>("/tokuly.chat.v1.AssistService/TranslateMessage", request);
  }
  ::tokuly::chat::v1::GetAssistSettingsResponse getAssistSettings(const ::tokuly::chat::v1::GetAssistSettingsRequest& request) {
    return client_.call<::tokuly::chat::v1::GetAssistSettingsRequest, ::tokuly::chat::v1::GetAssistSettingsResponse>("/tokuly.chat.v1.AssistService/GetAssistSettings", request);
  }
  ::tokuly::chat::v1::ChooseAssistProviderResponse chooseAssistProvider(const ::tokuly::chat::v1::ChooseAssistProviderRequest& request) {
    return client_.call<::tokuly::chat::v1::ChooseAssistProviderRequest, ::tokuly::chat::v1::ChooseAssistProviderResponse>("/tokuly.chat.v1.AssistService/ChooseAssistProvider", request);
  }
  ::tokuly::chat::v1::SetOwnApiKeyResponse setOwnApiKey(const ::tokuly::chat::v1::SetOwnApiKeyRequest& request) {
    return client_.call<::tokuly::chat::v1::SetOwnApiKeyRequest, ::tokuly::chat::v1::SetOwnApiKeyResponse>("/tokuly.chat.v1.AssistService/SetOwnApiKey", request);
  }
  ::tokuly::chat::v1::RemoveOwnApiKeyResponse removeOwnApiKey(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& request) {
    return client_.call<::tokuly::chat::v1::RemoveOwnApiKeyRequest, ::tokuly::chat::v1::RemoveOwnApiKeyResponse>("/tokuly.chat.v1.AssistService/RemoveOwnApiKey", request);
  }
  ::tokuly::chat::v1::SetAiMessageConsentResponse setAiMessageConsent(const ::tokuly::chat::v1::SetAiMessageConsentRequest& request) {
    return client_.call<::tokuly::chat::v1::SetAiMessageConsentRequest, ::tokuly::chat::v1::SetAiMessageConsentResponse>("/tokuly.chat.v1.AssistService/SetAiMessageConsent", request);
  }
  ::tokuly::chat::v1::OpenBotConversationResponse openBotConversation(const ::tokuly::chat::v1::OpenBotConversationRequest& request) {
    return client_.call<::tokuly::chat::v1::OpenBotConversationRequest, ::tokuly::chat::v1::OpenBotConversationResponse>("/tokuly.chat.v1.AssistService/OpenBotConversation", request);
  }
  ::tokuly::chat::v1::SetBotEnabledResponse setBotEnabled(const ::tokuly::chat::v1::SetBotEnabledRequest& request) {
    return client_.call<::tokuly::chat::v1::SetBotEnabledRequest, ::tokuly::chat::v1::SetBotEnabledResponse>("/tokuly.chat.v1.AssistService/SetBotEnabled", request);
  }
  ::tokuly::chat::v1::SetBotToolAllowedResponse setBotToolAllowed(const ::tokuly::chat::v1::SetBotToolAllowedRequest& request) {
    return client_.call<::tokuly::chat::v1::SetBotToolAllowedRequest, ::tokuly::chat::v1::SetBotToolAllowedResponse>("/tokuly.chat.v1.AssistService/SetBotToolAllowed", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.CallService — 6 RPCs.
class CallServiceClient {
 public:
  explicit CallServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.CallService"; }

  ::tokuly::chat::v1::StartCallResponse startCall(const ::tokuly::chat::v1::StartCallRequest& request) {
    return client_.call<::tokuly::chat::v1::StartCallRequest, ::tokuly::chat::v1::StartCallResponse>("/tokuly.chat.v1.CallService/StartCall", request);
  }
  ::tokuly::chat::v1::JoinCallResponse joinCall(const ::tokuly::chat::v1::JoinCallRequest& request) {
    return client_.call<::tokuly::chat::v1::JoinCallRequest, ::tokuly::chat::v1::JoinCallResponse>("/tokuly.chat.v1.CallService/JoinCall", request);
  }
  ::tokuly::chat::v1::DeclineCallResponse declineCall(const ::tokuly::chat::v1::DeclineCallRequest& request) {
    return client_.call<::tokuly::chat::v1::DeclineCallRequest, ::tokuly::chat::v1::DeclineCallResponse>("/tokuly.chat.v1.CallService/DeclineCall", request);
  }
  ::tokuly::chat::v1::LeaveCallResponse leaveCall(const ::tokuly::chat::v1::LeaveCallRequest& request) {
    return client_.call<::tokuly::chat::v1::LeaveCallRequest, ::tokuly::chat::v1::LeaveCallResponse>("/tokuly.chat.v1.CallService/LeaveCall", request);
  }
  ::tokuly::chat::v1::GetCallResponse getCall(const ::tokuly::chat::v1::GetCallRequest& request) {
    return client_.call<::tokuly::chat::v1::GetCallRequest, ::tokuly::chat::v1::GetCallResponse>("/tokuly.chat.v1.CallService/GetCall", request);
  }
  ::tokuly::chat::v1::ListCallsResponse listCalls(const ::tokuly::chat::v1::ListCallsRequest& request) {
    return client_.call<::tokuly::chat::v1::ListCallsRequest, ::tokuly::chat::v1::ListCallsResponse>("/tokuly.chat.v1.CallService/ListCalls", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.ConversationService — 16 RPCs.
class ConversationServiceClient {
 public:
  explicit ConversationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.ConversationService"; }

  ::tokuly::chat::v1::GetCapabilitiesResponse getCapabilities(const ::tokuly::chat::v1::GetCapabilitiesRequest& request) {
    return client_.call<::tokuly::chat::v1::GetCapabilitiesRequest, ::tokuly::chat::v1::GetCapabilitiesResponse>("/tokuly.chat.v1.ConversationService/GetCapabilities", request);
  }
  ::tokuly::chat::v1::OpenDirectResponse openDirect(const ::tokuly::chat::v1::OpenDirectRequest& request) {
    return client_.call<::tokuly::chat::v1::OpenDirectRequest, ::tokuly::chat::v1::OpenDirectResponse>("/tokuly.chat.v1.ConversationService/OpenDirect", request);
  }
  ::tokuly::chat::v1::CreateGroupResponse createGroup(const ::tokuly::chat::v1::CreateGroupRequest& request) {
    return client_.call<::tokuly::chat::v1::CreateGroupRequest, ::tokuly::chat::v1::CreateGroupResponse>("/tokuly.chat.v1.ConversationService/CreateGroup", request);
  }
  ::tokuly::chat::v1::GetConversationResponse getConversation(const ::tokuly::chat::v1::GetConversationRequest& request) {
    return client_.call<::tokuly::chat::v1::GetConversationRequest, ::tokuly::chat::v1::GetConversationResponse>("/tokuly.chat.v1.ConversationService/GetConversation", request);
  }
  ::tokuly::chat::v1::ListConversationsResponse listConversations(const ::tokuly::chat::v1::ListConversationsRequest& request) {
    return client_.call<::tokuly::chat::v1::ListConversationsRequest, ::tokuly::chat::v1::ListConversationsResponse>("/tokuly.chat.v1.ConversationService/ListConversations", request);
  }
  ::tokuly::chat::v1::UpdateGroupResponse updateGroup(const ::tokuly::chat::v1::UpdateGroupRequest& request) {
    return client_.call<::tokuly::chat::v1::UpdateGroupRequest, ::tokuly::chat::v1::UpdateGroupResponse>("/tokuly.chat.v1.ConversationService/UpdateGroup", request);
  }
  ::tokuly::chat::v1::ListMembersResponse listMembers(const ::tokuly::chat::v1::ListMembersRequest& request) {
    return client_.call<::tokuly::chat::v1::ListMembersRequest, ::tokuly::chat::v1::ListMembersResponse>("/tokuly.chat.v1.ConversationService/ListMembers", request);
  }
  ::tokuly::chat::v1::AddMembersResponse addMembers(const ::tokuly::chat::v1::AddMembersRequest& request) {
    return client_.call<::tokuly::chat::v1::AddMembersRequest, ::tokuly::chat::v1::AddMembersResponse>("/tokuly.chat.v1.ConversationService/AddMembers", request);
  }
  ::tokuly::chat::v1::RemoveMemberResponse removeMember(const ::tokuly::chat::v1::RemoveMemberRequest& request) {
    return client_.call<::tokuly::chat::v1::RemoveMemberRequest, ::tokuly::chat::v1::RemoveMemberResponse>("/tokuly.chat.v1.ConversationService/RemoveMember", request);
  }
  ::tokuly::chat::v1::SetMemberRoleResponse setMemberRole(const ::tokuly::chat::v1::SetMemberRoleRequest& request) {
    return client_.call<::tokuly::chat::v1::SetMemberRoleRequest, ::tokuly::chat::v1::SetMemberRoleResponse>("/tokuly.chat.v1.ConversationService/SetMemberRole", request);
  }
  ::tokuly::chat::v1::LeaveConversationResponse leaveConversation(const ::tokuly::chat::v1::LeaveConversationRequest& request) {
    return client_.call<::tokuly::chat::v1::LeaveConversationRequest, ::tokuly::chat::v1::LeaveConversationResponse>("/tokuly.chat.v1.ConversationService/LeaveConversation", request);
  }
  ::tokuly::chat::v1::UpdatePreferencesResponse updatePreferences(const ::tokuly::chat::v1::UpdatePreferencesRequest& request) {
    return client_.call<::tokuly::chat::v1::UpdatePreferencesRequest, ::tokuly::chat::v1::UpdatePreferencesResponse>("/tokuly.chat.v1.ConversationService/UpdatePreferences", request);
  }
  ::tokuly::chat::v1::HideConversationResponse hideConversation(const ::tokuly::chat::v1::HideConversationRequest& request) {
    return client_.call<::tokuly::chat::v1::HideConversationRequest, ::tokuly::chat::v1::HideConversationResponse>("/tokuly.chat.v1.ConversationService/HideConversation", request);
  }
  ::tokuly::chat::v1::RespondToRequestResponse respondToRequest(const ::tokuly::chat::v1::RespondToRequestRequest& request) {
    return client_.call<::tokuly::chat::v1::RespondToRequestRequest, ::tokuly::chat::v1::RespondToRequestResponse>("/tokuly.chat.v1.ConversationService/RespondToRequest", request);
  }
  ::tokuly::chat::v1::MarkReadResponse markRead(const ::tokuly::chat::v1::MarkReadRequest& request) {
    return client_.call<::tokuly::chat::v1::MarkReadRequest, ::tokuly::chat::v1::MarkReadResponse>("/tokuly.chat.v1.ConversationService/MarkRead", request);
  }
  ::tokuly::chat::v1::GetUnreadCountsResponse getUnreadCounts(const ::tokuly::chat::v1::GetUnreadCountsRequest& request) {
    return client_.call<::tokuly::chat::v1::GetUnreadCountsRequest, ::tokuly::chat::v1::GetUnreadCountsResponse>("/tokuly.chat.v1.ConversationService/GetUnreadCounts", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.MessageService — 16 RPCs.
class MessageServiceClient {
 public:
  explicit MessageServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.MessageService"; }

  ::tokuly::chat::v1::SendMessageResponse sendMessage(const ::tokuly::chat::v1::SendMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::SendMessageRequest, ::tokuly::chat::v1::SendMessageResponse>("/tokuly.chat.v1.MessageService/SendMessage", request);
  }
  ::tokuly::chat::v1::SendHelloResponse sendHello(const ::tokuly::chat::v1::SendHelloRequest& request) {
    return client_.call<::tokuly::chat::v1::SendHelloRequest, ::tokuly::chat::v1::SendHelloResponse>("/tokuly.chat.v1.MessageService/SendHello", request);
  }
  ::tokuly::chat::v1::EditMessageResponse editMessage(const ::tokuly::chat::v1::EditMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::EditMessageRequest, ::tokuly::chat::v1::EditMessageResponse>("/tokuly.chat.v1.MessageService/EditMessage", request);
  }
  ::tokuly::chat::v1::DeleteMessageResponse deleteMessage(const ::tokuly::chat::v1::DeleteMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::DeleteMessageRequest, ::tokuly::chat::v1::DeleteMessageResponse>("/tokuly.chat.v1.MessageService/DeleteMessage", request);
  }
  ::tokuly::chat::v1::GetMessageResponse getMessage(const ::tokuly::chat::v1::GetMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::GetMessageRequest, ::tokuly::chat::v1::GetMessageResponse>("/tokuly.chat.v1.MessageService/GetMessage", request);
  }
  ::tokuly::chat::v1::ListMessagesResponse listMessages(const ::tokuly::chat::v1::ListMessagesRequest& request) {
    return client_.call<::tokuly::chat::v1::ListMessagesRequest, ::tokuly::chat::v1::ListMessagesResponse>("/tokuly.chat.v1.MessageService/ListMessages", request);
  }
  ::tokuly::chat::v1::SearchMessagesResponse searchMessages(const ::tokuly::chat::v1::SearchMessagesRequest& request) {
    return client_.call<::tokuly::chat::v1::SearchMessagesRequest, ::tokuly::chat::v1::SearchMessagesResponse>("/tokuly.chat.v1.MessageService/SearchMessages", request);
  }
  ::tokuly::chat::v1::ForwardMessagesResponse forwardMessages(const ::tokuly::chat::v1::ForwardMessagesRequest& request) {
    return client_.call<::tokuly::chat::v1::ForwardMessagesRequest, ::tokuly::chat::v1::ForwardMessagesResponse>("/tokuly.chat.v1.MessageService/ForwardMessages", request);
  }
  ::tokuly::chat::v1::AddReactionResponse addReaction(const ::tokuly::chat::v1::AddReactionRequest& request) {
    return client_.call<::tokuly::chat::v1::AddReactionRequest, ::tokuly::chat::v1::AddReactionResponse>("/tokuly.chat.v1.MessageService/AddReaction", request);
  }
  ::tokuly::chat::v1::RemoveReactionResponse removeReaction(const ::tokuly::chat::v1::RemoveReactionRequest& request) {
    return client_.call<::tokuly::chat::v1::RemoveReactionRequest, ::tokuly::chat::v1::RemoveReactionResponse>("/tokuly.chat.v1.MessageService/RemoveReaction", request);
  }
  ::tokuly::chat::v1::ListReactionsResponse listReactions(const ::tokuly::chat::v1::ListReactionsRequest& request) {
    return client_.call<::tokuly::chat::v1::ListReactionsRequest, ::tokuly::chat::v1::ListReactionsResponse>("/tokuly.chat.v1.MessageService/ListReactions", request);
  }
  ::tokuly::chat::v1::PinMessageResponse pinMessage(const ::tokuly::chat::v1::PinMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::PinMessageRequest, ::tokuly::chat::v1::PinMessageResponse>("/tokuly.chat.v1.MessageService/PinMessage", request);
  }
  ::tokuly::chat::v1::UnpinMessageResponse unpinMessage(const ::tokuly::chat::v1::UnpinMessageRequest& request) {
    return client_.call<::tokuly::chat::v1::UnpinMessageRequest, ::tokuly::chat::v1::UnpinMessageResponse>("/tokuly.chat.v1.MessageService/UnpinMessage", request);
  }
  ::tokuly::chat::v1::ListPinnedMessagesResponse listPinnedMessages(const ::tokuly::chat::v1::ListPinnedMessagesRequest& request) {
    return client_.call<::tokuly::chat::v1::ListPinnedMessagesRequest, ::tokuly::chat::v1::ListPinnedMessagesResponse>("/tokuly.chat.v1.MessageService/ListPinnedMessages", request);
  }
  ::tokuly::chat::v1::ListReadReceiptsResponse listReadReceipts(const ::tokuly::chat::v1::ListReadReceiptsRequest& request) {
    return client_.call<::tokuly::chat::v1::ListReadReceiptsRequest, ::tokuly::chat::v1::ListReadReceiptsResponse>("/tokuly.chat.v1.MessageService/ListReadReceipts", request);
  }
  ::tokuly::chat::v1::ListSharedMediaResponse listSharedMedia(const ::tokuly::chat::v1::ListSharedMediaRequest& request) {
    return client_.call<::tokuly::chat::v1::ListSharedMediaRequest, ::tokuly::chat::v1::ListSharedMediaResponse>("/tokuly.chat.v1.MessageService/ListSharedMedia", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

namespace tokuly {
namespace chat {
namespace v1 {
// tokuly.chat.v1.PovService — 5 RPCs.
class PovServiceClient {
 public:
  explicit PovServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.chat.v1.PovService"; }

  ::tokuly::chat::v1::RequestPovResponse requestPov(const ::tokuly::chat::v1::RequestPovRequest& request) {
    return client_.call<::tokuly::chat::v1::RequestPovRequest, ::tokuly::chat::v1::RequestPovResponse>("/tokuly.chat.v1.PovService/RequestPov", request);
  }
  ::tokuly::chat::v1::AnswerPovResponse answerPov(const ::tokuly::chat::v1::AnswerPovRequest& request) {
    return client_.call<::tokuly::chat::v1::AnswerPovRequest, ::tokuly::chat::v1::AnswerPovResponse>("/tokuly.chat.v1.PovService/AnswerPov", request);
  }
  ::tokuly::chat::v1::DeclinePovResponse declinePov(const ::tokuly::chat::v1::DeclinePovRequest& request) {
    return client_.call<::tokuly::chat::v1::DeclinePovRequest, ::tokuly::chat::v1::DeclinePovResponse>("/tokuly.chat.v1.PovService/DeclinePov", request);
  }
  ::tokuly::chat::v1::CancelPovResponse cancelPov(const ::tokuly::chat::v1::CancelPovRequest& request) {
    return client_.call<::tokuly::chat::v1::CancelPovRequest, ::tokuly::chat::v1::CancelPovResponse>("/tokuly.chat.v1.PovService/CancelPov", request);
  }
  ::tokuly::chat::v1::SavePovResponse savePov(const ::tokuly::chat::v1::SavePovRequest& request) {
    return client_.call<::tokuly::chat::v1::SavePovRequest, ::tokuly::chat::v1::SavePovResponse>("/tokuly.chat.v1.PovService/SavePov", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

