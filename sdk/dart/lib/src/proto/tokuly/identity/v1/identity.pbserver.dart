// This is a generated file - do not edit.
//
// Generated from tokuly/identity/v1/identity.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'identity.pb.dart' as $2;
import 'identity.pbjson.dart';

export 'identity.pb.dart';

abstract class AuthServiceBase extends $pb.GeneratedService {
  $async.Future<$2.AuthResponse> signUp(
      $pb.ServerContext ctx, $2.SignUpRequest request);
  $async.Future<$2.AuthResponse> signIn(
      $pb.ServerContext ctx, $2.SignInRequest request);
  $async.Future<$2.AuthResponse> refreshToken(
      $pb.ServerContext ctx, $2.RefreshTokenRequest request);
  $async.Future<$2.SignOutResponse> signOut(
      $pb.ServerContext ctx, $2.SignOutRequest request);
  $async.Future<$2.CheckHandleResponse> checkHandle(
      $pb.ServerContext ctx, $2.CheckHandleRequest request);
  $async.Future<$2.GetAuthCapabilitiesResponse> getAuthCapabilities(
      $pb.ServerContext ctx, $2.GetAuthCapabilitiesRequest request);
  $async.Future<$2.BeginPasskeyRegistrationResponse> beginPasskeyRegistration(
      $pb.ServerContext ctx, $2.BeginPasskeyRegistrationRequest request);
  $async.Future<$2.FinishPasskeyRegistrationResponse> finishPasskeyRegistration(
      $pb.ServerContext ctx, $2.FinishPasskeyRegistrationRequest request);
  $async.Future<$2.BeginPasskeySignInResponse> beginPasskeySignIn(
      $pb.ServerContext ctx, $2.BeginPasskeySignInRequest request);
  $async.Future<$2.AuthResponse> finishPasskeySignIn(
      $pb.ServerContext ctx, $2.FinishPasskeySignInRequest request);
  $async.Future<$2.RequestEmailVerificationResponse> requestEmailVerification(
      $pb.ServerContext ctx, $2.RequestEmailVerificationRequest request);
  $async.Future<$2.VerifyEmailResponse> verifyEmail(
      $pb.ServerContext ctx, $2.VerifyEmailRequest request);
  $async.Future<$2.RequestPasswordResetResponse> requestPasswordReset(
      $pb.ServerContext ctx, $2.RequestPasswordResetRequest request);
  $async.Future<$2.ResetPasswordResponse> resetPassword(
      $pb.ServerContext ctx, $2.ResetPasswordRequest request);
  $async.Future<$2.StartDeviceLoginResponse> startDeviceLogin(
      $pb.ServerContext ctx, $2.StartDeviceLoginRequest request);
  $async.Future<$2.PollDeviceLoginResponse> pollDeviceLogin(
      $pb.ServerContext ctx, $2.PollDeviceLoginRequest request);
  $async.Future<$2.GetDeviceLoginResponse> getDeviceLogin(
      $pb.ServerContext ctx, $2.GetDeviceLoginRequest request);
  $async.Future<$2.ApproveDeviceLoginResponse> approveDeviceLogin(
      $pb.ServerContext ctx, $2.ApproveDeviceLoginRequest request);
  $async.Future<$2.ListDeviceAccountsResponse> listDeviceAccounts(
      $pb.ServerContext ctx, $2.ListDeviceAccountsRequest request);
  $async.Future<$2.AuthResponse> switchAccount(
      $pb.ServerContext ctx, $2.SwitchAccountRequest request);
  $async.Future<$2.RemoveDeviceAccountResponse> removeDeviceAccount(
      $pb.ServerContext ctx, $2.RemoveDeviceAccountRequest request);
  $async.Future<$2.CreateWebHandoffResponse> createWebHandoff(
      $pb.ServerContext ctx, $2.CreateWebHandoffRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SignUp':
        return $2.SignUpRequest();
      case 'SignIn':
        return $2.SignInRequest();
      case 'RefreshToken':
        return $2.RefreshTokenRequest();
      case 'SignOut':
        return $2.SignOutRequest();
      case 'CheckHandle':
        return $2.CheckHandleRequest();
      case 'GetAuthCapabilities':
        return $2.GetAuthCapabilitiesRequest();
      case 'BeginPasskeyRegistration':
        return $2.BeginPasskeyRegistrationRequest();
      case 'FinishPasskeyRegistration':
        return $2.FinishPasskeyRegistrationRequest();
      case 'BeginPasskeySignIn':
        return $2.BeginPasskeySignInRequest();
      case 'FinishPasskeySignIn':
        return $2.FinishPasskeySignInRequest();
      case 'RequestEmailVerification':
        return $2.RequestEmailVerificationRequest();
      case 'VerifyEmail':
        return $2.VerifyEmailRequest();
      case 'RequestPasswordReset':
        return $2.RequestPasswordResetRequest();
      case 'ResetPassword':
        return $2.ResetPasswordRequest();
      case 'StartDeviceLogin':
        return $2.StartDeviceLoginRequest();
      case 'PollDeviceLogin':
        return $2.PollDeviceLoginRequest();
      case 'GetDeviceLogin':
        return $2.GetDeviceLoginRequest();
      case 'ApproveDeviceLogin':
        return $2.ApproveDeviceLoginRequest();
      case 'ListDeviceAccounts':
        return $2.ListDeviceAccountsRequest();
      case 'SwitchAccount':
        return $2.SwitchAccountRequest();
      case 'RemoveDeviceAccount':
        return $2.RemoveDeviceAccountRequest();
      case 'CreateWebHandoff':
        return $2.CreateWebHandoffRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SignUp':
        return signUp(ctx, request as $2.SignUpRequest);
      case 'SignIn':
        return signIn(ctx, request as $2.SignInRequest);
      case 'RefreshToken':
        return refreshToken(ctx, request as $2.RefreshTokenRequest);
      case 'SignOut':
        return signOut(ctx, request as $2.SignOutRequest);
      case 'CheckHandle':
        return checkHandle(ctx, request as $2.CheckHandleRequest);
      case 'GetAuthCapabilities':
        return getAuthCapabilities(
            ctx, request as $2.GetAuthCapabilitiesRequest);
      case 'BeginPasskeyRegistration':
        return beginPasskeyRegistration(
            ctx, request as $2.BeginPasskeyRegistrationRequest);
      case 'FinishPasskeyRegistration':
        return finishPasskeyRegistration(
            ctx, request as $2.FinishPasskeyRegistrationRequest);
      case 'BeginPasskeySignIn':
        return beginPasskeySignIn(ctx, request as $2.BeginPasskeySignInRequest);
      case 'FinishPasskeySignIn':
        return finishPasskeySignIn(
            ctx, request as $2.FinishPasskeySignInRequest);
      case 'RequestEmailVerification':
        return requestEmailVerification(
            ctx, request as $2.RequestEmailVerificationRequest);
      case 'VerifyEmail':
        return verifyEmail(ctx, request as $2.VerifyEmailRequest);
      case 'RequestPasswordReset':
        return requestPasswordReset(
            ctx, request as $2.RequestPasswordResetRequest);
      case 'ResetPassword':
        return resetPassword(ctx, request as $2.ResetPasswordRequest);
      case 'StartDeviceLogin':
        return startDeviceLogin(ctx, request as $2.StartDeviceLoginRequest);
      case 'PollDeviceLogin':
        return pollDeviceLogin(ctx, request as $2.PollDeviceLoginRequest);
      case 'GetDeviceLogin':
        return getDeviceLogin(ctx, request as $2.GetDeviceLoginRequest);
      case 'ApproveDeviceLogin':
        return approveDeviceLogin(ctx, request as $2.ApproveDeviceLoginRequest);
      case 'ListDeviceAccounts':
        return listDeviceAccounts(ctx, request as $2.ListDeviceAccountsRequest);
      case 'SwitchAccount':
        return switchAccount(ctx, request as $2.SwitchAccountRequest);
      case 'RemoveDeviceAccount':
        return removeDeviceAccount(
            ctx, request as $2.RemoveDeviceAccountRequest);
      case 'CreateWebHandoff':
        return createWebHandoff(ctx, request as $2.CreateWebHandoffRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => AuthServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AuthServiceBase$messageJson;
}

abstract class AccountServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetMeResponse> getMe(
      $pb.ServerContext ctx, $2.GetMeRequest request);
  $async.Future<$2.UpdateProfileResponse> updateProfile(
      $pb.ServerContext ctx, $2.UpdateProfileRequest request);
  $async.Future<$2.SetStatusResponse> setStatus(
      $pb.ServerContext ctx, $2.SetStatusRequest request);
  $async.Future<$2.GetSettingsResponse> getSettings(
      $pb.ServerContext ctx, $2.GetSettingsRequest request);
  $async.Future<$2.UpdateSettingsResponse> updateSettings(
      $pb.ServerContext ctx, $2.UpdateSettingsRequest request);
  $async.Future<$2.SetBirthdateResponse> setBirthdate(
      $pb.ServerContext ctx, $2.SetBirthdateRequest request);
  $async.Future<$2.ChangePasswordResponse> changePassword(
      $pb.ServerContext ctx, $2.ChangePasswordRequest request);
  $async.Future<$2.ChangeEmailResponse> changeEmail(
      $pb.ServerContext ctx, $2.ChangeEmailRequest request);
  $async.Future<$2.ListSessionsResponse> listSessions(
      $pb.ServerContext ctx, $2.ListSessionsRequest request);
  $async.Future<$2.RevokeSessionResponse> revokeSession(
      $pb.ServerContext ctx, $2.RevokeSessionRequest request);
  $async.Future<$2.ListPasskeysResponse> listPasskeys(
      $pb.ServerContext ctx, $2.ListPasskeysRequest request);
  $async.Future<$2.DeletePasskeyResponse> deletePasskey(
      $pb.ServerContext ctx, $2.DeletePasskeyRequest request);
  $async.Future<$2.BeginTotpSetupResponse> beginTotpSetup(
      $pb.ServerContext ctx, $2.BeginTotpSetupRequest request);
  $async.Future<$2.EnableTotpResponse> enableTotp(
      $pb.ServerContext ctx, $2.EnableTotpRequest request);
  $async.Future<$2.DisableTotpResponse> disableTotp(
      $pb.ServerContext ctx, $2.DisableTotpRequest request);
  $async.Future<$2.ListSecurityEventsResponse> listSecurityEvents(
      $pb.ServerContext ctx, $2.ListSecurityEventsRequest request);
  $async.Future<$2.RequestAccountDeletionResponse> requestAccountDeletion(
      $pb.ServerContext ctx, $2.RequestAccountDeletionRequest request);
  $async.Future<$2.CancelAccountDeletionResponse> cancelAccountDeletion(
      $pb.ServerContext ctx, $2.CancelAccountDeletionRequest request);
  $async.Future<$2.RequestDataExportResponse> requestDataExport(
      $pb.ServerContext ctx, $2.RequestDataExportRequest request);
  $async.Future<$2.ListConnectionsResponse> listConnections(
      $pb.ServerContext ctx, $2.ListConnectionsRequest request);
  $async.Future<$2.BeginConnectionResponse> beginConnection(
      $pb.ServerContext ctx, $2.BeginConnectionRequest request);
  $async.Future<$2.FinishConnectionResponse> finishConnection(
      $pb.ServerContext ctx, $2.FinishConnectionRequest request);
  $async.Future<$2.DeleteConnectionResponse> deleteConnection(
      $pb.ServerContext ctx, $2.DeleteConnectionRequest request);
  $async.Future<$2.UpdateProfileExtrasResponse> updateProfileExtras(
      $pb.ServerContext ctx, $2.UpdateProfileExtrasRequest request);
  $async.Future<$2.PinSongResponse> pinSong(
      $pb.ServerContext ctx, $2.PinSongRequest request);
  $async.Future<$2.RecheckProfileLinksResponse> recheckProfileLinks(
      $pb.ServerContext ctx, $2.RecheckProfileLinksRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetMe':
        return $2.GetMeRequest();
      case 'UpdateProfile':
        return $2.UpdateProfileRequest();
      case 'SetStatus':
        return $2.SetStatusRequest();
      case 'GetSettings':
        return $2.GetSettingsRequest();
      case 'UpdateSettings':
        return $2.UpdateSettingsRequest();
      case 'SetBirthdate':
        return $2.SetBirthdateRequest();
      case 'ChangePassword':
        return $2.ChangePasswordRequest();
      case 'ChangeEmail':
        return $2.ChangeEmailRequest();
      case 'ListSessions':
        return $2.ListSessionsRequest();
      case 'RevokeSession':
        return $2.RevokeSessionRequest();
      case 'ListPasskeys':
        return $2.ListPasskeysRequest();
      case 'DeletePasskey':
        return $2.DeletePasskeyRequest();
      case 'BeginTotpSetup':
        return $2.BeginTotpSetupRequest();
      case 'EnableTotp':
        return $2.EnableTotpRequest();
      case 'DisableTotp':
        return $2.DisableTotpRequest();
      case 'ListSecurityEvents':
        return $2.ListSecurityEventsRequest();
      case 'RequestAccountDeletion':
        return $2.RequestAccountDeletionRequest();
      case 'CancelAccountDeletion':
        return $2.CancelAccountDeletionRequest();
      case 'RequestDataExport':
        return $2.RequestDataExportRequest();
      case 'ListConnections':
        return $2.ListConnectionsRequest();
      case 'BeginConnection':
        return $2.BeginConnectionRequest();
      case 'FinishConnection':
        return $2.FinishConnectionRequest();
      case 'DeleteConnection':
        return $2.DeleteConnectionRequest();
      case 'UpdateProfileExtras':
        return $2.UpdateProfileExtrasRequest();
      case 'PinSong':
        return $2.PinSongRequest();
      case 'RecheckProfileLinks':
        return $2.RecheckProfileLinksRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetMe':
        return getMe(ctx, request as $2.GetMeRequest);
      case 'UpdateProfile':
        return updateProfile(ctx, request as $2.UpdateProfileRequest);
      case 'SetStatus':
        return setStatus(ctx, request as $2.SetStatusRequest);
      case 'GetSettings':
        return getSettings(ctx, request as $2.GetSettingsRequest);
      case 'UpdateSettings':
        return updateSettings(ctx, request as $2.UpdateSettingsRequest);
      case 'SetBirthdate':
        return setBirthdate(ctx, request as $2.SetBirthdateRequest);
      case 'ChangePassword':
        return changePassword(ctx, request as $2.ChangePasswordRequest);
      case 'ChangeEmail':
        return changeEmail(ctx, request as $2.ChangeEmailRequest);
      case 'ListSessions':
        return listSessions(ctx, request as $2.ListSessionsRequest);
      case 'RevokeSession':
        return revokeSession(ctx, request as $2.RevokeSessionRequest);
      case 'ListPasskeys':
        return listPasskeys(ctx, request as $2.ListPasskeysRequest);
      case 'DeletePasskey':
        return deletePasskey(ctx, request as $2.DeletePasskeyRequest);
      case 'BeginTotpSetup':
        return beginTotpSetup(ctx, request as $2.BeginTotpSetupRequest);
      case 'EnableTotp':
        return enableTotp(ctx, request as $2.EnableTotpRequest);
      case 'DisableTotp':
        return disableTotp(ctx, request as $2.DisableTotpRequest);
      case 'ListSecurityEvents':
        return listSecurityEvents(ctx, request as $2.ListSecurityEventsRequest);
      case 'RequestAccountDeletion':
        return requestAccountDeletion(
            ctx, request as $2.RequestAccountDeletionRequest);
      case 'CancelAccountDeletion':
        return cancelAccountDeletion(
            ctx, request as $2.CancelAccountDeletionRequest);
      case 'RequestDataExport':
        return requestDataExport(ctx, request as $2.RequestDataExportRequest);
      case 'ListConnections':
        return listConnections(ctx, request as $2.ListConnectionsRequest);
      case 'BeginConnection':
        return beginConnection(ctx, request as $2.BeginConnectionRequest);
      case 'FinishConnection':
        return finishConnection(ctx, request as $2.FinishConnectionRequest);
      case 'DeleteConnection':
        return deleteConnection(ctx, request as $2.DeleteConnectionRequest);
      case 'UpdateProfileExtras':
        return updateProfileExtras(
            ctx, request as $2.UpdateProfileExtrasRequest);
      case 'PinSong':
        return pinSong(ctx, request as $2.PinSongRequest);
      case 'RecheckProfileLinks':
        return recheckProfileLinks(
            ctx, request as $2.RecheckProfileLinksRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => AccountServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AccountServiceBase$messageJson;
}

abstract class ProfileServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetProfileResponse> getProfile(
      $pb.ServerContext ctx, $2.GetProfileRequest request);
  $async.Future<$2.BatchGetUsersResponse> batchGetUsers(
      $pb.ServerContext ctx, $2.BatchGetUsersRequest request);
  $async.Future<$2.SearchUsersResponse> searchUsers(
      $pb.ServerContext ctx, $2.SearchUsersRequest request);
  $async.Future<$2.RecordProfileViewResponse> recordProfileView(
      $pb.ServerContext ctx, $2.RecordProfileViewRequest request);
  $async.Future<$2.GetProfileViewsResponse> getProfileViews(
      $pb.ServerContext ctx, $2.GetProfileViewsRequest request);
  $async.Future<$2.ListProfilePromptsResponse> listProfilePrompts(
      $pb.ServerContext ctx, $2.ListProfilePromptsRequest request);
  $async.Future<$2.SuggestProfileTagsResponse> suggestProfileTags(
      $pb.ServerContext ctx, $2.SuggestProfileTagsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetProfile':
        return $2.GetProfileRequest();
      case 'BatchGetUsers':
        return $2.BatchGetUsersRequest();
      case 'SearchUsers':
        return $2.SearchUsersRequest();
      case 'RecordProfileView':
        return $2.RecordProfileViewRequest();
      case 'GetProfileViews':
        return $2.GetProfileViewsRequest();
      case 'ListProfilePrompts':
        return $2.ListProfilePromptsRequest();
      case 'SuggestProfileTags':
        return $2.SuggestProfileTagsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetProfile':
        return getProfile(ctx, request as $2.GetProfileRequest);
      case 'BatchGetUsers':
        return batchGetUsers(ctx, request as $2.BatchGetUsersRequest);
      case 'SearchUsers':
        return searchUsers(ctx, request as $2.SearchUsersRequest);
      case 'RecordProfileView':
        return recordProfileView(ctx, request as $2.RecordProfileViewRequest);
      case 'GetProfileViews':
        return getProfileViews(ctx, request as $2.GetProfileViewsRequest);
      case 'ListProfilePrompts':
        return listProfilePrompts(ctx, request as $2.ListProfilePromptsRequest);
      case 'SuggestProfileTags':
        return suggestProfileTags(ctx, request as $2.SuggestProfileTagsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ProfileServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ProfileServiceBase$messageJson;
}
