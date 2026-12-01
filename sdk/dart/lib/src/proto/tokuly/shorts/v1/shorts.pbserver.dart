// This is a generated file - do not edit.
//
// Generated from tokuly/shorts/v1/shorts.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'shorts.pb.dart' as $3;
import 'shorts.pbjson.dart';

export 'shorts.pb.dart';

abstract class ShortServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateShortResponse> createShort(
      $pb.ServerContext ctx, $3.CreateShortRequest request);
  $async.Future<$3.UpdateShortResponse> updateShort(
      $pb.ServerContext ctx, $3.UpdateShortRequest request);
  $async.Future<$3.DeleteShortResponse> deleteShort(
      $pb.ServerContext ctx, $3.DeleteShortRequest request);
  $async.Future<$3.GetShortResponse> getShort(
      $pb.ServerContext ctx, $3.GetShortRequest request);
  $async.Future<$3.BatchGetShortsResponse> batchGetShorts(
      $pb.ServerContext ctx, $3.BatchGetShortsRequest request);
  $async.Future<$3.ListMyShortsResponse> listMyShorts(
      $pb.ServerContext ctx, $3.ListMyShortsRequest request);
  $async.Future<$3.PinShortResponse> pinShort(
      $pb.ServerContext ctx, $3.PinShortRequest request);
  $async.Future<$3.UnpinShortResponse> unpinShort(
      $pb.ServerContext ctx, $3.UnpinShortRequest request);
  $async.Future<$3.SaveShortResponse> saveShort(
      $pb.ServerContext ctx, $3.SaveShortRequest request);
  $async.Future<$3.UnsaveShortResponse> unsaveShort(
      $pb.ServerContext ctx, $3.UnsaveShortRequest request);
  $async.Future<$3.ListSavedShortsResponse> listSavedShorts(
      $pb.ServerContext ctx, $3.ListSavedShortsRequest request);
  $async.Future<$3.ListLikedShortsResponse> listLikedShorts(
      $pb.ServerContext ctx, $3.ListLikedShortsRequest request);
  $async.Future<$3.ShareShortResponse> shareShort(
      $pb.ServerContext ctx, $3.ShareShortRequest request);
  $async.Future<$3.ListRemixesResponse> listRemixes(
      $pb.ServerContext ctx, $3.ListRemixesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateShort':
        return $3.CreateShortRequest();
      case 'UpdateShort':
        return $3.UpdateShortRequest();
      case 'DeleteShort':
        return $3.DeleteShortRequest();
      case 'GetShort':
        return $3.GetShortRequest();
      case 'BatchGetShorts':
        return $3.BatchGetShortsRequest();
      case 'ListMyShorts':
        return $3.ListMyShortsRequest();
      case 'PinShort':
        return $3.PinShortRequest();
      case 'UnpinShort':
        return $3.UnpinShortRequest();
      case 'SaveShort':
        return $3.SaveShortRequest();
      case 'UnsaveShort':
        return $3.UnsaveShortRequest();
      case 'ListSavedShorts':
        return $3.ListSavedShortsRequest();
      case 'ListLikedShorts':
        return $3.ListLikedShortsRequest();
      case 'ShareShort':
        return $3.ShareShortRequest();
      case 'ListRemixes':
        return $3.ListRemixesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateShort':
        return createShort(ctx, request as $3.CreateShortRequest);
      case 'UpdateShort':
        return updateShort(ctx, request as $3.UpdateShortRequest);
      case 'DeleteShort':
        return deleteShort(ctx, request as $3.DeleteShortRequest);
      case 'GetShort':
        return getShort(ctx, request as $3.GetShortRequest);
      case 'BatchGetShorts':
        return batchGetShorts(ctx, request as $3.BatchGetShortsRequest);
      case 'ListMyShorts':
        return listMyShorts(ctx, request as $3.ListMyShortsRequest);
      case 'PinShort':
        return pinShort(ctx, request as $3.PinShortRequest);
      case 'UnpinShort':
        return unpinShort(ctx, request as $3.UnpinShortRequest);
      case 'SaveShort':
        return saveShort(ctx, request as $3.SaveShortRequest);
      case 'UnsaveShort':
        return unsaveShort(ctx, request as $3.UnsaveShortRequest);
      case 'ListSavedShorts':
        return listSavedShorts(ctx, request as $3.ListSavedShortsRequest);
      case 'ListLikedShorts':
        return listLikedShorts(ctx, request as $3.ListLikedShortsRequest);
      case 'ShareShort':
        return shareShort(ctx, request as $3.ShareShortRequest);
      case 'ListRemixes':
        return listRemixes(ctx, request as $3.ListRemixesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ShortServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ShortServiceBase$messageJson;
}

abstract class ShortFeedServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetForYouFeedResponse> getForYouFeed(
      $pb.ServerContext ctx, $3.GetForYouFeedRequest request);
  $async.Future<$3.GetFollowingFeedResponse> getFollowingFeed(
      $pb.ServerContext ctx, $3.GetFollowingFeedRequest request);
  $async.Future<$3.GetFriendsFeedResponse> getFriendsFeed(
      $pb.ServerContext ctx, $3.GetFriendsFeedRequest request);
  $async.Future<$3.ReportPlaybackResponse> reportPlayback(
      $pb.ServerContext ctx, $3.ReportPlaybackRequest request);
  $async.Future<$3.MarkNotInterestedResponse> markNotInterested(
      $pb.ServerContext ctx, $3.MarkNotInterestedRequest request);
  $async.Future<$3.UndoNotInterestedResponse> undoNotInterested(
      $pb.ServerContext ctx, $3.UndoNotInterestedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetForYouFeed':
        return $3.GetForYouFeedRequest();
      case 'GetFollowingFeed':
        return $3.GetFollowingFeedRequest();
      case 'GetFriendsFeed':
        return $3.GetFriendsFeedRequest();
      case 'ReportPlayback':
        return $3.ReportPlaybackRequest();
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
      case 'GetForYouFeed':
        return getForYouFeed(ctx, request as $3.GetForYouFeedRequest);
      case 'GetFollowingFeed':
        return getFollowingFeed(ctx, request as $3.GetFollowingFeedRequest);
      case 'GetFriendsFeed':
        return getFriendsFeed(ctx, request as $3.GetFriendsFeedRequest);
      case 'ReportPlayback':
        return reportPlayback(ctx, request as $3.ReportPlaybackRequest);
      case 'MarkNotInterested':
        return markNotInterested(ctx, request as $3.MarkNotInterestedRequest);
      case 'UndoNotInterested':
        return undoNotInterested(ctx, request as $3.UndoNotInterestedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ShortFeedServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ShortFeedServiceBase$messageJson;
}

abstract class ShortDiscoveryServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListChannelShortsResponse> listChannelShorts(
      $pb.ServerContext ctx, $3.ListChannelShortsRequest request);
  $async.Future<$3.ListUserShortsResponse> listUserShorts(
      $pb.ServerContext ctx, $3.ListUserShortsRequest request);
  $async.Future<$3.GetHashtagResponse> getHashtag(
      $pb.ServerContext ctx, $3.GetHashtagRequest request);
  $async.Future<$3.ListHashtagShortsResponse> listHashtagShorts(
      $pb.ServerContext ctx, $3.ListHashtagShortsRequest request);
  $async.Future<$3.ListTrendingHashtagsResponse> listTrendingHashtags(
      $pb.ServerContext ctx, $3.ListTrendingHashtagsRequest request);
  $async.Future<$3.SuggestHashtagsResponse> suggestHashtags(
      $pb.ServerContext ctx, $3.SuggestHashtagsRequest request);
  $async.Future<$3.GetSoundResponse> getSound(
      $pb.ServerContext ctx, $3.GetSoundRequest request);
  $async.Future<$3.ListSoundShortsResponse> listSoundShorts(
      $pb.ServerContext ctx, $3.ListSoundShortsRequest request);
  $async.Future<$3.SuggestSoundsResponse> suggestSounds(
      $pb.ServerContext ctx, $3.SuggestSoundsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListChannelShorts':
        return $3.ListChannelShortsRequest();
      case 'ListUserShorts':
        return $3.ListUserShortsRequest();
      case 'GetHashtag':
        return $3.GetHashtagRequest();
      case 'ListHashtagShorts':
        return $3.ListHashtagShortsRequest();
      case 'ListTrendingHashtags':
        return $3.ListTrendingHashtagsRequest();
      case 'SuggestHashtags':
        return $3.SuggestHashtagsRequest();
      case 'GetSound':
        return $3.GetSoundRequest();
      case 'ListSoundShorts':
        return $3.ListSoundShortsRequest();
      case 'SuggestSounds':
        return $3.SuggestSoundsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListChannelShorts':
        return listChannelShorts(ctx, request as $3.ListChannelShortsRequest);
      case 'ListUserShorts':
        return listUserShorts(ctx, request as $3.ListUserShortsRequest);
      case 'GetHashtag':
        return getHashtag(ctx, request as $3.GetHashtagRequest);
      case 'ListHashtagShorts':
        return listHashtagShorts(ctx, request as $3.ListHashtagShortsRequest);
      case 'ListTrendingHashtags':
        return listTrendingHashtags(
            ctx, request as $3.ListTrendingHashtagsRequest);
      case 'SuggestHashtags':
        return suggestHashtags(ctx, request as $3.SuggestHashtagsRequest);
      case 'GetSound':
        return getSound(ctx, request as $3.GetSoundRequest);
      case 'ListSoundShorts':
        return listSoundShorts(ctx, request as $3.ListSoundShortsRequest);
      case 'SuggestSounds':
        return suggestSounds(ctx, request as $3.SuggestSoundsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ShortDiscoveryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ShortDiscoveryServiceBase$messageJson;
}

abstract class ShortAnalyticsServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetShortAnalyticsResponse> getShortAnalytics(
      $pb.ServerContext ctx, $3.GetShortAnalyticsRequest request);
  $async.Future<$3.GetChannelShortsAnalyticsResponse> getChannelShortsAnalytics(
      $pb.ServerContext ctx, $3.GetChannelShortsAnalyticsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetShortAnalytics':
        return $3.GetShortAnalyticsRequest();
      case 'GetChannelShortsAnalytics':
        return $3.GetChannelShortsAnalyticsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetShortAnalytics':
        return getShortAnalytics(ctx, request as $3.GetShortAnalyticsRequest);
      case 'GetChannelShortsAnalytics':
        return getChannelShortsAnalytics(
            ctx, request as $3.GetChannelShortsAnalyticsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ShortAnalyticsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ShortAnalyticsServiceBase$messageJson;
}
