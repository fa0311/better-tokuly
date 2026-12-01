// This is a generated file - do not edit.
//
// Generated from tokuly/quest/v1/quest.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'quest.pb.dart' as $2;
import 'quest.pbjson.dart';

export 'quest.pb.dart';

abstract class QuestServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetProgressResponse> getProgress(
      $pb.ServerContext ctx, $2.GetProgressRequest request);
  $async.Future<$2.ListXpHistoryResponse> listXpHistory(
      $pb.ServerContext ctx, $2.ListXpHistoryRequest request);
  $async.Future<$2.ListEarningRulesResponse> listEarningRules(
      $pb.ServerContext ctx, $2.ListEarningRulesRequest request);
  $async.Future<$2.GetProfileResponse> getProfile(
      $pb.ServerContext ctx, $2.GetProfileRequest request);
  $async.Future<$2.GetPreferencesResponse> getPreferences(
      $pb.ServerContext ctx, $2.GetPreferencesRequest request);
  $async.Future<$2.UpdatePreferencesResponse> updatePreferences(
      $pb.ServerContext ctx, $2.UpdatePreferencesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetProgress':
        return $2.GetProgressRequest();
      case 'ListXpHistory':
        return $2.ListXpHistoryRequest();
      case 'ListEarningRules':
        return $2.ListEarningRulesRequest();
      case 'GetProfile':
        return $2.GetProfileRequest();
      case 'GetPreferences':
        return $2.GetPreferencesRequest();
      case 'UpdatePreferences':
        return $2.UpdatePreferencesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetProgress':
        return getProgress(ctx, request as $2.GetProgressRequest);
      case 'ListXpHistory':
        return listXpHistory(ctx, request as $2.ListXpHistoryRequest);
      case 'ListEarningRules':
        return listEarningRules(ctx, request as $2.ListEarningRulesRequest);
      case 'GetProfile':
        return getProfile(ctx, request as $2.GetProfileRequest);
      case 'GetPreferences':
        return getPreferences(ctx, request as $2.GetPreferencesRequest);
      case 'UpdatePreferences':
        return updatePreferences(ctx, request as $2.UpdatePreferencesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => QuestServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => QuestServiceBase$messageJson;
}

abstract class MissionServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListMissionsResponse> listMissions(
      $pb.ServerContext ctx, $2.ListMissionsRequest request);
  $async.Future<$2.ClaimMissionResponse> claimMission(
      $pb.ServerContext ctx, $2.ClaimMissionRequest request);
  $async.Future<$2.RerollMissionResponse> rerollMission(
      $pb.ServerContext ctx, $2.RerollMissionRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMissions':
        return $2.ListMissionsRequest();
      case 'ClaimMission':
        return $2.ClaimMissionRequest();
      case 'RerollMission':
        return $2.RerollMissionRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMissions':
        return listMissions(ctx, request as $2.ListMissionsRequest);
      case 'ClaimMission':
        return claimMission(ctx, request as $2.ClaimMissionRequest);
      case 'RerollMission':
        return rerollMission(ctx, request as $2.RerollMissionRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MissionServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MissionServiceBase$messageJson;
}

abstract class BadgeServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListBadgeCatalogResponse> listBadgeCatalog(
      $pb.ServerContext ctx, $2.ListBadgeCatalogRequest request);
  $async.Future<$2.GetBadgeResponse> getBadge(
      $pb.ServerContext ctx, $2.GetBadgeRequest request);
  $async.Future<$2.ListUserBadgesResponse> listUserBadges(
      $pb.ServerContext ctx, $2.ListUserBadgesRequest request);
  $async.Future<$2.SetShowcaseResponse> setShowcase(
      $pb.ServerContext ctx, $2.SetShowcaseRequest request);
  $async.Future<$2.SetTitleResponse> setTitle(
      $pb.ServerContext ctx, $2.SetTitleRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListBadgeCatalog':
        return $2.ListBadgeCatalogRequest();
      case 'GetBadge':
        return $2.GetBadgeRequest();
      case 'ListUserBadges':
        return $2.ListUserBadgesRequest();
      case 'SetShowcase':
        return $2.SetShowcaseRequest();
      case 'SetTitle':
        return $2.SetTitleRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListBadgeCatalog':
        return listBadgeCatalog(ctx, request as $2.ListBadgeCatalogRequest);
      case 'GetBadge':
        return getBadge(ctx, request as $2.GetBadgeRequest);
      case 'ListUserBadges':
        return listUserBadges(ctx, request as $2.ListUserBadgesRequest);
      case 'SetShowcase':
        return setShowcase(ctx, request as $2.SetShowcaseRequest);
      case 'SetTitle':
        return setTitle(ctx, request as $2.SetTitleRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => BadgeServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => BadgeServiceBase$messageJson;
}

abstract class StreakServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListStreaksResponse> listStreaks(
      $pb.ServerContext ctx, $2.ListStreaksRequest request);
  $async.Future<$2.GetStreakResponse> getStreak(
      $pb.ServerContext ctx, $2.GetStreakRequest request);
  $async.Future<$2.RestoreStreakResponse> restoreStreak(
      $pb.ServerContext ctx, $2.RestoreStreakRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListStreaks':
        return $2.ListStreaksRequest();
      case 'GetStreak':
        return $2.GetStreakRequest();
      case 'RestoreStreak':
        return $2.RestoreStreakRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListStreaks':
        return listStreaks(ctx, request as $2.ListStreaksRequest);
      case 'GetStreak':
        return getStreak(ctx, request as $2.GetStreakRequest);
      case 'RestoreStreak':
        return restoreStreak(ctx, request as $2.RestoreStreakRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => StreakServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StreakServiceBase$messageJson;
}

abstract class LeaderboardServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListLeaderboardsResponse> listLeaderboards(
      $pb.ServerContext ctx, $2.ListLeaderboardsRequest request);
  $async.Future<$2.GetLeaderboardResponse> getLeaderboard(
      $pb.ServerContext ctx, $2.GetLeaderboardRequest request);
  $async.Future<$2.GetSeasonResponse> getSeason(
      $pb.ServerContext ctx, $2.GetSeasonRequest request);
  $async.Future<$2.ListSeasonResultsResponse> listSeasonResults(
      $pb.ServerContext ctx, $2.ListSeasonResultsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListLeaderboards':
        return $2.ListLeaderboardsRequest();
      case 'GetLeaderboard':
        return $2.GetLeaderboardRequest();
      case 'GetSeason':
        return $2.GetSeasonRequest();
      case 'ListSeasonResults':
        return $2.ListSeasonResultsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListLeaderboards':
        return listLeaderboards(ctx, request as $2.ListLeaderboardsRequest);
      case 'GetLeaderboard':
        return getLeaderboard(ctx, request as $2.GetLeaderboardRequest);
      case 'GetSeason':
        return getSeason(ctx, request as $2.GetSeasonRequest);
      case 'ListSeasonResults':
        return listSeasonResults(ctx, request as $2.ListSeasonResultsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      LeaderboardServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LeaderboardServiceBase$messageJson;
}

abstract class QuestAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.AwardBadgeResponse> awardBadge(
      $pb.ServerContext ctx, $2.AwardBadgeRequest request);
  $async.Future<$2.RevokeBadgeResponse> revokeBadge(
      $pb.ServerContext ctx, $2.RevokeBadgeRequest request);
  $async.Future<$2.ListBadgeActionsResponse> listBadgeActions(
      $pb.ServerContext ctx, $2.ListBadgeActionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'AwardBadge':
        return $2.AwardBadgeRequest();
      case 'RevokeBadge':
        return $2.RevokeBadgeRequest();
      case 'ListBadgeActions':
        return $2.ListBadgeActionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'AwardBadge':
        return awardBadge(ctx, request as $2.AwardBadgeRequest);
      case 'RevokeBadge':
        return revokeBadge(ctx, request as $2.RevokeBadgeRequest);
      case 'ListBadgeActions':
        return listBadgeActions(ctx, request as $2.ListBadgeActionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      QuestAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => QuestAdminServiceBase$messageJson;
}
