// This is a generated file - do not edit.
//
// Generated from tokuly/notify/v1/notify.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'notify.pb.dart' as $2;
import 'notify.pbjson.dart';

export 'notify.pb.dart';

abstract class InboxServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListNotificationsResponse> listNotifications(
      $pb.ServerContext ctx, $2.ListNotificationsRequest request);
  $async.Future<$2.GetUnreadCountResponse> getUnreadCount(
      $pb.ServerContext ctx, $2.GetUnreadCountRequest request);
  $async.Future<$2.MarkReadResponse> markRead(
      $pb.ServerContext ctx, $2.MarkReadRequest request);
  $async.Future<$2.DeleteNotificationsResponse> deleteNotifications(
      $pb.ServerContext ctx, $2.DeleteNotificationsRequest request);
  $async.Future<$2.ClearNotificationsResponse> clearNotifications(
      $pb.ServerContext ctx, $2.ClearNotificationsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListNotifications':
        return $2.ListNotificationsRequest();
      case 'GetUnreadCount':
        return $2.GetUnreadCountRequest();
      case 'MarkRead':
        return $2.MarkReadRequest();
      case 'DeleteNotifications':
        return $2.DeleteNotificationsRequest();
      case 'ClearNotifications':
        return $2.ClearNotificationsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListNotifications':
        return listNotifications(ctx, request as $2.ListNotificationsRequest);
      case 'GetUnreadCount':
        return getUnreadCount(ctx, request as $2.GetUnreadCountRequest);
      case 'MarkRead':
        return markRead(ctx, request as $2.MarkReadRequest);
      case 'DeleteNotifications':
        return deleteNotifications(
            ctx, request as $2.DeleteNotificationsRequest);
      case 'ClearNotifications':
        return clearNotifications(ctx, request as $2.ClearNotificationsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => InboxServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => InboxServiceBase$messageJson;
}

abstract class PreferencesServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetPreferencesResponse> getPreferences(
      $pb.ServerContext ctx, $2.GetPreferencesRequest request);
  $async.Future<$2.UpdatePreferencesResponse> updatePreferences(
      $pb.ServerContext ctx, $2.UpdatePreferencesRequest request);
  $async.Future<$2.PausePushResponse> pausePush(
      $pb.ServerContext ctx, $2.PausePushRequest request);
  $async.Future<$2.ResumePushResponse> resumePush(
      $pb.ServerContext ctx, $2.ResumePushRequest request);
  $async.Future<$2.MuteUserResponse> muteUser(
      $pb.ServerContext ctx, $2.MuteUserRequest request);
  $async.Future<$2.UnmuteUserResponse> unmuteUser(
      $pb.ServerContext ctx, $2.UnmuteUserRequest request);
  $async.Future<$2.ListMutedUsersResponse> listMutedUsers(
      $pb.ServerContext ctx, $2.ListMutedUsersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetPreferences':
        return $2.GetPreferencesRequest();
      case 'UpdatePreferences':
        return $2.UpdatePreferencesRequest();
      case 'PausePush':
        return $2.PausePushRequest();
      case 'ResumePush':
        return $2.ResumePushRequest();
      case 'MuteUser':
        return $2.MuteUserRequest();
      case 'UnmuteUser':
        return $2.UnmuteUserRequest();
      case 'ListMutedUsers':
        return $2.ListMutedUsersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetPreferences':
        return getPreferences(ctx, request as $2.GetPreferencesRequest);
      case 'UpdatePreferences':
        return updatePreferences(ctx, request as $2.UpdatePreferencesRequest);
      case 'PausePush':
        return pausePush(ctx, request as $2.PausePushRequest);
      case 'ResumePush':
        return resumePush(ctx, request as $2.ResumePushRequest);
      case 'MuteUser':
        return muteUser(ctx, request as $2.MuteUserRequest);
      case 'UnmuteUser':
        return unmuteUser(ctx, request as $2.UnmuteUserRequest);
      case 'ListMutedUsers':
        return listMutedUsers(ctx, request as $2.ListMutedUsersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      PreferencesServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PreferencesServiceBase$messageJson;
}

abstract class PushServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetPushConfigResponse> getPushConfig(
      $pb.ServerContext ctx, $2.GetPushConfigRequest request);
  $async.Future<$2.RegisterDeviceResponse> registerDevice(
      $pb.ServerContext ctx, $2.RegisterDeviceRequest request);
  $async.Future<$2.UnregisterDeviceResponse> unregisterDevice(
      $pb.ServerContext ctx, $2.UnregisterDeviceRequest request);
  $async.Future<$2.ListDevicesResponse> listDevices(
      $pb.ServerContext ctx, $2.ListDevicesRequest request);
  $async.Future<$2.SendTestPushResponse> sendTestPush(
      $pb.ServerContext ctx, $2.SendTestPushRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetPushConfig':
        return $2.GetPushConfigRequest();
      case 'RegisterDevice':
        return $2.RegisterDeviceRequest();
      case 'UnregisterDevice':
        return $2.UnregisterDeviceRequest();
      case 'ListDevices':
        return $2.ListDevicesRequest();
      case 'SendTestPush':
        return $2.SendTestPushRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetPushConfig':
        return getPushConfig(ctx, request as $2.GetPushConfigRequest);
      case 'RegisterDevice':
        return registerDevice(ctx, request as $2.RegisterDeviceRequest);
      case 'UnregisterDevice':
        return unregisterDevice(ctx, request as $2.UnregisterDeviceRequest);
      case 'ListDevices':
        return listDevices(ctx, request as $2.ListDevicesRequest);
      case 'SendTestPush':
        return sendTestPush(ctx, request as $2.SendTestPushRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PushServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PushServiceBase$messageJson;
}
