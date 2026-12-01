// This is a generated file - do not edit.
//
// Generated from tokuly/feed/v1/feed.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'feed.pb.dart' as $2;
import 'feed.pbjson.dart';

export 'feed.pb.dart';

abstract class ActivityServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListMyActivityResponse> listMyActivity(
      $pb.ServerContext ctx, $2.ListMyActivityRequest request);
  $async.Future<$2.DeleteActivityResponse> deleteActivity(
      $pb.ServerContext ctx, $2.DeleteActivityRequest request);
  $async.Future<$2.ClearActivityResponse> clearActivity(
      $pb.ServerContext ctx, $2.ClearActivityRequest request);
  $async.Future<$2.ListUserActivityResponse> listUserActivity(
      $pb.ServerContext ctx, $2.ListUserActivityRequest request);
  $async.Future<$2.ListFriendsActivityResponse> listFriendsActivity(
      $pb.ServerContext ctx, $2.ListFriendsActivityRequest request);
  $async.Future<$2.GetActivityPreferencesResponse> getActivityPreferences(
      $pb.ServerContext ctx, $2.GetActivityPreferencesRequest request);
  $async.Future<$2.SetActivityKindVisibilityResponse> setActivityKindVisibility(
      $pb.ServerContext ctx, $2.SetActivityKindVisibilityRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMyActivity':
        return $2.ListMyActivityRequest();
      case 'DeleteActivity':
        return $2.DeleteActivityRequest();
      case 'ClearActivity':
        return $2.ClearActivityRequest();
      case 'ListUserActivity':
        return $2.ListUserActivityRequest();
      case 'ListFriendsActivity':
        return $2.ListFriendsActivityRequest();
      case 'GetActivityPreferences':
        return $2.GetActivityPreferencesRequest();
      case 'SetActivityKindVisibility':
        return $2.SetActivityKindVisibilityRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMyActivity':
        return listMyActivity(ctx, request as $2.ListMyActivityRequest);
      case 'DeleteActivity':
        return deleteActivity(ctx, request as $2.DeleteActivityRequest);
      case 'ClearActivity':
        return clearActivity(ctx, request as $2.ClearActivityRequest);
      case 'ListUserActivity':
        return listUserActivity(ctx, request as $2.ListUserActivityRequest);
      case 'ListFriendsActivity':
        return listFriendsActivity(
            ctx, request as $2.ListFriendsActivityRequest);
      case 'GetActivityPreferences':
        return getActivityPreferences(
            ctx, request as $2.GetActivityPreferencesRequest);
      case 'SetActivityKindVisibility':
        return setActivityKindVisibility(
            ctx, request as $2.SetActivityKindVisibilityRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ActivityServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ActivityServiceBase$messageJson;
}

abstract class MapStoryServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListMapStoriesResponse> listMapStories(
      $pb.ServerContext ctx, $2.ListMapStoriesRequest request);
  $async.Future<$2.GetMapStoryTrayResponse> getMapStoryTray(
      $pb.ServerContext ctx, $2.GetMapStoryTrayRequest request);
  $async.Future<$2.MarkMapStorySeenResponse> markMapStorySeen(
      $pb.ServerContext ctx, $2.MarkMapStorySeenRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMapStories':
        return $2.ListMapStoriesRequest();
      case 'GetMapStoryTray':
        return $2.GetMapStoryTrayRequest();
      case 'MarkMapStorySeen':
        return $2.MarkMapStorySeenRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMapStories':
        return listMapStories(ctx, request as $2.ListMapStoriesRequest);
      case 'GetMapStoryTray':
        return getMapStoryTray(ctx, request as $2.GetMapStoryTrayRequest);
      case 'MarkMapStorySeen':
        return markMapStorySeen(ctx, request as $2.MarkMapStorySeenRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MapStoryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MapStoryServiceBase$messageJson;
}

abstract class HomeFeedServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListHomeFeedResponse> listHomeFeed(
      $pb.ServerContext ctx, $2.ListHomeFeedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListHomeFeed':
        return $2.ListHomeFeedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListHomeFeed':
        return listHomeFeed(ctx, request as $2.ListHomeFeedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => HomeFeedServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => HomeFeedServiceBase$messageJson;
}

abstract class NewsServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListNewsResponse> listNews(
      $pb.ServerContext ctx, $2.ListNewsRequest request);
  $async.Future<$2.GetNewsArticleResponse> getNewsArticle(
      $pb.ServerContext ctx, $2.GetNewsArticleRequest request);
  $async.Future<$2.RecordNewsClickResponse> recordNewsClick(
      $pb.ServerContext ctx, $2.RecordNewsClickRequest request);
  $async.Future<$2.SendNewsFeedbackResponse> sendNewsFeedback(
      $pb.ServerContext ctx, $2.SendNewsFeedbackRequest request);
  $async.Future<$2.ListNewsTagsResponse> listNewsTags(
      $pb.ServerContext ctx, $2.ListNewsTagsRequest request);
  $async.Future<$2.ResetNewsInterestsResponse> resetNewsInterests(
      $pb.ServerContext ctx, $2.ResetNewsInterestsRequest request);
  $async.Future<$2.ListNewsSourcesResponse> listNewsSources(
      $pb.ServerContext ctx, $2.ListNewsSourcesRequest request);
  $async.Future<$2.GetNewsTrainingConsentResponse> getNewsTrainingConsent(
      $pb.ServerContext ctx, $2.GetNewsTrainingConsentRequest request);
  $async.Future<$2.SetNewsTrainingConsentResponse> setNewsTrainingConsent(
      $pb.ServerContext ctx, $2.SetNewsTrainingConsentRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListNews':
        return $2.ListNewsRequest();
      case 'GetNewsArticle':
        return $2.GetNewsArticleRequest();
      case 'RecordNewsClick':
        return $2.RecordNewsClickRequest();
      case 'SendNewsFeedback':
        return $2.SendNewsFeedbackRequest();
      case 'ListNewsTags':
        return $2.ListNewsTagsRequest();
      case 'ResetNewsInterests':
        return $2.ResetNewsInterestsRequest();
      case 'ListNewsSources':
        return $2.ListNewsSourcesRequest();
      case 'GetNewsTrainingConsent':
        return $2.GetNewsTrainingConsentRequest();
      case 'SetNewsTrainingConsent':
        return $2.SetNewsTrainingConsentRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListNews':
        return listNews(ctx, request as $2.ListNewsRequest);
      case 'GetNewsArticle':
        return getNewsArticle(ctx, request as $2.GetNewsArticleRequest);
      case 'RecordNewsClick':
        return recordNewsClick(ctx, request as $2.RecordNewsClickRequest);
      case 'SendNewsFeedback':
        return sendNewsFeedback(ctx, request as $2.SendNewsFeedbackRequest);
      case 'ListNewsTags':
        return listNewsTags(ctx, request as $2.ListNewsTagsRequest);
      case 'ResetNewsInterests':
        return resetNewsInterests(ctx, request as $2.ResetNewsInterestsRequest);
      case 'ListNewsSources':
        return listNewsSources(ctx, request as $2.ListNewsSourcesRequest);
      case 'GetNewsTrainingConsent':
        return getNewsTrainingConsent(
            ctx, request as $2.GetNewsTrainingConsentRequest);
      case 'SetNewsTrainingConsent':
        return setNewsTrainingConsent(
            ctx, request as $2.SetNewsTrainingConsentRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NewsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NewsServiceBase$messageJson;
}

abstract class NewsAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListManagedNewsSourcesResponse> listManagedNewsSources(
      $pb.ServerContext ctx, $2.ListManagedNewsSourcesRequest request);
  $async.Future<$2.CreateNewsSourceResponse> createNewsSource(
      $pb.ServerContext ctx, $2.CreateNewsSourceRequest request);
  $async.Future<$2.UpdateNewsSourceResponse> updateNewsSource(
      $pb.ServerContext ctx, $2.UpdateNewsSourceRequest request);
  $async.Future<$2.DeleteNewsSourceResponse> deleteNewsSource(
      $pb.ServerContext ctx, $2.DeleteNewsSourceRequest request);
  $async.Future<$2.RefreshNewsSourcesResponse> refreshNewsSources(
      $pb.ServerContext ctx, $2.RefreshNewsSourcesRequest request);
  $async.Future<$2.RemoveNewsArticleResponse> removeNewsArticle(
      $pb.ServerContext ctx, $2.RemoveNewsArticleRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListManagedNewsSources':
        return $2.ListManagedNewsSourcesRequest();
      case 'CreateNewsSource':
        return $2.CreateNewsSourceRequest();
      case 'UpdateNewsSource':
        return $2.UpdateNewsSourceRequest();
      case 'DeleteNewsSource':
        return $2.DeleteNewsSourceRequest();
      case 'RefreshNewsSources':
        return $2.RefreshNewsSourcesRequest();
      case 'RemoveNewsArticle':
        return $2.RemoveNewsArticleRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListManagedNewsSources':
        return listManagedNewsSources(
            ctx, request as $2.ListManagedNewsSourcesRequest);
      case 'CreateNewsSource':
        return createNewsSource(ctx, request as $2.CreateNewsSourceRequest);
      case 'UpdateNewsSource':
        return updateNewsSource(ctx, request as $2.UpdateNewsSourceRequest);
      case 'DeleteNewsSource':
        return deleteNewsSource(ctx, request as $2.DeleteNewsSourceRequest);
      case 'RefreshNewsSources':
        return refreshNewsSources(ctx, request as $2.RefreshNewsSourcesRequest);
      case 'RemoveNewsArticle':
        return removeNewsArticle(ctx, request as $2.RemoveNewsArticleRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NewsAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NewsAdminServiceBase$messageJson;
}

abstract class RecapServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetRecapResponse> getRecap(
      $pb.ServerContext ctx, $2.GetRecapRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetRecap':
        return $2.GetRecapRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetRecap':
        return getRecap(ctx, request as $2.GetRecapRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => RecapServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => RecapServiceBase$messageJson;
}
