// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/social/v1/social.proto), generator cpp-generate/1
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
#include "tokuly/generated/types_identity.hpp"

namespace tokuly {
namespace social {
namespace v1 {
struct AckMapReactionsRequest;
struct AckMapReactionsResponse;
struct AddCircleMembersRequest;
struct AddCircleMembersResponse;
struct BlockUserRequest;
struct BlockUserResponse;
struct Bump;
struct BumpRequest;
struct BumpResponse;
struct BuzzEvent;
struct BuzzRequest;
struct BuzzResponse;
struct CancelFollowRequestRequest;
struct CancelFollowRequestResponse;
struct CancelFriendRequestRequest;
struct CancelFriendRequestResponse;
struct Circle;
struct CircleCandidate;
struct CircleMember;
struct ContactMatch;
struct CreateCircleRequest;
struct CreateCircleResponse;
struct DeleteCircleRequest;
struct DeleteCircleResponse;
struct DiscoverNearbyRequest;
struct DiscoverNearbyResponse;
struct DismissFollowSuggestionRequest;
struct DismissFollowSuggestionResponse;
struct DismissSuggestionRequest;
struct DismissSuggestionResponse;
struct FollowEntry;
struct FollowPrefs;
struct FollowRelation;
struct FollowRequest;
struct FollowRequestEntry;
struct FollowResponse;
struct FollowSettings;
struct FollowSuggestion;
struct FollowSummary;
struct Friend;
struct FriendRequest;
struct Friendship;
struct GetCircleRequest;
struct GetCircleResponse;
struct GetFollowSettingsRequest;
struct GetFollowSettingsResponse;
struct GetFollowSummaryRequest;
struct GetFollowSummaryResponse;
struct GetFriendshipRequest;
struct GetFriendshipResponse;
struct GetMapViewsRequest;
struct GetMapViewsResponse;
struct GetMyInviteRequest;
struct GetMyInviteResponse;
struct Invite;
struct KnockEvent;
struct KnockRequest;
struct KnockResponse;
struct ListBestFriendsRequest;
struct ListBestFriendsResponse;
struct ListBlockedUsersRequest;
struct ListBlockedUsersResponse;
struct ListBumpsRequest;
struct ListBumpsResponse;
struct ListCircleCandidatesRequest;
struct ListCircleCandidatesResponse;
struct ListCircleMembersRequest;
struct ListCircleMembersResponse;
struct ListCirclesRequest;
struct ListCirclesResponse;
struct ListFollowRequestsRequest;
struct ListFollowRequestsResponse;
struct ListFollowSuggestionsRequest;
struct ListFollowSuggestionsResponse;
struct ListFollowsRequest;
struct ListFollowsResponse;
struct ListFriendRequestsRequest;
struct ListFriendRequestsResponse;
struct ListFriendsRequest;
struct ListFriendsResponse;
struct ListIntrosRequest;
struct ListIntrosResponse;
struct ListPendingMapReactionsRequest;
struct ListPendingMapReactionsResponse;
struct ListSuggestionsRequest;
struct ListSuggestionsResponse;
struct MapReaction;
struct MapViewEvent;
struct MatchContactsRequest;
struct MatchContactsResponse;
struct NearbyUser;
struct RecordMapViewRequest;
struct RecordMapViewResponse;
struct RemoveCircleMembersRequest;
struct RemoveCircleMembersResponse;
struct RemoveFollowerRequest;
struct RemoveFollowerResponse;
struct RemoveFriendRequest;
struct RemoveFriendResponse;
struct ReorderCirclesRequest;
struct ReorderCirclesResponse;
struct ResetMyInviteRequest;
struct ResetMyInviteResponse;
struct ResolveInviteRequest;
struct ResolveInviteResponse;
struct RespondFollowRequestRequest;
struct RespondFollowRequestResponse;
struct RespondFriendRequestRequest;
struct RespondFriendRequestResponse;
struct SendFriendRequestRequest;
struct SendFriendRequestResponse;
struct SendMapReactionRequest;
struct SendMapReactionResponse;
struct SocialEvent;
struct Suggestion;
struct UnblockUserRequest;
struct UnblockUserResponse;
struct UnfollowRequest;
struct UnfollowResponse;
struct UpdateCircleRequest;
struct UpdateCircleResponse;
struct UpdateFollowPrefsRequest;
struct UpdateFollowPrefsResponse;
struct UpdateFollowSettingsRequest;
struct UpdateFollowSettingsResponse;
struct UpdateFriendPrefsRequest;
struct UpdateFriendPrefsResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class CircleColor : int32_t {
  CIRCLE_COLOR_UNSPECIFIED = 0,
  CIRCLE_COLOR_BRAND = 1,
  CIRCLE_COLOR_LIME = 2,
  CIRCLE_COLOR_SUN = 3,
  CIRCLE_COLOR_SKY = 4,
  CIRCLE_COLOR_PINK = 5,
  CIRCLE_COLOR_MINT = 6,
  CIRCLE_COLOR_CORAL = 7,
};

enum class CircleKind : int32_t {
  CIRCLE_KIND_UNSPECIFIED = 0,
  CIRCLE_KIND_CLOSE_FRIENDS = 1,
  CIRCLE_KIND_CUSTOM = 2,
};

enum class FollowList : int32_t {
  FOLLOW_LIST_UNSPECIFIED = 0,
  FOLLOW_LIST_FOLLOWERS = 1,
  FOLLOW_LIST_FOLLOWING = 2,
  FOLLOW_LIST_MUTUALS = 3,
  FOLLOW_LIST_KNOWN_FOLLOWERS = 4,
};

enum class FollowNotifyLevel : int32_t {
  FOLLOW_NOTIFY_LEVEL_UNSPECIFIED = 0,
  FOLLOW_NOTIFY_LEVEL_NONE = 1,
  FOLLOW_NOTIFY_LEVEL_ALL = 2,
};

enum class FollowRequestDirection : int32_t {
  FOLLOW_REQUEST_DIRECTION_UNSPECIFIED = 0,
  FOLLOW_REQUEST_DIRECTION_INCOMING = 1,
  FOLLOW_REQUEST_DIRECTION_OUTGOING = 2,
};

enum class FollowState : int32_t {
  FOLLOW_STATE_UNSPECIFIED = 0,
  FOLLOW_STATE_NONE = 1,
  FOLLOW_STATE_FOLLOWING = 2,
  FOLLOW_STATE_REQUESTED = 3,
};

enum class FriendRequestDirection : int32_t {
  FRIEND_REQUEST_DIRECTION_UNSPECIFIED = 0,
  FRIEND_REQUEST_DIRECTION_INCOMING = 1,
  FRIEND_REQUEST_DIRECTION_OUTGOING = 2,
};

enum class FriendSource : int32_t {
  FRIEND_SOURCE_UNSPECIFIED = 0,
  FRIEND_SOURCE_HANDLE = 1,
  FRIEND_SOURCE_QR = 2,
  FRIEND_SOURCE_INVITE_LINK = 3,
  FRIEND_SOURCE_NEARBY = 4,
  FRIEND_SOURCE_BUMP = 5,
  FRIEND_SOURCE_SUGGESTION = 6,
  FRIEND_SOURCE_CONTACTS = 7,
  FRIEND_SOURCE_PROFILE = 8,
};

enum class MapReactionKind : int32_t {
  MAP_REACTION_KIND_UNSPECIFIED = 0,
  MAP_REACTION_KIND_HEARTS = 1,
  MAP_REACTION_KIND_EYES = 2,
  MAP_REACTION_KIND_DRINKS = 3,
  MAP_REACTION_KIND_EMOJI = 4,
  MAP_REACTION_KIND_STAMP = 5,
};

struct AckMapReactionsRequest {
  std::vector<std::string> reaction_ids;
};

struct AckMapReactionsResponse {
};

struct AddCircleMembersRequest {
  std::string circle_id{};
  std::vector<std::string> user_ids;
};

struct AddCircleMembersResponse {
  std::unique_ptr<::tokuly::social::v1::Circle> circle;
};

struct BlockUserRequest {
  std::string user_id{};
};

struct BlockUserResponse {
};

struct Bump {
  std::string id{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> participants;
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  std::string place_name{};
  ::tokuly::Timestamp created_at{};
  int32_t pair_count{};
  bool friend_request_created{};
};

struct BumpRequest {
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  double accuracy_meters{};
  ::tokuly::Timestamp shaken_at{};
  double intensity{};
};

struct BumpResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Bump>> bumps;
};

struct BuzzEvent {
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  ::tokuly::Timestamp created_at{};
};

struct BuzzRequest {
  std::string user_id{};
};

struct BuzzResponse {
};

struct CancelFollowRequestRequest {
  std::string request_id{};
};

struct CancelFollowRequestResponse {
};

struct CancelFriendRequestRequest {
  std::string request_id{};
};

struct CancelFriendRequestResponse {
};

struct Circle {
  std::string id{};
  ::tokuly::social::v1::CircleKind kind{};
  std::string name{};
  std::string emoji{};
  ::tokuly::social::v1::CircleColor color{};
  int32_t member_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct CircleCandidate {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  bool friend_{};
  bool follower{};
  bool member{};
};

struct CircleMember {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp added_at{};
  bool friend_{};
  bool follower{};
};

struct ContactMatch {
  std::string contact_hash{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::identity::v1::Relationship relationship{};
};

struct CreateCircleRequest {
  std::string name{};
  std::string emoji{};
  ::tokuly::social::v1::CircleColor color{};
};

struct CreateCircleResponse {
  std::unique_ptr<::tokuly::social::v1::Circle> circle;
};

struct DeleteCircleRequest {
  std::string circle_id{};
};

struct DeleteCircleResponse {
};

struct DiscoverNearbyRequest {
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  double accuracy_meters{};
};

struct DiscoverNearbyResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::NearbyUser>> users;
};

struct DismissFollowSuggestionRequest {
  std::string user_id{};
};

struct DismissFollowSuggestionResponse {
};

struct DismissSuggestionRequest {
  std::string user_id{};
};

struct DismissSuggestionResponse {
};

struct FollowEntry {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp followed_at{};
  std::unique_ptr<::tokuly::social::v1::FollowRelation> relation;
  std::unique_ptr<::tokuly::social::v1::FollowPrefs> prefs;
};

struct FollowPrefs {
  bool muted{};
  ::tokuly::Timestamp muted_until{};
  ::tokuly::social::v1::FollowNotifyLevel notify_level{};
};

struct FollowRelation {
  ::tokuly::social::v1::FollowState following{};
  bool follows_you{};
  bool friends{};
  bool self{};
  bool blocked{};
};

struct FollowRequest {
  struct Oneof_target_user_id { std::string value; };
  struct Oneof_target_handle { std::string value; };
  enum class TargetCase { kNone = 0, kUserId, kHandle };
  std::variant<std::monostate, Oneof_target_user_id, Oneof_target_handle> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_user_id>(target)) return TargetCase::kUserId;
    if (std::holds_alternative<Oneof_target_handle>(target)) return TargetCase::kHandle;
    return TargetCase::kNone;
  }
};

struct FollowRequestEntry {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  std::unique_ptr<::tokuly::common::v1::UserSummary> to;
  ::tokuly::Timestamp created_at{};
  int32_t known_follower_count{};
};

struct FollowResponse {
  ::tokuly::social::v1::FollowState state{};
  std::unique_ptr<::tokuly::social::v1::FollowRequestEntry> request;
};

struct FollowSettings {
  bool locked{};
};

struct FollowSuggestion {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::string> reasons;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> followed_by;
  int32_t followed_by_count{};
  std::unique_ptr<::tokuly::social::v1::FollowRelation> relation;
};

struct FollowSummary {
  std::string user_id{};
  int32_t follower_count{};
  int32_t following_count{};
  std::unique_ptr<::tokuly::social::v1::FollowRelation> relation;
  bool locked{};
  int32_t known_follower_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> known_followers;
  std::unique_ptr<::tokuly::social::v1::FollowPrefs> prefs;
};

struct Friend {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp friends_since{};
  std::string nickname{};
  bool favorite{};
  int32_t best_friend_rank{};
  bool muted{};
  std::unique_ptr<::tokuly::identity::v1::Status> status;
  bool online{};
  ::tokuly::Timestamp last_seen_at{};
};

struct FriendRequest {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  std::unique_ptr<::tokuly::common::v1::UserSummary> to;
  ::tokuly::social::v1::FriendSource source{};
  std::string message{};
  ::tokuly::Timestamp created_at{};
  int32_t mutual_friend_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> mutual_friends;
};

struct Friendship {
  std::unique_ptr<::tokuly::social::v1::Friend> friend_;
  ::tokuly::social::v1::FriendSource source{};
  int32_t bump_count{};
  ::tokuly::Timestamp last_bump_at{};
  int64_t time_together_seconds{};
  int32_t nights_together{};
  int32_t streak_weeks{};
  std::vector<std::string> titles;
  int32_t mutual_friend_count{};
  int32_t interaction_score{};
};

struct GetCircleRequest {
  std::string circle_id{};
};

struct GetCircleResponse {
  std::unique_ptr<::tokuly::social::v1::Circle> circle;
};

struct GetFollowSettingsRequest {
};

struct GetFollowSettingsResponse {
  std::unique_ptr<::tokuly::social::v1::FollowSettings> settings;
  int32_t pending_request_count{};
};

struct GetFollowSummaryRequest {
  std::string user_id{};
};

struct GetFollowSummaryResponse {
  std::unique_ptr<::tokuly::social::v1::FollowSummary> summary;
};

struct GetFriendshipRequest {
  std::string user_id{};
};

struct GetFriendshipResponse {
  std::unique_ptr<::tokuly::social::v1::Friendship> friendship;
};

struct GetMapViewsRequest {
};

struct GetMapViewsResponse {
  int32_t viewer_count{};
  int32_t view_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> viewers;
};

struct GetMyInviteRequest {
};

struct GetMyInviteResponse {
  std::unique_ptr<::tokuly::social::v1::Invite> invite;
};

struct Invite {
  std::string code{};
  std::string url{};
  int32_t intro_count{};
};

struct KnockEvent {
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  int32_t count{};
  ::tokuly::Timestamp created_at{};
};

struct KnockRequest {
  std::string user_id{};
  int32_t count{};
};

struct KnockResponse {
};

struct ListBestFriendsRequest {
  std::string user_id{};
};

struct ListBestFriendsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Friend>> friends;
};

struct ListBlockedUsersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBlockedUsersResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListBumpsRequest {
  std::string with_user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBumpsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Bump>> bumps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCircleCandidatesRequest {
  std::string circle_id{};
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCircleCandidatesResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::CircleCandidate>> candidates;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCircleMembersRequest {
  std::string circle_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCircleMembersResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::CircleMember>> members;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t total{};
};

struct ListCirclesRequest {
};

struct ListCirclesResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Circle>> circles;
};

struct ListFollowRequestsRequest {
  ::tokuly::social::v1::FollowRequestDirection direction{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFollowRequestsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::FollowRequestEntry>> requests;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t incoming_count{};
};

struct ListFollowSuggestionsRequest {
  int32_t limit{};
};

struct ListFollowSuggestionsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::FollowSuggestion>> suggestions;
};

struct ListFollowsRequest {
  std::string user_id{};
  ::tokuly::social::v1::FollowList list{};
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFollowsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::FollowEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t total{};
};

struct ListFriendRequestsRequest {
  ::tokuly::social::v1::FriendRequestDirection direction{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendRequestsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::FriendRequest>> requests;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t incoming_count{};
};

struct ListFriendsRequest {
  std::string user_id{};
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Friend>> friends;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t total{};
};

struct ListIntrosRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListIntrosResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t total{};
};

struct ListPendingMapReactionsRequest {
};

struct ListPendingMapReactionsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::MapReaction>> reactions;
};

struct ListSuggestionsRequest {
  int32_t limit{};
};

struct ListSuggestionsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Suggestion>> suggestions;
};

