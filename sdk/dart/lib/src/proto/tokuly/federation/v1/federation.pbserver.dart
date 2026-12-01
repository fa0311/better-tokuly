// This is a generated file - do not edit.
//
// Generated from tokuly/federation/v1/federation.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'federation.pb.dart' as $2;
import 'federation.pbjson.dart';

export 'federation.pb.dart';

abstract class FederationServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetFederationSettingsResponse> getFederationSettings(
      $pb.ServerContext ctx, $2.GetFederationSettingsRequest request);
  $async.Future<$2.UpdateFederationSettingsResponse> updateFederationSettings(
      $pb.ServerContext ctx, $2.UpdateFederationSettingsRequest request);
  $async.Future<$2.RotateFederationKeyResponse> rotateFederationKey(
      $pb.ServerContext ctx, $2.RotateFederationKeyRequest request);
  $async.Future<$2.ListRemoteFollowersResponse> listRemoteFollowers(
      $pb.ServerContext ctx, $2.ListRemoteFollowersRequest request);
  $async.Future<$2.RemoveRemoteFollowerResponse> removeRemoteFollower(
      $pb.ServerContext ctx, $2.RemoveRemoteFollowerRequest request);
  $async.Future<$2.LookUpRemoteAccountResponse> lookUpRemoteAccount(
      $pb.ServerContext ctx, $2.LookUpRemoteAccountRequest request);
  $async.Future<$2.FollowRemoteAccountResponse> followRemoteAccount(
      $pb.ServerContext ctx, $2.FollowRemoteAccountRequest request);
  $async.Future<$2.UnfollowRemoteAccountResponse> unfollowRemoteAccount(
      $pb.ServerContext ctx, $2.UnfollowRemoteAccountRequest request);
  $async.Future<$2.ListRemoteFollowingResponse> listRemoteFollowing(
      $pb.ServerContext ctx, $2.ListRemoteFollowingRequest request);
  $async.Future<$2.BlockRemoteAccountResponse> blockRemoteAccount(
      $pb.ServerContext ctx, $2.BlockRemoteAccountRequest request);
  $async.Future<$2.UnblockRemoteAccountResponse> unblockRemoteAccount(
      $pb.ServerContext ctx, $2.UnblockRemoteAccountRequest request);
  $async.Future<$2.HideRemoteServerResponse> hideRemoteServer(
      $pb.ServerContext ctx, $2.HideRemoteServerRequest request);
  $async.Future<$2.UnhideRemoteServerResponse> unhideRemoteServer(
      $pb.ServerContext ctx, $2.UnhideRemoteServerRequest request);
  $async.Future<$2.ListHiddenRemoteServersResponse> listHiddenRemoteServers(
      $pb.ServerContext ctx, $2.ListHiddenRemoteServersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetFederationSettings':
        return $2.GetFederationSettingsRequest();
      case 'UpdateFederationSettings':
        return $2.UpdateFederationSettingsRequest();
      case 'RotateFederationKey':
        return $2.RotateFederationKeyRequest();
      case 'ListRemoteFollowers':
        return $2.ListRemoteFollowersRequest();
      case 'RemoveRemoteFollower':
        return $2.RemoveRemoteFollowerRequest();
      case 'LookUpRemoteAccount':
        return $2.LookUpRemoteAccountRequest();
      case 'FollowRemoteAccount':
        return $2.FollowRemoteAccountRequest();
      case 'UnfollowRemoteAccount':
        return $2.UnfollowRemoteAccountRequest();
      case 'ListRemoteFollowing':
        return $2.ListRemoteFollowingRequest();
      case 'BlockRemoteAccount':
        return $2.BlockRemoteAccountRequest();
      case 'UnblockRemoteAccount':
        return $2.UnblockRemoteAccountRequest();
      case 'HideRemoteServer':
        return $2.HideRemoteServerRequest();
      case 'UnhideRemoteServer':
        return $2.UnhideRemoteServerRequest();
      case 'ListHiddenRemoteServers':
        return $2.ListHiddenRemoteServersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetFederationSettings':
        return getFederationSettings(
            ctx, request as $2.GetFederationSettingsRequest);
      case 'UpdateFederationSettings':
        return updateFederationSettings(
            ctx, request as $2.UpdateFederationSettingsRequest);
      case 'RotateFederationKey':
        return rotateFederationKey(
            ctx, request as $2.RotateFederationKeyRequest);
      case 'ListRemoteFollowers':
        return listRemoteFollowers(
            ctx, request as $2.ListRemoteFollowersRequest);
      case 'RemoveRemoteFollower':
        return removeRemoteFollower(
            ctx, request as $2.RemoveRemoteFollowerRequest);
      case 'LookUpRemoteAccount':
        return lookUpRemoteAccount(
            ctx, request as $2.LookUpRemoteAccountRequest);
      case 'FollowRemoteAccount':
        return followRemoteAccount(
            ctx, request as $2.FollowRemoteAccountRequest);
      case 'UnfollowRemoteAccount':
        return unfollowRemoteAccount(
            ctx, request as $2.UnfollowRemoteAccountRequest);
      case 'ListRemoteFollowing':
        return listRemoteFollowing(
            ctx, request as $2.ListRemoteFollowingRequest);
      case 'BlockRemoteAccount':
        return blockRemoteAccount(ctx, request as $2.BlockRemoteAccountRequest);
      case 'UnblockRemoteAccount':
        return unblockRemoteAccount(
            ctx, request as $2.UnblockRemoteAccountRequest);
      case 'HideRemoteServer':
        return hideRemoteServer(ctx, request as $2.HideRemoteServerRequest);
      case 'UnhideRemoteServer':
        return unhideRemoteServer(ctx, request as $2.UnhideRemoteServerRequest);
      case 'ListHiddenRemoteServers':
        return listHiddenRemoteServers(
            ctx, request as $2.ListHiddenRemoteServersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      FederationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FederationServiceBase$messageJson;
}

abstract class FederationAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListInstancesResponse> listInstances(
      $pb.ServerContext ctx, $2.ListInstancesRequest request);
  $async.Future<$2.SetInstancePolicyResponse> setInstancePolicy(
      $pb.ServerContext ctx, $2.SetInstancePolicyRequest request);
  $async.Future<$2.ListInstanceActionsResponse> listInstanceActions(
      $pb.ServerContext ctx, $2.ListInstanceActionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListInstances':
        return $2.ListInstancesRequest();
      case 'SetInstancePolicy':
        return $2.SetInstancePolicyRequest();
      case 'ListInstanceActions':
        return $2.ListInstanceActionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListInstances':
        return listInstances(ctx, request as $2.ListInstancesRequest);
      case 'SetInstancePolicy':
        return setInstancePolicy(ctx, request as $2.SetInstancePolicyRequest);
      case 'ListInstanceActions':
        return listInstanceActions(
            ctx, request as $2.ListInstanceActionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      FederationAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FederationAdminServiceBase$messageJson;
}
