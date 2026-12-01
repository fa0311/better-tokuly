// This is a generated file - do not edit.
//
// Generated from tokuly/moments/v1/moments.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'moments.pb.dart' as $2;
import 'moments.pbjson.dart';

export 'moments.pb.dart';

abstract class MomentServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetTodayResponse> getToday(
      $pb.ServerContext ctx, $2.GetTodayRequest request);
  $async.Future<$2.PostMomentResponse> postMoment(
      $pb.ServerContext ctx, $2.PostMomentRequest request);
  $async.Future<$2.DeleteMomentResponse> deleteMoment(
      $pb.ServerContext ctx, $2.DeleteMomentRequest request);
  $async.Future<$2.GetMomentResponse> getMoment(
      $pb.ServerContext ctx, $2.GetMomentRequest request);
  $async.Future<$2.ListFriendMomentsResponse> listFriendMoments(
      $pb.ServerContext ctx, $2.ListFriendMomentsRequest request);
  $async.Future<$2.ListMapMomentsResponse> listMapMoments(
      $pb.ServerContext ctx, $2.ListMapMomentsRequest request);
  $async.Future<$2.GetCalendarResponse> getCalendar(
      $pb.ServerContext ctx, $2.GetCalendarRequest request);
  $async.Future<$2.GetMomentSettingsResponse> getMomentSettings(
      $pb.ServerContext ctx, $2.GetMomentSettingsRequest request);
  $async.Future<$2.UpdateMomentSettingsResponse> updateMomentSettings(
      $pb.ServerContext ctx, $2.UpdateMomentSettingsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetToday':
        return $2.GetTodayRequest();
      case 'PostMoment':
        return $2.PostMomentRequest();
      case 'DeleteMoment':
        return $2.DeleteMomentRequest();
      case 'GetMoment':
        return $2.GetMomentRequest();
      case 'ListFriendMoments':
        return $2.ListFriendMomentsRequest();
      case 'ListMapMoments':
        return $2.ListMapMomentsRequest();
      case 'GetCalendar':
        return $2.GetCalendarRequest();
      case 'GetMomentSettings':
        return $2.GetMomentSettingsRequest();
      case 'UpdateMomentSettings':
        return $2.UpdateMomentSettingsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetToday':
        return getToday(ctx, request as $2.GetTodayRequest);
      case 'PostMoment':
        return postMoment(ctx, request as $2.PostMomentRequest);
      case 'DeleteMoment':
        return deleteMoment(ctx, request as $2.DeleteMomentRequest);
      case 'GetMoment':
        return getMoment(ctx, request as $2.GetMomentRequest);
      case 'ListFriendMoments':
        return listFriendMoments(ctx, request as $2.ListFriendMomentsRequest);
      case 'ListMapMoments':
        return listMapMoments(ctx, request as $2.ListMapMomentsRequest);
      case 'GetCalendar':
        return getCalendar(ctx, request as $2.GetCalendarRequest);
      case 'GetMomentSettings':
        return getMomentSettings(ctx, request as $2.GetMomentSettingsRequest);
      case 'UpdateMomentSettings':
        return updateMomentSettings(
            ctx, request as $2.UpdateMomentSettingsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MomentServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MomentServiceBase$messageJson;
}

abstract class MomentReactionServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ReactResponse> react(
      $pb.ServerContext ctx, $2.ReactRequest request);
  $async.Future<$2.RemoveReactionResponse> removeReaction(
      $pb.ServerContext ctx, $2.RemoveReactionRequest request);
  $async.Future<$2.ListReactionsResponse> listReactions(
      $pb.ServerContext ctx, $2.ListReactionsRequest request);
  $async.Future<$2.ListRealmojisResponse> listRealmojis(
      $pb.ServerContext ctx, $2.ListRealmojisRequest request);
  $async.Future<$2.SetRealmojiResponse> setRealmoji(
      $pb.ServerContext ctx, $2.SetRealmojiRequest request);
  $async.Future<$2.DeleteRealmojiResponse> deleteRealmoji(
      $pb.ServerContext ctx, $2.DeleteRealmojiRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'React':
        return $2.ReactRequest();
      case 'RemoveReaction':
        return $2.RemoveReactionRequest();
      case 'ListReactions':
        return $2.ListReactionsRequest();
      case 'ListRealmojis':
        return $2.ListRealmojisRequest();
      case 'SetRealmoji':
        return $2.SetRealmojiRequest();
      case 'DeleteRealmoji':
        return $2.DeleteRealmojiRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'React':
        return react(ctx, request as $2.ReactRequest);
      case 'RemoveReaction':
        return removeReaction(ctx, request as $2.RemoveReactionRequest);
      case 'ListReactions':
        return listReactions(ctx, request as $2.ListReactionsRequest);
      case 'ListRealmojis':
        return listRealmojis(ctx, request as $2.ListRealmojisRequest);
      case 'SetRealmoji':
        return setRealmoji(ctx, request as $2.SetRealmojiRequest);
      case 'DeleteRealmoji':
        return deleteRealmoji(ctx, request as $2.DeleteRealmojiRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      MomentReactionServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MomentReactionServiceBase$messageJson;
}

abstract class MomentAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListPromptRegionsResponse> listPromptRegions(
      $pb.ServerContext ctx, $2.ListPromptRegionsRequest request);
  $async.Future<$2.SendPromptNowResponse> sendPromptNow(
      $pb.ServerContext ctx, $2.SendPromptNowRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListPromptRegions':
        return $2.ListPromptRegionsRequest();
      case 'SendPromptNow':
        return $2.SendPromptNowRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListPromptRegions':
        return listPromptRegions(ctx, request as $2.ListPromptRegionsRequest);
      case 'SendPromptNow':
        return sendPromptNow(ctx, request as $2.SendPromptNowRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      MomentAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MomentAdminServiceBase$messageJson;
}