struct MapReaction {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  std::string to_user_id{};
  ::tokuly::social::v1::MapReactionKind kind{};
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  int32_t intensity{};
  ::tokuly::Timestamp created_at{};
};

struct MapViewEvent {
  std::unique_ptr<::tokuly::common::v1::UserSummary> viewer;
  int32_t viewer_count_24h{};
};

struct MatchContactsRequest {
  std::vector<std::string> contact_hashes;
};

struct MatchContactsResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::ContactMatch>> matches;
};

struct NearbyUser {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  double distance_meters{};
  ::tokuly::identity::v1::Relationship relationship{};
};

struct RecordMapViewRequest {
  std::string user_id{};
};

struct RecordMapViewResponse {
};

struct RemoveCircleMembersRequest {
  std::string circle_id{};
  std::vector<std::string> user_ids;
};

struct RemoveCircleMembersResponse {
  std::unique_ptr<::tokuly::social::v1::Circle> circle;
};

struct RemoveFollowerRequest {
  std::string user_id{};
};

struct RemoveFollowerResponse {
};

struct RemoveFriendRequest {
  std::string user_id{};
};

struct RemoveFriendResponse {
};

struct ReorderCirclesRequest {
  std::vector<std::string> circle_ids;
};

struct ReorderCirclesResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::Circle>> circles;
};

struct ResetMyInviteRequest {
};

struct ResetMyInviteResponse {
  std::unique_ptr<::tokuly::social::v1::Invite> invite;
};

struct ResolveInviteRequest {
  std::string code{};
};

struct ResolveInviteResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> inviter;
  ::tokuly::identity::v1::Relationship relationship{};
};

struct RespondFollowRequestRequest {
  std::string request_id{};
  bool approve{};
};

struct RespondFollowRequestResponse {
  std::unique_ptr<::tokuly::social::v1::FollowEntry> follower;
};

struct RespondFriendRequestRequest {
  std::string request_id{};
  bool accept{};
};

struct RespondFriendRequestResponse {
  std::unique_ptr<::tokuly::social::v1::Friend> friend_;
};

struct SendFriendRequestRequest {
  ::tokuly::social::v1::FriendSource source{};
  std::string message{};
  struct Oneof_target_user_id { std::string value; };
  struct Oneof_target_handle { std::string value; };
  enum class TargetCase { kNone = 0, kUserId, kHandle };
  std::variant<std::monostate, Oneof_target_user_id, Oneof_target_handle> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_user_id>(target)) return TargetCase::kUserId;
    if (std::holds_alternative<Oneof_target_handle>(target)) return TargetCase::kHandle;
    return TargetCase::kNone;
  }
};

struct SendFriendRequestResponse {
  ::tokuly::identity::v1::Relationship relationship{};
  std::unique_ptr<::tokuly::social::v1::FriendRequest> request;
};

struct SendMapReactionRequest {
  std::vector<std::string> user_ids;
  ::tokuly::social::v1::MapReactionKind kind{};
  std::string emoji{};
  std::string stamp_id{};
  int32_t intensity{};
};

struct SendMapReactionResponse {
  std::vector<std::unique_ptr<::tokuly::social::v1::MapReaction>> reactions;
};

struct SocialEvent {
  struct Oneof_event_friend_request_received { std::unique_ptr<::tokuly::social::v1::FriendRequest> value; };
  struct Oneof_event_friend_request_accepted { std::unique_ptr<::tokuly::social::v1::Friend> value; };
  struct Oneof_event_friend_removed_user_id { std::string value; };
  struct Oneof_event_bump { std::unique_ptr<::tokuly::social::v1::Bump> value; };
  struct Oneof_event_friends_bumped { std::unique_ptr<::tokuly::social::v1::Bump> value; };
  struct Oneof_event_buzz { std::unique_ptr<::tokuly::social::v1::BuzzEvent> value; };
  struct Oneof_event_knock { std::unique_ptr<::tokuly::social::v1::KnockEvent> value; };
  struct Oneof_event_map_reaction { std::unique_ptr<::tokuly::social::v1::MapReaction> value; };
  struct Oneof_event_map_view { std::unique_ptr<::tokuly::social::v1::MapViewEvent> value; };
  struct Oneof_event_friend_request_cancelled_id { std::string value; };
  struct Oneof_event_follow_request_received { std::unique_ptr<::tokuly::social::v1::FollowRequestEntry> value; };
  struct Oneof_event_follow_request_cancelled_id { std::string value; };
  struct Oneof_event_follow_request_approved { std::unique_ptr<::tokuly::social::v1::FollowEntry> value; };
  struct Oneof_event_new_follower { std::unique_ptr<::tokuly::social::v1::FollowEntry> value; };
  struct Oneof_event_blocked_user_id { std::string value; };
  enum class EventCase { kNone = 0, kFriendRequestReceived, kFriendRequestAccepted, kFriendRemovedUserId, kBump, kFriendsBumped, kBuzz, kKnock, kMapReaction, kMapView, kFriendRequestCancelledId, kFollowRequestReceived, kFollowRequestCancelledId, kFollowRequestApproved, kNewFollower, kBlockedUserId };
  std::variant<std::monostate, Oneof_event_friend_request_received, Oneof_event_friend_request_accepted, Oneof_event_friend_removed_user_id, Oneof_event_bump, Oneof_event_friends_bumped, Oneof_event_buzz, Oneof_event_knock, Oneof_event_map_reaction, Oneof_event_map_view, Oneof_event_friend_request_cancelled_id, Oneof_event_follow_request_received, Oneof_event_follow_request_cancelled_id, Oneof_event_follow_request_approved, Oneof_event_new_follower, Oneof_event_blocked_user_id> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_friend_request_received>(event)) return EventCase::kFriendRequestReceived;
    if (std::holds_alternative<Oneof_event_friend_request_accepted>(event)) return EventCase::kFriendRequestAccepted;
    if (std::holds_alternative<Oneof_event_friend_removed_user_id>(event)) return EventCase::kFriendRemovedUserId;
    if (std::holds_alternative<Oneof_event_bump>(event)) return EventCase::kBump;
    if (std::holds_alternative<Oneof_event_friends_bumped>(event)) return EventCase::kFriendsBumped;
    if (std::holds_alternative<Oneof_event_buzz>(event)) return EventCase::kBuzz;
    if (std::holds_alternative<Oneof_event_knock>(event)) return EventCase::kKnock;
    if (std::holds_alternative<Oneof_event_map_reaction>(event)) return EventCase::kMapReaction;
    if (std::holds_alternative<Oneof_event_map_view>(event)) return EventCase::kMapView;
    if (std::holds_alternative<Oneof_event_friend_request_cancelled_id>(event)) return EventCase::kFriendRequestCancelledId;
    if (std::holds_alternative<Oneof_event_follow_request_received>(event)) return EventCase::kFollowRequestReceived;
    if (std::holds_alternative<Oneof_event_follow_request_cancelled_id>(event)) return EventCase::kFollowRequestCancelledId;
    if (std::holds_alternative<Oneof_event_follow_request_approved>(event)) return EventCase::kFollowRequestApproved;
    if (std::holds_alternative<Oneof_event_new_follower>(event)) return EventCase::kNewFollower;
    if (std::holds_alternative<Oneof_event_blocked_user_id>(event)) return EventCase::kBlockedUserId;
    return EventCase::kNone;
  }
};

struct Suggestion {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string reason{};
  int32_t mutual_friend_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> mutual_friends;
};

struct UnblockUserRequest {
  std::string user_id{};
};

struct UnblockUserResponse {
};

struct UnfollowRequest {
  std::string user_id{};
};

struct UnfollowResponse {
};

struct UpdateCircleRequest {
  std::string circle_id{};
  std::optional<std::string> name;
  std::optional<std::string> emoji;
  std::optional<::tokuly::social::v1::CircleColor> color;
};

struct UpdateCircleResponse {
  std::unique_ptr<::tokuly::social::v1::Circle> circle;
};

struct UpdateFollowPrefsRequest {
  std::string user_id{};
  std::optional<bool> muted;
  int64_t mute_seconds{};
  std::optional<::tokuly::social::v1::FollowNotifyLevel> notify_level;
};

struct UpdateFollowPrefsResponse {
  std::unique_ptr<::tokuly::social::v1::FollowPrefs> prefs;
};

struct UpdateFollowSettingsRequest {
  std::unique_ptr<::tokuly::social::v1::FollowSettings> settings;
};

struct UpdateFollowSettingsResponse {
  std::unique_ptr<::tokuly::social::v1::FollowSettings> settings;
  int32_t approved_request_count{};
};

struct UpdateFriendPrefsRequest {
  std::string user_id{};
  std::optional<std::string> nickname;
  std::optional<bool> favorite;
  std::optional<bool> muted;
};

