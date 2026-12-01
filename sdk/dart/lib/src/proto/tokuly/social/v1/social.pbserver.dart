// This is a generated file - do not edit.
//
// Generated from tokuly/social/v1/social.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'social.pb.dart' as $3;
import 'social.pbjson.dart';

export 'social.pb.dart';

abstract class FriendServiceBase extends $pb.GeneratedService {
  $async.Future<$3.SendFriendRequestResponse> sendFriendRequest(
      $pb.ServerContext ctx, $3.SendFriendRequestRequest request);
  $async.Future<$3.CancelFriendRequestResponse> cancelFriendRequest(
      $pb.ServerContext ctx, $3.CancelFriendRequestRequest request);
  $async.Future<$3.RespondFriendRequestResponse> respondFriendRequest(
      $pb.ServerContext ctx, $3.RespondFriendRequestRequest request);
  $async.Future<$3.ListFriendRequestsResponse> listFriendRequests(
      $pb.ServerContext ctx, $3.ListFriendRequestsRequest request);
  $async.Future<$3.ListFriendsResponse> listFriends(
      $pb.ServerContext ctx, $3.ListFriendsRequest request);
  $async.Future<$3.RemoveFriendResponse> removeFriend(
      $pb.ServerContext ctx, $3.RemoveFriendRequest request);
  $async.Future<$3.GetFriendshipResponse> getFriendship(
      $pb.ServerContext ctx, $3.GetFriendshipRequest request);
  $async.Future<$3.UpdateFriendPrefsResponse> updateFriendPrefs(
      $pb.ServerContext ctx, $3.UpdateFriendPrefsRequest request);
  $async.Future<$3.ListBestFriendsResponse> listBestFriends(
      $pb.ServerContext ctx, $3.ListBestFriendsRequest request);
  $async.Future<$3.ListSuggestionsResponse> listSuggestions(
      $pb.ServerContext ctx, $3.ListSuggestionsRequest request);
  $async.Future<$3.DismissSuggestionResponse> dismissSuggestion(
      $pb.ServerContext ctx, $3.DismissSuggestionRequest request);
  $async.Future<$3.MatchContactsResponse> matchContacts(
      $pb.ServerContext ctx, $3.MatchContactsRequest request);
  $async.Future<$3.BlockUserResponse> blockUser(
      $pb.ServerContext ctx, $3.BlockUserRequest request);
  $async.Future<$3.UnblockUserResponse> unblockUser(
      $pb.ServerContext ctx, $3.UnblockUserRequest request);
  $async.Future<$3.ListBlockedUsersResponse> listBlockedUsers(
      $pb.ServerContext ctx, $3.ListBlockedUsersRequest request);
  $async.Future<$3.GetMyInviteResponse> getMyInvite(
      $pb.ServerContext ctx, $3.GetMyInviteRequest request);
  $async.Future<$3.ResetMyInviteResponse> resetMyInvite(
      $pb.ServerContext ctx, $3.ResetMyInviteRequest request);
  $async.Future<$3.ResolveInviteResponse> resolveInvite(
      $pb.ServerContext ctx, $3.ResolveInviteRequest request);
  $async.Future<$3.ListIntrosResponse> listIntros(
      $pb.ServerContext ctx, $3.ListIntrosRequest request);
  $async.Future<$3.DiscoverNearbyResponse> discoverNearby(
      $pb.ServerContext ctx, $3.DiscoverNearbyRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SendFriendRequest':
        return $3.SendFriendRequestRequest();
      case 'CancelFriendRequest':
        return $3.CancelFriendRequestRequest();
      case 'RespondFriendRequest':
        return $3.RespondFriendRequestRequest();
      case 'ListFriendRequests':
        return $3.ListFriendRequestsRequest();
      case 'ListFriends':
        return $3.ListFriendsRequest();
      case 'RemoveFriend':
        return $3.RemoveFriendRequest();
      case 'GetFriendship':
        return $3.GetFriendshipRequest();
      case 'UpdateFriendPrefs':
        return $3.UpdateFriendPrefsRequest();
      case 'ListBestFriends':
        return $3.ListBestFriendsRequest();
      case 'ListSuggestions':
        return $3.ListSuggestionsRequest();
      case 'DismissSuggestion':
        return $3.DismissSuggestionRequest();
      case 'MatchContacts':
        return $3.MatchContactsRequest();
      case 'BlockUser':
        return $3.BlockUserRequest();
      case 'UnblockUser':
        return $3.UnblockUserRequest();
      case 'ListBlockedUsers':
        return $3.ListBlockedUsersRequest();
      case 'GetMyInvite':
        return $3.GetMyInviteRequest();
      case 'ResetMyInvite':
        return $3.ResetMyInviteRequest();
      case 'ResolveInvite':
        return $3.ResolveInviteRequest();
      case 'ListIntros':
        return $3.ListIntrosRequest();
      case 'DiscoverNearby':
        return $3.DiscoverNearbyRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SendFriendRequest':
        return sendFriendRequest(ctx, request as $3.SendFriendRequestRequest);
      case 'CancelFriendRequest':
        return cancelFriendRequest(
            ctx, request as $3.CancelFriendRequestRequest);
      case 'RespondFriendRequest':
        return respondFriendRequest(
            ctx, request as $3.RespondFriendRequestRequest);
      case 'ListFriendRequests':
        return listFriendRequests(ctx, request as $3.ListFriendRequestsRequest);
      case 'ListFriends':
        return listFriends(ctx, request as $3.ListFriendsRequest);
      case 'RemoveFriend':
        return removeFriend(ctx, request as $3.RemoveFriendRequest);
      case 'GetFriendship':
        return getFriendship(ctx, request as $3.GetFriendshipRequest);
      case 'UpdateFriendPrefs':
        return updateFriendPrefs(ctx, request as $3.UpdateFriendPrefsRequest);
      case 'ListBestFriends':
        return listBestFriends(ctx, request as $3.ListBestFriendsRequest);
      case 'ListSuggestions':
        return listSuggestions(ctx, request as $3.ListSuggestionsRequest);
      case 'DismissSuggestion':
        return dismissSuggestion(ctx, request as $3.DismissSuggestionRequest);
      case 'MatchContacts':
        return matchContacts(ctx, request as $3.MatchContactsRequest);
      case 'BlockUser':
        return blockUser(ctx, request as $3.BlockUserRequest);
      case 'UnblockUser':
        return unblockUser(ctx, request as $3.UnblockUserRequest);
      case 'ListBlockedUsers':
        return listBlockedUsers(ctx, request as $3.ListBlockedUsersRequest);
      case 'GetMyInvite':
        return getMyInvite(ctx, request as $3.GetMyInviteRequest);
      case 'ResetMyInvite':
        return resetMyInvite(ctx, request as $3.ResetMyInviteRequest);
      case 'ResolveInvite':
        return resolveInvite(ctx, request as $3.ResolveInviteRequest);
      case 'ListIntros':
        return listIntros(ctx, request as $3.ListIntrosRequest);
      case 'DiscoverNearby':
        return discoverNearby(ctx, request as $3.DiscoverNearbyRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => FriendServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FriendServiceBase$messageJson;
}

abstract class InteractionServiceBase extends $pb.GeneratedService {
  $async.Future<$3.BumpResponse> bump(
      $pb.ServerContext ctx, $3.BumpRequest request);
  $async.Future<$3.ListBumpsResponse> listBumps(
      $pb.ServerContext ctx, $3.ListBumpsRequest request);
  $async.Future<$3.BuzzResponse> buzz(
      $pb.ServerContext ctx, $3.BuzzRequest request);
  $async.Future<$3.KnockResponse> knock(
      $pb.ServerContext ctx, $3.KnockRequest request);
  $async.Future<$3.SendMapReactionResponse> sendMapReaction(
      $pb.ServerContext ctx, $3.SendMapReactionRequest request);
  $async.Future<$3.ListPendingMapReactionsResponse> listPendingMapReactions(
      $pb.ServerContext ctx, $3.ListPendingMapReactionsRequest request);
  $async.Future<$3.AckMapReactionsResponse> ackMapReactions(
      $pb.ServerContext ctx, $3.AckMapReactionsRequest request);
  $async.Future<$3.RecordMapViewResponse> recordMapView(
      $pb.ServerContext ctx, $3.RecordMapViewRequest request);
  $async.Future<$3.GetMapViewsResponse> getMapViews(
      $pb.ServerContext ctx, $3.GetMapViewsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'Bump':
        return $3.BumpRequest();
      case 'ListBumps':
        return $3.ListBumpsRequest();
      case 'Buzz':
        return $3.BuzzRequest();
      case 'Knock':
        return $3.KnockRequest();
      case 'SendMapReaction':
        return $3.SendMapReactionRequest();
      case 'ListPendingMapReactions':
        return $3.ListPendingMapReactionsRequest();
      case 'AckMapReactions':
        return $3.AckMapReactionsRequest();
      case 'RecordMapView':
        return $3.RecordMapViewRequest();
      case 'GetMapViews':
        return $3.GetMapViewsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'Bump':
        return bump(ctx, request as $3.BumpRequest);
      case 'ListBumps':
        return listBumps(ctx, request as $3.ListBumpsRequest);
      case 'Buzz':
        return buzz(ctx, request as $3.BuzzRequest);
      case 'Knock':
        return knock(ctx, request as $3.KnockRequest);
      case 'SendMapReaction':
        return sendMapReaction(ctx, request as $3.SendMapReactionRequest);
      case 'ListPendingMapReactions':
        return listPendingMapReactions(
            ctx, request as $3.ListPendingMapReactionsRequest);
      case 'AckMapReactions':
        return ackMapReactions(ctx, request as $3.AckMapReactionsRequest);
      case 'RecordMapView':
        return recordMapView(ctx, request as $3.RecordMapViewRequest);
      case 'GetMapViews':
        return getMapViews(ctx, request as $3.GetMapViewsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      InteractionServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => InteractionServiceBase$messageJson;
}

abstract class FollowServiceBase extends $pb.GeneratedService {
  $async.Future<$3.FollowResponse> follow(
      $pb.ServerContext ctx, $3.FollowRequest request);
  $async.Future<$3.UnfollowResponse> unfollow(
      $pb.ServerContext ctx, $3.UnfollowRequest request);
  $async.Future<$3.RemoveFollowerResponse> removeFollower(
      $pb.ServerContext ctx, $3.RemoveFollowerRequest request);
  $async.Future<$3.ListFollowRequestsResponse> listFollowRequests(
      $pb.ServerContext ctx, $3.ListFollowRequestsRequest request);
  $async.Future<$3.RespondFollowRequestResponse> respondFollowRequest(
      $pb.ServerContext ctx, $3.RespondFollowRequestRequest request);
  $async.Future<$3.CancelFollowRequestResponse> cancelFollowRequest(
      $pb.ServerContext ctx, $3.CancelFollowRequestRequest request);
  $async.Future<$3.ListFollowsResponse> listFollows(
      $pb.ServerContext ctx, $3.ListFollowsRequest request);
  $async.Future<$3.GetFollowSummaryResponse> getFollowSummary(
      $pb.ServerContext ctx, $3.GetFollowSummaryRequest request);
  $async.Future<$3.UpdateFollowPrefsResponse> updateFollowPrefs(
      $pb.ServerContext ctx, $3.UpdateFollowPrefsRequest request);
  $async.Future<$3.GetFollowSettingsResponse> getFollowSettings(
      $pb.ServerContext ctx, $3.GetFollowSettingsRequest request);
  $async.Future<$3.UpdateFollowSettingsResponse> updateFollowSettings(
      $pb.ServerContext ctx, $3.UpdateFollowSettingsRequest request);
  $async.Future<$3.ListFollowSuggestionsResponse> listFollowSuggestions(
      $pb.ServerContext ctx, $3.ListFollowSuggestionsRequest request);
  $async.Future<$3.DismissFollowSuggestionResponse> dismissFollowSuggestion(
      $pb.ServerContext ctx, $3.DismissFollowSuggestionRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'Follow':
        return $3.FollowRequest();
      case 'Unfollow':
        return $3.UnfollowRequest();
      case 'RemoveFollower':
        return $3.RemoveFollowerRequest();
      case 'ListFollowRequests':
        return $3.ListFollowRequestsRequest();
      case 'RespondFollowRequest':
        return $3.RespondFollowRequestRequest();
      case 'CancelFollowRequest':
        return $3.CancelFollowRequestRequest();
      case 'ListFollows':
        return $3.ListFollowsRequest();
      case 'GetFollowSummary':
        return $3.GetFollowSummaryRequest();
      case 'UpdateFollowPrefs':
        return $3.UpdateFollowPrefsRequest();
      case 'GetFollowSettings':
        return $3.GetFollowSettingsRequest();
      case 'UpdateFollowSettings':
        return $3.UpdateFollowSettingsRequest();
      case 'ListFollowSuggestions':
        return $3.ListFollowSuggestionsRequest();
      case 'DismissFollowSuggestion':
        return $3.DismissFollowSuggestionRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'Follow':
        return follow(ctx, request as $3.FollowRequest);
      case 'Unfollow':
        return unfollow(ctx, request as $3.UnfollowRequest);
      case 'RemoveFollower':
        return removeFollower(ctx, request as $3.RemoveFollowerRequest);
      case 'ListFollowRequests':
        return listFollowRequests(ctx, request as $3.ListFollowRequestsRequest);
      case 'RespondFollowRequest':
        return respondFollowRequest(
            ctx, request as $3.RespondFollowRequestRequest);
      case 'CancelFollowRequest':
        return cancelFollowRequest(
            ctx, request as $3.CancelFollowRequestRequest);
      case 'ListFollows':
        return listFollows(ctx, request as $3.ListFollowsRequest);
      case 'GetFollowSummary':
        return getFollowSummary(ctx, request as $3.GetFollowSummaryRequest);
      case 'UpdateFollowPrefs':
        return updateFollowPrefs(ctx, request as $3.UpdateFollowPrefsRequest);
      case 'GetFollowSettings':
        return getFollowSettings(ctx, request as $3.GetFollowSettingsRequest);
      case 'UpdateFollowSettings':
        return updateFollowSettings(
            ctx, request as $3.UpdateFollowSettingsRequest);
      case 'ListFollowSuggestions':
        return listFollowSuggestions(
            ctx, request as $3.ListFollowSuggestionsRequest);
      case 'DismissFollowSuggestion':
        return dismissFollowSuggestion(
            ctx, request as $3.DismissFollowSuggestionRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => FollowServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FollowServiceBase$messageJson;
}

abstract class CircleServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListCirclesResponse> listCircles(
      $pb.ServerContext ctx, $3.ListCirclesRequest request);
  $async.Future<$3.GetCircleResponse> getCircle(
      $pb.ServerContext ctx, $3.GetCircleRequest request);
  $async.Future<$3.CreateCircleResponse> createCircle(
      $pb.ServerContext ctx, $3.CreateCircleRequest request);
  $async.Future<$3.UpdateCircleResponse> updateCircle(
      $pb.ServerContext ctx, $3.UpdateCircleRequest request);
  $async.Future<$3.DeleteCircleResponse> deleteCircle(
      $pb.ServerContext ctx, $3.DeleteCircleRequest request);
  $async.Future<$3.ReorderCirclesResponse> reorderCircles(
      $pb.ServerContext ctx, $3.ReorderCirclesRequest request);
  $async.Future<$3.AddCircleMembersResponse> addCircleMembers(
      $pb.ServerContext ctx, $3.AddCircleMembersRequest request);
  $async.Future<$3.RemoveCircleMembersResponse> removeCircleMembers(
      $pb.ServerContext ctx, $3.RemoveCircleMembersRequest request);
  $async.Future<$3.ListCircleMembersResponse> listCircleMembers(
      $pb.ServerContext ctx, $3.ListCircleMembersRequest request);
  $async.Future<$3.ListCircleCandidatesResponse> listCircleCandidates(
      $pb.ServerContext ctx, $3.ListCircleCandidatesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListCircles':
        return $3.ListCirclesRequest();
      case 'GetCircle':
        return $3.GetCircleRequest();
      case 'CreateCircle':
        return $3.CreateCircleRequest();
      case 'UpdateCircle':
        return $3.UpdateCircleRequest();
      case 'DeleteCircle':
        return $3.DeleteCircleRequest();
      case 'ReorderCircles':
        return $3.ReorderCirclesRequest();
      case 'AddCircleMembers':
        return $3.AddCircleMembersRequest();
      case 'RemoveCircleMembers':
        return $3.RemoveCircleMembersRequest();
      case 'ListCircleMembers':
        return $3.ListCircleMembersRequest();
      case 'ListCircleCandidates':
        return $3.ListCircleCandidatesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListCircles':
        return listCircles(ctx, request as $3.ListCirclesRequest);
      case 'GetCircle':
        return getCircle(ctx, request as $3.GetCircleRequest);
      case 'CreateCircle':
        return createCircle(ctx, request as $3.CreateCircleRequest);
      case 'UpdateCircle':
        return updateCircle(ctx, request as $3.UpdateCircleRequest);
      case 'DeleteCircle':
        return deleteCircle(ctx, request as $3.DeleteCircleRequest);
      case 'ReorderCircles':
        return reorderCircles(ctx, request as $3.ReorderCirclesRequest);
      case 'AddCircleMembers':
        return addCircleMembers(ctx, request as $3.AddCircleMembersRequest);
      case 'RemoveCircleMembers':
        return removeCircleMembers(
            ctx, request as $3.RemoveCircleMembersRequest);
      case 'ListCircleMembers':
        return listCircleMembers(ctx, request as $3.ListCircleMembersRequest);
      case 'ListCircleCandidates':
        return listCircleCandidates(
            ctx, request as $3.ListCircleCandidatesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => CircleServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CircleServiceBase$messageJson;
}
