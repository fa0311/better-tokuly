// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/spaces/v1/spaces.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_spaces.hpp"

namespace tokuly {
namespace spaces {
namespace v1 {
// tokuly.spaces.v1.HangoutService — 13 RPCs.
class HangoutServiceClient {
 public:
  explicit HangoutServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.spaces.v1.HangoutService"; }

  ::tokuly::spaces::v1::CreateHangoutResponse createHangout(const ::tokuly::spaces::v1::CreateHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::CreateHangoutRequest, ::tokuly::spaces::v1::CreateHangoutResponse>("/tokuly.spaces.v1.HangoutService/CreateHangout", request);
  }
  ::tokuly::spaces::v1::UpdateHangoutResponse updateHangout(const ::tokuly::spaces::v1::UpdateHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::UpdateHangoutRequest, ::tokuly::spaces::v1::UpdateHangoutResponse>("/tokuly.spaces.v1.HangoutService/UpdateHangout", request);
  }
  ::tokuly::spaces::v1::DeleteHangoutResponse deleteHangout(const ::tokuly::spaces::v1::DeleteHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::DeleteHangoutRequest, ::tokuly::spaces::v1::DeleteHangoutResponse>("/tokuly.spaces.v1.HangoutService/DeleteHangout", request);
  }
  ::tokuly::spaces::v1::GetHangoutResponse getHangout(const ::tokuly::spaces::v1::GetHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::GetHangoutRequest, ::tokuly::spaces::v1::GetHangoutResponse>("/tokuly.spaces.v1.HangoutService/GetHangout", request);
  }
  ::tokuly::spaces::v1::ListHangoutsResponse listHangouts(const ::tokuly::spaces::v1::ListHangoutsRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListHangoutsRequest, ::tokuly::spaces::v1::ListHangoutsResponse>("/tokuly.spaces.v1.HangoutService/ListHangouts", request);
  }
  ::tokuly::spaces::v1::InviteToHangoutResponse inviteToHangout(const ::tokuly::spaces::v1::InviteToHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::InviteToHangoutRequest, ::tokuly::spaces::v1::InviteToHangoutResponse>("/tokuly.spaces.v1.HangoutService/InviteToHangout", request);
  }
  ::tokuly::spaces::v1::RespondToHangoutInviteResponse respondToHangoutInvite(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& request) {
    return client_.call<::tokuly::spaces::v1::RespondToHangoutInviteRequest, ::tokuly::spaces::v1::RespondToHangoutInviteResponse>("/tokuly.spaces.v1.HangoutService/RespondToHangoutInvite", request);
  }
  ::tokuly::spaces::v1::RemoveHangoutMemberResponse removeHangoutMember(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& request) {
    return client_.call<::tokuly::spaces::v1::RemoveHangoutMemberRequest, ::tokuly::spaces::v1::RemoveHangoutMemberResponse>("/tokuly.spaces.v1.HangoutService/RemoveHangoutMember", request);
  }
  ::tokuly::spaces::v1::QuitHangoutResponse quitHangout(const ::tokuly::spaces::v1::QuitHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::QuitHangoutRequest, ::tokuly::spaces::v1::QuitHangoutResponse>("/tokuly.spaces.v1.HangoutService/QuitHangout", request);
  }
  ::tokuly::spaces::v1::TransferHangoutResponse transferHangout(const ::tokuly::spaces::v1::TransferHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::TransferHangoutRequest, ::tokuly::spaces::v1::TransferHangoutResponse>("/tokuly.spaces.v1.HangoutService/TransferHangout", request);
  }
  ::tokuly::spaces::v1::SetHangoutMutedResponse setHangoutMuted(const ::tokuly::spaces::v1::SetHangoutMutedRequest& request) {
    return client_.call<::tokuly::spaces::v1::SetHangoutMutedRequest, ::tokuly::spaces::v1::SetHangoutMutedResponse>("/tokuly.spaces.v1.HangoutService/SetHangoutMuted", request);
  }
  ::tokuly::spaces::v1::JoinHangoutResponse joinHangout(const ::tokuly::spaces::v1::JoinHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::JoinHangoutRequest, ::tokuly::spaces::v1::JoinHangoutResponse>("/tokuly.spaces.v1.HangoutService/JoinHangout", request);
  }
  ::tokuly::spaces::v1::LeaveHangoutResponse leaveHangout(const ::tokuly::spaces::v1::LeaveHangoutRequest& request) {
    return client_.call<::tokuly::spaces::v1::LeaveHangoutRequest, ::tokuly::spaces::v1::LeaveHangoutResponse>("/tokuly.spaces.v1.HangoutService/LeaveHangout", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace spaces
}  // namespace tokuly

namespace tokuly {
namespace spaces {
namespace v1 {
// tokuly.spaces.v1.SpaceService — 32 RPCs.
class SpaceServiceClient {
 public:
  explicit SpaceServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.spaces.v1.SpaceService"; }

  ::tokuly::spaces::v1::GetSpacesConfigResponse getSpacesConfig(const ::tokuly::spaces::v1::GetSpacesConfigRequest& request) {
    return client_.call<::tokuly::spaces::v1::GetSpacesConfigRequest, ::tokuly::spaces::v1::GetSpacesConfigResponse>("/tokuly.spaces.v1.SpaceService/GetSpacesConfig", request);
  }
  ::tokuly::spaces::v1::CreateSpaceResponse createSpace(const ::tokuly::spaces::v1::CreateSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::CreateSpaceRequest, ::tokuly::spaces::v1::CreateSpaceResponse>("/tokuly.spaces.v1.SpaceService/CreateSpace", request);
  }
  ::tokuly::spaces::v1::UpdateSpaceResponse updateSpace(const ::tokuly::spaces::v1::UpdateSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::UpdateSpaceRequest, ::tokuly::spaces::v1::UpdateSpaceResponse>("/tokuly.spaces.v1.SpaceService/UpdateSpace", request);
  }
  ::tokuly::spaces::v1::StartSpaceResponse startSpace(const ::tokuly::spaces::v1::StartSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::StartSpaceRequest, ::tokuly::spaces::v1::StartSpaceResponse>("/tokuly.spaces.v1.SpaceService/StartSpace", request);
  }
  ::tokuly::spaces::v1::CancelSpaceResponse cancelSpace(const ::tokuly::spaces::v1::CancelSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::CancelSpaceRequest, ::tokuly::spaces::v1::CancelSpaceResponse>("/tokuly.spaces.v1.SpaceService/CancelSpace", request);
  }
  ::tokuly::spaces::v1::EndSpaceResponse endSpace(const ::tokuly::spaces::v1::EndSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::EndSpaceRequest, ::tokuly::spaces::v1::EndSpaceResponse>("/tokuly.spaces.v1.SpaceService/EndSpace", request);
  }
  ::tokuly::spaces::v1::DeleteSpaceResponse deleteSpace(const ::tokuly::spaces::v1::DeleteSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::DeleteSpaceRequest, ::tokuly::spaces::v1::DeleteSpaceResponse>("/tokuly.spaces.v1.SpaceService/DeleteSpace", request);
  }
  ::tokuly::spaces::v1::GetSpaceResponse getSpace(const ::tokuly::spaces::v1::GetSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::GetSpaceRequest, ::tokuly::spaces::v1::GetSpaceResponse>("/tokuly.spaces.v1.SpaceService/GetSpace", request);
  }
  ::tokuly::spaces::v1::JoinSpaceResponse joinSpace(const ::tokuly::spaces::v1::JoinSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::JoinSpaceRequest, ::tokuly::spaces::v1::JoinSpaceResponse>("/tokuly.spaces.v1.SpaceService/JoinSpace", request);
  }
  ::tokuly::spaces::v1::LeaveSpaceResponse leaveSpace(const ::tokuly::spaces::v1::LeaveSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::LeaveSpaceRequest, ::tokuly::spaces::v1::LeaveSpaceResponse>("/tokuly.spaces.v1.SpaceService/LeaveSpace", request);
  }
  ::tokuly::spaces::v1::ListParticipantsResponse listParticipants(const ::tokuly::spaces::v1::ListParticipantsRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListParticipantsRequest, ::tokuly::spaces::v1::ListParticipantsResponse>("/tokuly.spaces.v1.SpaceService/ListParticipants", request);
  }
  ::tokuly::spaces::v1::SetHandRaisedResponse setHandRaised(const ::tokuly::spaces::v1::SetHandRaisedRequest& request) {
    return client_.call<::tokuly::spaces::v1::SetHandRaisedRequest, ::tokuly::spaces::v1::SetHandRaisedResponse>("/tokuly.spaces.v1.SpaceService/SetHandRaised", request);
  }
  ::tokuly::spaces::v1::InviteToStageResponse inviteToStage(const ::tokuly::spaces::v1::InviteToStageRequest& request) {
    return client_.call<::tokuly::spaces::v1::InviteToStageRequest, ::tokuly::spaces::v1::InviteToStageResponse>("/tokuly.spaces.v1.SpaceService/InviteToStage", request);
  }
  ::tokuly::spaces::v1::RespondToStageInviteResponse respondToStageInvite(const ::tokuly::spaces::v1::RespondToStageInviteRequest& request) {
    return client_.call<::tokuly::spaces::v1::RespondToStageInviteRequest, ::tokuly::spaces::v1::RespondToStageInviteResponse>("/tokuly.spaces.v1.SpaceService/RespondToStageInvite", request);
  }
  ::tokuly::spaces::v1::MoveToAudienceResponse moveToAudience(const ::tokuly::spaces::v1::MoveToAudienceRequest& request) {
    return client_.call<::tokuly::spaces::v1::MoveToAudienceRequest, ::tokuly::spaces::v1::MoveToAudienceResponse>("/tokuly.spaces.v1.SpaceService/MoveToAudience", request);
  }
  ::tokuly::spaces::v1::SetCohostResponse setCohost(const ::tokuly::spaces::v1::SetCohostRequest& request) {
    return client_.call<::tokuly::spaces::v1::SetCohostRequest, ::tokuly::spaces::v1::SetCohostResponse>("/tokuly.spaces.v1.SpaceService/SetCohost", request);
  }
  ::tokuly::spaces::v1::TransferHostResponse transferHost(const ::tokuly::spaces::v1::TransferHostRequest& request) {
    return client_.call<::tokuly::spaces::v1::TransferHostRequest, ::tokuly::spaces::v1::TransferHostResponse>("/tokuly.spaces.v1.SpaceService/TransferHost", request);
  }
  ::tokuly::spaces::v1::MuteSpeakerResponse muteSpeaker(const ::tokuly::spaces::v1::MuteSpeakerRequest& request) {
    return client_.call<::tokuly::spaces::v1::MuteSpeakerRequest, ::tokuly::spaces::v1::MuteSpeakerResponse>("/tokuly.spaces.v1.SpaceService/MuteSpeaker", request);
  }
  ::tokuly::spaces::v1::RemoveParticipantResponse removeParticipant(const ::tokuly::spaces::v1::RemoveParticipantRequest& request) {
    return client_.call<::tokuly::spaces::v1::RemoveParticipantRequest, ::tokuly::spaces::v1::RemoveParticipantResponse>("/tokuly.spaces.v1.SpaceService/RemoveParticipant", request);
  }
  ::tokuly::spaces::v1::UnbanUserResponse unbanUser(const ::tokuly::spaces::v1::UnbanUserRequest& request) {
    return client_.call<::tokuly::spaces::v1::UnbanUserRequest, ::tokuly::spaces::v1::UnbanUserResponse>("/tokuly.spaces.v1.SpaceService/UnbanUser", request);
  }
  ::tokuly::spaces::v1::ListBansResponse listBans(const ::tokuly::spaces::v1::ListBansRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListBansRequest, ::tokuly::spaces::v1::ListBansResponse>("/tokuly.spaces.v1.SpaceService/ListBans", request);
  }
  ::tokuly::spaces::v1::SendReactionResponse sendReaction(const ::tokuly::spaces::v1::SendReactionRequest& request) {
    return client_.call<::tokuly::spaces::v1::SendReactionRequest, ::tokuly::spaces::v1::SendReactionResponse>("/tokuly.spaces.v1.SpaceService/SendReaction", request);
  }
  ::tokuly::spaces::v1::SetPinResponse setPin(const ::tokuly::spaces::v1::SetPinRequest& request) {
    return client_.call<::tokuly::spaces::v1::SetPinRequest, ::tokuly::spaces::v1::SetPinResponse>("/tokuly.spaces.v1.SpaceService/SetPin", request);
  }
  ::tokuly::spaces::v1::InviteToSpaceResponse inviteToSpace(const ::tokuly::spaces::v1::InviteToSpaceRequest& request) {
    return client_.call<::tokuly::spaces::v1::InviteToSpaceRequest, ::tokuly::spaces::v1::InviteToSpaceResponse>("/tokuly.spaces.v1.SpaceService/InviteToSpace", request);
  }
  ::tokuly::spaces::v1::RevokeSpaceInviteResponse revokeSpaceInvite(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& request) {
    return client_.call<::tokuly::spaces::v1::RevokeSpaceInviteRequest, ::tokuly::spaces::v1::RevokeSpaceInviteResponse>("/tokuly.spaces.v1.SpaceService/RevokeSpaceInvite", request);
  }
  ::tokuly::spaces::v1::ListSpaceInvitesResponse listSpaceInvites(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListSpaceInvitesRequest, ::tokuly::spaces::v1::ListSpaceInvitesResponse>("/tokuly.spaces.v1.SpaceService/ListSpaceInvites", request);
  }
  ::tokuly::spaces::v1::SetReminderResponse setReminder(const ::tokuly::spaces::v1::SetReminderRequest& request) {
    return client_.call<::tokuly::spaces::v1::SetReminderRequest, ::tokuly::spaces::v1::SetReminderResponse>("/tokuly.spaces.v1.SpaceService/SetReminder", request);
  }
  ::tokuly::spaces::v1::ListLiveSpacesResponse listLiveSpaces(const ::tokuly::spaces::v1::ListLiveSpacesRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListLiveSpacesRequest, ::tokuly::spaces::v1::ListLiveSpacesResponse>("/tokuly.spaces.v1.SpaceService/ListLiveSpaces", request);
  }
  ::tokuly::spaces::v1::ListUpcomingSpacesResponse listUpcomingSpaces(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListUpcomingSpacesRequest, ::tokuly::spaces::v1::ListUpcomingSpacesResponse>("/tokuly.spaces.v1.SpaceService/ListUpcomingSpaces", request);
  }
  ::tokuly::spaces::v1::ListMySpacesResponse listMySpaces(const ::tokuly::spaces::v1::ListMySpacesRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListMySpacesRequest, ::tokuly::spaces::v1::ListMySpacesResponse>("/tokuly.spaces.v1.SpaceService/ListMySpaces", request);
  }
  ::tokuly::spaces::v1::ListPopularTagsResponse listPopularTags(const ::tokuly::spaces::v1::ListPopularTagsRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListPopularTagsRequest, ::tokuly::spaces::v1::ListPopularTagsResponse>("/tokuly.spaces.v1.SpaceService/ListPopularTags", request);
  }
  ::tokuly::spaces::v1::ListFriendsInRoomsResponse listFriendsInRooms(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& request) {
    return client_.call<::tokuly::spaces::v1::ListFriendsInRoomsRequest, ::tokuly::spaces::v1::ListFriendsInRoomsResponse>("/tokuly.spaces.v1.SpaceService/ListFriendsInRooms", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace spaces
}  // namespace tokuly

