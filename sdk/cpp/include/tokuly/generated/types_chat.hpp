// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/chat/v1/chat.proto), generator cpp-generate/1
#pragma once

#include <cstdint>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <variant>
#include <vector>

#include "tokuly/error.hpp"
#include "tokuly/json.hpp"
#include "tokuly/types.hpp"
#include "tokuly/generated/types_common.hpp"
#include "tokuly/generated/types_media.hpp"

namespace tokuly {
namespace chat {
namespace v1 {
struct AddMembersRequest;
struct AddMembersResponse;
struct AddReactionRequest;
struct AddReactionResponse;
struct AnswerPovRequest;
struct AnswerPovResponse;
struct AssistInstance;
struct AssistProviderConfig;
struct AssistProviderOption;
struct AssistSettings;
struct Call;
struct CallChanged;
struct CallCredentials;
struct CallParticipant;
struct CallSummary;
struct CancelPovRequest;
struct CancelPovResponse;
struct Capabilities;
struct ChatEvent;
struct ChooseAssistProviderRequest;
struct ChooseAssistProviderResponse;
struct Conversation;
struct ConversationRemoved;
struct ConversationUpdated;
struct CreateGroupRequest;
struct CreateGroupResponse;
struct DeclineCallRequest;
struct DeclineCallResponse;
struct DeclinePovRequest;
struct DeclinePovResponse;
struct DeleteMessageRequest;
struct DeleteMessageResponse;
struct EditMessageRequest;
struct EditMessageResponse;
struct ForwardMessagesRequest;
struct ForwardMessagesResponse;
struct GetAssistInstanceRequest;
struct GetAssistInstanceResponse;
struct GetAssistSettingsRequest;
struct GetAssistSettingsResponse;
struct GetCallRequest;
struct GetCallResponse;
struct GetCapabilitiesRequest;
struct GetCapabilitiesResponse;
struct GetConversationRequest;
struct GetConversationResponse;
struct GetMessageRequest;
struct GetMessageResponse;
struct GetUnreadCountsRequest;
struct GetUnreadCountsResponse;
struct HideConversationRequest;
struct HideConversationResponse;
struct JoinCallRequest;
struct JoinCallResponse;
struct LeaveCallRequest;
struct LeaveCallResponse;
struct LeaveConversationRequest;
struct LeaveConversationResponse;
struct ListCallsRequest;
struct ListCallsResponse;
struct ListConversationsRequest;
struct ListConversationsResponse;
struct ListMembersRequest;
struct ListMembersResponse;
struct ListMessagesRequest;
struct ListMessagesResponse;
struct ListPinnedMessagesRequest;
struct ListPinnedMessagesResponse;
struct ListReactionsRequest;
struct ListReactionsResponse;
struct ListReadReceiptsRequest;
struct ListReadReceiptsResponse;
struct ListSharedMediaRequest;
struct ListSharedMediaResponse;
struct LocationShare;
struct MarkReadRequest;
struct MarkReadResponse;
struct Member;
struct Mention;
struct Message;
struct MessageCreated;
struct MessageUpdated;
struct OpenBotConversationRequest;
struct OpenBotConversationResponse;
struct OpenDirectRequest;
struct OpenDirectResponse;
struct OwnApiKey;
struct PinMessageRequest;
struct PinMessageResponse;
struct PovReply;
struct PovRequest;
struct PresenceChanged;
struct Reaction;
struct ReactionChanged;
struct ReactionCount;
struct ReadCursor;
struct ReadReceipt;
struct ReadReceiptChanged;
struct RemoveMemberRequest;
struct RemoveMemberResponse;
struct RemoveOwnApiKeyRequest;
struct RemoveOwnApiKeyResponse;
struct RemoveReactionRequest;
struct RemoveReactionResponse;
struct ReplyReference;
struct RequestPovRequest;
struct RequestPovResponse;
struct RespondToRequestRequest;
struct RespondToRequestResponse;
struct RewriteDraftRequest;
struct RewriteDraftResponse;
struct SavePovRequest;
struct SavePovResponse;
struct SearchMessagesRequest;
struct SearchMessagesResponse;
struct SendHelloRequest;
struct SendHelloResponse;
struct SendMessageRequest;
struct SendMessageResponse;
struct SetAiMessageConsentRequest;
struct SetAiMessageConsentResponse;
struct SetBotEnabledRequest;
struct SetBotEnabledResponse;
struct SetBotToolAllowedRequest;
struct SetBotToolAllowedResponse;
struct SetDefaultAssistProviderRequest;
struct SetDefaultAssistProviderResponse;
struct SetMemberRoleRequest;
struct SetMemberRoleResponse;
struct SetOwnApiKeyRequest;
struct SetOwnApiKeyResponse;
struct SharedMedia;
struct StartCallRequest;
struct StartCallResponse;
struct SuggestRepliesRequest;
struct SuggestRepliesResponse;
struct SystemEvent;
struct TranslateMessageRequest;
struct TranslateMessageResponse;
struct TypingChanged;
struct UnpinMessageRequest;
struct UnpinMessageResponse;
struct UnreadCounts;
struct UpdateAssistProviderRequest;
struct UpdateAssistProviderResponse;
struct UpdateGroupRequest;
struct UpdateGroupResponse;
struct UpdatePreferencesRequest;
struct UpdatePreferencesResponse;
struct ViewerState;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AiProvider : int32_t {
  AI_PROVIDER_UNSPECIFIED = 0,
  AI_PROVIDER_ANTHROPIC = 1,
  AI_PROVIDER_OPENAI = 2,
  AI_PROVIDER_OPENAI_COMPATIBLE = 3,
};

enum class ApiKeyChange : int32_t {
  API_KEY_CHANGE_UNSPECIFIED = 0,
  API_KEY_CHANGE_SET = 1,
  API_KEY_CHANGE_CLEAR = 2,
};

enum class BotTool : int32_t {
  BOT_TOOL_UNSPECIFIED = 0,
  BOT_TOOL_PLANS = 1,
};

enum class CallEndReason : int32_t {
  CALL_END_REASON_UNSPECIFIED = 0,
  CALL_END_REASON_COMPLETED = 1,
  CALL_END_REASON_MISSED = 2,
  CALL_END_REASON_DECLINED = 3,
  CALL_END_REASON_CANCELLED = 4,
  CALL_END_REASON_FAILED = 5,
};

enum class CallParticipantState : int32_t {
  CALL_PARTICIPANT_STATE_UNSPECIFIED = 0,
  CALL_PARTICIPANT_STATE_RINGING = 1,
  CALL_PARTICIPANT_STATE_JOINED = 2,
  CALL_PARTICIPANT_STATE_DECLINED = 3,
  CALL_PARTICIPANT_STATE_LEFT = 4,
  CALL_PARTICIPANT_STATE_MISSED = 5,
};

enum class CallState : int32_t {
  CALL_STATE_UNSPECIFIED = 0,
  CALL_STATE_RINGING = 1,
  CALL_STATE_ACTIVE = 2,
  CALL_STATE_ENDED = 3,
};

enum class ConversationFilter : int32_t {
  CONVERSATION_FILTER_UNSPECIFIED = 0,
  CONVERSATION_FILTER_INBOX = 1,
  CONVERSATION_FILTER_REQUESTS = 2,
  CONVERSATION_FILTER_ARCHIVED = 3,
};

enum class ConversationKind : int32_t {
  CONVERSATION_KIND_UNSPECIFIED = 0,
  CONVERSATION_KIND_DIRECT = 1,
  CONVERSATION_KIND_GROUP = 2,
};

enum class ConversationRemovalReason : int32_t {
  CONVERSATION_REMOVAL_REASON_UNSPECIFIED = 0,
  CONVERSATION_REMOVAL_REASON_LEFT = 1,
  CONVERSATION_REMOVAL_REASON_REMOVED = 2,
  CONVERSATION_REMOVAL_REASON_HIDDEN = 3,
  CONVERSATION_REMOVAL_REASON_DECLINED = 4,
};

enum class MemberRole : int32_t {
  MEMBER_ROLE_UNSPECIFIED = 0,
  MEMBER_ROLE_MEMBER = 1,
  MEMBER_ROLE_ADMIN = 2,
  MEMBER_ROLE_OWNER = 3,
};

enum class MessageKind : int32_t {
  MESSAGE_KIND_UNSPECIFIED = 0,
  MESSAGE_KIND_TEXT = 1,
  MESSAGE_KIND_STAMP = 2,
  MESSAGE_KIND_MEDIA = 3,
  MESSAGE_KIND_LOCATION = 4,
  MESSAGE_KIND_HELLO = 5,
  MESSAGE_KIND_SYSTEM = 6,
  MESSAGE_KIND_CALL = 7,
  MESSAGE_KIND_POV_REQUEST = 8,
};

enum class MessageUpdateReason : int32_t {
  MESSAGE_UPDATE_REASON_UNSPECIFIED = 0,
  MESSAGE_UPDATE_REASON_EDITED = 1,
  MESSAGE_UPDATE_REASON_DELETED = 2,
  MESSAGE_UPDATE_REASON_LINK_PREVIEW = 3,
  MESSAGE_UPDATE_REASON_ATTACHMENT = 4,
  MESSAGE_UPDATE_REASON_PINNED = 5,
  MESSAGE_UPDATE_REASON_UNPINNED = 6,
  MESSAGE_UPDATE_REASON_CALL = 7,
  MESSAGE_UPDATE_REASON_POV = 8,
};

enum class PovState : int32_t {
  POV_STATE_UNSPECIFIED = 0,
  POV_STATE_OPEN = 1,
  POV_STATE_ANSWERED = 2,
  POV_STATE_DECLINED = 3,
  POV_STATE_CANCELLED = 4,
  POV_STATE_EXPIRED = 5,
};

enum class RequestState : int32_t {
  REQUEST_STATE_UNSPECIFIED = 0,
  REQUEST_STATE_ACCEPTED = 1,
  REQUEST_STATE_PENDING = 2,
  REQUEST_STATE_DECLINED = 3,
};

enum class RewriteTone : int32_t {
  REWRITE_TONE_UNSPECIFIED = 0,
  REWRITE_TONE_CASUAL = 1,
  REWRITE_TONE_POLITE = 2,
  REWRITE_TONE_CUTE = 3,
  REWRITE_TONE_FUNNY = 4,
  REWRITE_TONE_COOL = 5,
  REWRITE_TONE_EXCITED = 6,
  REWRITE_TONE_SHORTER = 7,
  REWRITE_TONE_KANSAI = 8,
};

enum class SharedMediaFilter : int32_t {
  SHARED_MEDIA_FILTER_UNSPECIFIED = 0,
  SHARED_MEDIA_FILTER_VISUAL = 1,
  SHARED_MEDIA_FILTER_AUDIO = 2,
  SHARED_MEDIA_FILTER_FILES = 3,
};

enum class SystemEventType : int32_t {
  SYSTEM_EVENT_TYPE_UNSPECIFIED = 0,
  SYSTEM_EVENT_TYPE_GROUP_CREATED = 1,
  SYSTEM_EVENT_TYPE_MEMBERS_ADDED = 2,
  SYSTEM_EVENT_TYPE_MEMBER_LEFT = 3,
  SYSTEM_EVENT_TYPE_MEMBER_REMOVED = 4,
  SYSTEM_EVENT_TYPE_GROUP_RENAMED = 5,
  SYSTEM_EVENT_TYPE_ICON_CHANGED = 6,
  SYSTEM_EVENT_TYPE_OWNER_CHANGED = 7,
  SYSTEM_EVENT_TYPE_ADMIN_ADDED = 8,
  SYSTEM_EVENT_TYPE_ADMIN_REMOVED = 9,
  SYSTEM_EVENT_TYPE_MESSAGE_PINNED = 10,
  SYSTEM_EVENT_TYPE_NOTICE = 11,
};

struct AddMembersRequest {
  std::string conversation_id{};
  std::vector<std::string> user_ids;
};

struct AddMembersResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
  std::vector<std::unique_ptr<::tokuly::chat::v1::Member>> added;
};

struct AddReactionRequest {
  std::string message_id{};
  std::string emoji{};
};

struct AddReactionResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReactionCount>> reactions;
};

struct AnswerPovRequest {
  std::string request_id{};
  std::vector<std::string> attachment_asset_ids;
  std::string client_id{};
  std::string text{};
};

struct AnswerPovResponse {
  std::unique_ptr<::tokuly::chat::v1::PovRequest> request;
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct AssistInstance {
  std::vector<std::unique_ptr<::tokuly::chat::v1::AssistProviderConfig>> providers;
  ::tokuly::chat::v1::AiProvider default_provider{};
  ::tokuly::chat::v1::AiProvider effective_default{};
};

struct AssistProviderConfig {
  ::tokuly::chat::v1::AiProvider provider{};
  bool enabled{};
  std::string model{};
  std::string base_url{};
  bool api_key_set{};
  std::string api_key_last4{};
  bool allow_private_host{};
  bool from_environment{};
  ::tokuly::Timestamp updated_at{};
  bool ready{};
};

struct AssistProviderOption {
  ::tokuly::chat::v1::AiProvider provider{};
  std::string recipient{};
  std::string model{};
  bool is_default{};
  bool accepts_own_key{};
  bool usable{};
};

struct AssistSettings {
  std::vector<std::unique_ptr<::tokuly::chat::v1::AssistProviderOption>> providers;
  ::tokuly::chat::v1::AiProvider chosen_provider{};
  bool off{};
  ::tokuly::chat::v1::AiProvider effective_provider{};
  std::string effective_recipient{};
  std::vector<std::unique_ptr<::tokuly::chat::v1::OwnApiKey>> own_keys;
  bool allow_message_use{};
  bool allow_message_use_is_default{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> bot;
  bool bot_enabled{};
  bool bot_enabled_is_default{};
  std::vector<::tokuly::chat::v1::BotTool> bot_tools_allowed;
};

struct Call {
  std::string id{};
  std::string conversation_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> started_by;
  bool video{};
  ::tokuly::chat::v1::CallState state{};
  ::tokuly::chat::v1::CallEndReason end_reason{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp answered_at{};
  ::tokuly::Timestamp ended_at{};
  int32_t duration_seconds{};
  ::tokuly::Timestamp ring_expires_at{};
  std::vector<std::unique_ptr<::tokuly::chat::v1::CallParticipant>> participants;
  std::string message_id{};
};

struct CallChanged {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
};

struct CallCredentials {
  std::string url{};
  std::string token{};
  std::string room{};
  ::tokuly::Timestamp expires_at{};
};

struct CallParticipant {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::chat::v1::CallParticipantState state{};
  ::tokuly::Timestamp joined_at{};
  ::tokuly::Timestamp left_at{};
};

struct CallSummary {
  std::string call_id{};
  bool video{};
  ::tokuly::chat::v1::CallState state{};
  ::tokuly::chat::v1::CallEndReason end_reason{};
  int32_t duration_seconds{};
  std::string started_by_id{};
};

struct CancelPovRequest {
  std::string request_id{};
};

struct CancelPovResponse {
  std::unique_ptr<::tokuly::chat::v1::PovRequest> request;
};

struct Capabilities {
  int32_t max_text_length{};
  int32_t max_attachments{};
  int32_t max_group_members{};
  int32_t edit_window_seconds{};
  int32_t request_message_limit{};
  int32_t max_pinned_messages{};
  int32_t pov_answer_seconds{};
  int32_t pov_reply_seconds{};
  bool calls_enabled{};
  int32_t ring_seconds{};
  bool assist_enabled{};
};

struct ChatEvent {
  struct Oneof_event_message_created { std::unique_ptr<::tokuly::chat::v1::MessageCreated> value; };
  struct Oneof_event_message_updated { std::unique_ptr<::tokuly::chat::v1::MessageUpdated> value; };
  struct Oneof_event_reaction_changed { std::unique_ptr<::tokuly::chat::v1::ReactionChanged> value; };
  struct Oneof_event_read_receipt { std::unique_ptr<::tokuly::chat::v1::ReadReceiptChanged> value; };
  struct Oneof_event_typing { std::unique_ptr<::tokuly::chat::v1::TypingChanged> value; };
  struct Oneof_event_presence { std::unique_ptr<::tokuly::chat::v1::PresenceChanged> value; };
  struct Oneof_event_conversation_updated { std::unique_ptr<::tokuly::chat::v1::ConversationUpdated> value; };
  struct Oneof_event_conversation_removed { std::unique_ptr<::tokuly::chat::v1::ConversationRemoved> value; };
  struct Oneof_event_call { std::unique_ptr<::tokuly::chat::v1::CallChanged> value; };
  enum class EventCase { kNone = 0, kMessageCreated, kMessageUpdated, kReactionChanged, kReadReceipt, kTyping, kPresence, kConversationUpdated, kConversationRemoved, kCall };
  std::variant<std::monostate, Oneof_event_message_created, Oneof_event_message_updated, Oneof_event_reaction_changed, Oneof_event_read_receipt, Oneof_event_typing, Oneof_event_presence, Oneof_event_conversation_updated, Oneof_event_conversation_removed, Oneof_event_call> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_message_created>(event)) return EventCase::kMessageCreated;
    if (std::holds_alternative<Oneof_event_message_updated>(event)) return EventCase::kMessageUpdated;
    if (std::holds_alternative<Oneof_event_reaction_changed>(event)) return EventCase::kReactionChanged;
    if (std::holds_alternative<Oneof_event_read_receipt>(event)) return EventCase::kReadReceipt;
    if (std::holds_alternative<Oneof_event_typing>(event)) return EventCase::kTyping;
    if (std::holds_alternative<Oneof_event_presence>(event)) return EventCase::kPresence;
    if (std::holds_alternative<Oneof_event_conversation_updated>(event)) return EventCase::kConversationUpdated;
    if (std::holds_alternative<Oneof_event_conversation_removed>(event)) return EventCase::kConversationRemoved;
    if (std::holds_alternative<Oneof_event_call>(event)) return EventCase::kCall;
    return EventCase::kNone;
  }
};

struct ChooseAssistProviderRequest {
  ::tokuly::chat::v1::AiProvider provider{};
  bool off{};
};

struct ChooseAssistProviderResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct Conversation {
  std::string id{};
  ::tokuly::chat::v1::ConversationKind kind{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  int32_t member_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> members;
  std::unique_ptr<::tokuly::chat::v1::Message> last_message;
  int64_t last_seq{};
  ::tokuly::Timestamp last_activity_at{};
  ::tokuly::Timestamp created_at{};
  bool read_only{};
  std::string active_call_id{};
  std::unique_ptr<::tokuly::chat::v1::ViewerState> viewer;
};

struct ConversationRemoved {
  std::string conversation_id{};
  ::tokuly::chat::v1::ConversationRemovalReason reason{};
};

struct ConversationUpdated {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct CreateGroupRequest {
  std::string name{};
  std::vector<std::string> member_ids;
  std::string icon_asset_id{};
};

struct CreateGroupResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct DeclineCallRequest {
  std::string call_id{};
};

struct DeclineCallResponse {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
};

struct DeclinePovRequest {
  std::string request_id{};
};

struct DeclinePovResponse {
  std::unique_ptr<::tokuly::chat::v1::PovRequest> request;
};

struct DeleteMessageRequest {
  std::string message_id{};
};

struct DeleteMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct EditMessageRequest {
  std::string message_id{};
  std::string text{};
};

struct EditMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct ForwardMessagesRequest {
  std::vector<std::string> message_ids;
  std::vector<std::string> conversation_ids;
  std::string client_id{};
};

struct ForwardMessagesResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Message>> messages;
};

struct GetAssistInstanceRequest {
};

struct GetAssistInstanceResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistInstance> instance;
};

struct GetAssistSettingsRequest {
};

struct GetAssistSettingsResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct GetCallRequest {
  std::string call_id{};
};

struct GetCallResponse {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
};

struct GetCapabilitiesRequest {
};

struct GetCapabilitiesResponse {
  std::unique_ptr<::tokuly::chat::v1::Capabilities> capabilities;
};

struct GetConversationRequest {
  std::string conversation_id{};
};

struct GetConversationResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReadCursor>> read_cursors;
  std::vector<std::string> present_user_ids;
  std::unique_ptr<::tokuly::chat::v1::PovRequest> open_pov_request;
  std::unique_ptr<::tokuly::chat::v1::Call> active_call;
};

struct GetMessageRequest {
  std::string message_id{};
};

struct GetMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct GetUnreadCountsRequest {
};

struct GetUnreadCountsResponse {
  std::unique_ptr<::tokuly::chat::v1::UnreadCounts> unread;
};

struct HideConversationRequest {
  std::string conversation_id{};
  bool clear_history{};
};

struct HideConversationResponse {
};

struct JoinCallRequest {
  std::string call_id{};
};

struct JoinCallResponse {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
  std::unique_ptr<::tokuly::chat::v1::CallCredentials> credentials;
};

struct LeaveCallRequest {
  std::string call_id{};
};

struct LeaveCallResponse {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
};

struct LeaveConversationRequest {
  std::string conversation_id{};
};

struct LeaveConversationResponse {
};

struct ListCallsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  bool missed_only{};
};

