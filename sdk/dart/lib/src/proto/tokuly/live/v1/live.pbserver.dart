// This is a generated file - do not edit.
//
// Generated from tokuly/live/v1/live.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'live.pb.dart' as $4;
import 'live.pbjson.dart';

export 'live.pb.dart';

abstract class LiveStreamServiceBase extends $pb.GeneratedService {
  $async.Future<$4.CreateStreamResponse> createStream(
      $pb.ServerContext ctx, $4.CreateStreamRequest request);
  $async.Future<$4.UpdateStreamResponse> updateStream(
      $pb.ServerContext ctx, $4.UpdateStreamRequest request);
  $async.Future<$4.DeleteStreamResponse> deleteStream(
      $pb.ServerContext ctx, $4.DeleteStreamRequest request);
  $async.Future<$4.GetStreamResponse> getStream(
      $pb.ServerContext ctx, $4.GetStreamRequest request);
  $async.Future<$4.ListChannelStreamsResponse> listChannelStreams(
      $pb.ServerContext ctx, $4.ListChannelStreamsRequest request);
  $async.Future<$4.ListLiveStreamsResponse> listLiveStreams(
      $pb.ServerContext ctx, $4.ListLiveStreamsRequest request);
  $async.Future<$4.ListUpcomingStreamsResponse> listUpcomingStreams(
      $pb.ServerContext ctx, $4.ListUpcomingStreamsRequest request);
  $async.Future<$4.ListSubscribedStreamsResponse> listSubscribedStreams(
      $pb.ServerContext ctx, $4.ListSubscribedStreamsRequest request);
  $async.Future<$4.ListFriendStreamsResponse> listFriendStreams(
      $pb.ServerContext ctx, $4.ListFriendStreamsRequest request);
  $async.Future<$4.GetIngestInfoResponse> getIngestInfo(
      $pb.ServerContext ctx, $4.GetIngestInfoRequest request);
  $async.Future<$4.RotateStreamKeyResponse> rotateStreamKey(
      $pb.ServerContext ctx, $4.RotateStreamKeyRequest request);
  $async.Future<$4.StartStreamResponse> startStream(
      $pb.ServerContext ctx, $4.StartStreamRequest request);
  $async.Future<$4.EndStreamResponse> endStream(
      $pb.ServerContext ctx, $4.EndStreamRequest request);
  $async.Future<$4.SetReminderResponse> setReminder(
      $pb.ServerContext ctx, $4.SetReminderRequest request);
  $async.Future<$4.ReportWatchingResponse> reportWatching(
      $pb.ServerContext ctx, $4.ReportWatchingRequest request);
  $async.Future<$4.ListViewersResponse> listViewers(
      $pb.ServerContext ctx, $4.ListViewersRequest request);
  $async.Future<$4.RaidStreamResponse> raidStream(
      $pb.ServerContext ctx, $4.RaidStreamRequest request);
  $async.Future<$4.GetRaidSettingsResponse> getRaidSettings(
      $pb.ServerContext ctx, $4.GetRaidSettingsRequest request);
  $async.Future<$4.SetRaidSettingsResponse> setRaidSettings(
      $pb.ServerContext ctx, $4.SetRaidSettingsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateStream':
        return $4.CreateStreamRequest();
      case 'UpdateStream':
        return $4.UpdateStreamRequest();
      case 'DeleteStream':
        return $4.DeleteStreamRequest();
      case 'GetStream':
        return $4.GetStreamRequest();
      case 'ListChannelStreams':
        return $4.ListChannelStreamsRequest();
      case 'ListLiveStreams':
        return $4.ListLiveStreamsRequest();
      case 'ListUpcomingStreams':
        return $4.ListUpcomingStreamsRequest();
      case 'ListSubscribedStreams':
        return $4.ListSubscribedStreamsRequest();
      case 'ListFriendStreams':
        return $4.ListFriendStreamsRequest();
      case 'GetIngestInfo':
        return $4.GetIngestInfoRequest();
      case 'RotateStreamKey':
        return $4.RotateStreamKeyRequest();
      case 'StartStream':
        return $4.StartStreamRequest();
      case 'EndStream':
        return $4.EndStreamRequest();
      case 'SetReminder':
        return $4.SetReminderRequest();
      case 'ReportWatching':
        return $4.ReportWatchingRequest();
      case 'ListViewers':
        return $4.ListViewersRequest();
      case 'RaidStream':
        return $4.RaidStreamRequest();
      case 'GetRaidSettings':
        return $4.GetRaidSettingsRequest();
      case 'SetRaidSettings':
        return $4.SetRaidSettingsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateStream':
        return createStream(ctx, request as $4.CreateStreamRequest);
      case 'UpdateStream':
        return updateStream(ctx, request as $4.UpdateStreamRequest);
      case 'DeleteStream':
        return deleteStream(ctx, request as $4.DeleteStreamRequest);
      case 'GetStream':
        return getStream(ctx, request as $4.GetStreamRequest);
      case 'ListChannelStreams':
        return listChannelStreams(ctx, request as $4.ListChannelStreamsRequest);
      case 'ListLiveStreams':
        return listLiveStreams(ctx, request as $4.ListLiveStreamsRequest);
      case 'ListUpcomingStreams':
        return listUpcomingStreams(
            ctx, request as $4.ListUpcomingStreamsRequest);
      case 'ListSubscribedStreams':
        return listSubscribedStreams(
            ctx, request as $4.ListSubscribedStreamsRequest);
      case 'ListFriendStreams':
        return listFriendStreams(ctx, request as $4.ListFriendStreamsRequest);
      case 'GetIngestInfo':
        return getIngestInfo(ctx, request as $4.GetIngestInfoRequest);
      case 'RotateStreamKey':
        return rotateStreamKey(ctx, request as $4.RotateStreamKeyRequest);
      case 'StartStream':
        return startStream(ctx, request as $4.StartStreamRequest);
      case 'EndStream':
        return endStream(ctx, request as $4.EndStreamRequest);
      case 'SetReminder':
        return setReminder(ctx, request as $4.SetReminderRequest);
      case 'ReportWatching':
        return reportWatching(ctx, request as $4.ReportWatchingRequest);
      case 'ListViewers':
        return listViewers(ctx, request as $4.ListViewersRequest);
      case 'RaidStream':
        return raidStream(ctx, request as $4.RaidStreamRequest);
      case 'GetRaidSettings':
        return getRaidSettings(ctx, request as $4.GetRaidSettingsRequest);
      case 'SetRaidSettings':
        return setRaidSettings(ctx, request as $4.SetRaidSettingsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      LiveStreamServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LiveStreamServiceBase$messageJson;
}

abstract class LiveChatServiceBase extends $pb.GeneratedService {
  $async.Future<$4.SendChatMessageResponse> sendChatMessage(
      $pb.ServerContext ctx, $4.SendChatMessageRequest request);
  $async.Future<$4.ListChatMessagesResponse> listChatMessages(
      $pb.ServerContext ctx, $4.ListChatMessagesRequest request);
  $async.Future<$4.ListChatReplayResponse> listChatReplay(
      $pb.ServerContext ctx, $4.ListChatReplayRequest request);
  $async.Future<$4.DeleteChatMessageResponse> deleteChatMessage(
      $pb.ServerContext ctx, $4.DeleteChatMessageRequest request);
  $async.Future<$4.PinChatMessageResponse> pinChatMessage(
      $pb.ServerContext ctx, $4.PinChatMessageRequest request);
  $async.Future<$4.UnpinChatMessageResponse> unpinChatMessage(
      $pb.ServerContext ctx, $4.UnpinChatMessageRequest request);
  $async.Future<$4.UpdateChatSettingsResponse> updateChatSettings(
      $pb.ServerContext ctx, $4.UpdateChatSettingsRequest request);
  $async.Future<$4.GetBannedWordsResponse> getBannedWords(
      $pb.ServerContext ctx, $4.GetBannedWordsRequest request);
  $async.Future<$4.SetBannedWordsResponse> setBannedWords(
      $pb.ServerContext ctx, $4.SetBannedWordsRequest request);
  $async.Future<$4.RestrictChatUserResponse> restrictChatUser(
      $pb.ServerContext ctx, $4.RestrictChatUserRequest request);
  $async.Future<$4.UnrestrictChatUserResponse> unrestrictChatUser(
      $pb.ServerContext ctx, $4.UnrestrictChatUserRequest request);
  $async.Future<$4.ListChatRestrictionsResponse> listChatRestrictions(
      $pb.ServerContext ctx, $4.ListChatRestrictionsRequest request);
  $async.Future<$4.AddModeratorResponse> addModerator(
      $pb.ServerContext ctx, $4.AddModeratorRequest request);
  $async.Future<$4.RemoveModeratorResponse> removeModerator(
      $pb.ServerContext ctx, $4.RemoveModeratorRequest request);
  $async.Future<$4.ListModeratorsResponse> listModerators(
      $pb.ServerContext ctx, $4.ListModeratorsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SendChatMessage':
        return $4.SendChatMessageRequest();
      case 'ListChatMessages':
        return $4.ListChatMessagesRequest();
      case 'ListChatReplay':
        return $4.ListChatReplayRequest();
      case 'DeleteChatMessage':
        return $4.DeleteChatMessageRequest();
      case 'PinChatMessage':
        return $4.PinChatMessageRequest();
      case 'UnpinChatMessage':
        return $4.UnpinChatMessageRequest();
      case 'UpdateChatSettings':
        return $4.UpdateChatSettingsRequest();
      case 'GetBannedWords':
        return $4.GetBannedWordsRequest();
      case 'SetBannedWords':
        return $4.SetBannedWordsRequest();
      case 'RestrictChatUser':
        return $4.RestrictChatUserRequest();
      case 'UnrestrictChatUser':
        return $4.UnrestrictChatUserRequest();
      case 'ListChatRestrictions':
        return $4.ListChatRestrictionsRequest();
      case 'AddModerator':
        return $4.AddModeratorRequest();
      case 'RemoveModerator':
        return $4.RemoveModeratorRequest();
      case 'ListModerators':
        return $4.ListModeratorsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SendChatMessage':
        return sendChatMessage(ctx, request as $4.SendChatMessageRequest);
      case 'ListChatMessages':
        return listChatMessages(ctx, request as $4.ListChatMessagesRequest);
      case 'ListChatReplay':
        return listChatReplay(ctx, request as $4.ListChatReplayRequest);
      case 'DeleteChatMessage':
        return deleteChatMessage(ctx, request as $4.DeleteChatMessageRequest);
      case 'PinChatMessage':
        return pinChatMessage(ctx, request as $4.PinChatMessageRequest);
      case 'UnpinChatMessage':
        return unpinChatMessage(ctx, request as $4.UnpinChatMessageRequest);
      case 'UpdateChatSettings':
        return updateChatSettings(ctx, request as $4.UpdateChatSettingsRequest);
      case 'GetBannedWords':
        return getBannedWords(ctx, request as $4.GetBannedWordsRequest);
      case 'SetBannedWords':
        return setBannedWords(ctx, request as $4.SetBannedWordsRequest);
      case 'RestrictChatUser':
        return restrictChatUser(ctx, request as $4.RestrictChatUserRequest);
      case 'UnrestrictChatUser':
        return unrestrictChatUser(ctx, request as $4.UnrestrictChatUserRequest);
      case 'ListChatRestrictions':
        return listChatRestrictions(
            ctx, request as $4.ListChatRestrictionsRequest);
      case 'AddModerator':
        return addModerator(ctx, request as $4.AddModeratorRequest);
      case 'RemoveModerator':
        return removeModerator(ctx, request as $4.RemoveModeratorRequest);
      case 'ListModerators':
        return listModerators(ctx, request as $4.ListModeratorsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => LiveChatServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LiveChatServiceBase$messageJson;
}

abstract class LivePollServiceBase extends $pb.GeneratedService {
  $async.Future<$4.CreatePollResponse> createPoll(
      $pb.ServerContext ctx, $4.CreatePollRequest request);
  $async.Future<$4.VotePollResponse> votePoll(
      $pb.ServerContext ctx, $4.VotePollRequest request);
  $async.Future<$4.EndPollResponse> endPoll(
      $pb.ServerContext ctx, $4.EndPollRequest request);
  $async.Future<$4.ListPollsResponse> listPolls(
      $pb.ServerContext ctx, $4.ListPollsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePoll':
        return $4.CreatePollRequest();
      case 'VotePoll':
        return $4.VotePollRequest();
      case 'EndPoll':
        return $4.EndPollRequest();
      case 'ListPolls':
        return $4.ListPollsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePoll':
        return createPoll(ctx, request as $4.CreatePollRequest);
      case 'VotePoll':
        return votePoll(ctx, request as $4.VotePollRequest);
      case 'EndPoll':
        return endPoll(ctx, request as $4.EndPollRequest);
      case 'ListPolls':
        return listPolls(ctx, request as $4.ListPollsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => LivePollServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LivePollServiceBase$messageJson;
}

abstract class LiveGiftServiceBase extends $pb.GeneratedService {
  $async.Future<$4.GetGiftTiersResponse> getGiftTiers(
      $pb.ServerContext ctx, $4.GetGiftTiersRequest request);
  $async.Future<$4.SendGiftResponse> sendGift(
      $pb.ServerContext ctx, $4.SendGiftRequest request);
  $async.Future<$4.ListSentGiftsResponse> listSentGifts(
      $pb.ServerContext ctx, $4.ListSentGiftsRequest request);
  $async.Future<$4.ListReceivedGiftsResponse> listReceivedGifts(
      $pb.ServerContext ctx, $4.ListReceivedGiftsRequest request);
  $async.Future<$4.ListTopSupportersResponse> listTopSupporters(
      $pb.ServerContext ctx, $4.ListTopSupportersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetGiftTiers':
        return $4.GetGiftTiersRequest();
      case 'SendGift':
        return $4.SendGiftRequest();
      case 'ListSentGifts':
        return $4.ListSentGiftsRequest();
      case 'ListReceivedGifts':
        return $4.ListReceivedGiftsRequest();
      case 'ListTopSupporters':
        return $4.ListTopSupportersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetGiftTiers':
        return getGiftTiers(ctx, request as $4.GetGiftTiersRequest);
      case 'SendGift':
        return sendGift(ctx, request as $4.SendGiftRequest);
      case 'ListSentGifts':
        return listSentGifts(ctx, request as $4.ListSentGiftsRequest);
      case 'ListReceivedGifts':
        return listReceivedGifts(ctx, request as $4.ListReceivedGiftsRequest);
      case 'ListTopSupporters':
        return listTopSupporters(ctx, request as $4.ListTopSupportersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => LiveGiftServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LiveGiftServiceBase$messageJson;
}

abstract class ClipServiceBase extends $pb.GeneratedService {
  $async.Future<$4.CreateClipResponse> createClip(
      $pb.ServerContext ctx, $4.CreateClipRequest request);
  $async.Future<$4.GetClipResponse> getClip(
      $pb.ServerContext ctx, $4.GetClipRequest request);
  $async.Future<$4.UpdateClipResponse> updateClip(
      $pb.ServerContext ctx, $4.UpdateClipRequest request);
  $async.Future<$4.DeleteClipResponse> deleteClip(
      $pb.ServerContext ctx, $4.DeleteClipRequest request);
  $async.Future<$4.ListClipsResponse> listClips(
      $pb.ServerContext ctx, $4.ListClipsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateClip':
        return $4.CreateClipRequest();
      case 'GetClip':
        return $4.GetClipRequest();
      case 'UpdateClip':
        return $4.UpdateClipRequest();
      case 'DeleteClip':
        return $4.DeleteClipRequest();
      case 'ListClips':
        return $4.ListClipsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateClip':
        return createClip(ctx, request as $4.CreateClipRequest);
      case 'GetClip':
        return getClip(ctx, request as $4.GetClipRequest);
      case 'UpdateClip':
        return updateClip(ctx, request as $4.UpdateClipRequest);
      case 'DeleteClip':
        return deleteClip(ctx, request as $4.DeleteClipRequest);
      case 'ListClips':
        return listClips(ctx, request as $4.ListClipsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ClipServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ClipServiceBase$messageJson;
}

abstract class OverlayServiceBase extends $pb.GeneratedService {
  $async.Future<$4.ListOverlayPresetsResponse> listOverlayPresets(
      $pb.ServerContext ctx, $4.ListOverlayPresetsRequest request);
  $async.Future<$4.ListOverlaysResponse> listOverlays(
      $pb.ServerContext ctx, $4.ListOverlaysRequest request);
  $async.Future<$4.CreateOverlayResponse> createOverlay(
      $pb.ServerContext ctx, $4.CreateOverlayRequest request);
  $async.Future<$4.UpdateOverlayResponse> updateOverlay(
      $pb.ServerContext ctx, $4.UpdateOverlayRequest request);
  $async.Future<$4.DeleteOverlayResponse> deleteOverlay(
      $pb.ServerContext ctx, $4.DeleteOverlayRequest request);
  $async.Future<$4.RotateOverlayTokenResponse> rotateOverlayToken(
      $pb.ServerContext ctx, $4.RotateOverlayTokenRequest request);
  $async.Future<$4.GetOverlayResponse> getOverlay(
      $pb.ServerContext ctx, $4.GetOverlayRequest request);
  $async.Future<$4.SendTestAlertResponse> sendTestAlert(
      $pb.ServerContext ctx, $4.SendTestAlertRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListOverlayPresets':
        return $4.ListOverlayPresetsRequest();
      case 'ListOverlays':
        return $4.ListOverlaysRequest();
      case 'CreateOverlay':
        return $4.CreateOverlayRequest();
      case 'UpdateOverlay':
        return $4.UpdateOverlayRequest();
      case 'DeleteOverlay':
        return $4.DeleteOverlayRequest();
      case 'RotateOverlayToken':
        return $4.RotateOverlayTokenRequest();
      case 'GetOverlay':
        return $4.GetOverlayRequest();
      case 'SendTestAlert':
        return $4.SendTestAlertRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListOverlayPresets':
        return listOverlayPresets(ctx, request as $4.ListOverlayPresetsRequest);
      case 'ListOverlays':
        return listOverlays(ctx, request as $4.ListOverlaysRequest);
      case 'CreateOverlay':
        return createOverlay(ctx, request as $4.CreateOverlayRequest);
      case 'UpdateOverlay':
        return updateOverlay(ctx, request as $4.UpdateOverlayRequest);
      case 'DeleteOverlay':
        return deleteOverlay(ctx, request as $4.DeleteOverlayRequest);
      case 'RotateOverlayToken':
        return rotateOverlayToken(ctx, request as $4.RotateOverlayTokenRequest);
      case 'GetOverlay':
        return getOverlay(ctx, request as $4.GetOverlayRequest);
      case 'SendTestAlert':
        return sendTestAlert(ctx, request as $4.SendTestAlertRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => OverlayServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => OverlayServiceBase$messageJson;
}

abstract class LiveAnalyticsServiceBase extends $pb.GeneratedService {
  $async.Future<$4.GetRealtimeStatsResponse> getRealtimeStats(
      $pb.ServerContext ctx, $4.GetRealtimeStatsRequest request);
  $async.Future<$4.GetStreamAnalyticsResponse> getStreamAnalytics(
      $pb.ServerContext ctx, $4.GetStreamAnalyticsRequest request);
  $async.Future<$4.ListStreamReportsResponse> listStreamReports(
      $pb.ServerContext ctx, $4.ListStreamReportsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetRealtimeStats':
        return $4.GetRealtimeStatsRequest();
      case 'GetStreamAnalytics':
        return $4.GetStreamAnalyticsRequest();
      case 'ListStreamReports':
        return $4.ListStreamReportsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetRealtimeStats':
        return getRealtimeStats(ctx, request as $4.GetRealtimeStatsRequest);
      case 'GetStreamAnalytics':
        return getStreamAnalytics(ctx, request as $4.GetStreamAnalyticsRequest);
      case 'ListStreamReports':
        return listStreamReports(ctx, request as $4.ListStreamReportsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      LiveAnalyticsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LiveAnalyticsServiceBase$messageJson;
}
