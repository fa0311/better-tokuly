// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/community/v1/community.proto), generator cpp-generate/1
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

namespace tokuly {
namespace community {
namespace v1 {
struct Attendee;
struct AuthorRevealed;
struct Ban;
struct BanMemberRequest;
struct BanMemberResponse;
struct CalendarEvent;
struct CalendarEventChanged;
struct CalendarEventViewer;
struct CancelEventRequest;
struct CancelEventResponse;
struct CancelJoinRequestRequest;
struct CancelJoinRequestResponse;
struct Channel;
struct ChannelsChanged;
struct CheckHandleRequest;
struct CheckHandleResponse;
struct CheckInAttendeeRequest;
struct CheckInAttendeeResponse;
struct CheckInRequest;
struct CheckInResponse;
struct ClearTimeoutRequest;
struct ClearTimeoutResponse;
struct ClosePollRequest;
struct ClosePollResponse;
struct Community;
struct CommunityChanged;
struct CommunityEvent;
struct CommunitySettings;
struct CommunityViewer;
struct ContentRef;
struct ContentRevision;
struct CreateChannelRequest;
struct CreateChannelResponse;
struct CreateCommunityRequest;
struct CreateCommunityResponse;
struct CreateEventRequest;
struct CreateEventResponse;
struct CreateInviteRequest;
struct CreateInviteResponse;
struct CreateReplyRequest;
struct CreateReplyResponse;
struct CreateThreadRequest;
struct CreateThreadResponse;
struct DeleteChannelRequest;
struct DeleteChannelResponse;
struct DeleteCommunityRequest;
struct DeleteCommunityResponse;
struct DeleteEventRequest;
struct DeleteEventResponse;
struct DeleteReplyRequest;
struct DeleteReplyResponse;
struct DeleteThreadRequest;
struct DeleteThreadResponse;
struct EventPlace;
struct FriendsCommunity;
struct GetCheckInCodeRequest;
struct GetCheckInCodeResponse;
struct GetCommunityRequest;
struct GetCommunityResponse;
struct GetContentHistoryRequest;
struct GetContentHistoryResponse;
struct GetEventRequest;
struct GetEventResponse;
struct GetMemberRequest;
struct GetMemberResponse;
struct GetReplyRequest;
struct GetReplyResponse;
struct GetSafetySettingsRequest;
struct GetSafetySettingsResponse;
struct GetThreadRequest;
struct GetThreadResponse;
struct Invite;
struct JoinAnswer;
struct JoinCommunityRequest;
struct JoinCommunityResponse;
struct JoinRequest;
struct LeaveCommunityRequest;
struct LeaveCommunityResponse;
struct ListAnnouncementsRequest;
struct ListAnnouncementsResponse;
struct ListAttendeesRequest;
struct ListAttendeesResponse;
struct ListBansRequest;
struct ListBansResponse;
struct ListChannelsRequest;
struct ListChannelsResponse;
struct ListDirectoryRequest;
struct ListDirectoryResponse;
struct ListEventsRequest;
struct ListEventsResponse;
struct ListFollowedThreadsRequest;
struct ListFollowedThreadsResponse;
struct ListFriendsCommunitiesRequest;
struct ListFriendsCommunitiesResponse;
struct ListInvitesRequest;
struct ListInvitesResponse;
struct ListJoinRequestsRequest;
struct ListJoinRequestsResponse;
struct ListMembersRequest;
struct ListMembersResponse;
struct ListModerationLogRequest;
struct ListModerationLogResponse;
struct ListMyCommunitiesRequest;
struct ListMyCommunitiesResponse;
struct ListMyEventsRequest;
struct ListMyEventsResponse;
struct ListPopularTagsRequest;
struct ListPopularTagsResponse;
struct ListRepliesRequest;
struct ListRepliesResponse;
struct ListReviewQueueRequest;
struct ListReviewQueueResponse;
struct ListSchoolCommunitiesRequest;
struct ListSchoolCommunitiesResponse;
struct ListThreadsRequest;
struct ListThreadsResponse;
struct ListTrendingRequest;
struct ListTrendingResponse;
struct ListUserCommunitiesRequest;
struct ListUserCommunitiesResponse;
struct LockThreadRequest;
struct LockThreadResponse;
struct MarkReadRequest;
struct MarkReadResponse;
struct Member;
struct MembershipChanged;
struct Mention;
struct ModerationLogEntry;
struct PinThreadRequest;
struct PinThreadResponse;
struct Poll;
struct PollInput;
struct PollOption;
struct PostRef;
struct PreviewInviteRequest;
struct PreviewInviteResponse;
struct Pseudonym;
struct QuotedReply;
struct RemoveMemberRequest;
struct RemoveMemberResponse;
struct ReorderChannelsRequest;
struct ReorderChannelsResponse;
struct Reply;
struct ReplyCreated;
struct ReplyRemoved;
struct ReplyUpdated;
struct ReplyViewer;
struct RespondJoinRequestRequest;
struct RespondJoinRequestResponse;
struct RevealAuthorRequest;
struct RevealAuthorResponse;
struct ReviewItem;
struct ReviewPostRequest;
struct ReviewPostResponse;
struct RevokeInviteRequest;
struct RevokeInviteResponse;
struct RsvpRequest;
struct RsvpResponse;
struct Rule;
struct RuleList;
struct SafetySettings;
struct SetAnnouncementRequest;
struct SetAnnouncementResponse;
struct SetMemberRoleRequest;
struct SetMemberRoleResponse;
struct SetSlowModeRequest;
struct SetSlowModeResponse;
struct SetThreadFollowRequest;
struct SetThreadFollowResponse;
struct StaffQueueChanged;
struct StringList;
struct TagCount;
struct Thread;
struct ThreadCountsChanged;
struct ThreadCreated;
struct ThreadRemoved;
struct ThreadUpdated;
struct ThreadViewer;
struct TimeoutMemberRequest;
struct TimeoutMemberResponse;
struct TransferOwnershipRequest;
struct TransferOwnershipResponse;
struct UnbanMemberRequest;
struct UnbanMemberResponse;
struct UpdateChannelRequest;
struct UpdateChannelResponse;
struct UpdateCommunityRequest;
struct UpdateCommunityResponse;
struct UpdateEventRequest;
struct UpdateEventResponse;
struct UpdateMembershipRequest;
struct UpdateMembershipResponse;
struct UpdateReplyRequest;
struct UpdateReplyResponse;
struct UpdateSafetySettingsRequest;
struct UpdateSafetySettingsResponse;
struct UpdateThreadRequest;
struct UpdateThreadResponse;
struct VotePollRequest;
struct VotePollResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AttendanceStatus : int32_t {
  ATTENDANCE_STATUS_UNSPECIFIED = 0,
  ATTENDANCE_STATUS_GOING = 1,
  ATTENDANCE_STATUS_WAITLISTED = 2,
  ATTENDANCE_STATUS_INTERESTED = 3,
  ATTENDANCE_STATUS_NOT_GOING = 4,
};

enum class CommunityCategory : int32_t {
  COMMUNITY_CATEGORY_UNSPECIFIED = 0,
  COMMUNITY_CATEGORY_SCHOOL = 1,
  COMMUNITY_CATEGORY_CLUB = 2,
  COMMUNITY_CATEGORY_GAME = 3,
  COMMUNITY_CATEGORY_OSHI = 4,
  COMMUNITY_CATEGORY_LOCAL = 5,
  COMMUNITY_CATEGORY_STUDY = 6,
  COMMUNITY_CATEGORY_TECH = 7,
  COMMUNITY_CATEGORY_OTHER = 8,
};

enum class CommunityVisibility : int32_t {
  COMMUNITY_VISIBILITY_UNSPECIFIED = 0,
  COMMUNITY_VISIBILITY_PUBLIC = 1,
  COMMUNITY_VISIBILITY_RESTRICTED = 2,
  COMMUNITY_VISIBILITY_HIDDEN = 3,
};

enum class DirectorySort : int32_t {
  DIRECTORY_SORT_UNSPECIFIED = 0,
  DIRECTORY_SORT_MEMBERS = 1,
  DIRECTORY_SORT_NEW = 2,
  DIRECTORY_SORT_ACTIVE = 3,
};

enum class HiddenReason : int32_t {
  HIDDEN_REASON_UNSPECIFIED = 0,
  HIDDEN_REASON_REPORTS = 1,
  HIDDEN_REASON_MUTED_WORD = 2,
};

enum class MemberRole : int32_t {
  MEMBER_ROLE_UNSPECIFIED = 0,
  MEMBER_ROLE_MEMBER = 1,
  MEMBER_ROLE_MODERATOR = 2,
  MEMBER_ROLE_ADMIN = 3,
  MEMBER_ROLE_OWNER = 4,
};

enum class MembershipStatus : int32_t {
  MEMBERSHIP_STATUS_UNSPECIFIED = 0,
  MEMBERSHIP_STATUS_NONE = 1,
  MEMBERSHIP_STATUS_MEMBER = 2,
  MEMBERSHIP_STATUS_REQUESTED = 3,
  MEMBERSHIP_STATUS_BANNED = 4,
};

enum class ModerationAction : int32_t {
  MODERATION_ACTION_UNSPECIFIED = 0,
  MODERATION_ACTION_MEMBER_REMOVED = 1,
  MODERATION_ACTION_MEMBER_BANNED = 2,
  MODERATION_ACTION_MEMBER_UNBANNED = 3,
  MODERATION_ACTION_MEMBER_TIMED_OUT = 4,
  MODERATION_ACTION_TIMEOUT_CLEARED = 5,
  MODERATION_ACTION_ROLE_CHANGED = 6,
  MODERATION_ACTION_OWNERSHIP_TRANSFERRED = 7,
  MODERATION_ACTION_JOIN_REQUEST_APPROVED = 8,
  MODERATION_ACTION_JOIN_REQUEST_DECLINED = 9,
  MODERATION_ACTION_THREAD_DELETED = 10,
  MODERATION_ACTION_REPLY_DELETED = 11,
  MODERATION_ACTION_POST_HIDDEN = 12,
  MODERATION_ACTION_POST_RESTORED = 13,
  MODERATION_ACTION_POST_REMOVED = 14,
  MODERATION_ACTION_THREAD_PINNED = 15,
  MODERATION_ACTION_THREAD_UNPINNED = 16,
  MODERATION_ACTION_THREAD_LOCKED = 17,
  MODERATION_ACTION_THREAD_UNLOCKED = 18,
  MODERATION_ACTION_ANNOUNCEMENT_SET = 19,
  MODERATION_ACTION_ANNOUNCEMENT_CLEARED = 20,
  MODERATION_ACTION_AUTHOR_REVEALED = 21,
  MODERATION_ACTION_SAFETY_SETTINGS_CHANGED = 22,
  MODERATION_ACTION_SLOW_MODE_CHANGED = 23,
  MODERATION_ACTION_CHANNEL_CREATED = 24,
  MODERATION_ACTION_CHANNEL_UPDATED = 25,
  MODERATION_ACTION_CHANNEL_DELETED = 26,
  MODERATION_ACTION_COMMUNITY_UPDATED = 27,
  MODERATION_ACTION_CONTENT_TAKEN_DOWN = 28,
  MODERATION_ACTION_EVENT_REMOVED = 29,
  MODERATION_ACTION_INVITE_REVOKED = 30,
};

enum class NotificationLevel : int32_t {
  NOTIFICATION_LEVEL_UNSPECIFIED = 0,
  NOTIFICATION_LEVEL_ALL = 1,
  NOTIFICATION_LEVEL_MENTIONS = 2,
  NOTIFICATION_LEVEL_NONE = 3,
};

enum class Permission : int32_t {
  PERMISSION_UNSPECIFIED = 0,
  PERMISSION_POST = 1,
  PERMISSION_CREATE_INVITE = 2,
  PERMISSION_CREATE_EVENT = 3,
  PERMISSION_MODERATE_CONTENT = 4,
  PERMISSION_MANAGE_MEMBERS = 5,
  PERMISSION_ANNOUNCE = 6,
  PERMISSION_REVEAL_AUTHOR = 7,
  PERMISSION_VIEW_MODERATION_LOG = 8,
  PERMISSION_MANAGE_SAFETY = 9,
  PERMISSION_MANAGE_CHANNELS = 10,
  PERMISSION_MANAGE_COMMUNITY = 11,
  PERMISSION_MANAGE_ROLES = 12,
  PERMISSION_TRANSFER_OWNERSHIP = 13,
  PERMISSION_DELETE_COMMUNITY = 14,
};

enum class PostState : int32_t {
  POST_STATE_UNSPECIFIED = 0,
  POST_STATE_VISIBLE = 1,
  POST_STATE_HIDDEN = 2,
};

enum class PostingPolicy : int32_t {
  POSTING_POLICY_UNSPECIFIED = 0,
  POSTING_POLICY_EVERYONE = 1,
  POSTING_POLICY_MODERATORS = 2,
};

enum class ReviewDecision : int32_t {
  REVIEW_DECISION_UNSPECIFIED = 0,
  REVIEW_DECISION_RESTORE = 1,
  REVIEW_DECISION_REMOVE = 2,
};

enum class RsvpAnswer : int32_t {
  RSVP_ANSWER_UNSPECIFIED = 0,
  RSVP_ANSWER_GOING = 1,
  RSVP_ANSWER_INTERESTED = 2,
  RSVP_ANSWER_NOT_GOING = 3,
};

enum class ThreadSort : int32_t {
  THREAD_SORT_UNSPECIFIED = 0,
  THREAD_SORT_HOT = 1,
  THREAD_SORT_NEW = 2,
  THREAD_SORT_TOP = 3,
};

enum class TopWindow : int32_t {
  TOP_WINDOW_UNSPECIFIED = 0,
  TOP_WINDOW_DAY = 1,
  TOP_WINDOW_WEEK = 2,
  TOP_WINDOW_MONTH = 3,
  TOP_WINDOW_YEAR = 4,
  TOP_WINDOW_ALL = 5,
};

struct Attendee {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::community::v1::AttendanceStatus status{};
  ::tokuly::Timestamp responded_at{};
  ::tokuly::Timestamp checked_in_at{};
};

struct AuthorRevealed {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  std::string thread_id{};
  std::string reply_id{};
  std::string reason{};
};

struct Ban {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string reason{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> banned_by;
  ::tokuly::Timestamp expires_at{};
  ::tokuly::Timestamp created_at{};
};

struct BanMemberRequest {
  std::string community_id{};
  std::string user_id{};
  std::string reason{};
  ::tokuly::Timestamp expires_at{};
};

struct BanMemberResponse {
  std::unique_ptr<::tokuly::community::v1::Ban> ban;
};

struct CalendarEvent {
  std::string id{};
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> organizer;
  std::string title{};
  std::string description{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  std::unique_ptr<::tokuly::community::v1::EventPlace> place;
  bool online{};
  std::string online_url{};
  std::unique_ptr<::tokuly::common::v1::Image> cover;
  int32_t capacity{};
  int32_t going_count{};
  int32_t waitlist_count{};
  int32_t interested_count{};
  int32_t attended_count{};
  bool cancelled{};
  std::string cancel_reason{};
  int64_t like_count{};
  int32_t comment_count{};
  ::tokuly::Timestamp created_at{};
  std::string path{};
  std::unique_ptr<::tokuly::community::v1::CalendarEventViewer> viewer;
};

struct CalendarEventChanged {
  std::string community_id{};
  std::string event_id{};
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct CalendarEventViewer {
  ::tokuly::community::v1::AttendanceStatus status{};
  int32_t waitlist_position{};
  ::tokuly::Timestamp checked_in_at{};
  bool can_manage{};
};

struct CancelEventRequest {
  std::string event_id{};
  std::string reason{};
};

struct CancelEventResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct CancelJoinRequestRequest {
  std::string community_id{};
};

struct CancelJoinRequestResponse {
};

struct Channel {
  std::string id{};
  std::string community_id{};
  std::string name{};
  std::string description{};
  std::string emoji{};
  int32_t position{};
  ::tokuly::community::v1::PostingPolicy posting{};
  bool anonymous{};
  int32_t slow_mode_seconds{};
  int32_t thread_count{};
  ::tokuly::Timestamp last_activity_at{};
  bool has_unread{};
  bool can_post{};
};

struct ChannelsChanged {
  std::string community_id{};
};

struct CheckHandleRequest {
  std::string handle{};
};

struct CheckHandleResponse {
  bool available{};
  std::string reason{};
  std::string normalized{};
};

struct CheckInAttendeeRequest {
  std::string event_id{};
  std::string user_id{};
};

struct CheckInAttendeeResponse {
  std::unique_ptr<::tokuly::community::v1::Attendee> attendee;
};

struct CheckInRequest {
  std::string event_id{};
  std::string code{};
};

struct CheckInResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct ClearTimeoutRequest {
  std::string community_id{};
  std::string user_id{};
};

struct ClearTimeoutResponse {
  std::unique_ptr<::tokuly::community::v1::Member> member;
};

struct ClosePollRequest {
  std::string thread_id{};
};

struct ClosePollResponse {
  std::unique_ptr<::tokuly::community::v1::Poll> poll;
};

struct Community {
  std::string id{};
  std::string handle{};
  std::string name{};
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  std::unique_ptr<::tokuly::common::v1::Image> banner;
  std::vector<std::unique_ptr<::tokuly::community::v1::Rule>> rules;
  std::vector<std::string> tags;
  ::tokuly::community::v1::CommunityCategory category{};
  std::string language{};
  ::tokuly::community::v1::CommunityVisibility visibility{};
  std::string school_name{};
  int32_t member_count{};
  int32_t thread_count{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::vector<std::string> join_questions;
  std::unique_ptr<::tokuly::community::v1::CommunitySettings> settings;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_activity_at{};
  int32_t max_members{};
  std::unique_ptr<::tokuly::community::v1::CommunityViewer> viewer;
};

struct CommunityChanged {
  std::string community_id{};
  int32_t member_count{};
  bool deleted{};
};

struct CommunityEvent {
  struct Oneof_event_thread_created { std::unique_ptr<::tokuly::community::v1::ThreadCreated> value; };
  struct Oneof_event_thread_updated { std::unique_ptr<::tokuly::community::v1::ThreadUpdated> value; };
  struct Oneof_event_thread_removed { std::unique_ptr<::tokuly::community::v1::ThreadRemoved> value; };
  struct Oneof_event_reply_created { std::unique_ptr<::tokuly::community::v1::ReplyCreated> value; };
  struct Oneof_event_reply_updated { std::unique_ptr<::tokuly::community::v1::ReplyUpdated> value; };
  struct Oneof_event_reply_removed { std::unique_ptr<::tokuly::community::v1::ReplyRemoved> value; };
  struct Oneof_event_thread_counts_changed { std::unique_ptr<::tokuly::community::v1::ThreadCountsChanged> value; };
  struct Oneof_event_channels_changed { std::unique_ptr<::tokuly::community::v1::ChannelsChanged> value; };
  struct Oneof_event_calendar_event_changed { std::unique_ptr<::tokuly::community::v1::CalendarEventChanged> value; };
  struct Oneof_event_community_changed { std::unique_ptr<::tokuly::community::v1::CommunityChanged> value; };
  struct Oneof_event_membership_changed { std::unique_ptr<::tokuly::community::v1::MembershipChanged> value; };
  struct Oneof_event_staff_queue_changed { std::unique_ptr<::tokuly::community::v1::StaffQueueChanged> value; };
  struct Oneof_event_author_revealed { std::unique_ptr<::tokuly::community::v1::AuthorRevealed> value; };
  enum class EventCase { kNone = 0, kThreadCreated, kThreadUpdated, kThreadRemoved, kReplyCreated, kReplyUpdated, kReplyRemoved, kThreadCountsChanged, kChannelsChanged, kCalendarEventChanged, kCommunityChanged, kMembershipChanged, kStaffQueueChanged, kAuthorRevealed };
  std::variant<std::monostate, Oneof_event_thread_created, Oneof_event_thread_updated, Oneof_event_thread_removed, Oneof_event_reply_created, Oneof_event_reply_updated, Oneof_event_reply_removed, Oneof_event_thread_counts_changed, Oneof_event_channels_changed, Oneof_event_calendar_event_changed, Oneof_event_community_changed, Oneof_event_membership_changed, Oneof_event_staff_queue_changed, Oneof_event_author_revealed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_thread_created>(event)) return EventCase::kThreadCreated;
    if (std::holds_alternative<Oneof_event_thread_updated>(event)) return EventCase::kThreadUpdated;
    if (std::holds_alternative<Oneof_event_thread_removed>(event)) return EventCase::kThreadRemoved;
    if (std::holds_alternative<Oneof_event_reply_created>(event)) return EventCase::kReplyCreated;
    if (std::holds_alternative<Oneof_event_reply_updated>(event)) return EventCase::kReplyUpdated;
    if (std::holds_alternative<Oneof_event_reply_removed>(event)) return EventCase::kReplyRemoved;
    if (std::holds_alternative<Oneof_event_thread_counts_changed>(event)) return EventCase::kThreadCountsChanged;
    if (std::holds_alternative<Oneof_event_channels_changed>(event)) return EventCase::kChannelsChanged;
    if (std::holds_alternative<Oneof_event_calendar_event_changed>(event)) return EventCase::kCalendarEventChanged;
    if (std::holds_alternative<Oneof_event_community_changed>(event)) return EventCase::kCommunityChanged;
    if (std::holds_alternative<Oneof_event_membership_changed>(event)) return EventCase::kMembershipChanged;
    if (std::holds_alternative<Oneof_event_staff_queue_changed>(event)) return EventCase::kStaffQueueChanged;
    if (std::holds_alternative<Oneof_event_author_revealed>(event)) return EventCase::kAuthorRevealed;
    return EventCase::kNone;
  }
};

struct CommunitySettings {
  bool members_can_invite{};
  bool members_can_create_events{};
};

struct CommunityViewer {
  ::tokuly::community::v1::MembershipStatus status{};
  ::tokuly::community::v1::MemberRole role{};
  std::vector<::tokuly::community::v1::Permission> permissions;
  ::tokuly::community::v1::NotificationLevel notification_level{};
  bool show_on_profile{};
  ::tokuly::Timestamp joined_at{};
  ::tokuly::Timestamp timeout_until{};
  bool has_unread{};
  int32_t pending_request_count{};
  int32_t review_queue_count{};
  std::string ban_reason{};
  ::tokuly::Timestamp ban_expires_at{};
};

struct ContentRef {
  struct Oneof_content_thread_id { std::string value; };
  struct Oneof_content_reply_id { std::string value; };
  struct Oneof_content_event_id { std::string value; };
  enum class ContentCase { kNone = 0, kThreadId, kReplyId, kEventId };
  std::variant<std::monostate, Oneof_content_thread_id, Oneof_content_reply_id, Oneof_content_event_id> content;
  ContentCase content_case() const {
    if (std::holds_alternative<Oneof_content_thread_id>(content)) return ContentCase::kThreadId;
    if (std::holds_alternative<Oneof_content_reply_id>(content)) return ContentCase::kReplyId;
    if (std::holds_alternative<Oneof_content_event_id>(content)) return ContentCase::kEventId;
    return ContentCase::kNone;
  }
};

struct ContentRevision {
  std::string title{};
  std::string body{};
  ::tokuly::Timestamp replaced_at{};
};

struct CreateChannelRequest {
  std::string community_id{};
  std::string name{};
  std::string description{};
  std::string emoji{};
  ::tokuly::community::v1::PostingPolicy posting{};
  bool anonymous{};
};

struct CreateChannelResponse {
  std::unique_ptr<::tokuly::community::v1::Channel> channel;
};

struct CreateCommunityRequest {
  std::string name{};
  std::string handle{};
  std::string description{};
  ::tokuly::community::v1::CommunityCategory category{};
  ::tokuly::community::v1::CommunityVisibility visibility{};
  std::string language{};
  std::vector<std::string> tags;
  std::vector<std::unique_ptr<::tokuly::community::v1::Rule>> rules;
  std::vector<std::string> join_questions;
  std::string icon_asset_id{};
  std::string banner_asset_id{};
  std::string school_name{};
  std::unique_ptr<::tokuly::community::v1::CommunitySettings> settings;
};

struct CreateCommunityResponse {
  std::unique_ptr<::tokuly::community::v1::Community> community;
};

struct CreateEventRequest {
  std::string community_id{};
  std::string title{};
  std::string description{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  std::unique_ptr<::tokuly::community::v1::EventPlace> place;
  bool online{};
  std::string online_url{};
  std::string cover_asset_id{};
  int32_t capacity{};
};

struct CreateEventResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct CreateInviteRequest {
  std::string community_id{};
  int32_t expires_in_seconds{};
  int32_t max_uses{};
  std::string note{};
};

struct CreateInviteResponse {
  std::unique_ptr<::tokuly::community::v1::Invite> invite;
};

struct CreateReplyRequest {
  std::string thread_id{};
  std::string body{};
  std::vector<std::string> asset_ids;
  std::string stamp_id{};
  std::string reply_to_id{};
};

struct CreateReplyResponse {
  std::unique_ptr<::tokuly::community::v1::Reply> reply;
};

struct CreateThreadRequest {
  std::string channel_id{};
  std::string title{};
  std::string body{};
  std::vector<std::string> asset_ids;
  std::string stamp_id{};
  std::unique_ptr<::tokuly::community::v1::PollInput> poll;
  std::vector<std::string> tags;
};

struct CreateThreadResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct DeleteChannelRequest {
  std::string channel_id{};
};

struct DeleteChannelResponse {
};

struct DeleteCommunityRequest {
  std::string community_id{};
};

struct DeleteCommunityResponse {
};

struct DeleteEventRequest {
  std::string event_id{};
};

struct DeleteEventResponse {
};

struct DeleteReplyRequest {
  std::string reply_id{};
  std::string reason{};
};

struct DeleteReplyResponse {
};

struct DeleteThreadRequest {
  std::string thread_id{};
  std::string reason{};
};

struct DeleteThreadResponse {
};

struct EventPlace {
  std::string name{};
  std::string address{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
};

struct FriendsCommunity {
  std::unique_ptr<::tokuly::community::v1::Community> community;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friends;
  int32_t friend_count{};
};

struct GetCheckInCodeRequest {
  std::string event_id{};
};

struct GetCheckInCodeResponse {
  std::string code{};
  ::tokuly::Timestamp expires_at{};
};

struct GetCommunityRequest {
  std::string community_id{};
};

struct GetCommunityResponse {
  std::unique_ptr<::tokuly::community::v1::Community> community;
};

struct GetContentHistoryRequest {
  std::unique_ptr<::tokuly::community::v1::ContentRef> content;
};

struct GetContentHistoryResponse {
  ::tokuly::Timestamp removed_at{};
  std::vector<std::unique_ptr<::tokuly::community::v1::ContentRevision>> revisions;
  struct Oneof_current_thread { std::unique_ptr<::tokuly::community::v1::Thread> value; };
  struct Oneof_current_reply { std::unique_ptr<::tokuly::community::v1::Reply> value; };
  struct Oneof_current_event { std::unique_ptr<::tokuly::community::v1::CalendarEvent> value; };
  enum class CurrentCase { kNone = 0, kThread, kReply, kEvent };
  std::variant<std::monostate, Oneof_current_thread, Oneof_current_reply, Oneof_current_event> current;
  CurrentCase current_case() const {
    if (std::holds_alternative<Oneof_current_thread>(current)) return CurrentCase::kThread;
    if (std::holds_alternative<Oneof_current_reply>(current)) return CurrentCase::kReply;
    if (std::holds_alternative<Oneof_current_event>(current)) return CurrentCase::kEvent;
    return CurrentCase::kNone;
  }
};

struct GetEventRequest {
  std::string event_id{};
};

struct GetEventResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct GetMemberRequest {
  std::string community_id{};
  std::string user_id{};
};

struct GetMemberResponse {
  std::unique_ptr<::tokuly::community::v1::Member> member;
};

struct GetReplyRequest {
  std::string reply_id{};
};

struct GetReplyResponse {
  std::unique_ptr<::tokuly::community::v1::Reply> reply;
};

struct GetSafetySettingsRequest {
  std::string community_id{};
};

struct GetSafetySettingsResponse {
  std::unique_ptr<::tokuly::community::v1::SafetySettings> settings;
};

struct GetThreadRequest {
  std::string thread_id{};
};

struct GetThreadResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct Invite {
  std::string id{};
  std::string community_id{};
  std::string code{};
  std::string url{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> creator;
  ::tokuly::Timestamp expires_at{};
  int32_t max_uses{};
  int32_t use_count{};
  std::string note{};
  ::tokuly::Timestamp created_at{};
};

struct JoinAnswer {
  std::string question{};
  std::string answer{};
};

struct JoinCommunityRequest {
  std::string community_id{};
  std::string invite_code{};
  std::vector<std::string> answers;
};

struct JoinCommunityResponse {
  ::tokuly::community::v1::MembershipStatus status{};
  std::unique_ptr<::tokuly::community::v1::Community> community;
};

struct JoinRequest {
  std::string id{};
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::unique_ptr<::tokuly::community::v1::JoinAnswer>> answers;
  ::tokuly::Timestamp created_at{};
};

struct LeaveCommunityRequest {
  std::string community_id{};
};

struct LeaveCommunityResponse {
};

struct ListAnnouncementsRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAnnouncementsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Thread>> threads;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAttendeesRequest {
  std::string event_id{};
  ::tokuly::community::v1::AttendanceStatus status{};
  bool checked_in_only{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAttendeesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Attendee>> attendees;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListBansRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBansResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Ban>> bans;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListChannelsRequest {
  std::string community_id{};
};

struct ListChannelsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Channel>> channels;
};

struct ListDirectoryRequest {
  ::tokuly::community::v1::CommunityCategory category{};
  std::string tag{};
  std::string language{};
  std::string query{};
  ::tokuly::community::v1::DirectorySort sort{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListDirectoryResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> communities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListEventsRequest {
  std::string community_id{};
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  bool past{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListEventsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::CalendarEvent>> events;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFollowedThreadsRequest {
  std::string community_id{};
  bool unread_only{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFollowedThreadsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Thread>> threads;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFriendsCommunitiesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendsCommunitiesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::FriendsCommunity>> communities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListInvitesRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListInvitesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Invite>> invites;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListJoinRequestsRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListJoinRequestsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::JoinRequest>> requests;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMembersRequest {
  std::string community_id{};
  std::string query{};
  ::tokuly::community::v1::MemberRole role{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMembersResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Member>> members;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListModerationLogRequest {
  std::string community_id{};
  ::tokuly::community::v1::ModerationAction action{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListModerationLogResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::ModerationLogEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyCommunitiesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyCommunitiesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> communities;
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> requested;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t max_owned{};
  int32_t owned_count{};
};

struct ListMyEventsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyEventsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::CalendarEvent>> events;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPopularTagsRequest {
  ::tokuly::community::v1::CommunityCategory category{};
  int32_t limit{};
};

struct ListPopularTagsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::TagCount>> tags;
};

struct ListRepliesRequest {
  std::string thread_id{};
  bool newest_first{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRepliesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Reply>> replies;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReviewQueueRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReviewQueueResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::ReviewItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSchoolCommunitiesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSchoolCommunitiesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> communities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::string school_name{};
};

struct ListThreadsRequest {
  std::string community_id{};
  std::string channel_id{};
  ::tokuly::community::v1::ThreadSort sort{};
  ::tokuly::community::v1::TopWindow window{};
  std::string tag{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListThreadsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Thread>> pinned;
  std::vector<std::unique_ptr<::tokuly::community::v1::Thread>> threads;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListTrendingRequest {
  ::tokuly::community::v1::CommunityCategory category{};
  int32_t limit{};
};

struct ListTrendingResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> communities;
};

struct ListUserCommunitiesRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUserCommunitiesResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Community>> communities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct LockThreadRequest {
  std::string thread_id{};
  bool locked{};
};

struct LockThreadResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct MarkReadRequest {
  struct Oneof_target_thread_id { std::string value; };
  struct Oneof_target_channel_id { std::string value; };
  struct Oneof_target_community_id { std::string value; };
  enum class TargetCase { kNone = 0, kThreadId, kChannelId, kCommunityId };
  std::variant<std::monostate, Oneof_target_thread_id, Oneof_target_channel_id, Oneof_target_community_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_thread_id>(target)) return TargetCase::kThreadId;
    if (std::holds_alternative<Oneof_target_channel_id>(target)) return TargetCase::kChannelId;
    if (std::holds_alternative<Oneof_target_community_id>(target)) return TargetCase::kCommunityId;
    return TargetCase::kNone;
  }
};

struct MarkReadResponse {
};

struct Member {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::community::v1::MemberRole role{};
  ::tokuly::Timestamp joined_at{};
  ::tokuly::Timestamp timeout_until{};
  std::string timeout_reason{};
};

struct MembershipChanged {
  std::string community_id{};
  ::tokuly::community::v1::MembershipStatus status{};
  ::tokuly::community::v1::MemberRole role{};
  ::tokuly::Timestamp timeout_until{};
};

struct Mention {
  std::string handle{};
  std::string user_id{};
};

struct ModerationLogEntry {
struct DetailsEntry {
  std::string key{};
  std::string value{};
};

  std::string id{};
  ::tokuly::community::v1::ModerationAction action{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  bool site_moderation{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> target_user;
  std::unique_ptr<::tokuly::community::v1::Pseudonym> target_pseudonym;
  std::string thread_id{};
  std::string reply_id{};
  std::string channel_id{};
  std::string event_id{};
  std::string reason{};
  std::map<std::string, std::string> details;
  ::tokuly::Timestamp created_at{};
};

struct PinThreadRequest {
  std::string thread_id{};
  bool pinned{};
};

struct PinThreadResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct Poll {
  std::vector<std::unique_ptr<::tokuly::community::v1::PollOption>> options;
  bool multiple_choice{};
  ::tokuly::Timestamp closes_at{};
  bool closed{};
  int32_t voter_count{};
  bool results_visible{};
  std::vector<std::string> my_option_ids;
};

struct PollInput {
  std::vector<std::string> options;
  bool multiple_choice{};
  ::tokuly::Timestamp closes_at{};
};

struct PollOption {
  std::string id{};
  std::string text{};
  int32_t vote_count{};
};

struct PostRef {
  struct Oneof_post_thread_id { std::string value; };
  struct Oneof_post_reply_id { std::string value; };
  enum class PostCase { kNone = 0, kThreadId, kReplyId };
  std::variant<std::monostate, Oneof_post_thread_id, Oneof_post_reply_id> post;
  PostCase post_case() const {
    if (std::holds_alternative<Oneof_post_thread_id>(post)) return PostCase::kThreadId;
    if (std::holds_alternative<Oneof_post_reply_id>(post)) return PostCase::kReplyId;
    return PostCase::kNone;
  }
};

struct PreviewInviteRequest {
  std::string invite_code{};
};

struct PreviewInviteResponse {
  std::unique_ptr<::tokuly::community::v1::Community> community;
  std::unique_ptr<::tokuly::common::v1::UserSummary> inviter;
};

struct Pseudonym {
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string emoji{};
  std::string color{};
  std::string tag{};
};

struct QuotedReply {
  std::string reply_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::unique_ptr<::tokuly::community::v1::Pseudonym> pseudonym;
  std::string excerpt{};
  bool unavailable{};
};

struct RemoveMemberRequest {
  std::string community_id{};
  std::string user_id{};
  std::string reason{};
};

struct RemoveMemberResponse {
};

struct ReorderChannelsRequest {
  std::string community_id{};
  std::vector<std::string> channel_ids;
};

struct ReorderChannelsResponse {
  std::vector<std::unique_ptr<::tokuly::community::v1::Channel>> channels;
};

struct Reply {
  std::string id{};
  std::string thread_id{};
  std::string community_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::unique_ptr<::tokuly::community::v1::Pseudonym> pseudonym;
  std::string body{};
  std::vector<std::unique_ptr<::tokuly::community::v1::Mention>> mentions;
  std::vector<std::unique_ptr<::tokuly::common::v1::Image>> images;
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::unique_ptr<::tokuly::community::v1::QuotedReply> reply_to;
  ::tokuly::community::v1::PostState state{};
  ::tokuly::community::v1::HiddenReason hidden_reason{};
  int64_t like_count{};
  int32_t comment_count{};
  int32_t number{};
  bool by_thread_author{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp edited_at{};
  std::unique_ptr<::tokuly::community::v1::ReplyViewer> viewer;
};

struct ReplyCreated {
  std::string community_id{};
  std::string thread_id{};
  std::string reply_id{};
  std::unique_ptr<::tokuly::community::v1::Reply> reply;
  int32_t reply_count{};
};

struct ReplyRemoved {
  std::string community_id{};
  std::string thread_id{};
  std::string reply_id{};
  int32_t reply_count{};
};

struct ReplyUpdated {
  std::string community_id{};
  std::string thread_id{};
  std::string reply_id{};
  std::unique_ptr<::tokuly::community::v1::Reply> reply;
};

struct ReplyViewer {
  bool mine{};
  bool can_edit{};
  bool can_delete{};
};

struct RespondJoinRequestRequest {
  std::string request_id{};
  bool approve{};
};

struct RespondJoinRequestResponse {
  std::unique_ptr<::tokuly::community::v1::Member> member;
};

struct RevealAuthorRequest {
  std::unique_ptr<::tokuly::community::v1::PostRef> post;
  std::string reason{};
};

struct RevealAuthorResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  ::tokuly::community::v1::MemberRole role{};
};

struct ReviewItem {
  ::tokuly::community::v1::HiddenReason reason{};
  int32_t report_count{};
  ::tokuly::Timestamp hidden_at{};
  std::string thread_title{};
  struct Oneof_post_thread { std::unique_ptr<::tokuly::community::v1::Thread> value; };
  struct Oneof_post_reply { std::unique_ptr<::tokuly::community::v1::Reply> value; };
  enum class PostCase { kNone = 0, kThread, kReply };
  std::variant<std::monostate, Oneof_post_thread, Oneof_post_reply> post;
  PostCase post_case() const {
    if (std::holds_alternative<Oneof_post_thread>(post)) return PostCase::kThread;
    if (std::holds_alternative<Oneof_post_reply>(post)) return PostCase::kReply;
    return PostCase::kNone;
  }
};

struct ReviewPostRequest {
  std::unique_ptr<::tokuly::community::v1::PostRef> post;
  ::tokuly::community::v1::ReviewDecision decision{};
  std::string reason{};
};

struct ReviewPostResponse {
};

struct RevokeInviteRequest {
  std::string invite_id{};
};

struct RevokeInviteResponse {
};

struct RsvpRequest {
  std::string event_id{};
  ::tokuly::community::v1::RsvpAnswer answer{};
};

struct RsvpResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct Rule {
  std::string title{};
  std::string body{};
};

struct RuleList {
  std::vector<std::unique_ptr<::tokuly::community::v1::Rule>> rules;
};

struct SafetySettings {
  std::vector<std::string> muted_words;
  int32_t auto_hide_reports{};
  int32_t effective_auto_hide_reports{};
};

struct SetAnnouncementRequest {
  std::string thread_id{};
  bool announcement{};
};

struct SetAnnouncementResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct SetMemberRoleRequest {
  std::string community_id{};
  std::string user_id{};
  ::tokuly::community::v1::MemberRole role{};
};

struct SetMemberRoleResponse {
  std::unique_ptr<::tokuly::community::v1::Member> member;
};

struct SetSlowModeRequest {
  std::string channel_id{};
  int32_t seconds{};
};

struct SetSlowModeResponse {
  std::unique_ptr<::tokuly::community::v1::Channel> channel;
};

struct SetThreadFollowRequest {
  std::string thread_id{};
  bool following{};
};

struct SetThreadFollowResponse {
  bool following{};
};

struct StaffQueueChanged {
  std::string community_id{};
  int32_t pending_request_count{};
  int32_t review_queue_count{};
};

struct StringList {
  std::vector<std::string> values;
};

struct TagCount {
  std::string tag{};
  int32_t community_count{};
};

struct Thread {
  std::string id{};
  std::string short_id{};
  std::string community_id{};
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::unique_ptr<::tokuly::community::v1::Pseudonym> pseudonym;
  std::string title{};
  std::string body{};
  std::vector<std::unique_ptr<::tokuly::community::v1::Mention>> mentions;
  std::vector<std::unique_ptr<::tokuly::common::v1::Image>> images;
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::unique_ptr<::tokuly::community::v1::Poll> poll;
  std::vector<std::string> tags;
  bool pinned{};
  bool locked{};
  bool announcement{};
  ::tokuly::community::v1::PostState state{};
  ::tokuly::community::v1::HiddenReason hidden_reason{};
  int32_t reply_count{};
  int64_t like_count{};
  int32_t comment_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp edited_at{};
  ::tokuly::Timestamp last_activity_at{};
  std::string path{};
  std::unique_ptr<::tokuly::community::v1::ThreadViewer> viewer;
};

struct ThreadCountsChanged {
  std::string community_id{};
  std::string thread_id{};
  int32_t reply_count{};
  int64_t like_count{};
  int32_t comment_count{};
};

struct ThreadCreated {
  std::string community_id{};
  std::string channel_id{};
  std::string thread_id{};
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct ThreadRemoved {
  std::string community_id{};
  std::string channel_id{};
  std::string thread_id{};
};

struct ThreadUpdated {
  std::string community_id{};
  std::string thread_id{};
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct ThreadViewer {
  bool mine{};
  bool following{};
  bool unread{};
  int32_t unread_reply_count{};
  bool can_edit{};
  bool can_delete{};
  bool can_moderate{};
  bool can_reply{};
};

struct TimeoutMemberRequest {
  std::string community_id{};
  std::string user_id{};
  int32_t duration_seconds{};
  std::string reason{};
};

struct TimeoutMemberResponse {
  std::unique_ptr<::tokuly::community::v1::Member> member;
};

struct TransferOwnershipRequest {
  std::string community_id{};
  std::string user_id{};
};

struct TransferOwnershipResponse {
  std::unique_ptr<::tokuly::community::v1::Community> community;
};

struct UnbanMemberRequest {
  std::string community_id{};
  std::string user_id{};
};

struct UnbanMemberResponse {
};

struct UpdateChannelRequest {
  std::string channel_id{};
  std::optional<std::string> name;
  std::optional<std::string> description;
  std::optional<std::string> emoji;
  std::optional<::tokuly::community::v1::PostingPolicy> posting;
  std::optional<bool> anonymous;
};

struct UpdateChannelResponse {
  std::unique_ptr<::tokuly::community::v1::Channel> channel;
};

struct UpdateCommunityRequest {
  std::string community_id{};
  std::optional<std::string> name;
  std::optional<std::string> handle;
  std::optional<std::string> description;
  std::optional<::tokuly::community::v1::CommunityCategory> category;
  std::optional<::tokuly::community::v1::CommunityVisibility> visibility;
  std::optional<std::string> language;
  std::unique_ptr<::tokuly::community::v1::StringList> tags;
  std::unique_ptr<::tokuly::community::v1::RuleList> rules;
  std::unique_ptr<::tokuly::community::v1::StringList> join_questions;
  std::optional<std::string> icon_asset_id;
  std::optional<std::string> banner_asset_id;
  std::optional<std::string> school_name;
  std::unique_ptr<::tokuly::community::v1::CommunitySettings> settings;
};

struct UpdateCommunityResponse {
  std::unique_ptr<::tokuly::community::v1::Community> community;
};

struct UpdateEventRequest {
  std::string event_id{};
  std::optional<std::string> title;
  std::optional<std::string> description;
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  std::unique_ptr<::tokuly::community::v1::EventPlace> place;
  std::optional<bool> online;
  std::optional<std::string> online_url;
  std::optional<std::string> cover_asset_id;
  std::optional<int32_t> capacity;
};

struct UpdateEventResponse {
  std::unique_ptr<::tokuly::community::v1::CalendarEvent> event;
};

struct UpdateMembershipRequest {
  std::string community_id{};
  std::optional<::tokuly::community::v1::NotificationLevel> notification_level;
  std::optional<bool> show_on_profile;
};

struct UpdateMembershipResponse {
  std::unique_ptr<::tokuly::community::v1::CommunityViewer> viewer;
};

struct UpdateReplyRequest {
  std::string reply_id{};
  std::string body{};
};

struct UpdateReplyResponse {
  std::unique_ptr<::tokuly::community::v1::Reply> reply;
};

struct UpdateSafetySettingsRequest {
  std::string community_id{};
  std::unique_ptr<::tokuly::community::v1::StringList> muted_words;
  std::optional<int32_t> auto_hide_reports;
};

struct UpdateSafetySettingsResponse {
  std::unique_ptr<::tokuly::community::v1::SafetySettings> settings;
};

struct UpdateThreadRequest {
  std::string thread_id{};
  std::optional<std::string> title;
  std::optional<std::string> body;
  std::unique_ptr<::tokuly::community::v1::StringList> tags;
};

struct UpdateThreadResponse {
  std::unique_ptr<::tokuly::community::v1::Thread> thread;
};

struct VotePollRequest {
  std::string thread_id{};
  std::vector<std::string> option_ids;
};

struct VotePollResponse {
  std::unique_ptr<::tokuly::community::v1::Poll> poll;
};

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::AttendanceStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::AttendanceStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::CommunityCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::CommunityVisibility value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityVisibility& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::DirectorySort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DirectorySort& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::HiddenReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::HiddenReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::MemberRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MemberRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::MembershipStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MembershipStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ModerationAction value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationAction& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::NotificationLevel value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::NotificationLevel& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::Permission value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Permission& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::PostState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostState& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::PostingPolicy value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostingPolicy& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ReviewDecision value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewDecision& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::RsvpAnswer value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpAnswer& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ThreadSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::community::v1::TopWindow value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TopWindow& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Attendee& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Attendee& out);
inline bool operator==(const ::tokuly::community::v1::Attendee& a, const ::tokuly::community::v1::Attendee& b);
inline bool operator!=(const ::tokuly::community::v1::Attendee& a, const ::tokuly::community::v1::Attendee& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::AuthorRevealed& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::AuthorRevealed& out);
inline bool operator==(const ::tokuly::community::v1::AuthorRevealed& a, const ::tokuly::community::v1::AuthorRevealed& b);
inline bool operator!=(const ::tokuly::community::v1::AuthorRevealed& a, const ::tokuly::community::v1::AuthorRevealed& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Ban& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Ban& out);
inline bool operator==(const ::tokuly::community::v1::Ban& a, const ::tokuly::community::v1::Ban& b);
inline bool operator!=(const ::tokuly::community::v1::Ban& a, const ::tokuly::community::v1::Ban& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::BanMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::BanMemberRequest& out);
inline bool operator==(const ::tokuly::community::v1::BanMemberRequest& a, const ::tokuly::community::v1::BanMemberRequest& b);
inline bool operator!=(const ::tokuly::community::v1::BanMemberRequest& a, const ::tokuly::community::v1::BanMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::BanMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::BanMemberResponse& out);
inline bool operator==(const ::tokuly::community::v1::BanMemberResponse& a, const ::tokuly::community::v1::BanMemberResponse& b);
inline bool operator!=(const ::tokuly::community::v1::BanMemberResponse& a, const ::tokuly::community::v1::BanMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEvent& out);
inline bool operator==(const ::tokuly::community::v1::CalendarEvent& a, const ::tokuly::community::v1::CalendarEvent& b);
inline bool operator!=(const ::tokuly::community::v1::CalendarEvent& a, const ::tokuly::community::v1::CalendarEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEventChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEventChanged& out);
inline bool operator==(const ::tokuly::community::v1::CalendarEventChanged& a, const ::tokuly::community::v1::CalendarEventChanged& b);
inline bool operator!=(const ::tokuly::community::v1::CalendarEventChanged& a, const ::tokuly::community::v1::CalendarEventChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEventViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEventViewer& out);
inline bool operator==(const ::tokuly::community::v1::CalendarEventViewer& a, const ::tokuly::community::v1::CalendarEventViewer& b);
inline bool operator!=(const ::tokuly::community::v1::CalendarEventViewer& a, const ::tokuly::community::v1::CalendarEventViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelEventRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelEventRequest& out);
inline bool operator==(const ::tokuly::community::v1::CancelEventRequest& a, const ::tokuly::community::v1::CancelEventRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CancelEventRequest& a, const ::tokuly::community::v1::CancelEventRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelEventResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelEventResponse& out);
inline bool operator==(const ::tokuly::community::v1::CancelEventResponse& a, const ::tokuly::community::v1::CancelEventResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CancelEventResponse& a, const ::tokuly::community::v1::CancelEventResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelJoinRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelJoinRequestRequest& out);
inline bool operator==(const ::tokuly::community::v1::CancelJoinRequestRequest& a, const ::tokuly::community::v1::CancelJoinRequestRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CancelJoinRequestRequest& a, const ::tokuly::community::v1::CancelJoinRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelJoinRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelJoinRequestResponse& out);
inline bool operator==(const ::tokuly::community::v1::CancelJoinRequestResponse& a, const ::tokuly::community::v1::CancelJoinRequestResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CancelJoinRequestResponse& a, const ::tokuly::community::v1::CancelJoinRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Channel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Channel& out);
inline bool operator==(const ::tokuly::community::v1::Channel& a, const ::tokuly::community::v1::Channel& b);
inline bool operator!=(const ::tokuly::community::v1::Channel& a, const ::tokuly::community::v1::Channel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ChannelsChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ChannelsChanged& out);
inline bool operator==(const ::tokuly::community::v1::ChannelsChanged& a, const ::tokuly::community::v1::ChannelsChanged& b);
inline bool operator!=(const ::tokuly::community::v1::ChannelsChanged& a, const ::tokuly::community::v1::ChannelsChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckHandleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckHandleRequest& out);
inline bool operator==(const ::tokuly::community::v1::CheckHandleRequest& a, const ::tokuly::community::v1::CheckHandleRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CheckHandleRequest& a, const ::tokuly::community::v1::CheckHandleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckHandleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckHandleResponse& out);
inline bool operator==(const ::tokuly::community::v1::CheckHandleResponse& a, const ::tokuly::community::v1::CheckHandleResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CheckHandleResponse& a, const ::tokuly::community::v1::CheckHandleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInAttendeeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInAttendeeRequest& out);
inline bool operator==(const ::tokuly::community::v1::CheckInAttendeeRequest& a, const ::tokuly::community::v1::CheckInAttendeeRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CheckInAttendeeRequest& a, const ::tokuly::community::v1::CheckInAttendeeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInAttendeeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInAttendeeResponse& out);
inline bool operator==(const ::tokuly::community::v1::CheckInAttendeeResponse& a, const ::tokuly::community::v1::CheckInAttendeeResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CheckInAttendeeResponse& a, const ::tokuly::community::v1::CheckInAttendeeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInRequest& out);
inline bool operator==(const ::tokuly::community::v1::CheckInRequest& a, const ::tokuly::community::v1::CheckInRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CheckInRequest& a, const ::tokuly::community::v1::CheckInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInResponse& out);
inline bool operator==(const ::tokuly::community::v1::CheckInResponse& a, const ::tokuly::community::v1::CheckInResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CheckInResponse& a, const ::tokuly::community::v1::CheckInResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClearTimeoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClearTimeoutRequest& out);
inline bool operator==(const ::tokuly::community::v1::ClearTimeoutRequest& a, const ::tokuly::community::v1::ClearTimeoutRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ClearTimeoutRequest& a, const ::tokuly::community::v1::ClearTimeoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClearTimeoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClearTimeoutResponse& out);
inline bool operator==(const ::tokuly::community::v1::ClearTimeoutResponse& a, const ::tokuly::community::v1::ClearTimeoutResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ClearTimeoutResponse& a, const ::tokuly::community::v1::ClearTimeoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClosePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClosePollRequest& out);
inline bool operator==(const ::tokuly::community::v1::ClosePollRequest& a, const ::tokuly::community::v1::ClosePollRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ClosePollRequest& a, const ::tokuly::community::v1::ClosePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClosePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClosePollResponse& out);
inline bool operator==(const ::tokuly::community::v1::ClosePollResponse& a, const ::tokuly::community::v1::ClosePollResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ClosePollResponse& a, const ::tokuly::community::v1::ClosePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Community& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Community& out);
inline bool operator==(const ::tokuly::community::v1::Community& a, const ::tokuly::community::v1::Community& b);
inline bool operator!=(const ::tokuly::community::v1::Community& a, const ::tokuly::community::v1::Community& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityChanged& out);
inline bool operator==(const ::tokuly::community::v1::CommunityChanged& a, const ::tokuly::community::v1::CommunityChanged& b);
inline bool operator!=(const ::tokuly::community::v1::CommunityChanged& a, const ::tokuly::community::v1::CommunityChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityEvent& out);
inline bool operator==(const ::tokuly::community::v1::CommunityEvent& a, const ::tokuly::community::v1::CommunityEvent& b);
inline bool operator!=(const ::tokuly::community::v1::CommunityEvent& a, const ::tokuly::community::v1::CommunityEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunitySettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunitySettings& out);
inline bool operator==(const ::tokuly::community::v1::CommunitySettings& a, const ::tokuly::community::v1::CommunitySettings& b);
inline bool operator!=(const ::tokuly::community::v1::CommunitySettings& a, const ::tokuly::community::v1::CommunitySettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityViewer& out);
inline bool operator==(const ::tokuly::community::v1::CommunityViewer& a, const ::tokuly::community::v1::CommunityViewer& b);
inline bool operator!=(const ::tokuly::community::v1::CommunityViewer& a, const ::tokuly::community::v1::CommunityViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ContentRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ContentRef& out);
inline bool operator==(const ::tokuly::community::v1::ContentRef& a, const ::tokuly::community::v1::ContentRef& b);
inline bool operator!=(const ::tokuly::community::v1::ContentRef& a, const ::tokuly::community::v1::ContentRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ContentRevision& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ContentRevision& out);
inline bool operator==(const ::tokuly::community::v1::ContentRevision& a, const ::tokuly::community::v1::ContentRevision& b);
inline bool operator!=(const ::tokuly::community::v1::ContentRevision& a, const ::tokuly::community::v1::ContentRevision& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateChannelRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateChannelRequest& a, const ::tokuly::community::v1::CreateChannelRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateChannelRequest& a, const ::tokuly::community::v1::CreateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateChannelResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateChannelResponse& a, const ::tokuly::community::v1::CreateChannelResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateChannelResponse& a, const ::tokuly::community::v1::CreateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateCommunityRequest& a, const ::tokuly::community::v1::CreateCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateCommunityRequest& a, const ::tokuly::community::v1::CreateCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateCommunityResponse& a, const ::tokuly::community::v1::CreateCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateCommunityResponse& a, const ::tokuly::community::v1::CreateCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateEventRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateEventRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateEventRequest& a, const ::tokuly::community::v1::CreateEventRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateEventRequest& a, const ::tokuly::community::v1::CreateEventRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateEventResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateEventResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateEventResponse& a, const ::tokuly::community::v1::CreateEventResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateEventResponse& a, const ::tokuly::community::v1::CreateEventResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateInviteRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateInviteRequest& a, const ::tokuly::community::v1::CreateInviteRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateInviteRequest& a, const ::tokuly::community::v1::CreateInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateInviteResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateInviteResponse& a, const ::tokuly::community::v1::CreateInviteResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateInviteResponse& a, const ::tokuly::community::v1::CreateInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateReplyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateReplyRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateReplyRequest& a, const ::tokuly::community::v1::CreateReplyRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateReplyRequest& a, const ::tokuly::community::v1::CreateReplyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateReplyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateReplyResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateReplyResponse& a, const ::tokuly::community::v1::CreateReplyResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateReplyResponse& a, const ::tokuly::community::v1::CreateReplyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::CreateThreadRequest& a, const ::tokuly::community::v1::CreateThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::CreateThreadRequest& a, const ::tokuly::community::v1::CreateThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::CreateThreadResponse& a, const ::tokuly::community::v1::CreateThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::CreateThreadResponse& a, const ::tokuly::community::v1::CreateThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteChannelRequest& out);
inline bool operator==(const ::tokuly::community::v1::DeleteChannelRequest& a, const ::tokuly::community::v1::DeleteChannelRequest& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteChannelRequest& a, const ::tokuly::community::v1::DeleteChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteChannelResponse& out);
inline bool operator==(const ::tokuly::community::v1::DeleteChannelResponse& a, const ::tokuly::community::v1::DeleteChannelResponse& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteChannelResponse& a, const ::tokuly::community::v1::DeleteChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::DeleteCommunityRequest& a, const ::tokuly::community::v1::DeleteCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteCommunityRequest& a, const ::tokuly::community::v1::DeleteCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::DeleteCommunityResponse& a, const ::tokuly::community::v1::DeleteCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteCommunityResponse& a, const ::tokuly::community::v1::DeleteCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteEventRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteEventRequest& out);
inline bool operator==(const ::tokuly::community::v1::DeleteEventRequest& a, const ::tokuly::community::v1::DeleteEventRequest& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteEventRequest& a, const ::tokuly::community::v1::DeleteEventRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteEventResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteEventResponse& out);
inline bool operator==(const ::tokuly::community::v1::DeleteEventResponse& a, const ::tokuly::community::v1::DeleteEventResponse& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteEventResponse& a, const ::tokuly::community::v1::DeleteEventResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteReplyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteReplyRequest& out);
inline bool operator==(const ::tokuly::community::v1::DeleteReplyRequest& a, const ::tokuly::community::v1::DeleteReplyRequest& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteReplyRequest& a, const ::tokuly::community::v1::DeleteReplyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteReplyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteReplyResponse& out);
inline bool operator==(const ::tokuly::community::v1::DeleteReplyResponse& a, const ::tokuly::community::v1::DeleteReplyResponse& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteReplyResponse& a, const ::tokuly::community::v1::DeleteReplyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::DeleteThreadRequest& a, const ::tokuly::community::v1::DeleteThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteThreadRequest& a, const ::tokuly::community::v1::DeleteThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::DeleteThreadResponse& a, const ::tokuly::community::v1::DeleteThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::DeleteThreadResponse& a, const ::tokuly::community::v1::DeleteThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::EventPlace& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::EventPlace& out);
inline bool operator==(const ::tokuly::community::v1::EventPlace& a, const ::tokuly::community::v1::EventPlace& b);
inline bool operator!=(const ::tokuly::community::v1::EventPlace& a, const ::tokuly::community::v1::EventPlace& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::FriendsCommunity& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::FriendsCommunity& out);
inline bool operator==(const ::tokuly::community::v1::FriendsCommunity& a, const ::tokuly::community::v1::FriendsCommunity& b);
inline bool operator!=(const ::tokuly::community::v1::FriendsCommunity& a, const ::tokuly::community::v1::FriendsCommunity& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCheckInCodeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCheckInCodeRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetCheckInCodeRequest& a, const ::tokuly::community::v1::GetCheckInCodeRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetCheckInCodeRequest& a, const ::tokuly::community::v1::GetCheckInCodeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCheckInCodeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCheckInCodeResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetCheckInCodeResponse& a, const ::tokuly::community::v1::GetCheckInCodeResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetCheckInCodeResponse& a, const ::tokuly::community::v1::GetCheckInCodeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetCommunityRequest& a, const ::tokuly::community::v1::GetCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetCommunityRequest& a, const ::tokuly::community::v1::GetCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetCommunityResponse& a, const ::tokuly::community::v1::GetCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetCommunityResponse& a, const ::tokuly::community::v1::GetCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetContentHistoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetContentHistoryRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetContentHistoryRequest& a, const ::tokuly::community::v1::GetContentHistoryRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetContentHistoryRequest& a, const ::tokuly::community::v1::GetContentHistoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetContentHistoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetContentHistoryResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetContentHistoryResponse& a, const ::tokuly::community::v1::GetContentHistoryResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetContentHistoryResponse& a, const ::tokuly::community::v1::GetContentHistoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetEventRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetEventRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetEventRequest& a, const ::tokuly::community::v1::GetEventRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetEventRequest& a, const ::tokuly::community::v1::GetEventRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetEventResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetEventResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetEventResponse& a, const ::tokuly::community::v1::GetEventResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetEventResponse& a, const ::tokuly::community::v1::GetEventResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetMemberRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetMemberRequest& a, const ::tokuly::community::v1::GetMemberRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetMemberRequest& a, const ::tokuly::community::v1::GetMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetMemberResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetMemberResponse& a, const ::tokuly::community::v1::GetMemberResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetMemberResponse& a, const ::tokuly::community::v1::GetMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetReplyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetReplyRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetReplyRequest& a, const ::tokuly::community::v1::GetReplyRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetReplyRequest& a, const ::tokuly::community::v1::GetReplyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetReplyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetReplyResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetReplyResponse& a, const ::tokuly::community::v1::GetReplyResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetReplyResponse& a, const ::tokuly::community::v1::GetReplyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetSafetySettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetSafetySettingsRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetSafetySettingsRequest& a, const ::tokuly::community::v1::GetSafetySettingsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetSafetySettingsRequest& a, const ::tokuly::community::v1::GetSafetySettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetSafetySettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetSafetySettingsResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetSafetySettingsResponse& a, const ::tokuly::community::v1::GetSafetySettingsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetSafetySettingsResponse& a, const ::tokuly::community::v1::GetSafetySettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::GetThreadRequest& a, const ::tokuly::community::v1::GetThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::GetThreadRequest& a, const ::tokuly::community::v1::GetThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::GetThreadResponse& a, const ::tokuly::community::v1::GetThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::GetThreadResponse& a, const ::tokuly::community::v1::GetThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Invite& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Invite& out);
inline bool operator==(const ::tokuly::community::v1::Invite& a, const ::tokuly::community::v1::Invite& b);
inline bool operator!=(const ::tokuly::community::v1::Invite& a, const ::tokuly::community::v1::Invite& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinAnswer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinAnswer& out);
inline bool operator==(const ::tokuly::community::v1::JoinAnswer& a, const ::tokuly::community::v1::JoinAnswer& b);
inline bool operator!=(const ::tokuly::community::v1::JoinAnswer& a, const ::tokuly::community::v1::JoinAnswer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::JoinCommunityRequest& a, const ::tokuly::community::v1::JoinCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::JoinCommunityRequest& a, const ::tokuly::community::v1::JoinCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::JoinCommunityResponse& a, const ::tokuly::community::v1::JoinCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::JoinCommunityResponse& a, const ::tokuly::community::v1::JoinCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinRequest& out);
inline bool operator==(const ::tokuly::community::v1::JoinRequest& a, const ::tokuly::community::v1::JoinRequest& b);
inline bool operator!=(const ::tokuly::community::v1::JoinRequest& a, const ::tokuly::community::v1::JoinRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LeaveCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LeaveCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::LeaveCommunityRequest& a, const ::tokuly::community::v1::LeaveCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::LeaveCommunityRequest& a, const ::tokuly::community::v1::LeaveCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LeaveCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LeaveCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::LeaveCommunityResponse& a, const ::tokuly::community::v1::LeaveCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::LeaveCommunityResponse& a, const ::tokuly::community::v1::LeaveCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAnnouncementsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAnnouncementsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListAnnouncementsRequest& a, const ::tokuly::community::v1::ListAnnouncementsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListAnnouncementsRequest& a, const ::tokuly::community::v1::ListAnnouncementsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAnnouncementsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAnnouncementsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListAnnouncementsResponse& a, const ::tokuly::community::v1::ListAnnouncementsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListAnnouncementsResponse& a, const ::tokuly::community::v1::ListAnnouncementsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAttendeesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAttendeesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListAttendeesRequest& a, const ::tokuly::community::v1::ListAttendeesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListAttendeesRequest& a, const ::tokuly::community::v1::ListAttendeesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAttendeesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAttendeesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListAttendeesResponse& a, const ::tokuly::community::v1::ListAttendeesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListAttendeesResponse& a, const ::tokuly::community::v1::ListAttendeesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListBansRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListBansRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListBansRequest& a, const ::tokuly::community::v1::ListBansRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListBansRequest& a, const ::tokuly::community::v1::ListBansRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListBansResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListBansResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListBansResponse& a, const ::tokuly::community::v1::ListBansResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListBansResponse& a, const ::tokuly::community::v1::ListBansResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListChannelsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListChannelsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListChannelsRequest& a, const ::tokuly::community::v1::ListChannelsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListChannelsRequest& a, const ::tokuly::community::v1::ListChannelsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListChannelsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListChannelsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListChannelsResponse& a, const ::tokuly::community::v1::ListChannelsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListChannelsResponse& a, const ::tokuly::community::v1::ListChannelsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListDirectoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListDirectoryRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListDirectoryRequest& a, const ::tokuly::community::v1::ListDirectoryRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListDirectoryRequest& a, const ::tokuly::community::v1::ListDirectoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListDirectoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListDirectoryResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListDirectoryResponse& a, const ::tokuly::community::v1::ListDirectoryResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListDirectoryResponse& a, const ::tokuly::community::v1::ListDirectoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListEventsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListEventsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListEventsRequest& a, const ::tokuly::community::v1::ListEventsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListEventsRequest& a, const ::tokuly::community::v1::ListEventsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListEventsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListEventsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListEventsResponse& a, const ::tokuly::community::v1::ListEventsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListEventsResponse& a, const ::tokuly::community::v1::ListEventsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFollowedThreadsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFollowedThreadsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListFollowedThreadsRequest& a, const ::tokuly::community::v1::ListFollowedThreadsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListFollowedThreadsRequest& a, const ::tokuly::community::v1::ListFollowedThreadsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFollowedThreadsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFollowedThreadsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListFollowedThreadsResponse& a, const ::tokuly::community::v1::ListFollowedThreadsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListFollowedThreadsResponse& a, const ::tokuly::community::v1::ListFollowedThreadsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFriendsCommunitiesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& a, const ::tokuly::community::v1::ListFriendsCommunitiesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& a, const ::tokuly::community::v1::ListFriendsCommunitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFriendsCommunitiesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& a, const ::tokuly::community::v1::ListFriendsCommunitiesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& a, const ::tokuly::community::v1::ListFriendsCommunitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListInvitesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListInvitesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListInvitesRequest& a, const ::tokuly::community::v1::ListInvitesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListInvitesRequest& a, const ::tokuly::community::v1::ListInvitesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListInvitesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListInvitesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListInvitesResponse& a, const ::tokuly::community::v1::ListInvitesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListInvitesResponse& a, const ::tokuly::community::v1::ListInvitesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListJoinRequestsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListJoinRequestsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListJoinRequestsRequest& a, const ::tokuly::community::v1::ListJoinRequestsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListJoinRequestsRequest& a, const ::tokuly::community::v1::ListJoinRequestsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListJoinRequestsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListJoinRequestsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListJoinRequestsResponse& a, const ::tokuly::community::v1::ListJoinRequestsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListJoinRequestsResponse& a, const ::tokuly::community::v1::ListJoinRequestsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMembersRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListMembersRequest& a, const ::tokuly::community::v1::ListMembersRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListMembersRequest& a, const ::tokuly::community::v1::ListMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMembersResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListMembersResponse& a, const ::tokuly::community::v1::ListMembersResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListMembersResponse& a, const ::tokuly::community::v1::ListMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListModerationLogRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListModerationLogRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListModerationLogRequest& a, const ::tokuly::community::v1::ListModerationLogRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListModerationLogRequest& a, const ::tokuly::community::v1::ListModerationLogRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListModerationLogResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListModerationLogResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListModerationLogResponse& a, const ::tokuly::community::v1::ListModerationLogResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListModerationLogResponse& a, const ::tokuly::community::v1::ListModerationLogResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyCommunitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyCommunitiesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListMyCommunitiesRequest& a, const ::tokuly::community::v1::ListMyCommunitiesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListMyCommunitiesRequest& a, const ::tokuly::community::v1::ListMyCommunitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyCommunitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyCommunitiesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListMyCommunitiesResponse& a, const ::tokuly::community::v1::ListMyCommunitiesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListMyCommunitiesResponse& a, const ::tokuly::community::v1::ListMyCommunitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyEventsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyEventsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListMyEventsRequest& a, const ::tokuly::community::v1::ListMyEventsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListMyEventsRequest& a, const ::tokuly::community::v1::ListMyEventsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyEventsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyEventsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListMyEventsResponse& a, const ::tokuly::community::v1::ListMyEventsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListMyEventsResponse& a, const ::tokuly::community::v1::ListMyEventsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListPopularTagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListPopularTagsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListPopularTagsRequest& a, const ::tokuly::community::v1::ListPopularTagsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListPopularTagsRequest& a, const ::tokuly::community::v1::ListPopularTagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListPopularTagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListPopularTagsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListPopularTagsResponse& a, const ::tokuly::community::v1::ListPopularTagsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListPopularTagsResponse& a, const ::tokuly::community::v1::ListPopularTagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListRepliesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListRepliesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListRepliesRequest& a, const ::tokuly::community::v1::ListRepliesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListRepliesRequest& a, const ::tokuly::community::v1::ListRepliesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListRepliesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListRepliesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListRepliesResponse& a, const ::tokuly::community::v1::ListRepliesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListRepliesResponse& a, const ::tokuly::community::v1::ListRepliesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListReviewQueueRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListReviewQueueRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListReviewQueueRequest& a, const ::tokuly::community::v1::ListReviewQueueRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListReviewQueueRequest& a, const ::tokuly::community::v1::ListReviewQueueRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListReviewQueueResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListReviewQueueResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListReviewQueueResponse& a, const ::tokuly::community::v1::ListReviewQueueResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListReviewQueueResponse& a, const ::tokuly::community::v1::ListReviewQueueResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListSchoolCommunitiesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& a, const ::tokuly::community::v1::ListSchoolCommunitiesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& a, const ::tokuly::community::v1::ListSchoolCommunitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListSchoolCommunitiesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& a, const ::tokuly::community::v1::ListSchoolCommunitiesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& a, const ::tokuly::community::v1::ListSchoolCommunitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListThreadsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListThreadsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListThreadsRequest& a, const ::tokuly::community::v1::ListThreadsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListThreadsRequest& a, const ::tokuly::community::v1::ListThreadsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListThreadsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListThreadsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListThreadsResponse& a, const ::tokuly::community::v1::ListThreadsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListThreadsResponse& a, const ::tokuly::community::v1::ListThreadsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListTrendingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListTrendingRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListTrendingRequest& a, const ::tokuly::community::v1::ListTrendingRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListTrendingRequest& a, const ::tokuly::community::v1::ListTrendingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListTrendingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListTrendingResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListTrendingResponse& a, const ::tokuly::community::v1::ListTrendingResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListTrendingResponse& a, const ::tokuly::community::v1::ListTrendingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListUserCommunitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListUserCommunitiesRequest& out);
inline bool operator==(const ::tokuly::community::v1::ListUserCommunitiesRequest& a, const ::tokuly::community::v1::ListUserCommunitiesRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ListUserCommunitiesRequest& a, const ::tokuly::community::v1::ListUserCommunitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListUserCommunitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListUserCommunitiesResponse& out);
inline bool operator==(const ::tokuly::community::v1::ListUserCommunitiesResponse& a, const ::tokuly::community::v1::ListUserCommunitiesResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ListUserCommunitiesResponse& a, const ::tokuly::community::v1::ListUserCommunitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LockThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LockThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::LockThreadRequest& a, const ::tokuly::community::v1::LockThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::LockThreadRequest& a, const ::tokuly::community::v1::LockThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LockThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LockThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::LockThreadResponse& a, const ::tokuly::community::v1::LockThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::LockThreadResponse& a, const ::tokuly::community::v1::LockThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MarkReadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MarkReadRequest& out);
inline bool operator==(const ::tokuly::community::v1::MarkReadRequest& a, const ::tokuly::community::v1::MarkReadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::MarkReadRequest& a, const ::tokuly::community::v1::MarkReadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MarkReadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MarkReadResponse& out);
inline bool operator==(const ::tokuly::community::v1::MarkReadResponse& a, const ::tokuly::community::v1::MarkReadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::MarkReadResponse& a, const ::tokuly::community::v1::MarkReadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Member& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Member& out);
inline bool operator==(const ::tokuly::community::v1::Member& a, const ::tokuly::community::v1::Member& b);
inline bool operator!=(const ::tokuly::community::v1::Member& a, const ::tokuly::community::v1::Member& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MembershipChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MembershipChanged& out);
inline bool operator==(const ::tokuly::community::v1::MembershipChanged& a, const ::tokuly::community::v1::MembershipChanged& b);
inline bool operator!=(const ::tokuly::community::v1::MembershipChanged& a, const ::tokuly::community::v1::MembershipChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Mention& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Mention& out);
inline bool operator==(const ::tokuly::community::v1::Mention& a, const ::tokuly::community::v1::Mention& b);
inline bool operator!=(const ::tokuly::community::v1::Mention& a, const ::tokuly::community::v1::Mention& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ModerationLogEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationLogEntry& out);
inline bool operator==(const ::tokuly::community::v1::ModerationLogEntry& a, const ::tokuly::community::v1::ModerationLogEntry& b);
inline bool operator!=(const ::tokuly::community::v1::ModerationLogEntry& a, const ::tokuly::community::v1::ModerationLogEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& out);
inline bool operator==(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& a, const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& b);
inline bool operator!=(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& a, const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PinThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PinThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::PinThreadRequest& a, const ::tokuly::community::v1::PinThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::PinThreadRequest& a, const ::tokuly::community::v1::PinThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PinThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PinThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::PinThreadResponse& a, const ::tokuly::community::v1::PinThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::PinThreadResponse& a, const ::tokuly::community::v1::PinThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Poll& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Poll& out);
inline bool operator==(const ::tokuly::community::v1::Poll& a, const ::tokuly::community::v1::Poll& b);
inline bool operator!=(const ::tokuly::community::v1::Poll& a, const ::tokuly::community::v1::Poll& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PollInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PollInput& out);
inline bool operator==(const ::tokuly::community::v1::PollInput& a, const ::tokuly::community::v1::PollInput& b);
inline bool operator!=(const ::tokuly::community::v1::PollInput& a, const ::tokuly::community::v1::PollInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PollOption& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PollOption& out);
inline bool operator==(const ::tokuly::community::v1::PollOption& a, const ::tokuly::community::v1::PollOption& b);
inline bool operator!=(const ::tokuly::community::v1::PollOption& a, const ::tokuly::community::v1::PollOption& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PostRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostRef& out);
inline bool operator==(const ::tokuly::community::v1::PostRef& a, const ::tokuly::community::v1::PostRef& b);
inline bool operator!=(const ::tokuly::community::v1::PostRef& a, const ::tokuly::community::v1::PostRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PreviewInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PreviewInviteRequest& out);
inline bool operator==(const ::tokuly::community::v1::PreviewInviteRequest& a, const ::tokuly::community::v1::PreviewInviteRequest& b);
inline bool operator!=(const ::tokuly::community::v1::PreviewInviteRequest& a, const ::tokuly::community::v1::PreviewInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PreviewInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PreviewInviteResponse& out);
inline bool operator==(const ::tokuly::community::v1::PreviewInviteResponse& a, const ::tokuly::community::v1::PreviewInviteResponse& b);
inline bool operator!=(const ::tokuly::community::v1::PreviewInviteResponse& a, const ::tokuly::community::v1::PreviewInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Pseudonym& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Pseudonym& out);
inline bool operator==(const ::tokuly::community::v1::Pseudonym& a, const ::tokuly::community::v1::Pseudonym& b);
inline bool operator!=(const ::tokuly::community::v1::Pseudonym& a, const ::tokuly::community::v1::Pseudonym& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::QuotedReply& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::QuotedReply& out);
inline bool operator==(const ::tokuly::community::v1::QuotedReply& a, const ::tokuly::community::v1::QuotedReply& b);
inline bool operator!=(const ::tokuly::community::v1::QuotedReply& a, const ::tokuly::community::v1::QuotedReply& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RemoveMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RemoveMemberRequest& out);
inline bool operator==(const ::tokuly::community::v1::RemoveMemberRequest& a, const ::tokuly::community::v1::RemoveMemberRequest& b);
inline bool operator!=(const ::tokuly::community::v1::RemoveMemberRequest& a, const ::tokuly::community::v1::RemoveMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RemoveMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RemoveMemberResponse& out);
inline bool operator==(const ::tokuly::community::v1::RemoveMemberResponse& a, const ::tokuly::community::v1::RemoveMemberResponse& b);
inline bool operator!=(const ::tokuly::community::v1::RemoveMemberResponse& a, const ::tokuly::community::v1::RemoveMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReorderChannelsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReorderChannelsRequest& out);
inline bool operator==(const ::tokuly::community::v1::ReorderChannelsRequest& a, const ::tokuly::community::v1::ReorderChannelsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ReorderChannelsRequest& a, const ::tokuly::community::v1::ReorderChannelsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReorderChannelsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReorderChannelsResponse& out);
inline bool operator==(const ::tokuly::community::v1::ReorderChannelsResponse& a, const ::tokuly::community::v1::ReorderChannelsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ReorderChannelsResponse& a, const ::tokuly::community::v1::ReorderChannelsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Reply& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Reply& out);
inline bool operator==(const ::tokuly::community::v1::Reply& a, const ::tokuly::community::v1::Reply& b);
inline bool operator!=(const ::tokuly::community::v1::Reply& a, const ::tokuly::community::v1::Reply& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyCreated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyCreated& out);
inline bool operator==(const ::tokuly::community::v1::ReplyCreated& a, const ::tokuly::community::v1::ReplyCreated& b);
inline bool operator!=(const ::tokuly::community::v1::ReplyCreated& a, const ::tokuly::community::v1::ReplyCreated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyRemoved& out);
inline bool operator==(const ::tokuly::community::v1::ReplyRemoved& a, const ::tokuly::community::v1::ReplyRemoved& b);
inline bool operator!=(const ::tokuly::community::v1::ReplyRemoved& a, const ::tokuly::community::v1::ReplyRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyUpdated& out);
inline bool operator==(const ::tokuly::community::v1::ReplyUpdated& a, const ::tokuly::community::v1::ReplyUpdated& b);
inline bool operator!=(const ::tokuly::community::v1::ReplyUpdated& a, const ::tokuly::community::v1::ReplyUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyViewer& out);
inline bool operator==(const ::tokuly::community::v1::ReplyViewer& a, const ::tokuly::community::v1::ReplyViewer& b);
inline bool operator!=(const ::tokuly::community::v1::ReplyViewer& a, const ::tokuly::community::v1::ReplyViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RespondJoinRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RespondJoinRequestRequest& out);
inline bool operator==(const ::tokuly::community::v1::RespondJoinRequestRequest& a, const ::tokuly::community::v1::RespondJoinRequestRequest& b);
inline bool operator!=(const ::tokuly::community::v1::RespondJoinRequestRequest& a, const ::tokuly::community::v1::RespondJoinRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RespondJoinRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RespondJoinRequestResponse& out);
inline bool operator==(const ::tokuly::community::v1::RespondJoinRequestResponse& a, const ::tokuly::community::v1::RespondJoinRequestResponse& b);
inline bool operator!=(const ::tokuly::community::v1::RespondJoinRequestResponse& a, const ::tokuly::community::v1::RespondJoinRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevealAuthorRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevealAuthorRequest& out);
inline bool operator==(const ::tokuly::community::v1::RevealAuthorRequest& a, const ::tokuly::community::v1::RevealAuthorRequest& b);
inline bool operator!=(const ::tokuly::community::v1::RevealAuthorRequest& a, const ::tokuly::community::v1::RevealAuthorRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevealAuthorResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevealAuthorResponse& out);
inline bool operator==(const ::tokuly::community::v1::RevealAuthorResponse& a, const ::tokuly::community::v1::RevealAuthorResponse& b);
inline bool operator!=(const ::tokuly::community::v1::RevealAuthorResponse& a, const ::tokuly::community::v1::RevealAuthorResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewItem& out);
inline bool operator==(const ::tokuly::community::v1::ReviewItem& a, const ::tokuly::community::v1::ReviewItem& b);
inline bool operator!=(const ::tokuly::community::v1::ReviewItem& a, const ::tokuly::community::v1::ReviewItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewPostRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewPostRequest& out);
inline bool operator==(const ::tokuly::community::v1::ReviewPostRequest& a, const ::tokuly::community::v1::ReviewPostRequest& b);
inline bool operator!=(const ::tokuly::community::v1::ReviewPostRequest& a, const ::tokuly::community::v1::ReviewPostRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewPostResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewPostResponse& out);
inline bool operator==(const ::tokuly::community::v1::ReviewPostResponse& a, const ::tokuly::community::v1::ReviewPostResponse& b);
inline bool operator!=(const ::tokuly::community::v1::ReviewPostResponse& a, const ::tokuly::community::v1::ReviewPostResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevokeInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevokeInviteRequest& out);
inline bool operator==(const ::tokuly::community::v1::RevokeInviteRequest& a, const ::tokuly::community::v1::RevokeInviteRequest& b);
inline bool operator!=(const ::tokuly::community::v1::RevokeInviteRequest& a, const ::tokuly::community::v1::RevokeInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevokeInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevokeInviteResponse& out);
inline bool operator==(const ::tokuly::community::v1::RevokeInviteResponse& a, const ::tokuly::community::v1::RevokeInviteResponse& b);
inline bool operator!=(const ::tokuly::community::v1::RevokeInviteResponse& a, const ::tokuly::community::v1::RevokeInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RsvpRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpRequest& out);
inline bool operator==(const ::tokuly::community::v1::RsvpRequest& a, const ::tokuly::community::v1::RsvpRequest& b);
inline bool operator!=(const ::tokuly::community::v1::RsvpRequest& a, const ::tokuly::community::v1::RsvpRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RsvpResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpResponse& out);
inline bool operator==(const ::tokuly::community::v1::RsvpResponse& a, const ::tokuly::community::v1::RsvpResponse& b);
inline bool operator!=(const ::tokuly::community::v1::RsvpResponse& a, const ::tokuly::community::v1::RsvpResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Rule& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Rule& out);
inline bool operator==(const ::tokuly::community::v1::Rule& a, const ::tokuly::community::v1::Rule& b);
inline bool operator!=(const ::tokuly::community::v1::Rule& a, const ::tokuly::community::v1::Rule& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RuleList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RuleList& out);
inline bool operator==(const ::tokuly::community::v1::RuleList& a, const ::tokuly::community::v1::RuleList& b);
inline bool operator!=(const ::tokuly::community::v1::RuleList& a, const ::tokuly::community::v1::RuleList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SafetySettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SafetySettings& out);
inline bool operator==(const ::tokuly::community::v1::SafetySettings& a, const ::tokuly::community::v1::SafetySettings& b);
inline bool operator!=(const ::tokuly::community::v1::SafetySettings& a, const ::tokuly::community::v1::SafetySettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetAnnouncementRequest& out);
inline bool operator==(const ::tokuly::community::v1::SetAnnouncementRequest& a, const ::tokuly::community::v1::SetAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::community::v1::SetAnnouncementRequest& a, const ::tokuly::community::v1::SetAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetAnnouncementResponse& out);
inline bool operator==(const ::tokuly::community::v1::SetAnnouncementResponse& a, const ::tokuly::community::v1::SetAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::community::v1::SetAnnouncementResponse& a, const ::tokuly::community::v1::SetAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetMemberRoleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetMemberRoleRequest& out);
inline bool operator==(const ::tokuly::community::v1::SetMemberRoleRequest& a, const ::tokuly::community::v1::SetMemberRoleRequest& b);
inline bool operator!=(const ::tokuly::community::v1::SetMemberRoleRequest& a, const ::tokuly::community::v1::SetMemberRoleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetMemberRoleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetMemberRoleResponse& out);
inline bool operator==(const ::tokuly::community::v1::SetMemberRoleResponse& a, const ::tokuly::community::v1::SetMemberRoleResponse& b);
inline bool operator!=(const ::tokuly::community::v1::SetMemberRoleResponse& a, const ::tokuly::community::v1::SetMemberRoleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetSlowModeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetSlowModeRequest& out);
inline bool operator==(const ::tokuly::community::v1::SetSlowModeRequest& a, const ::tokuly::community::v1::SetSlowModeRequest& b);
inline bool operator!=(const ::tokuly::community::v1::SetSlowModeRequest& a, const ::tokuly::community::v1::SetSlowModeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetSlowModeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetSlowModeResponse& out);
inline bool operator==(const ::tokuly::community::v1::SetSlowModeResponse& a, const ::tokuly::community::v1::SetSlowModeResponse& b);
inline bool operator!=(const ::tokuly::community::v1::SetSlowModeResponse& a, const ::tokuly::community::v1::SetSlowModeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetThreadFollowRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetThreadFollowRequest& out);
inline bool operator==(const ::tokuly::community::v1::SetThreadFollowRequest& a, const ::tokuly::community::v1::SetThreadFollowRequest& b);
inline bool operator!=(const ::tokuly::community::v1::SetThreadFollowRequest& a, const ::tokuly::community::v1::SetThreadFollowRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetThreadFollowResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetThreadFollowResponse& out);
inline bool operator==(const ::tokuly::community::v1::SetThreadFollowResponse& a, const ::tokuly::community::v1::SetThreadFollowResponse& b);
inline bool operator!=(const ::tokuly::community::v1::SetThreadFollowResponse& a, const ::tokuly::community::v1::SetThreadFollowResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::StaffQueueChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::StaffQueueChanged& out);
inline bool operator==(const ::tokuly::community::v1::StaffQueueChanged& a, const ::tokuly::community::v1::StaffQueueChanged& b);
inline bool operator!=(const ::tokuly::community::v1::StaffQueueChanged& a, const ::tokuly::community::v1::StaffQueueChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::StringList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::StringList& out);
inline bool operator==(const ::tokuly::community::v1::StringList& a, const ::tokuly::community::v1::StringList& b);
inline bool operator!=(const ::tokuly::community::v1::StringList& a, const ::tokuly::community::v1::StringList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TagCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TagCount& out);
inline bool operator==(const ::tokuly::community::v1::TagCount& a, const ::tokuly::community::v1::TagCount& b);
inline bool operator!=(const ::tokuly::community::v1::TagCount& a, const ::tokuly::community::v1::TagCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Thread& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Thread& out);
inline bool operator==(const ::tokuly::community::v1::Thread& a, const ::tokuly::community::v1::Thread& b);
inline bool operator!=(const ::tokuly::community::v1::Thread& a, const ::tokuly::community::v1::Thread& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadCountsChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadCountsChanged& out);
inline bool operator==(const ::tokuly::community::v1::ThreadCountsChanged& a, const ::tokuly::community::v1::ThreadCountsChanged& b);
inline bool operator!=(const ::tokuly::community::v1::ThreadCountsChanged& a, const ::tokuly::community::v1::ThreadCountsChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadCreated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadCreated& out);
inline bool operator==(const ::tokuly::community::v1::ThreadCreated& a, const ::tokuly::community::v1::ThreadCreated& b);
inline bool operator!=(const ::tokuly::community::v1::ThreadCreated& a, const ::tokuly::community::v1::ThreadCreated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadRemoved& out);
inline bool operator==(const ::tokuly::community::v1::ThreadRemoved& a, const ::tokuly::community::v1::ThreadRemoved& b);
inline bool operator!=(const ::tokuly::community::v1::ThreadRemoved& a, const ::tokuly::community::v1::ThreadRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadUpdated& out);
inline bool operator==(const ::tokuly::community::v1::ThreadUpdated& a, const ::tokuly::community::v1::ThreadUpdated& b);
inline bool operator!=(const ::tokuly::community::v1::ThreadUpdated& a, const ::tokuly::community::v1::ThreadUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadViewer& out);
inline bool operator==(const ::tokuly::community::v1::ThreadViewer& a, const ::tokuly::community::v1::ThreadViewer& b);
inline bool operator!=(const ::tokuly::community::v1::ThreadViewer& a, const ::tokuly::community::v1::ThreadViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TimeoutMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TimeoutMemberRequest& out);
inline bool operator==(const ::tokuly::community::v1::TimeoutMemberRequest& a, const ::tokuly::community::v1::TimeoutMemberRequest& b);
inline bool operator!=(const ::tokuly::community::v1::TimeoutMemberRequest& a, const ::tokuly::community::v1::TimeoutMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TimeoutMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TimeoutMemberResponse& out);
inline bool operator==(const ::tokuly::community::v1::TimeoutMemberResponse& a, const ::tokuly::community::v1::TimeoutMemberResponse& b);
inline bool operator!=(const ::tokuly::community::v1::TimeoutMemberResponse& a, const ::tokuly::community::v1::TimeoutMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TransferOwnershipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TransferOwnershipRequest& out);
inline bool operator==(const ::tokuly::community::v1::TransferOwnershipRequest& a, const ::tokuly::community::v1::TransferOwnershipRequest& b);
inline bool operator!=(const ::tokuly::community::v1::TransferOwnershipRequest& a, const ::tokuly::community::v1::TransferOwnershipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TransferOwnershipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TransferOwnershipResponse& out);
inline bool operator==(const ::tokuly::community::v1::TransferOwnershipResponse& a, const ::tokuly::community::v1::TransferOwnershipResponse& b);
inline bool operator!=(const ::tokuly::community::v1::TransferOwnershipResponse& a, const ::tokuly::community::v1::TransferOwnershipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UnbanMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UnbanMemberRequest& out);
inline bool operator==(const ::tokuly::community::v1::UnbanMemberRequest& a, const ::tokuly::community::v1::UnbanMemberRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UnbanMemberRequest& a, const ::tokuly::community::v1::UnbanMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UnbanMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UnbanMemberResponse& out);
inline bool operator==(const ::tokuly::community::v1::UnbanMemberResponse& a, const ::tokuly::community::v1::UnbanMemberResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UnbanMemberResponse& a, const ::tokuly::community::v1::UnbanMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateChannelRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateChannelRequest& a, const ::tokuly::community::v1::UpdateChannelRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateChannelRequest& a, const ::tokuly::community::v1::UpdateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateChannelResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateChannelResponse& a, const ::tokuly::community::v1::UpdateChannelResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateChannelResponse& a, const ::tokuly::community::v1::UpdateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateCommunityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateCommunityRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateCommunityRequest& a, const ::tokuly::community::v1::UpdateCommunityRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateCommunityRequest& a, const ::tokuly::community::v1::UpdateCommunityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateCommunityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateCommunityResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateCommunityResponse& a, const ::tokuly::community::v1::UpdateCommunityResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateCommunityResponse& a, const ::tokuly::community::v1::UpdateCommunityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateEventRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateEventRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateEventRequest& a, const ::tokuly::community::v1::UpdateEventRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateEventRequest& a, const ::tokuly::community::v1::UpdateEventRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateEventResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateEventResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateEventResponse& a, const ::tokuly::community::v1::UpdateEventResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateEventResponse& a, const ::tokuly::community::v1::UpdateEventResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateMembershipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateMembershipRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateMembershipRequest& a, const ::tokuly::community::v1::UpdateMembershipRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateMembershipRequest& a, const ::tokuly::community::v1::UpdateMembershipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateMembershipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateMembershipResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateMembershipResponse& a, const ::tokuly::community::v1::UpdateMembershipResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateMembershipResponse& a, const ::tokuly::community::v1::UpdateMembershipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateReplyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateReplyRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateReplyRequest& a, const ::tokuly::community::v1::UpdateReplyRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateReplyRequest& a, const ::tokuly::community::v1::UpdateReplyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateReplyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateReplyResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateReplyResponse& a, const ::tokuly::community::v1::UpdateReplyResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateReplyResponse& a, const ::tokuly::community::v1::UpdateReplyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateSafetySettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateSafetySettingsRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateSafetySettingsRequest& a, const ::tokuly::community::v1::UpdateSafetySettingsRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateSafetySettingsRequest& a, const ::tokuly::community::v1::UpdateSafetySettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateSafetySettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateSafetySettingsResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateSafetySettingsResponse& a, const ::tokuly::community::v1::UpdateSafetySettingsResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateSafetySettingsResponse& a, const ::tokuly::community::v1::UpdateSafetySettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateThreadRequest& out);
inline bool operator==(const ::tokuly::community::v1::UpdateThreadRequest& a, const ::tokuly::community::v1::UpdateThreadRequest& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateThreadRequest& a, const ::tokuly::community::v1::UpdateThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateThreadResponse& out);
inline bool operator==(const ::tokuly::community::v1::UpdateThreadResponse& a, const ::tokuly::community::v1::UpdateThreadResponse& b);
inline bool operator!=(const ::tokuly::community::v1::UpdateThreadResponse& a, const ::tokuly::community::v1::UpdateThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::VotePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::VotePollRequest& out);
inline bool operator==(const ::tokuly::community::v1::VotePollRequest& a, const ::tokuly::community::v1::VotePollRequest& b);
inline bool operator!=(const ::tokuly::community::v1::VotePollRequest& a, const ::tokuly::community::v1::VotePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::VotePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::VotePollResponse& out);
inline bool operator==(const ::tokuly::community::v1::VotePollResponse& a, const ::tokuly::community::v1::VotePollResponse& b);
inline bool operator!=(const ::tokuly::community::v1::VotePollResponse& a, const ::tokuly::community::v1::VotePollResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::AttendanceStatus value) {
  switch (value) {
    case ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_UNSPECIFIED: return ::tokuly::Json("ATTENDANCE_STATUS_UNSPECIFIED");
    case ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_GOING: return ::tokuly::Json("ATTENDANCE_STATUS_GOING");
    case ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_WAITLISTED: return ::tokuly::Json("ATTENDANCE_STATUS_WAITLISTED");
    case ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_INTERESTED: return ::tokuly::Json("ATTENDANCE_STATUS_INTERESTED");
    case ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_NOT_GOING: return ::tokuly::Json("ATTENDANCE_STATUS_NOT_GOING");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::AttendanceStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ATTENDANCE_STATUS_UNSPECIFIED") { out = ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_UNSPECIFIED; return; }
    if (name == "ATTENDANCE_STATUS_GOING") { out = ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_GOING; return; }
    if (name == "ATTENDANCE_STATUS_WAITLISTED") { out = ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_WAITLISTED; return; }
    if (name == "ATTENDANCE_STATUS_INTERESTED") { out = ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_INTERESTED; return; }
    if (name == "ATTENDANCE_STATUS_NOT_GOING") { out = ::tokuly::community::v1::AttendanceStatus::ATTENDANCE_STATUS_NOT_GOING; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::AttendanceStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::CommunityCategory value) {
  switch (value) {
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_UNSPECIFIED: return ::tokuly::Json("COMMUNITY_CATEGORY_UNSPECIFIED");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_SCHOOL: return ::tokuly::Json("COMMUNITY_CATEGORY_SCHOOL");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_CLUB: return ::tokuly::Json("COMMUNITY_CATEGORY_CLUB");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_GAME: return ::tokuly::Json("COMMUNITY_CATEGORY_GAME");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_OSHI: return ::tokuly::Json("COMMUNITY_CATEGORY_OSHI");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_LOCAL: return ::tokuly::Json("COMMUNITY_CATEGORY_LOCAL");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_STUDY: return ::tokuly::Json("COMMUNITY_CATEGORY_STUDY");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_TECH: return ::tokuly::Json("COMMUNITY_CATEGORY_TECH");
    case ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_OTHER: return ::tokuly::Json("COMMUNITY_CATEGORY_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COMMUNITY_CATEGORY_UNSPECIFIED") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_UNSPECIFIED; return; }
    if (name == "COMMUNITY_CATEGORY_SCHOOL") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_SCHOOL; return; }
    if (name == "COMMUNITY_CATEGORY_CLUB") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_CLUB; return; }
    if (name == "COMMUNITY_CATEGORY_GAME") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_GAME; return; }
    if (name == "COMMUNITY_CATEGORY_OSHI") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_OSHI; return; }
    if (name == "COMMUNITY_CATEGORY_LOCAL") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_LOCAL; return; }
    if (name == "COMMUNITY_CATEGORY_STUDY") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_STUDY; return; }
    if (name == "COMMUNITY_CATEGORY_TECH") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_TECH; return; }
    if (name == "COMMUNITY_CATEGORY_OTHER") { out = ::tokuly::community::v1::CommunityCategory::COMMUNITY_CATEGORY_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::CommunityCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::CommunityVisibility value) {
  switch (value) {
    case ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_UNSPECIFIED: return ::tokuly::Json("COMMUNITY_VISIBILITY_UNSPECIFIED");
    case ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_PUBLIC: return ::tokuly::Json("COMMUNITY_VISIBILITY_PUBLIC");
    case ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_RESTRICTED: return ::tokuly::Json("COMMUNITY_VISIBILITY_RESTRICTED");
    case ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_HIDDEN: return ::tokuly::Json("COMMUNITY_VISIBILITY_HIDDEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityVisibility& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COMMUNITY_VISIBILITY_UNSPECIFIED") { out = ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_UNSPECIFIED; return; }
    if (name == "COMMUNITY_VISIBILITY_PUBLIC") { out = ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_PUBLIC; return; }
    if (name == "COMMUNITY_VISIBILITY_RESTRICTED") { out = ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_RESTRICTED; return; }
    if (name == "COMMUNITY_VISIBILITY_HIDDEN") { out = ::tokuly::community::v1::CommunityVisibility::COMMUNITY_VISIBILITY_HIDDEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::CommunityVisibility>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::DirectorySort value) {
  switch (value) {
    case ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_UNSPECIFIED: return ::tokuly::Json("DIRECTORY_SORT_UNSPECIFIED");
    case ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_MEMBERS: return ::tokuly::Json("DIRECTORY_SORT_MEMBERS");
    case ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_NEW: return ::tokuly::Json("DIRECTORY_SORT_NEW");
    case ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_ACTIVE: return ::tokuly::Json("DIRECTORY_SORT_ACTIVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DirectorySort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "DIRECTORY_SORT_UNSPECIFIED") { out = ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_UNSPECIFIED; return; }
    if (name == "DIRECTORY_SORT_MEMBERS") { out = ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_MEMBERS; return; }
    if (name == "DIRECTORY_SORT_NEW") { out = ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_NEW; return; }
    if (name == "DIRECTORY_SORT_ACTIVE") { out = ::tokuly::community::v1::DirectorySort::DIRECTORY_SORT_ACTIVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::DirectorySort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::HiddenReason value) {
  switch (value) {
    case ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_UNSPECIFIED: return ::tokuly::Json("HIDDEN_REASON_UNSPECIFIED");
    case ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_REPORTS: return ::tokuly::Json("HIDDEN_REASON_REPORTS");
    case ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_MUTED_WORD: return ::tokuly::Json("HIDDEN_REASON_MUTED_WORD");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::HiddenReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "HIDDEN_REASON_UNSPECIFIED") { out = ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_UNSPECIFIED; return; }
    if (name == "HIDDEN_REASON_REPORTS") { out = ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_REPORTS; return; }
    if (name == "HIDDEN_REASON_MUTED_WORD") { out = ::tokuly::community::v1::HiddenReason::HIDDEN_REASON_MUTED_WORD; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::HiddenReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::MemberRole value) {
  switch (value) {
    case ::tokuly::community::v1::MemberRole::MEMBER_ROLE_UNSPECIFIED: return ::tokuly::Json("MEMBER_ROLE_UNSPECIFIED");
    case ::tokuly::community::v1::MemberRole::MEMBER_ROLE_MEMBER: return ::tokuly::Json("MEMBER_ROLE_MEMBER");
    case ::tokuly::community::v1::MemberRole::MEMBER_ROLE_MODERATOR: return ::tokuly::Json("MEMBER_ROLE_MODERATOR");
    case ::tokuly::community::v1::MemberRole::MEMBER_ROLE_ADMIN: return ::tokuly::Json("MEMBER_ROLE_ADMIN");
    case ::tokuly::community::v1::MemberRole::MEMBER_ROLE_OWNER: return ::tokuly::Json("MEMBER_ROLE_OWNER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MemberRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MEMBER_ROLE_UNSPECIFIED") { out = ::tokuly::community::v1::MemberRole::MEMBER_ROLE_UNSPECIFIED; return; }
    if (name == "MEMBER_ROLE_MEMBER") { out = ::tokuly::community::v1::MemberRole::MEMBER_ROLE_MEMBER; return; }
    if (name == "MEMBER_ROLE_MODERATOR") { out = ::tokuly::community::v1::MemberRole::MEMBER_ROLE_MODERATOR; return; }
    if (name == "MEMBER_ROLE_ADMIN") { out = ::tokuly::community::v1::MemberRole::MEMBER_ROLE_ADMIN; return; }
    if (name == "MEMBER_ROLE_OWNER") { out = ::tokuly::community::v1::MemberRole::MEMBER_ROLE_OWNER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::MemberRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::MembershipStatus value) {
  switch (value) {
    case ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_UNSPECIFIED: return ::tokuly::Json("MEMBERSHIP_STATUS_UNSPECIFIED");
    case ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_NONE: return ::tokuly::Json("MEMBERSHIP_STATUS_NONE");
    case ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_MEMBER: return ::tokuly::Json("MEMBERSHIP_STATUS_MEMBER");
    case ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_REQUESTED: return ::tokuly::Json("MEMBERSHIP_STATUS_REQUESTED");
    case ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_BANNED: return ::tokuly::Json("MEMBERSHIP_STATUS_BANNED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MembershipStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MEMBERSHIP_STATUS_UNSPECIFIED") { out = ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_UNSPECIFIED; return; }
    if (name == "MEMBERSHIP_STATUS_NONE") { out = ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_NONE; return; }
    if (name == "MEMBERSHIP_STATUS_MEMBER") { out = ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_MEMBER; return; }
    if (name == "MEMBERSHIP_STATUS_REQUESTED") { out = ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_REQUESTED; return; }
    if (name == "MEMBERSHIP_STATUS_BANNED") { out = ::tokuly::community::v1::MembershipStatus::MEMBERSHIP_STATUS_BANNED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::MembershipStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ModerationAction value) {
  switch (value) {
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_UNSPECIFIED: return ::tokuly::Json("MODERATION_ACTION_UNSPECIFIED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_REMOVED: return ::tokuly::Json("MODERATION_ACTION_MEMBER_REMOVED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_BANNED: return ::tokuly::Json("MODERATION_ACTION_MEMBER_BANNED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_UNBANNED: return ::tokuly::Json("MODERATION_ACTION_MEMBER_UNBANNED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_TIMED_OUT: return ::tokuly::Json("MODERATION_ACTION_MEMBER_TIMED_OUT");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_TIMEOUT_CLEARED: return ::tokuly::Json("MODERATION_ACTION_TIMEOUT_CLEARED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ROLE_CHANGED: return ::tokuly::Json("MODERATION_ACTION_ROLE_CHANGED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_OWNERSHIP_TRANSFERRED: return ::tokuly::Json("MODERATION_ACTION_OWNERSHIP_TRANSFERRED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_JOIN_REQUEST_APPROVED: return ::tokuly::Json("MODERATION_ACTION_JOIN_REQUEST_APPROVED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_JOIN_REQUEST_DECLINED: return ::tokuly::Json("MODERATION_ACTION_JOIN_REQUEST_DECLINED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_DELETED: return ::tokuly::Json("MODERATION_ACTION_THREAD_DELETED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_REPLY_DELETED: return ::tokuly::Json("MODERATION_ACTION_REPLY_DELETED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_HIDDEN: return ::tokuly::Json("MODERATION_ACTION_POST_HIDDEN");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_RESTORED: return ::tokuly::Json("MODERATION_ACTION_POST_RESTORED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_REMOVED: return ::tokuly::Json("MODERATION_ACTION_POST_REMOVED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_PINNED: return ::tokuly::Json("MODERATION_ACTION_THREAD_PINNED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_UNPINNED: return ::tokuly::Json("MODERATION_ACTION_THREAD_UNPINNED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_LOCKED: return ::tokuly::Json("MODERATION_ACTION_THREAD_LOCKED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_UNLOCKED: return ::tokuly::Json("MODERATION_ACTION_THREAD_UNLOCKED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ANNOUNCEMENT_SET: return ::tokuly::Json("MODERATION_ACTION_ANNOUNCEMENT_SET");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ANNOUNCEMENT_CLEARED: return ::tokuly::Json("MODERATION_ACTION_ANNOUNCEMENT_CLEARED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_AUTHOR_REVEALED: return ::tokuly::Json("MODERATION_ACTION_AUTHOR_REVEALED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_SAFETY_SETTINGS_CHANGED: return ::tokuly::Json("MODERATION_ACTION_SAFETY_SETTINGS_CHANGED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_SLOW_MODE_CHANGED: return ::tokuly::Json("MODERATION_ACTION_SLOW_MODE_CHANGED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_CREATED: return ::tokuly::Json("MODERATION_ACTION_CHANNEL_CREATED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_UPDATED: return ::tokuly::Json("MODERATION_ACTION_CHANNEL_UPDATED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_DELETED: return ::tokuly::Json("MODERATION_ACTION_CHANNEL_DELETED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_COMMUNITY_UPDATED: return ::tokuly::Json("MODERATION_ACTION_COMMUNITY_UPDATED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CONTENT_TAKEN_DOWN: return ::tokuly::Json("MODERATION_ACTION_CONTENT_TAKEN_DOWN");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_EVENT_REMOVED: return ::tokuly::Json("MODERATION_ACTION_EVENT_REMOVED");
    case ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_INVITE_REVOKED: return ::tokuly::Json("MODERATION_ACTION_INVITE_REVOKED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationAction& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MODERATION_ACTION_UNSPECIFIED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_UNSPECIFIED; return; }
    if (name == "MODERATION_ACTION_MEMBER_REMOVED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_REMOVED; return; }
    if (name == "MODERATION_ACTION_MEMBER_BANNED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_BANNED; return; }
    if (name == "MODERATION_ACTION_MEMBER_UNBANNED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_UNBANNED; return; }
    if (name == "MODERATION_ACTION_MEMBER_TIMED_OUT") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_MEMBER_TIMED_OUT; return; }
    if (name == "MODERATION_ACTION_TIMEOUT_CLEARED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_TIMEOUT_CLEARED; return; }
    if (name == "MODERATION_ACTION_ROLE_CHANGED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ROLE_CHANGED; return; }
    if (name == "MODERATION_ACTION_OWNERSHIP_TRANSFERRED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_OWNERSHIP_TRANSFERRED; return; }
    if (name == "MODERATION_ACTION_JOIN_REQUEST_APPROVED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_JOIN_REQUEST_APPROVED; return; }
    if (name == "MODERATION_ACTION_JOIN_REQUEST_DECLINED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_JOIN_REQUEST_DECLINED; return; }
    if (name == "MODERATION_ACTION_THREAD_DELETED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_DELETED; return; }
    if (name == "MODERATION_ACTION_REPLY_DELETED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_REPLY_DELETED; return; }
    if (name == "MODERATION_ACTION_POST_HIDDEN") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_HIDDEN; return; }
    if (name == "MODERATION_ACTION_POST_RESTORED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_RESTORED; return; }
    if (name == "MODERATION_ACTION_POST_REMOVED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_POST_REMOVED; return; }
    if (name == "MODERATION_ACTION_THREAD_PINNED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_PINNED; return; }
    if (name == "MODERATION_ACTION_THREAD_UNPINNED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_UNPINNED; return; }
    if (name == "MODERATION_ACTION_THREAD_LOCKED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_LOCKED; return; }
    if (name == "MODERATION_ACTION_THREAD_UNLOCKED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_THREAD_UNLOCKED; return; }
    if (name == "MODERATION_ACTION_ANNOUNCEMENT_SET") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ANNOUNCEMENT_SET; return; }
    if (name == "MODERATION_ACTION_ANNOUNCEMENT_CLEARED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_ANNOUNCEMENT_CLEARED; return; }
    if (name == "MODERATION_ACTION_AUTHOR_REVEALED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_AUTHOR_REVEALED; return; }
    if (name == "MODERATION_ACTION_SAFETY_SETTINGS_CHANGED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_SAFETY_SETTINGS_CHANGED; return; }
    if (name == "MODERATION_ACTION_SLOW_MODE_CHANGED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_SLOW_MODE_CHANGED; return; }
    if (name == "MODERATION_ACTION_CHANNEL_CREATED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_CREATED; return; }
    if (name == "MODERATION_ACTION_CHANNEL_UPDATED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_UPDATED; return; }
    if (name == "MODERATION_ACTION_CHANNEL_DELETED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CHANNEL_DELETED; return; }
    if (name == "MODERATION_ACTION_COMMUNITY_UPDATED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_COMMUNITY_UPDATED; return; }
    if (name == "MODERATION_ACTION_CONTENT_TAKEN_DOWN") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_CONTENT_TAKEN_DOWN; return; }
    if (name == "MODERATION_ACTION_EVENT_REMOVED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_EVENT_REMOVED; return; }
    if (name == "MODERATION_ACTION_INVITE_REVOKED") { out = ::tokuly::community::v1::ModerationAction::MODERATION_ACTION_INVITE_REVOKED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::ModerationAction>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::NotificationLevel value) {
  switch (value) {
    case ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_UNSPECIFIED: return ::tokuly::Json("NOTIFICATION_LEVEL_UNSPECIFIED");
    case ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_ALL: return ::tokuly::Json("NOTIFICATION_LEVEL_ALL");
    case ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_MENTIONS: return ::tokuly::Json("NOTIFICATION_LEVEL_MENTIONS");
    case ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_NONE: return ::tokuly::Json("NOTIFICATION_LEVEL_NONE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::NotificationLevel& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "NOTIFICATION_LEVEL_UNSPECIFIED") { out = ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_UNSPECIFIED; return; }
    if (name == "NOTIFICATION_LEVEL_ALL") { out = ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_ALL; return; }
    if (name == "NOTIFICATION_LEVEL_MENTIONS") { out = ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_MENTIONS; return; }
    if (name == "NOTIFICATION_LEVEL_NONE") { out = ::tokuly::community::v1::NotificationLevel::NOTIFICATION_LEVEL_NONE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::NotificationLevel>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::Permission value) {
  switch (value) {
    case ::tokuly::community::v1::Permission::PERMISSION_UNSPECIFIED: return ::tokuly::Json("PERMISSION_UNSPECIFIED");
    case ::tokuly::community::v1::Permission::PERMISSION_POST: return ::tokuly::Json("PERMISSION_POST");
    case ::tokuly::community::v1::Permission::PERMISSION_CREATE_INVITE: return ::tokuly::Json("PERMISSION_CREATE_INVITE");
    case ::tokuly::community::v1::Permission::PERMISSION_CREATE_EVENT: return ::tokuly::Json("PERMISSION_CREATE_EVENT");
    case ::tokuly::community::v1::Permission::PERMISSION_MODERATE_CONTENT: return ::tokuly::Json("PERMISSION_MODERATE_CONTENT");
    case ::tokuly::community::v1::Permission::PERMISSION_MANAGE_MEMBERS: return ::tokuly::Json("PERMISSION_MANAGE_MEMBERS");
    case ::tokuly::community::v1::Permission::PERMISSION_ANNOUNCE: return ::tokuly::Json("PERMISSION_ANNOUNCE");
    case ::tokuly::community::v1::Permission::PERMISSION_REVEAL_AUTHOR: return ::tokuly::Json("PERMISSION_REVEAL_AUTHOR");
    case ::tokuly::community::v1::Permission::PERMISSION_VIEW_MODERATION_LOG: return ::tokuly::Json("PERMISSION_VIEW_MODERATION_LOG");
    case ::tokuly::community::v1::Permission::PERMISSION_MANAGE_SAFETY: return ::tokuly::Json("PERMISSION_MANAGE_SAFETY");
    case ::tokuly::community::v1::Permission::PERMISSION_MANAGE_CHANNELS: return ::tokuly::Json("PERMISSION_MANAGE_CHANNELS");
    case ::tokuly::community::v1::Permission::PERMISSION_MANAGE_COMMUNITY: return ::tokuly::Json("PERMISSION_MANAGE_COMMUNITY");
    case ::tokuly::community::v1::Permission::PERMISSION_MANAGE_ROLES: return ::tokuly::Json("PERMISSION_MANAGE_ROLES");
    case ::tokuly::community::v1::Permission::PERMISSION_TRANSFER_OWNERSHIP: return ::tokuly::Json("PERMISSION_TRANSFER_OWNERSHIP");
    case ::tokuly::community::v1::Permission::PERMISSION_DELETE_COMMUNITY: return ::tokuly::Json("PERMISSION_DELETE_COMMUNITY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Permission& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PERMISSION_UNSPECIFIED") { out = ::tokuly::community::v1::Permission::PERMISSION_UNSPECIFIED; return; }
    if (name == "PERMISSION_POST") { out = ::tokuly::community::v1::Permission::PERMISSION_POST; return; }
    if (name == "PERMISSION_CREATE_INVITE") { out = ::tokuly::community::v1::Permission::PERMISSION_CREATE_INVITE; return; }
    if (name == "PERMISSION_CREATE_EVENT") { out = ::tokuly::community::v1::Permission::PERMISSION_CREATE_EVENT; return; }
    if (name == "PERMISSION_MODERATE_CONTENT") { out = ::tokuly::community::v1::Permission::PERMISSION_MODERATE_CONTENT; return; }
    if (name == "PERMISSION_MANAGE_MEMBERS") { out = ::tokuly::community::v1::Permission::PERMISSION_MANAGE_MEMBERS; return; }
    if (name == "PERMISSION_ANNOUNCE") { out = ::tokuly::community::v1::Permission::PERMISSION_ANNOUNCE; return; }
    if (name == "PERMISSION_REVEAL_AUTHOR") { out = ::tokuly::community::v1::Permission::PERMISSION_REVEAL_AUTHOR; return; }
    if (name == "PERMISSION_VIEW_MODERATION_LOG") { out = ::tokuly::community::v1::Permission::PERMISSION_VIEW_MODERATION_LOG; return; }
    if (name == "PERMISSION_MANAGE_SAFETY") { out = ::tokuly::community::v1::Permission::PERMISSION_MANAGE_SAFETY; return; }
    if (name == "PERMISSION_MANAGE_CHANNELS") { out = ::tokuly::community::v1::Permission::PERMISSION_MANAGE_CHANNELS; return; }
    if (name == "PERMISSION_MANAGE_COMMUNITY") { out = ::tokuly::community::v1::Permission::PERMISSION_MANAGE_COMMUNITY; return; }
    if (name == "PERMISSION_MANAGE_ROLES") { out = ::tokuly::community::v1::Permission::PERMISSION_MANAGE_ROLES; return; }
    if (name == "PERMISSION_TRANSFER_OWNERSHIP") { out = ::tokuly::community::v1::Permission::PERMISSION_TRANSFER_OWNERSHIP; return; }
    if (name == "PERMISSION_DELETE_COMMUNITY") { out = ::tokuly::community::v1::Permission::PERMISSION_DELETE_COMMUNITY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::Permission>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::PostState value) {
  switch (value) {
    case ::tokuly::community::v1::PostState::POST_STATE_UNSPECIFIED: return ::tokuly::Json("POST_STATE_UNSPECIFIED");
    case ::tokuly::community::v1::PostState::POST_STATE_VISIBLE: return ::tokuly::Json("POST_STATE_VISIBLE");
    case ::tokuly::community::v1::PostState::POST_STATE_HIDDEN: return ::tokuly::Json("POST_STATE_HIDDEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POST_STATE_UNSPECIFIED") { out = ::tokuly::community::v1::PostState::POST_STATE_UNSPECIFIED; return; }
    if (name == "POST_STATE_VISIBLE") { out = ::tokuly::community::v1::PostState::POST_STATE_VISIBLE; return; }
    if (name == "POST_STATE_HIDDEN") { out = ::tokuly::community::v1::PostState::POST_STATE_HIDDEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::PostState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::PostingPolicy value) {
  switch (value) {
    case ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_UNSPECIFIED: return ::tokuly::Json("POSTING_POLICY_UNSPECIFIED");
    case ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_EVERYONE: return ::tokuly::Json("POSTING_POLICY_EVERYONE");
    case ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_MODERATORS: return ::tokuly::Json("POSTING_POLICY_MODERATORS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostingPolicy& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POSTING_POLICY_UNSPECIFIED") { out = ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_UNSPECIFIED; return; }
    if (name == "POSTING_POLICY_EVERYONE") { out = ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_EVERYONE; return; }
    if (name == "POSTING_POLICY_MODERATORS") { out = ::tokuly::community::v1::PostingPolicy::POSTING_POLICY_MODERATORS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::PostingPolicy>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ReviewDecision value) {
  switch (value) {
    case ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_UNSPECIFIED: return ::tokuly::Json("REVIEW_DECISION_UNSPECIFIED");
    case ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_RESTORE: return ::tokuly::Json("REVIEW_DECISION_RESTORE");
    case ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_REMOVE: return ::tokuly::Json("REVIEW_DECISION_REMOVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewDecision& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REVIEW_DECISION_UNSPECIFIED") { out = ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_UNSPECIFIED; return; }
    if (name == "REVIEW_DECISION_RESTORE") { out = ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_RESTORE; return; }
    if (name == "REVIEW_DECISION_REMOVE") { out = ::tokuly::community::v1::ReviewDecision::REVIEW_DECISION_REMOVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::ReviewDecision>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::RsvpAnswer value) {
  switch (value) {
    case ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_UNSPECIFIED: return ::tokuly::Json("RSVP_ANSWER_UNSPECIFIED");
    case ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_GOING: return ::tokuly::Json("RSVP_ANSWER_GOING");
    case ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_INTERESTED: return ::tokuly::Json("RSVP_ANSWER_INTERESTED");
    case ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_NOT_GOING: return ::tokuly::Json("RSVP_ANSWER_NOT_GOING");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpAnswer& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RSVP_ANSWER_UNSPECIFIED") { out = ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_UNSPECIFIED; return; }
    if (name == "RSVP_ANSWER_GOING") { out = ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_GOING; return; }
    if (name == "RSVP_ANSWER_INTERESTED") { out = ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_INTERESTED; return; }
    if (name == "RSVP_ANSWER_NOT_GOING") { out = ::tokuly::community::v1::RsvpAnswer::RSVP_ANSWER_NOT_GOING; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::RsvpAnswer>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::ThreadSort value) {
  switch (value) {
    case ::tokuly::community::v1::ThreadSort::THREAD_SORT_UNSPECIFIED: return ::tokuly::Json("THREAD_SORT_UNSPECIFIED");
    case ::tokuly::community::v1::ThreadSort::THREAD_SORT_HOT: return ::tokuly::Json("THREAD_SORT_HOT");
    case ::tokuly::community::v1::ThreadSort::THREAD_SORT_NEW: return ::tokuly::Json("THREAD_SORT_NEW");
    case ::tokuly::community::v1::ThreadSort::THREAD_SORT_TOP: return ::tokuly::Json("THREAD_SORT_TOP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "THREAD_SORT_UNSPECIFIED") { out = ::tokuly::community::v1::ThreadSort::THREAD_SORT_UNSPECIFIED; return; }
    if (name == "THREAD_SORT_HOT") { out = ::tokuly::community::v1::ThreadSort::THREAD_SORT_HOT; return; }
    if (name == "THREAD_SORT_NEW") { out = ::tokuly::community::v1::ThreadSort::THREAD_SORT_NEW; return; }
    if (name == "THREAD_SORT_TOP") { out = ::tokuly::community::v1::ThreadSort::THREAD_SORT_TOP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::ThreadSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::community::v1::TopWindow value) {
  switch (value) {
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_UNSPECIFIED: return ::tokuly::Json("TOP_WINDOW_UNSPECIFIED");
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_DAY: return ::tokuly::Json("TOP_WINDOW_DAY");
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_WEEK: return ::tokuly::Json("TOP_WINDOW_WEEK");
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_MONTH: return ::tokuly::Json("TOP_WINDOW_MONTH");
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_YEAR: return ::tokuly::Json("TOP_WINDOW_YEAR");
    case ::tokuly::community::v1::TopWindow::TOP_WINDOW_ALL: return ::tokuly::Json("TOP_WINDOW_ALL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TopWindow& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TOP_WINDOW_UNSPECIFIED") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_UNSPECIFIED; return; }
    if (name == "TOP_WINDOW_DAY") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_DAY; return; }
    if (name == "TOP_WINDOW_WEEK") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_WEEK; return; }
    if (name == "TOP_WINDOW_MONTH") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_MONTH; return; }
    if (name == "TOP_WINDOW_YEAR") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_YEAR; return; }
    if (name == "TOP_WINDOW_ALL") { out = ::tokuly::community::v1::TopWindow::TOP_WINDOW_ALL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::community::v1::TopWindow>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Attendee& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.responded_at.seconds != 0 || value.responded_at.nanos != 0) obj["respondedAt"] = toJsonValue(value.responded_at);
  if (value.checked_in_at.seconds != 0 || value.checked_in_at.nanos != 0) obj["checkedInAt"] = toJsonValue(value.checked_in_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Attendee& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("respondedAt")) fromJsonValue(json["respondedAt"], out.responded_at);
  if (json.contains("checkedInAt")) fromJsonValue(json["checkedInAt"], out.checked_in_at);
}
inline bool operator==(const ::tokuly::community::v1::Attendee& a, const ::tokuly::community::v1::Attendee& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Attendee& a, const ::tokuly::community::v1::Attendee& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::AuthorRevealed& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::AuthorRevealed& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::AuthorRevealed& a, const ::tokuly::community::v1::AuthorRevealed& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::AuthorRevealed& a, const ::tokuly::community::v1::AuthorRevealed& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Ban& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.banned_by) obj["bannedBy"] = toJsonValue(*value.banned_by);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Ban& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("bannedBy")) fromJsonValue(json["bannedBy"], out.banned_by);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::community::v1::Ban& a, const ::tokuly::community::v1::Ban& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Ban& a, const ::tokuly::community::v1::Ban& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::BanMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::BanMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::community::v1::BanMemberRequest& a, const ::tokuly::community::v1::BanMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::BanMemberRequest& a, const ::tokuly::community::v1::BanMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::BanMemberResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.ban) obj["ban"] = toJsonValue(*value.ban);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::BanMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ban")) fromJsonValue(json["ban"], out.ban);
}
inline bool operator==(const ::tokuly::community::v1::BanMemberResponse& a, const ::tokuly::community::v1::BanMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::BanMemberResponse& a, const ::tokuly::community::v1::BanMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.organizer) obj["organizer"] = toJsonValue(*value.organizer);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (value.online != 0) obj["online"] = toJsonValue(value.online);
  if (!value.online_url.empty()) obj["onlineUrl"] = toJsonValue(value.online_url);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (value.capacity != 0) obj["capacity"] = toJsonValue(value.capacity);
  if (value.going_count != 0) obj["goingCount"] = toJsonValue(value.going_count);
  if (value.waitlist_count != 0) obj["waitlistCount"] = toJsonValue(value.waitlist_count);
  if (value.interested_count != 0) obj["interestedCount"] = toJsonValue(value.interested_count);
  if (value.attended_count != 0) obj["attendedCount"] = toJsonValue(value.attended_count);
  if (value.cancelled != 0) obj["cancelled"] = toJsonValue(value.cancelled);
  if (!value.cancel_reason.empty()) obj["cancelReason"] = toJsonValue(value.cancel_reason);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("organizer")) fromJsonValue(json["organizer"], out.organizer);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("onlineUrl")) fromJsonValue(json["onlineUrl"], out.online_url);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
  if (json.contains("goingCount")) fromJsonValue(json["goingCount"], out.going_count);
  if (json.contains("waitlistCount")) fromJsonValue(json["waitlistCount"], out.waitlist_count);
  if (json.contains("interestedCount")) fromJsonValue(json["interestedCount"], out.interested_count);
  if (json.contains("attendedCount")) fromJsonValue(json["attendedCount"], out.attended_count);
  if (json.contains("cancelled")) fromJsonValue(json["cancelled"], out.cancelled);
  if (json.contains("cancelReason")) fromJsonValue(json["cancelReason"], out.cancel_reason);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::community::v1::CalendarEvent& a, const ::tokuly::community::v1::CalendarEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CalendarEvent& a, const ::tokuly::community::v1::CalendarEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEventChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEventChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::CalendarEventChanged& a, const ::tokuly::community::v1::CalendarEventChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CalendarEventChanged& a, const ::tokuly::community::v1::CalendarEventChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CalendarEventViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.waitlist_position != 0) obj["waitlistPosition"] = toJsonValue(value.waitlist_position);
  if (value.checked_in_at.seconds != 0 || value.checked_in_at.nanos != 0) obj["checkedInAt"] = toJsonValue(value.checked_in_at);
  if (value.can_manage != 0) obj["canManage"] = toJsonValue(value.can_manage);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CalendarEventViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("waitlistPosition")) fromJsonValue(json["waitlistPosition"], out.waitlist_position);
  if (json.contains("checkedInAt")) fromJsonValue(json["checkedInAt"], out.checked_in_at);
  if (json.contains("canManage")) fromJsonValue(json["canManage"], out.can_manage);
}
inline bool operator==(const ::tokuly::community::v1::CalendarEventViewer& a, const ::tokuly::community::v1::CalendarEventViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CalendarEventViewer& a, const ::tokuly::community::v1::CalendarEventViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelEventRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelEventRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::CancelEventRequest& a, const ::tokuly::community::v1::CancelEventRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CancelEventRequest& a, const ::tokuly::community::v1::CancelEventRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelEventResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelEventResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::CancelEventResponse& a, const ::tokuly::community::v1::CancelEventResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CancelEventResponse& a, const ::tokuly::community::v1::CancelEventResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelJoinRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelJoinRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::CancelJoinRequestRequest& a, const ::tokuly::community::v1::CancelJoinRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CancelJoinRequestRequest& a, const ::tokuly::community::v1::CancelJoinRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CancelJoinRequestResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CancelJoinRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::CancelJoinRequestResponse& a, const ::tokuly::community::v1::CancelJoinRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CancelJoinRequestResponse& a, const ::tokuly::community::v1::CancelJoinRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Channel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.position != 0) obj["position"] = toJsonValue(value.position);
  if (static_cast<int32_t>(value.posting) != 0) obj["posting"] = toJsonValue(value.posting);
  if (value.anonymous != 0) obj["anonymous"] = toJsonValue(value.anonymous);
  if (value.slow_mode_seconds != 0) obj["slowModeSeconds"] = toJsonValue(value.slow_mode_seconds);
  if (value.thread_count != 0) obj["threadCount"] = toJsonValue(value.thread_count);
  if (value.last_activity_at.seconds != 0 || value.last_activity_at.nanos != 0) obj["lastActivityAt"] = toJsonValue(value.last_activity_at);
  if (value.has_unread != 0) obj["hasUnread"] = toJsonValue(value.has_unread);
  if (value.can_post != 0) obj["canPost"] = toJsonValue(value.can_post);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Channel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("posting")) fromJsonValue(json["posting"], out.posting);
  if (json.contains("anonymous")) fromJsonValue(json["anonymous"], out.anonymous);
  if (json.contains("slowModeSeconds")) fromJsonValue(json["slowModeSeconds"], out.slow_mode_seconds);
  if (json.contains("threadCount")) fromJsonValue(json["threadCount"], out.thread_count);
  if (json.contains("lastActivityAt")) fromJsonValue(json["lastActivityAt"], out.last_activity_at);
  if (json.contains("hasUnread")) fromJsonValue(json["hasUnread"], out.has_unread);
  if (json.contains("canPost")) fromJsonValue(json["canPost"], out.can_post);
}
inline bool operator==(const ::tokuly::community::v1::Channel& a, const ::tokuly::community::v1::Channel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Channel& a, const ::tokuly::community::v1::Channel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ChannelsChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ChannelsChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::ChannelsChanged& a, const ::tokuly::community::v1::ChannelsChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ChannelsChanged& a, const ::tokuly::community::v1::ChannelsChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckHandleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckHandleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
}
inline bool operator==(const ::tokuly::community::v1::CheckHandleRequest& a, const ::tokuly::community::v1::CheckHandleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckHandleRequest& a, const ::tokuly::community::v1::CheckHandleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckHandleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.normalized.empty()) obj["normalized"] = toJsonValue(value.normalized);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckHandleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("normalized")) fromJsonValue(json["normalized"], out.normalized);
}
inline bool operator==(const ::tokuly::community::v1::CheckHandleResponse& a, const ::tokuly::community::v1::CheckHandleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckHandleResponse& a, const ::tokuly::community::v1::CheckHandleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInAttendeeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInAttendeeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::CheckInAttendeeRequest& a, const ::tokuly::community::v1::CheckInAttendeeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckInAttendeeRequest& a, const ::tokuly::community::v1::CheckInAttendeeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInAttendeeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.attendee) obj["attendee"] = toJsonValue(*value.attendee);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInAttendeeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("attendee")) fromJsonValue(json["attendee"], out.attendee);
}
inline bool operator==(const ::tokuly::community::v1::CheckInAttendeeResponse& a, const ::tokuly::community::v1::CheckInAttendeeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckInAttendeeResponse& a, const ::tokuly::community::v1::CheckInAttendeeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::community::v1::CheckInRequest& a, const ::tokuly::community::v1::CheckInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckInRequest& a, const ::tokuly::community::v1::CheckInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CheckInResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CheckInResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::CheckInResponse& a, const ::tokuly::community::v1::CheckInResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CheckInResponse& a, const ::tokuly::community::v1::CheckInResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClearTimeoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClearTimeoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::ClearTimeoutRequest& a, const ::tokuly::community::v1::ClearTimeoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ClearTimeoutRequest& a, const ::tokuly::community::v1::ClearTimeoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClearTimeoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClearTimeoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::community::v1::ClearTimeoutResponse& a, const ::tokuly::community::v1::ClearTimeoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ClearTimeoutResponse& a, const ::tokuly::community::v1::ClearTimeoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClosePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClosePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
}
inline bool operator==(const ::tokuly::community::v1::ClosePollRequest& a, const ::tokuly::community::v1::ClosePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ClosePollRequest& a, const ::tokuly::community::v1::ClosePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ClosePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ClosePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::community::v1::ClosePollResponse& a, const ::tokuly::community::v1::ClosePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ClosePollResponse& a, const ::tokuly::community::v1::ClosePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Community& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (value.banner) obj["banner"] = toJsonValue(*value.banner);
  if (!value.rules.empty()) obj["rules"] = toJsonValue(value.rules);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.school_name.empty()) obj["schoolName"] = toJsonValue(value.school_name);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.thread_count != 0) obj["threadCount"] = toJsonValue(value.thread_count);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.join_questions.empty()) obj["joinQuestions"] = toJsonValue(value.join_questions);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_activity_at.seconds != 0 || value.last_activity_at.nanos != 0) obj["lastActivityAt"] = toJsonValue(value.last_activity_at);
  if (value.max_members != 0) obj["maxMembers"] = toJsonValue(value.max_members);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Community& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("banner")) fromJsonValue(json["banner"], out.banner);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("threadCount")) fromJsonValue(json["threadCount"], out.thread_count);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("joinQuestions")) fromJsonValue(json["joinQuestions"], out.join_questions);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastActivityAt")) fromJsonValue(json["lastActivityAt"], out.last_activity_at);
  if (json.contains("maxMembers")) fromJsonValue(json["maxMembers"], out.max_members);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::community::v1::Community& a, const ::tokuly::community::v1::Community& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Community& a, const ::tokuly::community::v1::Community& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.deleted != 0) obj["deleted"] = toJsonValue(value.deleted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("deleted")) fromJsonValue(json["deleted"], out.deleted);
}
inline bool operator==(const ::tokuly::community::v1::CommunityChanged& a, const ::tokuly::community::v1::CommunityChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CommunityChanged& a, const ::tokuly::community::v1::CommunityChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_thread_created>(&value.event)) {
    if (alt->value) obj["threadCreated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_thread_updated>(&value.event)) {
    if (alt->value) obj["threadUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_thread_removed>(&value.event)) {
    if (alt->value) obj["threadRemoved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_reply_created>(&value.event)) {
    if (alt->value) obj["replyCreated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_reply_updated>(&value.event)) {
    if (alt->value) obj["replyUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_reply_removed>(&value.event)) {
    if (alt->value) obj["replyRemoved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_thread_counts_changed>(&value.event)) {
    if (alt->value) obj["threadCountsChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_channels_changed>(&value.event)) {
    if (alt->value) obj["channelsChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_calendar_event_changed>(&value.event)) {
    if (alt->value) obj["calendarEventChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_community_changed>(&value.event)) {
    if (alt->value) obj["communityChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_membership_changed>(&value.event)) {
    if (alt->value) obj["membershipChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_staff_queue_changed>(&value.event)) {
    if (alt->value) obj["staffQueueChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::CommunityEvent::Oneof_event_author_revealed>(&value.event)) {
    if (alt->value) obj["authorRevealed"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadCreated")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ThreadCreated>();
    fromJsonValue(json["threadCreated"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_thread_created{std::move(tmp)};
  }
  if (json.contains("threadUpdated")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ThreadUpdated>();
    fromJsonValue(json["threadUpdated"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_thread_updated{std::move(tmp)};
  }
  if (json.contains("threadRemoved")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ThreadRemoved>();
    fromJsonValue(json["threadRemoved"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_thread_removed{std::move(tmp)};
  }
  if (json.contains("replyCreated")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ReplyCreated>();
    fromJsonValue(json["replyCreated"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_reply_created{std::move(tmp)};
  }
  if (json.contains("replyUpdated")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ReplyUpdated>();
    fromJsonValue(json["replyUpdated"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_reply_updated{std::move(tmp)};
  }
  if (json.contains("replyRemoved")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ReplyRemoved>();
    fromJsonValue(json["replyRemoved"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_reply_removed{std::move(tmp)};
  }
  if (json.contains("threadCountsChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ThreadCountsChanged>();
    fromJsonValue(json["threadCountsChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_thread_counts_changed{std::move(tmp)};
  }
  if (json.contains("channelsChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::ChannelsChanged>();
    fromJsonValue(json["channelsChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_channels_changed{std::move(tmp)};
  }
  if (json.contains("calendarEventChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::CalendarEventChanged>();
    fromJsonValue(json["calendarEventChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_calendar_event_changed{std::move(tmp)};
  }
  if (json.contains("communityChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::CommunityChanged>();
    fromJsonValue(json["communityChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_community_changed{std::move(tmp)};
  }
  if (json.contains("membershipChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::MembershipChanged>();
    fromJsonValue(json["membershipChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_membership_changed{std::move(tmp)};
  }
  if (json.contains("staffQueueChanged")) {
    auto tmp = std::make_unique<::tokuly::community::v1::StaffQueueChanged>();
    fromJsonValue(json["staffQueueChanged"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_staff_queue_changed{std::move(tmp)};
  }
  if (json.contains("authorRevealed")) {
    auto tmp = std::make_unique<::tokuly::community::v1::AuthorRevealed>();
    fromJsonValue(json["authorRevealed"], *tmp);
    out.event = ::tokuly::community::v1::CommunityEvent::Oneof_event_author_revealed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::community::v1::CommunityEvent& a, const ::tokuly::community::v1::CommunityEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CommunityEvent& a, const ::tokuly::community::v1::CommunityEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunitySettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.members_can_invite != 0) obj["membersCanInvite"] = toJsonValue(value.members_can_invite);
  if (value.members_can_create_events != 0) obj["membersCanCreateEvents"] = toJsonValue(value.members_can_create_events);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunitySettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("membersCanInvite")) fromJsonValue(json["membersCanInvite"], out.members_can_invite);
  if (json.contains("membersCanCreateEvents")) fromJsonValue(json["membersCanCreateEvents"], out.members_can_create_events);
}
inline bool operator==(const ::tokuly::community::v1::CommunitySettings& a, const ::tokuly::community::v1::CommunitySettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CommunitySettings& a, const ::tokuly::community::v1::CommunitySettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CommunityViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (!value.permissions.empty()) obj["permissions"] = toJsonValue(value.permissions);
  if (static_cast<int32_t>(value.notification_level) != 0) obj["notificationLevel"] = toJsonValue(value.notification_level);
  if (value.show_on_profile != 0) obj["showOnProfile"] = toJsonValue(value.show_on_profile);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.timeout_until.seconds != 0 || value.timeout_until.nanos != 0) obj["timeoutUntil"] = toJsonValue(value.timeout_until);
  if (value.has_unread != 0) obj["hasUnread"] = toJsonValue(value.has_unread);
  if (value.pending_request_count != 0) obj["pendingRequestCount"] = toJsonValue(value.pending_request_count);
  if (value.review_queue_count != 0) obj["reviewQueueCount"] = toJsonValue(value.review_queue_count);
  if (!value.ban_reason.empty()) obj["banReason"] = toJsonValue(value.ban_reason);
  if (value.ban_expires_at.seconds != 0 || value.ban_expires_at.nanos != 0) obj["banExpiresAt"] = toJsonValue(value.ban_expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CommunityViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("permissions")) fromJsonValue(json["permissions"], out.permissions);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("timeoutUntil")) fromJsonValue(json["timeoutUntil"], out.timeout_until);
  if (json.contains("hasUnread")) fromJsonValue(json["hasUnread"], out.has_unread);
  if (json.contains("pendingRequestCount")) fromJsonValue(json["pendingRequestCount"], out.pending_request_count);
  if (json.contains("reviewQueueCount")) fromJsonValue(json["reviewQueueCount"], out.review_queue_count);
  if (json.contains("banReason")) fromJsonValue(json["banReason"], out.ban_reason);
  if (json.contains("banExpiresAt")) fromJsonValue(json["banExpiresAt"], out.ban_expires_at);
}
inline bool operator==(const ::tokuly::community::v1::CommunityViewer& a, const ::tokuly::community::v1::CommunityViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CommunityViewer& a, const ::tokuly::community::v1::CommunityViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ContentRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::community::v1::ContentRef::Oneof_content_thread_id>(&value.content)) {
    obj["threadId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::ContentRef::Oneof_content_reply_id>(&value.content)) {
    obj["replyId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::ContentRef::Oneof_content_event_id>(&value.content)) {
    obj["eventId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ContentRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) {
    ::tokuly::community::v1::ContentRef::Oneof_content_thread_id alt;
    fromJsonValue(json["threadId"], alt.value);
    out.content = std::move(alt);
  }
  if (json.contains("replyId")) {
    ::tokuly::community::v1::ContentRef::Oneof_content_reply_id alt;
    fromJsonValue(json["replyId"], alt.value);
    out.content = std::move(alt);
  }
  if (json.contains("eventId")) {
    ::tokuly::community::v1::ContentRef::Oneof_content_event_id alt;
    fromJsonValue(json["eventId"], alt.value);
    out.content = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::community::v1::ContentRef& a, const ::tokuly::community::v1::ContentRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ContentRef& a, const ::tokuly::community::v1::ContentRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ContentRevision& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (value.replaced_at.seconds != 0 || value.replaced_at.nanos != 0) obj["replacedAt"] = toJsonValue(value.replaced_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ContentRevision& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("replacedAt")) fromJsonValue(json["replacedAt"], out.replaced_at);
}
inline bool operator==(const ::tokuly::community::v1::ContentRevision& a, const ::tokuly::community::v1::ContentRevision& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ContentRevision& a, const ::tokuly::community::v1::ContentRevision& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.posting) != 0) obj["posting"] = toJsonValue(value.posting);
  if (value.anonymous != 0) obj["anonymous"] = toJsonValue(value.anonymous);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("posting")) fromJsonValue(json["posting"], out.posting);
  if (json.contains("anonymous")) fromJsonValue(json["anonymous"], out.anonymous);
}
inline bool operator==(const ::tokuly::community::v1::CreateChannelRequest& a, const ::tokuly::community::v1::CreateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateChannelRequest& a, const ::tokuly::community::v1::CreateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::community::v1::CreateChannelResponse& a, const ::tokuly::community::v1::CreateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateChannelResponse& a, const ::tokuly::community::v1::CreateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.rules.empty()) obj["rules"] = toJsonValue(value.rules);
  if (!value.join_questions.empty()) obj["joinQuestions"] = toJsonValue(value.join_questions);
  if (!value.icon_asset_id.empty()) obj["iconAssetId"] = toJsonValue(value.icon_asset_id);
  if (!value.banner_asset_id.empty()) obj["bannerAssetId"] = toJsonValue(value.banner_asset_id);
  if (!value.school_name.empty()) obj["schoolName"] = toJsonValue(value.school_name);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
  if (json.contains("joinQuestions")) fromJsonValue(json["joinQuestions"], out.join_questions);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::community::v1::CreateCommunityRequest& a, const ::tokuly::community::v1::CreateCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateCommunityRequest& a, const ::tokuly::community::v1::CreateCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateCommunityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
}
inline bool operator==(const ::tokuly::community::v1::CreateCommunityResponse& a, const ::tokuly::community::v1::CreateCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateCommunityResponse& a, const ::tokuly::community::v1::CreateCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateEventRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (value.online != 0) obj["online"] = toJsonValue(value.online);
  if (!value.online_url.empty()) obj["onlineUrl"] = toJsonValue(value.online_url);
  if (!value.cover_asset_id.empty()) obj["coverAssetId"] = toJsonValue(value.cover_asset_id);
  if (value.capacity != 0) obj["capacity"] = toJsonValue(value.capacity);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateEventRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("onlineUrl")) fromJsonValue(json["onlineUrl"], out.online_url);
  if (json.contains("coverAssetId")) fromJsonValue(json["coverAssetId"], out.cover_asset_id);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
}
inline bool operator==(const ::tokuly::community::v1::CreateEventRequest& a, const ::tokuly::community::v1::CreateEventRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateEventRequest& a, const ::tokuly::community::v1::CreateEventRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateEventResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateEventResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::CreateEventResponse& a, const ::tokuly::community::v1::CreateEventResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateEventResponse& a, const ::tokuly::community::v1::CreateEventResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.expires_in_seconds != 0) obj["expiresInSeconds"] = toJsonValue(value.expires_in_seconds);
  if (value.max_uses != 0) obj["maxUses"] = toJsonValue(value.max_uses);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("expiresInSeconds")) fromJsonValue(json["expiresInSeconds"], out.expires_in_seconds);
  if (json.contains("maxUses")) fromJsonValue(json["maxUses"], out.max_uses);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::community::v1::CreateInviteRequest& a, const ::tokuly::community::v1::CreateInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateInviteRequest& a, const ::tokuly::community::v1::CreateInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.invite) obj["invite"] = toJsonValue(*value.invite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invite")) fromJsonValue(json["invite"], out.invite);
}
inline bool operator==(const ::tokuly::community::v1::CreateInviteResponse& a, const ::tokuly::community::v1::CreateInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateInviteResponse& a, const ::tokuly::community::v1::CreateInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateReplyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (!value.asset_ids.empty()) obj["assetIds"] = toJsonValue(value.asset_ids);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (!value.reply_to_id.empty()) obj["replyToId"] = toJsonValue(value.reply_to_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateReplyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("assetIds")) fromJsonValue(json["assetIds"], out.asset_ids);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("replyToId")) fromJsonValue(json["replyToId"], out.reply_to_id);
}
inline bool operator==(const ::tokuly::community::v1::CreateReplyRequest& a, const ::tokuly::community::v1::CreateReplyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateReplyRequest& a, const ::tokuly::community::v1::CreateReplyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateReplyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reply) obj["reply"] = toJsonValue(*value.reply);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateReplyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reply")) fromJsonValue(json["reply"], out.reply);
}
inline bool operator==(const ::tokuly::community::v1::CreateReplyResponse& a, const ::tokuly::community::v1::CreateReplyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateReplyResponse& a, const ::tokuly::community::v1::CreateReplyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (!value.asset_ids.empty()) obj["assetIds"] = toJsonValue(value.asset_ids);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("assetIds")) fromJsonValue(json["assetIds"], out.asset_ids);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::community::v1::CreateThreadRequest& a, const ::tokuly::community::v1::CreateThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateThreadRequest& a, const ::tokuly::community::v1::CreateThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::CreateThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::CreateThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::CreateThreadResponse& a, const ::tokuly::community::v1::CreateThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::CreateThreadResponse& a, const ::tokuly::community::v1::CreateThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::community::v1::DeleteChannelRequest& a, const ::tokuly::community::v1::DeleteChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteChannelRequest& a, const ::tokuly::community::v1::DeleteChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteChannelResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::DeleteChannelResponse& a, const ::tokuly::community::v1::DeleteChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteChannelResponse& a, const ::tokuly::community::v1::DeleteChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::DeleteCommunityRequest& a, const ::tokuly::community::v1::DeleteCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteCommunityRequest& a, const ::tokuly::community::v1::DeleteCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteCommunityResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::DeleteCommunityResponse& a, const ::tokuly::community::v1::DeleteCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteCommunityResponse& a, const ::tokuly::community::v1::DeleteCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteEventRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteEventRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
}
inline bool operator==(const ::tokuly::community::v1::DeleteEventRequest& a, const ::tokuly::community::v1::DeleteEventRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteEventRequest& a, const ::tokuly::community::v1::DeleteEventRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteEventResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteEventResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::DeleteEventResponse& a, const ::tokuly::community::v1::DeleteEventResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteEventResponse& a, const ::tokuly::community::v1::DeleteEventResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteReplyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteReplyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::DeleteReplyRequest& a, const ::tokuly::community::v1::DeleteReplyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteReplyRequest& a, const ::tokuly::community::v1::DeleteReplyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteReplyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteReplyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::DeleteReplyResponse& a, const ::tokuly::community::v1::DeleteReplyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteReplyResponse& a, const ::tokuly::community::v1::DeleteReplyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::DeleteThreadRequest& a, const ::tokuly::community::v1::DeleteThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteThreadRequest& a, const ::tokuly::community::v1::DeleteThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::DeleteThreadResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::DeleteThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::DeleteThreadResponse& a, const ::tokuly::community::v1::DeleteThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::DeleteThreadResponse& a, const ::tokuly::community::v1::DeleteThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::EventPlace& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::EventPlace& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
}
inline bool operator==(const ::tokuly::community::v1::EventPlace& a, const ::tokuly::community::v1::EventPlace& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::EventPlace& a, const ::tokuly::community::v1::EventPlace& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::FriendsCommunity& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  if (value.friend_count != 0) obj["friendCount"] = toJsonValue(value.friend_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::FriendsCommunity& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
  if (json.contains("friendCount")) fromJsonValue(json["friendCount"], out.friend_count);
}
inline bool operator==(const ::tokuly::community::v1::FriendsCommunity& a, const ::tokuly::community::v1::FriendsCommunity& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::FriendsCommunity& a, const ::tokuly::community::v1::FriendsCommunity& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCheckInCodeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCheckInCodeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
}
inline bool operator==(const ::tokuly::community::v1::GetCheckInCodeRequest& a, const ::tokuly::community::v1::GetCheckInCodeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetCheckInCodeRequest& a, const ::tokuly::community::v1::GetCheckInCodeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCheckInCodeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCheckInCodeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::community::v1::GetCheckInCodeResponse& a, const ::tokuly::community::v1::GetCheckInCodeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetCheckInCodeResponse& a, const ::tokuly::community::v1::GetCheckInCodeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::GetCommunityRequest& a, const ::tokuly::community::v1::GetCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetCommunityRequest& a, const ::tokuly::community::v1::GetCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetCommunityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
}
inline bool operator==(const ::tokuly::community::v1::GetCommunityResponse& a, const ::tokuly::community::v1::GetCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetCommunityResponse& a, const ::tokuly::community::v1::GetCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetContentHistoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.content) obj["content"] = toJsonValue(*value.content);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetContentHistoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("content")) fromJsonValue(json["content"], out.content);
}
inline bool operator==(const ::tokuly::community::v1::GetContentHistoryRequest& a, const ::tokuly::community::v1::GetContentHistoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetContentHistoryRequest& a, const ::tokuly::community::v1::GetContentHistoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetContentHistoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.removed_at.seconds != 0 || value.removed_at.nanos != 0) obj["removedAt"] = toJsonValue(value.removed_at);
  if (!value.revisions.empty()) obj["revisions"] = toJsonValue(value.revisions);
  if (auto* alt = std::get_if<::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_thread>(&value.current)) {
    if (alt->value) obj["thread"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_reply>(&value.current)) {
    if (alt->value) obj["reply"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_event>(&value.current)) {
    if (alt->value) obj["event"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetContentHistoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("removedAt")) fromJsonValue(json["removedAt"], out.removed_at);
  if (json.contains("revisions")) fromJsonValue(json["revisions"], out.revisions);
  if (json.contains("thread")) {
    auto tmp = std::make_unique<::tokuly::community::v1::Thread>();
    fromJsonValue(json["thread"], *tmp);
    out.current = ::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_thread{std::move(tmp)};
  }
  if (json.contains("reply")) {
    auto tmp = std::make_unique<::tokuly::community::v1::Reply>();
    fromJsonValue(json["reply"], *tmp);
    out.current = ::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_reply{std::move(tmp)};
  }
  if (json.contains("event")) {
    auto tmp = std::make_unique<::tokuly::community::v1::CalendarEvent>();
    fromJsonValue(json["event"], *tmp);
    out.current = ::tokuly::community::v1::GetContentHistoryResponse::Oneof_current_event{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::community::v1::GetContentHistoryResponse& a, const ::tokuly::community::v1::GetContentHistoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetContentHistoryResponse& a, const ::tokuly::community::v1::GetContentHistoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetEventRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetEventRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
}
inline bool operator==(const ::tokuly::community::v1::GetEventRequest& a, const ::tokuly::community::v1::GetEventRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetEventRequest& a, const ::tokuly::community::v1::GetEventRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetEventResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetEventResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::GetEventResponse& a, const ::tokuly::community::v1::GetEventResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetEventResponse& a, const ::tokuly::community::v1::GetEventResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::GetMemberRequest& a, const ::tokuly::community::v1::GetMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetMemberRequest& a, const ::tokuly::community::v1::GetMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetMemberResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::community::v1::GetMemberResponse& a, const ::tokuly::community::v1::GetMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetMemberResponse& a, const ::tokuly::community::v1::GetMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetReplyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetReplyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
}
inline bool operator==(const ::tokuly::community::v1::GetReplyRequest& a, const ::tokuly::community::v1::GetReplyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetReplyRequest& a, const ::tokuly::community::v1::GetReplyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetReplyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reply) obj["reply"] = toJsonValue(*value.reply);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetReplyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reply")) fromJsonValue(json["reply"], out.reply);
}
inline bool operator==(const ::tokuly::community::v1::GetReplyResponse& a, const ::tokuly::community::v1::GetReplyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetReplyResponse& a, const ::tokuly::community::v1::GetReplyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetSafetySettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetSafetySettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::GetSafetySettingsRequest& a, const ::tokuly::community::v1::GetSafetySettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetSafetySettingsRequest& a, const ::tokuly::community::v1::GetSafetySettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetSafetySettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetSafetySettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::community::v1::GetSafetySettingsResponse& a, const ::tokuly::community::v1::GetSafetySettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetSafetySettingsResponse& a, const ::tokuly::community::v1::GetSafetySettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
}
inline bool operator==(const ::tokuly::community::v1::GetThreadRequest& a, const ::tokuly::community::v1::GetThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetThreadRequest& a, const ::tokuly::community::v1::GetThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::GetThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::GetThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::GetThreadResponse& a, const ::tokuly::community::v1::GetThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::GetThreadResponse& a, const ::tokuly::community::v1::GetThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Invite& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.creator) obj["creator"] = toJsonValue(*value.creator);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.max_uses != 0) obj["maxUses"] = toJsonValue(value.max_uses);
  if (value.use_count != 0) obj["useCount"] = toJsonValue(value.use_count);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Invite& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("creator")) fromJsonValue(json["creator"], out.creator);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("maxUses")) fromJsonValue(json["maxUses"], out.max_uses);
  if (json.contains("useCount")) fromJsonValue(json["useCount"], out.use_count);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::community::v1::Invite& a, const ::tokuly::community::v1::Invite& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Invite& a, const ::tokuly::community::v1::Invite& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinAnswer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question.empty()) obj["question"] = toJsonValue(value.question);
  if (!value.answer.empty()) obj["answer"] = toJsonValue(value.answer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinAnswer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
}
inline bool operator==(const ::tokuly::community::v1::JoinAnswer& a, const ::tokuly::community::v1::JoinAnswer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::JoinAnswer& a, const ::tokuly::community::v1::JoinAnswer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.invite_code.empty()) obj["inviteCode"] = toJsonValue(value.invite_code);
  if (!value.answers.empty()) obj["answers"] = toJsonValue(value.answers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("inviteCode")) fromJsonValue(json["inviteCode"], out.invite_code);
  if (json.contains("answers")) fromJsonValue(json["answers"], out.answers);
}
inline bool operator==(const ::tokuly::community::v1::JoinCommunityRequest& a, const ::tokuly::community::v1::JoinCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::JoinCommunityRequest& a, const ::tokuly::community::v1::JoinCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinCommunityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.community) obj["community"] = toJsonValue(*value.community);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
}
inline bool operator==(const ::tokuly::community::v1::JoinCommunityResponse& a, const ::tokuly::community::v1::JoinCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::JoinCommunityResponse& a, const ::tokuly::community::v1::JoinCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::JoinRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.answers.empty()) obj["answers"] = toJsonValue(value.answers);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::JoinRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("answers")) fromJsonValue(json["answers"], out.answers);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::community::v1::JoinRequest& a, const ::tokuly::community::v1::JoinRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::JoinRequest& a, const ::tokuly::community::v1::JoinRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LeaveCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LeaveCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::LeaveCommunityRequest& a, const ::tokuly::community::v1::LeaveCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::LeaveCommunityRequest& a, const ::tokuly::community::v1::LeaveCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LeaveCommunityResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LeaveCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::LeaveCommunityResponse& a, const ::tokuly::community::v1::LeaveCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::LeaveCommunityResponse& a, const ::tokuly::community::v1::LeaveCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAnnouncementsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAnnouncementsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListAnnouncementsRequest& a, const ::tokuly::community::v1::ListAnnouncementsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListAnnouncementsRequest& a, const ::tokuly::community::v1::ListAnnouncementsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAnnouncementsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.threads.empty()) obj["threads"] = toJsonValue(value.threads);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAnnouncementsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threads")) fromJsonValue(json["threads"], out.threads);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListAnnouncementsResponse& a, const ::tokuly::community::v1::ListAnnouncementsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListAnnouncementsResponse& a, const ::tokuly::community::v1::ListAnnouncementsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAttendeesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.checked_in_only != 0) obj["checkedInOnly"] = toJsonValue(value.checked_in_only);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAttendeesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("checkedInOnly")) fromJsonValue(json["checkedInOnly"], out.checked_in_only);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListAttendeesRequest& a, const ::tokuly::community::v1::ListAttendeesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListAttendeesRequest& a, const ::tokuly::community::v1::ListAttendeesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListAttendeesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.attendees.empty()) obj["attendees"] = toJsonValue(value.attendees);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListAttendeesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("attendees")) fromJsonValue(json["attendees"], out.attendees);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListAttendeesResponse& a, const ::tokuly::community::v1::ListAttendeesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListAttendeesResponse& a, const ::tokuly::community::v1::ListAttendeesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListBansRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListBansRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListBansRequest& a, const ::tokuly::community::v1::ListBansRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListBansRequest& a, const ::tokuly::community::v1::ListBansRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListBansResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bans.empty()) obj["bans"] = toJsonValue(value.bans);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListBansResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bans")) fromJsonValue(json["bans"], out.bans);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListBansResponse& a, const ::tokuly::community::v1::ListBansResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListBansResponse& a, const ::tokuly::community::v1::ListBansResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListChannelsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListChannelsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
}
inline bool operator==(const ::tokuly::community::v1::ListChannelsRequest& a, const ::tokuly::community::v1::ListChannelsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListChannelsRequest& a, const ::tokuly::community::v1::ListChannelsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListChannelsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListChannelsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
}
inline bool operator==(const ::tokuly::community::v1::ListChannelsResponse& a, const ::tokuly::community::v1::ListChannelsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListChannelsResponse& a, const ::tokuly::community::v1::ListChannelsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListDirectoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListDirectoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListDirectoryRequest& a, const ::tokuly::community::v1::ListDirectoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListDirectoryRequest& a, const ::tokuly::community::v1::ListDirectoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListDirectoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListDirectoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListDirectoryResponse& a, const ::tokuly::community::v1::ListDirectoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListDirectoryResponse& a, const ::tokuly::community::v1::ListDirectoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListEventsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (value.past != 0) obj["past"] = toJsonValue(value.past);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListEventsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("past")) fromJsonValue(json["past"], out.past);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListEventsRequest& a, const ::tokuly::community::v1::ListEventsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListEventsRequest& a, const ::tokuly::community::v1::ListEventsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListEventsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.events.empty()) obj["events"] = toJsonValue(value.events);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListEventsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("events")) fromJsonValue(json["events"], out.events);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListEventsResponse& a, const ::tokuly::community::v1::ListEventsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListEventsResponse& a, const ::tokuly::community::v1::ListEventsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFollowedThreadsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.unread_only != 0) obj["unreadOnly"] = toJsonValue(value.unread_only);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFollowedThreadsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("unreadOnly")) fromJsonValue(json["unreadOnly"], out.unread_only);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListFollowedThreadsRequest& a, const ::tokuly::community::v1::ListFollowedThreadsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListFollowedThreadsRequest& a, const ::tokuly::community::v1::ListFollowedThreadsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFollowedThreadsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.threads.empty()) obj["threads"] = toJsonValue(value.threads);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFollowedThreadsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threads")) fromJsonValue(json["threads"], out.threads);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListFollowedThreadsResponse& a, const ::tokuly::community::v1::ListFollowedThreadsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListFollowedThreadsResponse& a, const ::tokuly::community::v1::ListFollowedThreadsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFriendsCommunitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& a, const ::tokuly::community::v1::ListFriendsCommunitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& a, const ::tokuly::community::v1::ListFriendsCommunitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListFriendsCommunitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& a, const ::tokuly::community::v1::ListFriendsCommunitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListFriendsCommunitiesResponse& a, const ::tokuly::community::v1::ListFriendsCommunitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListInvitesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListInvitesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListInvitesRequest& a, const ::tokuly::community::v1::ListInvitesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListInvitesRequest& a, const ::tokuly::community::v1::ListInvitesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListInvitesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.invites.empty()) obj["invites"] = toJsonValue(value.invites);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListInvitesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invites")) fromJsonValue(json["invites"], out.invites);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListInvitesResponse& a, const ::tokuly::community::v1::ListInvitesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListInvitesResponse& a, const ::tokuly::community::v1::ListInvitesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListJoinRequestsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListJoinRequestsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListJoinRequestsRequest& a, const ::tokuly::community::v1::ListJoinRequestsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListJoinRequestsRequest& a, const ::tokuly::community::v1::ListJoinRequestsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListJoinRequestsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.requests.empty()) obj["requests"] = toJsonValue(value.requests);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListJoinRequestsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListJoinRequestsResponse& a, const ::tokuly::community::v1::ListJoinRequestsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListJoinRequestsResponse& a, const ::tokuly::community::v1::ListJoinRequestsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListMembersRequest& a, const ::tokuly::community::v1::ListMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMembersRequest& a, const ::tokuly::community::v1::ListMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListMembersResponse& a, const ::tokuly::community::v1::ListMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMembersResponse& a, const ::tokuly::community::v1::ListMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListModerationLogRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (static_cast<int32_t>(value.action) != 0) obj["action"] = toJsonValue(value.action);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListModerationLogRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListModerationLogRequest& a, const ::tokuly::community::v1::ListModerationLogRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListModerationLogRequest& a, const ::tokuly::community::v1::ListModerationLogRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListModerationLogResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListModerationLogResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListModerationLogResponse& a, const ::tokuly::community::v1::ListModerationLogResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListModerationLogResponse& a, const ::tokuly::community::v1::ListModerationLogResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyCommunitiesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyCommunitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListMyCommunitiesRequest& a, const ::tokuly::community::v1::ListMyCommunitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMyCommunitiesRequest& a, const ::tokuly::community::v1::ListMyCommunitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyCommunitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  if (!value.requested.empty()) obj["requested"] = toJsonValue(value.requested);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.max_owned != 0) obj["maxOwned"] = toJsonValue(value.max_owned);
  if (value.owned_count != 0) obj["ownedCount"] = toJsonValue(value.owned_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyCommunitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
  if (json.contains("requested")) fromJsonValue(json["requested"], out.requested);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("maxOwned")) fromJsonValue(json["maxOwned"], out.max_owned);
  if (json.contains("ownedCount")) fromJsonValue(json["ownedCount"], out.owned_count);
}
inline bool operator==(const ::tokuly::community::v1::ListMyCommunitiesResponse& a, const ::tokuly::community::v1::ListMyCommunitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMyCommunitiesResponse& a, const ::tokuly::community::v1::ListMyCommunitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyEventsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyEventsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListMyEventsRequest& a, const ::tokuly::community::v1::ListMyEventsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMyEventsRequest& a, const ::tokuly::community::v1::ListMyEventsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListMyEventsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.events.empty()) obj["events"] = toJsonValue(value.events);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListMyEventsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("events")) fromJsonValue(json["events"], out.events);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListMyEventsResponse& a, const ::tokuly::community::v1::ListMyEventsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListMyEventsResponse& a, const ::tokuly::community::v1::ListMyEventsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListPopularTagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListPopularTagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::community::v1::ListPopularTagsRequest& a, const ::tokuly::community::v1::ListPopularTagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListPopularTagsRequest& a, const ::tokuly::community::v1::ListPopularTagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListPopularTagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListPopularTagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::community::v1::ListPopularTagsResponse& a, const ::tokuly::community::v1::ListPopularTagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListPopularTagsResponse& a, const ::tokuly::community::v1::ListPopularTagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListRepliesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.newest_first != 0) obj["newestFirst"] = toJsonValue(value.newest_first);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListRepliesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("newestFirst")) fromJsonValue(json["newestFirst"], out.newest_first);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListRepliesRequest& a, const ::tokuly::community::v1::ListRepliesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListRepliesRequest& a, const ::tokuly::community::v1::ListRepliesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListRepliesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.replies.empty()) obj["replies"] = toJsonValue(value.replies);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListRepliesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replies")) fromJsonValue(json["replies"], out.replies);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListRepliesResponse& a, const ::tokuly::community::v1::ListRepliesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListRepliesResponse& a, const ::tokuly::community::v1::ListRepliesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListReviewQueueRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListReviewQueueRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListReviewQueueRequest& a, const ::tokuly::community::v1::ListReviewQueueRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListReviewQueueRequest& a, const ::tokuly::community::v1::ListReviewQueueRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListReviewQueueResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListReviewQueueResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListReviewQueueResponse& a, const ::tokuly::community::v1::ListReviewQueueResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListReviewQueueResponse& a, const ::tokuly::community::v1::ListReviewQueueResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListSchoolCommunitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& a, const ::tokuly::community::v1::ListSchoolCommunitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& a, const ::tokuly::community::v1::ListSchoolCommunitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.school_name.empty()) obj["schoolName"] = toJsonValue(value.school_name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListSchoolCommunitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
}
inline bool operator==(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& a, const ::tokuly::community::v1::ListSchoolCommunitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListSchoolCommunitiesResponse& a, const ::tokuly::community::v1::ListSchoolCommunitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListThreadsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (static_cast<int32_t>(value.window) != 0) obj["window"] = toJsonValue(value.window);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListThreadsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("window")) fromJsonValue(json["window"], out.window);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListThreadsRequest& a, const ::tokuly::community::v1::ListThreadsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListThreadsRequest& a, const ::tokuly::community::v1::ListThreadsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListThreadsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pinned.empty()) obj["pinned"] = toJsonValue(value.pinned);
  if (!value.threads.empty()) obj["threads"] = toJsonValue(value.threads);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListThreadsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("threads")) fromJsonValue(json["threads"], out.threads);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListThreadsResponse& a, const ::tokuly::community::v1::ListThreadsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListThreadsResponse& a, const ::tokuly::community::v1::ListThreadsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListTrendingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListTrendingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::community::v1::ListTrendingRequest& a, const ::tokuly::community::v1::ListTrendingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListTrendingRequest& a, const ::tokuly::community::v1::ListTrendingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListTrendingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListTrendingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
}
inline bool operator==(const ::tokuly::community::v1::ListTrendingResponse& a, const ::tokuly::community::v1::ListTrendingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListTrendingResponse& a, const ::tokuly::community::v1::ListTrendingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListUserCommunitiesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListUserCommunitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListUserCommunitiesRequest& a, const ::tokuly::community::v1::ListUserCommunitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListUserCommunitiesRequest& a, const ::tokuly::community::v1::ListUserCommunitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ListUserCommunitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.communities.empty()) obj["communities"] = toJsonValue(value.communities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ListUserCommunitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communities")) fromJsonValue(json["communities"], out.communities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::community::v1::ListUserCommunitiesResponse& a, const ::tokuly::community::v1::ListUserCommunitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ListUserCommunitiesResponse& a, const ::tokuly::community::v1::ListUserCommunitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LockThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.locked != 0) obj["locked"] = toJsonValue(value.locked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LockThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("locked")) fromJsonValue(json["locked"], out.locked);
}
inline bool operator==(const ::tokuly::community::v1::LockThreadRequest& a, const ::tokuly::community::v1::LockThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::LockThreadRequest& a, const ::tokuly::community::v1::LockThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::LockThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::LockThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::LockThreadResponse& a, const ::tokuly::community::v1::LockThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::LockThreadResponse& a, const ::tokuly::community::v1::LockThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MarkReadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::community::v1::MarkReadRequest::Oneof_target_thread_id>(&value.target)) {
    obj["threadId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::MarkReadRequest::Oneof_target_channel_id>(&value.target)) {
    obj["channelId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::MarkReadRequest::Oneof_target_community_id>(&value.target)) {
    obj["communityId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MarkReadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) {
    ::tokuly::community::v1::MarkReadRequest::Oneof_target_thread_id alt;
    fromJsonValue(json["threadId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("channelId")) {
    ::tokuly::community::v1::MarkReadRequest::Oneof_target_channel_id alt;
    fromJsonValue(json["channelId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("communityId")) {
    ::tokuly::community::v1::MarkReadRequest::Oneof_target_community_id alt;
    fromJsonValue(json["communityId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::community::v1::MarkReadRequest& a, const ::tokuly::community::v1::MarkReadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::MarkReadRequest& a, const ::tokuly::community::v1::MarkReadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MarkReadResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MarkReadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::MarkReadResponse& a, const ::tokuly::community::v1::MarkReadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::MarkReadResponse& a, const ::tokuly::community::v1::MarkReadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Member& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.timeout_until.seconds != 0 || value.timeout_until.nanos != 0) obj["timeoutUntil"] = toJsonValue(value.timeout_until);
  if (!value.timeout_reason.empty()) obj["timeoutReason"] = toJsonValue(value.timeout_reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Member& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("timeoutUntil")) fromJsonValue(json["timeoutUntil"], out.timeout_until);
  if (json.contains("timeoutReason")) fromJsonValue(json["timeoutReason"], out.timeout_reason);
}
inline bool operator==(const ::tokuly::community::v1::Member& a, const ::tokuly::community::v1::Member& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Member& a, const ::tokuly::community::v1::Member& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::MembershipChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.timeout_until.seconds != 0 || value.timeout_until.nanos != 0) obj["timeoutUntil"] = toJsonValue(value.timeout_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::MembershipChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("timeoutUntil")) fromJsonValue(json["timeoutUntil"], out.timeout_until);
}
inline bool operator==(const ::tokuly::community::v1::MembershipChanged& a, const ::tokuly::community::v1::MembershipChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::MembershipChanged& a, const ::tokuly::community::v1::MembershipChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Mention& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Mention& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::Mention& a, const ::tokuly::community::v1::Mention& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Mention& a, const ::tokuly::community::v1::Mention& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ModerationLogEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.action) != 0) obj["action"] = toJsonValue(value.action);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (value.site_moderation != 0) obj["siteModeration"] = toJsonValue(value.site_moderation);
  if (value.target_user) obj["targetUser"] = toJsonValue(*value.target_user);
  if (value.target_pseudonym) obj["targetPseudonym"] = toJsonValue(*value.target_pseudonym);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.details.empty()) obj["details"] = toJsonValue(value.details);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationLogEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("siteModeration")) fromJsonValue(json["siteModeration"], out.site_moderation);
  if (json.contains("targetUser")) fromJsonValue(json["targetUser"], out.target_user);
  if (json.contains("targetPseudonym")) fromJsonValue(json["targetPseudonym"], out.target_pseudonym);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("details")) fromJsonValue(json["details"], out.details);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::community::v1::ModerationLogEntry& a, const ::tokuly::community::v1::ModerationLogEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ModerationLogEntry& a, const ::tokuly::community::v1::ModerationLogEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& a, const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& a, const ::tokuly::community::v1::ModerationLogEntry::DetailsEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PinThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PinThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
}
inline bool operator==(const ::tokuly::community::v1::PinThreadRequest& a, const ::tokuly::community::v1::PinThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PinThreadRequest& a, const ::tokuly::community::v1::PinThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PinThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PinThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::PinThreadResponse& a, const ::tokuly::community::v1::PinThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PinThreadResponse& a, const ::tokuly::community::v1::PinThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Poll& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.options.empty()) obj["options"] = toJsonValue(value.options);
  if (value.multiple_choice != 0) obj["multipleChoice"] = toJsonValue(value.multiple_choice);
  if (value.closes_at.seconds != 0 || value.closes_at.nanos != 0) obj["closesAt"] = toJsonValue(value.closes_at);
  if (value.closed != 0) obj["closed"] = toJsonValue(value.closed);
  if (value.voter_count != 0) obj["voterCount"] = toJsonValue(value.voter_count);
  if (value.results_visible != 0) obj["resultsVisible"] = toJsonValue(value.results_visible);
  if (!value.my_option_ids.empty()) obj["myOptionIds"] = toJsonValue(value.my_option_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Poll& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("options")) fromJsonValue(json["options"], out.options);
  if (json.contains("multipleChoice")) fromJsonValue(json["multipleChoice"], out.multiple_choice);
  if (json.contains("closesAt")) fromJsonValue(json["closesAt"], out.closes_at);
  if (json.contains("closed")) fromJsonValue(json["closed"], out.closed);
  if (json.contains("voterCount")) fromJsonValue(json["voterCount"], out.voter_count);
  if (json.contains("resultsVisible")) fromJsonValue(json["resultsVisible"], out.results_visible);
  if (json.contains("myOptionIds")) fromJsonValue(json["myOptionIds"], out.my_option_ids);
}
inline bool operator==(const ::tokuly::community::v1::Poll& a, const ::tokuly::community::v1::Poll& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Poll& a, const ::tokuly::community::v1::Poll& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PollInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.options.empty()) obj["options"] = toJsonValue(value.options);
  if (value.multiple_choice != 0) obj["multipleChoice"] = toJsonValue(value.multiple_choice);
  if (value.closes_at.seconds != 0 || value.closes_at.nanos != 0) obj["closesAt"] = toJsonValue(value.closes_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PollInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("options")) fromJsonValue(json["options"], out.options);
  if (json.contains("multipleChoice")) fromJsonValue(json["multipleChoice"], out.multiple_choice);
  if (json.contains("closesAt")) fromJsonValue(json["closesAt"], out.closes_at);
}
inline bool operator==(const ::tokuly::community::v1::PollInput& a, const ::tokuly::community::v1::PollInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PollInput& a, const ::tokuly::community::v1::PollInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PollOption& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.vote_count != 0) obj["voteCount"] = toJsonValue(value.vote_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PollOption& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("voteCount")) fromJsonValue(json["voteCount"], out.vote_count);
}
inline bool operator==(const ::tokuly::community::v1::PollOption& a, const ::tokuly::community::v1::PollOption& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PollOption& a, const ::tokuly::community::v1::PollOption& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PostRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::community::v1::PostRef::Oneof_post_thread_id>(&value.post)) {
    obj["threadId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::PostRef::Oneof_post_reply_id>(&value.post)) {
    obj["replyId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PostRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) {
    ::tokuly::community::v1::PostRef::Oneof_post_thread_id alt;
    fromJsonValue(json["threadId"], alt.value);
    out.post = std::move(alt);
  }
  if (json.contains("replyId")) {
    ::tokuly::community::v1::PostRef::Oneof_post_reply_id alt;
    fromJsonValue(json["replyId"], alt.value);
    out.post = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::community::v1::PostRef& a, const ::tokuly::community::v1::PostRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PostRef& a, const ::tokuly::community::v1::PostRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PreviewInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.invite_code.empty()) obj["inviteCode"] = toJsonValue(value.invite_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PreviewInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("inviteCode")) fromJsonValue(json["inviteCode"], out.invite_code);
}
inline bool operator==(const ::tokuly::community::v1::PreviewInviteRequest& a, const ::tokuly::community::v1::PreviewInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PreviewInviteRequest& a, const ::tokuly::community::v1::PreviewInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::PreviewInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  if (value.inviter) obj["inviter"] = toJsonValue(*value.inviter);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::PreviewInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
  if (json.contains("inviter")) fromJsonValue(json["inviter"], out.inviter);
}
inline bool operator==(const ::tokuly::community::v1::PreviewInviteResponse& a, const ::tokuly::community::v1::PreviewInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::PreviewInviteResponse& a, const ::tokuly::community::v1::PreviewInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Pseudonym& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Pseudonym& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
}
inline bool operator==(const ::tokuly::community::v1::Pseudonym& a, const ::tokuly::community::v1::Pseudonym& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Pseudonym& a, const ::tokuly::community::v1::Pseudonym& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::QuotedReply& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.pseudonym) obj["pseudonym"] = toJsonValue(*value.pseudonym);
  if (!value.excerpt.empty()) obj["excerpt"] = toJsonValue(value.excerpt);
  if (value.unavailable != 0) obj["unavailable"] = toJsonValue(value.unavailable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::QuotedReply& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("pseudonym")) fromJsonValue(json["pseudonym"], out.pseudonym);
  if (json.contains("excerpt")) fromJsonValue(json["excerpt"], out.excerpt);
  if (json.contains("unavailable")) fromJsonValue(json["unavailable"], out.unavailable);
}
inline bool operator==(const ::tokuly::community::v1::QuotedReply& a, const ::tokuly::community::v1::QuotedReply& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::QuotedReply& a, const ::tokuly::community::v1::QuotedReply& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RemoveMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RemoveMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::RemoveMemberRequest& a, const ::tokuly::community::v1::RemoveMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RemoveMemberRequest& a, const ::tokuly::community::v1::RemoveMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RemoveMemberResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RemoveMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::RemoveMemberResponse& a, const ::tokuly::community::v1::RemoveMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RemoveMemberResponse& a, const ::tokuly::community::v1::RemoveMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReorderChannelsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.channel_ids.empty()) obj["channelIds"] = toJsonValue(value.channel_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReorderChannelsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("channelIds")) fromJsonValue(json["channelIds"], out.channel_ids);
}
inline bool operator==(const ::tokuly::community::v1::ReorderChannelsRequest& a, const ::tokuly::community::v1::ReorderChannelsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReorderChannelsRequest& a, const ::tokuly::community::v1::ReorderChannelsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReorderChannelsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReorderChannelsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
}
inline bool operator==(const ::tokuly::community::v1::ReorderChannelsResponse& a, const ::tokuly::community::v1::ReorderChannelsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReorderChannelsResponse& a, const ::tokuly::community::v1::ReorderChannelsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Reply& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.pseudonym) obj["pseudonym"] = toJsonValue(*value.pseudonym);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (!value.images.empty()) obj["images"] = toJsonValue(value.images);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.reply_to) obj["replyTo"] = toJsonValue(*value.reply_to);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.hidden_reason) != 0) obj["hiddenReason"] = toJsonValue(value.hidden_reason);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.number != 0) obj["number"] = toJsonValue(value.number);
  if (value.by_thread_author != 0) obj["byThreadAuthor"] = toJsonValue(value.by_thread_author);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Reply& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("pseudonym")) fromJsonValue(json["pseudonym"], out.pseudonym);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("images")) fromJsonValue(json["images"], out.images);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("replyTo")) fromJsonValue(json["replyTo"], out.reply_to);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("hiddenReason")) fromJsonValue(json["hiddenReason"], out.hidden_reason);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("number")) fromJsonValue(json["number"], out.number);
  if (json.contains("byThreadAuthor")) fromJsonValue(json["byThreadAuthor"], out.by_thread_author);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::community::v1::Reply& a, const ::tokuly::community::v1::Reply& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Reply& a, const ::tokuly::community::v1::Reply& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyCreated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (value.reply) obj["reply"] = toJsonValue(*value.reply);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyCreated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("reply")) fromJsonValue(json["reply"], out.reply);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
}
inline bool operator==(const ::tokuly::community::v1::ReplyCreated& a, const ::tokuly::community::v1::ReplyCreated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReplyCreated& a, const ::tokuly::community::v1::ReplyCreated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
}
inline bool operator==(const ::tokuly::community::v1::ReplyRemoved& a, const ::tokuly::community::v1::ReplyRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReplyRemoved& a, const ::tokuly::community::v1::ReplyRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (value.reply) obj["reply"] = toJsonValue(*value.reply);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("reply")) fromJsonValue(json["reply"], out.reply);
}
inline bool operator==(const ::tokuly::community::v1::ReplyUpdated& a, const ::tokuly::community::v1::ReplyUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReplyUpdated& a, const ::tokuly::community::v1::ReplyUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReplyViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mine != 0) obj["mine"] = toJsonValue(value.mine);
  if (value.can_edit != 0) obj["canEdit"] = toJsonValue(value.can_edit);
  if (value.can_delete != 0) obj["canDelete"] = toJsonValue(value.can_delete);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReplyViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("canEdit")) fromJsonValue(json["canEdit"], out.can_edit);
  if (json.contains("canDelete")) fromJsonValue(json["canDelete"], out.can_delete);
}
inline bool operator==(const ::tokuly::community::v1::ReplyViewer& a, const ::tokuly::community::v1::ReplyViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReplyViewer& a, const ::tokuly::community::v1::ReplyViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RespondJoinRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  if (value.approve != 0) obj["approve"] = toJsonValue(value.approve);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RespondJoinRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
  if (json.contains("approve")) fromJsonValue(json["approve"], out.approve);
}
inline bool operator==(const ::tokuly::community::v1::RespondJoinRequestRequest& a, const ::tokuly::community::v1::RespondJoinRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RespondJoinRequestRequest& a, const ::tokuly::community::v1::RespondJoinRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RespondJoinRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RespondJoinRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::community::v1::RespondJoinRequestResponse& a, const ::tokuly::community::v1::RespondJoinRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RespondJoinRequestResponse& a, const ::tokuly::community::v1::RespondJoinRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevealAuthorRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.post) obj["post"] = toJsonValue(*value.post);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevealAuthorRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("post")) fromJsonValue(json["post"], out.post);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::RevealAuthorRequest& a, const ::tokuly::community::v1::RevealAuthorRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RevealAuthorRequest& a, const ::tokuly::community::v1::RevealAuthorRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevealAuthorResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevealAuthorResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
}
inline bool operator==(const ::tokuly::community::v1::RevealAuthorResponse& a, const ::tokuly::community::v1::RevealAuthorResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RevealAuthorResponse& a, const ::tokuly::community::v1::RevealAuthorResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  if (value.report_count != 0) obj["reportCount"] = toJsonValue(value.report_count);
  if (value.hidden_at.seconds != 0 || value.hidden_at.nanos != 0) obj["hiddenAt"] = toJsonValue(value.hidden_at);
  if (!value.thread_title.empty()) obj["threadTitle"] = toJsonValue(value.thread_title);
  if (auto* alt = std::get_if<::tokuly::community::v1::ReviewItem::Oneof_post_thread>(&value.post)) {
    if (alt->value) obj["thread"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::community::v1::ReviewItem::Oneof_post_reply>(&value.post)) {
    if (alt->value) obj["reply"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("reportCount")) fromJsonValue(json["reportCount"], out.report_count);
  if (json.contains("hiddenAt")) fromJsonValue(json["hiddenAt"], out.hidden_at);
  if (json.contains("threadTitle")) fromJsonValue(json["threadTitle"], out.thread_title);
  if (json.contains("thread")) {
    auto tmp = std::make_unique<::tokuly::community::v1::Thread>();
    fromJsonValue(json["thread"], *tmp);
    out.post = ::tokuly::community::v1::ReviewItem::Oneof_post_thread{std::move(tmp)};
  }
  if (json.contains("reply")) {
    auto tmp = std::make_unique<::tokuly::community::v1::Reply>();
    fromJsonValue(json["reply"], *tmp);
    out.post = ::tokuly::community::v1::ReviewItem::Oneof_post_reply{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::community::v1::ReviewItem& a, const ::tokuly::community::v1::ReviewItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReviewItem& a, const ::tokuly::community::v1::ReviewItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewPostRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.post) obj["post"] = toJsonValue(*value.post);
  if (static_cast<int32_t>(value.decision) != 0) obj["decision"] = toJsonValue(value.decision);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewPostRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("post")) fromJsonValue(json["post"], out.post);
  if (json.contains("decision")) fromJsonValue(json["decision"], out.decision);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::ReviewPostRequest& a, const ::tokuly::community::v1::ReviewPostRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReviewPostRequest& a, const ::tokuly::community::v1::ReviewPostRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ReviewPostResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ReviewPostResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::ReviewPostResponse& a, const ::tokuly::community::v1::ReviewPostResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ReviewPostResponse& a, const ::tokuly::community::v1::ReviewPostResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevokeInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.invite_id.empty()) obj["inviteId"] = toJsonValue(value.invite_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevokeInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("inviteId")) fromJsonValue(json["inviteId"], out.invite_id);
}
inline bool operator==(const ::tokuly::community::v1::RevokeInviteRequest& a, const ::tokuly::community::v1::RevokeInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RevokeInviteRequest& a, const ::tokuly::community::v1::RevokeInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RevokeInviteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RevokeInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::RevokeInviteResponse& a, const ::tokuly::community::v1::RevokeInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RevokeInviteResponse& a, const ::tokuly::community::v1::RevokeInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RsvpRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (static_cast<int32_t>(value.answer) != 0) obj["answer"] = toJsonValue(value.answer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
}
inline bool operator==(const ::tokuly::community::v1::RsvpRequest& a, const ::tokuly::community::v1::RsvpRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RsvpRequest& a, const ::tokuly::community::v1::RsvpRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RsvpResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RsvpResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::RsvpResponse& a, const ::tokuly::community::v1::RsvpResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RsvpResponse& a, const ::tokuly::community::v1::RsvpResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Rule& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Rule& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
}
inline bool operator==(const ::tokuly::community::v1::Rule& a, const ::tokuly::community::v1::Rule& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Rule& a, const ::tokuly::community::v1::Rule& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::RuleList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.rules.empty()) obj["rules"] = toJsonValue(value.rules);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::RuleList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
}
inline bool operator==(const ::tokuly::community::v1::RuleList& a, const ::tokuly::community::v1::RuleList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::RuleList& a, const ::tokuly::community::v1::RuleList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SafetySettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.muted_words.empty()) obj["mutedWords"] = toJsonValue(value.muted_words);
  if (value.auto_hide_reports != 0) obj["autoHideReports"] = toJsonValue(value.auto_hide_reports);
  if (value.effective_auto_hide_reports != 0) obj["effectiveAutoHideReports"] = toJsonValue(value.effective_auto_hide_reports);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SafetySettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mutedWords")) fromJsonValue(json["mutedWords"], out.muted_words);
  if (json.contains("autoHideReports")) fromJsonValue(json["autoHideReports"], out.auto_hide_reports);
  if (json.contains("effectiveAutoHideReports")) fromJsonValue(json["effectiveAutoHideReports"], out.effective_auto_hide_reports);
}
inline bool operator==(const ::tokuly::community::v1::SafetySettings& a, const ::tokuly::community::v1::SafetySettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SafetySettings& a, const ::tokuly::community::v1::SafetySettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.announcement != 0) obj["announcement"] = toJsonValue(value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::community::v1::SetAnnouncementRequest& a, const ::tokuly::community::v1::SetAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetAnnouncementRequest& a, const ::tokuly::community::v1::SetAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::SetAnnouncementResponse& a, const ::tokuly::community::v1::SetAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetAnnouncementResponse& a, const ::tokuly::community::v1::SetAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetMemberRoleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetMemberRoleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
}
inline bool operator==(const ::tokuly::community::v1::SetMemberRoleRequest& a, const ::tokuly::community::v1::SetMemberRoleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetMemberRoleRequest& a, const ::tokuly::community::v1::SetMemberRoleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetMemberRoleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetMemberRoleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::community::v1::SetMemberRoleResponse& a, const ::tokuly::community::v1::SetMemberRoleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetMemberRoleResponse& a, const ::tokuly::community::v1::SetMemberRoleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetSlowModeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.seconds != 0) obj["seconds"] = toJsonValue(value.seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetSlowModeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("seconds")) fromJsonValue(json["seconds"], out.seconds);
}
inline bool operator==(const ::tokuly::community::v1::SetSlowModeRequest& a, const ::tokuly::community::v1::SetSlowModeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetSlowModeRequest& a, const ::tokuly::community::v1::SetSlowModeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetSlowModeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetSlowModeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::community::v1::SetSlowModeResponse& a, const ::tokuly::community::v1::SetSlowModeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetSlowModeResponse& a, const ::tokuly::community::v1::SetSlowModeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetThreadFollowRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.following != 0) obj["following"] = toJsonValue(value.following);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetThreadFollowRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
}
inline bool operator==(const ::tokuly::community::v1::SetThreadFollowRequest& a, const ::tokuly::community::v1::SetThreadFollowRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetThreadFollowRequest& a, const ::tokuly::community::v1::SetThreadFollowRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::SetThreadFollowResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.following != 0) obj["following"] = toJsonValue(value.following);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::SetThreadFollowResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
}
inline bool operator==(const ::tokuly::community::v1::SetThreadFollowResponse& a, const ::tokuly::community::v1::SetThreadFollowResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::SetThreadFollowResponse& a, const ::tokuly::community::v1::SetThreadFollowResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::StaffQueueChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.pending_request_count != 0) obj["pendingRequestCount"] = toJsonValue(value.pending_request_count);
  if (value.review_queue_count != 0) obj["reviewQueueCount"] = toJsonValue(value.review_queue_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::StaffQueueChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("pendingRequestCount")) fromJsonValue(json["pendingRequestCount"], out.pending_request_count);
  if (json.contains("reviewQueueCount")) fromJsonValue(json["reviewQueueCount"], out.review_queue_count);
}
inline bool operator==(const ::tokuly::community::v1::StaffQueueChanged& a, const ::tokuly::community::v1::StaffQueueChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::StaffQueueChanged& a, const ::tokuly::community::v1::StaffQueueChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::StringList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.values.empty()) obj["values"] = toJsonValue(value.values);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::StringList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("values")) fromJsonValue(json["values"], out.values);
}
inline bool operator==(const ::tokuly::community::v1::StringList& a, const ::tokuly::community::v1::StringList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::StringList& a, const ::tokuly::community::v1::StringList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TagCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.community_count != 0) obj["communityCount"] = toJsonValue(value.community_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TagCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("communityCount")) fromJsonValue(json["communityCount"], out.community_count);
}
inline bool operator==(const ::tokuly::community::v1::TagCount& a, const ::tokuly::community::v1::TagCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::TagCount& a, const ::tokuly::community::v1::TagCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::Thread& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.pseudonym) obj["pseudonym"] = toJsonValue(*value.pseudonym);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (!value.images.empty()) obj["images"] = toJsonValue(value.images);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.locked != 0) obj["locked"] = toJsonValue(value.locked);
  if (value.announcement != 0) obj["announcement"] = toJsonValue(value.announcement);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.hidden_reason) != 0) obj["hiddenReason"] = toJsonValue(value.hidden_reason);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  if (value.last_activity_at.seconds != 0 || value.last_activity_at.nanos != 0) obj["lastActivityAt"] = toJsonValue(value.last_activity_at);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::Thread& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("pseudonym")) fromJsonValue(json["pseudonym"], out.pseudonym);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("images")) fromJsonValue(json["images"], out.images);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("locked")) fromJsonValue(json["locked"], out.locked);
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("hiddenReason")) fromJsonValue(json["hiddenReason"], out.hidden_reason);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
  if (json.contains("lastActivityAt")) fromJsonValue(json["lastActivityAt"], out.last_activity_at);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::community::v1::Thread& a, const ::tokuly::community::v1::Thread& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::Thread& a, const ::tokuly::community::v1::Thread& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadCountsChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadCountsChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
}
inline bool operator==(const ::tokuly::community::v1::ThreadCountsChanged& a, const ::tokuly::community::v1::ThreadCountsChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ThreadCountsChanged& a, const ::tokuly::community::v1::ThreadCountsChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadCreated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadCreated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::ThreadCreated& a, const ::tokuly::community::v1::ThreadCreated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ThreadCreated& a, const ::tokuly::community::v1::ThreadCreated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
}
inline bool operator==(const ::tokuly::community::v1::ThreadRemoved& a, const ::tokuly::community::v1::ThreadRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ThreadRemoved& a, const ::tokuly::community::v1::ThreadRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::ThreadUpdated& a, const ::tokuly::community::v1::ThreadUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ThreadUpdated& a, const ::tokuly::community::v1::ThreadUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::ThreadViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mine != 0) obj["mine"] = toJsonValue(value.mine);
  if (value.following != 0) obj["following"] = toJsonValue(value.following);
  if (value.unread != 0) obj["unread"] = toJsonValue(value.unread);
  if (value.unread_reply_count != 0) obj["unreadReplyCount"] = toJsonValue(value.unread_reply_count);
  if (value.can_edit != 0) obj["canEdit"] = toJsonValue(value.can_edit);
  if (value.can_delete != 0) obj["canDelete"] = toJsonValue(value.can_delete);
  if (value.can_moderate != 0) obj["canModerate"] = toJsonValue(value.can_moderate);
  if (value.can_reply != 0) obj["canReply"] = toJsonValue(value.can_reply);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::ThreadViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
  if (json.contains("unreadReplyCount")) fromJsonValue(json["unreadReplyCount"], out.unread_reply_count);
  if (json.contains("canEdit")) fromJsonValue(json["canEdit"], out.can_edit);
  if (json.contains("canDelete")) fromJsonValue(json["canDelete"], out.can_delete);
  if (json.contains("canModerate")) fromJsonValue(json["canModerate"], out.can_moderate);
  if (json.contains("canReply")) fromJsonValue(json["canReply"], out.can_reply);
}
inline bool operator==(const ::tokuly::community::v1::ThreadViewer& a, const ::tokuly::community::v1::ThreadViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::ThreadViewer& a, const ::tokuly::community::v1::ThreadViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TimeoutMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TimeoutMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::community::v1::TimeoutMemberRequest& a, const ::tokuly::community::v1::TimeoutMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::TimeoutMemberRequest& a, const ::tokuly::community::v1::TimeoutMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TimeoutMemberResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.member) obj["member"] = toJsonValue(*value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TimeoutMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::community::v1::TimeoutMemberResponse& a, const ::tokuly::community::v1::TimeoutMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::TimeoutMemberResponse& a, const ::tokuly::community::v1::TimeoutMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TransferOwnershipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TransferOwnershipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::TransferOwnershipRequest& a, const ::tokuly::community::v1::TransferOwnershipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::TransferOwnershipRequest& a, const ::tokuly::community::v1::TransferOwnershipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::TransferOwnershipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::TransferOwnershipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
}
inline bool operator==(const ::tokuly::community::v1::TransferOwnershipResponse& a, const ::tokuly::community::v1::TransferOwnershipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::TransferOwnershipResponse& a, const ::tokuly::community::v1::TransferOwnershipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UnbanMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UnbanMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::community::v1::UnbanMemberRequest& a, const ::tokuly::community::v1::UnbanMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UnbanMemberRequest& a, const ::tokuly::community::v1::UnbanMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UnbanMemberResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UnbanMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::community::v1::UnbanMemberResponse& a, const ::tokuly::community::v1::UnbanMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UnbanMemberResponse& a, const ::tokuly::community::v1::UnbanMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.posting) obj["posting"] = toJsonValue(*value.posting);
  if (value.anonymous) obj["anonymous"] = toJsonValue(*value.anonymous);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("posting")) fromJsonValue(json["posting"], out.posting);
  if (json.contains("anonymous")) fromJsonValue(json["anonymous"], out.anonymous);
}
inline bool operator==(const ::tokuly::community::v1::UpdateChannelRequest& a, const ::tokuly::community::v1::UpdateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateChannelRequest& a, const ::tokuly::community::v1::UpdateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::community::v1::UpdateChannelResponse& a, const ::tokuly::community::v1::UpdateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateChannelResponse& a, const ::tokuly::community::v1::UpdateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateCommunityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.handle) obj["handle"] = toJsonValue(*value.handle);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.language) obj["language"] = toJsonValue(*value.language);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  if (value.rules) obj["rules"] = toJsonValue(*value.rules);
  if (value.join_questions) obj["joinQuestions"] = toJsonValue(*value.join_questions);
  if (value.icon_asset_id) obj["iconAssetId"] = toJsonValue(*value.icon_asset_id);
  if (value.banner_asset_id) obj["bannerAssetId"] = toJsonValue(*value.banner_asset_id);
  if (value.school_name) obj["schoolName"] = toJsonValue(*value.school_name);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateCommunityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
  if (json.contains("joinQuestions")) fromJsonValue(json["joinQuestions"], out.join_questions);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::community::v1::UpdateCommunityRequest& a, const ::tokuly::community::v1::UpdateCommunityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateCommunityRequest& a, const ::tokuly::community::v1::UpdateCommunityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateCommunityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.community) obj["community"] = toJsonValue(*value.community);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateCommunityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("community")) fromJsonValue(json["community"], out.community);
}
inline bool operator==(const ::tokuly::community::v1::UpdateCommunityResponse& a, const ::tokuly::community::v1::UpdateCommunityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateCommunityResponse& a, const ::tokuly::community::v1::UpdateCommunityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateEventRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (value.online) obj["online"] = toJsonValue(*value.online);
  if (value.online_url) obj["onlineUrl"] = toJsonValue(*value.online_url);
  if (value.cover_asset_id) obj["coverAssetId"] = toJsonValue(*value.cover_asset_id);
  if (value.capacity) obj["capacity"] = toJsonValue(*value.capacity);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateEventRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("onlineUrl")) fromJsonValue(json["onlineUrl"], out.online_url);
  if (json.contains("coverAssetId")) fromJsonValue(json["coverAssetId"], out.cover_asset_id);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
}
inline bool operator==(const ::tokuly::community::v1::UpdateEventRequest& a, const ::tokuly::community::v1::UpdateEventRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateEventRequest& a, const ::tokuly::community::v1::UpdateEventRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateEventResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.event) obj["event"] = toJsonValue(*value.event);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateEventResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("event")) fromJsonValue(json["event"], out.event);
}
inline bool operator==(const ::tokuly::community::v1::UpdateEventResponse& a, const ::tokuly::community::v1::UpdateEventResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateEventResponse& a, const ::tokuly::community::v1::UpdateEventResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateMembershipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.notification_level) obj["notificationLevel"] = toJsonValue(*value.notification_level);
  if (value.show_on_profile) obj["showOnProfile"] = toJsonValue(*value.show_on_profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateMembershipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
}
inline bool operator==(const ::tokuly::community::v1::UpdateMembershipRequest& a, const ::tokuly::community::v1::UpdateMembershipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateMembershipRequest& a, const ::tokuly::community::v1::UpdateMembershipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateMembershipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateMembershipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::community::v1::UpdateMembershipResponse& a, const ::tokuly::community::v1::UpdateMembershipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateMembershipResponse& a, const ::tokuly::community::v1::UpdateMembershipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateReplyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reply_id.empty()) obj["replyId"] = toJsonValue(value.reply_id);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateReplyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replyId")) fromJsonValue(json["replyId"], out.reply_id);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
}
inline bool operator==(const ::tokuly::community::v1::UpdateReplyRequest& a, const ::tokuly::community::v1::UpdateReplyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateReplyRequest& a, const ::tokuly::community::v1::UpdateReplyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateReplyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reply) obj["reply"] = toJsonValue(*value.reply);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateReplyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reply")) fromJsonValue(json["reply"], out.reply);
}
inline bool operator==(const ::tokuly::community::v1::UpdateReplyResponse& a, const ::tokuly::community::v1::UpdateReplyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateReplyResponse& a, const ::tokuly::community::v1::UpdateReplyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateSafetySettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.community_id.empty()) obj["communityId"] = toJsonValue(value.community_id);
  if (value.muted_words) obj["mutedWords"] = toJsonValue(*value.muted_words);
  if (value.auto_hide_reports) obj["autoHideReports"] = toJsonValue(*value.auto_hide_reports);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateSafetySettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("communityId")) fromJsonValue(json["communityId"], out.community_id);
  if (json.contains("mutedWords")) fromJsonValue(json["mutedWords"], out.muted_words);
  if (json.contains("autoHideReports")) fromJsonValue(json["autoHideReports"], out.auto_hide_reports);
}
inline bool operator==(const ::tokuly::community::v1::UpdateSafetySettingsRequest& a, const ::tokuly::community::v1::UpdateSafetySettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateSafetySettingsRequest& a, const ::tokuly::community::v1::UpdateSafetySettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateSafetySettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateSafetySettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::community::v1::UpdateSafetySettingsResponse& a, const ::tokuly::community::v1::UpdateSafetySettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateSafetySettingsResponse& a, const ::tokuly::community::v1::UpdateSafetySettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::community::v1::UpdateThreadRequest& a, const ::tokuly::community::v1::UpdateThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateThreadRequest& a, const ::tokuly::community::v1::UpdateThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::UpdateThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.thread) obj["thread"] = toJsonValue(*value.thread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::UpdateThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("thread")) fromJsonValue(json["thread"], out.thread);
}
inline bool operator==(const ::tokuly::community::v1::UpdateThreadResponse& a, const ::tokuly::community::v1::UpdateThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::UpdateThreadResponse& a, const ::tokuly::community::v1::UpdateThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::VotePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.thread_id.empty()) obj["threadId"] = toJsonValue(value.thread_id);
  if (!value.option_ids.empty()) obj["optionIds"] = toJsonValue(value.option_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::VotePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("threadId")) fromJsonValue(json["threadId"], out.thread_id);
  if (json.contains("optionIds")) fromJsonValue(json["optionIds"], out.option_ids);
}
inline bool operator==(const ::tokuly::community::v1::VotePollRequest& a, const ::tokuly::community::v1::VotePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::VotePollRequest& a, const ::tokuly::community::v1::VotePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::community::v1::VotePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::community::v1::VotePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::community::v1::VotePollResponse& a, const ::tokuly::community::v1::VotePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::community::v1::VotePollResponse& a, const ::tokuly::community::v1::VotePollResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace community
}  // namespace tokuly

