// This is a generated file - do not edit.
//
// Generated from tokuly/community/v1/community.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'community.pb.dart' as $2;
import 'community.pbjson.dart';

export 'community.pb.dart';

abstract class CommunityServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateCommunityResponse> createCommunity(
      $pb.ServerContext ctx, $2.CreateCommunityRequest request);
  $async.Future<$2.GetCommunityResponse> getCommunity(
      $pb.ServerContext ctx, $2.GetCommunityRequest request);
  $async.Future<$2.UpdateCommunityResponse> updateCommunity(
      $pb.ServerContext ctx, $2.UpdateCommunityRequest request);
  $async.Future<$2.DeleteCommunityResponse> deleteCommunity(
      $pb.ServerContext ctx, $2.DeleteCommunityRequest request);
  $async.Future<$2.CheckHandleResponse> checkHandle(
      $pb.ServerContext ctx, $2.CheckHandleRequest request);
  $async.Future<$2.TransferOwnershipResponse> transferOwnership(
      $pb.ServerContext ctx, $2.TransferOwnershipRequest request);
  $async.Future<$2.ListMyCommunitiesResponse> listMyCommunities(
      $pb.ServerContext ctx, $2.ListMyCommunitiesRequest request);
  $async.Future<$2.ListUserCommunitiesResponse> listUserCommunities(
      $pb.ServerContext ctx, $2.ListUserCommunitiesRequest request);
  $async.Future<$2.JoinCommunityResponse> joinCommunity(
      $pb.ServerContext ctx, $2.JoinCommunityRequest request);
  $async.Future<$2.PreviewInviteResponse> previewInvite(
      $pb.ServerContext ctx, $2.PreviewInviteRequest request);
  $async.Future<$2.LeaveCommunityResponse> leaveCommunity(
      $pb.ServerContext ctx, $2.LeaveCommunityRequest request);
  $async.Future<$2.CancelJoinRequestResponse> cancelJoinRequest(
      $pb.ServerContext ctx, $2.CancelJoinRequestRequest request);
  $async.Future<$2.ListJoinRequestsResponse> listJoinRequests(
      $pb.ServerContext ctx, $2.ListJoinRequestsRequest request);
  $async.Future<$2.RespondJoinRequestResponse> respondJoinRequest(
      $pb.ServerContext ctx, $2.RespondJoinRequestRequest request);
  $async.Future<$2.ListMembersResponse> listMembers(
      $pb.ServerContext ctx, $2.ListMembersRequest request);
  $async.Future<$2.GetMemberResponse> getMember(
      $pb.ServerContext ctx, $2.GetMemberRequest request);
  $async.Future<$2.SetMemberRoleResponse> setMemberRole(
      $pb.ServerContext ctx, $2.SetMemberRoleRequest request);
  $async.Future<$2.UpdateMembershipResponse> updateMembership(
      $pb.ServerContext ctx, $2.UpdateMembershipRequest request);
  $async.Future<$2.CreateInviteResponse> createInvite(
      $pb.ServerContext ctx, $2.CreateInviteRequest request);
  $async.Future<$2.ListInvitesResponse> listInvites(
      $pb.ServerContext ctx, $2.ListInvitesRequest request);
  $async.Future<$2.RevokeInviteResponse> revokeInvite(
      $pb.ServerContext ctx, $2.RevokeInviteRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateCommunity':
        return $2.CreateCommunityRequest();
      case 'GetCommunity':
        return $2.GetCommunityRequest();
      case 'UpdateCommunity':
        return $2.UpdateCommunityRequest();
      case 'DeleteCommunity':
        return $2.DeleteCommunityRequest();
      case 'CheckHandle':
        return $2.CheckHandleRequest();
      case 'TransferOwnership':
        return $2.TransferOwnershipRequest();
      case 'ListMyCommunities':
        return $2.ListMyCommunitiesRequest();
      case 'ListUserCommunities':
        return $2.ListUserCommunitiesRequest();
      case 'JoinCommunity':
        return $2.JoinCommunityRequest();
      case 'PreviewInvite':
        return $2.PreviewInviteRequest();
      case 'LeaveCommunity':
        return $2.LeaveCommunityRequest();
      case 'CancelJoinRequest':
        return $2.CancelJoinRequestRequest();
      case 'ListJoinRequests':
        return $2.ListJoinRequestsRequest();
      case 'RespondJoinRequest':
        return $2.RespondJoinRequestRequest();
      case 'ListMembers':
        return $2.ListMembersRequest();
      case 'GetMember':
        return $2.GetMemberRequest();
      case 'SetMemberRole':
        return $2.SetMemberRoleRequest();
      case 'UpdateMembership':
        return $2.UpdateMembershipRequest();
      case 'CreateInvite':
        return $2.CreateInviteRequest();
      case 'ListInvites':
        return $2.ListInvitesRequest();
      case 'RevokeInvite':
        return $2.RevokeInviteRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateCommunity':
        return createCommunity(ctx, request as $2.CreateCommunityRequest);
      case 'GetCommunity':
        return getCommunity(ctx, request as $2.GetCommunityRequest);
      case 'UpdateCommunity':
        return updateCommunity(ctx, request as $2.UpdateCommunityRequest);
      case 'DeleteCommunity':
        return deleteCommunity(ctx, request as $2.DeleteCommunityRequest);
      case 'CheckHandle':
        return checkHandle(ctx, request as $2.CheckHandleRequest);
      case 'TransferOwnership':
        return transferOwnership(ctx, request as $2.TransferOwnershipRequest);
      case 'ListMyCommunities':
        return listMyCommunities(ctx, request as $2.ListMyCommunitiesRequest);
      case 'ListUserCommunities':
        return listUserCommunities(
            ctx, request as $2.ListUserCommunitiesRequest);
      case 'JoinCommunity':
        return joinCommunity(ctx, request as $2.JoinCommunityRequest);
      case 'PreviewInvite':
        return previewInvite(ctx, request as $2.PreviewInviteRequest);
      case 'LeaveCommunity':
        return leaveCommunity(ctx, request as $2.LeaveCommunityRequest);
      case 'CancelJoinRequest':
        return cancelJoinRequest(ctx, request as $2.CancelJoinRequestRequest);
      case 'ListJoinRequests':
        return listJoinRequests(ctx, request as $2.ListJoinRequestsRequest);
      case 'RespondJoinRequest':
        return respondJoinRequest(ctx, request as $2.RespondJoinRequestRequest);
      case 'ListMembers':
        return listMembers(ctx, request as $2.ListMembersRequest);
      case 'GetMember':
        return getMember(ctx, request as $2.GetMemberRequest);
      case 'SetMemberRole':
        return setMemberRole(ctx, request as $2.SetMemberRoleRequest);
      case 'UpdateMembership':
        return updateMembership(ctx, request as $2.UpdateMembershipRequest);
      case 'CreateInvite':
        return createInvite(ctx, request as $2.CreateInviteRequest);
      case 'ListInvites':
        return listInvites(ctx, request as $2.ListInvitesRequest);
      case 'RevokeInvite':
        return revokeInvite(ctx, request as $2.RevokeInviteRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => CommunityServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommunityServiceBase$messageJson;
}

abstract class CommunityBoardServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateChannelResponse> createChannel(
      $pb.ServerContext ctx, $2.CreateChannelRequest request);
  $async.Future<$2.UpdateChannelResponse> updateChannel(
      $pb.ServerContext ctx, $2.UpdateChannelRequest request);
  $async.Future<$2.DeleteChannelResponse> deleteChannel(
      $pb.ServerContext ctx, $2.DeleteChannelRequest request);
  $async.Future<$2.ReorderChannelsResponse> reorderChannels(
      $pb.ServerContext ctx, $2.ReorderChannelsRequest request);
  $async.Future<$2.ListChannelsResponse> listChannels(
      $pb.ServerContext ctx, $2.ListChannelsRequest request);
  $async.Future<$2.CreateThreadResponse> createThread(
      $pb.ServerContext ctx, $2.CreateThreadRequest request);
  $async.Future<$2.GetThreadResponse> getThread(
      $pb.ServerContext ctx, $2.GetThreadRequest request);
  $async.Future<$2.UpdateThreadResponse> updateThread(
      $pb.ServerContext ctx, $2.UpdateThreadRequest request);
  $async.Future<$2.DeleteThreadResponse> deleteThread(
      $pb.ServerContext ctx, $2.DeleteThreadRequest request);
  $async.Future<$2.ListThreadsResponse> listThreads(
      $pb.ServerContext ctx, $2.ListThreadsRequest request);
  $async.Future<$2.ListAnnouncementsResponse> listAnnouncements(
      $pb.ServerContext ctx, $2.ListAnnouncementsRequest request);
  $async.Future<$2.ListFollowedThreadsResponse> listFollowedThreads(
      $pb.ServerContext ctx, $2.ListFollowedThreadsRequest request);
  $async.Future<$2.PinThreadResponse> pinThread(
      $pb.ServerContext ctx, $2.PinThreadRequest request);
  $async.Future<$2.LockThreadResponse> lockThread(
      $pb.ServerContext ctx, $2.LockThreadRequest request);
  $async.Future<$2.SetAnnouncementResponse> setAnnouncement(
      $pb.ServerContext ctx, $2.SetAnnouncementRequest request);
  $async.Future<$2.SetThreadFollowResponse> setThreadFollow(
      $pb.ServerContext ctx, $2.SetThreadFollowRequest request);
  $async.Future<$2.MarkReadResponse> markRead(
      $pb.ServerContext ctx, $2.MarkReadRequest request);
  $async.Future<$2.VotePollResponse> votePoll(
      $pb.ServerContext ctx, $2.VotePollRequest request);
  $async.Future<$2.ClosePollResponse> closePoll(
      $pb.ServerContext ctx, $2.ClosePollRequest request);
  $async.Future<$2.CreateReplyResponse> createReply(
      $pb.ServerContext ctx, $2.CreateReplyRequest request);
  $async.Future<$2.GetReplyResponse> getReply(
      $pb.ServerContext ctx, $2.GetReplyRequest request);
  $async.Future<$2.UpdateReplyResponse> updateReply(
      $pb.ServerContext ctx, $2.UpdateReplyRequest request);
  $async.Future<$2.DeleteReplyResponse> deleteReply(
      $pb.ServerContext ctx, $2.DeleteReplyRequest request);
  $async.Future<$2.ListRepliesResponse> listReplies(
      $pb.ServerContext ctx, $2.ListRepliesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateChannel':
        return $2.CreateChannelRequest();
      case 'UpdateChannel':
        return $2.UpdateChannelRequest();
      case 'DeleteChannel':
        return $2.DeleteChannelRequest();
      case 'ReorderChannels':
        return $2.ReorderChannelsRequest();
      case 'ListChannels':
        return $2.ListChannelsRequest();
      case 'CreateThread':
        return $2.CreateThreadRequest();
      case 'GetThread':
        return $2.GetThreadRequest();
      case 'UpdateThread':
        return $2.UpdateThreadRequest();
      case 'DeleteThread':
        return $2.DeleteThreadRequest();
      case 'ListThreads':
        return $2.ListThreadsRequest();
      case 'ListAnnouncements':
        return $2.ListAnnouncementsRequest();
      case 'ListFollowedThreads':
        return $2.ListFollowedThreadsRequest();
      case 'PinThread':
        return $2.PinThreadRequest();
      case 'LockThread':
        return $2.LockThreadRequest();
      case 'SetAnnouncement':
        return $2.SetAnnouncementRequest();
      case 'SetThreadFollow':
        return $2.SetThreadFollowRequest();
      case 'MarkRead':
        return $2.MarkReadRequest();
      case 'VotePoll':
        return $2.VotePollRequest();
      case 'ClosePoll':
        return $2.ClosePollRequest();
      case 'CreateReply':
        return $2.CreateReplyRequest();
      case 'GetReply':
        return $2.GetReplyRequest();
      case 'UpdateReply':
        return $2.UpdateReplyRequest();
      case 'DeleteReply':
        return $2.DeleteReplyRequest();
      case 'ListReplies':
        return $2.ListRepliesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateChannel':
        return createChannel(ctx, request as $2.CreateChannelRequest);
      case 'UpdateChannel':
        return updateChannel(ctx, request as $2.UpdateChannelRequest);
      case 'DeleteChannel':
        return deleteChannel(ctx, request as $2.DeleteChannelRequest);
      case 'ReorderChannels':
        return reorderChannels(ctx, request as $2.ReorderChannelsRequest);
      case 'ListChannels':
        return listChannels(ctx, request as $2.ListChannelsRequest);
      case 'CreateThread':
        return createThread(ctx, request as $2.CreateThreadRequest);
      case 'GetThread':
        return getThread(ctx, request as $2.GetThreadRequest);
      case 'UpdateThread':
        return updateThread(ctx, request as $2.UpdateThreadRequest);
      case 'DeleteThread':
        return deleteThread(ctx, request as $2.DeleteThreadRequest);
      case 'ListThreads':
        return listThreads(ctx, request as $2.ListThreadsRequest);
      case 'ListAnnouncements':
        return listAnnouncements(ctx, request as $2.ListAnnouncementsRequest);
      case 'ListFollowedThreads':
        return listFollowedThreads(
            ctx, request as $2.ListFollowedThreadsRequest);
      case 'PinThread':
        return pinThread(ctx, request as $2.PinThreadRequest);
      case 'LockThread':
        return lockThread(ctx, request as $2.LockThreadRequest);
      case 'SetAnnouncement':
        return setAnnouncement(ctx, request as $2.SetAnnouncementRequest);
      case 'SetThreadFollow':
        return setThreadFollow(ctx, request as $2.SetThreadFollowRequest);
      case 'MarkRead':
        return markRead(ctx, request as $2.MarkReadRequest);
      case 'VotePoll':
        return votePoll(ctx, request as $2.VotePollRequest);
      case 'ClosePoll':
        return closePoll(ctx, request as $2.ClosePollRequest);
      case 'CreateReply':
        return createReply(ctx, request as $2.CreateReplyRequest);
      case 'GetReply':
        return getReply(ctx, request as $2.GetReplyRequest);
      case 'UpdateReply':
        return updateReply(ctx, request as $2.UpdateReplyRequest);
      case 'DeleteReply':
        return deleteReply(ctx, request as $2.DeleteReplyRequest);
      case 'ListReplies':
        return listReplies(ctx, request as $2.ListRepliesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      CommunityBoardServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommunityBoardServiceBase$messageJson;
}

abstract class CommunityModerationServiceBase extends $pb.GeneratedService {
  $async.Future<$2.RemoveMemberResponse> removeMember(
      $pb.ServerContext ctx, $2.RemoveMemberRequest request);
  $async.Future<$2.BanMemberResponse> banMember(
      $pb.ServerContext ctx, $2.BanMemberRequest request);
  $async.Future<$2.UnbanMemberResponse> unbanMember(
      $pb.ServerContext ctx, $2.UnbanMemberRequest request);
  $async.Future<$2.ListBansResponse> listBans(
      $pb.ServerContext ctx, $2.ListBansRequest request);
  $async.Future<$2.TimeoutMemberResponse> timeoutMember(
      $pb.ServerContext ctx, $2.TimeoutMemberRequest request);
  $async.Future<$2.ClearTimeoutResponse> clearTimeout(
      $pb.ServerContext ctx, $2.ClearTimeoutRequest request);
  $async.Future<$2.GetSafetySettingsResponse> getSafetySettings(
      $pb.ServerContext ctx, $2.GetSafetySettingsRequest request);
  $async.Future<$2.UpdateSafetySettingsResponse> updateSafetySettings(
      $pb.ServerContext ctx, $2.UpdateSafetySettingsRequest request);
  $async.Future<$2.SetSlowModeResponse> setSlowMode(
      $pb.ServerContext ctx, $2.SetSlowModeRequest request);
  $async.Future<$2.ListReviewQueueResponse> listReviewQueue(
      $pb.ServerContext ctx, $2.ListReviewQueueRequest request);
  $async.Future<$2.ReviewPostResponse> reviewPost(
      $pb.ServerContext ctx, $2.ReviewPostRequest request);
  $async.Future<$2.RevealAuthorResponse> revealAuthor(
      $pb.ServerContext ctx, $2.RevealAuthorRequest request);
  $async.Future<$2.GetContentHistoryResponse> getContentHistory(
      $pb.ServerContext ctx, $2.GetContentHistoryRequest request);
  $async.Future<$2.ListModerationLogResponse> listModerationLog(
      $pb.ServerContext ctx, $2.ListModerationLogRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'RemoveMember':
        return $2.RemoveMemberRequest();
      case 'BanMember':
        return $2.BanMemberRequest();
      case 'UnbanMember':
        return $2.UnbanMemberRequest();
      case 'ListBans':
        return $2.ListBansRequest();
      case 'TimeoutMember':
        return $2.TimeoutMemberRequest();
      case 'ClearTimeout':
        return $2.ClearTimeoutRequest();
      case 'GetSafetySettings':
        return $2.GetSafetySettingsRequest();
      case 'UpdateSafetySettings':
        return $2.UpdateSafetySettingsRequest();
      case 'SetSlowMode':
        return $2.SetSlowModeRequest();
      case 'ListReviewQueue':
        return $2.ListReviewQueueRequest();
      case 'ReviewPost':
        return $2.ReviewPostRequest();
      case 'RevealAuthor':
        return $2.RevealAuthorRequest();
      case 'GetContentHistory':
        return $2.GetContentHistoryRequest();
      case 'ListModerationLog':
        return $2.ListModerationLogRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'RemoveMember':
        return removeMember(ctx, request as $2.RemoveMemberRequest);
      case 'BanMember':
        return banMember(ctx, request as $2.BanMemberRequest);
      case 'UnbanMember':
        return unbanMember(ctx, request as $2.UnbanMemberRequest);
      case 'ListBans':
        return listBans(ctx, request as $2.ListBansRequest);
      case 'TimeoutMember':
        return timeoutMember(ctx, request as $2.TimeoutMemberRequest);
      case 'ClearTimeout':
        return clearTimeout(ctx, request as $2.ClearTimeoutRequest);
      case 'GetSafetySettings':
        return getSafetySettings(ctx, request as $2.GetSafetySettingsRequest);
      case 'UpdateSafetySettings':
        return updateSafetySettings(
            ctx, request as $2.UpdateSafetySettingsRequest);
      case 'SetSlowMode':
        return setSlowMode(ctx, request as $2.SetSlowModeRequest);
      case 'ListReviewQueue':
        return listReviewQueue(ctx, request as $2.ListReviewQueueRequest);
      case 'ReviewPost':
        return reviewPost(ctx, request as $2.ReviewPostRequest);
      case 'RevealAuthor':
        return revealAuthor(ctx, request as $2.RevealAuthorRequest);
      case 'GetContentHistory':
        return getContentHistory(ctx, request as $2.GetContentHistoryRequest);
      case 'ListModerationLog':
        return listModerationLog(ctx, request as $2.ListModerationLogRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      CommunityModerationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommunityModerationServiceBase$messageJson;
}

abstract class CommunityEventServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateEventResponse> createEvent(
      $pb.ServerContext ctx, $2.CreateEventRequest request);
  $async.Future<$2.UpdateEventResponse> updateEvent(
      $pb.ServerContext ctx, $2.UpdateEventRequest request);
  $async.Future<$2.CancelEventResponse> cancelEvent(
      $pb.ServerContext ctx, $2.CancelEventRequest request);
  $async.Future<$2.DeleteEventResponse> deleteEvent(
      $pb.ServerContext ctx, $2.DeleteEventRequest request);
  $async.Future<$2.GetEventResponse> getEvent(
      $pb.ServerContext ctx, $2.GetEventRequest request);
  $async.Future<$2.ListEventsResponse> listEvents(
      $pb.ServerContext ctx, $2.ListEventsRequest request);
  $async.Future<$2.ListMyEventsResponse> listMyEvents(
      $pb.ServerContext ctx, $2.ListMyEventsRequest request);
  $async.Future<$2.RsvpResponse> rsvp(
      $pb.ServerContext ctx, $2.RsvpRequest request);
  $async.Future<$2.ListAttendeesResponse> listAttendees(
      $pb.ServerContext ctx, $2.ListAttendeesRequest request);
  $async.Future<$2.GetCheckInCodeResponse> getCheckInCode(
      $pb.ServerContext ctx, $2.GetCheckInCodeRequest request);
  $async.Future<$2.CheckInResponse> checkIn(
      $pb.ServerContext ctx, $2.CheckInRequest request);
  $async.Future<$2.CheckInAttendeeResponse> checkInAttendee(
      $pb.ServerContext ctx, $2.CheckInAttendeeRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateEvent':
        return $2.CreateEventRequest();
      case 'UpdateEvent':
        return $2.UpdateEventRequest();
      case 'CancelEvent':
        return $2.CancelEventRequest();
      case 'DeleteEvent':
        return $2.DeleteEventRequest();
      case 'GetEvent':
        return $2.GetEventRequest();
      case 'ListEvents':
        return $2.ListEventsRequest();
      case 'ListMyEvents':
        return $2.ListMyEventsRequest();
      case 'Rsvp':
        return $2.RsvpRequest();
      case 'ListAttendees':
        return $2.ListAttendeesRequest();
      case 'GetCheckInCode':
        return $2.GetCheckInCodeRequest();
      case 'CheckIn':
        return $2.CheckInRequest();
      case 'CheckInAttendee':
        return $2.CheckInAttendeeRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateEvent':
        return createEvent(ctx, request as $2.CreateEventRequest);
      case 'UpdateEvent':
        return updateEvent(ctx, request as $2.UpdateEventRequest);
      case 'CancelEvent':
        return cancelEvent(ctx, request as $2.CancelEventRequest);
      case 'DeleteEvent':
        return deleteEvent(ctx, request as $2.DeleteEventRequest);
      case 'GetEvent':
        return getEvent(ctx, request as $2.GetEventRequest);
      case 'ListEvents':
        return listEvents(ctx, request as $2.ListEventsRequest);
      case 'ListMyEvents':
        return listMyEvents(ctx, request as $2.ListMyEventsRequest);
      case 'Rsvp':
        return rsvp(ctx, request as $2.RsvpRequest);
      case 'ListAttendees':
        return listAttendees(ctx, request as $2.ListAttendeesRequest);
      case 'GetCheckInCode':
        return getCheckInCode(ctx, request as $2.GetCheckInCodeRequest);
      case 'CheckIn':
        return checkIn(ctx, request as $2.CheckInRequest);
      case 'CheckInAttendee':
        return checkInAttendee(ctx, request as $2.CheckInAttendeeRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      CommunityEventServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommunityEventServiceBase$messageJson;
}

abstract class CommunityDiscoveryServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListDirectoryResponse> listDirectory(
      $pb.ServerContext ctx, $2.ListDirectoryRequest request);
  $async.Future<$2.ListTrendingResponse> listTrending(
      $pb.ServerContext ctx, $2.ListTrendingRequest request);
  $async.Future<$2.ListFriendsCommunitiesResponse> listFriendsCommunities(
      $pb.ServerContext ctx, $2.ListFriendsCommunitiesRequest request);
  $async.Future<$2.ListSchoolCommunitiesResponse> listSchoolCommunities(
      $pb.ServerContext ctx, $2.ListSchoolCommunitiesRequest request);
  $async.Future<$2.ListPopularTagsResponse> listPopularTags(
      $pb.ServerContext ctx, $2.ListPopularTagsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListDirectory':
        return $2.ListDirectoryRequest();
      case 'ListTrending':
        return $2.ListTrendingRequest();
      case 'ListFriendsCommunities':
        return $2.ListFriendsCommunitiesRequest();
      case 'ListSchoolCommunities':
        return $2.ListSchoolCommunitiesRequest();
      case 'ListPopularTags':
        return $2.ListPopularTagsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListDirectory':
        return listDirectory(ctx, request as $2.ListDirectoryRequest);
      case 'ListTrending':
        return listTrending(ctx, request as $2.ListTrendingRequest);
      case 'ListFriendsCommunities':
        return listFriendsCommunities(
            ctx, request as $2.ListFriendsCommunitiesRequest);
      case 'ListSchoolCommunities':
        return listSchoolCommunities(
            ctx, request as $2.ListSchoolCommunitiesRequest);
      case 'ListPopularTags':
        return listPopularTags(ctx, request as $2.ListPopularTagsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      CommunityDiscoveryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommunityDiscoveryServiceBase$messageJson;
}
