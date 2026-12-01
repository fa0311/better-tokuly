// This is a generated file - do not edit.
//
// Generated from tokuly/spaces/v1/spaces.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'spaces.pb.dart' as $2;
import 'spaces.pbjson.dart';

export 'spaces.pb.dart';

abstract class SpaceServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetSpacesConfigResponse> getSpacesConfig(
      $pb.ServerContext ctx, $2.GetSpacesConfigRequest request);
  $async.Future<$2.CreateSpaceResponse> createSpace(
      $pb.ServerContext ctx, $2.CreateSpaceRequest request);
  $async.Future<$2.UpdateSpaceResponse> updateSpace(
      $pb.ServerContext ctx, $2.UpdateSpaceRequest request);
  $async.Future<$2.StartSpaceResponse> startSpace(
      $pb.ServerContext ctx, $2.StartSpaceRequest request);
  $async.Future<$2.CancelSpaceResponse> cancelSpace(
      $pb.ServerContext ctx, $2.CancelSpaceRequest request);
  $async.Future<$2.EndSpaceResponse> endSpace(
      $pb.ServerContext ctx, $2.EndSpaceRequest request);
  $async.Future<$2.DeleteSpaceResponse> deleteSpace(
      $pb.ServerContext ctx, $2.DeleteSpaceRequest request);
  $async.Future<$2.GetSpaceResponse> getSpace(
      $pb.ServerContext ctx, $2.GetSpaceRequest request);
  $async.Future<$2.JoinSpaceResponse> joinSpace(
      $pb.ServerContext ctx, $2.JoinSpaceRequest request);
  $async.Future<$2.LeaveSpaceResponse> leaveSpace(
      $pb.ServerContext ctx, $2.LeaveSpaceRequest request);
  $async.Future<$2.ListParticipantsResponse> listParticipants(
      $pb.ServerContext ctx, $2.ListParticipantsRequest request);
  $async.Future<$2.SetHandRaisedResponse> setHandRaised(
      $pb.ServerContext ctx, $2.SetHandRaisedRequest request);
  $async.Future<$2.InviteToStageResponse> inviteToStage(
      $pb.ServerContext ctx, $2.InviteToStageRequest request);
  $async.Future<$2.RespondToStageInviteResponse> respondToStageInvite(
      $pb.ServerContext ctx, $2.RespondToStageInviteRequest request);
  $async.Future<$2.MoveToAudienceResponse> moveToAudience(
      $pb.ServerContext ctx, $2.MoveToAudienceRequest request);
  $async.Future<$2.SetCohostResponse> setCohost(
      $pb.ServerContext ctx, $2.SetCohostRequest request);
  $async.Future<$2.TransferHostResponse> transferHost(
      $pb.ServerContext ctx, $2.TransferHostRequest request);
  $async.Future<$2.MuteSpeakerResponse> muteSpeaker(
      $pb.ServerContext ctx, $2.MuteSpeakerRequest request);
  $async.Future<$2.RemoveParticipantResponse> removeParticipant(
      $pb.ServerContext ctx, $2.RemoveParticipantRequest request);
  $async.Future<$2.UnbanUserResponse> unbanUser(
      $pb.ServerContext ctx, $2.UnbanUserRequest request);
  $async.Future<$2.ListBansResponse> listBans(
      $pb.ServerContext ctx, $2.ListBansRequest request);
  $async.Future<$2.SendReactionResponse> sendReaction(
      $pb.ServerContext ctx, $2.SendReactionRequest request);
  $async.Future<$2.SetPinResponse> setPin(
      $pb.ServerContext ctx, $2.SetPinRequest request);
  $async.Future<$2.InviteToSpaceResponse> inviteToSpace(
      $pb.ServerContext ctx, $2.InviteToSpaceRequest request);
  $async.Future<$2.RevokeSpaceInviteResponse> revokeSpaceInvite(
      $pb.ServerContext ctx, $2.RevokeSpaceInviteRequest request);
  $async.Future<$2.ListSpaceInvitesResponse> listSpaceInvites(
      $pb.ServerContext ctx, $2.ListSpaceInvitesRequest request);
  $async.Future<$2.SetReminderResponse> setReminder(
      $pb.ServerContext ctx, $2.SetReminderRequest request);
  $async.Future<$2.ListLiveSpacesResponse> listLiveSpaces(
      $pb.ServerContext ctx, $2.ListLiveSpacesRequest request);
  $async.Future<$2.ListUpcomingSpacesResponse> listUpcomingSpaces(
      $pb.ServerContext ctx, $2.ListUpcomingSpacesRequest request);
  $async.Future<$2.ListMySpacesResponse> listMySpaces(
      $pb.ServerContext ctx, $2.ListMySpacesRequest request);
  $async.Future<$2.ListPopularTagsResponse> listPopularTags(
      $pb.ServerContext ctx, $2.ListPopularTagsRequest request);
  $async.Future<$2.ListFriendsInRoomsResponse> listFriendsInRooms(
      $pb.ServerContext ctx, $2.ListFriendsInRoomsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetSpacesConfig':
        return $2.GetSpacesConfigRequest();
      case 'CreateSpace':
        return $2.CreateSpaceRequest();
      case 'UpdateSpace':
        return $2.UpdateSpaceRequest();
      case 'StartSpace':
        return $2.StartSpaceRequest();
      case 'CancelSpace':
        return $2.CancelSpaceRequest();
      case 'EndSpace':
        return $2.EndSpaceRequest();
      case 'DeleteSpace':
        return $2.DeleteSpaceRequest();
      case 'GetSpace':
        return $2.GetSpaceRequest();
      case 'JoinSpace':
        return $2.JoinSpaceRequest();
      case 'LeaveSpace':
        return $2.LeaveSpaceRequest();
      case 'ListParticipants':
        return $2.ListParticipantsRequest();
      case 'SetHandRaised':
        return $2.SetHandRaisedRequest();
      case 'InviteToStage':
        return $2.InviteToStageRequest();
      case 'RespondToStageInvite':
        return $2.RespondToStageInviteRequest();
      case 'MoveToAudience':
        return $2.MoveToAudienceRequest();
      case 'SetCohost':
        return $2.SetCohostRequest();
      case 'TransferHost':
        return $2.TransferHostRequest();
      case 'MuteSpeaker':
        return $2.MuteSpeakerRequest();
      case 'RemoveParticipant':
        return $2.RemoveParticipantRequest();
      case 'UnbanUser':
        return $2.UnbanUserRequest();
      case 'ListBans':
        return $2.ListBansRequest();
      case 'SendReaction':
        return $2.SendReactionRequest();
      case 'SetPin':
        return $2.SetPinRequest();
      case 'InviteToSpace':
        return $2.InviteToSpaceRequest();
      case 'RevokeSpaceInvite':
        return $2.RevokeSpaceInviteRequest();
      case 'ListSpaceInvites':
        return $2.ListSpaceInvitesRequest();
      case 'SetReminder':
        return $2.SetReminderRequest();
      case 'ListLiveSpaces':
        return $2.ListLiveSpacesRequest();
      case 'ListUpcomingSpaces':
        return $2.ListUpcomingSpacesRequest();
      case 'ListMySpaces':
        return $2.ListMySpacesRequest();
      case 'ListPopularTags':
        return $2.ListPopularTagsRequest();
      case 'ListFriendsInRooms':
        return $2.ListFriendsInRoomsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetSpacesConfig':
        return getSpacesConfig(ctx, request as $2.GetSpacesConfigRequest);
      case 'CreateSpace':
        return createSpace(ctx, request as $2.CreateSpaceRequest);
      case 'UpdateSpace':
        return updateSpace(ctx, request as $2.UpdateSpaceRequest);
      case 'StartSpace':
        return startSpace(ctx, request as $2.StartSpaceRequest);
      case 'CancelSpace':
        return cancelSpace(ctx, request as $2.CancelSpaceRequest);
      case 'EndSpace':
        return endSpace(ctx, request as $2.EndSpaceRequest);
      case 'DeleteSpace':
        return deleteSpace(ctx, request as $2.DeleteSpaceRequest);
      case 'GetSpace':
        return getSpace(ctx, request as $2.GetSpaceRequest);
      case 'JoinSpace':
        return joinSpace(ctx, request as $2.JoinSpaceRequest);
      case 'LeaveSpace':
        return leaveSpace(ctx, request as $2.LeaveSpaceRequest);
      case 'ListParticipants':
        return listParticipants(ctx, request as $2.ListParticipantsRequest);
      case 'SetHandRaised':
        return setHandRaised(ctx, request as $2.SetHandRaisedRequest);
      case 'InviteToStage':
        return inviteToStage(ctx, request as $2.InviteToStageRequest);
      case 'RespondToStageInvite':
        return respondToStageInvite(
            ctx, request as $2.RespondToStageInviteRequest);
      case 'MoveToAudience':
        return moveToAudience(ctx, request as $2.MoveToAudienceRequest);
      case 'SetCohost':
        return setCohost(ctx, request as $2.SetCohostRequest);
      case 'TransferHost':
        return transferHost(ctx, request as $2.TransferHostRequest);
      case 'MuteSpeaker':
        return muteSpeaker(ctx, request as $2.MuteSpeakerRequest);
      case 'RemoveParticipant':
        return removeParticipant(ctx, request as $2.RemoveParticipantRequest);
      case 'UnbanUser':
        return unbanUser(ctx, request as $2.UnbanUserRequest);
      case 'ListBans':
        return listBans(ctx, request as $2.ListBansRequest);
      case 'SendReaction':
        return sendReaction(ctx, request as $2.SendReactionRequest);
      case 'SetPin':
        return setPin(ctx, request as $2.SetPinRequest);
      case 'InviteToSpace':
        return inviteToSpace(ctx, request as $2.InviteToSpaceRequest);
      case 'RevokeSpaceInvite':
        return revokeSpaceInvite(ctx, request as $2.RevokeSpaceInviteRequest);
      case 'ListSpaceInvites':
        return listSpaceInvites(ctx, request as $2.ListSpaceInvitesRequest);
      case 'SetReminder':
        return setReminder(ctx, request as $2.SetReminderRequest);
      case 'ListLiveSpaces':
        return listLiveSpaces(ctx, request as $2.ListLiveSpacesRequest);
      case 'ListUpcomingSpaces':
        return listUpcomingSpaces(ctx, request as $2.ListUpcomingSpacesRequest);
      case 'ListMySpaces':
        return listMySpaces(ctx, request as $2.ListMySpacesRequest);
      case 'ListPopularTags':
        return listPopularTags(ctx, request as $2.ListPopularTagsRequest);
      case 'ListFriendsInRooms':
        return listFriendsInRooms(ctx, request as $2.ListFriendsInRoomsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => SpaceServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SpaceServiceBase$messageJson;
}

abstract class HangoutServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateHangoutResponse> createHangout(
      $pb.ServerContext ctx, $2.CreateHangoutRequest request);
  $async.Future<$2.UpdateHangoutResponse> updateHangout(
      $pb.ServerContext ctx, $2.UpdateHangoutRequest request);
  $async.Future<$2.DeleteHangoutResponse> deleteHangout(
      $pb.ServerContext ctx, $2.DeleteHangoutRequest request);
  $async.Future<$2.GetHangoutResponse> getHangout(
      $pb.ServerContext ctx, $2.GetHangoutRequest request);
  $async.Future<$2.ListHangoutsResponse> listHangouts(
      $pb.ServerContext ctx, $2.ListHangoutsRequest request);
  $async.Future<$2.InviteToHangoutResponse> inviteToHangout(
      $pb.ServerContext ctx, $2.InviteToHangoutRequest request);
  $async.Future<$2.RespondToHangoutInviteResponse> respondToHangoutInvite(
      $pb.ServerContext ctx, $2.RespondToHangoutInviteRequest request);
  $async.Future<$2.RemoveHangoutMemberResponse> removeHangoutMember(
      $pb.ServerContext ctx, $2.RemoveHangoutMemberRequest request);
  $async.Future<$2.QuitHangoutResponse> quitHangout(
      $pb.ServerContext ctx, $2.QuitHangoutRequest request);
  $async.Future<$2.TransferHangoutResponse> transferHangout(
      $pb.ServerContext ctx, $2.TransferHangoutRequest request);
  $async.Future<$2.SetHangoutMutedResponse> setHangoutMuted(
      $pb.ServerContext ctx, $2.SetHangoutMutedRequest request);
  $async.Future<$2.JoinHangoutResponse> joinHangout(
      $pb.ServerContext ctx, $2.JoinHangoutRequest request);
  $async.Future<$2.LeaveHangoutResponse> leaveHangout(
      $pb.ServerContext ctx, $2.LeaveHangoutRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateHangout':
        return $2.CreateHangoutRequest();
      case 'UpdateHangout':
        return $2.UpdateHangoutRequest();
      case 'DeleteHangout':
        return $2.DeleteHangoutRequest();
      case 'GetHangout':
        return $2.GetHangoutRequest();
      case 'ListHangouts':
        return $2.ListHangoutsRequest();
      case 'InviteToHangout':
        return $2.InviteToHangoutRequest();
      case 'RespondToHangoutInvite':
        return $2.RespondToHangoutInviteRequest();
      case 'RemoveHangoutMember':
        return $2.RemoveHangoutMemberRequest();
      case 'QuitHangout':
        return $2.QuitHangoutRequest();
      case 'TransferHangout':
        return $2.TransferHangoutRequest();
      case 'SetHangoutMuted':
        return $2.SetHangoutMutedRequest();
      case 'JoinHangout':
        return $2.JoinHangoutRequest();
      case 'LeaveHangout':
        return $2.LeaveHangoutRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateHangout':
        return createHangout(ctx, request as $2.CreateHangoutRequest);
      case 'UpdateHangout':
        return updateHangout(ctx, request as $2.UpdateHangoutRequest);
      case 'DeleteHangout':
        return deleteHangout(ctx, request as $2.DeleteHangoutRequest);
      case 'GetHangout':
        return getHangout(ctx, request as $2.GetHangoutRequest);
      case 'ListHangouts':
        return listHangouts(ctx, request as $2.ListHangoutsRequest);
      case 'InviteToHangout':
        return inviteToHangout(ctx, request as $2.InviteToHangoutRequest);
      case 'RespondToHangoutInvite':
        return respondToHangoutInvite(
            ctx, request as $2.RespondToHangoutInviteRequest);
      case 'RemoveHangoutMember':
        return removeHangoutMember(
            ctx, request as $2.RemoveHangoutMemberRequest);
      case 'QuitHangout':
        return quitHangout(ctx, request as $2.QuitHangoutRequest);
      case 'TransferHangout':
        return transferHangout(ctx, request as $2.TransferHangoutRequest);
      case 'SetHangoutMuted':
        return setHangoutMuted(ctx, request as $2.SetHangoutMutedRequest);
      case 'JoinHangout':
        return joinHangout(ctx, request as $2.JoinHangoutRequest);
      case 'LeaveHangout':
        return leaveHangout(ctx, request as $2.LeaveHangoutRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => HangoutServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => HangoutServiceBase$messageJson;
}