struct UpdateFriendPrefsResponse {
  std::unique_ptr<::tokuly::social::v1::Friend> friend_;
};

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::CircleColor value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleColor& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::CircleKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowList value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowList& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowNotifyLevel value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowNotifyLevel& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowRequestDirection value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequestDirection& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowState& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FriendRequestDirection value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendRequestDirection& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FriendSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::social::v1::MapReactionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapReactionKind& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AckMapReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AckMapReactionsRequest& out);
inline bool operator==(const ::tokuly::social::v1::AckMapReactionsRequest& a, const ::tokuly::social::v1::AckMapReactionsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::AckMapReactionsRequest& a, const ::tokuly::social::v1::AckMapReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AckMapReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AckMapReactionsResponse& out);
inline bool operator==(const ::tokuly::social::v1::AckMapReactionsResponse& a, const ::tokuly::social::v1::AckMapReactionsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::AckMapReactionsResponse& a, const ::tokuly::social::v1::AckMapReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AddCircleMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AddCircleMembersRequest& out);
inline bool operator==(const ::tokuly::social::v1::AddCircleMembersRequest& a, const ::tokuly::social::v1::AddCircleMembersRequest& b);
inline bool operator!=(const ::tokuly::social::v1::AddCircleMembersRequest& a, const ::tokuly::social::v1::AddCircleMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AddCircleMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AddCircleMembersResponse& out);
inline bool operator==(const ::tokuly::social::v1::AddCircleMembersResponse& a, const ::tokuly::social::v1::AddCircleMembersResponse& b);
inline bool operator!=(const ::tokuly::social::v1::AddCircleMembersResponse& a, const ::tokuly::social::v1::AddCircleMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BlockUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BlockUserRequest& out);
inline bool operator==(const ::tokuly::social::v1::BlockUserRequest& a, const ::tokuly::social::v1::BlockUserRequest& b);
inline bool operator!=(const ::tokuly::social::v1::BlockUserRequest& a, const ::tokuly::social::v1::BlockUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BlockUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BlockUserResponse& out);
inline bool operator==(const ::tokuly::social::v1::BlockUserResponse& a, const ::tokuly::social::v1::BlockUserResponse& b);
inline bool operator!=(const ::tokuly::social::v1::BlockUserResponse& a, const ::tokuly::social::v1::BlockUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Bump& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Bump& out);
inline bool operator==(const ::tokuly::social::v1::Bump& a, const ::tokuly::social::v1::Bump& b);
inline bool operator!=(const ::tokuly::social::v1::Bump& a, const ::tokuly::social::v1::Bump& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BumpRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BumpRequest& out);
inline bool operator==(const ::tokuly::social::v1::BumpRequest& a, const ::tokuly::social::v1::BumpRequest& b);
inline bool operator!=(const ::tokuly::social::v1::BumpRequest& a, const ::tokuly::social::v1::BumpRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BumpResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BumpResponse& out);
inline bool operator==(const ::tokuly::social::v1::BumpResponse& a, const ::tokuly::social::v1::BumpResponse& b);
inline bool operator!=(const ::tokuly::social::v1::BumpResponse& a, const ::tokuly::social::v1::BumpResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzEvent& out);
inline bool operator==(const ::tokuly::social::v1::BuzzEvent& a, const ::tokuly::social::v1::BuzzEvent& b);
inline bool operator!=(const ::tokuly::social::v1::BuzzEvent& a, const ::tokuly::social::v1::BuzzEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzRequest& out);
inline bool operator==(const ::tokuly::social::v1::BuzzRequest& a, const ::tokuly::social::v1::BuzzRequest& b);
inline bool operator!=(const ::tokuly::social::v1::BuzzRequest& a, const ::tokuly::social::v1::BuzzRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzResponse& out);
inline bool operator==(const ::tokuly::social::v1::BuzzResponse& a, const ::tokuly::social::v1::BuzzResponse& b);
inline bool operator!=(const ::tokuly::social::v1::BuzzResponse& a, const ::tokuly::social::v1::BuzzResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFollowRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFollowRequestRequest& out);
inline bool operator==(const ::tokuly::social::v1::CancelFollowRequestRequest& a, const ::tokuly::social::v1::CancelFollowRequestRequest& b);
inline bool operator!=(const ::tokuly::social::v1::CancelFollowRequestRequest& a, const ::tokuly::social::v1::CancelFollowRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFollowRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFollowRequestResponse& out);
inline bool operator==(const ::tokuly::social::v1::CancelFollowRequestResponse& a, const ::tokuly::social::v1::CancelFollowRequestResponse& b);
inline bool operator!=(const ::tokuly::social::v1::CancelFollowRequestResponse& a, const ::tokuly::social::v1::CancelFollowRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFriendRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFriendRequestRequest& out);
inline bool operator==(const ::tokuly::social::v1::CancelFriendRequestRequest& a, const ::tokuly::social::v1::CancelFriendRequestRequest& b);
inline bool operator!=(const ::tokuly::social::v1::CancelFriendRequestRequest& a, const ::tokuly::social::v1::CancelFriendRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFriendRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFriendRequestResponse& out);
inline bool operator==(const ::tokuly::social::v1::CancelFriendRequestResponse& a, const ::tokuly::social::v1::CancelFriendRequestResponse& b);
inline bool operator!=(const ::tokuly::social::v1::CancelFriendRequestResponse& a, const ::tokuly::social::v1::CancelFriendRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Circle& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Circle& out);
inline bool operator==(const ::tokuly::social::v1::Circle& a, const ::tokuly::social::v1::Circle& b);
inline bool operator!=(const ::tokuly::social::v1::Circle& a, const ::tokuly::social::v1::Circle& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CircleCandidate& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleCandidate& out);
inline bool operator==(const ::tokuly::social::v1::CircleCandidate& a, const ::tokuly::social::v1::CircleCandidate& b);
inline bool operator!=(const ::tokuly::social::v1::CircleCandidate& a, const ::tokuly::social::v1::CircleCandidate& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CircleMember& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleMember& out);
inline bool operator==(const ::tokuly::social::v1::CircleMember& a, const ::tokuly::social::v1::CircleMember& b);
inline bool operator!=(const ::tokuly::social::v1::CircleMember& a, const ::tokuly::social::v1::CircleMember& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ContactMatch& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ContactMatch& out);
inline bool operator==(const ::tokuly::social::v1::ContactMatch& a, const ::tokuly::social::v1::ContactMatch& b);
inline bool operator!=(const ::tokuly::social::v1::ContactMatch& a, const ::tokuly::social::v1::ContactMatch& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CreateCircleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CreateCircleRequest& out);
inline bool operator==(const ::tokuly::social::v1::CreateCircleRequest& a, const ::tokuly::social::v1::CreateCircleRequest& b);
inline bool operator!=(const ::tokuly::social::v1::CreateCircleRequest& a, const ::tokuly::social::v1::CreateCircleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CreateCircleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CreateCircleResponse& out);
inline bool operator==(const ::tokuly::social::v1::CreateCircleResponse& a, const ::tokuly::social::v1::CreateCircleResponse& b);
inline bool operator!=(const ::tokuly::social::v1::CreateCircleResponse& a, const ::tokuly::social::v1::CreateCircleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DeleteCircleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DeleteCircleRequest& out);
inline bool operator==(const ::tokuly::social::v1::DeleteCircleRequest& a, const ::tokuly::social::v1::DeleteCircleRequest& b);
inline bool operator!=(const ::tokuly::social::v1::DeleteCircleRequest& a, const ::tokuly::social::v1::DeleteCircleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DeleteCircleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DeleteCircleResponse& out);
inline bool operator==(const ::tokuly::social::v1::DeleteCircleResponse& a, const ::tokuly::social::v1::DeleteCircleResponse& b);
inline bool operator!=(const ::tokuly::social::v1::DeleteCircleResponse& a, const ::tokuly::social::v1::DeleteCircleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DiscoverNearbyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DiscoverNearbyRequest& out);
inline bool operator==(const ::tokuly::social::v1::DiscoverNearbyRequest& a, const ::tokuly::social::v1::DiscoverNearbyRequest& b);
inline bool operator!=(const ::tokuly::social::v1::DiscoverNearbyRequest& a, const ::tokuly::social::v1::DiscoverNearbyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DiscoverNearbyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DiscoverNearbyResponse& out);
inline bool operator==(const ::tokuly::social::v1::DiscoverNearbyResponse& a, const ::tokuly::social::v1::DiscoverNearbyResponse& b);
inline bool operator!=(const ::tokuly::social::v1::DiscoverNearbyResponse& a, const ::tokuly::social::v1::DiscoverNearbyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissFollowSuggestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissFollowSuggestionRequest& out);
inline bool operator==(const ::tokuly::social::v1::DismissFollowSuggestionRequest& a, const ::tokuly::social::v1::DismissFollowSuggestionRequest& b);
inline bool operator!=(const ::tokuly::social::v1::DismissFollowSuggestionRequest& a, const ::tokuly::social::v1::DismissFollowSuggestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissFollowSuggestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissFollowSuggestionResponse& out);
inline bool operator==(const ::tokuly::social::v1::DismissFollowSuggestionResponse& a, const ::tokuly::social::v1::DismissFollowSuggestionResponse& b);
inline bool operator!=(const ::tokuly::social::v1::DismissFollowSuggestionResponse& a, const ::tokuly::social::v1::DismissFollowSuggestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissSuggestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissSuggestionRequest& out);
inline bool operator==(const ::tokuly::social::v1::DismissSuggestionRequest& a, const ::tokuly::social::v1::DismissSuggestionRequest& b);
inline bool operator!=(const ::tokuly::social::v1::DismissSuggestionRequest& a, const ::tokuly::social::v1::DismissSuggestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissSuggestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissSuggestionResponse& out);
inline bool operator==(const ::tokuly::social::v1::DismissSuggestionResponse& a, const ::tokuly::social::v1::DismissSuggestionResponse& b);
inline bool operator!=(const ::tokuly::social::v1::DismissSuggestionResponse& a, const ::tokuly::social::v1::DismissSuggestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowEntry& out);
inline bool operator==(const ::tokuly::social::v1::FollowEntry& a, const ::tokuly::social::v1::FollowEntry& b);
inline bool operator!=(const ::tokuly::social::v1::FollowEntry& a, const ::tokuly::social::v1::FollowEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowPrefs& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowPrefs& out);
inline bool operator==(const ::tokuly::social::v1::FollowPrefs& a, const ::tokuly::social::v1::FollowPrefs& b);
inline bool operator!=(const ::tokuly::social::v1::FollowPrefs& a, const ::tokuly::social::v1::FollowPrefs& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRelation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRelation& out);
inline bool operator==(const ::tokuly::social::v1::FollowRelation& a, const ::tokuly::social::v1::FollowRelation& b);
inline bool operator!=(const ::tokuly::social::v1::FollowRelation& a, const ::tokuly::social::v1::FollowRelation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequest& out);
inline bool operator==(const ::tokuly::social::v1::FollowRequest& a, const ::tokuly::social::v1::FollowRequest& b);
inline bool operator!=(const ::tokuly::social::v1::FollowRequest& a, const ::tokuly::social::v1::FollowRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRequestEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequestEntry& out);
inline bool operator==(const ::tokuly::social::v1::FollowRequestEntry& a, const ::tokuly::social::v1::FollowRequestEntry& b);
inline bool operator!=(const ::tokuly::social::v1::FollowRequestEntry& a, const ::tokuly::social::v1::FollowRequestEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowResponse& out);
inline bool operator==(const ::tokuly::social::v1::FollowResponse& a, const ::tokuly::social::v1::FollowResponse& b);
inline bool operator!=(const ::tokuly::social::v1::FollowResponse& a, const ::tokuly::social::v1::FollowResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSettings& out);
inline bool operator==(const ::tokuly::social::v1::FollowSettings& a, const ::tokuly::social::v1::FollowSettings& b);
inline bool operator!=(const ::tokuly::social::v1::FollowSettings& a, const ::tokuly::social::v1::FollowSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSuggestion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSuggestion& out);
inline bool operator==(const ::tokuly::social::v1::FollowSuggestion& a, const ::tokuly::social::v1::FollowSuggestion& b);
inline bool operator!=(const ::tokuly::social::v1::FollowSuggestion& a, const ::tokuly::social::v1::FollowSuggestion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSummary& out);
inline bool operator==(const ::tokuly::social::v1::FollowSummary& a, const ::tokuly::social::v1::FollowSummary& b);
inline bool operator!=(const ::tokuly::social::v1::FollowSummary& a, const ::tokuly::social::v1::FollowSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Friend& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Friend& out);
inline bool operator==(const ::tokuly::social::v1::Friend& a, const ::tokuly::social::v1::Friend& b);
inline bool operator!=(const ::tokuly::social::v1::Friend& a, const ::tokuly::social::v1::Friend& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FriendRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendRequest& out);
inline bool operator==(const ::tokuly::social::v1::FriendRequest& a, const ::tokuly::social::v1::FriendRequest& b);
inline bool operator!=(const ::tokuly::social::v1::FriendRequest& a, const ::tokuly::social::v1::FriendRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Friendship& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Friendship& out);
inline bool operator==(const ::tokuly::social::v1::Friendship& a, const ::tokuly::social::v1::Friendship& b);
inline bool operator!=(const ::tokuly::social::v1::Friendship& a, const ::tokuly::social::v1::Friendship& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetCircleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetCircleRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetCircleRequest& a, const ::tokuly::social::v1::GetCircleRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetCircleRequest& a, const ::tokuly::social::v1::GetCircleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetCircleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetCircleResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetCircleResponse& a, const ::tokuly::social::v1::GetCircleResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetCircleResponse& a, const ::tokuly::social::v1::GetCircleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSettingsRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetFollowSettingsRequest& a, const ::tokuly::social::v1::GetFollowSettingsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetFollowSettingsRequest& a, const ::tokuly::social::v1::GetFollowSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSettingsResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetFollowSettingsResponse& a, const ::tokuly::social::v1::GetFollowSettingsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetFollowSettingsResponse& a, const ::tokuly::social::v1::GetFollowSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSummaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSummaryRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetFollowSummaryRequest& a, const ::tokuly::social::v1::GetFollowSummaryRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetFollowSummaryRequest& a, const ::tokuly::social::v1::GetFollowSummaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSummaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSummaryResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetFollowSummaryResponse& a, const ::tokuly::social::v1::GetFollowSummaryResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetFollowSummaryResponse& a, const ::tokuly::social::v1::GetFollowSummaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFriendshipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFriendshipRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetFriendshipRequest& a, const ::tokuly::social::v1::GetFriendshipRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetFriendshipRequest& a, const ::tokuly::social::v1::GetFriendshipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFriendshipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFriendshipResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetFriendshipResponse& a, const ::tokuly::social::v1::GetFriendshipResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetFriendshipResponse& a, const ::tokuly::social::v1::GetFriendshipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMapViewsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMapViewsRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetMapViewsRequest& a, const ::tokuly::social::v1::GetMapViewsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetMapViewsRequest& a, const ::tokuly::social::v1::GetMapViewsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMapViewsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMapViewsResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetMapViewsResponse& a, const ::tokuly::social::v1::GetMapViewsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetMapViewsResponse& a, const ::tokuly::social::v1::GetMapViewsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMyInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMyInviteRequest& out);
inline bool operator==(const ::tokuly::social::v1::GetMyInviteRequest& a, const ::tokuly::social::v1::GetMyInviteRequest& b);
inline bool operator!=(const ::tokuly::social::v1::GetMyInviteRequest& a, const ::tokuly::social::v1::GetMyInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMyInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMyInviteResponse& out);
inline bool operator==(const ::tokuly::social::v1::GetMyInviteResponse& a, const ::tokuly::social::v1::GetMyInviteResponse& b);
inline bool operator!=(const ::tokuly::social::v1::GetMyInviteResponse& a, const ::tokuly::social::v1::GetMyInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Invite& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Invite& out);
inline bool operator==(const ::tokuly::social::v1::Invite& a, const ::tokuly::social::v1::Invite& b);
inline bool operator!=(const ::tokuly::social::v1::Invite& a, const ::tokuly::social::v1::Invite& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockEvent& out);
inline bool operator==(const ::tokuly::social::v1::KnockEvent& a, const ::tokuly::social::v1::KnockEvent& b);
inline bool operator!=(const ::tokuly::social::v1::KnockEvent& a, const ::tokuly::social::v1::KnockEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockRequest& out);
inline bool operator==(const ::tokuly::social::v1::KnockRequest& a, const ::tokuly::social::v1::KnockRequest& b);
inline bool operator!=(const ::tokuly::social::v1::KnockRequest& a, const ::tokuly::social::v1::KnockRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockResponse& out);
inline bool operator==(const ::tokuly::social::v1::KnockResponse& a, const ::tokuly::social::v1::KnockResponse& b);
inline bool operator!=(const ::tokuly::social::v1::KnockResponse& a, const ::tokuly::social::v1::KnockResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBestFriendsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBestFriendsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListBestFriendsRequest& a, const ::tokuly::social::v1::ListBestFriendsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListBestFriendsRequest& a, const ::tokuly::social::v1::ListBestFriendsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBestFriendsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBestFriendsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListBestFriendsResponse& a, const ::tokuly::social::v1::ListBestFriendsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListBestFriendsResponse& a, const ::tokuly::social::v1::ListBestFriendsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBlockedUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBlockedUsersRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListBlockedUsersRequest& a, const ::tokuly::social::v1::ListBlockedUsersRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListBlockedUsersRequest& a, const ::tokuly::social::v1::ListBlockedUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBlockedUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBlockedUsersResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListBlockedUsersResponse& a, const ::tokuly::social::v1::ListBlockedUsersResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListBlockedUsersResponse& a, const ::tokuly::social::v1::ListBlockedUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBumpsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBumpsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListBumpsRequest& a, const ::tokuly::social::v1::ListBumpsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListBumpsRequest& a, const ::tokuly::social::v1::ListBumpsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBumpsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBumpsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListBumpsResponse& a, const ::tokuly::social::v1::ListBumpsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListBumpsResponse& a, const ::tokuly::social::v1::ListBumpsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleCandidatesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleCandidatesRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListCircleCandidatesRequest& a, const ::tokuly::social::v1::ListCircleCandidatesRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListCircleCandidatesRequest& a, const ::tokuly::social::v1::ListCircleCandidatesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleCandidatesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleCandidatesResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListCircleCandidatesResponse& a, const ::tokuly::social::v1::ListCircleCandidatesResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListCircleCandidatesResponse& a, const ::tokuly::social::v1::ListCircleCandidatesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleMembersRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListCircleMembersRequest& a, const ::tokuly::social::v1::ListCircleMembersRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListCircleMembersRequest& a, const ::tokuly::social::v1::ListCircleMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleMembersResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListCircleMembersResponse& a, const ::tokuly::social::v1::ListCircleMembersResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListCircleMembersResponse& a, const ::tokuly::social::v1::ListCircleMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCirclesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCirclesRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListCirclesRequest& a, const ::tokuly::social::v1::ListCirclesRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListCirclesRequest& a, const ::tokuly::social::v1::ListCirclesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCirclesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCirclesResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListCirclesResponse& a, const ::tokuly::social::v1::ListCirclesResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListCirclesResponse& a, const ::tokuly::social::v1::ListCirclesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowRequestsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowRequestsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowRequestsRequest& a, const ::tokuly::social::v1::ListFollowRequestsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowRequestsRequest& a, const ::tokuly::social::v1::ListFollowRequestsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowRequestsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowRequestsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowRequestsResponse& a, const ::tokuly::social::v1::ListFollowRequestsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowRequestsResponse& a, const ::tokuly::social::v1::ListFollowRequestsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowSuggestionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowSuggestionsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowSuggestionsRequest& a, const ::tokuly::social::v1::ListFollowSuggestionsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowSuggestionsRequest& a, const ::tokuly::social::v1::ListFollowSuggestionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowSuggestionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowSuggestionsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowSuggestionsResponse& a, const ::tokuly::social::v1::ListFollowSuggestionsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowSuggestionsResponse& a, const ::tokuly::social::v1::ListFollowSuggestionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowsRequest& a, const ::tokuly::social::v1::ListFollowsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowsRequest& a, const ::tokuly::social::v1::ListFollowsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListFollowsResponse& a, const ::tokuly::social::v1::ListFollowsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListFollowsResponse& a, const ::tokuly::social::v1::ListFollowsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendRequestsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendRequestsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListFriendRequestsRequest& a, const ::tokuly::social::v1::ListFriendRequestsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListFriendRequestsRequest& a, const ::tokuly::social::v1::ListFriendRequestsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendRequestsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendRequestsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListFriendRequestsResponse& a, const ::tokuly::social::v1::ListFriendRequestsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListFriendRequestsResponse& a, const ::tokuly::social::v1::ListFriendRequestsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListFriendsRequest& a, const ::tokuly::social::v1::ListFriendsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListFriendsRequest& a, const ::tokuly::social::v1::ListFriendsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListFriendsResponse& a, const ::tokuly::social::v1::ListFriendsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListFriendsResponse& a, const ::tokuly::social::v1::ListFriendsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListIntrosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListIntrosRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListIntrosRequest& a, const ::tokuly::social::v1::ListIntrosRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListIntrosRequest& a, const ::tokuly::social::v1::ListIntrosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListIntrosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListIntrosResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListIntrosResponse& a, const ::tokuly::social::v1::ListIntrosResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListIntrosResponse& a, const ::tokuly::social::v1::ListIntrosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListPendingMapReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListPendingMapReactionsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListPendingMapReactionsRequest& a, const ::tokuly::social::v1::ListPendingMapReactionsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListPendingMapReactionsRequest& a, const ::tokuly::social::v1::ListPendingMapReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListPendingMapReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListPendingMapReactionsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListPendingMapReactionsResponse& a, const ::tokuly::social::v1::ListPendingMapReactionsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListPendingMapReactionsResponse& a, const ::tokuly::social::v1::ListPendingMapReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListSuggestionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListSuggestionsRequest& out);
inline bool operator==(const ::tokuly::social::v1::ListSuggestionsRequest& a, const ::tokuly::social::v1::ListSuggestionsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ListSuggestionsRequest& a, const ::tokuly::social::v1::ListSuggestionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListSuggestionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListSuggestionsResponse& out);
inline bool operator==(const ::tokuly::social::v1::ListSuggestionsResponse& a, const ::tokuly::social::v1::ListSuggestionsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ListSuggestionsResponse& a, const ::tokuly::social::v1::ListSuggestionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MapReaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapReaction& out);
inline bool operator==(const ::tokuly::social::v1::MapReaction& a, const ::tokuly::social::v1::MapReaction& b);
inline bool operator!=(const ::tokuly::social::v1::MapReaction& a, const ::tokuly::social::v1::MapReaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MapViewEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapViewEvent& out);
inline bool operator==(const ::tokuly::social::v1::MapViewEvent& a, const ::tokuly::social::v1::MapViewEvent& b);
inline bool operator!=(const ::tokuly::social::v1::MapViewEvent& a, const ::tokuly::social::v1::MapViewEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MatchContactsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MatchContactsRequest& out);
inline bool operator==(const ::tokuly::social::v1::MatchContactsRequest& a, const ::tokuly::social::v1::MatchContactsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::MatchContactsRequest& a, const ::tokuly::social::v1::MatchContactsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MatchContactsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MatchContactsResponse& out);
inline bool operator==(const ::tokuly::social::v1::MatchContactsResponse& a, const ::tokuly::social::v1::MatchContactsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::MatchContactsResponse& a, const ::tokuly::social::v1::MatchContactsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::NearbyUser& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::NearbyUser& out);
inline bool operator==(const ::tokuly::social::v1::NearbyUser& a, const ::tokuly::social::v1::NearbyUser& b);
inline bool operator!=(const ::tokuly::social::v1::NearbyUser& a, const ::tokuly::social::v1::NearbyUser& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RecordMapViewRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RecordMapViewRequest& out);
inline bool operator==(const ::tokuly::social::v1::RecordMapViewRequest& a, const ::tokuly::social::v1::RecordMapViewRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RecordMapViewRequest& a, const ::tokuly::social::v1::RecordMapViewRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RecordMapViewResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RecordMapViewResponse& out);
inline bool operator==(const ::tokuly::social::v1::RecordMapViewResponse& a, const ::tokuly::social::v1::RecordMapViewResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RecordMapViewResponse& a, const ::tokuly::social::v1::RecordMapViewResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveCircleMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveCircleMembersRequest& out);
inline bool operator==(const ::tokuly::social::v1::RemoveCircleMembersRequest& a, const ::tokuly::social::v1::RemoveCircleMembersRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveCircleMembersRequest& a, const ::tokuly::social::v1::RemoveCircleMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveCircleMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveCircleMembersResponse& out);
inline bool operator==(const ::tokuly::social::v1::RemoveCircleMembersResponse& a, const ::tokuly::social::v1::RemoveCircleMembersResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveCircleMembersResponse& a, const ::tokuly::social::v1::RemoveCircleMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFollowerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFollowerRequest& out);
inline bool operator==(const ::tokuly::social::v1::RemoveFollowerRequest& a, const ::tokuly::social::v1::RemoveFollowerRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveFollowerRequest& a, const ::tokuly::social::v1::RemoveFollowerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFollowerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFollowerResponse& out);
inline bool operator==(const ::tokuly::social::v1::RemoveFollowerResponse& a, const ::tokuly::social::v1::RemoveFollowerResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveFollowerResponse& a, const ::tokuly::social::v1::RemoveFollowerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFriendRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFriendRequest& out);
inline bool operator==(const ::tokuly::social::v1::RemoveFriendRequest& a, const ::tokuly::social::v1::RemoveFriendRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveFriendRequest& a, const ::tokuly::social::v1::RemoveFriendRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFriendResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFriendResponse& out);
inline bool operator==(const ::tokuly::social::v1::RemoveFriendResponse& a, const ::tokuly::social::v1::RemoveFriendResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RemoveFriendResponse& a, const ::tokuly::social::v1::RemoveFriendResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ReorderCirclesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ReorderCirclesRequest& out);
inline bool operator==(const ::tokuly::social::v1::ReorderCirclesRequest& a, const ::tokuly::social::v1::ReorderCirclesRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ReorderCirclesRequest& a, const ::tokuly::social::v1::ReorderCirclesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ReorderCirclesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ReorderCirclesResponse& out);
inline bool operator==(const ::tokuly::social::v1::ReorderCirclesResponse& a, const ::tokuly::social::v1::ReorderCirclesResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ReorderCirclesResponse& a, const ::tokuly::social::v1::ReorderCirclesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResetMyInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResetMyInviteRequest& out);
inline bool operator==(const ::tokuly::social::v1::ResetMyInviteRequest& a, const ::tokuly::social::v1::ResetMyInviteRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ResetMyInviteRequest& a, const ::tokuly::social::v1::ResetMyInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResetMyInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResetMyInviteResponse& out);
inline bool operator==(const ::tokuly::social::v1::ResetMyInviteResponse& a, const ::tokuly::social::v1::ResetMyInviteResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ResetMyInviteResponse& a, const ::tokuly::social::v1::ResetMyInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResolveInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResolveInviteRequest& out);
inline bool operator==(const ::tokuly::social::v1::ResolveInviteRequest& a, const ::tokuly::social::v1::ResolveInviteRequest& b);
inline bool operator!=(const ::tokuly::social::v1::ResolveInviteRequest& a, const ::tokuly::social::v1::ResolveInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResolveInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResolveInviteResponse& out);
inline bool operator==(const ::tokuly::social::v1::ResolveInviteResponse& a, const ::tokuly::social::v1::ResolveInviteResponse& b);
inline bool operator!=(const ::tokuly::social::v1::ResolveInviteResponse& a, const ::tokuly::social::v1::ResolveInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFollowRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFollowRequestRequest& out);
inline bool operator==(const ::tokuly::social::v1::RespondFollowRequestRequest& a, const ::tokuly::social::v1::RespondFollowRequestRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RespondFollowRequestRequest& a, const ::tokuly::social::v1::RespondFollowRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFollowRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFollowRequestResponse& out);
inline bool operator==(const ::tokuly::social::v1::RespondFollowRequestResponse& a, const ::tokuly::social::v1::RespondFollowRequestResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RespondFollowRequestResponse& a, const ::tokuly::social::v1::RespondFollowRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFriendRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFriendRequestRequest& out);
inline bool operator==(const ::tokuly::social::v1::RespondFriendRequestRequest& a, const ::tokuly::social::v1::RespondFriendRequestRequest& b);
inline bool operator!=(const ::tokuly::social::v1::RespondFriendRequestRequest& a, const ::tokuly::social::v1::RespondFriendRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFriendRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFriendRequestResponse& out);
inline bool operator==(const ::tokuly::social::v1::RespondFriendRequestResponse& a, const ::tokuly::social::v1::RespondFriendRequestResponse& b);
inline bool operator!=(const ::tokuly::social::v1::RespondFriendRequestResponse& a, const ::tokuly::social::v1::RespondFriendRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendFriendRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendFriendRequestRequest& out);
inline bool operator==(const ::tokuly::social::v1::SendFriendRequestRequest& a, const ::tokuly::social::v1::SendFriendRequestRequest& b);
inline bool operator!=(const ::tokuly::social::v1::SendFriendRequestRequest& a, const ::tokuly::social::v1::SendFriendRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendFriendRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendFriendRequestResponse& out);
inline bool operator==(const ::tokuly::social::v1::SendFriendRequestResponse& a, const ::tokuly::social::v1::SendFriendRequestResponse& b);
inline bool operator!=(const ::tokuly::social::v1::SendFriendRequestResponse& a, const ::tokuly::social::v1::SendFriendRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendMapReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendMapReactionRequest& out);
inline bool operator==(const ::tokuly::social::v1::SendMapReactionRequest& a, const ::tokuly::social::v1::SendMapReactionRequest& b);
inline bool operator!=(const ::tokuly::social::v1::SendMapReactionRequest& a, const ::tokuly::social::v1::SendMapReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendMapReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendMapReactionResponse& out);
inline bool operator==(const ::tokuly::social::v1::SendMapReactionResponse& a, const ::tokuly::social::v1::SendMapReactionResponse& b);
inline bool operator!=(const ::tokuly::social::v1::SendMapReactionResponse& a, const ::tokuly::social::v1::SendMapReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SocialEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SocialEvent& out);
inline bool operator==(const ::tokuly::social::v1::SocialEvent& a, const ::tokuly::social::v1::SocialEvent& b);
inline bool operator!=(const ::tokuly::social::v1::SocialEvent& a, const ::tokuly::social::v1::SocialEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Suggestion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Suggestion& out);
inline bool operator==(const ::tokuly::social::v1::Suggestion& a, const ::tokuly::social::v1::Suggestion& b);
inline bool operator!=(const ::tokuly::social::v1::Suggestion& a, const ::tokuly::social::v1::Suggestion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnblockUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnblockUserRequest& out);
inline bool operator==(const ::tokuly::social::v1::UnblockUserRequest& a, const ::tokuly::social::v1::UnblockUserRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UnblockUserRequest& a, const ::tokuly::social::v1::UnblockUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnblockUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnblockUserResponse& out);
inline bool operator==(const ::tokuly::social::v1::UnblockUserResponse& a, const ::tokuly::social::v1::UnblockUserResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UnblockUserResponse& a, const ::tokuly::social::v1::UnblockUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnfollowRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnfollowRequest& out);
inline bool operator==(const ::tokuly::social::v1::UnfollowRequest& a, const ::tokuly::social::v1::UnfollowRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UnfollowRequest& a, const ::tokuly::social::v1::UnfollowRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnfollowResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnfollowResponse& out);
inline bool operator==(const ::tokuly::social::v1::UnfollowResponse& a, const ::tokuly::social::v1::UnfollowResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UnfollowResponse& a, const ::tokuly::social::v1::UnfollowResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateCircleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateCircleRequest& out);
inline bool operator==(const ::tokuly::social::v1::UpdateCircleRequest& a, const ::tokuly::social::v1::UpdateCircleRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateCircleRequest& a, const ::tokuly::social::v1::UpdateCircleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateCircleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateCircleResponse& out);
inline bool operator==(const ::tokuly::social::v1::UpdateCircleResponse& a, const ::tokuly::social::v1::UpdateCircleResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateCircleResponse& a, const ::tokuly::social::v1::UpdateCircleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowPrefsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowPrefsRequest& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFollowPrefsRequest& a, const ::tokuly::social::v1::UpdateFollowPrefsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowPrefsRequest& a, const ::tokuly::social::v1::UpdateFollowPrefsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowPrefsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowPrefsResponse& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFollowPrefsResponse& a, const ::tokuly::social::v1::UpdateFollowPrefsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowPrefsResponse& a, const ::tokuly::social::v1::UpdateFollowPrefsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowSettingsRequest& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFollowSettingsRequest& a, const ::tokuly::social::v1::UpdateFollowSettingsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowSettingsRequest& a, const ::tokuly::social::v1::UpdateFollowSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowSettingsResponse& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFollowSettingsResponse& a, const ::tokuly::social::v1::UpdateFollowSettingsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowSettingsResponse& a, const ::tokuly::social::v1::UpdateFollowSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFriendPrefsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFriendPrefsRequest& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFriendPrefsRequest& a, const ::tokuly::social::v1::UpdateFriendPrefsRequest& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFriendPrefsRequest& a, const ::tokuly::social::v1::UpdateFriendPrefsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFriendPrefsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFriendPrefsResponse& out);
inline bool operator==(const ::tokuly::social::v1::UpdateFriendPrefsResponse& a, const ::tokuly::social::v1::UpdateFriendPrefsResponse& b);
inline bool operator!=(const ::tokuly::social::v1::UpdateFriendPrefsResponse& a, const ::tokuly::social::v1::UpdateFriendPrefsResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::CircleColor value) {
  switch (value) {
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_UNSPECIFIED: return ::tokuly::Json("CIRCLE_COLOR_UNSPECIFIED");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_BRAND: return ::tokuly::Json("CIRCLE_COLOR_BRAND");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_LIME: return ::tokuly::Json("CIRCLE_COLOR_LIME");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_SUN: return ::tokuly::Json("CIRCLE_COLOR_SUN");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_SKY: return ::tokuly::Json("CIRCLE_COLOR_SKY");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_PINK: return ::tokuly::Json("CIRCLE_COLOR_PINK");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_MINT: return ::tokuly::Json("CIRCLE_COLOR_MINT");
    case ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_CORAL: return ::tokuly::Json("CIRCLE_COLOR_CORAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleColor& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CIRCLE_COLOR_UNSPECIFIED") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_UNSPECIFIED; return; }
    if (name == "CIRCLE_COLOR_BRAND") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_BRAND; return; }
    if (name == "CIRCLE_COLOR_LIME") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_LIME; return; }
    if (name == "CIRCLE_COLOR_SUN") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_SUN; return; }
    if (name == "CIRCLE_COLOR_SKY") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_SKY; return; }
    if (name == "CIRCLE_COLOR_PINK") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_PINK; return; }
    if (name == "CIRCLE_COLOR_MINT") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_MINT; return; }
    if (name == "CIRCLE_COLOR_CORAL") { out = ::tokuly::social::v1::CircleColor::CIRCLE_COLOR_CORAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::CircleColor>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::CircleKind value) {
  switch (value) {
    case ::tokuly::social::v1::CircleKind::CIRCLE_KIND_UNSPECIFIED: return ::tokuly::Json("CIRCLE_KIND_UNSPECIFIED");
    case ::tokuly::social::v1::CircleKind::CIRCLE_KIND_CLOSE_FRIENDS: return ::tokuly::Json("CIRCLE_KIND_CLOSE_FRIENDS");
    case ::tokuly::social::v1::CircleKind::CIRCLE_KIND_CUSTOM: return ::tokuly::Json("CIRCLE_KIND_CUSTOM");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CIRCLE_KIND_UNSPECIFIED") { out = ::tokuly::social::v1::CircleKind::CIRCLE_KIND_UNSPECIFIED; return; }
    if (name == "CIRCLE_KIND_CLOSE_FRIENDS") { out = ::tokuly::social::v1::CircleKind::CIRCLE_KIND_CLOSE_FRIENDS; return; }
    if (name == "CIRCLE_KIND_CUSTOM") { out = ::tokuly::social::v1::CircleKind::CIRCLE_KIND_CUSTOM; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::CircleKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowList value) {
  switch (value) {
    case ::tokuly::social::v1::FollowList::FOLLOW_LIST_UNSPECIFIED: return ::tokuly::Json("FOLLOW_LIST_UNSPECIFIED");
    case ::tokuly::social::v1::FollowList::FOLLOW_LIST_FOLLOWERS: return ::tokuly::Json("FOLLOW_LIST_FOLLOWERS");
    case ::tokuly::social::v1::FollowList::FOLLOW_LIST_FOLLOWING: return ::tokuly::Json("FOLLOW_LIST_FOLLOWING");
    case ::tokuly::social::v1::FollowList::FOLLOW_LIST_MUTUALS: return ::tokuly::Json("FOLLOW_LIST_MUTUALS");
    case ::tokuly::social::v1::FollowList::FOLLOW_LIST_KNOWN_FOLLOWERS: return ::tokuly::Json("FOLLOW_LIST_KNOWN_FOLLOWERS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowList& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FOLLOW_LIST_UNSPECIFIED") { out = ::tokuly::social::v1::FollowList::FOLLOW_LIST_UNSPECIFIED; return; }
    if (name == "FOLLOW_LIST_FOLLOWERS") { out = ::tokuly::social::v1::FollowList::FOLLOW_LIST_FOLLOWERS; return; }
    if (name == "FOLLOW_LIST_FOLLOWING") { out = ::tokuly::social::v1::FollowList::FOLLOW_LIST_FOLLOWING; return; }
    if (name == "FOLLOW_LIST_MUTUALS") { out = ::tokuly::social::v1::FollowList::FOLLOW_LIST_MUTUALS; return; }
    if (name == "FOLLOW_LIST_KNOWN_FOLLOWERS") { out = ::tokuly::social::v1::FollowList::FOLLOW_LIST_KNOWN_FOLLOWERS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FollowList>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowNotifyLevel value) {
  switch (value) {
    case ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_UNSPECIFIED: return ::tokuly::Json("FOLLOW_NOTIFY_LEVEL_UNSPECIFIED");
    case ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_NONE: return ::tokuly::Json("FOLLOW_NOTIFY_LEVEL_NONE");
    case ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_ALL: return ::tokuly::Json("FOLLOW_NOTIFY_LEVEL_ALL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowNotifyLevel& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FOLLOW_NOTIFY_LEVEL_UNSPECIFIED") { out = ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_UNSPECIFIED; return; }
    if (name == "FOLLOW_NOTIFY_LEVEL_NONE") { out = ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_NONE; return; }
    if (name == "FOLLOW_NOTIFY_LEVEL_ALL") { out = ::tokuly::social::v1::FollowNotifyLevel::FOLLOW_NOTIFY_LEVEL_ALL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FollowNotifyLevel>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowRequestDirection value) {
  switch (value) {
    case ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_UNSPECIFIED: return ::tokuly::Json("FOLLOW_REQUEST_DIRECTION_UNSPECIFIED");
    case ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING: return ::tokuly::Json("FOLLOW_REQUEST_DIRECTION_INCOMING");
    case ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_OUTGOING: return ::tokuly::Json("FOLLOW_REQUEST_DIRECTION_OUTGOING");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequestDirection& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FOLLOW_REQUEST_DIRECTION_UNSPECIFIED") { out = ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_UNSPECIFIED; return; }
    if (name == "FOLLOW_REQUEST_DIRECTION_INCOMING") { out = ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_INCOMING; return; }
    if (name == "FOLLOW_REQUEST_DIRECTION_OUTGOING") { out = ::tokuly::social::v1::FollowRequestDirection::FOLLOW_REQUEST_DIRECTION_OUTGOING; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FollowRequestDirection>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FollowState value) {
  switch (value) {
    case ::tokuly::social::v1::FollowState::FOLLOW_STATE_UNSPECIFIED: return ::tokuly::Json("FOLLOW_STATE_UNSPECIFIED");
    case ::tokuly::social::v1::FollowState::FOLLOW_STATE_NONE: return ::tokuly::Json("FOLLOW_STATE_NONE");
    case ::tokuly::social::v1::FollowState::FOLLOW_STATE_FOLLOWING: return ::tokuly::Json("FOLLOW_STATE_FOLLOWING");
    case ::tokuly::social::v1::FollowState::FOLLOW_STATE_REQUESTED: return ::tokuly::Json("FOLLOW_STATE_REQUESTED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FOLLOW_STATE_UNSPECIFIED") { out = ::tokuly::social::v1::FollowState::FOLLOW_STATE_UNSPECIFIED; return; }
    if (name == "FOLLOW_STATE_NONE") { out = ::tokuly::social::v1::FollowState::FOLLOW_STATE_NONE; return; }
    if (name == "FOLLOW_STATE_FOLLOWING") { out = ::tokuly::social::v1::FollowState::FOLLOW_STATE_FOLLOWING; return; }
    if (name == "FOLLOW_STATE_REQUESTED") { out = ::tokuly::social::v1::FollowState::FOLLOW_STATE_REQUESTED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FollowState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FriendRequestDirection value) {
  switch (value) {
    case ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_UNSPECIFIED: return ::tokuly::Json("FRIEND_REQUEST_DIRECTION_UNSPECIFIED");
    case ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_INCOMING: return ::tokuly::Json("FRIEND_REQUEST_DIRECTION_INCOMING");
    case ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_OUTGOING: return ::tokuly::Json("FRIEND_REQUEST_DIRECTION_OUTGOING");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendRequestDirection& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FRIEND_REQUEST_DIRECTION_UNSPECIFIED") { out = ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_UNSPECIFIED; return; }
    if (name == "FRIEND_REQUEST_DIRECTION_INCOMING") { out = ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_INCOMING; return; }
    if (name == "FRIEND_REQUEST_DIRECTION_OUTGOING") { out = ::tokuly::social::v1::FriendRequestDirection::FRIEND_REQUEST_DIRECTION_OUTGOING; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FriendRequestDirection>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::FriendSource value) {
  switch (value) {
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_UNSPECIFIED: return ::tokuly::Json("FRIEND_SOURCE_UNSPECIFIED");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_HANDLE: return ::tokuly::Json("FRIEND_SOURCE_HANDLE");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_QR: return ::tokuly::Json("FRIEND_SOURCE_QR");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_INVITE_LINK: return ::tokuly::Json("FRIEND_SOURCE_INVITE_LINK");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_NEARBY: return ::tokuly::Json("FRIEND_SOURCE_NEARBY");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_BUMP: return ::tokuly::Json("FRIEND_SOURCE_BUMP");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_SUGGESTION: return ::tokuly::Json("FRIEND_SOURCE_SUGGESTION");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_CONTACTS: return ::tokuly::Json("FRIEND_SOURCE_CONTACTS");
    case ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_PROFILE: return ::tokuly::Json("FRIEND_SOURCE_PROFILE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FRIEND_SOURCE_UNSPECIFIED") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_UNSPECIFIED; return; }
    if (name == "FRIEND_SOURCE_HANDLE") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_HANDLE; return; }
    if (name == "FRIEND_SOURCE_QR") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_QR; return; }
    if (name == "FRIEND_SOURCE_INVITE_LINK") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_INVITE_LINK; return; }
    if (name == "FRIEND_SOURCE_NEARBY") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_NEARBY; return; }
    if (name == "FRIEND_SOURCE_BUMP") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_BUMP; return; }
    if (name == "FRIEND_SOURCE_SUGGESTION") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_SUGGESTION; return; }
    if (name == "FRIEND_SOURCE_CONTACTS") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_CONTACTS; return; }
    if (name == "FRIEND_SOURCE_PROFILE") { out = ::tokuly::social::v1::FriendSource::FRIEND_SOURCE_PROFILE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::FriendSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::social::v1::MapReactionKind value) {
  switch (value) {
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_UNSPECIFIED: return ::tokuly::Json("MAP_REACTION_KIND_UNSPECIFIED");
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_HEARTS: return ::tokuly::Json("MAP_REACTION_KIND_HEARTS");
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_EYES: return ::tokuly::Json("MAP_REACTION_KIND_EYES");
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_DRINKS: return ::tokuly::Json("MAP_REACTION_KIND_DRINKS");
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_EMOJI: return ::tokuly::Json("MAP_REACTION_KIND_EMOJI");
    case ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_STAMP: return ::tokuly::Json("MAP_REACTION_KIND_STAMP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapReactionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MAP_REACTION_KIND_UNSPECIFIED") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_UNSPECIFIED; return; }
    if (name == "MAP_REACTION_KIND_HEARTS") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_HEARTS; return; }
    if (name == "MAP_REACTION_KIND_EYES") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_EYES; return; }
    if (name == "MAP_REACTION_KIND_DRINKS") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_DRINKS; return; }
    if (name == "MAP_REACTION_KIND_EMOJI") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_EMOJI; return; }
    if (name == "MAP_REACTION_KIND_STAMP") { out = ::tokuly::social::v1::MapReactionKind::MAP_REACTION_KIND_STAMP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::social::v1::MapReactionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AckMapReactionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reaction_ids.empty()) obj["reactionIds"] = toJsonValue(value.reaction_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AckMapReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactionIds")) fromJsonValue(json["reactionIds"], out.reaction_ids);
}
inline bool operator==(const ::tokuly::social::v1::AckMapReactionsRequest& a, const ::tokuly::social::v1::AckMapReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::AckMapReactionsRequest& a, const ::tokuly::social::v1::AckMapReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AckMapReactionsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AckMapReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::AckMapReactionsResponse& a, const ::tokuly::social::v1::AckMapReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::AckMapReactionsResponse& a, const ::tokuly::social::v1::AckMapReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AddCircleMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AddCircleMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::social::v1::AddCircleMembersRequest& a, const ::tokuly::social::v1::AddCircleMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::AddCircleMembersRequest& a, const ::tokuly::social::v1::AddCircleMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::AddCircleMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.circle) obj["circle"] = toJsonValue(*value.circle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::AddCircleMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circle")) fromJsonValue(json["circle"], out.circle);
}
inline bool operator==(const ::tokuly::social::v1::AddCircleMembersResponse& a, const ::tokuly::social::v1::AddCircleMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::AddCircleMembersResponse& a, const ::tokuly::social::v1::AddCircleMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BlockUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BlockUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::BlockUserRequest& a, const ::tokuly::social::v1::BlockUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BlockUserRequest& a, const ::tokuly::social::v1::BlockUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BlockUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BlockUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::BlockUserResponse& a, const ::tokuly::social::v1::BlockUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BlockUserResponse& a, const ::tokuly::social::v1::BlockUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Bump& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.participants.empty()) obj["participants"] = toJsonValue(value.participants);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.pair_count != 0) obj["pairCount"] = toJsonValue(value.pair_count);
  if (value.friend_request_created != 0) obj["friendRequestCreated"] = toJsonValue(value.friend_request_created);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Bump& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("participants")) fromJsonValue(json["participants"], out.participants);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("pairCount")) fromJsonValue(json["pairCount"], out.pair_count);
  if (json.contains("friendRequestCreated")) fromJsonValue(json["friendRequestCreated"], out.friend_request_created);
}
inline bool operator==(const ::tokuly::social::v1::Bump& a, const ::tokuly::social::v1::Bump& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Bump& a, const ::tokuly::social::v1::Bump& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BumpRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.accuracy_meters != 0) obj["accuracyMeters"] = toJsonValue(value.accuracy_meters);
  if (value.shaken_at.seconds != 0 || value.shaken_at.nanos != 0) obj["shakenAt"] = toJsonValue(value.shaken_at);
  if (value.intensity != 0) obj["intensity"] = toJsonValue(value.intensity);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BumpRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("accuracyMeters")) fromJsonValue(json["accuracyMeters"], out.accuracy_meters);
  if (json.contains("shakenAt")) fromJsonValue(json["shakenAt"], out.shaken_at);
  if (json.contains("intensity")) fromJsonValue(json["intensity"], out.intensity);
}
inline bool operator==(const ::tokuly::social::v1::BumpRequest& a, const ::tokuly::social::v1::BumpRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BumpRequest& a, const ::tokuly::social::v1::BumpRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BumpResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bumps.empty()) obj["bumps"] = toJsonValue(value.bumps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BumpResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bumps")) fromJsonValue(json["bumps"], out.bumps);
}
inline bool operator==(const ::tokuly::social::v1::BumpResponse& a, const ::tokuly::social::v1::BumpResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BumpResponse& a, const ::tokuly::social::v1::BumpResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::social::v1::BuzzEvent& a, const ::tokuly::social::v1::BuzzEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BuzzEvent& a, const ::tokuly::social::v1::BuzzEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::BuzzRequest& a, const ::tokuly::social::v1::BuzzRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BuzzRequest& a, const ::tokuly::social::v1::BuzzRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::BuzzResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::BuzzResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::BuzzResponse& a, const ::tokuly::social::v1::BuzzResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::BuzzResponse& a, const ::tokuly::social::v1::BuzzResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFollowRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFollowRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
}
inline bool operator==(const ::tokuly::social::v1::CancelFollowRequestRequest& a, const ::tokuly::social::v1::CancelFollowRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CancelFollowRequestRequest& a, const ::tokuly::social::v1::CancelFollowRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFollowRequestResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFollowRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::CancelFollowRequestResponse& a, const ::tokuly::social::v1::CancelFollowRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CancelFollowRequestResponse& a, const ::tokuly::social::v1::CancelFollowRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFriendRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFriendRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
}
inline bool operator==(const ::tokuly::social::v1::CancelFriendRequestRequest& a, const ::tokuly::social::v1::CancelFriendRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CancelFriendRequestRequest& a, const ::tokuly::social::v1::CancelFriendRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CancelFriendRequestResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CancelFriendRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::CancelFriendRequestResponse& a, const ::tokuly::social::v1::CancelFriendRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CancelFriendRequestResponse& a, const ::tokuly::social::v1::CancelFriendRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Circle& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.color) != 0) obj["color"] = toJsonValue(value.color);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Circle& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::social::v1::Circle& a, const ::tokuly::social::v1::Circle& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Circle& a, const ::tokuly::social::v1::Circle& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CircleCandidate& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.friend_ != 0) obj["friend"] = toJsonValue(value.friend_);
  if (value.follower != 0) obj["follower"] = toJsonValue(value.follower);
  if (value.member != 0) obj["member"] = toJsonValue(value.member);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleCandidate& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
  if (json.contains("follower")) fromJsonValue(json["follower"], out.follower);
  if (json.contains("member")) fromJsonValue(json["member"], out.member);
}
inline bool operator==(const ::tokuly::social::v1::CircleCandidate& a, const ::tokuly::social::v1::CircleCandidate& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CircleCandidate& a, const ::tokuly::social::v1::CircleCandidate& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CircleMember& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.added_at.seconds != 0 || value.added_at.nanos != 0) obj["addedAt"] = toJsonValue(value.added_at);
  if (value.friend_ != 0) obj["friend"] = toJsonValue(value.friend_);
  if (value.follower != 0) obj["follower"] = toJsonValue(value.follower);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CircleMember& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("addedAt")) fromJsonValue(json["addedAt"], out.added_at);
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
  if (json.contains("follower")) fromJsonValue(json["follower"], out.follower);
}
inline bool operator==(const ::tokuly::social::v1::CircleMember& a, const ::tokuly::social::v1::CircleMember& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CircleMember& a, const ::tokuly::social::v1::CircleMember& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ContactMatch& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.contact_hash.empty()) obj["contactHash"] = toJsonValue(value.contact_hash);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ContactMatch& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("contactHash")) fromJsonValue(json["contactHash"], out.contact_hash);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
}
inline bool operator==(const ::tokuly::social::v1::ContactMatch& a, const ::tokuly::social::v1::ContactMatch& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ContactMatch& a, const ::tokuly::social::v1::ContactMatch& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CreateCircleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.color) != 0) obj["color"] = toJsonValue(value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CreateCircleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::social::v1::CreateCircleRequest& a, const ::tokuly::social::v1::CreateCircleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CreateCircleRequest& a, const ::tokuly::social::v1::CreateCircleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::CreateCircleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.circle) obj["circle"] = toJsonValue(*value.circle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::CreateCircleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circle")) fromJsonValue(json["circle"], out.circle);
}
inline bool operator==(const ::tokuly::social::v1::CreateCircleResponse& a, const ::tokuly::social::v1::CreateCircleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::CreateCircleResponse& a, const ::tokuly::social::v1::CreateCircleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DeleteCircleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DeleteCircleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::social::v1::DeleteCircleRequest& a, const ::tokuly::social::v1::DeleteCircleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DeleteCircleRequest& a, const ::tokuly::social::v1::DeleteCircleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DeleteCircleResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DeleteCircleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::DeleteCircleResponse& a, const ::tokuly::social::v1::DeleteCircleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DeleteCircleResponse& a, const ::tokuly::social::v1::DeleteCircleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DiscoverNearbyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.accuracy_meters != 0) obj["accuracyMeters"] = toJsonValue(value.accuracy_meters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DiscoverNearbyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("accuracyMeters")) fromJsonValue(json["accuracyMeters"], out.accuracy_meters);
}
inline bool operator==(const ::tokuly::social::v1::DiscoverNearbyRequest& a, const ::tokuly::social::v1::DiscoverNearbyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DiscoverNearbyRequest& a, const ::tokuly::social::v1::DiscoverNearbyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DiscoverNearbyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DiscoverNearbyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
}
inline bool operator==(const ::tokuly::social::v1::DiscoverNearbyResponse& a, const ::tokuly::social::v1::DiscoverNearbyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DiscoverNearbyResponse& a, const ::tokuly::social::v1::DiscoverNearbyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissFollowSuggestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissFollowSuggestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::DismissFollowSuggestionRequest& a, const ::tokuly::social::v1::DismissFollowSuggestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DismissFollowSuggestionRequest& a, const ::tokuly::social::v1::DismissFollowSuggestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissFollowSuggestionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissFollowSuggestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::DismissFollowSuggestionResponse& a, const ::tokuly::social::v1::DismissFollowSuggestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DismissFollowSuggestionResponse& a, const ::tokuly::social::v1::DismissFollowSuggestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissSuggestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissSuggestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::DismissSuggestionRequest& a, const ::tokuly::social::v1::DismissSuggestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DismissSuggestionRequest& a, const ::tokuly::social::v1::DismissSuggestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::DismissSuggestionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::DismissSuggestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::DismissSuggestionResponse& a, const ::tokuly::social::v1::DismissSuggestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::DismissSuggestionResponse& a, const ::tokuly::social::v1::DismissSuggestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.followed_at.seconds != 0 || value.followed_at.nanos != 0) obj["followedAt"] = toJsonValue(value.followed_at);
  if (value.relation) obj["relation"] = toJsonValue(*value.relation);
  if (value.prefs) obj["prefs"] = toJsonValue(*value.prefs);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("followedAt")) fromJsonValue(json["followedAt"], out.followed_at);
  if (json.contains("relation")) fromJsonValue(json["relation"], out.relation);
  if (json.contains("prefs")) fromJsonValue(json["prefs"], out.prefs);
}
inline bool operator==(const ::tokuly::social::v1::FollowEntry& a, const ::tokuly::social::v1::FollowEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowEntry& a, const ::tokuly::social::v1::FollowEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowPrefs& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.muted != 0) obj["muted"] = toJsonValue(value.muted);
  if (value.muted_until.seconds != 0 || value.muted_until.nanos != 0) obj["mutedUntil"] = toJsonValue(value.muted_until);
  if (static_cast<int32_t>(value.notify_level) != 0) obj["notifyLevel"] = toJsonValue(value.notify_level);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowPrefs& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("mutedUntil")) fromJsonValue(json["mutedUntil"], out.muted_until);
  if (json.contains("notifyLevel")) fromJsonValue(json["notifyLevel"], out.notify_level);
}
inline bool operator==(const ::tokuly::social::v1::FollowPrefs& a, const ::tokuly::social::v1::FollowPrefs& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowPrefs& a, const ::tokuly::social::v1::FollowPrefs& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRelation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.following) != 0) obj["following"] = toJsonValue(value.following);
  if (value.follows_you != 0) obj["followsYou"] = toJsonValue(value.follows_you);
  if (value.friends != 0) obj["friends"] = toJsonValue(value.friends);
  if (value.self != 0) obj["self"] = toJsonValue(value.self);
  if (value.blocked != 0) obj["blocked"] = toJsonValue(value.blocked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRelation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
  if (json.contains("followsYou")) fromJsonValue(json["followsYou"], out.follows_you);
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
  if (json.contains("self")) fromJsonValue(json["self"], out.self);
  if (json.contains("blocked")) fromJsonValue(json["blocked"], out.blocked);
}
inline bool operator==(const ::tokuly::social::v1::FollowRelation& a, const ::tokuly::social::v1::FollowRelation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowRelation& a, const ::tokuly::social::v1::FollowRelation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::social::v1::FollowRequest::Oneof_target_user_id>(&value.target)) {
    obj["userId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::FollowRequest::Oneof_target_handle>(&value.target)) {
    obj["handle"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) {
    ::tokuly::social::v1::FollowRequest::Oneof_target_user_id alt;
    fromJsonValue(json["userId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("handle")) {
    ::tokuly::social::v1::FollowRequest::Oneof_target_handle alt;
    fromJsonValue(json["handle"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::social::v1::FollowRequest& a, const ::tokuly::social::v1::FollowRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowRequest& a, const ::tokuly::social::v1::FollowRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowRequestEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (value.to) obj["to"] = toJsonValue(*value.to);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.known_follower_count != 0) obj["knownFollowerCount"] = toJsonValue(value.known_follower_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowRequestEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("knownFollowerCount")) fromJsonValue(json["knownFollowerCount"], out.known_follower_count);
}
inline bool operator==(const ::tokuly::social::v1::FollowRequestEntry& a, const ::tokuly::social::v1::FollowRequestEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowRequestEntry& a, const ::tokuly::social::v1::FollowRequestEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::social::v1::FollowResponse& a, const ::tokuly::social::v1::FollowResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowResponse& a, const ::tokuly::social::v1::FollowResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.locked != 0) obj["locked"] = toJsonValue(value.locked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("locked")) fromJsonValue(json["locked"], out.locked);
}
inline bool operator==(const ::tokuly::social::v1::FollowSettings& a, const ::tokuly::social::v1::FollowSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowSettings& a, const ::tokuly::social::v1::FollowSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSuggestion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.reasons.empty()) obj["reasons"] = toJsonValue(value.reasons);
  if (!value.followed_by.empty()) obj["followedBy"] = toJsonValue(value.followed_by);
  if (value.followed_by_count != 0) obj["followedByCount"] = toJsonValue(value.followed_by_count);
  if (value.relation) obj["relation"] = toJsonValue(*value.relation);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSuggestion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("reasons")) fromJsonValue(json["reasons"], out.reasons);
  if (json.contains("followedBy")) fromJsonValue(json["followedBy"], out.followed_by);
  if (json.contains("followedByCount")) fromJsonValue(json["followedByCount"], out.followed_by_count);
  if (json.contains("relation")) fromJsonValue(json["relation"], out.relation);
}
inline bool operator==(const ::tokuly::social::v1::FollowSuggestion& a, const ::tokuly::social::v1::FollowSuggestion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowSuggestion& a, const ::tokuly::social::v1::FollowSuggestion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FollowSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.follower_count != 0) obj["followerCount"] = toJsonValue(value.follower_count);
  if (value.following_count != 0) obj["followingCount"] = toJsonValue(value.following_count);
  if (value.relation) obj["relation"] = toJsonValue(*value.relation);
  if (value.locked != 0) obj["locked"] = toJsonValue(value.locked);
  if (value.known_follower_count != 0) obj["knownFollowerCount"] = toJsonValue(value.known_follower_count);
  if (!value.known_followers.empty()) obj["knownFollowers"] = toJsonValue(value.known_followers);
  if (value.prefs) obj["prefs"] = toJsonValue(*value.prefs);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FollowSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("followerCount")) fromJsonValue(json["followerCount"], out.follower_count);
  if (json.contains("followingCount")) fromJsonValue(json["followingCount"], out.following_count);
  if (json.contains("relation")) fromJsonValue(json["relation"], out.relation);
  if (json.contains("locked")) fromJsonValue(json["locked"], out.locked);
  if (json.contains("knownFollowerCount")) fromJsonValue(json["knownFollowerCount"], out.known_follower_count);
  if (json.contains("knownFollowers")) fromJsonValue(json["knownFollowers"], out.known_followers);
  if (json.contains("prefs")) fromJsonValue(json["prefs"], out.prefs);
}
inline bool operator==(const ::tokuly::social::v1::FollowSummary& a, const ::tokuly::social::v1::FollowSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FollowSummary& a, const ::tokuly::social::v1::FollowSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Friend& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.friends_since.seconds != 0 || value.friends_since.nanos != 0) obj["friendsSince"] = toJsonValue(value.friends_since);
  if (!value.nickname.empty()) obj["nickname"] = toJsonValue(value.nickname);
  if (value.favorite != 0) obj["favorite"] = toJsonValue(value.favorite);
  if (value.best_friend_rank != 0) obj["bestFriendRank"] = toJsonValue(value.best_friend_rank);
  if (value.muted != 0) obj["muted"] = toJsonValue(value.muted);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  if (value.online != 0) obj["online"] = toJsonValue(value.online);
  if (value.last_seen_at.seconds != 0 || value.last_seen_at.nanos != 0) obj["lastSeenAt"] = toJsonValue(value.last_seen_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Friend& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("friendsSince")) fromJsonValue(json["friendsSince"], out.friends_since);
  if (json.contains("nickname")) fromJsonValue(json["nickname"], out.nickname);
  if (json.contains("favorite")) fromJsonValue(json["favorite"], out.favorite);
  if (json.contains("bestFriendRank")) fromJsonValue(json["bestFriendRank"], out.best_friend_rank);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("lastSeenAt")) fromJsonValue(json["lastSeenAt"], out.last_seen_at);
}
inline bool operator==(const ::tokuly::social::v1::Friend& a, const ::tokuly::social::v1::Friend& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Friend& a, const ::tokuly::social::v1::Friend& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::FriendRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (value.to) obj["to"] = toJsonValue(*value.to);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.mutual_friend_count != 0) obj["mutualFriendCount"] = toJsonValue(value.mutual_friend_count);
  if (!value.mutual_friends.empty()) obj["mutualFriends"] = toJsonValue(value.mutual_friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::FriendRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("mutualFriendCount")) fromJsonValue(json["mutualFriendCount"], out.mutual_friend_count);
  if (json.contains("mutualFriends")) fromJsonValue(json["mutualFriends"], out.mutual_friends);
}
inline bool operator==(const ::tokuly::social::v1::FriendRequest& a, const ::tokuly::social::v1::FriendRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::FriendRequest& a, const ::tokuly::social::v1::FriendRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Friendship& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.bump_count != 0) obj["bumpCount"] = toJsonValue(value.bump_count);
  if (value.last_bump_at.seconds != 0 || value.last_bump_at.nanos != 0) obj["lastBumpAt"] = toJsonValue(value.last_bump_at);
  if (value.time_together_seconds != 0) obj["timeTogetherSeconds"] = toJsonValue(value.time_together_seconds);
  if (value.nights_together != 0) obj["nightsTogether"] = toJsonValue(value.nights_together);
  if (value.streak_weeks != 0) obj["streakWeeks"] = toJsonValue(value.streak_weeks);
  if (!value.titles.empty()) obj["titles"] = toJsonValue(value.titles);
  if (value.mutual_friend_count != 0) obj["mutualFriendCount"] = toJsonValue(value.mutual_friend_count);
  if (value.interaction_score != 0) obj["interactionScore"] = toJsonValue(value.interaction_score);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Friendship& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("bumpCount")) fromJsonValue(json["bumpCount"], out.bump_count);
  if (json.contains("lastBumpAt")) fromJsonValue(json["lastBumpAt"], out.last_bump_at);
  if (json.contains("timeTogetherSeconds")) fromJsonValue(json["timeTogetherSeconds"], out.time_together_seconds);
  if (json.contains("nightsTogether")) fromJsonValue(json["nightsTogether"], out.nights_together);
  if (json.contains("streakWeeks")) fromJsonValue(json["streakWeeks"], out.streak_weeks);
  if (json.contains("titles")) fromJsonValue(json["titles"], out.titles);
  if (json.contains("mutualFriendCount")) fromJsonValue(json["mutualFriendCount"], out.mutual_friend_count);
  if (json.contains("interactionScore")) fromJsonValue(json["interactionScore"], out.interaction_score);
}
inline bool operator==(const ::tokuly::social::v1::Friendship& a, const ::tokuly::social::v1::Friendship& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Friendship& a, const ::tokuly::social::v1::Friendship& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetCircleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetCircleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::social::v1::GetCircleRequest& a, const ::tokuly::social::v1::GetCircleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetCircleRequest& a, const ::tokuly::social::v1::GetCircleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetCircleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.circle) obj["circle"] = toJsonValue(*value.circle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetCircleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circle")) fromJsonValue(json["circle"], out.circle);
}
inline bool operator==(const ::tokuly::social::v1::GetCircleResponse& a, const ::tokuly::social::v1::GetCircleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetCircleResponse& a, const ::tokuly::social::v1::GetCircleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::GetFollowSettingsRequest& a, const ::tokuly::social::v1::GetFollowSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFollowSettingsRequest& a, const ::tokuly::social::v1::GetFollowSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  if (value.pending_request_count != 0) obj["pendingRequestCount"] = toJsonValue(value.pending_request_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("pendingRequestCount")) fromJsonValue(json["pendingRequestCount"], out.pending_request_count);
}
inline bool operator==(const ::tokuly::social::v1::GetFollowSettingsResponse& a, const ::tokuly::social::v1::GetFollowSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFollowSettingsResponse& a, const ::tokuly::social::v1::GetFollowSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSummaryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSummaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::GetFollowSummaryRequest& a, const ::tokuly::social::v1::GetFollowSummaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFollowSummaryRequest& a, const ::tokuly::social::v1::GetFollowSummaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFollowSummaryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFollowSummaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
}
inline bool operator==(const ::tokuly::social::v1::GetFollowSummaryResponse& a, const ::tokuly::social::v1::GetFollowSummaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFollowSummaryResponse& a, const ::tokuly::social::v1::GetFollowSummaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFriendshipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFriendshipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::GetFriendshipRequest& a, const ::tokuly::social::v1::GetFriendshipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFriendshipRequest& a, const ::tokuly::social::v1::GetFriendshipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetFriendshipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friendship) obj["friendship"] = toJsonValue(*value.friendship);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetFriendshipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friendship")) fromJsonValue(json["friendship"], out.friendship);
}
inline bool operator==(const ::tokuly::social::v1::GetFriendshipResponse& a, const ::tokuly::social::v1::GetFriendshipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetFriendshipResponse& a, const ::tokuly::social::v1::GetFriendshipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMapViewsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMapViewsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::GetMapViewsRequest& a, const ::tokuly::social::v1::GetMapViewsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetMapViewsRequest& a, const ::tokuly::social::v1::GetMapViewsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMapViewsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (!value.viewers.empty()) obj["viewers"] = toJsonValue(value.viewers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMapViewsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
}
inline bool operator==(const ::tokuly::social::v1::GetMapViewsResponse& a, const ::tokuly::social::v1::GetMapViewsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetMapViewsResponse& a, const ::tokuly::social::v1::GetMapViewsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMyInviteRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMyInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::GetMyInviteRequest& a, const ::tokuly::social::v1::GetMyInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetMyInviteRequest& a, const ::tokuly::social::v1::GetMyInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::GetMyInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.invite) obj["invite"] = toJsonValue(*value.invite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::GetMyInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invite")) fromJsonValue(json["invite"], out.invite);
}
inline bool operator==(const ::tokuly::social::v1::GetMyInviteResponse& a, const ::tokuly::social::v1::GetMyInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::GetMyInviteResponse& a, const ::tokuly::social::v1::GetMyInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Invite& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.intro_count != 0) obj["introCount"] = toJsonValue(value.intro_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Invite& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("introCount")) fromJsonValue(json["introCount"], out.intro_count);
}
inline bool operator==(const ::tokuly::social::v1::Invite& a, const ::tokuly::social::v1::Invite& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Invite& a, const ::tokuly::social::v1::Invite& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::social::v1::KnockEvent& a, const ::tokuly::social::v1::KnockEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::KnockEvent& a, const ::tokuly::social::v1::KnockEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::social::v1::KnockRequest& a, const ::tokuly::social::v1::KnockRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::KnockRequest& a, const ::tokuly::social::v1::KnockRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::KnockResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::KnockResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::KnockResponse& a, const ::tokuly::social::v1::KnockResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::KnockResponse& a, const ::tokuly::social::v1::KnockResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBestFriendsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBestFriendsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::ListBestFriendsRequest& a, const ::tokuly::social::v1::ListBestFriendsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBestFriendsRequest& a, const ::tokuly::social::v1::ListBestFriendsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBestFriendsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBestFriendsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
}
inline bool operator==(const ::tokuly::social::v1::ListBestFriendsResponse& a, const ::tokuly::social::v1::ListBestFriendsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBestFriendsResponse& a, const ::tokuly::social::v1::ListBestFriendsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBlockedUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBlockedUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListBlockedUsersRequest& a, const ::tokuly::social::v1::ListBlockedUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBlockedUsersRequest& a, const ::tokuly::social::v1::ListBlockedUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBlockedUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBlockedUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListBlockedUsersResponse& a, const ::tokuly::social::v1::ListBlockedUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBlockedUsersResponse& a, const ::tokuly::social::v1::ListBlockedUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBumpsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.with_user_id.empty()) obj["withUserId"] = toJsonValue(value.with_user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBumpsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("withUserId")) fromJsonValue(json["withUserId"], out.with_user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListBumpsRequest& a, const ::tokuly::social::v1::ListBumpsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBumpsRequest& a, const ::tokuly::social::v1::ListBumpsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListBumpsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bumps.empty()) obj["bumps"] = toJsonValue(value.bumps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListBumpsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bumps")) fromJsonValue(json["bumps"], out.bumps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListBumpsResponse& a, const ::tokuly::social::v1::ListBumpsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListBumpsResponse& a, const ::tokuly::social::v1::ListBumpsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleCandidatesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleCandidatesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListCircleCandidatesRequest& a, const ::tokuly::social::v1::ListCircleCandidatesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCircleCandidatesRequest& a, const ::tokuly::social::v1::ListCircleCandidatesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleCandidatesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.candidates.empty()) obj["candidates"] = toJsonValue(value.candidates);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleCandidatesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("candidates")) fromJsonValue(json["candidates"], out.candidates);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListCircleCandidatesResponse& a, const ::tokuly::social::v1::ListCircleCandidatesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCircleCandidatesResponse& a, const ::tokuly::social::v1::ListCircleCandidatesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListCircleMembersRequest& a, const ::tokuly::social::v1::ListCircleMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCircleMembersRequest& a, const ::tokuly::social::v1::ListCircleMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCircleMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCircleMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
}
inline bool operator==(const ::tokuly::social::v1::ListCircleMembersResponse& a, const ::tokuly::social::v1::ListCircleMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCircleMembersResponse& a, const ::tokuly::social::v1::ListCircleMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCirclesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCirclesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::ListCirclesRequest& a, const ::tokuly::social::v1::ListCirclesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCirclesRequest& a, const ::tokuly::social::v1::ListCirclesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListCirclesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circles.empty()) obj["circles"] = toJsonValue(value.circles);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListCirclesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circles")) fromJsonValue(json["circles"], out.circles);
}
inline bool operator==(const ::tokuly::social::v1::ListCirclesResponse& a, const ::tokuly::social::v1::ListCirclesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListCirclesResponse& a, const ::tokuly::social::v1::ListCirclesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowRequestsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.direction) != 0) obj["direction"] = toJsonValue(value.direction);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowRequestsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("direction")) fromJsonValue(json["direction"], out.direction);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowRequestsRequest& a, const ::tokuly::social::v1::ListFollowRequestsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowRequestsRequest& a, const ::tokuly::social::v1::ListFollowRequestsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowRequestsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.requests.empty()) obj["requests"] = toJsonValue(value.requests);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.incoming_count != 0) obj["incomingCount"] = toJsonValue(value.incoming_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowRequestsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("incomingCount")) fromJsonValue(json["incomingCount"], out.incoming_count);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowRequestsResponse& a, const ::tokuly::social::v1::ListFollowRequestsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowRequestsResponse& a, const ::tokuly::social::v1::ListFollowRequestsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowSuggestionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowSuggestionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowSuggestionsRequest& a, const ::tokuly::social::v1::ListFollowSuggestionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowSuggestionsRequest& a, const ::tokuly::social::v1::ListFollowSuggestionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowSuggestionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.suggestions.empty()) obj["suggestions"] = toJsonValue(value.suggestions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowSuggestionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("suggestions")) fromJsonValue(json["suggestions"], out.suggestions);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowSuggestionsResponse& a, const ::tokuly::social::v1::ListFollowSuggestionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowSuggestionsResponse& a, const ::tokuly::social::v1::ListFollowSuggestionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.list) != 0) obj["list"] = toJsonValue(value.list);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowsRequest& a, const ::tokuly::social::v1::ListFollowsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowsRequest& a, const ::tokuly::social::v1::ListFollowsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFollowsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFollowsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
}
inline bool operator==(const ::tokuly::social::v1::ListFollowsResponse& a, const ::tokuly::social::v1::ListFollowsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFollowsResponse& a, const ::tokuly::social::v1::ListFollowsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendRequestsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.direction) != 0) obj["direction"] = toJsonValue(value.direction);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendRequestsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("direction")) fromJsonValue(json["direction"], out.direction);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListFriendRequestsRequest& a, const ::tokuly::social::v1::ListFriendRequestsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFriendRequestsRequest& a, const ::tokuly::social::v1::ListFriendRequestsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendRequestsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.requests.empty()) obj["requests"] = toJsonValue(value.requests);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.incoming_count != 0) obj["incomingCount"] = toJsonValue(value.incoming_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendRequestsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("incomingCount")) fromJsonValue(json["incomingCount"], out.incoming_count);
}
inline bool operator==(const ::tokuly::social::v1::ListFriendRequestsResponse& a, const ::tokuly::social::v1::ListFriendRequestsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFriendRequestsResponse& a, const ::tokuly::social::v1::ListFriendRequestsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListFriendsRequest& a, const ::tokuly::social::v1::ListFriendsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFriendsRequest& a, const ::tokuly::social::v1::ListFriendsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListFriendsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListFriendsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
}
inline bool operator==(const ::tokuly::social::v1::ListFriendsResponse& a, const ::tokuly::social::v1::ListFriendsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListFriendsResponse& a, const ::tokuly::social::v1::ListFriendsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListIntrosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListIntrosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::social::v1::ListIntrosRequest& a, const ::tokuly::social::v1::ListIntrosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListIntrosRequest& a, const ::tokuly::social::v1::ListIntrosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListIntrosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListIntrosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
}
inline bool operator==(const ::tokuly::social::v1::ListIntrosResponse& a, const ::tokuly::social::v1::ListIntrosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListIntrosResponse& a, const ::tokuly::social::v1::ListIntrosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListPendingMapReactionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListPendingMapReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::ListPendingMapReactionsRequest& a, const ::tokuly::social::v1::ListPendingMapReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListPendingMapReactionsRequest& a, const ::tokuly::social::v1::ListPendingMapReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListPendingMapReactionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListPendingMapReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::social::v1::ListPendingMapReactionsResponse& a, const ::tokuly::social::v1::ListPendingMapReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListPendingMapReactionsResponse& a, const ::tokuly::social::v1::ListPendingMapReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListSuggestionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListSuggestionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::social::v1::ListSuggestionsRequest& a, const ::tokuly::social::v1::ListSuggestionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListSuggestionsRequest& a, const ::tokuly::social::v1::ListSuggestionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ListSuggestionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.suggestions.empty()) obj["suggestions"] = toJsonValue(value.suggestions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ListSuggestionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("suggestions")) fromJsonValue(json["suggestions"], out.suggestions);
}
inline bool operator==(const ::tokuly::social::v1::ListSuggestionsResponse& a, const ::tokuly::social::v1::ListSuggestionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ListSuggestionsResponse& a, const ::tokuly::social::v1::ListSuggestionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MapReaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.intensity != 0) obj["intensity"] = toJsonValue(value.intensity);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapReaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("intensity")) fromJsonValue(json["intensity"], out.intensity);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::social::v1::MapReaction& a, const ::tokuly::social::v1::MapReaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::MapReaction& a, const ::tokuly::social::v1::MapReaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MapViewEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (value.viewer_count_24h != 0) obj["viewerCount24h"] = toJsonValue(value.viewer_count_24h);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MapViewEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("viewerCount24h")) fromJsonValue(json["viewerCount24h"], out.viewer_count_24h);
}
inline bool operator==(const ::tokuly::social::v1::MapViewEvent& a, const ::tokuly::social::v1::MapViewEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::MapViewEvent& a, const ::tokuly::social::v1::MapViewEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MatchContactsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.contact_hashes.empty()) obj["contactHashes"] = toJsonValue(value.contact_hashes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MatchContactsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("contactHashes")) fromJsonValue(json["contactHashes"], out.contact_hashes);
}
inline bool operator==(const ::tokuly::social::v1::MatchContactsRequest& a, const ::tokuly::social::v1::MatchContactsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::MatchContactsRequest& a, const ::tokuly::social::v1::MatchContactsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::MatchContactsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.matches.empty()) obj["matches"] = toJsonValue(value.matches);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::MatchContactsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("matches")) fromJsonValue(json["matches"], out.matches);
}
inline bool operator==(const ::tokuly::social::v1::MatchContactsResponse& a, const ::tokuly::social::v1::MatchContactsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::MatchContactsResponse& a, const ::tokuly::social::v1::MatchContactsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::NearbyUser& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::NearbyUser& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
}
inline bool operator==(const ::tokuly::social::v1::NearbyUser& a, const ::tokuly::social::v1::NearbyUser& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::NearbyUser& a, const ::tokuly::social::v1::NearbyUser& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RecordMapViewRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RecordMapViewRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::RecordMapViewRequest& a, const ::tokuly::social::v1::RecordMapViewRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RecordMapViewRequest& a, const ::tokuly::social::v1::RecordMapViewRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RecordMapViewResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RecordMapViewResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::RecordMapViewResponse& a, const ::tokuly::social::v1::RecordMapViewResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RecordMapViewResponse& a, const ::tokuly::social::v1::RecordMapViewResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveCircleMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveCircleMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::social::v1::RemoveCircleMembersRequest& a, const ::tokuly::social::v1::RemoveCircleMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveCircleMembersRequest& a, const ::tokuly::social::v1::RemoveCircleMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveCircleMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.circle) obj["circle"] = toJsonValue(*value.circle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveCircleMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circle")) fromJsonValue(json["circle"], out.circle);
}
inline bool operator==(const ::tokuly::social::v1::RemoveCircleMembersResponse& a, const ::tokuly::social::v1::RemoveCircleMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveCircleMembersResponse& a, const ::tokuly::social::v1::RemoveCircleMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFollowerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFollowerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::RemoveFollowerRequest& a, const ::tokuly::social::v1::RemoveFollowerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveFollowerRequest& a, const ::tokuly::social::v1::RemoveFollowerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFollowerResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFollowerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::RemoveFollowerResponse& a, const ::tokuly::social::v1::RemoveFollowerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveFollowerResponse& a, const ::tokuly::social::v1::RemoveFollowerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFriendRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFriendRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::RemoveFriendRequest& a, const ::tokuly::social::v1::RemoveFriendRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveFriendRequest& a, const ::tokuly::social::v1::RemoveFriendRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RemoveFriendResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RemoveFriendResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::RemoveFriendResponse& a, const ::tokuly::social::v1::RemoveFriendResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RemoveFriendResponse& a, const ::tokuly::social::v1::RemoveFriendResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ReorderCirclesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_ids.empty()) obj["circleIds"] = toJsonValue(value.circle_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ReorderCirclesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleIds")) fromJsonValue(json["circleIds"], out.circle_ids);
}
inline bool operator==(const ::tokuly::social::v1::ReorderCirclesRequest& a, const ::tokuly::social::v1::ReorderCirclesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ReorderCirclesRequest& a, const ::tokuly::social::v1::ReorderCirclesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ReorderCirclesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circles.empty()) obj["circles"] = toJsonValue(value.circles);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ReorderCirclesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circles")) fromJsonValue(json["circles"], out.circles);
}
inline bool operator==(const ::tokuly::social::v1::ReorderCirclesResponse& a, const ::tokuly::social::v1::ReorderCirclesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ReorderCirclesResponse& a, const ::tokuly::social::v1::ReorderCirclesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResetMyInviteRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResetMyInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::ResetMyInviteRequest& a, const ::tokuly::social::v1::ResetMyInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ResetMyInviteRequest& a, const ::tokuly::social::v1::ResetMyInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResetMyInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.invite) obj["invite"] = toJsonValue(*value.invite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResetMyInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invite")) fromJsonValue(json["invite"], out.invite);
}
inline bool operator==(const ::tokuly::social::v1::ResetMyInviteResponse& a, const ::tokuly::social::v1::ResetMyInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ResetMyInviteResponse& a, const ::tokuly::social::v1::ResetMyInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResolveInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResolveInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::social::v1::ResolveInviteRequest& a, const ::tokuly::social::v1::ResolveInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ResolveInviteRequest& a, const ::tokuly::social::v1::ResolveInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::ResolveInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.inviter) obj["inviter"] = toJsonValue(*value.inviter);
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::ResolveInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("inviter")) fromJsonValue(json["inviter"], out.inviter);
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
}
inline bool operator==(const ::tokuly::social::v1::ResolveInviteResponse& a, const ::tokuly::social::v1::ResolveInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::ResolveInviteResponse& a, const ::tokuly::social::v1::ResolveInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFollowRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  if (value.approve != 0) obj["approve"] = toJsonValue(value.approve);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFollowRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
  if (json.contains("approve")) fromJsonValue(json["approve"], out.approve);
}
inline bool operator==(const ::tokuly::social::v1::RespondFollowRequestRequest& a, const ::tokuly::social::v1::RespondFollowRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RespondFollowRequestRequest& a, const ::tokuly::social::v1::RespondFollowRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFollowRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.follower) obj["follower"] = toJsonValue(*value.follower);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFollowRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("follower")) fromJsonValue(json["follower"], out.follower);
}
inline bool operator==(const ::tokuly::social::v1::RespondFollowRequestResponse& a, const ::tokuly::social::v1::RespondFollowRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RespondFollowRequestResponse& a, const ::tokuly::social::v1::RespondFollowRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFriendRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.request_id.empty()) obj["requestId"] = toJsonValue(value.request_id);
  if (value.accept != 0) obj["accept"] = toJsonValue(value.accept);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFriendRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requestId")) fromJsonValue(json["requestId"], out.request_id);
  if (json.contains("accept")) fromJsonValue(json["accept"], out.accept);
}
inline bool operator==(const ::tokuly::social::v1::RespondFriendRequestRequest& a, const ::tokuly::social::v1::RespondFriendRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RespondFriendRequestRequest& a, const ::tokuly::social::v1::RespondFriendRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::RespondFriendRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::RespondFriendRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
}
inline bool operator==(const ::tokuly::social::v1::RespondFriendRequestResponse& a, const ::tokuly::social::v1::RespondFriendRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::RespondFriendRequestResponse& a, const ::tokuly::social::v1::RespondFriendRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendFriendRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (auto* alt = std::get_if<::tokuly::social::v1::SendFriendRequestRequest::Oneof_target_user_id>(&value.target)) {
    obj["userId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SendFriendRequestRequest::Oneof_target_handle>(&value.target)) {
    obj["handle"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendFriendRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("userId")) {
    ::tokuly::social::v1::SendFriendRequestRequest::Oneof_target_user_id alt;
    fromJsonValue(json["userId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("handle")) {
    ::tokuly::social::v1::SendFriendRequestRequest::Oneof_target_handle alt;
    fromJsonValue(json["handle"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::social::v1::SendFriendRequestRequest& a, const ::tokuly::social::v1::SendFriendRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::SendFriendRequestRequest& a, const ::tokuly::social::v1::SendFriendRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendFriendRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendFriendRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::social::v1::SendFriendRequestResponse& a, const ::tokuly::social::v1::SendFriendRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::SendFriendRequestResponse& a, const ::tokuly::social::v1::SendFriendRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendMapReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.intensity != 0) obj["intensity"] = toJsonValue(value.intensity);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendMapReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("intensity")) fromJsonValue(json["intensity"], out.intensity);
}
inline bool operator==(const ::tokuly::social::v1::SendMapReactionRequest& a, const ::tokuly::social::v1::SendMapReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::SendMapReactionRequest& a, const ::tokuly::social::v1::SendMapReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SendMapReactionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SendMapReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::social::v1::SendMapReactionResponse& a, const ::tokuly::social::v1::SendMapReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::SendMapReactionResponse& a, const ::tokuly::social::v1::SendMapReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::SocialEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_received>(&value.event)) {
    if (alt->value) obj["friendRequestReceived"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_accepted>(&value.event)) {
    if (alt->value) obj["friendRequestAccepted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_friend_removed_user_id>(&value.event)) {
    obj["friendRemovedUserId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_bump>(&value.event)) {
    if (alt->value) obj["bump"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_friends_bumped>(&value.event)) {
    if (alt->value) obj["friendsBumped"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_buzz>(&value.event)) {
    if (alt->value) obj["buzz"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_knock>(&value.event)) {
    if (alt->value) obj["knock"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_map_reaction>(&value.event)) {
    if (alt->value) obj["mapReaction"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_map_view>(&value.event)) {
    if (alt->value) obj["mapView"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_cancelled_id>(&value.event)) {
    obj["friendRequestCancelledId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_received>(&value.event)) {
    if (alt->value) obj["followRequestReceived"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_cancelled_id>(&value.event)) {
    obj["followRequestCancelledId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_approved>(&value.event)) {
    if (alt->value) obj["followRequestApproved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_new_follower>(&value.event)) {
    if (alt->value) obj["newFollower"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::social::v1::SocialEvent::Oneof_event_blocked_user_id>(&value.event)) {
    obj["blockedUserId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::SocialEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friendRequestReceived")) {
    auto tmp = std::make_unique<::tokuly::social::v1::FriendRequest>();
    fromJsonValue(json["friendRequestReceived"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_received{std::move(tmp)};
  }
  if (json.contains("friendRequestAccepted")) {
    auto tmp = std::make_unique<::tokuly::social::v1::Friend>();
    fromJsonValue(json["friendRequestAccepted"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_accepted{std::move(tmp)};
  }
  if (json.contains("friendRemovedUserId")) {
    ::tokuly::social::v1::SocialEvent::Oneof_event_friend_removed_user_id alt;
    fromJsonValue(json["friendRemovedUserId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("bump")) {
    auto tmp = std::make_unique<::tokuly::social::v1::Bump>();
    fromJsonValue(json["bump"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_bump{std::move(tmp)};
  }
  if (json.contains("friendsBumped")) {
    auto tmp = std::make_unique<::tokuly::social::v1::Bump>();
    fromJsonValue(json["friendsBumped"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_friends_bumped{std::move(tmp)};
  }
  if (json.contains("buzz")) {
    auto tmp = std::make_unique<::tokuly::social::v1::BuzzEvent>();
    fromJsonValue(json["buzz"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_buzz{std::move(tmp)};
  }
  if (json.contains("knock")) {
    auto tmp = std::make_unique<::tokuly::social::v1::KnockEvent>();
    fromJsonValue(json["knock"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_knock{std::move(tmp)};
  }
  if (json.contains("mapReaction")) {
    auto tmp = std::make_unique<::tokuly::social::v1::MapReaction>();
    fromJsonValue(json["mapReaction"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_map_reaction{std::move(tmp)};
  }
  if (json.contains("mapView")) {
    auto tmp = std::make_unique<::tokuly::social::v1::MapViewEvent>();
    fromJsonValue(json["mapView"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_map_view{std::move(tmp)};
  }
  if (json.contains("friendRequestCancelledId")) {
    ::tokuly::social::v1::SocialEvent::Oneof_event_friend_request_cancelled_id alt;
    fromJsonValue(json["friendRequestCancelledId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("followRequestReceived")) {
    auto tmp = std::make_unique<::tokuly::social::v1::FollowRequestEntry>();
    fromJsonValue(json["followRequestReceived"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_received{std::move(tmp)};
  }
  if (json.contains("followRequestCancelledId")) {
    ::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_cancelled_id alt;
    fromJsonValue(json["followRequestCancelledId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("followRequestApproved")) {
    auto tmp = std::make_unique<::tokuly::social::v1::FollowEntry>();
    fromJsonValue(json["followRequestApproved"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_follow_request_approved{std::move(tmp)};
  }
  if (json.contains("newFollower")) {
    auto tmp = std::make_unique<::tokuly::social::v1::FollowEntry>();
    fromJsonValue(json["newFollower"], *tmp);
    out.event = ::tokuly::social::v1::SocialEvent::Oneof_event_new_follower{std::move(tmp)};
  }
  if (json.contains("blockedUserId")) {
    ::tokuly::social::v1::SocialEvent::Oneof_event_blocked_user_id alt;
    fromJsonValue(json["blockedUserId"], alt.value);
    out.event = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::social::v1::SocialEvent& a, const ::tokuly::social::v1::SocialEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::SocialEvent& a, const ::tokuly::social::v1::SocialEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::Suggestion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.mutual_friend_count != 0) obj["mutualFriendCount"] = toJsonValue(value.mutual_friend_count);
  if (!value.mutual_friends.empty()) obj["mutualFriends"] = toJsonValue(value.mutual_friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::Suggestion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("mutualFriendCount")) fromJsonValue(json["mutualFriendCount"], out.mutual_friend_count);
  if (json.contains("mutualFriends")) fromJsonValue(json["mutualFriends"], out.mutual_friends);
}
inline bool operator==(const ::tokuly::social::v1::Suggestion& a, const ::tokuly::social::v1::Suggestion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::Suggestion& a, const ::tokuly::social::v1::Suggestion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnblockUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnblockUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::UnblockUserRequest& a, const ::tokuly::social::v1::UnblockUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UnblockUserRequest& a, const ::tokuly::social::v1::UnblockUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnblockUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnblockUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::UnblockUserResponse& a, const ::tokuly::social::v1::UnblockUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UnblockUserResponse& a, const ::tokuly::social::v1::UnblockUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnfollowRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnfollowRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::social::v1::UnfollowRequest& a, const ::tokuly::social::v1::UnfollowRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UnfollowRequest& a, const ::tokuly::social::v1::UnfollowRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UnfollowResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UnfollowResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::social::v1::UnfollowResponse& a, const ::tokuly::social::v1::UnfollowResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UnfollowResponse& a, const ::tokuly::social::v1::UnfollowResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateCircleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.color) obj["color"] = toJsonValue(*value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateCircleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::social::v1::UpdateCircleRequest& a, const ::tokuly::social::v1::UpdateCircleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateCircleRequest& a, const ::tokuly::social::v1::UpdateCircleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateCircleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.circle) obj["circle"] = toJsonValue(*value.circle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateCircleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("circle")) fromJsonValue(json["circle"], out.circle);
}
inline bool operator==(const ::tokuly::social::v1::UpdateCircleResponse& a, const ::tokuly::social::v1::UpdateCircleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateCircleResponse& a, const ::tokuly::social::v1::UpdateCircleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowPrefsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.muted) obj["muted"] = toJsonValue(*value.muted);
  if (value.mute_seconds != 0) obj["muteSeconds"] = toJsonValue(value.mute_seconds);
  if (value.notify_level) obj["notifyLevel"] = toJsonValue(*value.notify_level);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowPrefsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("muteSeconds")) fromJsonValue(json["muteSeconds"], out.mute_seconds);
  if (json.contains("notifyLevel")) fromJsonValue(json["notifyLevel"], out.notify_level);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFollowPrefsRequest& a, const ::tokuly::social::v1::UpdateFollowPrefsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowPrefsRequest& a, const ::tokuly::social::v1::UpdateFollowPrefsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowPrefsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.prefs) obj["prefs"] = toJsonValue(*value.prefs);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowPrefsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prefs")) fromJsonValue(json["prefs"], out.prefs);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFollowPrefsResponse& a, const ::tokuly::social::v1::UpdateFollowPrefsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowPrefsResponse& a, const ::tokuly::social::v1::UpdateFollowPrefsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFollowSettingsRequest& a, const ::tokuly::social::v1::UpdateFollowSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowSettingsRequest& a, const ::tokuly::social::v1::UpdateFollowSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFollowSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  if (value.approved_request_count != 0) obj["approvedRequestCount"] = toJsonValue(value.approved_request_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFollowSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("approvedRequestCount")) fromJsonValue(json["approvedRequestCount"], out.approved_request_count);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFollowSettingsResponse& a, const ::tokuly::social::v1::UpdateFollowSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFollowSettingsResponse& a, const ::tokuly::social::v1::UpdateFollowSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFriendPrefsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.nickname) obj["nickname"] = toJsonValue(*value.nickname);
  if (value.favorite) obj["favorite"] = toJsonValue(*value.favorite);
  if (value.muted) obj["muted"] = toJsonValue(*value.muted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFriendPrefsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("nickname")) fromJsonValue(json["nickname"], out.nickname);
  if (json.contains("favorite")) fromJsonValue(json["favorite"], out.favorite);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFriendPrefsRequest& a, const ::tokuly::social::v1::UpdateFriendPrefsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFriendPrefsRequest& a, const ::tokuly::social::v1::UpdateFriendPrefsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::social::v1::UpdateFriendPrefsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::social::v1::UpdateFriendPrefsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
}
inline bool operator==(const ::tokuly::social::v1::UpdateFriendPrefsResponse& a, const ::tokuly::social::v1::UpdateFriendPrefsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::social::v1::UpdateFriendPrefsResponse& a, const ::tokuly::social::v1::UpdateFriendPrefsResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace social
}  // namespace tokuly

