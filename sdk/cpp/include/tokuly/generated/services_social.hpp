// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/social/v1/social.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_social.hpp"

namespace tokuly {
namespace social {
namespace v1 {
// tokuly.social.v1.CircleService — 10 RPCs.
class CircleServiceClient {
 public:
  explicit CircleServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.social.v1.CircleService"; }

  ::tokuly::social::v1::ListCirclesResponse listCircles(const ::tokuly::social::v1::ListCirclesRequest& request) {
    return client_.call<::tokuly::social::v1::ListCirclesRequest, ::tokuly::social::v1::ListCirclesResponse>("/tokuly.social.v1.CircleService/ListCircles", request);
  }
  ::tokuly::social::v1::GetCircleResponse getCircle(const ::tokuly::social::v1::GetCircleRequest& request) {
    return client_.call<::tokuly::social::v1::GetCircleRequest, ::tokuly::social::v1::GetCircleResponse>("/tokuly.social.v1.CircleService/GetCircle", request);
  }
  ::tokuly::social::v1::CreateCircleResponse createCircle(const ::tokuly::social::v1::CreateCircleRequest& request) {
    return client_.call<::tokuly::social::v1::CreateCircleRequest, ::tokuly::social::v1::CreateCircleResponse>("/tokuly.social.v1.CircleService/CreateCircle", request);
  }
  ::tokuly::social::v1::UpdateCircleResponse updateCircle(const ::tokuly::social::v1::UpdateCircleRequest& request) {
    return client_.call<::tokuly::social::v1::UpdateCircleRequest, ::tokuly::social::v1::UpdateCircleResponse>("/tokuly.social.v1.CircleService/UpdateCircle", request);
  }
  ::tokuly::social::v1::DeleteCircleResponse deleteCircle(const ::tokuly::social::v1::DeleteCircleRequest& request) {
    return client_.call<::tokuly::social::v1::DeleteCircleRequest, ::tokuly::social::v1::DeleteCircleResponse>("/tokuly.social.v1.CircleService/DeleteCircle", request);
  }
  ::tokuly::social::v1::ReorderCirclesResponse reorderCircles(const ::tokuly::social::v1::ReorderCirclesRequest& request) {
    return client_.call<::tokuly::social::v1::ReorderCirclesRequest, ::tokuly::social::v1::ReorderCirclesResponse>("/tokuly.social.v1.CircleService/ReorderCircles", request);
  }
  ::tokuly::social::v1::AddCircleMembersResponse addCircleMembers(const ::tokuly::social::v1::AddCircleMembersRequest& request) {
    return client_.call<::tokuly::social::v1::AddCircleMembersRequest, ::tokuly::social::v1::AddCircleMembersResponse>("/tokuly.social.v1.CircleService/AddCircleMembers", request);
  }
  ::tokuly::social::v1::RemoveCircleMembersResponse removeCircleMembers(const ::tokuly::social::v1::RemoveCircleMembersRequest& request) {
    return client_.call<::tokuly::social::v1::RemoveCircleMembersRequest, ::tokuly::social::v1::RemoveCircleMembersResponse>("/tokuly.social.v1.CircleService/RemoveCircleMembers", request);
  }
  ::tokuly::social::v1::ListCircleMembersResponse listCircleMembers(const ::tokuly::social::v1::ListCircleMembersRequest& request) {
    return client_.call<::tokuly::social::v1::ListCircleMembersRequest, ::tokuly::social::v1::ListCircleMembersResponse>("/tokuly.social.v1.CircleService/ListCircleMembers", request);
  }
  ::tokuly::social::v1::ListCircleCandidatesResponse listCircleCandidates(const ::tokuly::social::v1::ListCircleCandidatesRequest& request) {
    return client_.call<::tokuly::social::v1::ListCircleCandidatesRequest, ::tokuly::social::v1::ListCircleCandidatesResponse>("/tokuly.social.v1.CircleService/ListCircleCandidates", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace social
}  // namespace tokuly

namespace tokuly {
namespace social {
namespace v1 {
// tokuly.social.v1.FollowService — 13 RPCs.
class FollowServiceClient {
 public:
  explicit FollowServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.social.v1.FollowService"; }

  ::tokuly::social::v1::FollowResponse follow(const ::tokuly::social::v1::FollowRequest& request) {
    return client_.call<::tokuly::social::v1::FollowRequest, ::tokuly::social::v1::FollowResponse>("/tokuly.social.v1.FollowService/Follow", request);
  }
  ::tokuly::social::v1::UnfollowResponse unfollow(const ::tokuly::social::v1::UnfollowRequest& request) {
    return client_.call<::tokuly::social::v1::UnfollowRequest, ::tokuly::social::v1::UnfollowResponse>("/tokuly.social.v1.FollowService/Unfollow", request);
  }
  ::tokuly::social::v1::RemoveFollowerResponse removeFollower(const ::tokuly::social::v1::RemoveFollowerRequest& request) {
    return client_.call<::tokuly::social::v1::RemoveFollowerRequest, ::tokuly::social::v1::RemoveFollowerResponse>("/tokuly.social.v1.FollowService/RemoveFollower", request);
  }
  ::tokuly::social::v1::ListFollowRequestsResponse listFollowRequests(const ::tokuly::social::v1::ListFollowRequestsRequest& request) {
    return client_.call<::tokuly::social::v1::ListFollowRequestsRequest, ::tokuly::social::v1::ListFollowRequestsResponse>("/tokuly.social.v1.FollowService/ListFollowRequests", request);
  }
  ::tokuly::social::v1::RespondFollowRequestResponse respondFollowRequest(const ::tokuly::social::v1::RespondFollowRequestRequest& request) {
    return client_.call<::tokuly::social::v1::RespondFollowRequestRequest, ::tokuly::social::v1::RespondFollowRequestResponse>("/tokuly.social.v1.FollowService/RespondFollowRequest", request);
  }
  ::tokuly::social::v1::CancelFollowRequestResponse cancelFollowRequest(const ::tokuly::social::v1::CancelFollowRequestRequest& request) {
    return client_.call<::tokuly::social::v1::CancelFollowRequestRequest, ::tokuly::social::v1::CancelFollowRequestResponse>("/tokuly.social.v1.FollowService/CancelFollowRequest", request);
  }
  ::tokuly::social::v1::ListFollowsResponse listFollows(const ::tokuly::social::v1::ListFollowsRequest& request) {
    return client_.call<::tokuly::social::v1::ListFollowsRequest, ::tokuly::social::v1::ListFollowsResponse>("/tokuly.social.v1.FollowService/ListFollows", request);
  }
  ::tokuly::social::v1::GetFollowSummaryResponse getFollowSummary(const ::tokuly::social::v1::GetFollowSummaryRequest& request) {
    return client_.call<::tokuly::social::v1::GetFollowSummaryRequest, ::tokuly::social::v1::GetFollowSummaryResponse>("/tokuly.social.v1.FollowService/GetFollowSummary", request);
  }
  ::tokuly::social::v1::UpdateFollowPrefsResponse updateFollowPrefs(const ::tokuly::social::v1::UpdateFollowPrefsRequest& request) {
    return client_.call<::tokuly::social::v1::UpdateFollowPrefsRequest, ::tokuly::social::v1::UpdateFollowPrefsResponse>("/tokuly.social.v1.FollowService/UpdateFollowPrefs", request);
  }
  ::tokuly::social::v1::GetFollowSettingsResponse getFollowSettings(const ::tokuly::social::v1::GetFollowSettingsRequest& request) {
    return client_.call<::tokuly::social::v1::GetFollowSettingsRequest, ::tokuly::social::v1::GetFollowSettingsResponse>("/tokuly.social.v1.FollowService/GetFollowSettings", request);
  }
  ::tokuly::social::v1::UpdateFollowSettingsResponse updateFollowSettings(const ::tokuly::social::v1::UpdateFollowSettingsRequest& request) {
    return client_.call<::tokuly::social::v1::UpdateFollowSettingsRequest, ::tokuly::social::v1::UpdateFollowSettingsResponse>("/tokuly.social.v1.FollowService/UpdateFollowSettings", request);
  }
  ::tokuly::social::v1::ListFollowSuggestionsResponse listFollowSuggestions(const ::tokuly::social::v1::ListFollowSuggestionsRequest& request) {
    return client_.call<::tokuly::social::v1::ListFollowSuggestionsRequest, ::tokuly::social::v1::ListFollowSuggestionsResponse>("/tokuly.social.v1.FollowService/ListFollowSuggestions", request);
  }
  ::tokuly::social::v1::DismissFollowSuggestionResponse dismissFollowSuggestion(const ::tokuly::social::v1::DismissFollowSuggestionRequest& request) {
    return client_.call<::tokuly::social::v1::DismissFollowSuggestionRequest, ::tokuly::social::v1::DismissFollowSuggestionResponse>("/tokuly.social.v1.FollowService/DismissFollowSuggestion", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace social
}  // namespace tokuly

namespace tokuly {
namespace social {
namespace v1 {
// tokuly.social.v1.FriendService — 20 RPCs.
class FriendServiceClient {
 public:
  explicit FriendServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.social.v1.FriendService"; }

  ::tokuly::social::v1::SendFriendRequestResponse sendFriendRequest(const ::tokuly::social::v1::SendFriendRequestRequest& request) {
    return client_.call<::tokuly::social::v1::SendFriendRequestRequest, ::tokuly::social::v1::SendFriendRequestResponse>("/tokuly.social.v1.FriendService/SendFriendRequest", request);
  }
  ::tokuly::social::v1::CancelFriendRequestResponse cancelFriendRequest(const ::tokuly::social::v1::CancelFriendRequestRequest& request) {
    return client_.call<::tokuly::social::v1::CancelFriendRequestRequest, ::tokuly::social::v1::CancelFriendRequestResponse>("/tokuly.social.v1.FriendService/CancelFriendRequest", request);
  }
  ::tokuly::social::v1::RespondFriendRequestResponse respondFriendRequest(const ::tokuly::social::v1::RespondFriendRequestRequest& request) {
    return client_.call<::tokuly::social::v1::RespondFriendRequestRequest, ::tokuly::social::v1::RespondFriendRequestResponse>("/tokuly.social.v1.FriendService/RespondFriendRequest", request);
  }
  ::tokuly::social::v1::ListFriendRequestsResponse listFriendRequests(const ::tokuly::social::v1::ListFriendRequestsRequest& request) {
    return client_.call<::tokuly::social::v1::ListFriendRequestsRequest, ::tokuly::social::v1::ListFriendRequestsResponse>("/tokuly.social.v1.FriendService/ListFriendRequests", request);
  }
  ::tokuly::social::v1::ListFriendsResponse listFriends(const ::tokuly::social::v1::ListFriendsRequest& request) {
    return client_.call<::tokuly::social::v1::ListFriendsRequest, ::tokuly::social::v1::ListFriendsResponse>("/tokuly.social.v1.FriendService/ListFriends", request);
  }
  ::tokuly::social::v1::RemoveFriendResponse removeFriend(const ::tokuly::social::v1::RemoveFriendRequest& request) {
    return client_.call<::tokuly::social::v1::RemoveFriendRequest, ::tokuly::social::v1::RemoveFriendResponse>("/tokuly.social.v1.FriendService/RemoveFriend", request);
  }
  ::tokuly::social::v1::GetFriendshipResponse getFriendship(const ::tokuly::social::v1::GetFriendshipRequest& request) {
    return client_.call<::tokuly::social::v1::GetFriendshipRequest, ::tokuly::social::v1::GetFriendshipResponse>("/tokuly.social.v1.FriendService/GetFriendship", request);
  }
  ::tokuly::social::v1::UpdateFriendPrefsResponse updateFriendPrefs(const ::tokuly::social::v1::UpdateFriendPrefsRequest& request) {
    return client_.call<::tokuly::social::v1::UpdateFriendPrefsRequest, ::tokuly::social::v1::UpdateFriendPrefsResponse>("/tokuly.social.v1.FriendService/UpdateFriendPrefs", request);
  }
  ::tokuly::social::v1::ListBestFriendsResponse listBestFriends(const ::tokuly::social::v1::ListBestFriendsRequest& request) {
    return client_.call<::tokuly::social::v1::ListBestFriendsRequest, ::tokuly::social::v1::ListBestFriendsResponse>("/tokuly.social.v1.FriendService/ListBestFriends", request);
  }
  ::tokuly::social::v1::ListSuggestionsResponse listSuggestions(const ::tokuly::social::v1::ListSuggestionsRequest& request) {
    return client_.call<::tokuly::social::v1::ListSuggestionsRequest, ::tokuly::social::v1::ListSuggestionsResponse>("/tokuly.social.v1.FriendService/ListSuggestions", request);
  }
  ::tokuly::social::v1::DismissSuggestionResponse dismissSuggestion(const ::tokuly::social::v1::DismissSuggestionRequest& request) {
    return client_.call<::tokuly::social::v1::DismissSuggestionRequest, ::tokuly::social::v1::DismissSuggestionResponse>("/tokuly.social.v1.FriendService/DismissSuggestion", request);
  }
  ::tokuly::social::v1::MatchContactsResponse matchContacts(const ::tokuly::social::v1::MatchContactsRequest& request) {
    return client_.call<::tokuly::social::v1::MatchContactsRequest, ::tokuly::social::v1::MatchContactsResponse>("/tokuly.social.v1.FriendService/MatchContacts", request);
  }
  ::tokuly::social::v1::BlockUserResponse blockUser(const ::tokuly::social::v1::BlockUserRequest& request) {
    return client_.call<::tokuly::social::v1::BlockUserRequest, ::tokuly::social::v1::BlockUserResponse>("/tokuly.social.v1.FriendService/BlockUser", request);
  }
  ::tokuly::social::v1::UnblockUserResponse unblockUser(const ::tokuly::social::v1::UnblockUserRequest& request) {
    return client_.call<::tokuly::social::v1::UnblockUserRequest, ::tokuly::social::v1::UnblockUserResponse>("/tokuly.social.v1.FriendService/UnblockUser", request);
  }
  ::tokuly::social::v1::ListBlockedUsersResponse listBlockedUsers(const ::tokuly::social::v1::ListBlockedUsersRequest& request) {
    return client_.call<::tokuly::social::v1::ListBlockedUsersRequest, ::tokuly::social::v1::ListBlockedUsersResponse>("/tokuly.social.v1.FriendService/ListBlockedUsers", request);
  }
  ::tokuly::social::v1::GetMyInviteResponse getMyInvite(const ::tokuly::social::v1::GetMyInviteRequest& request) {
    return client_.call<::tokuly::social::v1::GetMyInviteRequest, ::tokuly::social::v1::GetMyInviteResponse>("/tokuly.social.v1.FriendService/GetMyInvite", request);
  }
  ::tokuly::social::v1::ResetMyInviteResponse resetMyInvite(const ::tokuly::social::v1::ResetMyInviteRequest& request) {
    return client_.call<::tokuly::social::v1::ResetMyInviteRequest, ::tokuly::social::v1::ResetMyInviteResponse>("/tokuly.social.v1.FriendService/ResetMyInvite", request);
  }
  ::tokuly::social::v1::ResolveInviteResponse resolveInvite(const ::tokuly::social::v1::ResolveInviteRequest& request) {
    return client_.call<::tokuly::social::v1::ResolveInviteRequest, ::tokuly::social::v1::ResolveInviteResponse>("/tokuly.social.v1.FriendService/ResolveInvite", request);
  }
  ::tokuly::social::v1::ListIntrosResponse listIntros(const ::tokuly::social::v1::ListIntrosRequest& request) {
    return client_.call<::tokuly::social::v1::ListIntrosRequest, ::tokuly::social::v1::ListIntrosResponse>("/tokuly.social.v1.FriendService/ListIntros", request);
  }
  template <typename Callback>
  void discoverNearby(const ::tokuly::social::v1::DiscoverNearbyRequest& request, Callback&& on_message) {
    client_.call_streaming<::tokuly::social::v1::DiscoverNearbyRequest, ::tokuly::social::v1::DiscoverNearbyResponse>("/tokuly.social.v1.FriendService/DiscoverNearby", request,
        std::forward<Callback>(on_message));
  }
  std::vector<::tokuly::social::v1::DiscoverNearbyResponse> discoverNearby_all(const ::tokuly::social::v1::DiscoverNearbyRequest& request) {
    return client_.call_streaming_collect<::tokuly::social::v1::DiscoverNearbyRequest, ::tokuly::social::v1::DiscoverNearbyResponse>("/tokuly.social.v1.FriendService/DiscoverNearby", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace social
}  // namespace tokuly

namespace tokuly {
namespace social {
namespace v1 {
// tokuly.social.v1.InteractionService — 9 RPCs.
class InteractionServiceClient {
 public:
  explicit InteractionServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.social.v1.InteractionService"; }

  ::tokuly::social::v1::BumpResponse bump(const ::tokuly::social::v1::BumpRequest& request) {
    return client_.call<::tokuly::social::v1::BumpRequest, ::tokuly::social::v1::BumpResponse>("/tokuly.social.v1.InteractionService/Bump", request);
  }
  ::tokuly::social::v1::ListBumpsResponse listBumps(const ::tokuly::social::v1::ListBumpsRequest& request) {
    return client_.call<::tokuly::social::v1::ListBumpsRequest, ::tokuly::social::v1::ListBumpsResponse>("/tokuly.social.v1.InteractionService/ListBumps", request);
  }
  ::tokuly::social::v1::BuzzResponse buzz(const ::tokuly::social::v1::BuzzRequest& request) {
    return client_.call<::tokuly::social::v1::BuzzRequest, ::tokuly::social::v1::BuzzResponse>("/tokuly.social.v1.InteractionService/Buzz", request);
  }
  ::tokuly::social::v1::KnockResponse knock(const ::tokuly::social::v1::KnockRequest& request) {
    return client_.call<::tokuly::social::v1::KnockRequest, ::tokuly::social::v1::KnockResponse>("/tokuly.social.v1.InteractionService/Knock", request);
  }
  ::tokuly::social::v1::SendMapReactionResponse sendMapReaction(const ::tokuly::social::v1::SendMapReactionRequest& request) {
    return client_.call<::tokuly::social::v1::SendMapReactionRequest, ::tokuly::social::v1::SendMapReactionResponse>("/tokuly.social.v1.InteractionService/SendMapReaction", request);
  }
  ::tokuly::social::v1::ListPendingMapReactionsResponse listPendingMapReactions(const ::tokuly::social::v1::ListPendingMapReactionsRequest& request) {
    return client_.call<::tokuly::social::v1::ListPendingMapReactionsRequest, ::tokuly::social::v1::ListPendingMapReactionsResponse>("/tokuly.social.v1.InteractionService/ListPendingMapReactions", request);
  }
  ::tokuly::social::v1::AckMapReactionsResponse ackMapReactions(const ::tokuly::social::v1::AckMapReactionsRequest& request) {
    return client_.call<::tokuly::social::v1::AckMapReactionsRequest, ::tokuly::social::v1::AckMapReactionsResponse>("/tokuly.social.v1.InteractionService/AckMapReactions", request);
  }
  ::tokuly::social::v1::RecordMapViewResponse recordMapView(const ::tokuly::social::v1::RecordMapViewRequest& request) {
    return client_.call<::tokuly::social::v1::RecordMapViewRequest, ::tokuly::social::v1::RecordMapViewResponse>("/tokuly.social.v1.InteractionService/RecordMapView", request);
  }
  ::tokuly::social::v1::GetMapViewsResponse getMapViews(const ::tokuly::social::v1::GetMapViewsRequest& request) {
    return client_.call<::tokuly::social::v1::GetMapViewsRequest, ::tokuly::social::v1::GetMapViewsResponse>("/tokuly.social.v1.InteractionService/GetMapViews", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace social
}  // namespace tokuly

