// This is a generated file - do not edit.
//
// Generated from tokuly/admin/v1/admin.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'admin.pb.dart' as $3;
import 'admin.pbjson.dart';

export 'admin.pb.dart';

abstract class ModerationServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListCasesResponse> listCases(
      $pb.ServerContext ctx, $3.ListCasesRequest request);
  $async.Future<$3.GetCaseResponse> getCase(
      $pb.ServerContext ctx, $3.GetCaseRequest request);
  $async.Future<$3.GetReportedProfileResponse> getReportedProfile(
      $pb.ServerContext ctx, $3.GetReportedProfileRequest request);
  $async.Future<$3.ListCaseReportsResponse> listCaseReports(
      $pb.ServerContext ctx, $3.ListCaseReportsRequest request);
  $async.Future<$3.AssignCaseResponse> assignCase(
      $pb.ServerContext ctx, $3.AssignCaseRequest request);
  $async.Future<$3.AddCaseNoteResponse> addCaseNote(
      $pb.ServerContext ctx, $3.AddCaseNoteRequest request);
  $async.Future<$3.ResolveCaseResponse> resolveCase(
      $pb.ServerContext ctx, $3.ResolveCaseRequest request);
  $async.Future<$3.ReopenCaseResponse> reopenCase(
      $pb.ServerContext ctx, $3.ReopenCaseRequest request);
  $async.Future<$3.TakedownContentResponse> takedownContent(
      $pb.ServerContext ctx, $3.TakedownContentRequest request);
  $async.Future<$3.ListModerationActionsResponse> listModerationActions(
      $pb.ServerContext ctx, $3.ListModerationActionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListCases':
        return $3.ListCasesRequest();
      case 'GetCase':
        return $3.GetCaseRequest();
      case 'GetReportedProfile':
        return $3.GetReportedProfileRequest();
      case 'ListCaseReports':
        return $3.ListCaseReportsRequest();
      case 'AssignCase':
        return $3.AssignCaseRequest();
      case 'AddCaseNote':
        return $3.AddCaseNoteRequest();
      case 'ResolveCase':
        return $3.ResolveCaseRequest();
      case 'ReopenCase':
        return $3.ReopenCaseRequest();
      case 'TakedownContent':
        return $3.TakedownContentRequest();
      case 'ListModerationActions':
        return $3.ListModerationActionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListCases':
        return listCases(ctx, request as $3.ListCasesRequest);
      case 'GetCase':
        return getCase(ctx, request as $3.GetCaseRequest);
      case 'GetReportedProfile':
        return getReportedProfile(ctx, request as $3.GetReportedProfileRequest);
      case 'ListCaseReports':
        return listCaseReports(ctx, request as $3.ListCaseReportsRequest);
      case 'AssignCase':
        return assignCase(ctx, request as $3.AssignCaseRequest);
      case 'AddCaseNote':
        return addCaseNote(ctx, request as $3.AddCaseNoteRequest);
      case 'ResolveCase':
        return resolveCase(ctx, request as $3.ResolveCaseRequest);
      case 'ReopenCase':
        return reopenCase(ctx, request as $3.ReopenCaseRequest);
      case 'TakedownContent':
        return takedownContent(ctx, request as $3.TakedownContentRequest);
      case 'ListModerationActions':
        return listModerationActions(
            ctx, request as $3.ListModerationActionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ModerationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ModerationServiceBase$messageJson;
}

abstract class UserAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$3.SearchUsersResponse> searchUsers(
      $pb.ServerContext ctx, $3.SearchUsersRequest request);
  $async.Future<$3.GetUserResponse> getUser(
      $pb.ServerContext ctx, $3.GetUserRequest request);
  $async.Future<$3.WarnUserResponse> warnUser(
      $pb.ServerContext ctx, $3.WarnUserRequest request);
  $async.Future<$3.SuspendUserResponse> suspendUser(
      $pb.ServerContext ctx, $3.SuspendUserRequest request);
  $async.Future<$3.UnsuspendUserResponse> unsuspendUser(
      $pb.ServerContext ctx, $3.UnsuspendUserRequest request);
  $async.Future<$3.SetUserVerifiedResponse> setUserVerified(
      $pb.ServerContext ctx, $3.SetUserVerifiedRequest request);
  $async.Future<$3.SetUserRolesResponse> setUserRoles(
      $pb.ServerContext ctx, $3.SetUserRolesRequest request);
  $async.Future<$3.RevokeUserSessionsResponse> revokeUserSessions(
      $pb.ServerContext ctx, $3.RevokeUserSessionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SearchUsers':
        return $3.SearchUsersRequest();
      case 'GetUser':
        return $3.GetUserRequest();
      case 'WarnUser':
        return $3.WarnUserRequest();
      case 'SuspendUser':
        return $3.SuspendUserRequest();
      case 'UnsuspendUser':
        return $3.UnsuspendUserRequest();
      case 'SetUserVerified':
        return $3.SetUserVerifiedRequest();
      case 'SetUserRoles':
        return $3.SetUserRolesRequest();
      case 'RevokeUserSessions':
        return $3.RevokeUserSessionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SearchUsers':
        return searchUsers(ctx, request as $3.SearchUsersRequest);
      case 'GetUser':
        return getUser(ctx, request as $3.GetUserRequest);
      case 'WarnUser':
        return warnUser(ctx, request as $3.WarnUserRequest);
      case 'SuspendUser':
        return suspendUser(ctx, request as $3.SuspendUserRequest);
      case 'UnsuspendUser':
        return unsuspendUser(ctx, request as $3.UnsuspendUserRequest);
      case 'SetUserVerified':
        return setUserVerified(ctx, request as $3.SetUserVerifiedRequest);
      case 'SetUserRoles':
        return setUserRoles(ctx, request as $3.SetUserRolesRequest);
      case 'RevokeUserSessions':
        return revokeUserSessions(ctx, request as $3.RevokeUserSessionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => UserAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => UserAdminServiceBase$messageJson;
}

abstract class FeatureFlagServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListFlagsResponse> listFlags(
      $pb.ServerContext ctx, $3.ListFlagsRequest request);
  $async.Future<$3.CreateFlagResponse> createFlag(
      $pb.ServerContext ctx, $3.CreateFlagRequest request);
  $async.Future<$3.UpdateFlagResponse> updateFlag(
      $pb.ServerContext ctx, $3.UpdateFlagRequest request);
  $async.Future<$3.DeleteFlagResponse> deleteFlag(
      $pb.ServerContext ctx, $3.DeleteFlagRequest request);
  $async.Future<$3.EvaluateFlagsResponse> evaluateFlags(
      $pb.ServerContext ctx, $3.EvaluateFlagsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListFlags':
        return $3.ListFlagsRequest();
      case 'CreateFlag':
        return $3.CreateFlagRequest();
      case 'UpdateFlag':
        return $3.UpdateFlagRequest();
      case 'DeleteFlag':
        return $3.DeleteFlagRequest();
      case 'EvaluateFlags':
        return $3.EvaluateFlagsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListFlags':
        return listFlags(ctx, request as $3.ListFlagsRequest);
      case 'CreateFlag':
        return createFlag(ctx, request as $3.CreateFlagRequest);
      case 'UpdateFlag':
        return updateFlag(ctx, request as $3.UpdateFlagRequest);
      case 'DeleteFlag':
        return deleteFlag(ctx, request as $3.DeleteFlagRequest);
      case 'EvaluateFlags':
        return evaluateFlags(ctx, request as $3.EvaluateFlagsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      FeatureFlagServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FeatureFlagServiceBase$messageJson;
}

abstract class AnnouncementServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListAnnouncementsResponse> listAnnouncements(
      $pb.ServerContext ctx, $3.ListAnnouncementsRequest request);
  $async.Future<$3.GetAnnouncementResponse> getAnnouncement(
      $pb.ServerContext ctx, $3.GetAnnouncementRequest request);
  $async.Future<$3.ListManagedAnnouncementsResponse> listManagedAnnouncements(
      $pb.ServerContext ctx, $3.ListManagedAnnouncementsRequest request);
  $async.Future<$3.GetManagedAnnouncementResponse> getManagedAnnouncement(
      $pb.ServerContext ctx, $3.GetManagedAnnouncementRequest request);
  $async.Future<$3.CreateAnnouncementResponse> createAnnouncement(
      $pb.ServerContext ctx, $3.CreateAnnouncementRequest request);
  $async.Future<$3.UpdateAnnouncementResponse> updateAnnouncement(
      $pb.ServerContext ctx, $3.UpdateAnnouncementRequest request);
  $async.Future<$3.PublishAnnouncementResponse> publishAnnouncement(
      $pb.ServerContext ctx, $3.PublishAnnouncementRequest request);
  $async.Future<$3.UnpublishAnnouncementResponse> unpublishAnnouncement(
      $pb.ServerContext ctx, $3.UnpublishAnnouncementRequest request);
  $async.Future<$3.DeleteAnnouncementResponse> deleteAnnouncement(
      $pb.ServerContext ctx, $3.DeleteAnnouncementRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListAnnouncements':
        return $3.ListAnnouncementsRequest();
      case 'GetAnnouncement':
        return $3.GetAnnouncementRequest();
      case 'ListManagedAnnouncements':
        return $3.ListManagedAnnouncementsRequest();
      case 'GetManagedAnnouncement':
        return $3.GetManagedAnnouncementRequest();
      case 'CreateAnnouncement':
        return $3.CreateAnnouncementRequest();
      case 'UpdateAnnouncement':
        return $3.UpdateAnnouncementRequest();
      case 'PublishAnnouncement':
        return $3.PublishAnnouncementRequest();
      case 'UnpublishAnnouncement':
        return $3.UnpublishAnnouncementRequest();
      case 'DeleteAnnouncement':
        return $3.DeleteAnnouncementRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListAnnouncements':
        return listAnnouncements(ctx, request as $3.ListAnnouncementsRequest);
      case 'GetAnnouncement':
        return getAnnouncement(ctx, request as $3.GetAnnouncementRequest);
      case 'ListManagedAnnouncements':
        return listManagedAnnouncements(
            ctx, request as $3.ListManagedAnnouncementsRequest);
      case 'GetManagedAnnouncement':
        return getManagedAnnouncement(
            ctx, request as $3.GetManagedAnnouncementRequest);
      case 'CreateAnnouncement':
        return createAnnouncement(ctx, request as $3.CreateAnnouncementRequest);
      case 'UpdateAnnouncement':
        return updateAnnouncement(ctx, request as $3.UpdateAnnouncementRequest);
      case 'PublishAnnouncement':
        return publishAnnouncement(
            ctx, request as $3.PublishAnnouncementRequest);
      case 'UnpublishAnnouncement':
        return unpublishAnnouncement(
            ctx, request as $3.UnpublishAnnouncementRequest);
      case 'DeleteAnnouncement':
        return deleteAnnouncement(ctx, request as $3.DeleteAnnouncementRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AnnouncementServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AnnouncementServiceBase$messageJson;
}

abstract class SystemServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetServerStatsResponse> getServerStats(
      $pb.ServerContext ctx, $3.GetServerStatsRequest request);
  $async.Future<$3.ListAuditLogResponse> listAuditLog(
      $pb.ServerContext ctx, $3.ListAuditLogRequest request);
  $async.Future<$3.ListDeadLettersResponse> listDeadLetters(
      $pb.ServerContext ctx, $3.ListDeadLettersRequest request);
  $async.Future<$3.RedriveDeadLettersResponse> redriveDeadLetters(
      $pb.ServerContext ctx, $3.RedriveDeadLettersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetServerStats':
        return $3.GetServerStatsRequest();
      case 'ListAuditLog':
        return $3.ListAuditLogRequest();
      case 'ListDeadLetters':
        return $3.ListDeadLettersRequest();
      case 'RedriveDeadLetters':
        return $3.RedriveDeadLettersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetServerStats':
        return getServerStats(ctx, request as $3.GetServerStatsRequest);
      case 'ListAuditLog':
        return listAuditLog(ctx, request as $3.ListAuditLogRequest);
      case 'ListDeadLetters':
        return listDeadLetters(ctx, request as $3.ListDeadLettersRequest);
      case 'RedriveDeadLetters':
        return redriveDeadLetters(ctx, request as $3.RedriveDeadLettersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => SystemServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SystemServiceBase$messageJson;
}

abstract class ServerSettingsServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListServerSettingsResponse> listServerSettings(
      $pb.ServerContext ctx, $3.ListServerSettingsRequest request);
  $async.Future<$3.UpdateServerSettingResponse> updateServerSetting(
      $pb.ServerContext ctx, $3.UpdateServerSettingRequest request);
  $async.Future<$3.ExportServerSettingsResponse> exportServerSettings(
      $pb.ServerContext ctx, $3.ExportServerSettingsRequest request);
  $async.Future<$3.ListServerSettingChangesResponse> listServerSettingChanges(
      $pb.ServerContext ctx, $3.ListServerSettingChangesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListServerSettings':
        return $3.ListServerSettingsRequest();
      case 'UpdateServerSetting':
        return $3.UpdateServerSettingRequest();
      case 'ExportServerSettings':
        return $3.ExportServerSettingsRequest();
      case 'ListServerSettingChanges':
        return $3.ListServerSettingChangesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListServerSettings':
        return listServerSettings(ctx, request as $3.ListServerSettingsRequest);
      case 'UpdateServerSetting':
        return updateServerSetting(
            ctx, request as $3.UpdateServerSettingRequest);
      case 'ExportServerSettings':
        return exportServerSettings(
            ctx, request as $3.ExportServerSettingsRequest);
      case 'ListServerSettingChanges':
        return listServerSettingChanges(
            ctx, request as $3.ListServerSettingChangesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ServerSettingsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ServerSettingsServiceBase$messageJson;
}