struct ListCallsResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Call>> calls;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListConversationsRequest {
  ::tokuly::chat::v1::ConversationFilter filter{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListConversationsResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Conversation>> conversations;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::unique_ptr<::tokuly::chat::v1::UnreadCounts> unread;
};

struct ListMembersRequest {
  std::string conversation_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMembersResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Member>> members;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMessagesRequest {
  std::string conversation_id{};
  int32_t limit{};
  struct Oneof_position_before { std::string value; };
  struct Oneof_position_after { std::string value; };
  struct Oneof_position_around_message_id { std::string value; };
  struct Oneof_position_around_unread { bool value; };
  enum class PositionCase { kNone = 0, kBefore, kAfter, kAroundMessageId, kAroundUnread };
  std::variant<std::monostate, Oneof_position_before, Oneof_position_after, Oneof_position_around_message_id, Oneof_position_around_unread> position;
  PositionCase position_case() const {
    if (std::holds_alternative<Oneof_position_before>(position)) return PositionCase::kBefore;
    if (std::holds_alternative<Oneof_position_after>(position)) return PositionCase::kAfter;
    if (std::holds_alternative<Oneof_position_around_message_id>(position)) return PositionCase::kAroundMessageId;
    if (std::holds_alternative<Oneof_position_around_unread>(position)) return PositionCase::kAroundUnread;
    return PositionCase::kNone;
  }
};

struct ListMessagesResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Message>> messages;
  std::string older_cursor{};
  bool has_older{};
  std::string newer_cursor{};
  bool has_newer{};
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReadCursor>> read_cursors;
};

struct ListPinnedMessagesRequest {
  std::string conversation_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPinnedMessagesResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Message>> messages;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReactionsRequest {
  std::string message_id{};
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReactionsResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Reaction>> reactions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReadReceiptsRequest {
  std::string message_id{};
};

struct ListReadReceiptsResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReadReceipt>> receipts;
  int32_t unread_member_count{};
};

struct ListSharedMediaRequest {
  std::string conversation_id{};
  ::tokuly::chat::v1::SharedMediaFilter filter{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSharedMediaResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::SharedMedia>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct LocationShare {
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  std::string name{};
  std::string address{};
};

struct MarkReadRequest {
  std::string conversation_id{};
  std::string message_id{};
};

struct MarkReadResponse {
  int64_t read_seq{};
  int32_t unread_count{};
  std::unique_ptr<::tokuly::chat::v1::UnreadCounts> unread;
};

struct Member {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::chat::v1::MemberRole role{};
  ::tokuly::Timestamp joined_at{};
  std::string added_by_id{};
};

struct Mention {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string handle{};
};

struct Message {
  std::string id{};
  std::string conversation_id{};
  int64_t seq{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> sender;
  ::tokuly::chat::v1::MessageKind kind{};
  std::string client_id{};
  std::string text{};
  std::vector<std::unique_ptr<::tokuly::chat::v1::Mention>> mentions;
  bool mentions_everyone{};
  int32_t big_emoji_count{};
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::vector<std::unique_ptr<::tokuly::media::v1::Attachment>> attachments;
  std::unique_ptr<::tokuly::chat::v1::LocationShare> location;
  std::unique_ptr<::tokuly::media::v1::LinkPreview> link_preview;
  std::unique_ptr<::tokuly::chat::v1::ReplyReference> reply_to;
  bool forwarded{};
  std::unique_ptr<::tokuly::chat::v1::SystemEvent> system;
  std::unique_ptr<::tokuly::chat::v1::CallSummary> call;
  std::unique_ptr<::tokuly::chat::v1::PovRequest> pov_request;
  std::unique_ptr<::tokuly::chat::v1::PovReply> pov_reply;
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReactionCount>> reactions;
  bool pinned{};
  int32_t read_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp edited_at{};
  bool deleted{};
};

struct MessageCreated {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct MessageUpdated {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
  ::tokuly::chat::v1::MessageUpdateReason reason{};
};

struct OpenBotConversationRequest {
};

struct OpenBotConversationResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct OpenDirectRequest {
  std::string user_id{};
};

struct OpenDirectResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct OwnApiKey {
  ::tokuly::chat::v1::AiProvider provider{};
  std::string last4{};
  ::tokuly::Timestamp set_at{};
};

struct PinMessageRequest {
  std::string message_id{};
};

struct PinMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct PovReply {
  std::string request_id{};
  ::tokuly::Timestamp expires_at{};
  bool saved{};
  bool expired{};
};

struct PovRequest {
  std::string id{};
  std::string conversation_id{};
  std::string requester_id{};
  std::string target_id{};
  std::string note{};
  ::tokuly::chat::v1::PovState state{};
  ::tokuly::Timestamp expires_at{};
  std::string request_message_id{};
  std::string reply_message_id{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp answered_at{};
  bool saved{};
  ::tokuly::Timestamp reply_expires_at{};
  bool reply_expired{};
};

struct PresenceChanged {
  std::string conversation_id{};
  std::vector<std::string> present_user_ids;
};

struct Reaction {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string emoji{};
  ::tokuly::Timestamp created_at{};
};

struct ReactionChanged {
  std::string conversation_id{};
  std::string message_id{};
  std::string emoji{};
  std::string user_id{};
  bool added{};
  int32_t count{};
};

struct ReactionCount {
  std::string emoji{};
  int32_t count{};
  bool reacted_by_me{};
};

struct ReadCursor {
  std::string user_id{};
  int64_t read_seq{};
  ::tokuly::Timestamp read_at{};
};

struct ReadReceipt {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp read_at{};
};

struct ReadReceiptChanged {
  std::string conversation_id{};
  std::string user_id{};
  int64_t read_seq{};
  ::tokuly::Timestamp read_at{};
};

struct RemoveMemberRequest {
  std::string conversation_id{};
  std::string user_id{};
};

struct RemoveMemberResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct RemoveOwnApiKeyRequest {
  ::tokuly::chat::v1::AiProvider provider{};
};

struct RemoveOwnApiKeyResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct RemoveReactionRequest {
  std::string message_id{};
  std::string emoji{};
};

struct RemoveReactionResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::ReactionCount>> reactions;
};

struct ReplyReference {
  std::string message_id{};
  int64_t seq{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> sender;
  ::tokuly::chat::v1::MessageKind kind{};
  std::string text{};
  std::string thumbnail_url{};
  bool unavailable{};
};

struct RequestPovRequest {
  std::string conversation_id{};
  std::string note{};
};

struct RequestPovResponse {
  std::unique_ptr<::tokuly::chat::v1::PovRequest> request;
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct RespondToRequestRequest {
  std::string conversation_id{};
  bool accept{};
};

struct RespondToRequestResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct RewriteDraftRequest {
  std::string text{};
  ::tokuly::chat::v1::RewriteTone tone{};
};

struct RewriteDraftResponse {
  std::string text{};
};

struct SavePovRequest {
  std::string request_id{};
};

struct SavePovResponse {
  std::unique_ptr<::tokuly::chat::v1::PovRequest> request;
};

struct SearchMessagesRequest {
  std::string conversation_id{};
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct SearchMessagesResponse {
  std::vector<std::unique_ptr<::tokuly::chat::v1::Message>> messages;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct SendHelloRequest {
  std::string user_id{};
};

struct SendHelloResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct SendMessageRequest {
  std::string conversation_id{};
  std::string client_id{};
  std::string text{};
  std::string stamp_id{};
  std::vector<std::string> attachment_asset_ids;
  std::unique_ptr<::tokuly::chat::v1::LocationShare> location;
  std::string reply_to_message_id{};
};

struct SendMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
  bool duplicate{};
};

struct SetAiMessageConsentRequest {
  bool allow{};
};

struct SetAiMessageConsentResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct SetBotEnabledRequest {
  bool enabled{};
};

struct SetBotEnabledResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct SetBotToolAllowedRequest {
  ::tokuly::chat::v1::BotTool tool{};
  bool allowed{};
};

struct SetBotToolAllowedResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct SetDefaultAssistProviderRequest {
  ::tokuly::chat::v1::AiProvider provider{};
};

struct SetDefaultAssistProviderResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistInstance> instance;
};

struct SetMemberRoleRequest {
  std::string conversation_id{};
  std::string user_id{};
  ::tokuly::chat::v1::MemberRole role{};
};

struct SetMemberRoleResponse {
  std::unique_ptr<::tokuly::chat::v1::Member> member;
};

struct SetOwnApiKeyRequest {
  ::tokuly::chat::v1::AiProvider provider{};
  std::string api_key{};
};

struct SetOwnApiKeyResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistSettings> settings;
};

struct SharedMedia {
  std::string message_id{};
  int64_t seq{};
  std::string sender_id{};
  std::unique_ptr<::tokuly::media::v1::Attachment> attachment;
  ::tokuly::Timestamp created_at{};
};

struct StartCallRequest {
  std::string conversation_id{};
  bool video{};
};

struct StartCallResponse {
  std::unique_ptr<::tokuly::chat::v1::Call> call;
  std::unique_ptr<::tokuly::chat::v1::CallCredentials> credentials;
};

struct SuggestRepliesRequest {
  std::string conversation_id{};
};

struct SuggestRepliesResponse {
  std::vector<std::string> replies;
  int32_t skipped_messages{};
};

struct SystemEvent {
  ::tokuly::chat::v1::SystemEventType type{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> targets;
  std::string text{};
  std::string message_id{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> notice;
};

struct TranslateMessageRequest {
  std::string message_id{};
  std::string target_language{};
};

struct TranslateMessageResponse {
  std::string text{};
  std::string source_language{};
  std::string target_language{};
};

struct TypingChanged {
  std::string conversation_id{};
  std::string user_id{};
  bool typing{};
};

struct UnpinMessageRequest {
  std::string message_id{};
};

struct UnpinMessageResponse {
  std::unique_ptr<::tokuly::chat::v1::Message> message;
};

struct UnreadCounts {
  int32_t badge{};
  int32_t unread_conversations{};
  int32_t pending_requests{};
  int32_t archived_unread{};
};

struct UpdateAssistProviderRequest {
  ::tokuly::chat::v1::AiProvider provider{};
  bool enabled{};
  std::string model{};
  std::string base_url{};
  ::tokuly::chat::v1::ApiKeyChange api_key_change{};
  std::string api_key{};
  bool allow_private_host{};
};

struct UpdateAssistProviderResponse {
  std::unique_ptr<::tokuly::chat::v1::AssistInstance> instance;
};

struct UpdateGroupRequest {
  std::string conversation_id{};
  std::optional<std::string> name;
  std::optional<std::string> icon_asset_id;
};

struct UpdateGroupResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct UpdatePreferencesRequest {
  std::string conversation_id{};
  std::optional<bool> pinned;
  std::optional<bool> muted;
  ::tokuly::Timestamp muted_until{};
  std::optional<bool> archived;
};

struct UpdatePreferencesResponse {
  std::unique_ptr<::tokuly::chat::v1::Conversation> conversation;
};

struct ViewerState {
  ::tokuly::chat::v1::MemberRole role{};
  ::tokuly::chat::v1::RequestState request_state{};
  int32_t unread_count{};
  int32_t unread_mention_count{};
  int64_t read_seq{};
  bool pinned{};
  bool muted{};
  ::tokuly::Timestamp muted_until{};
  bool archived{};
  bool hidden{};
  ::tokuly::Timestamp joined_at{};
  int64_t history_from_seq{};
  int32_t request_messages_left{};
};

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::AiProvider value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AiProvider& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ApiKeyChange value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ApiKeyChange& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::BotTool value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::BotTool& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallEndReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallEndReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallParticipantState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallParticipantState& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallState& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationRemovalReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationRemovalReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MemberRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MemberRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MessageKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MessageUpdateReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageUpdateReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::PovState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovState& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::RequestState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestState& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::RewriteTone value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteTone& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::SharedMediaFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SharedMediaFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::SystemEventType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SystemEventType& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddMembersRequest& out);
inline bool operator==(const ::tokuly::chat::v1::AddMembersRequest& a, const ::tokuly::chat::v1::AddMembersRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::AddMembersRequest& a, const ::tokuly::chat::v1::AddMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddMembersResponse& out);
inline bool operator==(const ::tokuly::chat::v1::AddMembersResponse& a, const ::tokuly::chat::v1::AddMembersResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::AddMembersResponse& a, const ::tokuly::chat::v1::AddMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddReactionRequest& out);
inline bool operator==(const ::tokuly::chat::v1::AddReactionRequest& a, const ::tokuly::chat::v1::AddReactionRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::AddReactionRequest& a, const ::tokuly::chat::v1::AddReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddReactionResponse& out);
inline bool operator==(const ::tokuly::chat::v1::AddReactionResponse& a, const ::tokuly::chat::v1::AddReactionResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::AddReactionResponse& a, const ::tokuly::chat::v1::AddReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AnswerPovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AnswerPovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::AnswerPovRequest& a, const ::tokuly::chat::v1::AnswerPovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::AnswerPovRequest& a, const ::tokuly::chat::v1::AnswerPovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AnswerPovResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AnswerPovResponse& out);
inline bool operator==(const ::tokuly::chat::v1::AnswerPovResponse& a, const ::tokuly::chat::v1::AnswerPovResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::AnswerPovResponse& a, const ::tokuly::chat::v1::AnswerPovResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistInstance& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistInstance& out);
inline bool operator==(const ::tokuly::chat::v1::AssistInstance& a, const ::tokuly::chat::v1::AssistInstance& b);
inline bool operator!=(const ::tokuly::chat::v1::AssistInstance& a, const ::tokuly::chat::v1::AssistInstance& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistProviderConfig& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistProviderConfig& out);
inline bool operator==(const ::tokuly::chat::v1::AssistProviderConfig& a, const ::tokuly::chat::v1::AssistProviderConfig& b);
inline bool operator!=(const ::tokuly::chat::v1::AssistProviderConfig& a, const ::tokuly::chat::v1::AssistProviderConfig& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistProviderOption& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistProviderOption& out);
inline bool operator==(const ::tokuly::chat::v1::AssistProviderOption& a, const ::tokuly::chat::v1::AssistProviderOption& b);
inline bool operator!=(const ::tokuly::chat::v1::AssistProviderOption& a, const ::tokuly::chat::v1::AssistProviderOption& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistSettings& out);
inline bool operator==(const ::tokuly::chat::v1::AssistSettings& a, const ::tokuly::chat::v1::AssistSettings& b);
inline bool operator!=(const ::tokuly::chat::v1::AssistSettings& a, const ::tokuly::chat::v1::AssistSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Call& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Call& out);
inline bool operator==(const ::tokuly::chat::v1::Call& a, const ::tokuly::chat::v1::Call& b);
inline bool operator!=(const ::tokuly::chat::v1::Call& a, const ::tokuly::chat::v1::Call& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallChanged& out);
inline bool operator==(const ::tokuly::chat::v1::CallChanged& a, const ::tokuly::chat::v1::CallChanged& b);
inline bool operator!=(const ::tokuly::chat::v1::CallChanged& a, const ::tokuly::chat::v1::CallChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallCredentials& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallCredentials& out);
inline bool operator==(const ::tokuly::chat::v1::CallCredentials& a, const ::tokuly::chat::v1::CallCredentials& b);
inline bool operator!=(const ::tokuly::chat::v1::CallCredentials& a, const ::tokuly::chat::v1::CallCredentials& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallParticipant& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallParticipant& out);
inline bool operator==(const ::tokuly::chat::v1::CallParticipant& a, const ::tokuly::chat::v1::CallParticipant& b);
inline bool operator!=(const ::tokuly::chat::v1::CallParticipant& a, const ::tokuly::chat::v1::CallParticipant& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallSummary& out);
inline bool operator==(const ::tokuly::chat::v1::CallSummary& a, const ::tokuly::chat::v1::CallSummary& b);
inline bool operator!=(const ::tokuly::chat::v1::CallSummary& a, const ::tokuly::chat::v1::CallSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CancelPovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CancelPovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::CancelPovRequest& a, const ::tokuly::chat::v1::CancelPovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::CancelPovRequest& a, const ::tokuly::chat::v1::CancelPovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CancelPovResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CancelPovResponse& out);
inline bool operator==(const ::tokuly::chat::v1::CancelPovResponse& a, const ::tokuly::chat::v1::CancelPovResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::CancelPovResponse& a, const ::tokuly::chat::v1::CancelPovResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Capabilities& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Capabilities& out);
inline bool operator==(const ::tokuly::chat::v1::Capabilities& a, const ::tokuly::chat::v1::Capabilities& b);
inline bool operator!=(const ::tokuly::chat::v1::Capabilities& a, const ::tokuly::chat::v1::Capabilities& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChatEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChatEvent& out);
inline bool operator==(const ::tokuly::chat::v1::ChatEvent& a, const ::tokuly::chat::v1::ChatEvent& b);
inline bool operator!=(const ::tokuly::chat::v1::ChatEvent& a, const ::tokuly::chat::v1::ChatEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChooseAssistProviderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChooseAssistProviderRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ChooseAssistProviderRequest& a, const ::tokuly::chat::v1::ChooseAssistProviderRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ChooseAssistProviderRequest& a, const ::tokuly::chat::v1::ChooseAssistProviderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChooseAssistProviderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChooseAssistProviderResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ChooseAssistProviderResponse& a, const ::tokuly::chat::v1::ChooseAssistProviderResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ChooseAssistProviderResponse& a, const ::tokuly::chat::v1::ChooseAssistProviderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Conversation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Conversation& out);
inline bool operator==(const ::tokuly::chat::v1::Conversation& a, const ::tokuly::chat::v1::Conversation& b);
inline bool operator!=(const ::tokuly::chat::v1::Conversation& a, const ::tokuly::chat::v1::Conversation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ConversationRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationRemoved& out);
inline bool operator==(const ::tokuly::chat::v1::ConversationRemoved& a, const ::tokuly::chat::v1::ConversationRemoved& b);
inline bool operator!=(const ::tokuly::chat::v1::ConversationRemoved& a, const ::tokuly::chat::v1::ConversationRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ConversationUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationUpdated& out);
inline bool operator==(const ::tokuly::chat::v1::ConversationUpdated& a, const ::tokuly::chat::v1::ConversationUpdated& b);
inline bool operator!=(const ::tokuly::chat::v1::ConversationUpdated& a, const ::tokuly::chat::v1::ConversationUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CreateGroupRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CreateGroupRequest& out);
inline bool operator==(const ::tokuly::chat::v1::CreateGroupRequest& a, const ::tokuly::chat::v1::CreateGroupRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::CreateGroupRequest& a, const ::tokuly::chat::v1::CreateGroupRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CreateGroupResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CreateGroupResponse& out);
inline bool operator==(const ::tokuly::chat::v1::CreateGroupResponse& a, const ::tokuly::chat::v1::CreateGroupResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::CreateGroupResponse& a, const ::tokuly::chat::v1::CreateGroupResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclineCallRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclineCallRequest& out);
inline bool operator==(const ::tokuly::chat::v1::DeclineCallRequest& a, const ::tokuly::chat::v1::DeclineCallRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::DeclineCallRequest& a, const ::tokuly::chat::v1::DeclineCallRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclineCallResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclineCallResponse& out);
inline bool operator==(const ::tokuly::chat::v1::DeclineCallResponse& a, const ::tokuly::chat::v1::DeclineCallResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::DeclineCallResponse& a, const ::tokuly::chat::v1::DeclineCallResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclinePovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclinePovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::DeclinePovRequest& a, const ::tokuly::chat::v1::DeclinePovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::DeclinePovRequest& a, const ::tokuly::chat::v1::DeclinePovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclinePovResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclinePovResponse& out);
inline bool operator==(const ::tokuly::chat::v1::DeclinePovResponse& a, const ::tokuly::chat::v1::DeclinePovResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::DeclinePovResponse& a, const ::tokuly::chat::v1::DeclinePovResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeleteMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeleteMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::DeleteMessageRequest& a, const ::tokuly::chat::v1::DeleteMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::DeleteMessageRequest& a, const ::tokuly::chat::v1::DeleteMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeleteMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeleteMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::DeleteMessageResponse& a, const ::tokuly::chat::v1::DeleteMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::DeleteMessageResponse& a, const ::tokuly::chat::v1::DeleteMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::EditMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::EditMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::EditMessageRequest& a, const ::tokuly::chat::v1::EditMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::EditMessageRequest& a, const ::tokuly::chat::v1::EditMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::EditMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::EditMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::EditMessageResponse& a, const ::tokuly::chat::v1::EditMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::EditMessageResponse& a, const ::tokuly::chat::v1::EditMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ForwardMessagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ForwardMessagesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ForwardMessagesRequest& a, const ::tokuly::chat::v1::ForwardMessagesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ForwardMessagesRequest& a, const ::tokuly::chat::v1::ForwardMessagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ForwardMessagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ForwardMessagesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ForwardMessagesResponse& a, const ::tokuly::chat::v1::ForwardMessagesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ForwardMessagesResponse& a, const ::tokuly::chat::v1::ForwardMessagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistInstanceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistInstanceRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetAssistInstanceRequest& a, const ::tokuly::chat::v1::GetAssistInstanceRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetAssistInstanceRequest& a, const ::tokuly::chat::v1::GetAssistInstanceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistInstanceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistInstanceResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetAssistInstanceResponse& a, const ::tokuly::chat::v1::GetAssistInstanceResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetAssistInstanceResponse& a, const ::tokuly::chat::v1::GetAssistInstanceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistSettingsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetAssistSettingsRequest& a, const ::tokuly::chat::v1::GetAssistSettingsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetAssistSettingsRequest& a, const ::tokuly::chat::v1::GetAssistSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistSettingsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetAssistSettingsResponse& a, const ::tokuly::chat::v1::GetAssistSettingsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetAssistSettingsResponse& a, const ::tokuly::chat::v1::GetAssistSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCallRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCallRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetCallRequest& a, const ::tokuly::chat::v1::GetCallRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetCallRequest& a, const ::tokuly::chat::v1::GetCallRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCallResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCallResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetCallResponse& a, const ::tokuly::chat::v1::GetCallResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetCallResponse& a, const ::tokuly::chat::v1::GetCallResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCapabilitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCapabilitiesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetCapabilitiesRequest& a, const ::tokuly::chat::v1::GetCapabilitiesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetCapabilitiesRequest& a, const ::tokuly::chat::v1::GetCapabilitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCapabilitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCapabilitiesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetCapabilitiesResponse& a, const ::tokuly::chat::v1::GetCapabilitiesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetCapabilitiesResponse& a, const ::tokuly::chat::v1::GetCapabilitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetConversationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetConversationRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetConversationRequest& a, const ::tokuly::chat::v1::GetConversationRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetConversationRequest& a, const ::tokuly::chat::v1::GetConversationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetConversationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetConversationResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetConversationResponse& a, const ::tokuly::chat::v1::GetConversationResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetConversationResponse& a, const ::tokuly::chat::v1::GetConversationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetMessageRequest& a, const ::tokuly::chat::v1::GetMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetMessageRequest& a, const ::tokuly::chat::v1::GetMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetMessageResponse& a, const ::tokuly::chat::v1::GetMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetMessageResponse& a, const ::tokuly::chat::v1::GetMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetUnreadCountsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetUnreadCountsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::GetUnreadCountsRequest& a, const ::tokuly::chat::v1::GetUnreadCountsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::GetUnreadCountsRequest& a, const ::tokuly::chat::v1::GetUnreadCountsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetUnreadCountsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetUnreadCountsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::GetUnreadCountsResponse& a, const ::tokuly::chat::v1::GetUnreadCountsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::GetUnreadCountsResponse& a, const ::tokuly::chat::v1::GetUnreadCountsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::HideConversationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::HideConversationRequest& out);
inline bool operator==(const ::tokuly::chat::v1::HideConversationRequest& a, const ::tokuly::chat::v1::HideConversationRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::HideConversationRequest& a, const ::tokuly::chat::v1::HideConversationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::HideConversationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::HideConversationResponse& out);
inline bool operator==(const ::tokuly::chat::v1::HideConversationResponse& a, const ::tokuly::chat::v1::HideConversationResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::HideConversationResponse& a, const ::tokuly::chat::v1::HideConversationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::JoinCallRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::JoinCallRequest& out);
inline bool operator==(const ::tokuly::chat::v1::JoinCallRequest& a, const ::tokuly::chat::v1::JoinCallRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::JoinCallRequest& a, const ::tokuly::chat::v1::JoinCallRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::JoinCallResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::JoinCallResponse& out);
inline bool operator==(const ::tokuly::chat::v1::JoinCallResponse& a, const ::tokuly::chat::v1::JoinCallResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::JoinCallResponse& a, const ::tokuly::chat::v1::JoinCallResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveCallRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveCallRequest& out);
inline bool operator==(const ::tokuly::chat::v1::LeaveCallRequest& a, const ::tokuly::chat::v1::LeaveCallRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::LeaveCallRequest& a, const ::tokuly::chat::v1::LeaveCallRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveCallResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveCallResponse& out);
inline bool operator==(const ::tokuly::chat::v1::LeaveCallResponse& a, const ::tokuly::chat::v1::LeaveCallResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::LeaveCallResponse& a, const ::tokuly::chat::v1::LeaveCallResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveConversationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveConversationRequest& out);
inline bool operator==(const ::tokuly::chat::v1::LeaveConversationRequest& a, const ::tokuly::chat::v1::LeaveConversationRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::LeaveConversationRequest& a, const ::tokuly::chat::v1::LeaveConversationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveConversationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveConversationResponse& out);
inline bool operator==(const ::tokuly::chat::v1::LeaveConversationResponse& a, const ::tokuly::chat::v1::LeaveConversationResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::LeaveConversationResponse& a, const ::tokuly::chat::v1::LeaveConversationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListCallsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListCallsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListCallsRequest& a, const ::tokuly::chat::v1::ListCallsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListCallsRequest& a, const ::tokuly::chat::v1::ListCallsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListCallsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListCallsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListCallsResponse& a, const ::tokuly::chat::v1::ListCallsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListCallsResponse& a, const ::tokuly::chat::v1::ListCallsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListConversationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListConversationsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListConversationsRequest& a, const ::tokuly::chat::v1::ListConversationsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListConversationsRequest& a, const ::tokuly::chat::v1::ListConversationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListConversationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListConversationsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListConversationsResponse& a, const ::tokuly::chat::v1::ListConversationsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListConversationsResponse& a, const ::tokuly::chat::v1::ListConversationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMembersRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListMembersRequest& a, const ::tokuly::chat::v1::ListMembersRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListMembersRequest& a, const ::tokuly::chat::v1::ListMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMembersResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListMembersResponse& a, const ::tokuly::chat::v1::ListMembersResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListMembersResponse& a, const ::tokuly::chat::v1::ListMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMessagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMessagesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListMessagesRequest& a, const ::tokuly::chat::v1::ListMessagesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListMessagesRequest& a, const ::tokuly::chat::v1::ListMessagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMessagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMessagesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListMessagesResponse& a, const ::tokuly::chat::v1::ListMessagesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListMessagesResponse& a, const ::tokuly::chat::v1::ListMessagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListPinnedMessagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListPinnedMessagesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListPinnedMessagesRequest& a, const ::tokuly::chat::v1::ListPinnedMessagesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListPinnedMessagesRequest& a, const ::tokuly::chat::v1::ListPinnedMessagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListPinnedMessagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListPinnedMessagesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListPinnedMessagesResponse& a, const ::tokuly::chat::v1::ListPinnedMessagesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListPinnedMessagesResponse& a, const ::tokuly::chat::v1::ListPinnedMessagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReactionsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListReactionsRequest& a, const ::tokuly::chat::v1::ListReactionsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListReactionsRequest& a, const ::tokuly::chat::v1::ListReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReactionsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListReactionsResponse& a, const ::tokuly::chat::v1::ListReactionsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListReactionsResponse& a, const ::tokuly::chat::v1::ListReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReadReceiptsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReadReceiptsRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListReadReceiptsRequest& a, const ::tokuly::chat::v1::ListReadReceiptsRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListReadReceiptsRequest& a, const ::tokuly::chat::v1::ListReadReceiptsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReadReceiptsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReadReceiptsResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListReadReceiptsResponse& a, const ::tokuly::chat::v1::ListReadReceiptsResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListReadReceiptsResponse& a, const ::tokuly::chat::v1::ListReadReceiptsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListSharedMediaRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListSharedMediaRequest& out);
inline bool operator==(const ::tokuly::chat::v1::ListSharedMediaRequest& a, const ::tokuly::chat::v1::ListSharedMediaRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::ListSharedMediaRequest& a, const ::tokuly::chat::v1::ListSharedMediaRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListSharedMediaResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListSharedMediaResponse& out);
inline bool operator==(const ::tokuly::chat::v1::ListSharedMediaResponse& a, const ::tokuly::chat::v1::ListSharedMediaResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::ListSharedMediaResponse& a, const ::tokuly::chat::v1::ListSharedMediaResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LocationShare& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LocationShare& out);
inline bool operator==(const ::tokuly::chat::v1::LocationShare& a, const ::tokuly::chat::v1::LocationShare& b);
inline bool operator!=(const ::tokuly::chat::v1::LocationShare& a, const ::tokuly::chat::v1::LocationShare& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MarkReadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MarkReadRequest& out);
inline bool operator==(const ::tokuly::chat::v1::MarkReadRequest& a, const ::tokuly::chat::v1::MarkReadRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::MarkReadRequest& a, const ::tokuly::chat::v1::MarkReadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MarkReadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MarkReadResponse& out);
inline bool operator==(const ::tokuly::chat::v1::MarkReadResponse& a, const ::tokuly::chat::v1::MarkReadResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::MarkReadResponse& a, const ::tokuly::chat::v1::MarkReadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Member& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Member& out);
inline bool operator==(const ::tokuly::chat::v1::Member& a, const ::tokuly::chat::v1::Member& b);
inline bool operator!=(const ::tokuly::chat::v1::Member& a, const ::tokuly::chat::v1::Member& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Mention& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Mention& out);
inline bool operator==(const ::tokuly::chat::v1::Mention& a, const ::tokuly::chat::v1::Mention& b);
inline bool operator!=(const ::tokuly::chat::v1::Mention& a, const ::tokuly::chat::v1::Mention& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Message& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Message& out);
inline bool operator==(const ::tokuly::chat::v1::Message& a, const ::tokuly::chat::v1::Message& b);
inline bool operator!=(const ::tokuly::chat::v1::Message& a, const ::tokuly::chat::v1::Message& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MessageCreated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageCreated& out);
inline bool operator==(const ::tokuly::chat::v1::MessageCreated& a, const ::tokuly::chat::v1::MessageCreated& b);
inline bool operator!=(const ::tokuly::chat::v1::MessageCreated& a, const ::tokuly::chat::v1::MessageCreated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MessageUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageUpdated& out);
inline bool operator==(const ::tokuly::chat::v1::MessageUpdated& a, const ::tokuly::chat::v1::MessageUpdated& b);
inline bool operator!=(const ::tokuly::chat::v1::MessageUpdated& a, const ::tokuly::chat::v1::MessageUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenBotConversationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenBotConversationRequest& out);
inline bool operator==(const ::tokuly::chat::v1::OpenBotConversationRequest& a, const ::tokuly::chat::v1::OpenBotConversationRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::OpenBotConversationRequest& a, const ::tokuly::chat::v1::OpenBotConversationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenBotConversationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenBotConversationResponse& out);
inline bool operator==(const ::tokuly::chat::v1::OpenBotConversationResponse& a, const ::tokuly::chat::v1::OpenBotConversationResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::OpenBotConversationResponse& a, const ::tokuly::chat::v1::OpenBotConversationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenDirectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenDirectRequest& out);
inline bool operator==(const ::tokuly::chat::v1::OpenDirectRequest& a, const ::tokuly::chat::v1::OpenDirectRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::OpenDirectRequest& a, const ::tokuly::chat::v1::OpenDirectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenDirectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenDirectResponse& out);
inline bool operator==(const ::tokuly::chat::v1::OpenDirectResponse& a, const ::tokuly::chat::v1::OpenDirectResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::OpenDirectResponse& a, const ::tokuly::chat::v1::OpenDirectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OwnApiKey& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OwnApiKey& out);
inline bool operator==(const ::tokuly::chat::v1::OwnApiKey& a, const ::tokuly::chat::v1::OwnApiKey& b);
inline bool operator!=(const ::tokuly::chat::v1::OwnApiKey& a, const ::tokuly::chat::v1::OwnApiKey& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PinMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PinMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::PinMessageRequest& a, const ::tokuly::chat::v1::PinMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::PinMessageRequest& a, const ::tokuly::chat::v1::PinMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PinMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PinMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::PinMessageResponse& a, const ::tokuly::chat::v1::PinMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::PinMessageResponse& a, const ::tokuly::chat::v1::PinMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PovReply& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovReply& out);
inline bool operator==(const ::tokuly::chat::v1::PovReply& a, const ::tokuly::chat::v1::PovReply& b);
inline bool operator!=(const ::tokuly::chat::v1::PovReply& a, const ::tokuly::chat::v1::PovReply& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::PovRequest& a, const ::tokuly::chat::v1::PovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::PovRequest& a, const ::tokuly::chat::v1::PovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PresenceChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PresenceChanged& out);
inline bool operator==(const ::tokuly::chat::v1::PresenceChanged& a, const ::tokuly::chat::v1::PresenceChanged& b);
inline bool operator!=(const ::tokuly::chat::v1::PresenceChanged& a, const ::tokuly::chat::v1::PresenceChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Reaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Reaction& out);
inline bool operator==(const ::tokuly::chat::v1::Reaction& a, const ::tokuly::chat::v1::Reaction& b);
inline bool operator!=(const ::tokuly::chat::v1::Reaction& a, const ::tokuly::chat::v1::Reaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReactionChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReactionChanged& out);
inline bool operator==(const ::tokuly::chat::v1::ReactionChanged& a, const ::tokuly::chat::v1::ReactionChanged& b);
inline bool operator!=(const ::tokuly::chat::v1::ReactionChanged& a, const ::tokuly::chat::v1::ReactionChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReactionCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReactionCount& out);
inline bool operator==(const ::tokuly::chat::v1::ReactionCount& a, const ::tokuly::chat::v1::ReactionCount& b);
inline bool operator!=(const ::tokuly::chat::v1::ReactionCount& a, const ::tokuly::chat::v1::ReactionCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadCursor& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadCursor& out);
inline bool operator==(const ::tokuly::chat::v1::ReadCursor& a, const ::tokuly::chat::v1::ReadCursor& b);
inline bool operator!=(const ::tokuly::chat::v1::ReadCursor& a, const ::tokuly::chat::v1::ReadCursor& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadReceipt& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadReceipt& out);
inline bool operator==(const ::tokuly::chat::v1::ReadReceipt& a, const ::tokuly::chat::v1::ReadReceipt& b);
inline bool operator!=(const ::tokuly::chat::v1::ReadReceipt& a, const ::tokuly::chat::v1::ReadReceipt& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadReceiptChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadReceiptChanged& out);
inline bool operator==(const ::tokuly::chat::v1::ReadReceiptChanged& a, const ::tokuly::chat::v1::ReadReceiptChanged& b);
inline bool operator!=(const ::tokuly::chat::v1::ReadReceiptChanged& a, const ::tokuly::chat::v1::ReadReceiptChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveMemberRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveMemberRequest& a, const ::tokuly::chat::v1::RemoveMemberRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveMemberRequest& a, const ::tokuly::chat::v1::RemoveMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveMemberResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveMemberResponse& a, const ::tokuly::chat::v1::RemoveMemberResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveMemberResponse& a, const ::tokuly::chat::v1::RemoveMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveOwnApiKeyRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& a, const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& a, const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveOwnApiKeyResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& a, const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& a, const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveReactionRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveReactionRequest& a, const ::tokuly::chat::v1::RemoveReactionRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveReactionRequest& a, const ::tokuly::chat::v1::RemoveReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveReactionResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RemoveReactionResponse& a, const ::tokuly::chat::v1::RemoveReactionResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RemoveReactionResponse& a, const ::tokuly::chat::v1::RemoveReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReplyReference& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReplyReference& out);
inline bool operator==(const ::tokuly::chat::v1::ReplyReference& a, const ::tokuly::chat::v1::ReplyReference& b);
inline bool operator!=(const ::tokuly::chat::v1::ReplyReference& a, const ::tokuly::chat::v1::ReplyReference& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RequestPovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestPovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RequestPovRequest& a, const ::tokuly::chat::v1::RequestPovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RequestPovRequest& a, const ::tokuly::chat::v1::RequestPovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RequestPovResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestPovResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RequestPovResponse& a, const ::tokuly::chat::v1::RequestPovResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RequestPovResponse& a, const ::tokuly::chat::v1::RequestPovResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RespondToRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RespondToRequestRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RespondToRequestRequest& a, const ::tokuly::chat::v1::RespondToRequestRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RespondToRequestRequest& a, const ::tokuly::chat::v1::RespondToRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RespondToRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RespondToRequestResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RespondToRequestResponse& a, const ::tokuly::chat::v1::RespondToRequestResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RespondToRequestResponse& a, const ::tokuly::chat::v1::RespondToRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RewriteDraftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteDraftRequest& out);
inline bool operator==(const ::tokuly::chat::v1::RewriteDraftRequest& a, const ::tokuly::chat::v1::RewriteDraftRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::RewriteDraftRequest& a, const ::tokuly::chat::v1::RewriteDraftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RewriteDraftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteDraftResponse& out);
inline bool operator==(const ::tokuly::chat::v1::RewriteDraftResponse& a, const ::tokuly::chat::v1::RewriteDraftResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::RewriteDraftResponse& a, const ::tokuly::chat::v1::RewriteDraftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SavePovRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SavePovRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SavePovRequest& a, const ::tokuly::chat::v1::SavePovRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SavePovRequest& a, const ::tokuly::chat::v1::SavePovRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SavePovResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SavePovResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SavePovResponse& a, const ::tokuly::chat::v1::SavePovResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SavePovResponse& a, const ::tokuly::chat::v1::SavePovResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SearchMessagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SearchMessagesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SearchMessagesRequest& a, const ::tokuly::chat::v1::SearchMessagesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SearchMessagesRequest& a, const ::tokuly::chat::v1::SearchMessagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SearchMessagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SearchMessagesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SearchMessagesResponse& a, const ::tokuly::chat::v1::SearchMessagesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SearchMessagesResponse& a, const ::tokuly::chat::v1::SearchMessagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendHelloRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendHelloRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SendHelloRequest& a, const ::tokuly::chat::v1::SendHelloRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SendHelloRequest& a, const ::tokuly::chat::v1::SendHelloRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendHelloResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendHelloResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SendHelloResponse& a, const ::tokuly::chat::v1::SendHelloResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SendHelloResponse& a, const ::tokuly::chat::v1::SendHelloResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SendMessageRequest& a, const ::tokuly::chat::v1::SendMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SendMessageRequest& a, const ::tokuly::chat::v1::SendMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SendMessageResponse& a, const ::tokuly::chat::v1::SendMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SendMessageResponse& a, const ::tokuly::chat::v1::SendMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetAiMessageConsentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetAiMessageConsentRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetAiMessageConsentRequest& a, const ::tokuly::chat::v1::SetAiMessageConsentRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetAiMessageConsentRequest& a, const ::tokuly::chat::v1::SetAiMessageConsentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetAiMessageConsentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetAiMessageConsentResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetAiMessageConsentResponse& a, const ::tokuly::chat::v1::SetAiMessageConsentResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetAiMessageConsentResponse& a, const ::tokuly::chat::v1::SetAiMessageConsentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotEnabledRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotEnabledRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetBotEnabledRequest& a, const ::tokuly::chat::v1::SetBotEnabledRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetBotEnabledRequest& a, const ::tokuly::chat::v1::SetBotEnabledRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotEnabledResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotEnabledResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetBotEnabledResponse& a, const ::tokuly::chat::v1::SetBotEnabledResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetBotEnabledResponse& a, const ::tokuly::chat::v1::SetBotEnabledResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotToolAllowedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotToolAllowedRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetBotToolAllowedRequest& a, const ::tokuly::chat::v1::SetBotToolAllowedRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetBotToolAllowedRequest& a, const ::tokuly::chat::v1::SetBotToolAllowedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotToolAllowedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotToolAllowedResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetBotToolAllowedResponse& a, const ::tokuly::chat::v1::SetBotToolAllowedResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetBotToolAllowedResponse& a, const ::tokuly::chat::v1::SetBotToolAllowedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetDefaultAssistProviderRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& a, const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& a, const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetDefaultAssistProviderResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& a, const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& a, const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetMemberRoleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetMemberRoleRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetMemberRoleRequest& a, const ::tokuly::chat::v1::SetMemberRoleRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetMemberRoleRequest& a, const ::tokuly::chat::v1::SetMemberRoleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetMemberRoleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetMemberRoleResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetMemberRoleResponse& a, const ::tokuly::chat::v1::SetMemberRoleResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetMemberRoleResponse& a, const ::tokuly::chat::v1::SetMemberRoleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetOwnApiKeyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetOwnApiKeyRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SetOwnApiKeyRequest& a, const ::tokuly::chat::v1::SetOwnApiKeyRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SetOwnApiKeyRequest& a, const ::tokuly::chat::v1::SetOwnApiKeyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetOwnApiKeyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetOwnApiKeyResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SetOwnApiKeyResponse& a, const ::tokuly::chat::v1::SetOwnApiKeyResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SetOwnApiKeyResponse& a, const ::tokuly::chat::v1::SetOwnApiKeyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SharedMedia& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SharedMedia& out);
inline bool operator==(const ::tokuly::chat::v1::SharedMedia& a, const ::tokuly::chat::v1::SharedMedia& b);
inline bool operator!=(const ::tokuly::chat::v1::SharedMedia& a, const ::tokuly::chat::v1::SharedMedia& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::StartCallRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::StartCallRequest& out);
inline bool operator==(const ::tokuly::chat::v1::StartCallRequest& a, const ::tokuly::chat::v1::StartCallRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::StartCallRequest& a, const ::tokuly::chat::v1::StartCallRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::StartCallResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::StartCallResponse& out);
inline bool operator==(const ::tokuly::chat::v1::StartCallResponse& a, const ::tokuly::chat::v1::StartCallResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::StartCallResponse& a, const ::tokuly::chat::v1::StartCallResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SuggestRepliesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SuggestRepliesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::SuggestRepliesRequest& a, const ::tokuly::chat::v1::SuggestRepliesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::SuggestRepliesRequest& a, const ::tokuly::chat::v1::SuggestRepliesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SuggestRepliesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SuggestRepliesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::SuggestRepliesResponse& a, const ::tokuly::chat::v1::SuggestRepliesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::SuggestRepliesResponse& a, const ::tokuly::chat::v1::SuggestRepliesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SystemEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SystemEvent& out);
inline bool operator==(const ::tokuly::chat::v1::SystemEvent& a, const ::tokuly::chat::v1::SystemEvent& b);
inline bool operator!=(const ::tokuly::chat::v1::SystemEvent& a, const ::tokuly::chat::v1::SystemEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TranslateMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TranslateMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::TranslateMessageRequest& a, const ::tokuly::chat::v1::TranslateMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::TranslateMessageRequest& a, const ::tokuly::chat::v1::TranslateMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TranslateMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TranslateMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::TranslateMessageResponse& a, const ::tokuly::chat::v1::TranslateMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::TranslateMessageResponse& a, const ::tokuly::chat::v1::TranslateMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TypingChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TypingChanged& out);
inline bool operator==(const ::tokuly::chat::v1::TypingChanged& a, const ::tokuly::chat::v1::TypingChanged& b);
inline bool operator!=(const ::tokuly::chat::v1::TypingChanged& a, const ::tokuly::chat::v1::TypingChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnpinMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnpinMessageRequest& out);
inline bool operator==(const ::tokuly::chat::v1::UnpinMessageRequest& a, const ::tokuly::chat::v1::UnpinMessageRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::UnpinMessageRequest& a, const ::tokuly::chat::v1::UnpinMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnpinMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnpinMessageResponse& out);
inline bool operator==(const ::tokuly::chat::v1::UnpinMessageResponse& a, const ::tokuly::chat::v1::UnpinMessageResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::UnpinMessageResponse& a, const ::tokuly::chat::v1::UnpinMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnreadCounts& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnreadCounts& out);
inline bool operator==(const ::tokuly::chat::v1::UnreadCounts& a, const ::tokuly::chat::v1::UnreadCounts& b);
inline bool operator!=(const ::tokuly::chat::v1::UnreadCounts& a, const ::tokuly::chat::v1::UnreadCounts& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateAssistProviderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateAssistProviderRequest& out);
inline bool operator==(const ::tokuly::chat::v1::UpdateAssistProviderRequest& a, const ::tokuly::chat::v1::UpdateAssistProviderRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdateAssistProviderRequest& a, const ::tokuly::chat::v1::UpdateAssistProviderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateAssistProviderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateAssistProviderResponse& out);
inline bool operator==(const ::tokuly::chat::v1::UpdateAssistProviderResponse& a, const ::tokuly::chat::v1::UpdateAssistProviderResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdateAssistProviderResponse& a, const ::tokuly::chat::v1::UpdateAssistProviderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateGroupRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateGroupRequest& out);
inline bool operator==(const ::tokuly::chat::v1::UpdateGroupRequest& a, const ::tokuly::chat::v1::UpdateGroupRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdateGroupRequest& a, const ::tokuly::chat::v1::UpdateGroupRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateGroupResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateGroupResponse& out);
inline bool operator==(const ::tokuly::chat::v1::UpdateGroupResponse& a, const ::tokuly::chat::v1::UpdateGroupResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdateGroupResponse& a, const ::tokuly::chat::v1::UpdateGroupResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdatePreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdatePreferencesRequest& out);
inline bool operator==(const ::tokuly::chat::v1::UpdatePreferencesRequest& a, const ::tokuly::chat::v1::UpdatePreferencesRequest& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdatePreferencesRequest& a, const ::tokuly::chat::v1::UpdatePreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdatePreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdatePreferencesResponse& out);
inline bool operator==(const ::tokuly::chat::v1::UpdatePreferencesResponse& a, const ::tokuly::chat::v1::UpdatePreferencesResponse& b);
inline bool operator!=(const ::tokuly::chat::v1::UpdatePreferencesResponse& a, const ::tokuly::chat::v1::UpdatePreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ViewerState& out);
inline bool operator==(const ::tokuly::chat::v1::ViewerState& a, const ::tokuly::chat::v1::ViewerState& b);
inline bool operator!=(const ::tokuly::chat::v1::ViewerState& a, const ::tokuly::chat::v1::ViewerState& b);

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::AiProvider value) {
  switch (value) {
    case ::tokuly::chat::v1::AiProvider::AI_PROVIDER_UNSPECIFIED: return ::tokuly::Json("AI_PROVIDER_UNSPECIFIED");
    case ::tokuly::chat::v1::AiProvider::AI_PROVIDER_ANTHROPIC: return ::tokuly::Json("AI_PROVIDER_ANTHROPIC");
    case ::tokuly::chat::v1::AiProvider::AI_PROVIDER_OPENAI: return ::tokuly::Json("AI_PROVIDER_OPENAI");
    case ::tokuly::chat::v1::AiProvider::AI_PROVIDER_OPENAI_COMPATIBLE: return ::tokuly::Json("AI_PROVIDER_OPENAI_COMPATIBLE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AiProvider& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "AI_PROVIDER_UNSPECIFIED") { out = ::tokuly::chat::v1::AiProvider::AI_PROVIDER_UNSPECIFIED; return; }
    if (name == "AI_PROVIDER_ANTHROPIC") { out = ::tokuly::chat::v1::AiProvider::AI_PROVIDER_ANTHROPIC; return; }
    if (name == "AI_PROVIDER_OPENAI") { out = ::tokuly::chat::v1::AiProvider::AI_PROVIDER_OPENAI; return; }
    if (name == "AI_PROVIDER_OPENAI_COMPATIBLE") { out = ::tokuly::chat::v1::AiProvider::AI_PROVIDER_OPENAI_COMPATIBLE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::AiProvider>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ApiKeyChange value) {
  switch (value) {
    case ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_UNSPECIFIED: return ::tokuly::Json("API_KEY_CHANGE_UNSPECIFIED");
    case ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_SET: return ::tokuly::Json("API_KEY_CHANGE_SET");
    case ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_CLEAR: return ::tokuly::Json("API_KEY_CHANGE_CLEAR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ApiKeyChange& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "API_KEY_CHANGE_UNSPECIFIED") { out = ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_UNSPECIFIED; return; }
    if (name == "API_KEY_CHANGE_SET") { out = ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_SET; return; }
    if (name == "API_KEY_CHANGE_CLEAR") { out = ::tokuly::chat::v1::ApiKeyChange::API_KEY_CHANGE_CLEAR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::ApiKeyChange>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::BotTool value) {
  switch (value) {
    case ::tokuly::chat::v1::BotTool::BOT_TOOL_UNSPECIFIED: return ::tokuly::Json("BOT_TOOL_UNSPECIFIED");
    case ::tokuly::chat::v1::BotTool::BOT_TOOL_PLANS: return ::tokuly::Json("BOT_TOOL_PLANS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::BotTool& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BOT_TOOL_UNSPECIFIED") { out = ::tokuly::chat::v1::BotTool::BOT_TOOL_UNSPECIFIED; return; }
    if (name == "BOT_TOOL_PLANS") { out = ::tokuly::chat::v1::BotTool::BOT_TOOL_PLANS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::BotTool>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallEndReason value) {
  switch (value) {
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_UNSPECIFIED: return ::tokuly::Json("CALL_END_REASON_UNSPECIFIED");
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_COMPLETED: return ::tokuly::Json("CALL_END_REASON_COMPLETED");
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_MISSED: return ::tokuly::Json("CALL_END_REASON_MISSED");
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_DECLINED: return ::tokuly::Json("CALL_END_REASON_DECLINED");
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_CANCELLED: return ::tokuly::Json("CALL_END_REASON_CANCELLED");
    case ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_FAILED: return ::tokuly::Json("CALL_END_REASON_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallEndReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CALL_END_REASON_UNSPECIFIED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_UNSPECIFIED; return; }
    if (name == "CALL_END_REASON_COMPLETED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_COMPLETED; return; }
    if (name == "CALL_END_REASON_MISSED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_MISSED; return; }
    if (name == "CALL_END_REASON_DECLINED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_DECLINED; return; }
    if (name == "CALL_END_REASON_CANCELLED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_CANCELLED; return; }
    if (name == "CALL_END_REASON_FAILED") { out = ::tokuly::chat::v1::CallEndReason::CALL_END_REASON_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::CallEndReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallParticipantState value) {
  switch (value) {
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_UNSPECIFIED: return ::tokuly::Json("CALL_PARTICIPANT_STATE_UNSPECIFIED");
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_RINGING: return ::tokuly::Json("CALL_PARTICIPANT_STATE_RINGING");
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_JOINED: return ::tokuly::Json("CALL_PARTICIPANT_STATE_JOINED");
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_DECLINED: return ::tokuly::Json("CALL_PARTICIPANT_STATE_DECLINED");
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_LEFT: return ::tokuly::Json("CALL_PARTICIPANT_STATE_LEFT");
    case ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_MISSED: return ::tokuly::Json("CALL_PARTICIPANT_STATE_MISSED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallParticipantState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CALL_PARTICIPANT_STATE_UNSPECIFIED") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_UNSPECIFIED; return; }
    if (name == "CALL_PARTICIPANT_STATE_RINGING") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_RINGING; return; }
    if (name == "CALL_PARTICIPANT_STATE_JOINED") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_JOINED; return; }
    if (name == "CALL_PARTICIPANT_STATE_DECLINED") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_DECLINED; return; }
    if (name == "CALL_PARTICIPANT_STATE_LEFT") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_LEFT; return; }
    if (name == "CALL_PARTICIPANT_STATE_MISSED") { out = ::tokuly::chat::v1::CallParticipantState::CALL_PARTICIPANT_STATE_MISSED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::CallParticipantState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::CallState value) {
  switch (value) {
    case ::tokuly::chat::v1::CallState::CALL_STATE_UNSPECIFIED: return ::tokuly::Json("CALL_STATE_UNSPECIFIED");
    case ::tokuly::chat::v1::CallState::CALL_STATE_RINGING: return ::tokuly::Json("CALL_STATE_RINGING");
    case ::tokuly::chat::v1::CallState::CALL_STATE_ACTIVE: return ::tokuly::Json("CALL_STATE_ACTIVE");
    case ::tokuly::chat::v1::CallState::CALL_STATE_ENDED: return ::tokuly::Json("CALL_STATE_ENDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CALL_STATE_UNSPECIFIED") { out = ::tokuly::chat::v1::CallState::CALL_STATE_UNSPECIFIED; return; }
    if (name == "CALL_STATE_RINGING") { out = ::tokuly::chat::v1::CallState::CALL_STATE_RINGING; return; }
    if (name == "CALL_STATE_ACTIVE") { out = ::tokuly::chat::v1::CallState::CALL_STATE_ACTIVE; return; }
    if (name == "CALL_STATE_ENDED") { out = ::tokuly::chat::v1::CallState::CALL_STATE_ENDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::CallState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationFilter value) {
  switch (value) {
    case ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_UNSPECIFIED: return ::tokuly::Json("CONVERSATION_FILTER_UNSPECIFIED");
    case ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_INBOX: return ::tokuly::Json("CONVERSATION_FILTER_INBOX");
    case ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_REQUESTS: return ::tokuly::Json("CONVERSATION_FILTER_REQUESTS");
    case ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_ARCHIVED: return ::tokuly::Json("CONVERSATION_FILTER_ARCHIVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CONVERSATION_FILTER_UNSPECIFIED") { out = ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_UNSPECIFIED; return; }
    if (name == "CONVERSATION_FILTER_INBOX") { out = ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_INBOX; return; }
    if (name == "CONVERSATION_FILTER_REQUESTS") { out = ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_REQUESTS; return; }
    if (name == "CONVERSATION_FILTER_ARCHIVED") { out = ::tokuly::chat::v1::ConversationFilter::CONVERSATION_FILTER_ARCHIVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::ConversationFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationKind value) {
  switch (value) {
    case ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_UNSPECIFIED: return ::tokuly::Json("CONVERSATION_KIND_UNSPECIFIED");
    case ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_DIRECT: return ::tokuly::Json("CONVERSATION_KIND_DIRECT");
    case ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_GROUP: return ::tokuly::Json("CONVERSATION_KIND_GROUP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CONVERSATION_KIND_UNSPECIFIED") { out = ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_UNSPECIFIED; return; }
    if (name == "CONVERSATION_KIND_DIRECT") { out = ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_DIRECT; return; }
    if (name == "CONVERSATION_KIND_GROUP") { out = ::tokuly::chat::v1::ConversationKind::CONVERSATION_KIND_GROUP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::ConversationKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::ConversationRemovalReason value) {
  switch (value) {
    case ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_UNSPECIFIED: return ::tokuly::Json("CONVERSATION_REMOVAL_REASON_UNSPECIFIED");
    case ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_LEFT: return ::tokuly::Json("CONVERSATION_REMOVAL_REASON_LEFT");
    case ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_REMOVED: return ::tokuly::Json("CONVERSATION_REMOVAL_REASON_REMOVED");
    case ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_HIDDEN: return ::tokuly::Json("CONVERSATION_REMOVAL_REASON_HIDDEN");
    case ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_DECLINED: return ::tokuly::Json("CONVERSATION_REMOVAL_REASON_DECLINED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationRemovalReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CONVERSATION_REMOVAL_REASON_UNSPECIFIED") { out = ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_UNSPECIFIED; return; }
    if (name == "CONVERSATION_REMOVAL_REASON_LEFT") { out = ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_LEFT; return; }
    if (name == "CONVERSATION_REMOVAL_REASON_REMOVED") { out = ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_REMOVED; return; }
    if (name == "CONVERSATION_REMOVAL_REASON_HIDDEN") { out = ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_HIDDEN; return; }
    if (name == "CONVERSATION_REMOVAL_REASON_DECLINED") { out = ::tokuly::chat::v1::ConversationRemovalReason::CONVERSATION_REMOVAL_REASON_DECLINED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::ConversationRemovalReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MemberRole value) {
  switch (value) {
    case ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_UNSPECIFIED: return ::tokuly::Json("MEMBER_ROLE_UNSPECIFIED");
    case ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_MEMBER: return ::tokuly::Json("MEMBER_ROLE_MEMBER");
    case ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_ADMIN: return ::tokuly::Json("MEMBER_ROLE_ADMIN");
    case ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_OWNER: return ::tokuly::Json("MEMBER_ROLE_OWNER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MemberRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MEMBER_ROLE_UNSPECIFIED") { out = ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_UNSPECIFIED; return; }
    if (name == "MEMBER_ROLE_MEMBER") { out = ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_MEMBER; return; }
    if (name == "MEMBER_ROLE_ADMIN") { out = ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_ADMIN; return; }
    if (name == "MEMBER_ROLE_OWNER") { out = ::tokuly::chat::v1::MemberRole::MEMBER_ROLE_OWNER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::MemberRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MessageKind value) {
  switch (value) {
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_UNSPECIFIED: return ::tokuly::Json("MESSAGE_KIND_UNSPECIFIED");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_TEXT: return ::tokuly::Json("MESSAGE_KIND_TEXT");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_STAMP: return ::tokuly::Json("MESSAGE_KIND_STAMP");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_MEDIA: return ::tokuly::Json("MESSAGE_KIND_MEDIA");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_LOCATION: return ::tokuly::Json("MESSAGE_KIND_LOCATION");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_HELLO: return ::tokuly::Json("MESSAGE_KIND_HELLO");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_SYSTEM: return ::tokuly::Json("MESSAGE_KIND_SYSTEM");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_CALL: return ::tokuly::Json("MESSAGE_KIND_CALL");
    case ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_POV_REQUEST: return ::tokuly::Json("MESSAGE_KIND_POV_REQUEST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MESSAGE_KIND_UNSPECIFIED") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_UNSPECIFIED; return; }
    if (name == "MESSAGE_KIND_TEXT") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_TEXT; return; }
    if (name == "MESSAGE_KIND_STAMP") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_STAMP; return; }
    if (name == "MESSAGE_KIND_MEDIA") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_MEDIA; return; }
    if (name == "MESSAGE_KIND_LOCATION") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_LOCATION; return; }
    if (name == "MESSAGE_KIND_HELLO") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_HELLO; return; }
    if (name == "MESSAGE_KIND_SYSTEM") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_SYSTEM; return; }
    if (name == "MESSAGE_KIND_CALL") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_CALL; return; }
    if (name == "MESSAGE_KIND_POV_REQUEST") { out = ::tokuly::chat::v1::MessageKind::MESSAGE_KIND_POV_REQUEST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::MessageKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::MessageUpdateReason value) {
  switch (value) {
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_UNSPECIFIED: return ::tokuly::Json("MESSAGE_UPDATE_REASON_UNSPECIFIED");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_EDITED: return ::tokuly::Json("MESSAGE_UPDATE_REASON_EDITED");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_DELETED: return ::tokuly::Json("MESSAGE_UPDATE_REASON_DELETED");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_LINK_PREVIEW: return ::tokuly::Json("MESSAGE_UPDATE_REASON_LINK_PREVIEW");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_ATTACHMENT: return ::tokuly::Json("MESSAGE_UPDATE_REASON_ATTACHMENT");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_PINNED: return ::tokuly::Json("MESSAGE_UPDATE_REASON_PINNED");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_UNPINNED: return ::tokuly::Json("MESSAGE_UPDATE_REASON_UNPINNED");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_CALL: return ::tokuly::Json("MESSAGE_UPDATE_REASON_CALL");
    case ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_POV: return ::tokuly::Json("MESSAGE_UPDATE_REASON_POV");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageUpdateReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MESSAGE_UPDATE_REASON_UNSPECIFIED") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_UNSPECIFIED; return; }
    if (name == "MESSAGE_UPDATE_REASON_EDITED") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_EDITED; return; }
    if (name == "MESSAGE_UPDATE_REASON_DELETED") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_DELETED; return; }
    if (name == "MESSAGE_UPDATE_REASON_LINK_PREVIEW") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_LINK_PREVIEW; return; }
    if (name == "MESSAGE_UPDATE_REASON_ATTACHMENT") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_ATTACHMENT; return; }
    if (name == "MESSAGE_UPDATE_REASON_PINNED") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_PINNED; return; }
    if (name == "MESSAGE_UPDATE_REASON_UNPINNED") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_UNPINNED; return; }
    if (name == "MESSAGE_UPDATE_REASON_CALL") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_CALL; return; }
    if (name == "MESSAGE_UPDATE_REASON_POV") { out = ::tokuly::chat::v1::MessageUpdateReason::MESSAGE_UPDATE_REASON_POV; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::MessageUpdateReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::PovState value) {
  switch (value) {
    case ::tokuly::chat::v1::PovState::POV_STATE_UNSPECIFIED: return ::tokuly::Json("POV_STATE_UNSPECIFIED");
    case ::tokuly::chat::v1::PovState::POV_STATE_OPEN: return ::tokuly::Json("POV_STATE_OPEN");
    case ::tokuly::chat::v1::PovState::POV_STATE_ANSWERED: return ::tokuly::Json("POV_STATE_ANSWERED");
    case ::tokuly::chat::v1::PovState::POV_STATE_DECLINED: return ::tokuly::Json("POV_STATE_DECLINED");
    case ::tokuly::chat::v1::PovState::POV_STATE_CANCELLED: return ::tokuly::Json("POV_STATE_CANCELLED");
    case ::tokuly::chat::v1::PovState::POV_STATE_EXPIRED: return ::tokuly::Json("POV_STATE_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POV_STATE_UNSPECIFIED") { out = ::tokuly::chat::v1::PovState::POV_STATE_UNSPECIFIED; return; }
    if (name == "POV_STATE_OPEN") { out = ::tokuly::chat::v1::PovState::POV_STATE_OPEN; return; }
    if (name == "POV_STATE_ANSWERED") { out = ::tokuly::chat::v1::PovState::POV_STATE_ANSWERED; return; }
    if (name == "POV_STATE_DECLINED") { out = ::tokuly::chat::v1::PovState::POV_STATE_DECLINED; return; }
    if (name == "POV_STATE_CANCELLED") { out = ::tokuly::chat::v1::PovState::POV_STATE_CANCELLED; return; }
    if (name == "POV_STATE_EXPIRED") { out = ::tokuly::chat::v1::PovState::POV_STATE_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::PovState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::RequestState value) {
  switch (value) {
    case ::tokuly::chat::v1::RequestState::REQUEST_STATE_UNSPECIFIED: return ::tokuly::Json("REQUEST_STATE_UNSPECIFIED");
    case ::tokuly::chat::v1::RequestState::REQUEST_STATE_ACCEPTED: return ::tokuly::Json("REQUEST_STATE_ACCEPTED");
    case ::tokuly::chat::v1::RequestState::REQUEST_STATE_PENDING: return ::tokuly::Json("REQUEST_STATE_PENDING");
    case ::tokuly::chat::v1::RequestState::REQUEST_STATE_DECLINED: return ::tokuly::Json("REQUEST_STATE_DECLINED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REQUEST_STATE_UNSPECIFIED") { out = ::tokuly::chat::v1::RequestState::REQUEST_STATE_UNSPECIFIED; return; }
    if (name == "REQUEST_STATE_ACCEPTED") { out = ::tokuly::chat::v1::RequestState::REQUEST_STATE_ACCEPTED; return; }
    if (name == "REQUEST_STATE_PENDING") { out = ::tokuly::chat::v1::RequestState::REQUEST_STATE_PENDING; return; }
    if (name == "REQUEST_STATE_DECLINED") { out = ::tokuly::chat::v1::RequestState::REQUEST_STATE_DECLINED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::RequestState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::RewriteTone value) {
  switch (value) {
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_UNSPECIFIED: return ::tokuly::Json("REWRITE_TONE_UNSPECIFIED");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_CASUAL: return ::tokuly::Json("REWRITE_TONE_CASUAL");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_POLITE: return ::tokuly::Json("REWRITE_TONE_POLITE");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_CUTE: return ::tokuly::Json("REWRITE_TONE_CUTE");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_FUNNY: return ::tokuly::Json("REWRITE_TONE_FUNNY");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_COOL: return ::tokuly::Json("REWRITE_TONE_COOL");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_EXCITED: return ::tokuly::Json("REWRITE_TONE_EXCITED");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_SHORTER: return ::tokuly::Json("REWRITE_TONE_SHORTER");
    case ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_KANSAI: return ::tokuly::Json("REWRITE_TONE_KANSAI");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteTone& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REWRITE_TONE_UNSPECIFIED") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_UNSPECIFIED; return; }
    if (name == "REWRITE_TONE_CASUAL") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_CASUAL; return; }
    if (name == "REWRITE_TONE_POLITE") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_POLITE; return; }
    if (name == "REWRITE_TONE_CUTE") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_CUTE; return; }
    if (name == "REWRITE_TONE_FUNNY") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_FUNNY; return; }
    if (name == "REWRITE_TONE_COOL") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_COOL; return; }
    if (name == "REWRITE_TONE_EXCITED") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_EXCITED; return; }
    if (name == "REWRITE_TONE_SHORTER") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_SHORTER; return; }
    if (name == "REWRITE_TONE_KANSAI") { out = ::tokuly::chat::v1::RewriteTone::REWRITE_TONE_KANSAI; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::RewriteTone>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::SharedMediaFilter value) {
  switch (value) {
    case ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_UNSPECIFIED: return ::tokuly::Json("SHARED_MEDIA_FILTER_UNSPECIFIED");
    case ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_VISUAL: return ::tokuly::Json("SHARED_MEDIA_FILTER_VISUAL");
    case ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_AUDIO: return ::tokuly::Json("SHARED_MEDIA_FILTER_AUDIO");
    case ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_FILES: return ::tokuly::Json("SHARED_MEDIA_FILTER_FILES");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SharedMediaFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SHARED_MEDIA_FILTER_UNSPECIFIED") { out = ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_UNSPECIFIED; return; }
    if (name == "SHARED_MEDIA_FILTER_VISUAL") { out = ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_VISUAL; return; }
    if (name == "SHARED_MEDIA_FILTER_AUDIO") { out = ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_AUDIO; return; }
    if (name == "SHARED_MEDIA_FILTER_FILES") { out = ::tokuly::chat::v1::SharedMediaFilter::SHARED_MEDIA_FILTER_FILES; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::SharedMediaFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::chat::v1::SystemEventType value) {
  switch (value) {
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_UNSPECIFIED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_UNSPECIFIED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_CREATED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_GROUP_CREATED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_MEMBERS_ADDED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_LEFT: return ::tokuly::Json("SYSTEM_EVENT_TYPE_MEMBER_LEFT");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_REMOVED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_MEMBER_REMOVED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_GROUP_RENAMED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ICON_CHANGED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_ICON_CHANGED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_OWNER_CHANGED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_ADDED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_ADMIN_ADDED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_REMOVED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_ADMIN_REMOVED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MESSAGE_PINNED: return ::tokuly::Json("SYSTEM_EVENT_TYPE_MESSAGE_PINNED");
    case ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_NOTICE: return ::tokuly::Json("SYSTEM_EVENT_TYPE_NOTICE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SystemEventType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SYSTEM_EVENT_TYPE_UNSPECIFIED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_UNSPECIFIED; return; }
    if (name == "SYSTEM_EVENT_TYPE_GROUP_CREATED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_CREATED; return; }
    if (name == "SYSTEM_EVENT_TYPE_MEMBERS_ADDED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBERS_ADDED; return; }
    if (name == "SYSTEM_EVENT_TYPE_MEMBER_LEFT") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_LEFT; return; }
    if (name == "SYSTEM_EVENT_TYPE_MEMBER_REMOVED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MEMBER_REMOVED; return; }
    if (name == "SYSTEM_EVENT_TYPE_GROUP_RENAMED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_GROUP_RENAMED; return; }
    if (name == "SYSTEM_EVENT_TYPE_ICON_CHANGED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ICON_CHANGED; return; }
    if (name == "SYSTEM_EVENT_TYPE_OWNER_CHANGED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_OWNER_CHANGED; return; }
    if (name == "SYSTEM_EVENT_TYPE_ADMIN_ADDED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_ADDED; return; }
    if (name == "SYSTEM_EVENT_TYPE_ADMIN_REMOVED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_ADMIN_REMOVED; return; }
    if (name == "SYSTEM_EVENT_TYPE_MESSAGE_PINNED") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_MESSAGE_PINNED; return; }
    if (name == "SYSTEM_EVENT_TYPE_NOTICE") { out = ::tokuly::chat::v1::SystemEventType::SYSTEM_EVENT_TYPE_NOTICE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::chat::v1::SystemEventType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::chat::v1::AddMembersRequest& a, const ::tokuly::chat::v1::AddMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AddMembersRequest& a, const ::tokuly::chat::v1::AddMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  if (!value.added.empty()) obj["added"] = toJsonValue(value.added);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
  if (json.contains("added")) fromJsonValue(json["added"], out.added);
}
inline bool operator==(const ::tokuly::chat::v1::AddMembersResponse& a, const ::tokuly::chat::v1::AddMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AddMembersResponse& a, const ::tokuly::chat::v1::AddMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::chat::v1::AddReactionRequest& a, const ::tokuly::chat::v1::AddReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AddReactionRequest& a, const ::tokuly::chat::v1::AddReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AddReactionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AddReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::chat::v1::AddReactionResponse& a, const ::tokuly::chat::v1::AddReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AddReactionResponse& a, const ::tokuly::chat::v1::AddReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AnswerPovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  if (!value.attachment_asset_ids.empty()) obj["attachmentAssetIds"] = toJsonValue(value.attachment_asset_ids);
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AnswerPovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
  if (json.contains("attachmentAssetIds")) fromJsonValue(json["attachmentAssetIds"], out.attachment_asset_ids);
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::chat::v1::AnswerPovRequest& a, const ::tokuly::chat::v1::AnswerPovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AnswerPovRequest& a, const ::tokuly::chat::v1::AnswerPovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AnswerPovResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AnswerPovResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::AnswerPovResponse& a, const ::tokuly::chat::v1::AnswerPovResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AnswerPovResponse& a, const ::tokuly::chat::v1::AnswerPovResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistInstance& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.providers.empty()) obj["providers"] = toJsonValue(value.providers);
  if (static_cast<int32_t>(value.default_provider) != 0) obj["defaultProvider"] = toJsonValue(value.default_provider);
  if (static_cast<int32_t>(value.effective_default) != 0) obj["effectiveDefault"] = toJsonValue(value.effective_default);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistInstance& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("providers")) fromJsonValue(json["providers"], out.providers);
  if (json.contains("defaultProvider")) fromJsonValue(json["defaultProvider"], out.default_provider);
  if (json.contains("effectiveDefault")) fromJsonValue(json["effectiveDefault"], out.effective_default);
}
inline bool operator==(const ::tokuly::chat::v1::AssistInstance& a, const ::tokuly::chat::v1::AssistInstance& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AssistInstance& a, const ::tokuly::chat::v1::AssistInstance& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistProviderConfig& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (!value.model.empty()) obj["model"] = toJsonValue(value.model);
  if (!value.base_url.empty()) obj["baseUrl"] = toJsonValue(value.base_url);
  if (value.api_key_set != 0) obj["apiKeySet"] = toJsonValue(value.api_key_set);
  if (!value.api_key_last4.empty()) obj["apiKeyLast4"] = toJsonValue(value.api_key_last4);
  if (value.allow_private_host != 0) obj["allowPrivateHost"] = toJsonValue(value.allow_private_host);
  if (value.from_environment != 0) obj["fromEnvironment"] = toJsonValue(value.from_environment);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.ready != 0) obj["ready"] = toJsonValue(value.ready);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistProviderConfig& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("model")) fromJsonValue(json["model"], out.model);
  if (json.contains("baseUrl")) fromJsonValue(json["baseUrl"], out.base_url);
  if (json.contains("apiKeySet")) fromJsonValue(json["apiKeySet"], out.api_key_set);
  if (json.contains("apiKeyLast4")) fromJsonValue(json["apiKeyLast4"], out.api_key_last4);
  if (json.contains("allowPrivateHost")) fromJsonValue(json["allowPrivateHost"], out.allow_private_host);
  if (json.contains("fromEnvironment")) fromJsonValue(json["fromEnvironment"], out.from_environment);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("ready")) fromJsonValue(json["ready"], out.ready);
}
inline bool operator==(const ::tokuly::chat::v1::AssistProviderConfig& a, const ::tokuly::chat::v1::AssistProviderConfig& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AssistProviderConfig& a, const ::tokuly::chat::v1::AssistProviderConfig& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistProviderOption& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (!value.recipient.empty()) obj["recipient"] = toJsonValue(value.recipient);
  if (!value.model.empty()) obj["model"] = toJsonValue(value.model);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  if (value.accepts_own_key != 0) obj["acceptsOwnKey"] = toJsonValue(value.accepts_own_key);
  if (value.usable != 0) obj["usable"] = toJsonValue(value.usable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistProviderOption& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("recipient")) fromJsonValue(json["recipient"], out.recipient);
  if (json.contains("model")) fromJsonValue(json["model"], out.model);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
  if (json.contains("acceptsOwnKey")) fromJsonValue(json["acceptsOwnKey"], out.accepts_own_key);
  if (json.contains("usable")) fromJsonValue(json["usable"], out.usable);
}
inline bool operator==(const ::tokuly::chat::v1::AssistProviderOption& a, const ::tokuly::chat::v1::AssistProviderOption& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AssistProviderOption& a, const ::tokuly::chat::v1::AssistProviderOption& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::AssistSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.providers.empty()) obj["providers"] = toJsonValue(value.providers);
  if (static_cast<int32_t>(value.chosen_provider) != 0) obj["chosenProvider"] = toJsonValue(value.chosen_provider);
  if (value.off != 0) obj["off"] = toJsonValue(value.off);
  if (static_cast<int32_t>(value.effective_provider) != 0) obj["effectiveProvider"] = toJsonValue(value.effective_provider);
  if (!value.effective_recipient.empty()) obj["effectiveRecipient"] = toJsonValue(value.effective_recipient);
  if (!value.own_keys.empty()) obj["ownKeys"] = toJsonValue(value.own_keys);
  if (value.allow_message_use != 0) obj["allowMessageUse"] = toJsonValue(value.allow_message_use);
  if (value.allow_message_use_is_default != 0) obj["allowMessageUseIsDefault"] = toJsonValue(value.allow_message_use_is_default);
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  if (value.bot_enabled != 0) obj["botEnabled"] = toJsonValue(value.bot_enabled);
  if (value.bot_enabled_is_default != 0) obj["botEnabledIsDefault"] = toJsonValue(value.bot_enabled_is_default);
  if (!value.bot_tools_allowed.empty()) obj["botToolsAllowed"] = toJsonValue(value.bot_tools_allowed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::AssistSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("providers")) fromJsonValue(json["providers"], out.providers);
  if (json.contains("chosenProvider")) fromJsonValue(json["chosenProvider"], out.chosen_provider);
  if (json.contains("off")) fromJsonValue(json["off"], out.off);
  if (json.contains("effectiveProvider")) fromJsonValue(json["effectiveProvider"], out.effective_provider);
  if (json.contains("effectiveRecipient")) fromJsonValue(json["effectiveRecipient"], out.effective_recipient);
  if (json.contains("ownKeys")) fromJsonValue(json["ownKeys"], out.own_keys);
  if (json.contains("allowMessageUse")) fromJsonValue(json["allowMessageUse"], out.allow_message_use);
  if (json.contains("allowMessageUseIsDefault")) fromJsonValue(json["allowMessageUseIsDefault"], out.allow_message_use_is_default);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
  if (json.contains("botEnabled")) fromJsonValue(json["botEnabled"], out.bot_enabled);
  if (json.contains("botEnabledIsDefault")) fromJsonValue(json["botEnabledIsDefault"], out.bot_enabled_is_default);
  if (json.contains("botToolsAllowed")) fromJsonValue(json["botToolsAllowed"], out.bot_tools_allowed);
}
inline bool operator==(const ::tokuly::chat::v1::AssistSettings& a, const ::tokuly::chat::v1::AssistSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::AssistSettings& a, const ::tokuly::chat::v1::AssistSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Call& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.started_by) obj["startedBy"] = toJsonValue(*value.started_by);
  if (value.video != 0) obj["video"] = toJsonValue(value.video);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.end_reason) != 0) obj["endReason"] = toJsonValue(value.end_reason);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.answered_at.seconds != 0 || value.answered_at.nanos != 0) obj["answeredAt"] = toJsonValue(value.answered_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (value.ring_expires_at.seconds != 0 || value.ring_expires_at.nanos != 0) obj["ringExpiresAt"] = toJsonValue(value.ring_expires_at);
  if (!value.participants.empty()) obj["participants"] = toJsonValue(value.participants);
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Call& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("startedBy")) fromJsonValue(json["startedBy"], out.started_by);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("endReason")) fromJsonValue(json["endReason"], out.end_reason);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("answeredAt")) fromJsonValue(json["answeredAt"], out.answered_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("ringExpiresAt")) fromJsonValue(json["ringExpiresAt"], out.ring_expires_at);
  if (json.contains("participants")) fromJsonValue(json["participants"], out.participants);
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::Call& a, const ::tokuly::chat::v1::Call& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Call& a, const ::tokuly::chat::v1::Call& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
}
inline bool operator==(const ::tokuly::chat::v1::CallChanged& a, const ::tokuly::chat::v1::CallChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CallChanged& a, const ::tokuly::chat::v1::CallChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallCredentials& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallCredentials& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::chat::v1::CallCredentials& a, const ::tokuly::chat::v1::CallCredentials& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CallCredentials& a, const ::tokuly::chat::v1::CallCredentials& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallParticipant& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.left_at.seconds != 0 || value.left_at.nanos != 0) obj["leftAt"] = toJsonValue(value.left_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallParticipant& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("leftAt")) fromJsonValue(json["leftAt"], out.left_at);
}
inline bool operator==(const ::tokuly::chat::v1::CallParticipant& a, const ::tokuly::chat::v1::CallParticipant& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CallParticipant& a, const ::tokuly::chat::v1::CallParticipant& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CallSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.call_id.empty()) obj["callId"] = toJsonValue(value.call_id);
  if (value.video != 0) obj["video"] = toJsonValue(value.video);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.end_reason) != 0) obj["endReason"] = toJsonValue(value.end_reason);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.started_by_id.empty()) obj["startedById"] = toJsonValue(value.started_by_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CallSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("callId")) fromJsonValue(json["callId"], out.call_id);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("endReason")) fromJsonValue(json["endReason"], out.end_reason);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("startedById")) fromJsonValue(json["startedById"], out.started_by_id);
}
inline bool operator==(const ::tokuly::chat::v1::CallSummary& a, const ::tokuly::chat::v1::CallSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CallSummary& a, const ::tokuly::chat::v1::CallSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CancelPovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CancelPovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
}
inline bool operator==(const ::tokuly::chat::v1::CancelPovRequest& a, const ::tokuly::chat::v1::CancelPovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CancelPovRequest& a, const ::tokuly::chat::v1::CancelPovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CancelPovResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CancelPovResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::chat::v1::CancelPovResponse& a, const ::tokuly::chat::v1::CancelPovResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CancelPovResponse& a, const ::tokuly::chat::v1::CancelPovResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Capabilities& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.max_text_length != 0) obj["maxTextLength"] = toJsonValue(value.max_text_length);
  if (value.max_attachments != 0) obj["maxAttachments"] = toJsonValue(value.max_attachments);
  if (value.max_group_members != 0) obj["maxGroupMembers"] = toJsonValue(value.max_group_members);
  if (value.edit_window_seconds != 0) obj["editWindowSeconds"] = toJsonValue(value.edit_window_seconds);
  if (value.request_message_limit != 0) obj["requestMessageLimit"] = toJsonValue(value.request_message_limit);
  if (value.max_pinned_messages != 0) obj["maxPinnedMessages"] = toJsonValue(value.max_pinned_messages);
  if (value.pov_answer_seconds != 0) obj["povAnswerSeconds"] = toJsonValue(value.pov_answer_seconds);
  if (value.pov_reply_seconds != 0) obj["povReplySeconds"] = toJsonValue(value.pov_reply_seconds);
  if (value.calls_enabled != 0) obj["callsEnabled"] = toJsonValue(value.calls_enabled);
  if (value.ring_seconds != 0) obj["ringSeconds"] = toJsonValue(value.ring_seconds);
  if (value.assist_enabled != 0) obj["assistEnabled"] = toJsonValue(value.assist_enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Capabilities& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("maxTextLength")) fromJsonValue(json["maxTextLength"], out.max_text_length);
  if (json.contains("maxAttachments")) fromJsonValue(json["maxAttachments"], out.max_attachments);
  if (json.contains("maxGroupMembers")) fromJsonValue(json["maxGroupMembers"], out.max_group_members);
  if (json.contains("editWindowSeconds")) fromJsonValue(json["editWindowSeconds"], out.edit_window_seconds);
  if (json.contains("requestMessageLimit")) fromJsonValue(json["requestMessageLimit"], out.request_message_limit);
  if (json.contains("maxPinnedMessages")) fromJsonValue(json["maxPinnedMessages"], out.max_pinned_messages);
  if (json.contains("povAnswerSeconds")) fromJsonValue(json["povAnswerSeconds"], out.pov_answer_seconds);
  if (json.contains("povReplySeconds")) fromJsonValue(json["povReplySeconds"], out.pov_reply_seconds);
  if (json.contains("callsEnabled")) fromJsonValue(json["callsEnabled"], out.calls_enabled);
  if (json.contains("ringSeconds")) fromJsonValue(json["ringSeconds"], out.ring_seconds);
  if (json.contains("assistEnabled")) fromJsonValue(json["assistEnabled"], out.assist_enabled);
}
inline bool operator==(const ::tokuly::chat::v1::Capabilities& a, const ::tokuly::chat::v1::Capabilities& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Capabilities& a, const ::tokuly::chat::v1::Capabilities& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChatEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_message_created>(&value.event)) {
    if (alt->value) obj["messageCreated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_message_updated>(&value.event)) {
    if (alt->value) obj["messageUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_reaction_changed>(&value.event)) {
    if (alt->value) obj["reactionChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_read_receipt>(&value.event)) {
    if (alt->value) obj["readReceipt"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_typing>(&value.event)) {
    if (alt->value) obj["typing"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_presence>(&value.event)) {
    if (alt->value) obj["presence"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_conversation_updated>(&value.event)) {
    if (alt->value) obj["conversationUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_conversation_removed>(&value.event)) {
    if (alt->value) obj["conversationRemoved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ChatEvent::Oneof_event_call>(&value.event)) {
    if (alt->value) obj["call"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChatEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageCreated")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::MessageCreated>();
    fromJsonValue(json["messageCreated"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_message_created{std::move(tmp)};
  }
  if (json.contains("messageUpdated")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::MessageUpdated>();
    fromJsonValue(json["messageUpdated"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_message_updated{std::move(tmp)};
  }
  if (json.contains("reactionChanged")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::ReactionChanged>();
    fromJsonValue(json["reactionChanged"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_reaction_changed{std::move(tmp)};
  }
  if (json.contains("readReceipt")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::ReadReceiptChanged>();
    fromJsonValue(json["readReceipt"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_read_receipt{std::move(tmp)};
  }
  if (json.contains("typing")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::TypingChanged>();
    fromJsonValue(json["typing"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_typing{std::move(tmp)};
  }
  if (json.contains("presence")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::PresenceChanged>();
    fromJsonValue(json["presence"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_presence{std::move(tmp)};
  }
  if (json.contains("conversationUpdated")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::ConversationUpdated>();
    fromJsonValue(json["conversationUpdated"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_conversation_updated{std::move(tmp)};
  }
  if (json.contains("conversationRemoved")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::ConversationRemoved>();
    fromJsonValue(json["conversationRemoved"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_conversation_removed{std::move(tmp)};
  }
  if (json.contains("call")) {
    auto tmp = std::make_unique<::tokuly::chat::v1::CallChanged>();
    fromJsonValue(json["call"], *tmp);
    out.event = ::tokuly::chat::v1::ChatEvent::Oneof_event_call{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::chat::v1::ChatEvent& a, const ::tokuly::chat::v1::ChatEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ChatEvent& a, const ::tokuly::chat::v1::ChatEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChooseAssistProviderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (value.off != 0) obj["off"] = toJsonValue(value.off);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChooseAssistProviderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("off")) fromJsonValue(json["off"], out.off);
}
inline bool operator==(const ::tokuly::chat::v1::ChooseAssistProviderRequest& a, const ::tokuly::chat::v1::ChooseAssistProviderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ChooseAssistProviderRequest& a, const ::tokuly::chat::v1::ChooseAssistProviderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ChooseAssistProviderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ChooseAssistProviderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::ChooseAssistProviderResponse& a, const ::tokuly::chat::v1::ChooseAssistProviderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ChooseAssistProviderResponse& a, const ::tokuly::chat::v1::ChooseAssistProviderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Conversation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.last_message) obj["lastMessage"] = toJsonValue(*value.last_message);
  if (value.last_seq != 0) obj["lastSeq"] = toJsonValue(value.last_seq);
  if (value.last_activity_at.seconds != 0 || value.last_activity_at.nanos != 0) obj["lastActivityAt"] = toJsonValue(value.last_activity_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.read_only != 0) obj["readOnly"] = toJsonValue(value.read_only);
  if (!value.active_call_id.empty()) obj["activeCallId"] = toJsonValue(value.active_call_id);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Conversation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("lastMessage")) fromJsonValue(json["lastMessage"], out.last_message);
  if (json.contains("lastSeq")) fromJsonValue(json["lastSeq"], out.last_seq);
  if (json.contains("lastActivityAt")) fromJsonValue(json["lastActivityAt"], out.last_activity_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("readOnly")) fromJsonValue(json["readOnly"], out.read_only);
  if (json.contains("activeCallId")) fromJsonValue(json["activeCallId"], out.active_call_id);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::chat::v1::Conversation& a, const ::tokuly::chat::v1::Conversation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Conversation& a, const ::tokuly::chat::v1::Conversation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ConversationRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::chat::v1::ConversationRemoved& a, const ::tokuly::chat::v1::ConversationRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ConversationRemoved& a, const ::tokuly::chat::v1::ConversationRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ConversationUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ConversationUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::ConversationUpdated& a, const ::tokuly::chat::v1::ConversationUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ConversationUpdated& a, const ::tokuly::chat::v1::ConversationUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CreateGroupRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.member_ids.empty()) obj["memberIds"] = toJsonValue(value.member_ids);
  if (!value.icon_asset_id.empty()) obj["iconAssetId"] = toJsonValue(value.icon_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CreateGroupRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("memberIds")) fromJsonValue(json["memberIds"], out.member_ids);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
}
inline bool operator==(const ::tokuly::chat::v1::CreateGroupRequest& a, const ::tokuly::chat::v1::CreateGroupRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CreateGroupRequest& a, const ::tokuly::chat::v1::CreateGroupRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::CreateGroupResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::CreateGroupResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::CreateGroupResponse& a, const ::tokuly::chat::v1::CreateGroupResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::CreateGroupResponse& a, const ::tokuly::chat::v1::CreateGroupResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclineCallRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.call_id.empty()) obj["callId"] = toJsonValue(value.call_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclineCallRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("callId")) fromJsonValue(json["callId"], out.call_id);
}
inline bool operator==(const ::tokuly::chat::v1::DeclineCallRequest& a, const ::tokuly::chat::v1::DeclineCallRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeclineCallRequest& a, const ::tokuly::chat::v1::DeclineCallRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclineCallResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclineCallResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
}
inline bool operator==(const ::tokuly::chat::v1::DeclineCallResponse& a, const ::tokuly::chat::v1::DeclineCallResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeclineCallResponse& a, const ::tokuly::chat::v1::DeclineCallResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclinePovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclinePovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
}
inline bool operator==(const ::tokuly::chat::v1::DeclinePovRequest& a, const ::tokuly::chat::v1::DeclinePovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeclinePovRequest& a, const ::tokuly::chat::v1::DeclinePovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeclinePovResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeclinePovResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::chat::v1::DeclinePovResponse& a, const ::tokuly::chat::v1::DeclinePovResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeclinePovResponse& a, const ::tokuly::chat::v1::DeclinePovResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeleteMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeleteMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::DeleteMessageRequest& a, const ::tokuly::chat::v1::DeleteMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeleteMessageRequest& a, const ::tokuly::chat::v1::DeleteMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::DeleteMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::DeleteMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::DeleteMessageResponse& a, const ::tokuly::chat::v1::DeleteMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::DeleteMessageResponse& a, const ::tokuly::chat::v1::DeleteMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::EditMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::EditMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::chat::v1::EditMessageRequest& a, const ::tokuly::chat::v1::EditMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::EditMessageRequest& a, const ::tokuly::chat::v1::EditMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::EditMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::EditMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::EditMessageResponse& a, const ::tokuly::chat::v1::EditMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::EditMessageResponse& a, const ::tokuly::chat::v1::EditMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ForwardMessagesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_ids.empty()) obj["messageIds"] = toJsonValue(value.message_ids);
  if (!value.conversation_ids.empty()) obj["conversationIds"] = toJsonValue(value.conversation_ids);
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ForwardMessagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageIds")) fromJsonValue(json["messageIds"], out.message_ids);
  if (json.contains("conversationIds")) fromJsonValue(json["conversationIds"], out.conversation_ids);
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
}
inline bool operator==(const ::tokuly::chat::v1::ForwardMessagesRequest& a, const ::tokuly::chat::v1::ForwardMessagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ForwardMessagesRequest& a, const ::tokuly::chat::v1::ForwardMessagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ForwardMessagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ForwardMessagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
}
inline bool operator==(const ::tokuly::chat::v1::ForwardMessagesResponse& a, const ::tokuly::chat::v1::ForwardMessagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ForwardMessagesResponse& a, const ::tokuly::chat::v1::ForwardMessagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistInstanceRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistInstanceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::GetAssistInstanceRequest& a, const ::tokuly::chat::v1::GetAssistInstanceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetAssistInstanceRequest& a, const ::tokuly::chat::v1::GetAssistInstanceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistInstanceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.instance) obj["instance"] = toJsonValue(*value.instance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistInstanceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("instance")) fromJsonValue(json["instance"], out.instance);
}
inline bool operator==(const ::tokuly::chat::v1::GetAssistInstanceResponse& a, const ::tokuly::chat::v1::GetAssistInstanceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetAssistInstanceResponse& a, const ::tokuly::chat::v1::GetAssistInstanceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::GetAssistSettingsRequest& a, const ::tokuly::chat::v1::GetAssistSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetAssistSettingsRequest& a, const ::tokuly::chat::v1::GetAssistSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetAssistSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetAssistSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::GetAssistSettingsResponse& a, const ::tokuly::chat::v1::GetAssistSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetAssistSettingsResponse& a, const ::tokuly::chat::v1::GetAssistSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCallRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.call_id.empty()) obj["callId"] = toJsonValue(value.call_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCallRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("callId")) fromJsonValue(json["callId"], out.call_id);
}
inline bool operator==(const ::tokuly::chat::v1::GetCallRequest& a, const ::tokuly::chat::v1::GetCallRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetCallRequest& a, const ::tokuly::chat::v1::GetCallRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCallResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCallResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
}
inline bool operator==(const ::tokuly::chat::v1::GetCallResponse& a, const ::tokuly::chat::v1::GetCallResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetCallResponse& a, const ::tokuly::chat::v1::GetCallResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCapabilitiesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCapabilitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::GetCapabilitiesRequest& a, const ::tokuly::chat::v1::GetCapabilitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetCapabilitiesRequest& a, const ::tokuly::chat::v1::GetCapabilitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetCapabilitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.capabilities) obj["capabilities"] = toJsonValue(*value.capabilities);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetCapabilitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("capabilities")) fromJsonValue(json["capabilities"], out.capabilities);
}
inline bool operator==(const ::tokuly::chat::v1::GetCapabilitiesResponse& a, const ::tokuly::chat::v1::GetCapabilitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetCapabilitiesResponse& a, const ::tokuly::chat::v1::GetCapabilitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetConversationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetConversationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
}
inline bool operator==(const ::tokuly::chat::v1::GetConversationRequest& a, const ::tokuly::chat::v1::GetConversationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetConversationRequest& a, const ::tokuly::chat::v1::GetConversationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetConversationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  if (!value.read_cursors.empty()) obj["readCursors"] = toJsonValue(value.read_cursors);
  if (!value.present_user_ids.empty()) obj["presentUserIds"] = toJsonValue(value.present_user_ids);
  if (value.open_pov_request) obj["openPovRequest"] = toJsonValue(*value.open_pov_request);
  if (value.active_call) obj["activeCall"] = toJsonValue(*value.active_call);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetConversationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
  if (json.contains("readCursors")) fromJsonValue(json["readCursors"], out.read_cursors);
  if (json.contains("presentUserIds")) fromJsonValue(json["presentUserIds"], out.present_user_ids);
  if (json.contains("openPovRequest")) fromJsonValue(json["openPovRequest"], out.open_pov_request);
  if (json.contains("activeCall")) fromJsonValue(json["activeCall"], out.active_call);
}
inline bool operator==(const ::tokuly::chat::v1::GetConversationResponse& a, const ::tokuly::chat::v1::GetConversationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetConversationResponse& a, const ::tokuly::chat::v1::GetConversationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::GetMessageRequest& a, const ::tokuly::chat::v1::GetMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetMessageRequest& a, const ::tokuly::chat::v1::GetMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::GetMessageResponse& a, const ::tokuly::chat::v1::GetMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetMessageResponse& a, const ::tokuly::chat::v1::GetMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetUnreadCountsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetUnreadCountsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::GetUnreadCountsRequest& a, const ::tokuly::chat::v1::GetUnreadCountsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetUnreadCountsRequest& a, const ::tokuly::chat::v1::GetUnreadCountsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::GetUnreadCountsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::GetUnreadCountsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::chat::v1::GetUnreadCountsResponse& a, const ::tokuly::chat::v1::GetUnreadCountsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::GetUnreadCountsResponse& a, const ::tokuly::chat::v1::GetUnreadCountsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::HideConversationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.clear_history != 0) obj["clearHistory"] = toJsonValue(value.clear_history);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::HideConversationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("clearHistory")) fromJsonValue(json["clearHistory"], out.clear_history);
}
inline bool operator==(const ::tokuly::chat::v1::HideConversationRequest& a, const ::tokuly::chat::v1::HideConversationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::HideConversationRequest& a, const ::tokuly::chat::v1::HideConversationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::HideConversationResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::HideConversationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::HideConversationResponse& a, const ::tokuly::chat::v1::HideConversationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::HideConversationResponse& a, const ::tokuly::chat::v1::HideConversationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::JoinCallRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.call_id.empty()) obj["callId"] = toJsonValue(value.call_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::JoinCallRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("callId")) fromJsonValue(json["callId"], out.call_id);
}
inline bool operator==(const ::tokuly::chat::v1::JoinCallRequest& a, const ::tokuly::chat::v1::JoinCallRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::JoinCallRequest& a, const ::tokuly::chat::v1::JoinCallRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::JoinCallResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::JoinCallResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::chat::v1::JoinCallResponse& a, const ::tokuly::chat::v1::JoinCallResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::JoinCallResponse& a, const ::tokuly::chat::v1::JoinCallResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveCallRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.call_id.empty()) obj["callId"] = toJsonValue(value.call_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveCallRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("callId")) fromJsonValue(json["callId"], out.call_id);
}
inline bool operator==(const ::tokuly::chat::v1::LeaveCallRequest& a, const ::tokuly::chat::v1::LeaveCallRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::LeaveCallRequest& a, const ::tokuly::chat::v1::LeaveCallRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveCallResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveCallResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
}
inline bool operator==(const ::tokuly::chat::v1::LeaveCallResponse& a, const ::tokuly::chat::v1::LeaveCallResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::LeaveCallResponse& a, const ::tokuly::chat::v1::LeaveCallResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveConversationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveConversationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
}
inline bool operator==(const ::tokuly::chat::v1::LeaveConversationRequest& a, const ::tokuly::chat::v1::LeaveConversationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::LeaveConversationRequest& a, const ::tokuly::chat::v1::LeaveConversationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LeaveConversationResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LeaveConversationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::LeaveConversationResponse& a, const ::tokuly::chat::v1::LeaveConversationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::LeaveConversationResponse& a, const ::tokuly::chat::v1::LeaveConversationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListCallsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.missed_only != 0) obj["missedOnly"] = toJsonValue(value.missed_only);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListCallsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("missedOnly")) fromJsonValue(json["missedOnly"], out.missed_only);
}
inline bool operator==(const ::tokuly::chat::v1::ListCallsRequest& a, const ::tokuly::chat::v1::ListCallsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListCallsRequest& a, const ::tokuly::chat::v1::ListCallsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListCallsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.calls.empty()) obj["calls"] = toJsonValue(value.calls);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListCallsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("calls")) fromJsonValue(json["calls"], out.calls);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListCallsResponse& a, const ::tokuly::chat::v1::ListCallsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListCallsResponse& a, const ::tokuly::chat::v1::ListCallsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListConversationsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListConversationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListConversationsRequest& a, const ::tokuly::chat::v1::ListConversationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListConversationsRequest& a, const ::tokuly::chat::v1::ListConversationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListConversationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversations.empty()) obj["conversations"] = toJsonValue(value.conversations);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListConversationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversations")) fromJsonValue(json["conversations"], out.conversations);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::chat::v1::ListConversationsResponse& a, const ::tokuly::chat::v1::ListConversationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListConversationsResponse& a, const ::tokuly::chat::v1::ListConversationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListMembersRequest& a, const ::tokuly::chat::v1::ListMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListMembersRequest& a, const ::tokuly::chat::v1::ListMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListMembersResponse& a, const ::tokuly::chat::v1::ListMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListMembersResponse& a, const ::tokuly::chat::v1::ListMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMessagesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  if (auto* alt = std::get_if<::tokuly::chat::v1::ListMessagesRequest::Oneof_position_before>(&value.position)) {
    obj["before"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ListMessagesRequest::Oneof_position_after>(&value.position)) {
    obj["after"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ListMessagesRequest::Oneof_position_around_message_id>(&value.position)) {
    obj["aroundMessageId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::chat::v1::ListMessagesRequest::Oneof_position_around_unread>(&value.position)) {
    obj["aroundUnread"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMessagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
  if (json.contains("before")) {
    ::tokuly::chat::v1::ListMessagesRequest::Oneof_position_before alt;
    fromJsonValue(json["before"], alt.value);
    out.position = std::move(alt);
  }
  if (json.contains("after")) {
    ::tokuly::chat::v1::ListMessagesRequest::Oneof_position_after alt;
    fromJsonValue(json["after"], alt.value);
    out.position = std::move(alt);
  }
  if (json.contains("aroundMessageId")) {
    ::tokuly::chat::v1::ListMessagesRequest::Oneof_position_around_message_id alt;
    fromJsonValue(json["aroundMessageId"], alt.value);
    out.position = std::move(alt);
  }
  if (json.contains("aroundUnread")) {
    ::tokuly::chat::v1::ListMessagesRequest::Oneof_position_around_unread alt;
    fromJsonValue(json["aroundUnread"], alt.value);
    out.position = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::chat::v1::ListMessagesRequest& a, const ::tokuly::chat::v1::ListMessagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListMessagesRequest& a, const ::tokuly::chat::v1::ListMessagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListMessagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  if (!value.older_cursor.empty()) obj["olderCursor"] = toJsonValue(value.older_cursor);
  if (value.has_older != 0) obj["hasOlder"] = toJsonValue(value.has_older);
  if (!value.newer_cursor.empty()) obj["newerCursor"] = toJsonValue(value.newer_cursor);
  if (value.has_newer != 0) obj["hasNewer"] = toJsonValue(value.has_newer);
  if (!value.read_cursors.empty()) obj["readCursors"] = toJsonValue(value.read_cursors);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListMessagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("olderCursor")) fromJsonValue(json["olderCursor"], out.older_cursor);
  if (json.contains("hasOlder")) fromJsonValue(json["hasOlder"], out.has_older);
  if (json.contains("newerCursor")) fromJsonValue(json["newerCursor"], out.newer_cursor);
  if (json.contains("hasNewer")) fromJsonValue(json["hasNewer"], out.has_newer);
  if (json.contains("readCursors")) fromJsonValue(json["readCursors"], out.read_cursors);
}
inline bool operator==(const ::tokuly::chat::v1::ListMessagesResponse& a, const ::tokuly::chat::v1::ListMessagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListMessagesResponse& a, const ::tokuly::chat::v1::ListMessagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListPinnedMessagesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListPinnedMessagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListPinnedMessagesRequest& a, const ::tokuly::chat::v1::ListPinnedMessagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListPinnedMessagesRequest& a, const ::tokuly::chat::v1::ListPinnedMessagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListPinnedMessagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListPinnedMessagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListPinnedMessagesResponse& a, const ::tokuly::chat::v1::ListPinnedMessagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListPinnedMessagesResponse& a, const ::tokuly::chat::v1::ListPinnedMessagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReactionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListReactionsRequest& a, const ::tokuly::chat::v1::ListReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListReactionsRequest& a, const ::tokuly::chat::v1::ListReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReactionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListReactionsResponse& a, const ::tokuly::chat::v1::ListReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListReactionsResponse& a, const ::tokuly::chat::v1::ListReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReadReceiptsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReadReceiptsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::ListReadReceiptsRequest& a, const ::tokuly::chat::v1::ListReadReceiptsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListReadReceiptsRequest& a, const ::tokuly::chat::v1::ListReadReceiptsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListReadReceiptsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.receipts.empty()) obj["receipts"] = toJsonValue(value.receipts);
  if (value.unread_member_count != 0) obj["unreadMemberCount"] = toJsonValue(value.unread_member_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListReadReceiptsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("receipts")) fromJsonValue(json["receipts"], out.receipts);
  if (json.contains("unreadMemberCount")) fromJsonValue(json["unreadMemberCount"], out.unread_member_count);
}
inline bool operator==(const ::tokuly::chat::v1::ListReadReceiptsResponse& a, const ::tokuly::chat::v1::ListReadReceiptsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListReadReceiptsResponse& a, const ::tokuly::chat::v1::ListReadReceiptsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListSharedMediaRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListSharedMediaRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListSharedMediaRequest& a, const ::tokuly::chat::v1::ListSharedMediaRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListSharedMediaRequest& a, const ::tokuly::chat::v1::ListSharedMediaRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ListSharedMediaResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ListSharedMediaResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::ListSharedMediaResponse& a, const ::tokuly::chat::v1::ListSharedMediaResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ListSharedMediaResponse& a, const ::tokuly::chat::v1::ListSharedMediaResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::LocationShare& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::LocationShare& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
}
inline bool operator==(const ::tokuly::chat::v1::LocationShare& a, const ::tokuly::chat::v1::LocationShare& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::LocationShare& a, const ::tokuly::chat::v1::LocationShare& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MarkReadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MarkReadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::MarkReadRequest& a, const ::tokuly::chat::v1::MarkReadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::MarkReadRequest& a, const ::tokuly::chat::v1::MarkReadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MarkReadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.read_seq != 0) obj["readSeq"] = toJsonValue(value.read_seq);
  if (value.unread_count != 0) obj["unreadCount"] = toJsonValue(value.unread_count);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MarkReadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("readSeq")) fromJsonValue(json["readSeq"], out.read_seq);
  if (json.contains("unreadCount")) fromJsonValue(json["unreadCount"], out.unread_count);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::chat::v1::MarkReadResponse& a, const ::tokuly::chat::v1::MarkReadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::MarkReadResponse& a, const ::tokuly::chat::v1::MarkReadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Member& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (!value.added_by_id.empty()) obj["addedById"] = toJsonValue(value.added_by_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Member& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("addedById")) fromJsonValue(json["addedById"], out.added_by_id);
}
inline bool operator==(const ::tokuly::chat::v1::Member& a, const ::tokuly::chat::v1::Member& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Member& a, const ::tokuly::chat::v1::Member& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Mention& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Mention& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
}
inline bool operator==(const ::tokuly::chat::v1::Mention& a, const ::tokuly::chat::v1::Mention& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Mention& a, const ::tokuly::chat::v1::Mention& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Message& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.seq != 0) obj["seq"] = toJsonValue(value.seq);
  if (value.sender) obj["sender"] = toJsonValue(*value.sender);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (value.mentions_everyone != 0) obj["mentionsEveryone"] = toJsonValue(value.mentions_everyone);
  if (value.big_emoji_count != 0) obj["bigEmojiCount"] = toJsonValue(value.big_emoji_count);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (!value.attachments.empty()) obj["attachments"] = toJsonValue(value.attachments);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.link_preview) obj["linkPreview"] = toJsonValue(*value.link_preview);
  if (value.reply_to) obj["replyTo"] = toJsonValue(*value.reply_to);
  if (value.forwarded != 0) obj["forwarded"] = toJsonValue(value.forwarded);
  if (value.system) obj["system"] = toJsonValue(*value.system);
  if (value.call) obj["call"] = toJsonValue(*value.call);
  if (value.pov_request) obj["povRequest"] = toJsonValue(*value.pov_request);
  if (value.pov_reply) obj["povReply"] = toJsonValue(*value.pov_reply);
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.read_count != 0) obj["readCount"] = toJsonValue(value.read_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  if (value.deleted != 0) obj["deleted"] = toJsonValue(value.deleted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Message& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("seq")) fromJsonValue(json["seq"], out.seq);
  if (json.contains("sender")) fromJsonValue(json["sender"], out.sender);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("mentionsEveryone")) fromJsonValue(json["mentionsEveryone"], out.mentions_everyone);
  if (json.contains("bigEmojiCount")) fromJsonValue(json["bigEmojiCount"], out.big_emoji_count);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("attachments")) fromJsonValue(json["attachments"], out.attachments);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("linkPreview")) fromJsonValue(json["linkPreview"], out.link_preview);
  if (json.contains("replyTo")) fromJsonValue(json["replyTo"], out.reply_to);
  if (json.contains("forwarded")) fromJsonValue(json["forwarded"], out.forwarded);
  if (json.contains("system")) fromJsonValue(json["system"], out.system);
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
  if (json.contains("povRequest")) fromJsonValue(json["povRequest"], out.pov_request);
  if (json.contains("povReply")) fromJsonValue(json["povReply"], out.pov_reply);
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("readCount")) fromJsonValue(json["readCount"], out.read_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
  if (json.contains("deleted")) fromJsonValue(json["deleted"], out.deleted);
}
inline bool operator==(const ::tokuly::chat::v1::Message& a, const ::tokuly::chat::v1::Message& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Message& a, const ::tokuly::chat::v1::Message& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MessageCreated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageCreated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::MessageCreated& a, const ::tokuly::chat::v1::MessageCreated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::MessageCreated& a, const ::tokuly::chat::v1::MessageCreated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::MessageUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::MessageUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::chat::v1::MessageUpdated& a, const ::tokuly::chat::v1::MessageUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::MessageUpdated& a, const ::tokuly::chat::v1::MessageUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenBotConversationRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenBotConversationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::chat::v1::OpenBotConversationRequest& a, const ::tokuly::chat::v1::OpenBotConversationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::OpenBotConversationRequest& a, const ::tokuly::chat::v1::OpenBotConversationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenBotConversationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenBotConversationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::OpenBotConversationResponse& a, const ::tokuly::chat::v1::OpenBotConversationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::OpenBotConversationResponse& a, const ::tokuly::chat::v1::OpenBotConversationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenDirectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenDirectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::chat::v1::OpenDirectRequest& a, const ::tokuly::chat::v1::OpenDirectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::OpenDirectRequest& a, const ::tokuly::chat::v1::OpenDirectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OpenDirectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OpenDirectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::OpenDirectResponse& a, const ::tokuly::chat::v1::OpenDirectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::OpenDirectResponse& a, const ::tokuly::chat::v1::OpenDirectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::OwnApiKey& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (!value.last4.empty()) obj["last4"] = toJsonValue(value.last4);
  if (value.set_at.seconds != 0 || value.set_at.nanos != 0) obj["setAt"] = toJsonValue(value.set_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::OwnApiKey& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("last4")) fromJsonValue(json["last4"], out.last4);
  if (json.contains("setAt")) fromJsonValue(json["setAt"], out.set_at);
}
inline bool operator==(const ::tokuly::chat::v1::OwnApiKey& a, const ::tokuly::chat::v1::OwnApiKey& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::OwnApiKey& a, const ::tokuly::chat::v1::OwnApiKey& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PinMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PinMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::PinMessageRequest& a, const ::tokuly::chat::v1::PinMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::PinMessageRequest& a, const ::tokuly::chat::v1::PinMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PinMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PinMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::PinMessageResponse& a, const ::tokuly::chat::v1::PinMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::PinMessageResponse& a, const ::tokuly::chat::v1::PinMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PovReply& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.saved != 0) obj["saved"] = toJsonValue(value.saved);
  if (value.expired != 0) obj["expired"] = toJsonValue(value.expired);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovReply& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("saved")) fromJsonValue(json["saved"], out.saved);
  if (json.contains("expired")) fromJsonValue(json["expired"], out.expired);
}
inline bool operator==(const ::tokuly::chat::v1::PovReply& a, const ::tokuly::chat::v1::PovReply& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::PovReply& a, const ::tokuly::chat::v1::PovReply& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.requester_id.empty()) obj["requesterId"] = toJsonValue(value.requester_id);
  if (!value.target_id.empty()) obj["targetId"] = toJsonValue(value.target_id);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (!value.request_message_id.empty()) obj["requestMessageId"] = toJsonValue(value.request_message_id);
  if (!value.reply_message_id.empty()) obj["replyMessageId"] = toJsonValue(value.reply_message_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.answered_at.seconds != 0 || value.answered_at.nanos != 0) obj["answeredAt"] = toJsonValue(value.answered_at);
  if (value.saved != 0) obj["saved"] = toJsonValue(value.saved);
  if (value.reply_expires_at.seconds != 0 || value.reply_expires_at.nanos != 0) obj["replyExpiresAt"] = toJsonValue(value.reply_expires_at);
  if (value.reply_expired != 0) obj["replyExpired"] = toJsonValue(value.reply_expired);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("requesterId")) fromJsonValue(json["requesterId"], out.requester_id);
  if (json.contains("targetId")) fromJsonValue(json["targetId"], out.target_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("requestMessageId")) fromJsonValue(json["requestMessageId"], out.request_message_id);
  if (json.contains("replyMessageId")) fromJsonValue(json["replyMessageId"], out.reply_message_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("answeredAt")) fromJsonValue(json["answeredAt"], out.answered_at);
  if (json.contains("saved")) fromJsonValue(json["saved"], out.saved);
  if (json.contains("replyExpiresAt")) fromJsonValue(json["replyExpiresAt"], out.reply_expires_at);
  if (json.contains("replyExpired")) fromJsonValue(json["replyExpired"], out.reply_expired);
}
inline bool operator==(const ::tokuly::chat::v1::PovRequest& a, const ::tokuly::chat::v1::PovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::PovRequest& a, const ::tokuly::chat::v1::PovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::PresenceChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.present_user_ids.empty()) obj["presentUserIds"] = toJsonValue(value.present_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::PresenceChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("presentUserIds")) fromJsonValue(json["presentUserIds"], out.present_user_ids);
}
inline bool operator==(const ::tokuly::chat::v1::PresenceChanged& a, const ::tokuly::chat::v1::PresenceChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::PresenceChanged& a, const ::tokuly::chat::v1::PresenceChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::Reaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::Reaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::chat::v1::Reaction& a, const ::tokuly::chat::v1::Reaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::Reaction& a, const ::tokuly::chat::v1::Reaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReactionChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.added != 0) obj["added"] = toJsonValue(value.added);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReactionChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("added")) fromJsonValue(json["added"], out.added);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::chat::v1::ReactionChanged& a, const ::tokuly::chat::v1::ReactionChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReactionChanged& a, const ::tokuly::chat::v1::ReactionChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReactionCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (value.reacted_by_me != 0) obj["reactedByMe"] = toJsonValue(value.reacted_by_me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReactionCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("reactedByMe")) fromJsonValue(json["reactedByMe"], out.reacted_by_me);
}
inline bool operator==(const ::tokuly::chat::v1::ReactionCount& a, const ::tokuly::chat::v1::ReactionCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReactionCount& a, const ::tokuly::chat::v1::ReactionCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadCursor& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.read_seq != 0) obj["readSeq"] = toJsonValue(value.read_seq);
  if (value.read_at.seconds != 0 || value.read_at.nanos != 0) obj["readAt"] = toJsonValue(value.read_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadCursor& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("readSeq")) fromJsonValue(json["readSeq"], out.read_seq);
  if (json.contains("readAt")) fromJsonValue(json["readAt"], out.read_at);
}
inline bool operator==(const ::tokuly::chat::v1::ReadCursor& a, const ::tokuly::chat::v1::ReadCursor& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReadCursor& a, const ::tokuly::chat::v1::ReadCursor& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadReceipt& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.read_at.seconds != 0 || value.read_at.nanos != 0) obj["readAt"] = toJsonValue(value.read_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadReceipt& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("readAt")) fromJsonValue(json["readAt"], out.read_at);
}
inline bool operator==(const ::tokuly::chat::v1::ReadReceipt& a, const ::tokuly::chat::v1::ReadReceipt& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReadReceipt& a, const ::tokuly::chat::v1::ReadReceipt& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReadReceiptChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.read_seq != 0) obj["readSeq"] = toJsonValue(value.read_seq);
  if (value.read_at.seconds != 0 || value.read_at.nanos != 0) obj["readAt"] = toJsonValue(value.read_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReadReceiptChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("readSeq")) fromJsonValue(json["readSeq"], out.read_seq);
  if (json.contains("readAt")) fromJsonValue(json["readAt"], out.read_at);
}
inline bool operator==(const ::tokuly::chat::v1::ReadReceiptChanged& a, const ::tokuly::chat::v1::ReadReceiptChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReadReceiptChanged& a, const ::tokuly::chat::v1::ReadReceiptChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveMemberRequest& a, const ::tokuly::chat::v1::RemoveMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveMemberRequest& a, const ::tokuly::chat::v1::RemoveMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveMemberResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveMemberResponse& a, const ::tokuly::chat::v1::RemoveMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveMemberResponse& a, const ::tokuly::chat::v1::RemoveMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveOwnApiKeyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& a, const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& a, const ::tokuly::chat::v1::RemoveOwnApiKeyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveOwnApiKeyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& a, const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& a, const ::tokuly::chat::v1::RemoveOwnApiKeyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveReactionRequest& a, const ::tokuly::chat::v1::RemoveReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveReactionRequest& a, const ::tokuly::chat::v1::RemoveReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RemoveReactionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RemoveReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::chat::v1::RemoveReactionResponse& a, const ::tokuly::chat::v1::RemoveReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RemoveReactionResponse& a, const ::tokuly::chat::v1::RemoveReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ReplyReference& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (value.seq != 0) obj["seq"] = toJsonValue(value.seq);
  if (value.sender) obj["sender"] = toJsonValue(*value.sender);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.thumbnail_url.empty()) obj["thumbnailUrl"] = toJsonValue(value.thumbnail_url);
  if (value.unavailable != 0) obj["unavailable"] = toJsonValue(value.unavailable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ReplyReference& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("seq")) fromJsonValue(json["seq"], out.seq);
  if (json.contains("sender")) fromJsonValue(json["sender"], out.sender);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("thumbnailUrl")) fromJsonValue(json["thumbnailUrl"], out.thumbnail_url);
  if (json.contains("unavailable")) fromJsonValue(json["unavailable"], out.unavailable);
}
inline bool operator==(const ::tokuly::chat::v1::ReplyReference& a, const ::tokuly::chat::v1::ReplyReference& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ReplyReference& a, const ::tokuly::chat::v1::ReplyReference& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RequestPovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestPovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::chat::v1::RequestPovRequest& a, const ::tokuly::chat::v1::RequestPovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RequestPovRequest& a, const ::tokuly::chat::v1::RequestPovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RequestPovResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RequestPovResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::RequestPovResponse& a, const ::tokuly::chat::v1::RequestPovResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RequestPovResponse& a, const ::tokuly::chat::v1::RequestPovResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RespondToRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.accept != 0) obj["accept"] = toJsonValue(value.accept);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RespondToRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("accept")) fromJsonValue(json["accept"], out.accept);
}
inline bool operator==(const ::tokuly::chat::v1::RespondToRequestRequest& a, const ::tokuly::chat::v1::RespondToRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RespondToRequestRequest& a, const ::tokuly::chat::v1::RespondToRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RespondToRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RespondToRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::RespondToRequestResponse& a, const ::tokuly::chat::v1::RespondToRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RespondToRequestResponse& a, const ::tokuly::chat::v1::RespondToRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RewriteDraftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (static_cast<int32_t>(value.tone) != 0) obj["tone"] = toJsonValue(value.tone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteDraftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("tone")) fromJsonValue(json["tone"], out.tone);
}
inline bool operator==(const ::tokuly::chat::v1::RewriteDraftRequest& a, const ::tokuly::chat::v1::RewriteDraftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RewriteDraftRequest& a, const ::tokuly::chat::v1::RewriteDraftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::RewriteDraftResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::RewriteDraftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::chat::v1::RewriteDraftResponse& a, const ::tokuly::chat::v1::RewriteDraftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::RewriteDraftResponse& a, const ::tokuly::chat::v1::RewriteDraftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SavePovRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SavePovRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
}
inline bool operator==(const ::tokuly::chat::v1::SavePovRequest& a, const ::tokuly::chat::v1::SavePovRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SavePovRequest& a, const ::tokuly::chat::v1::SavePovRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SavePovResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SavePovResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::chat::v1::SavePovResponse& a, const ::tokuly::chat::v1::SavePovResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SavePovResponse& a, const ::tokuly::chat::v1::SavePovResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SearchMessagesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SearchMessagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::SearchMessagesRequest& a, const ::tokuly::chat::v1::SearchMessagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SearchMessagesRequest& a, const ::tokuly::chat::v1::SearchMessagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SearchMessagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SearchMessagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::chat::v1::SearchMessagesResponse& a, const ::tokuly::chat::v1::SearchMessagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SearchMessagesResponse& a, const ::tokuly::chat::v1::SearchMessagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendHelloRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendHelloRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::chat::v1::SendHelloRequest& a, const ::tokuly::chat::v1::SendHelloRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SendHelloRequest& a, const ::tokuly::chat::v1::SendHelloRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendHelloResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendHelloResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::SendHelloResponse& a, const ::tokuly::chat::v1::SendHelloResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SendHelloResponse& a, const ::tokuly::chat::v1::SendHelloResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (!value.attachment_asset_ids.empty()) obj["attachmentAssetIds"] = toJsonValue(value.attachment_asset_ids);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.reply_to_message_id.empty()) obj["replyToMessageId"] = toJsonValue(value.reply_to_message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("attachmentAssetIds")) fromJsonValue(json["attachmentAssetIds"], out.attachment_asset_ids);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("replyToMessageId")) fromJsonValue(json["replyToMessageId"], out.reply_to_message_id);
}
inline bool operator==(const ::tokuly::chat::v1::SendMessageRequest& a, const ::tokuly::chat::v1::SendMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SendMessageRequest& a, const ::tokuly::chat::v1::SendMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SendMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  if (value.duplicate != 0) obj["duplicate"] = toJsonValue(value.duplicate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SendMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("duplicate")) fromJsonValue(json["duplicate"], out.duplicate);
}
inline bool operator==(const ::tokuly::chat::v1::SendMessageResponse& a, const ::tokuly::chat::v1::SendMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SendMessageResponse& a, const ::tokuly::chat::v1::SendMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetAiMessageConsentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.allow != 0) obj["allow"] = toJsonValue(value.allow);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetAiMessageConsentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("allow")) fromJsonValue(json["allow"], out.allow);
}
inline bool operator==(const ::tokuly::chat::v1::SetAiMessageConsentRequest& a, const ::tokuly::chat::v1::SetAiMessageConsentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetAiMessageConsentRequest& a, const ::tokuly::chat::v1::SetAiMessageConsentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetAiMessageConsentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetAiMessageConsentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::SetAiMessageConsentResponse& a, const ::tokuly::chat::v1::SetAiMessageConsentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetAiMessageConsentResponse& a, const ::tokuly::chat::v1::SetAiMessageConsentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotEnabledRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotEnabledRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::chat::v1::SetBotEnabledRequest& a, const ::tokuly::chat::v1::SetBotEnabledRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetBotEnabledRequest& a, const ::tokuly::chat::v1::SetBotEnabledRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotEnabledResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotEnabledResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::SetBotEnabledResponse& a, const ::tokuly::chat::v1::SetBotEnabledResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetBotEnabledResponse& a, const ::tokuly::chat::v1::SetBotEnabledResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotToolAllowedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.tool) != 0) obj["tool"] = toJsonValue(value.tool);
  if (value.allowed != 0) obj["allowed"] = toJsonValue(value.allowed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotToolAllowedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tool")) fromJsonValue(json["tool"], out.tool);
  if (json.contains("allowed")) fromJsonValue(json["allowed"], out.allowed);
}
inline bool operator==(const ::tokuly::chat::v1::SetBotToolAllowedRequest& a, const ::tokuly::chat::v1::SetBotToolAllowedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetBotToolAllowedRequest& a, const ::tokuly::chat::v1::SetBotToolAllowedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetBotToolAllowedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetBotToolAllowedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::SetBotToolAllowedResponse& a, const ::tokuly::chat::v1::SetBotToolAllowedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetBotToolAllowedResponse& a, const ::tokuly::chat::v1::SetBotToolAllowedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetDefaultAssistProviderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
}
inline bool operator==(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& a, const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& a, const ::tokuly::chat::v1::SetDefaultAssistProviderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.instance) obj["instance"] = toJsonValue(*value.instance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetDefaultAssistProviderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("instance")) fromJsonValue(json["instance"], out.instance);
}
inline bool operator==(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& a, const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& a, const ::tokuly::chat::v1::SetDefaultAssistProviderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetMemberRoleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetMemberRoleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
}
inline bool operator==(const ::tokuly::chat::v1::SetMemberRoleRequest& a, const ::tokuly::chat::v1::SetMemberRoleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetMemberRoleRequest& a, const ::tokuly::chat::v1::SetMemberRoleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetMemberRoleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetMemberRoleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::chat::v1::SetMemberRoleResponse& a, const ::tokuly::chat::v1::SetMemberRoleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetMemberRoleResponse& a, const ::tokuly::chat::v1::SetMemberRoleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetOwnApiKeyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (!value.api_key.empty()) obj["apiKey"] = toJsonValue(value.api_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetOwnApiKeyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("apiKey")) fromJsonValue(json["apiKey"], out.api_key);
}
inline bool operator==(const ::tokuly::chat::v1::SetOwnApiKeyRequest& a, const ::tokuly::chat::v1::SetOwnApiKeyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetOwnApiKeyRequest& a, const ::tokuly::chat::v1::SetOwnApiKeyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SetOwnApiKeyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SetOwnApiKeyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::chat::v1::SetOwnApiKeyResponse& a, const ::tokuly::chat::v1::SetOwnApiKeyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SetOwnApiKeyResponse& a, const ::tokuly::chat::v1::SetOwnApiKeyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SharedMedia& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (value.seq != 0) obj["seq"] = toJsonValue(value.seq);
  if (!value.sender_id.empty()) obj["senderId"] = toJsonValue(value.sender_id);
  if (value.attachment) obj["attachment"] = toJsonValue(*value.attachment);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SharedMedia& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("seq")) fromJsonValue(json["seq"], out.seq);
  if (json.contains("senderId")) fromJsonValue(json["senderId"], out.sender_id);
  if (json.contains("attachment")) fromJsonValue(json["attachment"], out.attachment);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::chat::v1::SharedMedia& a, const ::tokuly::chat::v1::SharedMedia& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SharedMedia& a, const ::tokuly::chat::v1::SharedMedia& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::StartCallRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.video != 0) obj["video"] = toJsonValue(value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::StartCallRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::chat::v1::StartCallRequest& a, const ::tokuly::chat::v1::StartCallRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::StartCallRequest& a, const ::tokuly::chat::v1::StartCallRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::StartCallResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.call) obj["call"] = toJsonValue(*value.call);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::StartCallResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("call")) fromJsonValue(json["call"], out.call);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::chat::v1::StartCallResponse& a, const ::tokuly::chat::v1::StartCallResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::StartCallResponse& a, const ::tokuly::chat::v1::StartCallResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SuggestRepliesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SuggestRepliesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
}
inline bool operator==(const ::tokuly::chat::v1::SuggestRepliesRequest& a, const ::tokuly::chat::v1::SuggestRepliesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SuggestRepliesRequest& a, const ::tokuly::chat::v1::SuggestRepliesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SuggestRepliesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.replies.empty()) obj["replies"] = toJsonValue(value.replies);
  if (value.skipped_messages != 0) obj["skippedMessages"] = toJsonValue(value.skipped_messages);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SuggestRepliesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replies")) fromJsonValue(json["replies"], out.replies);
  if (json.contains("skippedMessages")) fromJsonValue(json["skippedMessages"], out.skipped_messages);
}
inline bool operator==(const ::tokuly::chat::v1::SuggestRepliesResponse& a, const ::tokuly::chat::v1::SuggestRepliesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SuggestRepliesResponse& a, const ::tokuly::chat::v1::SuggestRepliesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::SystemEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.type) != 0) obj["type"] = toJsonValue(value.type);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (!value.targets.empty()) obj["targets"] = toJsonValue(value.targets);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (value.notice) obj["notice"] = toJsonValue(*value.notice);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::SystemEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("targets")) fromJsonValue(json["targets"], out.targets);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("notice")) fromJsonValue(json["notice"], out.notice);
}
inline bool operator==(const ::tokuly::chat::v1::SystemEvent& a, const ::tokuly::chat::v1::SystemEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::SystemEvent& a, const ::tokuly::chat::v1::SystemEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TranslateMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  if (!value.target_language.empty()) obj["targetLanguage"] = toJsonValue(value.target_language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TranslateMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
  if (json.contains("targetLanguage")) fromJsonValue(json["targetLanguage"], out.target_language);
}
inline bool operator==(const ::tokuly::chat::v1::TranslateMessageRequest& a, const ::tokuly::chat::v1::TranslateMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::TranslateMessageRequest& a, const ::tokuly::chat::v1::TranslateMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TranslateMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.source_language.empty()) obj["sourceLanguage"] = toJsonValue(value.source_language);
  if (!value.target_language.empty()) obj["targetLanguage"] = toJsonValue(value.target_language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TranslateMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("sourceLanguage")) fromJsonValue(json["sourceLanguage"], out.source_language);
  if (json.contains("targetLanguage")) fromJsonValue(json["targetLanguage"], out.target_language);
}
inline bool operator==(const ::tokuly::chat::v1::TranslateMessageResponse& a, const ::tokuly::chat::v1::TranslateMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::TranslateMessageResponse& a, const ::tokuly::chat::v1::TranslateMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::TypingChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.typing != 0) obj["typing"] = toJsonValue(value.typing);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::TypingChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("typing")) fromJsonValue(json["typing"], out.typing);
}
inline bool operator==(const ::tokuly::chat::v1::TypingChanged& a, const ::tokuly::chat::v1::TypingChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::TypingChanged& a, const ::tokuly::chat::v1::TypingChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnpinMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnpinMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::chat::v1::UnpinMessageRequest& a, const ::tokuly::chat::v1::UnpinMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UnpinMessageRequest& a, const ::tokuly::chat::v1::UnpinMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnpinMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnpinMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::chat::v1::UnpinMessageResponse& a, const ::tokuly::chat::v1::UnpinMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UnpinMessageResponse& a, const ::tokuly::chat::v1::UnpinMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UnreadCounts& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.badge != 0) obj["badge"] = toJsonValue(value.badge);
  if (value.unread_conversations != 0) obj["unreadConversations"] = toJsonValue(value.unread_conversations);
  if (value.pending_requests != 0) obj["pendingRequests"] = toJsonValue(value.pending_requests);
  if (value.archived_unread != 0) obj["archivedUnread"] = toJsonValue(value.archived_unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UnreadCounts& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
  if (json.contains("unreadConversations")) fromJsonValue(json["unreadConversations"], out.unread_conversations);
  if (json.contains("pendingRequests")) fromJsonValue(json["pendingRequests"], out.pending_requests);
  if (json.contains("archivedUnread")) fromJsonValue(json["archivedUnread"], out.archived_unread);
}
inline bool operator==(const ::tokuly::chat::v1::UnreadCounts& a, const ::tokuly::chat::v1::UnreadCounts& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UnreadCounts& a, const ::tokuly::chat::v1::UnreadCounts& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateAssistProviderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.provider) != 0) obj["provider"] = toJsonValue(value.provider);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (!value.model.empty()) obj["model"] = toJsonValue(value.model);
  if (!value.base_url.empty()) obj["baseUrl"] = toJsonValue(value.base_url);
  if (static_cast<int32_t>(value.api_key_change) != 0) obj["apiKeyChange"] = toJsonValue(value.api_key_change);
  if (!value.api_key.empty()) obj["apiKey"] = toJsonValue(value.api_key);
  if (value.allow_private_host != 0) obj["allowPrivateHost"] = toJsonValue(value.allow_private_host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateAssistProviderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("model")) fromJsonValue(json["model"], out.model);
  if (json.contains("baseUrl")) fromJsonValue(json["baseUrl"], out.base_url);
  if (json.contains("apiKeyChange")) fromJsonValue(json["apiKeyChange"], out.api_key_change);
  if (json.contains("apiKey")) fromJsonValue(json["apiKey"], out.api_key);
  if (json.contains("allowPrivateHost")) fromJsonValue(json["allowPrivateHost"], out.allow_private_host);
}
inline bool operator==(const ::tokuly::chat::v1::UpdateAssistProviderRequest& a, const ::tokuly::chat::v1::UpdateAssistProviderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdateAssistProviderRequest& a, const ::tokuly::chat::v1::UpdateAssistProviderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateAssistProviderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.instance) obj["instance"] = toJsonValue(*value.instance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateAssistProviderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("instance")) fromJsonValue(json["instance"], out.instance);
}
inline bool operator==(const ::tokuly::chat::v1::UpdateAssistProviderResponse& a, const ::tokuly::chat::v1::UpdateAssistProviderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdateAssistProviderResponse& a, const ::tokuly::chat::v1::UpdateAssistProviderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateGroupRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.icon_asset_id) obj["iconAssetId"] = toJsonValue(*value.icon_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateGroupRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
}
inline bool operator==(const ::tokuly::chat::v1::UpdateGroupRequest& a, const ::tokuly::chat::v1::UpdateGroupRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdateGroupRequest& a, const ::tokuly::chat::v1::UpdateGroupRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdateGroupResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdateGroupResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::UpdateGroupResponse& a, const ::tokuly::chat::v1::UpdateGroupResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdateGroupResponse& a, const ::tokuly::chat::v1::UpdateGroupResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdatePreferencesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.pinned) obj["pinned"] = toJsonValue(*value.pinned);
  if (value.muted) obj["muted"] = toJsonValue(*value.muted);
  if (value.muted_until.seconds != 0 || value.muted_until.nanos != 0) obj["mutedUntil"] = toJsonValue(value.muted_until);
  if (value.archived) obj["archived"] = toJsonValue(*value.archived);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdatePreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("mutedUntil")) fromJsonValue(json["mutedUntil"], out.muted_until);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
}
inline bool operator==(const ::tokuly::chat::v1::UpdatePreferencesRequest& a, const ::tokuly::chat::v1::UpdatePreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdatePreferencesRequest& a, const ::tokuly::chat::v1::UpdatePreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::UpdatePreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.conversation) obj["conversation"] = toJsonValue(*value.conversation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::UpdatePreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversation")) fromJsonValue(json["conversation"], out.conversation);
}
inline bool operator==(const ::tokuly::chat::v1::UpdatePreferencesResponse& a, const ::tokuly::chat::v1::UpdatePreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::UpdatePreferencesResponse& a, const ::tokuly::chat::v1::UpdatePreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::chat::v1::ViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (static_cast<int32_t>(value.request_state) != 0) obj["requestState"] = toJsonValue(value.request_state);
  if (value.unread_count != 0) obj["unreadCount"] = toJsonValue(value.unread_count);
  if (value.unread_mention_count != 0) obj["unreadMentionCount"] = toJsonValue(value.unread_mention_count);
  if (value.read_seq != 0) obj["readSeq"] = toJsonValue(value.read_seq);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.muted != 0) obj["muted"] = toJsonValue(value.muted);
  if (value.muted_until.seconds != 0 || value.muted_until.nanos != 0) obj["mutedUntil"] = toJsonValue(value.muted_until);
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  if (value.hidden != 0) obj["hidden"] = toJsonValue(value.hidden);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.history_from_seq != 0) obj["historyFromSeq"] = toJsonValue(value.history_from_seq);
  if (value.request_messages_left != 0) obj["requestMessagesLeft"] = toJsonValue(value.request_messages_left);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::chat::v1::ViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("requestState")) fromJsonValue(json["requestState"], out.request_state);
  if (json.contains("unreadCount")) fromJsonValue(json["unreadCount"], out.unread_count);
  if (json.contains("unreadMentionCount")) fromJsonValue(json["unreadMentionCount"], out.unread_mention_count);
  if (json.contains("readSeq")) fromJsonValue(json["readSeq"], out.read_seq);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("mutedUntil")) fromJsonValue(json["mutedUntil"], out.muted_until);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
  if (json.contains("hidden")) fromJsonValue(json["hidden"], out.hidden);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("historyFromSeq")) fromJsonValue(json["historyFromSeq"], out.history_from_seq);
  if (json.contains("requestMessagesLeft")) fromJsonValue(json["requestMessagesLeft"], out.request_messages_left);
}
inline bool operator==(const ::tokuly::chat::v1::ViewerState& a, const ::tokuly::chat::v1::ViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::chat::v1::ViewerState& a, const ::tokuly::chat::v1::ViewerState& b) { return !(a == b); }

}  // namespace v1
}  // namespace chat
}  // namespace tokuly

