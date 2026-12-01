// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/community/v1/community.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_community.hpp"

namespace tokuly {
namespace community {
namespace v1 {
// tokuly.community.v1.CommunityBoardService — 24 RPCs.
class CommunityBoardServiceClient {
 public:
  explicit CommunityBoardServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.community.v1.CommunityBoardService"; }

  ::tokuly::community::v1::CreateChannelResponse createChannel(const ::tokuly::community::v1::CreateChannelRequest& request) {
    return client_.call<::tokuly::community::v1::CreateChannelRequest, ::tokuly::community::v1::CreateChannelResponse>("/tokuly.community.v1.CommunityBoardService/CreateChannel", request);
  }
  ::tokuly::community::v1::UpdateChannelResponse updateChannel(const ::tokuly::community::v1::UpdateChannelRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateChannelRequest, ::tokuly::community::v1::UpdateChannelResponse>("/tokuly.community.v1.CommunityBoardService/UpdateChannel", request);
  }
  ::tokuly::community::v1::DeleteChannelResponse deleteChannel(const ::tokuly::community::v1::DeleteChannelRequest& request) {
    return client_.call<::tokuly::community::v1::DeleteChannelRequest, ::tokuly::community::v1::DeleteChannelResponse>("/tokuly.community.v1.CommunityBoardService/DeleteChannel", request);
  }
  ::tokuly::community::v1::ReorderChannelsResponse reorderChannels(const ::tokuly::community::v1::ReorderChannelsRequest& request) {
    return client_.call<::tokuly::community::v1::ReorderChannelsRequest, ::tokuly::community::v1::ReorderChannelsResponse>("/tokuly.community.v1.CommunityBoardService/ReorderChannels", request);
  }
  ::tokuly::community::v1::ListChannelsResponse listChannels(const ::tokuly::community::v1::ListChannelsRequest& request) {
    return client_.call<::tokuly::community::v1::ListChannelsRequest, ::tokuly::community::v1::ListChannelsResponse>("/tokuly.community.v1.CommunityBoardService/ListChannels", request);
  }
  ::tokuly::community::v1::CreateThreadResponse createThread(const ::tokuly::community::v1::CreateThreadRequest& request) {
    return client_.call<::tokuly::community::v1::CreateThreadRequest, ::tokuly::community::v1::CreateThreadResponse>("/tokuly.community.v1.CommunityBoardService/CreateThread", request);
  }
  ::tokuly::community::v1::GetThreadResponse getThread(const ::tokuly::community::v1::GetThreadRequest& request) {
    return client_.call<::tokuly::community::v1::GetThreadRequest, ::tokuly::community::v1::GetThreadResponse>("/tokuly.community.v1.CommunityBoardService/GetThread", request);
  }
  ::tokuly::community::v1::UpdateThreadResponse updateThread(const ::tokuly::community::v1::UpdateThreadRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateThreadRequest, ::tokuly::community::v1::UpdateThreadResponse>("/tokuly.community.v1.CommunityBoardService/UpdateThread", request);
  }
  ::tokuly::community::v1::DeleteThreadResponse deleteThread(const ::tokuly::community::v1::DeleteThreadRequest& request) {
    return client_.call<::tokuly::community::v1::DeleteThreadRequest, ::tokuly::community::v1::DeleteThreadResponse>("/tokuly.community.v1.CommunityBoardService/DeleteThread", request);
  }
  ::tokuly::community::v1::ListThreadsResponse listThreads(const ::tokuly::community::v1::ListThreadsRequest& request) {
    return client_.call<::tokuly::community::v1::ListThreadsRequest, ::tokuly::community::v1::ListThreadsResponse>("/tokuly.community.v1.CommunityBoardService/ListThreads", request);
  }
  ::tokuly::community::v1::ListAnnouncementsResponse listAnnouncements(const ::tokuly::community::v1::ListAnnouncementsRequest& request) {
    return client_.call<::tokuly::community::v1::ListAnnouncementsRequest, ::tokuly::community::v1::ListAnnouncementsResponse>("/tokuly.community.v1.CommunityBoardService/ListAnnouncements", request);
  }
  ::tokuly::community::v1::ListFollowedThreadsResponse listFollowedThreads(const ::tokuly::community::v1::ListFollowedThreadsRequest& request) {
    return client_.call<::tokuly::community::v1::ListFollowedThreadsRequest, ::tokuly::community::v1::ListFollowedThreadsResponse>("/tokuly.community.v1.CommunityBoardService/ListFollowedThreads", request);
  }
  ::tokuly::community::v1::PinThreadResponse pinThread(const ::tokuly::community::v1::PinThreadRequest& request) {
    return client_.call<::tokuly::community::v1::PinThreadRequest, ::tokuly::community::v1::PinThreadResponse>("/tokuly.community.v1.CommunityBoardService/PinThread", request);
  }
  ::tokuly::community::v1::LockThreadResponse lockThread(const ::tokuly::community::v1::LockThreadRequest& request) {
    return client_.call<::tokuly::community::v1::LockThreadRequest, ::tokuly::community::v1::LockThreadResponse>("/tokuly.community.v1.CommunityBoardService/LockThread", request);
  }
  ::tokuly::community::v1::SetAnnouncementResponse setAnnouncement(const ::tokuly::community::v1::SetAnnouncementRequest& request) {
    return client_.call<::tokuly::community::v1::SetAnnouncementRequest, ::tokuly::community::v1::SetAnnouncementResponse>("/tokuly.community.v1.CommunityBoardService/SetAnnouncement", request);
  }
  ::tokuly::community::v1::SetThreadFollowResponse setThreadFollow(const ::tokuly::community::v1::SetThreadFollowRequest& request) {
    return client_.call<::tokuly::community::v1::SetThreadFollowRequest, ::tokuly::community::v1::SetThreadFollowResponse>("/tokuly.community.v1.CommunityBoardService/SetThreadFollow", request);
  }
  ::tokuly::community::v1::MarkReadResponse markRead(const ::tokuly::community::v1::MarkReadRequest& request) {
    return client_.call<::tokuly::community::v1::MarkReadRequest, ::tokuly::community::v1::MarkReadResponse>("/tokuly.community.v1.CommunityBoardService/MarkRead", request);
  }
  ::tokuly::community::v1::VotePollResponse votePoll(const ::tokuly::community::v1::VotePollRequest& request) {
    return client_.call<::tokuly::community::v1::VotePollRequest, ::tokuly::community::v1::VotePollResponse>("/tokuly.community.v1.CommunityBoardService/VotePoll", request);
  }
  ::tokuly::community::v1::ClosePollResponse closePoll(const ::tokuly::community::v1::ClosePollRequest& request) {
    return client_.call<::tokuly::community::v1::ClosePollRequest, ::tokuly::community::v1::ClosePollResponse>("/tokuly.community.v1.CommunityBoardService/ClosePoll", request);
  }
  ::tokuly::community::v1::CreateReplyResponse createReply(const ::tokuly::community::v1::CreateReplyRequest& request) {
    return client_.call<::tokuly::community::v1::CreateReplyRequest, ::tokuly::community::v1::CreateReplyResponse>("/tokuly.community.v1.CommunityBoardService/CreateReply", request);
  }
  ::tokuly::community::v1::GetReplyResponse getReply(const ::tokuly::community::v1::GetReplyRequest& request) {
    return client_.call<::tokuly::community::v1::GetReplyRequest, ::tokuly::community::v1::GetReplyResponse>("/tokuly.community.v1.CommunityBoardService/GetReply", request);
  }
  ::tokuly::community::v1::UpdateReplyResponse updateReply(const ::tokuly::community::v1::UpdateReplyRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateReplyRequest, ::tokuly::community::v1::UpdateReplyResponse>("/tokuly.community.v1.CommunityBoardService/UpdateReply", request);
  }
  ::tokuly::community::v1::DeleteReplyResponse deleteReply(const ::tokuly::community::v1::DeleteReplyRequest& request) {
    return client_.call<::tokuly::community::v1::DeleteReplyRequest, ::tokuly::community::v1::DeleteReplyResponse>("/tokuly.community.v1.CommunityBoardService/DeleteReply", request);
  }
  ::tokuly::community::v1::ListRepliesResponse listReplies(const ::tokuly::community::v1::ListRepliesRequest& request) {
    return client_.call<::tokuly::community::v1::ListRepliesRequest, ::tokuly::community::v1::ListRepliesResponse>("/tokuly.community.v1.CommunityBoardService/ListReplies", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace community
}  // namespace tokuly

namespace tokuly {
namespace community {
namespace v1 {
// tokuly.community.v1.CommunityDiscoveryService — 5 RPCs.
class CommunityDiscoveryServiceClient {
 public:
  explicit CommunityDiscoveryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.community.v1.CommunityDiscoveryService"; }

  ::tokuly::community::v1::ListDirectoryResponse listDirectory(const ::tokuly::community::v1::ListDirectoryRequest& request) {
    return client_.call<::tokuly::community::v1::ListDirectoryRequest, ::tokuly::community::v1::ListDirectoryResponse>("/tokuly.community.v1.CommunityDiscoveryService/ListDirectory", request);
  }
  ::tokuly::community::v1::ListTrendingResponse listTrending(const ::tokuly::community::v1::ListTrendingRequest& request) {
    return client_.call<::tokuly::community::v1::ListTrendingRequest, ::tokuly::community::v1::ListTrendingResponse>("/tokuly.community.v1.CommunityDiscoveryService/ListTrending", request);
  }
  ::tokuly::community::v1::ListFriendsCommunitiesResponse listFriendsCommunities(const ::tokuly::community::v1::ListFriendsCommunitiesRequest& request) {
    return client_.call<::tokuly::community::v1::ListFriendsCommunitiesRequest, ::tokuly::community::v1::ListFriendsCommunitiesResponse>("/tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities", request);
  }
  ::tokuly::community::v1::ListSchoolCommunitiesResponse listSchoolCommunities(const ::tokuly::community::v1::ListSchoolCommunitiesRequest& request) {
    return client_.call<::tokuly::community::v1::ListSchoolCommunitiesRequest, ::tokuly::community::v1::ListSchoolCommunitiesResponse>("/tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities", request);
  }
  ::tokuly::community::v1::ListPopularTagsResponse listPopularTags(const ::tokuly::community::v1::ListPopularTagsRequest& request) {
    return client_.call<::tokuly::community::v1::ListPopularTagsRequest, ::tokuly::community::v1::ListPopularTagsResponse>("/tokuly.community.v1.CommunityDiscoveryService/ListPopularTags", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace community
}  // namespace tokuly

namespace tokuly {
namespace community {
namespace v1 {
// tokuly.community.v1.CommunityEventService — 12 RPCs.
class CommunityEventServiceClient {
 public:
  explicit CommunityEventServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.community.v1.CommunityEventService"; }

  ::tokuly::community::v1::CreateEventResponse createEvent(const ::tokuly::community::v1::CreateEventRequest& request) {
    return client_.call<::tokuly::community::v1::CreateEventRequest, ::tokuly::community::v1::CreateEventResponse>("/tokuly.community.v1.CommunityEventService/CreateEvent", request);
  }
  ::tokuly::community::v1::UpdateEventResponse updateEvent(const ::tokuly::community::v1::UpdateEventRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateEventRequest, ::tokuly::community::v1::UpdateEventResponse>("/tokuly.community.v1.CommunityEventService/UpdateEvent", request);
  }
  ::tokuly::community::v1::CancelEventResponse cancelEvent(const ::tokuly::community::v1::CancelEventRequest& request) {
    return client_.call<::tokuly::community::v1::CancelEventRequest, ::tokuly::community::v1::CancelEventResponse>("/tokuly.community.v1.CommunityEventService/CancelEvent", request);
  }
  ::tokuly::community::v1::DeleteEventResponse deleteEvent(const ::tokuly::community::v1::DeleteEventRequest& request) {
    return client_.call<::tokuly::community::v1::DeleteEventRequest, ::tokuly::community::v1::DeleteEventResponse>("/tokuly.community.v1.CommunityEventService/DeleteEvent", request);
  }
  ::tokuly::community::v1::GetEventResponse getEvent(const ::tokuly::community::v1::GetEventRequest& request) {
    return client_.call<::tokuly::community::v1::GetEventRequest, ::tokuly::community::v1::GetEventResponse>("/tokuly.community.v1.CommunityEventService/GetEvent", request);
  }
  ::tokuly::community::v1::ListEventsResponse listEvents(const ::tokuly::community::v1::ListEventsRequest& request) {
    return client_.call<::tokuly::community::v1::ListEventsRequest, ::tokuly::community::v1::ListEventsResponse>("/tokuly.community.v1.CommunityEventService/ListEvents", request);
  }
  ::tokuly::community::v1::ListMyEventsResponse listMyEvents(const ::tokuly::community::v1::ListMyEventsRequest& request) {
    return client_.call<::tokuly::community::v1::ListMyEventsRequest, ::tokuly::community::v1::ListMyEventsResponse>("/tokuly.community.v1.CommunityEventService/ListMyEvents", request);
  }
  ::tokuly::community::v1::RsvpResponse rsvp(const ::tokuly::community::v1::RsvpRequest& request) {
    return client_.call<::tokuly::community::v1::RsvpRequest, ::tokuly::community::v1::RsvpResponse>("/tokuly.community.v1.CommunityEventService/Rsvp", request);
  }
  ::tokuly::community::v1::ListAttendeesResponse listAttendees(const ::tokuly::community::v1::ListAttendeesRequest& request) {
    return client_.call<::tokuly::community::v1::ListAttendeesRequest, ::tokuly::community::v1::ListAttendeesResponse>("/tokuly.community.v1.CommunityEventService/ListAttendees", request);
  }
  ::tokuly::community::v1::GetCheckInCodeResponse getCheckInCode(const ::tokuly::community::v1::GetCheckInCodeRequest& request) {
    return client_.call<::tokuly::community::v1::GetCheckInCodeRequest, ::tokuly::community::v1::GetCheckInCodeResponse>("/tokuly.community.v1.CommunityEventService/GetCheckInCode", request);
  }
  ::tokuly::community::v1::CheckInResponse checkIn(const ::tokuly::community::v1::CheckInRequest& request) {
    return client_.call<::tokuly::community::v1::CheckInRequest, ::tokuly::community::v1::CheckInResponse>("/tokuly.community.v1.CommunityEventService/CheckIn", request);
  }
  ::tokuly::community::v1::CheckInAttendeeResponse checkInAttendee(const ::tokuly::community::v1::CheckInAttendeeRequest& request) {
    return client_.call<::tokuly::community::v1::CheckInAttendeeRequest, ::tokuly::community::v1::CheckInAttendeeResponse>("/tokuly.community.v1.CommunityEventService/CheckInAttendee", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace community
}  // namespace tokuly

namespace tokuly {
namespace community {
namespace v1 {
// tokuly.community.v1.CommunityModerationService — 14 RPCs.
class CommunityModerationServiceClient {
 public:
  explicit CommunityModerationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.community.v1.CommunityModerationService"; }

  ::tokuly::community::v1::RemoveMemberResponse removeMember(const ::tokuly::community::v1::RemoveMemberRequest& request) {
    return client_.call<::tokuly::community::v1::RemoveMemberRequest, ::tokuly::community::v1::RemoveMemberResponse>("/tokuly.community.v1.CommunityModerationService/RemoveMember", request);
  }
  ::tokuly::community::v1::BanMemberResponse banMember(const ::tokuly::community::v1::BanMemberRequest& request) {
    return client_.call<::tokuly::community::v1::BanMemberRequest, ::tokuly::community::v1::BanMemberResponse>("/tokuly.community.v1.CommunityModerationService/BanMember", request);
  }
  ::tokuly::community::v1::UnbanMemberResponse unbanMember(const ::tokuly::community::v1::UnbanMemberRequest& request) {
    return client_.call<::tokuly::community::v1::UnbanMemberRequest, ::tokuly::community::v1::UnbanMemberResponse>("/tokuly.community.v1.CommunityModerationService/UnbanMember", request);
  }
  ::tokuly::community::v1::ListBansResponse listBans(const ::tokuly::community::v1::ListBansRequest& request) {
    return client_.call<::tokuly::community::v1::ListBansRequest, ::tokuly::community::v1::ListBansResponse>("/tokuly.community.v1.CommunityModerationService/ListBans", request);
  }
  ::tokuly::community::v1::TimeoutMemberResponse timeoutMember(const ::tokuly::community::v1::TimeoutMemberRequest& request) {
    return client_.call<::tokuly::community::v1::TimeoutMemberRequest, ::tokuly::community::v1::TimeoutMemberResponse>("/tokuly.community.v1.CommunityModerationService/TimeoutMember", request);
  }
  ::tokuly::community::v1::ClearTimeoutResponse clearTimeout(const ::tokuly::community::v1::ClearTimeoutRequest& request) {
    return client_.call<::tokuly::community::v1::ClearTimeoutRequest, ::tokuly::community::v1::ClearTimeoutResponse>("/tokuly.community.v1.CommunityModerationService/ClearTimeout", request);
  }
  ::tokuly::community::v1::GetSafetySettingsResponse getSafetySettings(const ::tokuly::community::v1::GetSafetySettingsRequest& request) {
    return client_.call<::tokuly::community::v1::GetSafetySettingsRequest, ::tokuly::community::v1::GetSafetySettingsResponse>("/tokuly.community.v1.CommunityModerationService/GetSafetySettings", request);
  }
  ::tokuly::community::v1::UpdateSafetySettingsResponse updateSafetySettings(const ::tokuly::community::v1::UpdateSafetySettingsRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateSafetySettingsRequest, ::tokuly::community::v1::UpdateSafetySettingsResponse>("/tokuly.community.v1.CommunityModerationService/UpdateSafetySettings", request);
  }
  ::tokuly::community::v1::SetSlowModeResponse setSlowMode(const ::tokuly::community::v1::SetSlowModeRequest& request) {
    return client_.call<::tokuly::community::v1::SetSlowModeRequest, ::tokuly::community::v1::SetSlowModeResponse>("/tokuly.community.v1.CommunityModerationService/SetSlowMode", request);
  }
  ::tokuly::community::v1::ListReviewQueueResponse listReviewQueue(const ::tokuly::community::v1::ListReviewQueueRequest& request) {
    return client_.call<::tokuly::community::v1::ListReviewQueueRequest, ::tokuly::community::v1::ListReviewQueueResponse>("/tokuly.community.v1.CommunityModerationService/ListReviewQueue", request);
  }
  ::tokuly::community::v1::ReviewPostResponse reviewPost(const ::tokuly::community::v1::ReviewPostRequest& request) {
    return client_.call<::tokuly::community::v1::ReviewPostRequest, ::tokuly::community::v1::ReviewPostResponse>("/tokuly.community.v1.CommunityModerationService/ReviewPost", request);
  }
  ::tokuly::community::v1::RevealAuthorResponse revealAuthor(const ::tokuly::community::v1::RevealAuthorRequest& request) {
    return client_.call<::tokuly::community::v1::RevealAuthorRequest, ::tokuly::community::v1::RevealAuthorResponse>("/tokuly.community.v1.CommunityModerationService/RevealAuthor", request);
  }
  ::tokuly::community::v1::GetContentHistoryResponse getContentHistory(const ::tokuly::community::v1::GetContentHistoryRequest& request) {
    return client_.call<::tokuly::community::v1::GetContentHistoryRequest, ::tokuly::community::v1::GetContentHistoryResponse>("/tokuly.community.v1.CommunityModerationService/GetContentHistory", request);
  }
  ::tokuly::community::v1::ListModerationLogResponse listModerationLog(const ::tokuly::community::v1::ListModerationLogRequest& request) {
    return client_.call<::tokuly::community::v1::ListModerationLogRequest, ::tokuly::community::v1::ListModerationLogResponse>("/tokuly.community.v1.CommunityModerationService/ListModerationLog", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace community
}  // namespace tokuly

namespace tokuly {
namespace community {
namespace v1 {
// tokuly.community.v1.CommunityService — 21 RPCs.
class CommunityServiceClient {
 public:
  explicit CommunityServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.community.v1.CommunityService"; }

  ::tokuly::community::v1::CreateCommunityResponse createCommunity(const ::tokuly::community::v1::CreateCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::CreateCommunityRequest, ::tokuly::community::v1::CreateCommunityResponse>("/tokuly.community.v1.CommunityService/CreateCommunity", request);
  }
  ::tokuly::community::v1::GetCommunityResponse getCommunity(const ::tokuly::community::v1::GetCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::GetCommunityRequest, ::tokuly::community::v1::GetCommunityResponse>("/tokuly.community.v1.CommunityService/GetCommunity", request);
  }
  ::tokuly::community::v1::UpdateCommunityResponse updateCommunity(const ::tokuly::community::v1::UpdateCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateCommunityRequest, ::tokuly::community::v1::UpdateCommunityResponse>("/tokuly.community.v1.CommunityService/UpdateCommunity", request);
  }
  ::tokuly::community::v1::DeleteCommunityResponse deleteCommunity(const ::tokuly::community::v1::DeleteCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::DeleteCommunityRequest, ::tokuly::community::v1::DeleteCommunityResponse>("/tokuly.community.v1.CommunityService/DeleteCommunity", request);
  }
  ::tokuly::community::v1::CheckHandleResponse checkHandle(const ::tokuly::community::v1::CheckHandleRequest& request) {
    return client_.call<::tokuly::community::v1::CheckHandleRequest, ::tokuly::community::v1::CheckHandleResponse>("/tokuly.community.v1.CommunityService/CheckHandle", request);
  }
  ::tokuly::community::v1::TransferOwnershipResponse transferOwnership(const ::tokuly::community::v1::TransferOwnershipRequest& request) {
    return client_.call<::tokuly::community::v1::TransferOwnershipRequest, ::tokuly::community::v1::TransferOwnershipResponse>("/tokuly.community.v1.CommunityService/TransferOwnership", request);
  }
  ::tokuly::community::v1::ListMyCommunitiesResponse listMyCommunities(const ::tokuly::community::v1::ListMyCommunitiesRequest& request) {
    return client_.call<::tokuly::community::v1::ListMyCommunitiesRequest, ::tokuly::community::v1::ListMyCommunitiesResponse>("/tokuly.community.v1.CommunityService/ListMyCommunities", request);
  }
  ::tokuly::community::v1::ListUserCommunitiesResponse listUserCommunities(const ::tokuly::community::v1::ListUserCommunitiesRequest& request) {
    return client_.call<::tokuly::community::v1::ListUserCommunitiesRequest, ::tokuly::community::v1::ListUserCommunitiesResponse>("/tokuly.community.v1.CommunityService/ListUserCommunities", request);
  }
  ::tokuly::community::v1::JoinCommunityResponse joinCommunity(const ::tokuly::community::v1::JoinCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::JoinCommunityRequest, ::tokuly::community::v1::JoinCommunityResponse>("/tokuly.community.v1.CommunityService/JoinCommunity", request);
  }
  ::tokuly::community::v1::PreviewInviteResponse previewInvite(const ::tokuly::community::v1::PreviewInviteRequest& request) {
    return client_.call<::tokuly::community::v1::PreviewInviteRequest, ::tokuly::community::v1::PreviewInviteResponse>("/tokuly.community.v1.CommunityService/PreviewInvite", request);
  }
  ::tokuly::community::v1::LeaveCommunityResponse leaveCommunity(const ::tokuly::community::v1::LeaveCommunityRequest& request) {
    return client_.call<::tokuly::community::v1::LeaveCommunityRequest, ::tokuly::community::v1::LeaveCommunityResponse>("/tokuly.community.v1.CommunityService/LeaveCommunity", request);
  }
  ::tokuly::community::v1::CancelJoinRequestResponse cancelJoinRequest(const ::tokuly::community::v1::CancelJoinRequestRequest& request) {
    return client_.call<::tokuly::community::v1::CancelJoinRequestRequest, ::tokuly::community::v1::CancelJoinRequestResponse>("/tokuly.community.v1.CommunityService/CancelJoinRequest", request);
  }
  ::tokuly::community::v1::ListJoinRequestsResponse listJoinRequests(const ::tokuly::community::v1::ListJoinRequestsRequest& request) {
    return client_.call<::tokuly::community::v1::ListJoinRequestsRequest, ::tokuly::community::v1::ListJoinRequestsResponse>("/tokuly.community.v1.CommunityService/ListJoinRequests", request);
  }
  ::tokuly::community::v1::RespondJoinRequestResponse respondJoinRequest(const ::tokuly::community::v1::RespondJoinRequestRequest& request) {
    return client_.call<::tokuly::community::v1::RespondJoinRequestRequest, ::tokuly::community::v1::RespondJoinRequestResponse>("/tokuly.community.v1.CommunityService/RespondJoinRequest", request);
  }
  ::tokuly::community::v1::ListMembersResponse listMembers(const ::tokuly::community::v1::ListMembersRequest& request) {
    return client_.call<::tokuly::community::v1::ListMembersRequest, ::tokuly::community::v1::ListMembersResponse>("/tokuly.community.v1.CommunityService/ListMembers", request);
  }
  ::tokuly::community::v1::GetMemberResponse getMember(const ::tokuly::community::v1::GetMemberRequest& request) {
    return client_.call<::tokuly::community::v1::GetMemberRequest, ::tokuly::community::v1::GetMemberResponse>("/tokuly.community.v1.CommunityService/GetMember", request);
  }
  ::tokuly::community::v1::SetMemberRoleResponse setMemberRole(const ::tokuly::community::v1::SetMemberRoleRequest& request) {
    return client_.call<::tokuly::community::v1::SetMemberRoleRequest, ::tokuly::community::v1::SetMemberRoleResponse>("/tokuly.community.v1.CommunityService/SetMemberRole", request);
  }
  ::tokuly::community::v1::UpdateMembershipResponse updateMembership(const ::tokuly::community::v1::UpdateMembershipRequest& request) {
    return client_.call<::tokuly::community::v1::UpdateMembershipRequest, ::tokuly::community::v1::UpdateMembershipResponse>("/tokuly.community.v1.CommunityService/UpdateMembership", request);
  }
  ::tokuly::community::v1::CreateInviteResponse createInvite(const ::tokuly::community::v1::CreateInviteRequest& request) {
    return client_.call<::tokuly::community::v1::CreateInviteRequest, ::tokuly::community::v1::CreateInviteResponse>("/tokuly.community.v1.CommunityService/CreateInvite", request);
  }
  ::tokuly::community::v1::ListInvitesResponse listInvites(const ::tokuly::community::v1::ListInvitesRequest& request) {
    return client_.call<::tokuly::community::v1::ListInvitesRequest, ::tokuly::community::v1::ListInvitesResponse>("/tokuly.community.v1.CommunityService/ListInvites", request);
  }
  ::tokuly::community::v1::RevokeInviteResponse revokeInvite(const ::tokuly::community::v1::RevokeInviteRequest& request) {
    return client_.call<::tokuly::community::v1::RevokeInviteRequest, ::tokuly::community::v1::RevokeInviteResponse>("/tokuly.community.v1.CommunityService/RevokeInvite", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace community
}  // namespace tokuly

