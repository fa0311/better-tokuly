// This is a generated file - do not edit.
//
// Generated from tokuly/video/v1/video.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'video.pb.dart' as $3;
import 'video.pbjson.dart';

export 'video.pb.dart';

abstract class ChannelServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateChannelResponse> createChannel(
      $pb.ServerContext ctx, $3.CreateChannelRequest request);
  $async.Future<$3.UpdateChannelResponse> updateChannel(
      $pb.ServerContext ctx, $3.UpdateChannelRequest request);
  $async.Future<$3.DeleteChannelResponse> deleteChannel(
      $pb.ServerContext ctx, $3.DeleteChannelRequest request);
  $async.Future<$3.ListMyChannelsResponse> listMyChannels(
      $pb.ServerContext ctx, $3.ListMyChannelsRequest request);
  $async.Future<$3.SetDefaultChannelResponse> setDefaultChannel(
      $pb.ServerContext ctx, $3.SetDefaultChannelRequest request);
  $async.Future<$3.CheckChannelHandleResponse> checkChannelHandle(
      $pb.ServerContext ctx, $3.CheckChannelHandleRequest request);
  $async.Future<$3.GetChannelResponse> getChannel(
      $pb.ServerContext ctx, $3.GetChannelRequest request);
  $async.Future<$3.GetChannelPageResponse> getChannelPage(
      $pb.ServerContext ctx, $3.GetChannelPageRequest request);
  $async.Future<$3.ListChannelVideosResponse> listChannelVideos(
      $pb.ServerContext ctx, $3.ListChannelVideosRequest request);
  $async.Future<$3.SubscribeResponse> subscribe(
      $pb.ServerContext ctx, $3.SubscribeRequest request);
  $async.Future<$3.UnsubscribeResponse> unsubscribe(
      $pb.ServerContext ctx, $3.UnsubscribeRequest request);
  $async.Future<$3.ListSubscriptionsResponse> listSubscriptions(
      $pb.ServerContext ctx, $3.ListSubscriptionsRequest request);
  $async.Future<$3.ListSubscribersResponse> listSubscribers(
      $pb.ServerContext ctx, $3.ListSubscribersRequest request);
  $async.Future<$3.ListRecommendedChannelsResponse> listRecommendedChannels(
      $pb.ServerContext ctx, $3.ListRecommendedChannelsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateChannel':
        return $3.CreateChannelRequest();
      case 'UpdateChannel':
        return $3.UpdateChannelRequest();
      case 'DeleteChannel':
        return $3.DeleteChannelRequest();
      case 'ListMyChannels':
        return $3.ListMyChannelsRequest();
      case 'SetDefaultChannel':
        return $3.SetDefaultChannelRequest();
      case 'CheckChannelHandle':
        return $3.CheckChannelHandleRequest();
      case 'GetChannel':
        return $3.GetChannelRequest();
      case 'GetChannelPage':
        return $3.GetChannelPageRequest();
      case 'ListChannelVideos':
        return $3.ListChannelVideosRequest();
      case 'Subscribe':
        return $3.SubscribeRequest();
      case 'Unsubscribe':
        return $3.UnsubscribeRequest();
      case 'ListSubscriptions':
        return $3.ListSubscriptionsRequest();
      case 'ListSubscribers':
        return $3.ListSubscribersRequest();
      case 'ListRecommendedChannels':
        return $3.ListRecommendedChannelsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateChannel':
        return createChannel(ctx, request as $3.CreateChannelRequest);
      case 'UpdateChannel':
        return updateChannel(ctx, request as $3.UpdateChannelRequest);
      case 'DeleteChannel':
        return deleteChannel(ctx, request as $3.DeleteChannelRequest);
      case 'ListMyChannels':
        return listMyChannels(ctx, request as $3.ListMyChannelsRequest);
      case 'SetDefaultChannel':
        return setDefaultChannel(ctx, request as $3.SetDefaultChannelRequest);
      case 'CheckChannelHandle':
        return checkChannelHandle(ctx, request as $3.CheckChannelHandleRequest);
      case 'GetChannel':
        return getChannel(ctx, request as $3.GetChannelRequest);
      case 'GetChannelPage':
        return getChannelPage(ctx, request as $3.GetChannelPageRequest);
      case 'ListChannelVideos':
        return listChannelVideos(ctx, request as $3.ListChannelVideosRequest);
      case 'Subscribe':
        return subscribe(ctx, request as $3.SubscribeRequest);
      case 'Unsubscribe':
        return unsubscribe(ctx, request as $3.UnsubscribeRequest);
      case 'ListSubscriptions':
        return listSubscriptions(ctx, request as $3.ListSubscriptionsRequest);
      case 'ListSubscribers':
        return listSubscribers(ctx, request as $3.ListSubscribersRequest);
      case 'ListRecommendedChannels':
        return listRecommendedChannels(
            ctx, request as $3.ListRecommendedChannelsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ChannelServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ChannelServiceBase$messageJson;
}

abstract class VideoServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateVideoResponse> createVideo(
      $pb.ServerContext ctx, $3.CreateVideoRequest request);
  $async.Future<$3.UpdateVideoResponse> updateVideo(
      $pb.ServerContext ctx, $3.UpdateVideoRequest request);
  $async.Future<$3.PublishVideoResponse> publishVideo(
      $pb.ServerContext ctx, $3.PublishVideoRequest request);
  $async.Future<$3.UnpublishVideoResponse> unpublishVideo(
      $pb.ServerContext ctx, $3.UnpublishVideoRequest request);
  $async.Future<$3.DeleteVideoResponse> deleteVideo(
      $pb.ServerContext ctx, $3.DeleteVideoRequest request);
  $async.Future<$3.GetVideoResponse> getVideo(
      $pb.ServerContext ctx, $3.GetVideoRequest request);
  $async.Future<$3.BatchGetVideosResponse> batchGetVideos(
      $pb.ServerContext ctx, $3.BatchGetVideosRequest request);
  $async.Future<$3.ListStudioVideosResponse> listStudioVideos(
      $pb.ServerContext ctx, $3.ListStudioVideosRequest request);
  $async.Future<$3.RateVideoResponse> rateVideo(
      $pb.ServerContext ctx, $3.RateVideoRequest request);
  $async.Future<$3.SuggestGamesResponse> suggestGames(
      $pb.ServerContext ctx, $3.SuggestGamesRequest request);
  $async.Future<$3.AddSubtitleResponse> addSubtitle(
      $pb.ServerContext ctx, $3.AddSubtitleRequest request);
  $async.Future<$3.UpdateSubtitleResponse> updateSubtitle(
      $pb.ServerContext ctx, $3.UpdateSubtitleRequest request);
  $async.Future<$3.DeleteSubtitleResponse> deleteSubtitle(
      $pb.ServerContext ctx, $3.DeleteSubtitleRequest request);
  $async.Future<$3.ListSubtitlesResponse> listSubtitles(
      $pb.ServerContext ctx, $3.ListSubtitlesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateVideo':
        return $3.CreateVideoRequest();
      case 'UpdateVideo':
        return $3.UpdateVideoRequest();
      case 'PublishVideo':
        return $3.PublishVideoRequest();
      case 'UnpublishVideo':
        return $3.UnpublishVideoRequest();
      case 'DeleteVideo':
        return $3.DeleteVideoRequest();
      case 'GetVideo':
        return $3.GetVideoRequest();
      case 'BatchGetVideos':
        return $3.BatchGetVideosRequest();
      case 'ListStudioVideos':
        return $3.ListStudioVideosRequest();
      case 'RateVideo':
        return $3.RateVideoRequest();
      case 'SuggestGames':
        return $3.SuggestGamesRequest();
      case 'AddSubtitle':
        return $3.AddSubtitleRequest();
      case 'UpdateSubtitle':
        return $3.UpdateSubtitleRequest();
      case 'DeleteSubtitle':
        return $3.DeleteSubtitleRequest();
      case 'ListSubtitles':
        return $3.ListSubtitlesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateVideo':
        return createVideo(ctx, request as $3.CreateVideoRequest);
      case 'UpdateVideo':
        return updateVideo(ctx, request as $3.UpdateVideoRequest);
      case 'PublishVideo':
        return publishVideo(ctx, request as $3.PublishVideoRequest);
      case 'UnpublishVideo':
        return unpublishVideo(ctx, request as $3.UnpublishVideoRequest);
      case 'DeleteVideo':
        return deleteVideo(ctx, request as $3.DeleteVideoRequest);
      case 'GetVideo':
        return getVideo(ctx, request as $3.GetVideoRequest);
      case 'BatchGetVideos':
        return batchGetVideos(ctx, request as $3.BatchGetVideosRequest);
      case 'ListStudioVideos':
        return listStudioVideos(ctx, request as $3.ListStudioVideosRequest);
      case 'RateVideo':
        return rateVideo(ctx, request as $3.RateVideoRequest);
      case 'SuggestGames':
        return suggestGames(ctx, request as $3.SuggestGamesRequest);
      case 'AddSubtitle':
        return addSubtitle(ctx, request as $3.AddSubtitleRequest);
      case 'UpdateSubtitle':
        return updateSubtitle(ctx, request as $3.UpdateSubtitleRequest);
      case 'DeleteSubtitle':
        return deleteSubtitle(ctx, request as $3.DeleteSubtitleRequest);
      case 'ListSubtitles':
        return listSubtitles(ctx, request as $3.ListSubtitlesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => VideoServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => VideoServiceBase$messageJson;
}

abstract class PlaybackServiceBase extends $pb.GeneratedService {
  $async.Future<$3.StartPlaybackResponse> startPlayback(
      $pb.ServerContext ctx, $3.StartPlaybackRequest request);
  $async.Future<$3.ReportPlaybackResponse> reportPlayback(
      $pb.ServerContext ctx, $3.ReportPlaybackRequest request);
  $async.Future<$3.ListWatchHistoryResponse> listWatchHistory(
      $pb.ServerContext ctx, $3.ListWatchHistoryRequest request);
  $async.Future<$3.RemoveWatchHistoryItemResponse> removeWatchHistoryItem(
      $pb.ServerContext ctx, $3.RemoveWatchHistoryItemRequest request);
  $async.Future<$3.ClearWatchHistoryResponse> clearWatchHistory(
      $pb.ServerContext ctx, $3.ClearWatchHistoryRequest request);
  $async.Future<$3.GetWatchHistorySettingsResponse> getWatchHistorySettings(
      $pb.ServerContext ctx, $3.GetWatchHistorySettingsRequest request);
  $async.Future<$3.SetWatchHistoryPausedResponse> setWatchHistoryPaused(
      $pb.ServerContext ctx, $3.SetWatchHistoryPausedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'StartPlayback':
        return $3.StartPlaybackRequest();
      case 'ReportPlayback':
        return $3.ReportPlaybackRequest();
      case 'ListWatchHistory':
        return $3.ListWatchHistoryRequest();
      case 'RemoveWatchHistoryItem':
        return $3.RemoveWatchHistoryItemRequest();
      case 'ClearWatchHistory':
        return $3.ClearWatchHistoryRequest();
      case 'GetWatchHistorySettings':
        return $3.GetWatchHistorySettingsRequest();
      case 'SetWatchHistoryPaused':
        return $3.SetWatchHistoryPausedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'StartPlayback':
        return startPlayback(ctx, request as $3.StartPlaybackRequest);
      case 'ReportPlayback':
        return reportPlayback(ctx, request as $3.ReportPlaybackRequest);
      case 'ListWatchHistory':
        return listWatchHistory(ctx, request as $3.ListWatchHistoryRequest);
      case 'RemoveWatchHistoryItem':
        return removeWatchHistoryItem(
            ctx, request as $3.RemoveWatchHistoryItemRequest);
      case 'ClearWatchHistory':
        return clearWatchHistory(ctx, request as $3.ClearWatchHistoryRequest);
      case 'GetWatchHistorySettings':
        return getWatchHistorySettings(
            ctx, request as $3.GetWatchHistorySettingsRequest);
      case 'SetWatchHistoryPaused':
        return setWatchHistoryPaused(
            ctx, request as $3.SetWatchHistoryPausedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PlaybackServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PlaybackServiceBase$messageJson;
}

abstract class PlaylistServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreatePlaylistResponse> createPlaylist(
      $pb.ServerContext ctx, $3.CreatePlaylistRequest request);
  $async.Future<$3.UpdatePlaylistResponse> updatePlaylist(
      $pb.ServerContext ctx, $3.UpdatePlaylistRequest request);
  $async.Future<$3.DeletePlaylistResponse> deletePlaylist(
      $pb.ServerContext ctx, $3.DeletePlaylistRequest request);
  $async.Future<$3.GetPlaylistResponse> getPlaylist(
      $pb.ServerContext ctx, $3.GetPlaylistRequest request);
  $async.Future<$3.ListMyPlaylistsResponse> listMyPlaylists(
      $pb.ServerContext ctx, $3.ListMyPlaylistsRequest request);
  $async.Future<$3.ListChannelPlaylistsResponse> listChannelPlaylists(
      $pb.ServerContext ctx, $3.ListChannelPlaylistsRequest request);
  $async.Future<$3.ListPlaylistItemsResponse> listPlaylistItems(
      $pb.ServerContext ctx, $3.ListPlaylistItemsRequest request);
  $async.Future<$3.AddPlaylistItemResponse> addPlaylistItem(
      $pb.ServerContext ctx, $3.AddPlaylistItemRequest request);
  $async.Future<$3.RemovePlaylistItemResponse> removePlaylistItem(
      $pb.ServerContext ctx, $3.RemovePlaylistItemRequest request);
  $async.Future<$3.MovePlaylistItemResponse> movePlaylistItem(
      $pb.ServerContext ctx, $3.MovePlaylistItemRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePlaylist':
        return $3.CreatePlaylistRequest();
      case 'UpdatePlaylist':
        return $3.UpdatePlaylistRequest();
      case 'DeletePlaylist':
        return $3.DeletePlaylistRequest();
      case 'GetPlaylist':
        return $3.GetPlaylistRequest();
      case 'ListMyPlaylists':
        return $3.ListMyPlaylistsRequest();
      case 'ListChannelPlaylists':
        return $3.ListChannelPlaylistsRequest();
      case 'ListPlaylistItems':
        return $3.ListPlaylistItemsRequest();
      case 'AddPlaylistItem':
        return $3.AddPlaylistItemRequest();
      case 'RemovePlaylistItem':
        return $3.RemovePlaylistItemRequest();
      case 'MovePlaylistItem':
        return $3.MovePlaylistItemRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePlaylist':
        return createPlaylist(ctx, request as $3.CreatePlaylistRequest);
      case 'UpdatePlaylist':
        return updatePlaylist(ctx, request as $3.UpdatePlaylistRequest);
      case 'DeletePlaylist':
        return deletePlaylist(ctx, request as $3.DeletePlaylistRequest);
      case 'GetPlaylist':
        return getPlaylist(ctx, request as $3.GetPlaylistRequest);
      case 'ListMyPlaylists':
        return listMyPlaylists(ctx, request as $3.ListMyPlaylistsRequest);
      case 'ListChannelPlaylists':
        return listChannelPlaylists(
            ctx, request as $3.ListChannelPlaylistsRequest);
      case 'ListPlaylistItems':
        return listPlaylistItems(ctx, request as $3.ListPlaylistItemsRequest);
      case 'AddPlaylistItem':
        return addPlaylistItem(ctx, request as $3.AddPlaylistItemRequest);
      case 'RemovePlaylistItem':
        return removePlaylistItem(ctx, request as $3.RemovePlaylistItemRequest);
      case 'MovePlaylistItem':
        return movePlaylistItem(ctx, request as $3.MovePlaylistItemRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PlaylistServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PlaylistServiceBase$messageJson;
}

abstract class VideoFeedServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetHomeFeedResponse> getHomeFeed(
      $pb.ServerContext ctx, $3.GetHomeFeedRequest request);
  $async.Future<$3.GetSubscriptionsFeedResponse> getSubscriptionsFeed(
      $pb.ServerContext ctx, $3.GetSubscriptionsFeedRequest request);
  $async.Future<$3.ListTrendingResponse> listTrending(
      $pb.ServerContext ctx, $3.ListTrendingRequest request);
  $async.Future<$3.ListRelatedVideosResponse> listRelatedVideos(
      $pb.ServerContext ctx, $3.ListRelatedVideosRequest request);
  $async.Future<$3.MarkNotInterestedResponse> markNotInterested(
      $pb.ServerContext ctx, $3.MarkNotInterestedRequest request);
  $async.Future<$3.UndoNotInterestedResponse> undoNotInterested(
      $pb.ServerContext ctx, $3.UndoNotInterestedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetHomeFeed':
        return $3.GetHomeFeedRequest();
      case 'GetSubscriptionsFeed':
        return $3.GetSubscriptionsFeedRequest();
      case 'ListTrending':
        return $3.ListTrendingRequest();
      case 'ListRelatedVideos':
        return $3.ListRelatedVideosRequest();
      case 'MarkNotInterested':
        return $3.MarkNotInterestedRequest();
      case 'UndoNotInterested':
        return $3.UndoNotInterestedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetHomeFeed':
        return getHomeFeed(ctx, request as $3.GetHomeFeedRequest);
      case 'GetSubscriptionsFeed':
        return getSubscriptionsFeed(
            ctx, request as $3.GetSubscriptionsFeedRequest);
      case 'ListTrending':
        return listTrending(ctx, request as $3.ListTrendingRequest);
      case 'ListRelatedVideos':
        return listRelatedVideos(ctx, request as $3.ListRelatedVideosRequest);
      case 'MarkNotInterested':
        return markNotInterested(ctx, request as $3.MarkNotInterestedRequest);
      case 'UndoNotInterested':
        return undoNotInterested(ctx, request as $3.UndoNotInterestedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => VideoFeedServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => VideoFeedServiceBase$messageJson;
}

abstract class WatchPartyServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreatePartyResponse> createParty(
      $pb.ServerContext ctx, $3.CreatePartyRequest request);
  $async.Future<$3.PreviewPartyResponse> previewParty(
      $pb.ServerContext ctx, $3.PreviewPartyRequest request);
  $async.Future<$3.JoinPartyResponse> joinParty(
      $pb.ServerContext ctx, $3.JoinPartyRequest request);
  $async.Future<$3.GetPartyResponse> getParty(
      $pb.ServerContext ctx, $3.GetPartyRequest request);
  $async.Future<$3.HeartbeatPartyResponse> heartbeatParty(
      $pb.ServerContext ctx, $3.HeartbeatPartyRequest request);
  $async.Future<$3.LeavePartyResponse> leaveParty(
      $pb.ServerContext ctx, $3.LeavePartyRequest request);
  $async.Future<$3.SetPartyPlaybackResponse> setPartyPlayback(
      $pb.ServerContext ctx, $3.SetPartyPlaybackRequest request);
  $async.Future<$3.SetPartyVideoResponse> setPartyVideo(
      $pb.ServerContext ctx, $3.SetPartyVideoRequest request);
  $async.Future<$3.SetPartyMemberRoleResponse> setPartyMemberRole(
      $pb.ServerContext ctx, $3.SetPartyMemberRoleRequest request);
  $async.Future<$3.RemovePartyMemberResponse> removePartyMember(
      $pb.ServerContext ctx, $3.RemovePartyMemberRequest request);
  $async.Future<$3.UpdatePartyResponse> updateParty(
      $pb.ServerContext ctx, $3.UpdatePartyRequest request);
  $async.Future<$3.SendPartyMessageResponse> sendPartyMessage(
      $pb.ServerContext ctx, $3.SendPartyMessageRequest request);
  $async.Future<$3.InviteToPartyResponse> inviteToParty(
      $pb.ServerContext ctx, $3.InviteToPartyRequest request);
  $async.Future<$3.EndPartyResponse> endParty(
      $pb.ServerContext ctx, $3.EndPartyRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateParty':
        return $3.CreatePartyRequest();
      case 'PreviewParty':
        return $3.PreviewPartyRequest();
      case 'JoinParty':
        return $3.JoinPartyRequest();
      case 'GetParty':
        return $3.GetPartyRequest();
      case 'HeartbeatParty':
        return $3.HeartbeatPartyRequest();
      case 'LeaveParty':
        return $3.LeavePartyRequest();
      case 'SetPartyPlayback':
        return $3.SetPartyPlaybackRequest();
      case 'SetPartyVideo':
        return $3.SetPartyVideoRequest();
      case 'SetPartyMemberRole':
        return $3.SetPartyMemberRoleRequest();
      case 'RemovePartyMember':
        return $3.RemovePartyMemberRequest();
      case 'UpdateParty':
        return $3.UpdatePartyRequest();
      case 'SendPartyMessage':
        return $3.SendPartyMessageRequest();
      case 'InviteToParty':
        return $3.InviteToPartyRequest();
      case 'EndParty':
        return $3.EndPartyRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateParty':
        return createParty(ctx, request as $3.CreatePartyRequest);
      case 'PreviewParty':
        return previewParty(ctx, request as $3.PreviewPartyRequest);
      case 'JoinParty':
        return joinParty(ctx, request as $3.JoinPartyRequest);
      case 'GetParty':
        return getParty(ctx, request as $3.GetPartyRequest);
      case 'HeartbeatParty':
        return heartbeatParty(ctx, request as $3.HeartbeatPartyRequest);
      case 'LeaveParty':
        return leaveParty(ctx, request as $3.LeavePartyRequest);
      case 'SetPartyPlayback':
        return setPartyPlayback(ctx, request as $3.SetPartyPlaybackRequest);
      case 'SetPartyVideo':
        return setPartyVideo(ctx, request as $3.SetPartyVideoRequest);
      case 'SetPartyMemberRole':
        return setPartyMemberRole(ctx, request as $3.SetPartyMemberRoleRequest);
      case 'RemovePartyMember':
        return removePartyMember(ctx, request as $3.RemovePartyMemberRequest);
      case 'UpdateParty':
        return updateParty(ctx, request as $3.UpdatePartyRequest);
      case 'SendPartyMessage':
        return sendPartyMessage(ctx, request as $3.SendPartyMessageRequest);
      case 'InviteToParty':
        return inviteToParty(ctx, request as $3.InviteToPartyRequest);
      case 'EndParty':
        return endParty(ctx, request as $3.EndPartyRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      WatchPartyServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => WatchPartyServiceBase$messageJson;
}

abstract class StudioAnalyticsServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetChannelAnalyticsResponse> getChannelAnalytics(
      $pb.ServerContext ctx, $3.GetChannelAnalyticsRequest request);
  $async.Future<$3.GetVideoAnalyticsResponse> getVideoAnalytics(
      $pb.ServerContext ctx, $3.GetVideoAnalyticsRequest request);
  $async.Future<$3.GetRealtimeAnalyticsResponse> getRealtimeAnalytics(
      $pb.ServerContext ctx, $3.GetRealtimeAnalyticsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetChannelAnalytics':
        return $3.GetChannelAnalyticsRequest();
      case 'GetVideoAnalytics':
        return $3.GetVideoAnalyticsRequest();
      case 'GetRealtimeAnalytics':
        return $3.GetRealtimeAnalyticsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetChannelAnalytics':
        return getChannelAnalytics(
            ctx, request as $3.GetChannelAnalyticsRequest);
      case 'GetVideoAnalytics':
        return getVideoAnalytics(ctx, request as $3.GetVideoAnalyticsRequest);
      case 'GetRealtimeAnalytics':
        return getRealtimeAnalytics(
            ctx, request as $3.GetRealtimeAnalyticsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      StudioAnalyticsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StudioAnalyticsServiceBase$messageJson;
}
