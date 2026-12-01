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

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $0;

import '../../common/v1/common.pb.dart' as $1;
import 'identity.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'identity.pbenum.dart';

/// The device and app a request comes from; stored with the session and shown
/// in the session list and the security log.
class ClientInfo extends $pb.GeneratedMessage {
  factory ClientInfo({
    $1.Platform? platform,
    $core.String? deviceName,
    $core.String? appVersion,
    $core.String? deviceId,
    $core.String? locale,
    $core.String? timeZone,
  }) {
    final result = ClientInfo._();
    if (platform != null) result.platform = platform;
    if (deviceName != null) result.deviceName = deviceName;
    if (appVersion != null) result.appVersion = appVersion;
    if (deviceId != null) result.deviceId = deviceId;
    if (locale != null) result.locale = locale;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  ClientInfo._();

  factory ClientInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClientInfo()..mergeFromBuffer(data, registry);
  factory ClientInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClientInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClientInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ClientInfo.$_createMessage)
    ..aE<$1.Platform>(1, _omitFieldNames ? '' : 'platform',
        enumValues: $1.Platform.values)
    ..aOS(2, _omitFieldNames ? '' : 'deviceName')
    ..aOS(3, _omitFieldNames ? '' : 'appVersion')
    ..aOS(4, _omitFieldNames ? '' : 'deviceId')
    ..aOS(5, _omitFieldNames ? '' : 'locale')
    ..aOS(6, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClientInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClientInfo copyWith(void Function(ClientInfo) updates) =>
      super.copyWith((message) => updates(message as ClientInfo)) as ClientInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClientInfo() / ClientInfo.new instead')
  static ClientInfo create() => ClientInfo._();
  static $pb.GeneratedMessage $_createMessage() => ClientInfo._();
  @$core.override
  ClientInfo createEmptyInstance() => ClientInfo._();
  @$core.pragma('dart2js:noInline')
  static ClientInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClientInfo>(ClientInfo.$_createMessage);
  static ClientInfo? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Platform get platform => $_getN(0);
  @$pb.TagNumber(1)
  set platform($1.Platform value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlatform() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlatform() => $_clearField(1);

  /// Human readable device name, e.g. "Pixel 10" or "Chrome on macOS".
  @$pb.TagNumber(2)
  $core.String get deviceName => $_getSZ(1);
  @$pb.TagNumber(2)
  set deviceName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDeviceName() => $_has(1);
  @$pb.TagNumber(2)
  void clearDeviceName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get appVersion => $_getSZ(2);
  @$pb.TagNumber(3)
  set appVersion($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAppVersion() => $_has(2);
  @$pb.TagNumber(3)
  void clearAppVersion() => $_clearField(3);

  /// Stable per-install identifier used to de-duplicate sessions.
  @$pb.TagNumber(4)
  $core.String get deviceId => $_getSZ(3);
  @$pb.TagNumber(4)
  set deviceId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDeviceId() => $_has(3);
  @$pb.TagNumber(4)
  void clearDeviceId() => $_clearField(4);

  /// BCP 47 language tag preferred by the device.
  @$pb.TagNumber(5)
  $core.String get locale => $_getSZ(4);
  @$pb.TagNumber(5)
  set locale($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLocale() => $_has(4);
  @$pb.TagNumber(5)
  void clearLocale() => $_clearField(5);

  /// IANA time zone, e.g. "Asia/Tokyo".
  @$pb.TagNumber(6)
  $core.String get timeZone => $_getSZ(5);
  @$pb.TagNumber(6)
  set timeZone($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTimeZone() => $_has(5);
  @$pb.TagNumber(6)
  void clearTimeZone() => $_clearField(6);
}

class SignUpRequest extends $pb.GeneratedMessage {
  factory SignUpRequest({
    $core.String? email,
    $core.String? password,
    $core.String? handle,
    $core.String? displayName,
    $core.String? birthdate,
    ClientInfo? client,
    $core.String? inviteCode,
    $core.bool? acceptTerms,
    $core.bool? addAccount,
  }) {
    final result = SignUpRequest._();
    if (email != null) result.email = email;
    if (password != null) result.password = password;
    if (handle != null) result.handle = handle;
    if (displayName != null) result.displayName = displayName;
    if (birthdate != null) result.birthdate = birthdate;
    if (client != null) result.client = client;
    if (inviteCode != null) result.inviteCode = inviteCode;
    if (acceptTerms != null) result.acceptTerms = acceptTerms;
    if (addAccount != null) result.addAccount = addAccount;
    return result;
  }

  SignUpRequest._();

  factory SignUpRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignUpRequest()..mergeFromBuffer(data, registry);
  factory SignUpRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignUpRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SignUpRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SignUpRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'email')
    ..aOS(2, _omitFieldNames ? '' : 'password')
    ..aOS(3, _omitFieldNames ? '' : 'handle')
    ..aOS(4, _omitFieldNames ? '' : 'displayName')
    ..aOS(5, _omitFieldNames ? '' : 'birthdate')
    ..aOM<ClientInfo>(6, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'inviteCode')
    ..aOB(8, _omitFieldNames ? '' : 'acceptTerms')
    ..aOB(9, _omitFieldNames ? '' : 'addAccount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignUpRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignUpRequest copyWith(void Function(SignUpRequest) updates) =>
      super.copyWith((message) => updates(message as SignUpRequest))
          as SignUpRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SignUpRequest() / SignUpRequest.new instead')
  static SignUpRequest create() => SignUpRequest._();
  static $pb.GeneratedMessage $_createMessage() => SignUpRequest._();
  @$core.override
  SignUpRequest createEmptyInstance() => SignUpRequest._();
  @$core.pragma('dart2js:noInline')
  static SignUpRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SignUpRequest>(
          SignUpRequest.$_createMessage);
  static SignUpRequest? _defaultInstance;

  /// A mailbox the account can receive mail at; verified later with
  /// `RequestEmailVerification`.
  @$pb.TagNumber(1)
  $core.String get email => $_getSZ(0);
  @$pb.TagNumber(1)
  set email($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmail() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmail() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get password => $_getSZ(1);
  @$pb.TagNumber(2)
  set password($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearPassword() => $_clearField(2);

  /// 3-24 characters of a-z, 0-9, `_` and `-`, case-insensitive; see
  /// `CheckHandle`.
  @$pb.TagNumber(3)
  $core.String get handle => $_getSZ(2);
  @$pb.TagNumber(3)
  set handle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHandle() => $_has(2);
  @$pb.TagNumber(3)
  void clearHandle() => $_clearField(3);

  /// 1-40 characters.
  @$pb.TagNumber(4)
  $core.String get displayName => $_getSZ(3);
  @$pb.TagNumber(4)
  set displayName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDisplayName() => $_has(3);
  @$pb.TagNumber(4)
  void clearDisplayName() => $_clearField(4);

  /// ISO date (YYYY-MM-DD). Used for the minimum-age check.
  @$pb.TagNumber(5)
  $core.String get birthdate => $_getSZ(4);
  @$pb.TagNumber(5)
  set birthdate($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBirthdate() => $_has(4);
  @$pb.TagNumber(5)
  void clearBirthdate() => $_clearField(5);

  @$pb.TagNumber(6)
  ClientInfo get client => $_getN(5);
  @$pb.TagNumber(6)
  set client(ClientInfo value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasClient() => $_has(5);
  @$pb.TagNumber(6)
  void clearClient() => $_clearField(6);
  @$pb.TagNumber(6)
  ClientInfo ensureClient() => $_ensure(5);

  /// Optional invite code; the inviter gets an "intro" and a friend suggestion.
  @$pb.TagNumber(7)
  $core.String get inviteCode => $_getSZ(6);
  @$pb.TagNumber(7)
  set inviteCode($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasInviteCode() => $_has(6);
  @$pb.TagNumber(7)
  void clearInviteCode() => $_clearField(7);

  /// The user accepted the terms of service and community rules.
  @$pb.TagNumber(8)
  $core.bool get acceptTerms => $_getBF(7);
  @$pb.TagNumber(8)
  set acceptTerms($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAcceptTerms() => $_has(7);
  @$pb.TagNumber(8)
  void clearAcceptTerms() => $_clearField(8);

  /// Keep the account that is signed in on this device (parked) and add the
  /// new one beside it, instead of replacing it.
  @$pb.TagNumber(9)
  $core.bool get addAccount => $_getBF(8);
  @$pb.TagNumber(9)
  set addAccount($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAddAccount() => $_has(8);
  @$pb.TagNumber(9)
  void clearAddAccount() => $_clearField(9);
}

class SignInRequest extends $pb.GeneratedMessage {
  factory SignInRequest({
    $core.String? identifier,
    $core.String? password,
    $core.String? totpCode,
    ClientInfo? client,
    $core.bool? addAccount,
  }) {
    final result = SignInRequest._();
    if (identifier != null) result.identifier = identifier;
    if (password != null) result.password = password;
    if (totpCode != null) result.totpCode = totpCode;
    if (client != null) result.client = client;
    if (addAccount != null) result.addAccount = addAccount;
    return result;
  }

  SignInRequest._();

  factory SignInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignInRequest()..mergeFromBuffer(data, registry);
  factory SignInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignInRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SignInRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SignInRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'identifier')
    ..aOS(2, _omitFieldNames ? '' : 'password')
    ..aOS(3, _omitFieldNames ? '' : 'totpCode')
    ..aOM<ClientInfo>(4, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'addAccount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignInRequest copyWith(void Function(SignInRequest) updates) =>
      super.copyWith((message) => updates(message as SignInRequest))
          as SignInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SignInRequest() / SignInRequest.new instead')
  static SignInRequest create() => SignInRequest._();
  static $pb.GeneratedMessage $_createMessage() => SignInRequest._();
  @$core.override
  SignInRequest createEmptyInstance() => SignInRequest._();
  @$core.pragma('dart2js:noInline')
  static SignInRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SignInRequest>(
          SignInRequest.$_createMessage);
  static SignInRequest? _defaultInstance;

  /// Email address or handle.
  @$pb.TagNumber(1)
  $core.String get identifier => $_getSZ(0);
  @$pb.TagNumber(1)
  set identifier($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIdentifier() => $_has(0);
  @$pb.TagNumber(1)
  void clearIdentifier() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get password => $_getSZ(1);
  @$pb.TagNumber(2)
  set password($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearPassword() => $_clearField(2);

  /// Required when the account has TOTP enabled and `mfa_required` was returned.
  @$pb.TagNumber(3)
  $core.String get totpCode => $_getSZ(2);
  @$pb.TagNumber(3)
  set totpCode($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotpCode() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotpCode() => $_clearField(3);

  @$pb.TagNumber(4)
  ClientInfo get client => $_getN(3);
  @$pb.TagNumber(4)
  set client(ClientInfo value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasClient() => $_has(3);
  @$pb.TagNumber(4)
  void clearClient() => $_clearField(4);
  @$pb.TagNumber(4)
  ClientInfo ensureClient() => $_ensure(3);

  /// See SignUpRequest.add_account.
  @$pb.TagNumber(5)
  $core.bool get addAccount => $_getBF(4);
  @$pb.TagNumber(5)
  set addAccount($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAddAccount() => $_has(4);
  @$pb.TagNumber(5)
  void clearAddAccount() => $_clearField(5);
}

/// A new session, or the request for a second factor. The tokens are empty
/// while `mfa_required` is set.
class AuthResponse extends $pb.GeneratedMessage {
  factory AuthResponse({
    $core.String? accessToken,
    $core.String? refreshToken,
    $0.Timestamp? accessTokenExpiresAt,
    Me? me,
    $core.bool? mfaRequired,
    $core.String? sessionId,
  }) {
    final result = AuthResponse._();
    if (accessToken != null) result.accessToken = accessToken;
    if (refreshToken != null) result.refreshToken = refreshToken;
    if (accessTokenExpiresAt != null)
      result.accessTokenExpiresAt = accessTokenExpiresAt;
    if (me != null) result.me = me;
    if (mfaRequired != null) result.mfaRequired = mfaRequired;
    if (sessionId != null) result.sessionId = sessionId;
    return result;
  }

  AuthResponse._();

  factory AuthResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthResponse()..mergeFromBuffer(data, registry);
  factory AuthResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuthResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: AuthResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'accessToken')
    ..aOS(2, _omitFieldNames ? '' : 'refreshToken')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'accessTokenExpiresAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<Me>(4, _omitFieldNames ? '' : 'me', subBuilder: Me.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'mfaRequired')
    ..aOS(6, _omitFieldNames ? '' : 'sessionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthResponse copyWith(void Function(AuthResponse) updates) =>
      super.copyWith((message) => updates(message as AuthResponse))
          as AuthResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AuthResponse() / AuthResponse.new instead')
  static AuthResponse create() => AuthResponse._();
  static $pb.GeneratedMessage $_createMessage() => AuthResponse._();
  @$core.override
  AuthResponse createEmptyInstance() => AuthResponse._();
  @$core.pragma('dart2js:noInline')
  static AuthResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AuthResponse>(
          AuthResponse.$_createMessage);
  static AuthResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get accessToken => $_getSZ(0);
  @$pb.TagNumber(1)
  set accessToken($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAccessToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccessToken() => $_clearField(1);

  /// Empty for web clients (stored in an HttpOnly cookie instead).
  @$pb.TagNumber(2)
  $core.String get refreshToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set refreshToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRefreshToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearRefreshToken() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get accessTokenExpiresAt => $_getN(2);
  @$pb.TagNumber(3)
  set accessTokenExpiresAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAccessTokenExpiresAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearAccessTokenExpiresAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureAccessTokenExpiresAt() => $_ensure(2);

  @$pb.TagNumber(4)
  Me get me => $_getN(3);
  @$pb.TagNumber(4)
  set me(Me value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasMe() => $_has(3);
  @$pb.TagNumber(4)
  void clearMe() => $_clearField(4);
  @$pb.TagNumber(4)
  Me ensureMe() => $_ensure(3);

  /// Set instead of tokens when a second factor is needed.
  @$pb.TagNumber(5)
  $core.bool get mfaRequired => $_getBF(4);
  @$pb.TagNumber(5)
  set mfaRequired($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMfaRequired() => $_has(4);
  @$pb.TagNumber(5)
  void clearMfaRequired() => $_clearField(5);

  /// Names the session in `ListSessions` and `RevokeSession`.
  @$pb.TagNumber(6)
  $core.String get sessionId => $_getSZ(5);
  @$pb.TagNumber(6)
  set sessionId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSessionId() => $_has(5);
  @$pb.TagNumber(6)
  void clearSessionId() => $_clearField(6);
}

class RefreshTokenRequest extends $pb.GeneratedMessage {
  factory RefreshTokenRequest({
    $core.String? refreshToken,
  }) {
    final result = RefreshTokenRequest._();
    if (refreshToken != null) result.refreshToken = refreshToken;
    return result;
  }

  RefreshTokenRequest._();

  factory RefreshTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshTokenRequest()..mergeFromBuffer(data, registry);
  factory RefreshTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RefreshTokenRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RefreshTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'refreshToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshTokenRequest copyWith(void Function(RefreshTokenRequest) updates) =>
      super.copyWith((message) => updates(message as RefreshTokenRequest))
          as RefreshTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RefreshTokenRequest() / RefreshTokenRequest.new instead')
  static RefreshTokenRequest create() => RefreshTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => RefreshTokenRequest._();
  @$core.override
  RefreshTokenRequest createEmptyInstance() => RefreshTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static RefreshTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RefreshTokenRequest>(
          RefreshTokenRequest.$_createMessage);
  static RefreshTokenRequest? _defaultInstance;

  /// Empty for web clients (cookie is used).
  @$pb.TagNumber(1)
  $core.String get refreshToken => $_getSZ(0);
  @$pb.TagNumber(1)
  set refreshToken($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRefreshToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearRefreshToken() => $_clearField(1);
}

class SignOutRequest extends $pb.GeneratedMessage {
  factory SignOutRequest({
    $core.bool? allSessions,
    $core.bool? allAccountsOnDevice,
    $core.Iterable<$core.String>? parkedRefreshTokens,
  }) {
    final result = SignOutRequest._();
    if (allSessions != null) result.allSessions = allSessions;
    if (allAccountsOnDevice != null)
      result.allAccountsOnDevice = allAccountsOnDevice;
    if (parkedRefreshTokens != null)
      result.parkedRefreshTokens.addAll(parkedRefreshTokens);
    return result;
  }

  SignOutRequest._();

  factory SignOutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignOutRequest()..mergeFromBuffer(data, registry);
  factory SignOutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignOutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SignOutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SignOutRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'allSessions')
    ..aOB(2, _omitFieldNames ? '' : 'allAccountsOnDevice')
    ..pPS(3, _omitFieldNames ? '' : 'parkedRefreshTokens')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignOutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignOutRequest copyWith(void Function(SignOutRequest) updates) =>
      super.copyWith((message) => updates(message as SignOutRequest))
          as SignOutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SignOutRequest() / SignOutRequest.new instead')
  static SignOutRequest create() => SignOutRequest._();
  static $pb.GeneratedMessage $_createMessage() => SignOutRequest._();
  @$core.override
  SignOutRequest createEmptyInstance() => SignOutRequest._();
  @$core.pragma('dart2js:noInline')
  static SignOutRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SignOutRequest>(
          SignOutRequest.$_createMessage);
  static SignOutRequest? _defaultInstance;

  /// Also revoke every other session of this account.
  @$pb.TagNumber(1)
  $core.bool get allSessions => $_getBF(0);
  @$pb.TagNumber(1)
  set allSessions($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAllSessions() => $_has(0);
  @$pb.TagNumber(1)
  void clearAllSessions() => $_clearField(1);

  /// Sign every account on this device out (a shared computer): the active
  /// one and the parked ones. Web: both refresh cookies are read and cleared.
  @$pb.TagNumber(2)
  $core.bool get allAccountsOnDevice => $_getBF(1);
  @$pb.TagNumber(2)
  set allAccountsOnDevice($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAllAccountsOnDevice() => $_has(1);
  @$pb.TagNumber(2)
  void clearAllAccountsOnDevice() => $_clearField(2);

  /// Native clients with `all_accounts_on_device`: the parked accounts'
  /// refresh tokens they hold.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get parkedRefreshTokens => $_getList(2);
}

class SignOutResponse extends $pb.GeneratedMessage {
  factory SignOutResponse() => SignOutResponse._();

  SignOutResponse._();

  factory SignOutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignOutResponse()..mergeFromBuffer(data, registry);
  factory SignOutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SignOutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SignOutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SignOutResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignOutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SignOutResponse copyWith(void Function(SignOutResponse) updates) =>
      super.copyWith((message) => updates(message as SignOutResponse))
          as SignOutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SignOutResponse() / SignOutResponse.new instead')
  static SignOutResponse create() => SignOutResponse._();
  static $pb.GeneratedMessage $_createMessage() => SignOutResponse._();
  @$core.override
  SignOutResponse createEmptyInstance() => SignOutResponse._();
  @$core.pragma('dart2js:noInline')
  static SignOutResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SignOutResponse>(
          SignOutResponse.$_createMessage);
  static SignOutResponse? _defaultInstance;
}

class CheckHandleRequest extends $pb.GeneratedMessage {
  factory CheckHandleRequest({
    $core.String? handle,
  }) {
    final result = CheckHandleRequest._();
    if (handle != null) result.handle = handle;
    return result;
  }

  CheckHandleRequest._();

  factory CheckHandleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleRequest()..mergeFromBuffer(data, registry);
  factory CheckHandleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckHandleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CheckHandleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleRequest copyWith(void Function(CheckHandleRequest) updates) =>
      super.copyWith((message) => updates(message as CheckHandleRequest))
          as CheckHandleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckHandleRequest() / CheckHandleRequest.new instead')
  static CheckHandleRequest create() => CheckHandleRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckHandleRequest._();
  @$core.override
  CheckHandleRequest createEmptyInstance() => CheckHandleRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckHandleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckHandleRequest>(
          CheckHandleRequest.$_createMessage);
  static CheckHandleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);
}

/// Whether a handle can be taken. `reason` says why not.
class CheckHandleResponse extends $pb.GeneratedMessage {
  factory CheckHandleResponse({
    $core.bool? available,
    $core.String? normalized,
    $core.String? reason,
  }) {
    final result = CheckHandleResponse._();
    if (available != null) result.available = available;
    if (normalized != null) result.normalized = normalized;
    if (reason != null) result.reason = reason;
    return result;
  }

  CheckHandleResponse._();

  factory CheckHandleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleResponse()..mergeFromBuffer(data, registry);
  factory CheckHandleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckHandleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CheckHandleResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'available')
    ..aOS(2, _omitFieldNames ? '' : 'normalized')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleResponse copyWith(void Function(CheckHandleResponse) updates) =>
      super.copyWith((message) => updates(message as CheckHandleResponse))
          as CheckHandleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CheckHandleResponse() / CheckHandleResponse.new instead')
  static CheckHandleResponse create() => CheckHandleResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckHandleResponse._();
  @$core.override
  CheckHandleResponse createEmptyInstance() => CheckHandleResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckHandleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckHandleResponse>(
          CheckHandleResponse.$_createMessage);
  static CheckHandleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get available => $_getBF(0);
  @$pb.TagNumber(1)
  set available($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearAvailable() => $_clearField(1);

  /// Normalized form the server would store.
  @$pb.TagNumber(2)
  $core.String get normalized => $_getSZ(1);
  @$pb.TagNumber(2)
  set normalized($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNormalized() => $_has(1);
  @$pb.TagNumber(2)
  void clearNormalized() => $_clearField(2);

  /// INVALID_FORMAT | TAKEN | RESERVED when not available. RESERVED covers
  /// the reserved words and anything that passes for Tokuly or its staff once
  /// look-alike characters are folded (`t0kuly`, `tokuly_official`, `adm1n`).
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

/// Ways of signing in this server supports.
class AuthCapabilities extends $pb.GeneratedMessage {
  factory AuthCapabilities({
    $core.bool? passkeysAvailable,
  }) {
    final result = AuthCapabilities._();
    if (passkeysAvailable != null) result.passkeysAvailable = passkeysAvailable;
    return result;
  }

  AuthCapabilities._();

  factory AuthCapabilities.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthCapabilities()..mergeFromBuffer(data, registry);
  factory AuthCapabilities.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthCapabilities()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuthCapabilities',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: AuthCapabilities.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'passkeysAvailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthCapabilities clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthCapabilities copyWith(void Function(AuthCapabilities) updates) =>
      super.copyWith((message) => updates(message as AuthCapabilities))
          as AuthCapabilities;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AuthCapabilities() / AuthCapabilities.new instead')
  static AuthCapabilities create() => AuthCapabilities._();
  static $pb.GeneratedMessage $_createMessage() => AuthCapabilities._();
  @$core.override
  AuthCapabilities createEmptyInstance() => AuthCapabilities._();
  @$core.pragma('dart2js:noInline')
  static AuthCapabilities getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AuthCapabilities>(
          AuthCapabilities.$_createMessage);
  static AuthCapabilities? _defaultInstance;

  /// Passkeys can be registered and used. False when the server is reached by
  /// an IP address (`TOKULY_PUBLIC_URL=http://192.168.1.10`): WebAuthn needs
  /// a domain name (localhost counts as one).
  @$pb.TagNumber(1)
  $core.bool get passkeysAvailable => $_getBF(0);
  @$pb.TagNumber(1)
  set passkeysAvailable($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPasskeysAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearPasskeysAvailable() => $_clearField(1);
}

class GetAuthCapabilitiesRequest extends $pb.GeneratedMessage {
  factory GetAuthCapabilitiesRequest() => GetAuthCapabilitiesRequest._();

  GetAuthCapabilitiesRequest._();

  factory GetAuthCapabilitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAuthCapabilitiesRequest()..mergeFromBuffer(data, registry);
  factory GetAuthCapabilitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAuthCapabilitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAuthCapabilitiesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetAuthCapabilitiesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAuthCapabilitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAuthCapabilitiesRequest copyWith(
          void Function(GetAuthCapabilitiesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetAuthCapabilitiesRequest))
          as GetAuthCapabilitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAuthCapabilitiesRequest() / GetAuthCapabilitiesRequest.new instead')
  static GetAuthCapabilitiesRequest create() => GetAuthCapabilitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAuthCapabilitiesRequest._();
  @$core.override
  GetAuthCapabilitiesRequest createEmptyInstance() =>
      GetAuthCapabilitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAuthCapabilitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAuthCapabilitiesRequest>(
          GetAuthCapabilitiesRequest.$_createMessage);
  static GetAuthCapabilitiesRequest? _defaultInstance;
}

class GetAuthCapabilitiesResponse extends $pb.GeneratedMessage {
  factory GetAuthCapabilitiesResponse({
    AuthCapabilities? capabilities,
  }) {
    final result = GetAuthCapabilitiesResponse._();
    if (capabilities != null) result.capabilities = capabilities;
    return result;
  }

  GetAuthCapabilitiesResponse._();

  factory GetAuthCapabilitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAuthCapabilitiesResponse()..mergeFromBuffer(data, registry);
  factory GetAuthCapabilitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAuthCapabilitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAuthCapabilitiesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetAuthCapabilitiesResponse.$_createMessage)
    ..aOM<AuthCapabilities>(1, _omitFieldNames ? '' : 'capabilities',
        subBuilder: AuthCapabilities.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAuthCapabilitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAuthCapabilitiesResponse copyWith(
          void Function(GetAuthCapabilitiesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetAuthCapabilitiesResponse))
          as GetAuthCapabilitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAuthCapabilitiesResponse() / GetAuthCapabilitiesResponse.new instead')
  static GetAuthCapabilitiesResponse create() =>
      GetAuthCapabilitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAuthCapabilitiesResponse._();
  @$core.override
  GetAuthCapabilitiesResponse createEmptyInstance() =>
      GetAuthCapabilitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAuthCapabilitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAuthCapabilitiesResponse>(
          GetAuthCapabilitiesResponse.$_createMessage);
  static GetAuthCapabilitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AuthCapabilities get capabilities => $_getN(0);
  @$pb.TagNumber(1)
  set capabilities(AuthCapabilities value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCapabilities() => $_has(0);
  @$pb.TagNumber(1)
  void clearCapabilities() => $_clearField(1);
  @$pb.TagNumber(1)
  AuthCapabilities ensureCapabilities() => $_ensure(0);
}

class BeginPasskeyRegistrationRequest extends $pb.GeneratedMessage {
  factory BeginPasskeyRegistrationRequest({
    $core.String? name,
    $core.String? currentPassword,
  }) {
    final result = BeginPasskeyRegistrationRequest._();
    if (name != null) result.name = name;
    if (currentPassword != null) result.currentPassword = currentPassword;
    return result;
  }

  BeginPasskeyRegistrationRequest._();

  factory BeginPasskeyRegistrationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeyRegistrationRequest()..mergeFromBuffer(data, registry);
  factory BeginPasskeyRegistrationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeyRegistrationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginPasskeyRegistrationRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginPasskeyRegistrationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'currentPassword')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeyRegistrationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeyRegistrationRequest copyWith(
          void Function(BeginPasskeyRegistrationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as BeginPasskeyRegistrationRequest))
          as BeginPasskeyRegistrationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginPasskeyRegistrationRequest() / BeginPasskeyRegistrationRequest.new instead')
  static BeginPasskeyRegistrationRequest create() =>
      BeginPasskeyRegistrationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      BeginPasskeyRegistrationRequest._();
  @$core.override
  BeginPasskeyRegistrationRequest createEmptyInstance() =>
      BeginPasskeyRegistrationRequest._();
  @$core.pragma('dart2js:noInline')
  static BeginPasskeyRegistrationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginPasskeyRegistrationRequest>(
          BeginPasskeyRegistrationRequest.$_createMessage);
  static BeginPasskeyRegistrationRequest? _defaultInstance;

  /// Label shown in the passkey list, e.g. "MacBook Touch ID".
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// The account password (ignored when the account has none). A new way to
  /// sign in is never added on the strength of a session alone.
  @$pb.TagNumber(2)
  $core.String get currentPassword => $_getSZ(1);
  @$pb.TagNumber(2)
  set currentPassword($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCurrentPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearCurrentPassword() => $_clearField(2);
}

class BeginPasskeyRegistrationResponse extends $pb.GeneratedMessage {
  factory BeginPasskeyRegistrationResponse({
    $core.String? challengeId,
    $core.String? optionsJson,
  }) {
    final result = BeginPasskeyRegistrationResponse._();
    if (challengeId != null) result.challengeId = challengeId;
    if (optionsJson != null) result.optionsJson = optionsJson;
    return result;
  }

  BeginPasskeyRegistrationResponse._();

  factory BeginPasskeyRegistrationResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeyRegistrationResponse()..mergeFromBuffer(data, registry);
  factory BeginPasskeyRegistrationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeyRegistrationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginPasskeyRegistrationResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginPasskeyRegistrationResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'challengeId')
    ..aOS(2, _omitFieldNames ? '' : 'optionsJson')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeyRegistrationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeyRegistrationResponse copyWith(
          void Function(BeginPasskeyRegistrationResponse) updates) =>
      super.copyWith(
              (message) => updates(message as BeginPasskeyRegistrationResponse))
          as BeginPasskeyRegistrationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginPasskeyRegistrationResponse() / BeginPasskeyRegistrationResponse.new instead')
  static BeginPasskeyRegistrationResponse create() =>
      BeginPasskeyRegistrationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      BeginPasskeyRegistrationResponse._();
  @$core.override
  BeginPasskeyRegistrationResponse createEmptyInstance() =>
      BeginPasskeyRegistrationResponse._();
  @$core.pragma('dart2js:noInline')
  static BeginPasskeyRegistrationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginPasskeyRegistrationResponse>(
          BeginPasskeyRegistrationResponse.$_createMessage);
  static BeginPasskeyRegistrationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get challengeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set challengeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChallengeId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChallengeId() => $_clearField(1);

  /// PublicKeyCredentialCreationOptions as JSON.
  @$pb.TagNumber(2)
  $core.String get optionsJson => $_getSZ(1);
  @$pb.TagNumber(2)
  set optionsJson($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOptionsJson() => $_has(1);
  @$pb.TagNumber(2)
  void clearOptionsJson() => $_clearField(2);
}

class FinishPasskeyRegistrationRequest extends $pb.GeneratedMessage {
  factory FinishPasskeyRegistrationRequest({
    $core.String? challengeId,
    $core.String? credentialJson,
  }) {
    final result = FinishPasskeyRegistrationRequest._();
    if (challengeId != null) result.challengeId = challengeId;
    if (credentialJson != null) result.credentialJson = credentialJson;
    return result;
  }

  FinishPasskeyRegistrationRequest._();

  factory FinishPasskeyRegistrationRequest.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeyRegistrationRequest()..mergeFromBuffer(data, registry);
  factory FinishPasskeyRegistrationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeyRegistrationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinishPasskeyRegistrationRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: FinishPasskeyRegistrationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'challengeId')
    ..aOS(2, _omitFieldNames ? '' : 'credentialJson')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeyRegistrationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeyRegistrationRequest copyWith(
          void Function(FinishPasskeyRegistrationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as FinishPasskeyRegistrationRequest))
          as FinishPasskeyRegistrationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinishPasskeyRegistrationRequest() / FinishPasskeyRegistrationRequest.new instead')
  static FinishPasskeyRegistrationRequest create() =>
      FinishPasskeyRegistrationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      FinishPasskeyRegistrationRequest._();
  @$core.override
  FinishPasskeyRegistrationRequest createEmptyInstance() =>
      FinishPasskeyRegistrationRequest._();
  @$core.pragma('dart2js:noInline')
  static FinishPasskeyRegistrationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinishPasskeyRegistrationRequest>(
          FinishPasskeyRegistrationRequest.$_createMessage);
  static FinishPasskeyRegistrationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get challengeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set challengeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChallengeId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChallengeId() => $_clearField(1);

  /// RegistrationResponseJSON from navigator.credentials.create().
  @$pb.TagNumber(2)
  $core.String get credentialJson => $_getSZ(1);
  @$pb.TagNumber(2)
  set credentialJson($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentialJson() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentialJson() => $_clearField(2);
}

class FinishPasskeyRegistrationResponse extends $pb.GeneratedMessage {
  factory FinishPasskeyRegistrationResponse({
    Passkey? passkey,
  }) {
    final result = FinishPasskeyRegistrationResponse._();
    if (passkey != null) result.passkey = passkey;
    return result;
  }

  FinishPasskeyRegistrationResponse._();

  factory FinishPasskeyRegistrationResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeyRegistrationResponse()..mergeFromBuffer(data, registry);
  factory FinishPasskeyRegistrationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeyRegistrationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinishPasskeyRegistrationResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: FinishPasskeyRegistrationResponse.$_createMessage)
    ..aOM<Passkey>(1, _omitFieldNames ? '' : 'passkey',
        subBuilder: Passkey.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeyRegistrationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeyRegistrationResponse copyWith(
          void Function(FinishPasskeyRegistrationResponse) updates) =>
      super.copyWith((message) =>
              updates(message as FinishPasskeyRegistrationResponse))
          as FinishPasskeyRegistrationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinishPasskeyRegistrationResponse() / FinishPasskeyRegistrationResponse.new instead')
  static FinishPasskeyRegistrationResponse create() =>
      FinishPasskeyRegistrationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      FinishPasskeyRegistrationResponse._();
  @$core.override
  FinishPasskeyRegistrationResponse createEmptyInstance() =>
      FinishPasskeyRegistrationResponse._();
  @$core.pragma('dart2js:noInline')
  static FinishPasskeyRegistrationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinishPasskeyRegistrationResponse>(
          FinishPasskeyRegistrationResponse.$_createMessage);
  static FinishPasskeyRegistrationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Passkey get passkey => $_getN(0);
  @$pb.TagNumber(1)
  set passkey(Passkey value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPasskey() => $_has(0);
  @$pb.TagNumber(1)
  void clearPasskey() => $_clearField(1);
  @$pb.TagNumber(1)
  Passkey ensurePasskey() => $_ensure(0);
}

class BeginPasskeySignInRequest extends $pb.GeneratedMessage {
  factory BeginPasskeySignInRequest({
    $core.String? identifier,
  }) {
    final result = BeginPasskeySignInRequest._();
    if (identifier != null) result.identifier = identifier;
    return result;
  }

  BeginPasskeySignInRequest._();

  factory BeginPasskeySignInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeySignInRequest()..mergeFromBuffer(data, registry);
  factory BeginPasskeySignInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeySignInRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginPasskeySignInRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginPasskeySignInRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'identifier')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeySignInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeySignInRequest copyWith(
          void Function(BeginPasskeySignInRequest) updates) =>
      super.copyWith((message) => updates(message as BeginPasskeySignInRequest))
          as BeginPasskeySignInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginPasskeySignInRequest() / BeginPasskeySignInRequest.new instead')
  static BeginPasskeySignInRequest create() => BeginPasskeySignInRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      BeginPasskeySignInRequest._();
  @$core.override
  BeginPasskeySignInRequest createEmptyInstance() =>
      BeginPasskeySignInRequest._();
  @$core.pragma('dart2js:noInline')
  static BeginPasskeySignInRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginPasskeySignInRequest>(
          BeginPasskeySignInRequest.$_createMessage);
  static BeginPasskeySignInRequest? _defaultInstance;

  /// Optional: narrows allowed credentials. Empty enables discoverable login.
  @$pb.TagNumber(1)
  $core.String get identifier => $_getSZ(0);
  @$pb.TagNumber(1)
  set identifier($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIdentifier() => $_has(0);
  @$pb.TagNumber(1)
  void clearIdentifier() => $_clearField(1);
}

class BeginPasskeySignInResponse extends $pb.GeneratedMessage {
  factory BeginPasskeySignInResponse({
    $core.String? challengeId,
    $core.String? optionsJson,
  }) {
    final result = BeginPasskeySignInResponse._();
    if (challengeId != null) result.challengeId = challengeId;
    if (optionsJson != null) result.optionsJson = optionsJson;
    return result;
  }

  BeginPasskeySignInResponse._();

  factory BeginPasskeySignInResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeySignInResponse()..mergeFromBuffer(data, registry);
  factory BeginPasskeySignInResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginPasskeySignInResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginPasskeySignInResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginPasskeySignInResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'challengeId')
    ..aOS(2, _omitFieldNames ? '' : 'optionsJson')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeySignInResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginPasskeySignInResponse copyWith(
          void Function(BeginPasskeySignInResponse) updates) =>
      super.copyWith(
              (message) => updates(message as BeginPasskeySignInResponse))
          as BeginPasskeySignInResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginPasskeySignInResponse() / BeginPasskeySignInResponse.new instead')
  static BeginPasskeySignInResponse create() => BeginPasskeySignInResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      BeginPasskeySignInResponse._();
  @$core.override
  BeginPasskeySignInResponse createEmptyInstance() =>
      BeginPasskeySignInResponse._();
  @$core.pragma('dart2js:noInline')
  static BeginPasskeySignInResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginPasskeySignInResponse>(
          BeginPasskeySignInResponse.$_createMessage);
  static BeginPasskeySignInResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get challengeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set challengeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChallengeId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChallengeId() => $_clearField(1);

  /// PublicKeyCredentialRequestOptions as JSON.
  @$pb.TagNumber(2)
  $core.String get optionsJson => $_getSZ(1);
  @$pb.TagNumber(2)
  set optionsJson($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOptionsJson() => $_has(1);
  @$pb.TagNumber(2)
  void clearOptionsJson() => $_clearField(2);
}

class FinishPasskeySignInRequest extends $pb.GeneratedMessage {
  factory FinishPasskeySignInRequest({
    $core.String? challengeId,
    $core.String? credentialJson,
    ClientInfo? client,
    $core.bool? addAccount,
  }) {
    final result = FinishPasskeySignInRequest._();
    if (challengeId != null) result.challengeId = challengeId;
    if (credentialJson != null) result.credentialJson = credentialJson;
    if (client != null) result.client = client;
    if (addAccount != null) result.addAccount = addAccount;
    return result;
  }

  FinishPasskeySignInRequest._();

  factory FinishPasskeySignInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeySignInRequest()..mergeFromBuffer(data, registry);
  factory FinishPasskeySignInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishPasskeySignInRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinishPasskeySignInRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: FinishPasskeySignInRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'challengeId')
    ..aOS(2, _omitFieldNames ? '' : 'credentialJson')
    ..aOM<ClientInfo>(3, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'addAccount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeySignInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishPasskeySignInRequest copyWith(
          void Function(FinishPasskeySignInRequest) updates) =>
      super.copyWith(
              (message) => updates(message as FinishPasskeySignInRequest))
          as FinishPasskeySignInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinishPasskeySignInRequest() / FinishPasskeySignInRequest.new instead')
  static FinishPasskeySignInRequest create() => FinishPasskeySignInRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      FinishPasskeySignInRequest._();
  @$core.override
  FinishPasskeySignInRequest createEmptyInstance() =>
      FinishPasskeySignInRequest._();
  @$core.pragma('dart2js:noInline')
  static FinishPasskeySignInRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinishPasskeySignInRequest>(
          FinishPasskeySignInRequest.$_createMessage);
  static FinishPasskeySignInRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get challengeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set challengeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChallengeId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChallengeId() => $_clearField(1);

  /// AuthenticationResponseJSON from navigator.credentials.get().
  @$pb.TagNumber(2)
  $core.String get credentialJson => $_getSZ(1);
  @$pb.TagNumber(2)
  set credentialJson($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentialJson() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentialJson() => $_clearField(2);

  @$pb.TagNumber(3)
  ClientInfo get client => $_getN(2);
  @$pb.TagNumber(3)
  set client(ClientInfo value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasClient() => $_has(2);
  @$pb.TagNumber(3)
  void clearClient() => $_clearField(3);
  @$pb.TagNumber(3)
  ClientInfo ensureClient() => $_ensure(2);

  /// See SignUpRequest.add_account.
  @$pb.TagNumber(4)
  $core.bool get addAccount => $_getBF(3);
  @$pb.TagNumber(4)
  set addAccount($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAddAccount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAddAccount() => $_clearField(4);
}

class RequestEmailVerificationRequest extends $pb.GeneratedMessage {
  factory RequestEmailVerificationRequest() =>
      RequestEmailVerificationRequest._();

  RequestEmailVerificationRequest._();

  factory RequestEmailVerificationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestEmailVerificationRequest()..mergeFromBuffer(data, registry);
  factory RequestEmailVerificationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestEmailVerificationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestEmailVerificationRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestEmailVerificationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestEmailVerificationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestEmailVerificationRequest copyWith(
          void Function(RequestEmailVerificationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RequestEmailVerificationRequest))
          as RequestEmailVerificationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestEmailVerificationRequest() / RequestEmailVerificationRequest.new instead')
  static RequestEmailVerificationRequest create() =>
      RequestEmailVerificationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestEmailVerificationRequest._();
  @$core.override
  RequestEmailVerificationRequest createEmptyInstance() =>
      RequestEmailVerificationRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestEmailVerificationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestEmailVerificationRequest>(
          RequestEmailVerificationRequest.$_createMessage);
  static RequestEmailVerificationRequest? _defaultInstance;
}

class RequestEmailVerificationResponse extends $pb.GeneratedMessage {
  factory RequestEmailVerificationResponse() =>
      RequestEmailVerificationResponse._();

  RequestEmailVerificationResponse._();

  factory RequestEmailVerificationResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestEmailVerificationResponse()..mergeFromBuffer(data, registry);
  factory RequestEmailVerificationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestEmailVerificationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestEmailVerificationResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestEmailVerificationResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestEmailVerificationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestEmailVerificationResponse copyWith(
          void Function(RequestEmailVerificationResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RequestEmailVerificationResponse))
          as RequestEmailVerificationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestEmailVerificationResponse() / RequestEmailVerificationResponse.new instead')
  static RequestEmailVerificationResponse create() =>
      RequestEmailVerificationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestEmailVerificationResponse._();
  @$core.override
  RequestEmailVerificationResponse createEmptyInstance() =>
      RequestEmailVerificationResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestEmailVerificationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestEmailVerificationResponse>(
          RequestEmailVerificationResponse.$_createMessage);
  static RequestEmailVerificationResponse? _defaultInstance;
}

class VerifyEmailRequest extends $pb.GeneratedMessage {
  factory VerifyEmailRequest({
    $core.String? token,
  }) {
    final result = VerifyEmailRequest._();
    if (token != null) result.token = token;
    return result;
  }

  VerifyEmailRequest._();

  factory VerifyEmailRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VerifyEmailRequest()..mergeFromBuffer(data, registry);
  factory VerifyEmailRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VerifyEmailRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VerifyEmailRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: VerifyEmailRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VerifyEmailRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VerifyEmailRequest copyWith(void Function(VerifyEmailRequest) updates) =>
      super.copyWith((message) => updates(message as VerifyEmailRequest))
          as VerifyEmailRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VerifyEmailRequest() / VerifyEmailRequest.new instead')
  static VerifyEmailRequest create() => VerifyEmailRequest._();
  static $pb.GeneratedMessage $_createMessage() => VerifyEmailRequest._();
  @$core.override
  VerifyEmailRequest createEmptyInstance() => VerifyEmailRequest._();
  @$core.pragma('dart2js:noInline')
  static VerifyEmailRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VerifyEmailRequest>(
          VerifyEmailRequest.$_createMessage);
  static VerifyEmailRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
}

class VerifyEmailResponse extends $pb.GeneratedMessage {
  factory VerifyEmailResponse({
    $core.bool? emailChangeReverted,
  }) {
    final result = VerifyEmailResponse._();
    if (emailChangeReverted != null)
      result.emailChangeReverted = emailChangeReverted;
    return result;
  }

  VerifyEmailResponse._();

  factory VerifyEmailResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VerifyEmailResponse()..mergeFromBuffer(data, registry);
  factory VerifyEmailResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VerifyEmailResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VerifyEmailResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: VerifyEmailResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'emailChangeReverted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VerifyEmailResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VerifyEmailResponse copyWith(void Function(VerifyEmailResponse) updates) =>
      super.copyWith((message) => updates(message as VerifyEmailResponse))
          as VerifyEmailResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use VerifyEmailResponse() / VerifyEmailResponse.new instead')
  static VerifyEmailResponse create() => VerifyEmailResponse._();
  static $pb.GeneratedMessage $_createMessage() => VerifyEmailResponse._();
  @$core.override
  VerifyEmailResponse createEmptyInstance() => VerifyEmailResponse._();
  @$core.pragma('dart2js:noInline')
  static VerifyEmailResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VerifyEmailResponse>(
          VerifyEmailResponse.$_createMessage);
  static VerifyEmailResponse? _defaultInstance;

  /// The link was the undo of an address change: the account is back on this
  /// address and every device was signed out (the owner should reset the
  /// password next).
  @$pb.TagNumber(1)
  $core.bool get emailChangeReverted => $_getBF(0);
  @$pb.TagNumber(1)
  set emailChangeReverted($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmailChangeReverted() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmailChangeReverted() => $_clearField(1);
}

class RequestPasswordResetRequest extends $pb.GeneratedMessage {
  factory RequestPasswordResetRequest({
    $core.String? email,
  }) {
    final result = RequestPasswordResetRequest._();
    if (email != null) result.email = email;
    return result;
  }

  RequestPasswordResetRequest._();

  factory RequestPasswordResetRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPasswordResetRequest()..mergeFromBuffer(data, registry);
  factory RequestPasswordResetRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPasswordResetRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPasswordResetRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestPasswordResetRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'email')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPasswordResetRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPasswordResetRequest copyWith(
          void Function(RequestPasswordResetRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RequestPasswordResetRequest))
          as RequestPasswordResetRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestPasswordResetRequest() / RequestPasswordResetRequest.new instead')
  static RequestPasswordResetRequest create() =>
      RequestPasswordResetRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestPasswordResetRequest._();
  @$core.override
  RequestPasswordResetRequest createEmptyInstance() =>
      RequestPasswordResetRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestPasswordResetRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestPasswordResetRequest>(
          RequestPasswordResetRequest.$_createMessage);
  static RequestPasswordResetRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get email => $_getSZ(0);
  @$pb.TagNumber(1)
  set email($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmail() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmail() => $_clearField(1);
}

/// Always succeeds to avoid leaking whether an email is registered.
class RequestPasswordResetResponse extends $pb.GeneratedMessage {
  factory RequestPasswordResetResponse() => RequestPasswordResetResponse._();

  RequestPasswordResetResponse._();

  factory RequestPasswordResetResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPasswordResetResponse()..mergeFromBuffer(data, registry);
  factory RequestPasswordResetResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPasswordResetResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPasswordResetResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestPasswordResetResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPasswordResetResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPasswordResetResponse copyWith(
          void Function(RequestPasswordResetResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RequestPasswordResetResponse))
          as RequestPasswordResetResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestPasswordResetResponse() / RequestPasswordResetResponse.new instead')
  static RequestPasswordResetResponse create() =>
      RequestPasswordResetResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestPasswordResetResponse._();
  @$core.override
  RequestPasswordResetResponse createEmptyInstance() =>
      RequestPasswordResetResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestPasswordResetResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestPasswordResetResponse>(
          RequestPasswordResetResponse.$_createMessage);
  static RequestPasswordResetResponse? _defaultInstance;
}

class ResetPasswordRequest extends $pb.GeneratedMessage {
  factory ResetPasswordRequest({
    $core.String? token,
    $core.String? newPassword,
  }) {
    final result = ResetPasswordRequest._();
    if (token != null) result.token = token;
    if (newPassword != null) result.newPassword = newPassword;
    return result;
  }

  ResetPasswordRequest._();

  factory ResetPasswordRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetPasswordRequest()..mergeFromBuffer(data, registry);
  factory ResetPasswordRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetPasswordRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetPasswordRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ResetPasswordRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..aOS(2, _omitFieldNames ? '' : 'newPassword')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetPasswordRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetPasswordRequest copyWith(void Function(ResetPasswordRequest) updates) =>
      super.copyWith((message) => updates(message as ResetPasswordRequest))
          as ResetPasswordRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetPasswordRequest() / ResetPasswordRequest.new instead')
  static ResetPasswordRequest create() => ResetPasswordRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResetPasswordRequest._();
  @$core.override
  ResetPasswordRequest createEmptyInstance() => ResetPasswordRequest._();
  @$core.pragma('dart2js:noInline')
  static ResetPasswordRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetPasswordRequest>(
          ResetPasswordRequest.$_createMessage);
  static ResetPasswordRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get newPassword => $_getSZ(1);
  @$pb.TagNumber(2)
  set newPassword($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewPassword() => $_clearField(2);
}

class ResetPasswordResponse extends $pb.GeneratedMessage {
  factory ResetPasswordResponse() => ResetPasswordResponse._();

  ResetPasswordResponse._();

  factory ResetPasswordResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetPasswordResponse()..mergeFromBuffer(data, registry);
  factory ResetPasswordResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetPasswordResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetPasswordResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ResetPasswordResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetPasswordResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetPasswordResponse copyWith(
          void Function(ResetPasswordResponse) updates) =>
      super.copyWith((message) => updates(message as ResetPasswordResponse))
          as ResetPasswordResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetPasswordResponse() / ResetPasswordResponse.new instead')
  static ResetPasswordResponse create() => ResetPasswordResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResetPasswordResponse._();
  @$core.override
  ResetPasswordResponse createEmptyInstance() => ResetPasswordResponse._();
  @$core.pragma('dart2js:noInline')
  static ResetPasswordResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetPasswordResponse>(
          ResetPasswordResponse.$_createMessage);
  static ResetPasswordResponse? _defaultInstance;
}

class StartDeviceLoginRequest extends $pb.GeneratedMessage {
  factory StartDeviceLoginRequest({
    ClientInfo? client,
  }) {
    final result = StartDeviceLoginRequest._();
    if (client != null) result.client = client;
    return result;
  }

  StartDeviceLoginRequest._();

  factory StartDeviceLoginRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartDeviceLoginRequest()..mergeFromBuffer(data, registry);
  factory StartDeviceLoginRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartDeviceLoginRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartDeviceLoginRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: StartDeviceLoginRequest.$_createMessage)
    ..aOM<ClientInfo>(1, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartDeviceLoginRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartDeviceLoginRequest copyWith(
          void Function(StartDeviceLoginRequest) updates) =>
      super.copyWith((message) => updates(message as StartDeviceLoginRequest))
          as StartDeviceLoginRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartDeviceLoginRequest() / StartDeviceLoginRequest.new instead')
  static StartDeviceLoginRequest create() => StartDeviceLoginRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartDeviceLoginRequest._();
  @$core.override
  StartDeviceLoginRequest createEmptyInstance() => StartDeviceLoginRequest._();
  @$core.pragma('dart2js:noInline')
  static StartDeviceLoginRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartDeviceLoginRequest>(
          StartDeviceLoginRequest.$_createMessage);
  static StartDeviceLoginRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ClientInfo get client => $_getN(0);
  @$pb.TagNumber(1)
  set client(ClientInfo value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasClient() => $_has(0);
  @$pb.TagNumber(1)
  void clearClient() => $_clearField(1);
  @$pb.TagNumber(1)
  ClientInfo ensureClient() => $_ensure(0);
}

/// The device shows `user_code` and polls with `device_code`.
class StartDeviceLoginResponse extends $pb.GeneratedMessage {
  factory StartDeviceLoginResponse({
    $core.String? deviceCode,
    $core.String? userCode,
    $core.String? verificationUrl,
    $core.int? expiresInSeconds,
    $core.int? pollIntervalSeconds,
  }) {
    final result = StartDeviceLoginResponse._();
    if (deviceCode != null) result.deviceCode = deviceCode;
    if (userCode != null) result.userCode = userCode;
    if (verificationUrl != null) result.verificationUrl = verificationUrl;
    if (expiresInSeconds != null) result.expiresInSeconds = expiresInSeconds;
    if (pollIntervalSeconds != null)
      result.pollIntervalSeconds = pollIntervalSeconds;
    return result;
  }

  StartDeviceLoginResponse._();

  factory StartDeviceLoginResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartDeviceLoginResponse()..mergeFromBuffer(data, registry);
  factory StartDeviceLoginResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartDeviceLoginResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartDeviceLoginResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: StartDeviceLoginResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'deviceCode')
    ..aOS(2, _omitFieldNames ? '' : 'userCode')
    ..aOS(3, _omitFieldNames ? '' : 'verificationUrl')
    ..aI(4, _omitFieldNames ? '' : 'expiresInSeconds')
    ..aI(5, _omitFieldNames ? '' : 'pollIntervalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartDeviceLoginResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartDeviceLoginResponse copyWith(
          void Function(StartDeviceLoginResponse) updates) =>
      super.copyWith((message) => updates(message as StartDeviceLoginResponse))
          as StartDeviceLoginResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartDeviceLoginResponse() / StartDeviceLoginResponse.new instead')
  static StartDeviceLoginResponse create() => StartDeviceLoginResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartDeviceLoginResponse._();
  @$core.override
  StartDeviceLoginResponse createEmptyInstance() =>
      StartDeviceLoginResponse._();
  @$core.pragma('dart2js:noInline')
  static StartDeviceLoginResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartDeviceLoginResponse>(
          StartDeviceLoginResponse.$_createMessage);
  static StartDeviceLoginResponse? _defaultInstance;

  /// Secret held by the device; used for polling.
  @$pb.TagNumber(1)
  $core.String get deviceCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set deviceCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeviceCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeviceCode() => $_clearField(1);

  /// Short code the user confirms, e.g. "TKLY-4827".
  @$pb.TagNumber(2)
  $core.String get userCode => $_getSZ(1);
  @$pb.TagNumber(2)
  set userCode($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserCode() => $_clearField(2);

  /// URL to open (or encode as QR) on a signed-in device.
  @$pb.TagNumber(3)
  $core.String get verificationUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set verificationUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasVerificationUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearVerificationUrl() => $_clearField(3);

  /// How long the code can still be approved.
  @$pb.TagNumber(4)
  $core.int get expiresInSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set expiresInSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasExpiresInSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearExpiresInSeconds() => $_clearField(4);

  /// How often to poll.
  @$pb.TagNumber(5)
  $core.int get pollIntervalSeconds => $_getIZ(4);
  @$pb.TagNumber(5)
  set pollIntervalSeconds($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPollIntervalSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearPollIntervalSeconds() => $_clearField(5);
}

class PollDeviceLoginRequest extends $pb.GeneratedMessage {
  factory PollDeviceLoginRequest({
    $core.String? deviceCode,
  }) {
    final result = PollDeviceLoginRequest._();
    if (deviceCode != null) result.deviceCode = deviceCode;
    return result;
  }

  PollDeviceLoginRequest._();

  factory PollDeviceLoginRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollDeviceLoginRequest()..mergeFromBuffer(data, registry);
  factory PollDeviceLoginRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollDeviceLoginRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollDeviceLoginRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PollDeviceLoginRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'deviceCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollDeviceLoginRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollDeviceLoginRequest copyWith(
          void Function(PollDeviceLoginRequest) updates) =>
      super.copyWith((message) => updates(message as PollDeviceLoginRequest))
          as PollDeviceLoginRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PollDeviceLoginRequest() / PollDeviceLoginRequest.new instead')
  static PollDeviceLoginRequest create() => PollDeviceLoginRequest._();
  static $pb.GeneratedMessage $_createMessage() => PollDeviceLoginRequest._();
  @$core.override
  PollDeviceLoginRequest createEmptyInstance() => PollDeviceLoginRequest._();
  @$core.pragma('dart2js:noInline')
  static PollDeviceLoginRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollDeviceLoginRequest>(
          PollDeviceLoginRequest.$_createMessage);
  static PollDeviceLoginRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get deviceCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set deviceCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeviceCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeviceCode() => $_clearField(1);
}

/// Answer to a poll: tokens arrive once, with the first poll after approval.
class PollDeviceLoginResponse extends $pb.GeneratedMessage {
  factory PollDeviceLoginResponse({
    DeviceLoginStatus? status,
    AuthResponse? auth,
  }) {
    final result = PollDeviceLoginResponse._();
    if (status != null) result.status = status;
    if (auth != null) result.auth = auth;
    return result;
  }

  PollDeviceLoginResponse._();

  factory PollDeviceLoginResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollDeviceLoginResponse()..mergeFromBuffer(data, registry);
  factory PollDeviceLoginResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollDeviceLoginResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollDeviceLoginResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PollDeviceLoginResponse.$_createMessage)
    ..aE<DeviceLoginStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: DeviceLoginStatus.values)
    ..aOM<AuthResponse>(2, _omitFieldNames ? '' : 'auth',
        subBuilder: AuthResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollDeviceLoginResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollDeviceLoginResponse copyWith(
          void Function(PollDeviceLoginResponse) updates) =>
      super.copyWith((message) => updates(message as PollDeviceLoginResponse))
          as PollDeviceLoginResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PollDeviceLoginResponse() / PollDeviceLoginResponse.new instead')
  static PollDeviceLoginResponse create() => PollDeviceLoginResponse._();
  static $pb.GeneratedMessage $_createMessage() => PollDeviceLoginResponse._();
  @$core.override
  PollDeviceLoginResponse createEmptyInstance() => PollDeviceLoginResponse._();
  @$core.pragma('dart2js:noInline')
  static PollDeviceLoginResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollDeviceLoginResponse>(
          PollDeviceLoginResponse.$_createMessage);
  static PollDeviceLoginResponse? _defaultInstance;

  @$pb.TagNumber(1)
  DeviceLoginStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(DeviceLoginStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  /// Present when status is APPROVED.
  @$pb.TagNumber(2)
  AuthResponse get auth => $_getN(1);
  @$pb.TagNumber(2)
  set auth(AuthResponse value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAuth() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuth() => $_clearField(2);
  @$pb.TagNumber(2)
  AuthResponse ensureAuth() => $_ensure(1);
}

class GetDeviceLoginRequest extends $pb.GeneratedMessage {
  factory GetDeviceLoginRequest({
    $core.String? userCode,
  }) {
    final result = GetDeviceLoginRequest._();
    if (userCode != null) result.userCode = userCode;
    return result;
  }

  GetDeviceLoginRequest._();

  factory GetDeviceLoginRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceLoginRequest()..mergeFromBuffer(data, registry);
  factory GetDeviceLoginRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceLoginRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeviceLoginRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetDeviceLoginRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceLoginRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceLoginRequest copyWith(
          void Function(GetDeviceLoginRequest) updates) =>
      super.copyWith((message) => updates(message as GetDeviceLoginRequest))
          as GetDeviceLoginRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDeviceLoginRequest() / GetDeviceLoginRequest.new instead')
  static GetDeviceLoginRequest create() => GetDeviceLoginRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDeviceLoginRequest._();
  @$core.override
  GetDeviceLoginRequest createEmptyInstance() => GetDeviceLoginRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDeviceLoginRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeviceLoginRequest>(
          GetDeviceLoginRequest.$_createMessage);
  static GetDeviceLoginRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set userCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserCode() => $_clearField(1);
}

class GetDeviceLoginResponse extends $pb.GeneratedMessage {
  factory GetDeviceLoginResponse({
    ClientInfo? client,
    DeviceLoginStatus? status,
    $0.Timestamp? expiresAt,
  }) {
    final result = GetDeviceLoginResponse._();
    if (client != null) result.client = client;
    if (status != null) result.status = status;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  GetDeviceLoginResponse._();

  factory GetDeviceLoginResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceLoginResponse()..mergeFromBuffer(data, registry);
  factory GetDeviceLoginResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceLoginResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeviceLoginResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetDeviceLoginResponse.$_createMessage)
    ..aOM<ClientInfo>(1, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..aE<DeviceLoginStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: DeviceLoginStatus.values)
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceLoginResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceLoginResponse copyWith(
          void Function(GetDeviceLoginResponse) updates) =>
      super.copyWith((message) => updates(message as GetDeviceLoginResponse))
          as GetDeviceLoginResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDeviceLoginResponse() / GetDeviceLoginResponse.new instead')
  static GetDeviceLoginResponse create() => GetDeviceLoginResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDeviceLoginResponse._();
  @$core.override
  GetDeviceLoginResponse createEmptyInstance() => GetDeviceLoginResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDeviceLoginResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeviceLoginResponse>(
          GetDeviceLoginResponse.$_createMessage);
  static GetDeviceLoginResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ClientInfo get client => $_getN(0);
  @$pb.TagNumber(1)
  set client(ClientInfo value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasClient() => $_has(0);
  @$pb.TagNumber(1)
  void clearClient() => $_clearField(1);
  @$pb.TagNumber(1)
  ClientInfo ensureClient() => $_ensure(0);

  @$pb.TagNumber(2)
  DeviceLoginStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(DeviceLoginStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get expiresAt => $_getN(2);
  @$pb.TagNumber(3)
  set expiresAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiresAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiresAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureExpiresAt() => $_ensure(2);
}

class ApproveDeviceLoginRequest extends $pb.GeneratedMessage {
  factory ApproveDeviceLoginRequest({
    $core.String? userCode,
    $core.bool? approve,
  }) {
    final result = ApproveDeviceLoginRequest._();
    if (userCode != null) result.userCode = userCode;
    if (approve != null) result.approve = approve;
    return result;
  }

  ApproveDeviceLoginRequest._();

  factory ApproveDeviceLoginRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceLoginRequest()..mergeFromBuffer(data, registry);
  factory ApproveDeviceLoginRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceLoginRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveDeviceLoginRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ApproveDeviceLoginRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userCode')
    ..aOB(2, _omitFieldNames ? '' : 'approve')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceLoginRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceLoginRequest copyWith(
          void Function(ApproveDeviceLoginRequest) updates) =>
      super.copyWith((message) => updates(message as ApproveDeviceLoginRequest))
          as ApproveDeviceLoginRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveDeviceLoginRequest() / ApproveDeviceLoginRequest.new instead')
  static ApproveDeviceLoginRequest create() => ApproveDeviceLoginRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ApproveDeviceLoginRequest._();
  @$core.override
  ApproveDeviceLoginRequest createEmptyInstance() =>
      ApproveDeviceLoginRequest._();
  @$core.pragma('dart2js:noInline')
  static ApproveDeviceLoginRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveDeviceLoginRequest>(
          ApproveDeviceLoginRequest.$_createMessage);
  static ApproveDeviceLoginRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set userCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserCode() => $_clearField(1);

  /// False denies the request.
  @$pb.TagNumber(2)
  $core.bool get approve => $_getBF(1);
  @$pb.TagNumber(2)
  set approve($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApprove() => $_has(1);
  @$pb.TagNumber(2)
  void clearApprove() => $_clearField(2);
}

class ApproveDeviceLoginResponse extends $pb.GeneratedMessage {
  factory ApproveDeviceLoginResponse() => ApproveDeviceLoginResponse._();

  ApproveDeviceLoginResponse._();

  factory ApproveDeviceLoginResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceLoginResponse()..mergeFromBuffer(data, registry);
  factory ApproveDeviceLoginResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceLoginResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveDeviceLoginResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ApproveDeviceLoginResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceLoginResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceLoginResponse copyWith(
          void Function(ApproveDeviceLoginResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ApproveDeviceLoginResponse))
          as ApproveDeviceLoginResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveDeviceLoginResponse() / ApproveDeviceLoginResponse.new instead')
  static ApproveDeviceLoginResponse create() => ApproveDeviceLoginResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ApproveDeviceLoginResponse._();
  @$core.override
  ApproveDeviceLoginResponse createEmptyInstance() =>
      ApproveDeviceLoginResponse._();
  @$core.pragma('dart2js:noInline')
  static ApproveDeviceLoginResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveDeviceLoginResponse>(
          ApproveDeviceLoginResponse.$_createMessage);
  static ApproveDeviceLoginResponse? _defaultInstance;
}

class ListDeviceAccountsRequest extends $pb.GeneratedMessage {
  factory ListDeviceAccountsRequest({
    $core.Iterable<$core.String>? refreshTokens,
  }) {
    final result = ListDeviceAccountsRequest._();
    if (refreshTokens != null) result.refreshTokens.addAll(refreshTokens);
    return result;
  }

  ListDeviceAccountsRequest._();

  factory ListDeviceAccountsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeviceAccountsRequest()..mergeFromBuffer(data, registry);
  factory ListDeviceAccountsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeviceAccountsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeviceAccountsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListDeviceAccountsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'refreshTokens')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeviceAccountsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeviceAccountsRequest copyWith(
          void Function(ListDeviceAccountsRequest) updates) =>
      super.copyWith((message) => updates(message as ListDeviceAccountsRequest))
          as ListDeviceAccountsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeviceAccountsRequest() / ListDeviceAccountsRequest.new instead')
  static ListDeviceAccountsRequest create() => ListDeviceAccountsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListDeviceAccountsRequest._();
  @$core.override
  ListDeviceAccountsRequest createEmptyInstance() =>
      ListDeviceAccountsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDeviceAccountsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeviceAccountsRequest>(
          ListDeviceAccountsRequest.$_createMessage);
  static ListDeviceAccountsRequest? _defaultInstance;

  /// Native clients: the refresh tokens of the parked accounts they hold.
  /// Web: empty (the cookie is read).
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get refreshTokens => $_getList(0);
}

/// An account signed in on this device.
class DeviceAccount extends $pb.GeneratedMessage {
  factory DeviceAccount({
    $core.String? sessionId,
    $1.UserSummary? user,
    $core.bool? active,
    $core.bool? mfaRequired,
  }) {
    final result = DeviceAccount._();
    if (sessionId != null) result.sessionId = sessionId;
    if (user != null) result.user = user;
    if (active != null) result.active = active;
    if (mfaRequired != null) result.mfaRequired = mfaRequired;
    return result;
  }

  DeviceAccount._();

  factory DeviceAccount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeviceAccount()..mergeFromBuffer(data, registry);
  factory DeviceAccount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeviceAccount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeviceAccount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeviceAccount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aOM<$1.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'active')
    ..aOB(4, _omitFieldNames ? '' : 'mfaRequired')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeviceAccount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeviceAccount copyWith(void Function(DeviceAccount) updates) =>
      super.copyWith((message) => updates(message as DeviceAccount))
          as DeviceAccount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeviceAccount() / DeviceAccount.new instead')
  static DeviceAccount create() => DeviceAccount._();
  static $pb.GeneratedMessage $_createMessage() => DeviceAccount._();
  @$core.override
  DeviceAccount createEmptyInstance() => DeviceAccount._();
  @$core.pragma('dart2js:noInline')
  static DeviceAccount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeviceAccount>(
          DeviceAccount.$_createMessage);
  static DeviceAccount? _defaultInstance;

  /// The account's session on this device; names it in SwitchAccount and
  /// RemoveDeviceAccount.
  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($1.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.UserSummary ensureUser() => $_ensure(1);

  /// The account this request was made as (from the access token, or the
  /// web cookie of the active account).
  @$pb.TagNumber(3)
  $core.bool get active => $_getBF(2);
  @$pb.TagNumber(3)
  set active($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasActive() => $_has(2);
  @$pb.TagNumber(3)
  void clearActive() => $_clearField(3);

  /// Switching to it will ask for its second factor.
  @$pb.TagNumber(4)
  $core.bool get mfaRequired => $_getBF(3);
  @$pb.TagNumber(4)
  set mfaRequired($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMfaRequired() => $_has(3);
  @$pb.TagNumber(4)
  void clearMfaRequired() => $_clearField(4);
}

class ListDeviceAccountsResponse extends $pb.GeneratedMessage {
  factory ListDeviceAccountsResponse({
    $core.Iterable<DeviceAccount>? accounts,
    $core.int? limit,
  }) {
    final result = ListDeviceAccountsResponse._();
    if (accounts != null) result.accounts.addAll(accounts);
    if (limit != null) result.limit = limit;
    return result;
  }

  ListDeviceAccountsResponse._();

  factory ListDeviceAccountsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeviceAccountsResponse()..mergeFromBuffer(data, registry);
  factory ListDeviceAccountsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeviceAccountsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeviceAccountsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListDeviceAccountsResponse.$_createMessage)
    ..pPM<DeviceAccount>(1, _omitFieldNames ? '' : 'accounts',
        subBuilder: DeviceAccount.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeviceAccountsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeviceAccountsResponse copyWith(
          void Function(ListDeviceAccountsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListDeviceAccountsResponse))
          as ListDeviceAccountsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeviceAccountsResponse() / ListDeviceAccountsResponse.new instead')
  static ListDeviceAccountsResponse create() => ListDeviceAccountsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListDeviceAccountsResponse._();
  @$core.override
  ListDeviceAccountsResponse createEmptyInstance() =>
      ListDeviceAccountsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDeviceAccountsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeviceAccountsResponse>(
          ListDeviceAccountsResponse.$_createMessage);
  static ListDeviceAccountsResponse? _defaultInstance;

  /// The active account first, then the parked ones, most recently used
  /// first. Tokens that no longer work are left out (and dropped from the web
  /// cookie).
  @$pb.TagNumber(1)
  $pb.PbList<DeviceAccount> get accounts => $_getList(0);

  /// How many accounts one device may hold.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SwitchAccountRequest extends $pb.GeneratedMessage {
  factory SwitchAccountRequest({
    $core.String? sessionId,
    $core.String? refreshToken,
    $core.String? totpCode,
  }) {
    final result = SwitchAccountRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    if (refreshToken != null) result.refreshToken = refreshToken;
    if (totpCode != null) result.totpCode = totpCode;
    return result;
  }

  SwitchAccountRequest._();

  factory SwitchAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SwitchAccountRequest()..mergeFromBuffer(data, registry);
  factory SwitchAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SwitchAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SwitchAccountRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SwitchAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aOS(2, _omitFieldNames ? '' : 'refreshToken')
    ..aOS(3, _omitFieldNames ? '' : 'totpCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SwitchAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SwitchAccountRequest copyWith(void Function(SwitchAccountRequest) updates) =>
      super.copyWith((message) => updates(message as SwitchAccountRequest))
          as SwitchAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SwitchAccountRequest() / SwitchAccountRequest.new instead')
  static SwitchAccountRequest create() => SwitchAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() => SwitchAccountRequest._();
  @$core.override
  SwitchAccountRequest createEmptyInstance() => SwitchAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static SwitchAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SwitchAccountRequest>(
          SwitchAccountRequest.$_createMessage);
  static SwitchAccountRequest? _defaultInstance;

  /// The parked session to switch to (web).
  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  /// Native clients: the refresh token of the parked account instead.
  @$pb.TagNumber(2)
  $core.String get refreshToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set refreshToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRefreshToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearRefreshToken() => $_clearField(2);

  /// The target account's TOTP or recovery code, when `mfa_required` was answered.
  @$pb.TagNumber(3)
  $core.String get totpCode => $_getSZ(2);
  @$pb.TagNumber(3)
  set totpCode($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotpCode() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotpCode() => $_clearField(3);
}

class RemoveDeviceAccountRequest extends $pb.GeneratedMessage {
  factory RemoveDeviceAccountRequest({
    $core.String? sessionId,
    $core.String? refreshToken,
  }) {
    final result = RemoveDeviceAccountRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    if (refreshToken != null) result.refreshToken = refreshToken;
    return result;
  }

  RemoveDeviceAccountRequest._();

  factory RemoveDeviceAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveDeviceAccountRequest()..mergeFromBuffer(data, registry);
  factory RemoveDeviceAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveDeviceAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveDeviceAccountRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RemoveDeviceAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aOS(2, _omitFieldNames ? '' : 'refreshToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveDeviceAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveDeviceAccountRequest copyWith(
          void Function(RemoveDeviceAccountRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveDeviceAccountRequest))
          as RemoveDeviceAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveDeviceAccountRequest() / RemoveDeviceAccountRequest.new instead')
  static RemoveDeviceAccountRequest create() => RemoveDeviceAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveDeviceAccountRequest._();
  @$core.override
  RemoveDeviceAccountRequest createEmptyInstance() =>
      RemoveDeviceAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveDeviceAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveDeviceAccountRequest>(
          RemoveDeviceAccountRequest.$_createMessage);
  static RemoveDeviceAccountRequest? _defaultInstance;

  /// The parked session to sign out (web).
  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  /// Native clients: its refresh token instead.
  @$pb.TagNumber(2)
  $core.String get refreshToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set refreshToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRefreshToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearRefreshToken() => $_clearField(2);
}

class RemoveDeviceAccountResponse extends $pb.GeneratedMessage {
  factory RemoveDeviceAccountResponse() => RemoveDeviceAccountResponse._();

  RemoveDeviceAccountResponse._();

  factory RemoveDeviceAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveDeviceAccountResponse()..mergeFromBuffer(data, registry);
  factory RemoveDeviceAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveDeviceAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveDeviceAccountResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RemoveDeviceAccountResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveDeviceAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveDeviceAccountResponse copyWith(
          void Function(RemoveDeviceAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveDeviceAccountResponse))
          as RemoveDeviceAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveDeviceAccountResponse() / RemoveDeviceAccountResponse.new instead')
  static RemoveDeviceAccountResponse create() =>
      RemoveDeviceAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveDeviceAccountResponse._();
  @$core.override
  RemoveDeviceAccountResponse createEmptyInstance() =>
      RemoveDeviceAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveDeviceAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveDeviceAccountResponse>(
          RemoveDeviceAccountResponse.$_createMessage);
  static RemoveDeviceAccountResponse? _defaultInstance;
}

class CreateWebHandoffRequest extends $pb.GeneratedMessage {
  factory CreateWebHandoffRequest({
    $core.String? path,
    $core.String? verifierHash,
  }) {
    final result = CreateWebHandoffRequest._();
    if (path != null) result.path = path;
    if (verifierHash != null) result.verifierHash = verifierHash;
    return result;
  }

  CreateWebHandoffRequest._();

  factory CreateWebHandoffRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebHandoffRequest()..mergeFromBuffer(data, registry);
  factory CreateWebHandoffRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebHandoffRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateWebHandoffRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CreateWebHandoffRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'path')
    ..aOS(2, _omitFieldNames ? '' : 'verifierHash')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebHandoffRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebHandoffRequest copyWith(
          void Function(CreateWebHandoffRequest) updates) =>
      super.copyWith((message) => updates(message as CreateWebHandoffRequest))
          as CreateWebHandoffRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateWebHandoffRequest() / CreateWebHandoffRequest.new instead')
  static CreateWebHandoffRequest create() => CreateWebHandoffRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateWebHandoffRequest._();
  @$core.override
  CreateWebHandoffRequest createEmptyInstance() => CreateWebHandoffRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateWebHandoffRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateWebHandoffRequest>(
          CreateWebHandoffRequest.$_createMessage);
  static CreateWebHandoffRequest? _defaultInstance;

  /// Where the web opens, a path of the web app with an optional query and
  /// fragment (`/settings`, `/notes?tab=home`). Empty: `/`.
  @$pb.TagNumber(1)
  $core.String get path => $_getSZ(0);
  @$pb.TagNumber(1)
  set path($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPath() => $_has(0);
  @$pb.TagNumber(1)
  void clearPath() => $_clearField(1);

  /// The SHA-256 of the app's verifier, 64 lowercase hex digits. The verifier
  /// is 32 to 128 characters of `A-Z a-z 0-9 - . _ ~` (RFC 7636), at least
  /// 256 random bits. INVALID_VERIFIER otherwise.
  @$pb.TagNumber(2)
  $core.String get verifierHash => $_getSZ(1);
  @$pb.TagNumber(2)
  set verifierHash($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVerifierHash() => $_has(1);
  @$pb.TagNumber(2)
  void clearVerifierHash() => $_clearField(2);
}

class CreateWebHandoffResponse extends $pb.GeneratedMessage {
  factory CreateWebHandoffResponse({
    $core.String? url,
    $0.Timestamp? expiresAt,
  }) {
    final result = CreateWebHandoffResponse._();
    if (url != null) result.url = url;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  CreateWebHandoffResponse._();

  factory CreateWebHandoffResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebHandoffResponse()..mergeFromBuffer(data, registry);
  factory CreateWebHandoffResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebHandoffResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateWebHandoffResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CreateWebHandoffResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebHandoffResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebHandoffResponse copyWith(
          void Function(CreateWebHandoffResponse) updates) =>
      super.copyWith((message) => updates(message as CreateWebHandoffResponse))
          as CreateWebHandoffResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateWebHandoffResponse() / CreateWebHandoffResponse.new instead')
  static CreateWebHandoffResponse create() => CreateWebHandoffResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateWebHandoffResponse._();
  @$core.override
  CreateWebHandoffResponse createEmptyInstance() =>
      CreateWebHandoffResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateWebHandoffResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateWebHandoffResponse>(
          CreateWebHandoffResponse.$_createMessage);
  static CreateWebHandoffResponse? _defaultInstance;

  /// What the app's web view loads, relative to the server's origin
  /// (`/api/auth/handoff?code=…`).
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  /// When the code stops working (60 seconds after it was made).
  @$pb.TagNumber(2)
  $0.Timestamp get expiresAt => $_getN(1);
  @$pb.TagNumber(2)
  set expiresAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExpiresAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpiresAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureExpiresAt() => $_ensure(1);
}

/// The signed-in user's full account.
class Me extends $pb.GeneratedMessage {
  factory Me({
    $1.UserSummary? user,
    $core.String? email,
    $core.bool? emailVerified,
    $core.String? bio,
    $1.Image? banner,
    $0.Timestamp? createdAt,
    $core.bool? totpEnabled,
    $core.int? passkeyCount,
    $core.bool? hasPassword,
    $core.Iterable<$core.String>? roles,
    $0.Timestamp? deletionScheduledAt,
    Status? status,
    $core.String? birthdate,
    $core.Iterable<$core.MapEntry<$core.String, $core.bool>>? features,
    $core.String? locale,
    $core.String? timeZone,
    ProfileExtras? extras,
    $core.bool? bot,
    $1.UserSummary? botOwner,
    $core.String? schoolName,
    $core.bool? minor,
    $core.bool? tooYoung,
    $0.Timestamp? tooYoungUntil,
  }) {
    final result = Me._();
    if (user != null) result.user = user;
    if (email != null) result.email = email;
    if (emailVerified != null) result.emailVerified = emailVerified;
    if (bio != null) result.bio = bio;
    if (banner != null) result.banner = banner;
    if (createdAt != null) result.createdAt = createdAt;
    if (totpEnabled != null) result.totpEnabled = totpEnabled;
    if (passkeyCount != null) result.passkeyCount = passkeyCount;
    if (hasPassword != null) result.hasPassword = hasPassword;
    if (roles != null) result.roles.addAll(roles);
    if (deletionScheduledAt != null)
      result.deletionScheduledAt = deletionScheduledAt;
    if (status != null) result.status = status;
    if (birthdate != null) result.birthdate = birthdate;
    if (features != null) result.features.addEntries(features);
    if (locale != null) result.locale = locale;
    if (timeZone != null) result.timeZone = timeZone;
    if (extras != null) result.extras = extras;
    if (bot != null) result.bot = bot;
    if (botOwner != null) result.botOwner = botOwner;
    if (schoolName != null) result.schoolName = schoolName;
    if (minor != null) result.minor = minor;
    if (tooYoung != null) result.tooYoung = tooYoung;
    if (tooYoungUntil != null) result.tooYoungUntil = tooYoungUntil;
    return result;
  }

  Me._();

  factory Me.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Me()..mergeFromBuffer(data, registry);
  factory Me.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Me()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Me',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Me.$_createMessage)
    ..aOM<$1.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'email')
    ..aOB(3, _omitFieldNames ? '' : 'emailVerified')
    ..aOS(4, _omitFieldNames ? '' : 'bio')
    ..aOM<$1.Image>(5, _omitFieldNames ? '' : 'banner',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'totpEnabled')
    ..aI(8, _omitFieldNames ? '' : 'passkeyCount')
    ..aOB(9, _omitFieldNames ? '' : 'hasPassword')
    ..pPS(10, _omitFieldNames ? '' : 'roles')
    ..aOM<$0.Timestamp>(11, _omitFieldNames ? '' : 'deletionScheduledAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<Status>(12, _omitFieldNames ? '' : 'status',
        subBuilder: Status.$_createMessage)
    ..aOS(13, _omitFieldNames ? '' : 'birthdate')
    ..m<$core.String, $core.bool>(14, _omitFieldNames ? '' : 'features',
        entryClassName: 'Me.FeaturesEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OB,
        packageName: const $pb.PackageName('tokuly.identity.v1'))
    ..aOS(15, _omitFieldNames ? '' : 'locale')
    ..aOS(16, _omitFieldNames ? '' : 'timeZone')
    ..aOM<ProfileExtras>(17, _omitFieldNames ? '' : 'extras',
        subBuilder: ProfileExtras.$_createMessage)
    ..aOB(18, _omitFieldNames ? '' : 'bot')
    ..aOM<$1.UserSummary>(19, _omitFieldNames ? '' : 'botOwner',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOS(20, _omitFieldNames ? '' : 'schoolName')
    ..aOB(21, _omitFieldNames ? '' : 'minor')
    ..aOB(22, _omitFieldNames ? '' : 'tooYoung')
    ..aOM<$0.Timestamp>(23, _omitFieldNames ? '' : 'tooYoungUntil',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Me clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Me copyWith(void Function(Me) updates) =>
      super.copyWith((message) => updates(message as Me)) as Me;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Me() / Me.new instead')
  static Me create() => Me._();
  static $pb.GeneratedMessage $_createMessage() => Me._();
  @$core.override
  Me createEmptyInstance() => Me._();
  @$core.pragma('dart2js:noInline')
  static Me getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Me>(Me.$_createMessage);
  static Me? _defaultInstance;

  @$pb.TagNumber(1)
  $1.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($1.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get email => $_getSZ(1);
  @$pb.TagNumber(2)
  set email($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmail() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmail() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get emailVerified => $_getBF(2);
  @$pb.TagNumber(3)
  set emailVerified($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmailVerified() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmailVerified() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get bio => $_getSZ(3);
  @$pb.TagNumber(4)
  set bio($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBio() => $_has(3);
  @$pb.TagNumber(4)
  void clearBio() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Image get banner => $_getN(4);
  @$pb.TagNumber(5)
  set banner($1.Image value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasBanner() => $_has(4);
  @$pb.TagNumber(5)
  void clearBanner() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Image ensureBanner() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureCreatedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get totpEnabled => $_getBF(6);
  @$pb.TagNumber(7)
  set totpEnabled($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTotpEnabled() => $_has(6);
  @$pb.TagNumber(7)
  void clearTotpEnabled() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get passkeyCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set passkeyCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPasskeyCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearPasskeyCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get hasPassword => $_getBF(8);
  @$pb.TagNumber(9)
  set hasPassword($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasHasPassword() => $_has(8);
  @$pb.TagNumber(9)
  void clearHasPassword() => $_clearField(9);

  /// Account roles: "admin", "moderator", "staff".
  @$pb.TagNumber(10)
  $pb.PbList<$core.String> get roles => $_getList(9);

  /// Set while the account is scheduled for deletion.
  @$pb.TagNumber(11)
  $0.Timestamp get deletionScheduledAt => $_getN(10);
  @$pb.TagNumber(11)
  set deletionScheduledAt($0.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasDeletionScheduledAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearDeletionScheduledAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.Timestamp ensureDeletionScheduledAt() => $_ensure(10);

  @$pb.TagNumber(12)
  Status get status => $_getN(11);
  @$pb.TagNumber(12)
  set status(Status value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasStatus() => $_has(11);
  @$pb.TagNumber(12)
  void clearStatus() => $_clearField(12);
  @$pb.TagNumber(12)
  Status ensureStatus() => $_ensure(11);

  @$pb.TagNumber(13)
  $core.String get birthdate => $_getSZ(12);
  @$pb.TagNumber(13)
  set birthdate($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasBirthdate() => $_has(12);
  @$pb.TagNumber(13)
  void clearBirthdate() => $_clearField(13);

  /// Feature flags evaluated for this user (name -> enabled).
  @$pb.TagNumber(14)
  $pb.PbMap<$core.String, $core.bool> get features => $_getMap(13);

  @$pb.TagNumber(15)
  $core.String get locale => $_getSZ(14);
  @$pb.TagNumber(15)
  set locale($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLocale() => $_has(14);
  @$pb.TagNumber(15)
  void clearLocale() => $_clearField(15);

  @$pb.TagNumber(16)
  $core.String get timeZone => $_getSZ(15);
  @$pb.TagNumber(16)
  set timeZone($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasTimeZone() => $_has(15);
  @$pb.TagNumber(16)
  void clearTimeZone() => $_clearField(16);

  /// Everything of the プロフ帳, with the audience of every field.
  @$pb.TagNumber(17)
  ProfileExtras get extras => $_getN(16);
  @$pb.TagNumber(17)
  set extras(ProfileExtras value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasExtras() => $_has(16);
  @$pb.TagNumber(17)
  void clearExtras() => $_clearField(17);
  @$pb.TagNumber(17)
  ProfileExtras ensureExtras() => $_ensure(16);

  /// The account is a bot (made on the developer platform); `bot_owner` is the
  /// person it belongs to.
  @$pb.TagNumber(18)
  $core.bool get bot => $_getBF(17);
  @$pb.TagNumber(18)
  set bot($core.bool value) => $_setBool(17, value);
  @$pb.TagNumber(18)
  $core.bool hasBot() => $_has(17);
  @$pb.TagNumber(18)
  void clearBot() => $_clearField(18);

  @$pb.TagNumber(19)
  $1.UserSummary get botOwner => $_getN(18);
  @$pb.TagNumber(19)
  set botOwner($1.UserSummary value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasBotOwner() => $_has(18);
  @$pb.TagNumber(19)
  void clearBotOwner() => $_clearField(19);
  @$pb.TagNumber(19)
  $1.UserSummary ensureBotOwner() => $_ensure(18);

  /// School shown on the profile.
  @$pb.TagNumber(20)
  $core.String get schoolName => $_getSZ(19);
  @$pb.TagNumber(20)
  set schoolName($core.String value) => $_setString(19, value);
  @$pb.TagNumber(20)
  $core.bool hasSchoolName() => $_has(19);
  @$pb.TagNumber(20)
  void clearSchoolName() => $_clearField(20);

  /// The limits for people under 18 apply: by the birthdate, or because the
  /// account has given none yet (an empty `birthdate`; a bot goes by its
  /// owner).
  @$pb.TagNumber(21)
  $core.bool get minor => $_getBF(20);
  @$pb.TagNumber(21)
  set minor($core.bool value) => $_setBool(20, value);
  @$pb.TagNumber(21)
  $core.bool hasMinor() => $_has(20);
  @$pb.TagNumber(21)
  void clearMinor() => $_clearField(21);

  /// Under the minimum age (13 by default) by the birthdate given: the
  /// account cannot use the app until that birthday. Its sessions reach the
  /// AuthService, GetMe, RequestAccountDeletion and CancelAccountDeletion
  /// only; everything else answers PERMISSION_DENIED with ACCOUNT_TOO_YOUNG.
  @$pb.TagNumber(22)
  $core.bool get tooYoung => $_getBF(21);
  @$pb.TagNumber(22)
  set tooYoung($core.bool value) => $_setBool(21, value);
  @$pb.TagNumber(22)
  $core.bool hasTooYoung() => $_has(21);
  @$pb.TagNumber(22)
  void clearTooYoung() => $_clearField(22);

  /// When a too-young account is let in (midnight of that birthday in the
  /// account's time zone): the client refreshes its access token then, and
  /// the new one is a normal one. Unset when the account is not too young.
  @$pb.TagNumber(23)
  $0.Timestamp get tooYoungUntil => $_getN(22);
  @$pb.TagNumber(23)
  set tooYoungUntil($0.Timestamp value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasTooYoungUntil() => $_has(22);
  @$pb.TagNumber(23)
  void clearTooYoungUntil() => $_clearField(23);
  @$pb.TagNumber(23)
  $0.Timestamp ensureTooYoungUntil() => $_ensure(22);
}

/// Ephemeral mood/status shown on the profile and next to the map pin.
class Status extends $pb.GeneratedMessage {
  factory Status({
    $core.String? emoji,
    $core.String? text,
    $0.Timestamp? expiresAt,
    $0.Timestamp? setAt,
  }) {
    final result = Status._();
    if (emoji != null) result.emoji = emoji;
    if (text != null) result.text = text;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (setAt != null) result.setAt = setAt;
    return result;
  }

  Status._();

  factory Status.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Status()..mergeFromBuffer(data, registry);
  factory Status.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Status()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Status',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Status.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'setAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Status clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Status copyWith(void Function(Status) updates) =>
      super.copyWith((message) => updates(message as Status)) as Status;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Status() / Status.new instead')
  static Status create() => Status._();
  static $pb.GeneratedMessage $_createMessage() => Status._();
  @$core.override
  Status createEmptyInstance() => Status._();
  @$core.pragma('dart2js:noInline')
  static Status getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Status>(Status.$_createMessage);
  static Status? _defaultInstance;

  /// One or two emoji.
  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  /// At most 60 characters.
  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// Unset: kept until cleared.
  @$pb.TagNumber(3)
  $0.Timestamp get expiresAt => $_getN(2);
  @$pb.TagNumber(3)
  set expiresAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiresAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiresAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureExpiresAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $0.Timestamp get setAt => $_getN(3);
  @$pb.TagNumber(4)
  set setAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSetAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearSetAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureSetAt() => $_ensure(3);
}

class GetMeRequest extends $pb.GeneratedMessage {
  factory GetMeRequest() => GetMeRequest._();

  GetMeRequest._();

  factory GetMeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMeRequest()..mergeFromBuffer(data, registry);
  factory GetMeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetMeRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMeRequest copyWith(void Function(GetMeRequest) updates) =>
      super.copyWith((message) => updates(message as GetMeRequest))
          as GetMeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMeRequest() / GetMeRequest.new instead')
  static GetMeRequest create() => GetMeRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMeRequest._();
  @$core.override
  GetMeRequest createEmptyInstance() => GetMeRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMeRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMeRequest>(
          GetMeRequest.$_createMessage);
  static GetMeRequest? _defaultInstance;
}

class GetMeResponse extends $pb.GeneratedMessage {
  factory GetMeResponse({
    Me? me,
  }) {
    final result = GetMeResponse._();
    if (me != null) result.me = me;
    return result;
  }

  GetMeResponse._();

  factory GetMeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMeResponse()..mergeFromBuffer(data, registry);
  factory GetMeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetMeResponse.$_createMessage)
    ..aOM<Me>(1, _omitFieldNames ? '' : 'me', subBuilder: Me.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMeResponse copyWith(void Function(GetMeResponse) updates) =>
      super.copyWith((message) => updates(message as GetMeResponse))
          as GetMeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMeResponse() / GetMeResponse.new instead')
  static GetMeResponse create() => GetMeResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMeResponse._();
  @$core.override
  GetMeResponse createEmptyInstance() => GetMeResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMeResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMeResponse>(
          GetMeResponse.$_createMessage);
  static GetMeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Me get me => $_getN(0);
  @$pb.TagNumber(1)
  set me(Me value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMe() => $_has(0);
  @$pb.TagNumber(1)
  void clearMe() => $_clearField(1);
  @$pb.TagNumber(1)
  Me ensureMe() => $_ensure(0);
}

class UpdateProfileRequest extends $pb.GeneratedMessage {
  factory UpdateProfileRequest({
    $core.String? displayName,
    $core.String? handle,
    $core.String? bio,
    $core.String? avatarAssetId,
    $core.String? avatarVideoAssetId,
    $core.String? bannerAssetId,
    $core.String? locale,
    $core.String? timeZone,
    $core.String? schoolName,
  }) {
    final result = UpdateProfileRequest._();
    if (displayName != null) result.displayName = displayName;
    if (handle != null) result.handle = handle;
    if (bio != null) result.bio = bio;
    if (avatarAssetId != null) result.avatarAssetId = avatarAssetId;
    if (avatarVideoAssetId != null)
      result.avatarVideoAssetId = avatarVideoAssetId;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (locale != null) result.locale = locale;
    if (timeZone != null) result.timeZone = timeZone;
    if (schoolName != null) result.schoolName = schoolName;
    return result;
  }

  UpdateProfileRequest._();

  factory UpdateProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileRequest()..mergeFromBuffer(data, registry);
  factory UpdateProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateProfileRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'displayName')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'bio')
    ..aOS(4, _omitFieldNames ? '' : 'avatarAssetId')
    ..aOS(5, _omitFieldNames ? '' : 'avatarVideoAssetId')
    ..aOS(6, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOS(7, _omitFieldNames ? '' : 'locale')
    ..aOS(8, _omitFieldNames ? '' : 'timeZone')
    ..aOS(9, _omitFieldNames ? '' : 'schoolName')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileRequest copyWith(void Function(UpdateProfileRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateProfileRequest))
          as UpdateProfileRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateProfileRequest() / UpdateProfileRequest.new instead')
  static UpdateProfileRequest create() => UpdateProfileRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateProfileRequest._();
  @$core.override
  UpdateProfileRequest createEmptyInstance() => UpdateProfileRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateProfileRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateProfileRequest>(
          UpdateProfileRequest.$_createMessage);
  static UpdateProfileRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get displayName => $_getSZ(0);
  @$pb.TagNumber(1)
  set displayName($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDisplayName() => $_has(0);
  @$pb.TagNumber(1)
  void clearDisplayName() => $_clearField(1);

  /// At most 3 changes a week. The handle given up stays reserved for this
  /// account for 30 days (HANDLE_TAKEN for everyone else), as does the
  /// handle of a purged account.
  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get bio => $_getSZ(2);
  @$pb.TagNumber(3)
  set bio($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBio() => $_has(2);
  @$pb.TagNumber(3)
  void clearBio() => $_clearField(3);

  /// Media asset IDs from tokuly.media.v1.MediaService uploads. Empty string clears.
  @$pb.TagNumber(4)
  $core.String get avatarAssetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set avatarAssetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAvatarAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearAvatarAssetId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get avatarVideoAssetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set avatarVideoAssetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAvatarVideoAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearAvatarVideoAssetId() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get bannerAssetId => $_getSZ(5);
  @$pb.TagNumber(6)
  set bannerAssetId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBannerAssetId() => $_has(5);
  @$pb.TagNumber(6)
  void clearBannerAssetId() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get locale => $_getSZ(6);
  @$pb.TagNumber(7)
  set locale($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLocale() => $_has(6);
  @$pb.TagNumber(7)
  void clearLocale() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get timeZone => $_getSZ(7);
  @$pb.TagNumber(8)
  set timeZone($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTimeZone() => $_has(7);
  @$pb.TagNumber(8)
  void clearTimeZone() => $_clearField(8);

  /// School shown as a badge on the profile and used for "same school"
  /// friend suggestions. Empty string clears it.
  @$pb.TagNumber(9)
  $core.String get schoolName => $_getSZ(8);
  @$pb.TagNumber(9)
  set schoolName($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasSchoolName() => $_has(8);
  @$pb.TagNumber(9)
  void clearSchoolName() => $_clearField(9);
}

class UpdateProfileResponse extends $pb.GeneratedMessage {
  factory UpdateProfileResponse({
    Me? me,
  }) {
    final result = UpdateProfileResponse._();
    if (me != null) result.me = me;
    return result;
  }

  UpdateProfileResponse._();

  factory UpdateProfileResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileResponse()..mergeFromBuffer(data, registry);
  factory UpdateProfileResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateProfileResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateProfileResponse.$_createMessage)
    ..aOM<Me>(1, _omitFieldNames ? '' : 'me', subBuilder: Me.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileResponse copyWith(
          void Function(UpdateProfileResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateProfileResponse))
          as UpdateProfileResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateProfileResponse() / UpdateProfileResponse.new instead')
  static UpdateProfileResponse create() => UpdateProfileResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateProfileResponse._();
  @$core.override
  UpdateProfileResponse createEmptyInstance() => UpdateProfileResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateProfileResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateProfileResponse>(
          UpdateProfileResponse.$_createMessage);
  static UpdateProfileResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Me get me => $_getN(0);
  @$pb.TagNumber(1)
  set me(Me value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMe() => $_has(0);
  @$pb.TagNumber(1)
  void clearMe() => $_clearField(1);
  @$pb.TagNumber(1)
  Me ensureMe() => $_ensure(0);
}

class SetStatusRequest extends $pb.GeneratedMessage {
  factory SetStatusRequest({
    $core.String? emoji,
    $core.String? text,
    $core.int? expiresInSeconds,
  }) {
    final result = SetStatusRequest._();
    if (emoji != null) result.emoji = emoji;
    if (text != null) result.text = text;
    if (expiresInSeconds != null) result.expiresInSeconds = expiresInSeconds;
    return result;
  }

  SetStatusRequest._();

  factory SetStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStatusRequest()..mergeFromBuffer(data, registry);
  factory SetStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetStatusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SetStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aI(3, _omitFieldNames ? '' : 'expiresInSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStatusRequest copyWith(void Function(SetStatusRequest) updates) =>
      super.copyWith((message) => updates(message as SetStatusRequest))
          as SetStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetStatusRequest() / SetStatusRequest.new instead')
  static SetStatusRequest create() => SetStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetStatusRequest._();
  @$core.override
  SetStatusRequest createEmptyInstance() => SetStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static SetStatusRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetStatusRequest>(
          SetStatusRequest.$_createMessage);
  static SetStatusRequest? _defaultInstance;

  /// Empty emoji and text clears the status.
  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// 0 keeps the status until cleared.
  @$pb.TagNumber(3)
  $core.int get expiresInSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set expiresInSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiresInSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiresInSeconds() => $_clearField(3);
}

class SetStatusResponse extends $pb.GeneratedMessage {
  factory SetStatusResponse({
    Status? status,
  }) {
    final result = SetStatusResponse._();
    if (status != null) result.status = status;
    return result;
  }

  SetStatusResponse._();

  factory SetStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStatusResponse()..mergeFromBuffer(data, registry);
  factory SetStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetStatusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SetStatusResponse.$_createMessage)
    ..aOM<Status>(1, _omitFieldNames ? '' : 'status',
        subBuilder: Status.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStatusResponse copyWith(void Function(SetStatusResponse) updates) =>
      super.copyWith((message) => updates(message as SetStatusResponse))
          as SetStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetStatusResponse() / SetStatusResponse.new instead')
  static SetStatusResponse create() => SetStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetStatusResponse._();
  @$core.override
  SetStatusResponse createEmptyInstance() => SetStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static SetStatusResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetStatusResponse>(
          SetStatusResponse.$_createMessage);
  static SetStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Status get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(Status value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);
  @$pb.TagNumber(1)
  Status ensureStatus() => $_ensure(0);
}

/// Accounts under 18 start with the defaults for minors, decided when the
/// birthdate is given and then stored: discoverable_to and
/// friend_requests_from AUDIENCE_FRIENDS_OF_FRIENDS, default_note_visibility
/// VISIBILITY_FOLLOWERS, nearby_discoverable off. They may change them, except
/// that discoverable_to and friend_requests_from go no wider than friends of
/// friends until they turn 18 (SETTING_RESTRICTED).
class PrivacySettings extends $pb.GeneratedMessage {
  factory PrivacySettings({
    Audience? friendRequestsFrom,
    Audience? friendListVisibleTo,
    Audience? footprintsVisibleTo,
    $core.bool? nearbyDiscoverable,
    $core.bool? shareBattery,
    $core.bool? shareActivity,
    $core.bool? shareOnlineStatus,
    $core.bool? sharePlaceLabels,
    $core.bool? shareNowPlaying,
    $core.int? locationHistoryDays,
    $core.bool? recordHistory,
    $core.bool? shareViews,
    Audience? directMessagesFrom,
    Audience? callsFrom,
    $1.Visibility? defaultNoteVisibility,
    Audience? birthdayVisibleTo,
    $core.bool? birthdayShowYear,
    Audience? discoverableTo,
  }) {
    final result = PrivacySettings._();
    if (friendRequestsFrom != null)
      result.friendRequestsFrom = friendRequestsFrom;
    if (friendListVisibleTo != null)
      result.friendListVisibleTo = friendListVisibleTo;
    if (footprintsVisibleTo != null)
      result.footprintsVisibleTo = footprintsVisibleTo;
    if (nearbyDiscoverable != null)
      result.nearbyDiscoverable = nearbyDiscoverable;
    if (shareBattery != null) result.shareBattery = shareBattery;
    if (shareActivity != null) result.shareActivity = shareActivity;
    if (shareOnlineStatus != null) result.shareOnlineStatus = shareOnlineStatus;
    if (sharePlaceLabels != null) result.sharePlaceLabels = sharePlaceLabels;
    if (shareNowPlaying != null) result.shareNowPlaying = shareNowPlaying;
    if (locationHistoryDays != null)
      result.locationHistoryDays = locationHistoryDays;
    if (recordHistory != null) result.recordHistory = recordHistory;
    if (shareViews != null) result.shareViews = shareViews;
    if (directMessagesFrom != null)
      result.directMessagesFrom = directMessagesFrom;
    if (callsFrom != null) result.callsFrom = callsFrom;
    if (defaultNoteVisibility != null)
      result.defaultNoteVisibility = defaultNoteVisibility;
    if (birthdayVisibleTo != null) result.birthdayVisibleTo = birthdayVisibleTo;
    if (birthdayShowYear != null) result.birthdayShowYear = birthdayShowYear;
    if (discoverableTo != null) result.discoverableTo = discoverableTo;
    return result;
  }

  PrivacySettings._();

  factory PrivacySettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PrivacySettings()..mergeFromBuffer(data, registry);
  factory PrivacySettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PrivacySettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PrivacySettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PrivacySettings.$_createMessage)
    ..aE<Audience>(1, _omitFieldNames ? '' : 'friendRequestsFrom',
        enumValues: Audience.values)
    ..aE<Audience>(2, _omitFieldNames ? '' : 'friendListVisibleTo',
        enumValues: Audience.values)
    ..aE<Audience>(3, _omitFieldNames ? '' : 'footprintsVisibleTo',
        enumValues: Audience.values)
    ..aOB(5, _omitFieldNames ? '' : 'nearbyDiscoverable')
    ..aOB(6, _omitFieldNames ? '' : 'shareBattery')
    ..aOB(7, _omitFieldNames ? '' : 'shareActivity')
    ..aOB(8, _omitFieldNames ? '' : 'shareOnlineStatus')
    ..aOB(9, _omitFieldNames ? '' : 'sharePlaceLabels')
    ..aOB(10, _omitFieldNames ? '' : 'shareNowPlaying')
    ..aI(11, _omitFieldNames ? '' : 'locationHistoryDays')
    ..aOB(12, _omitFieldNames ? '' : 'recordHistory')
    ..aOB(13, _omitFieldNames ? '' : 'shareViews')
    ..aE<Audience>(14, _omitFieldNames ? '' : 'directMessagesFrom',
        enumValues: Audience.values)
    ..aE<Audience>(15, _omitFieldNames ? '' : 'callsFrom',
        enumValues: Audience.values)
    ..aE<$1.Visibility>(16, _omitFieldNames ? '' : 'defaultNoteVisibility',
        enumValues: $1.Visibility.values)
    ..aE<Audience>(17, _omitFieldNames ? '' : 'birthdayVisibleTo',
        enumValues: Audience.values)
    ..aOB(18, _omitFieldNames ? '' : 'birthdayShowYear')
    ..aE<Audience>(19, _omitFieldNames ? '' : 'discoverableTo',
        enumValues: Audience.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PrivacySettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PrivacySettings copyWith(void Function(PrivacySettings) updates) =>
      super.copyWith((message) => updates(message as PrivacySettings))
          as PrivacySettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PrivacySettings() / PrivacySettings.new instead')
  static PrivacySettings create() => PrivacySettings._();
  static $pb.GeneratedMessage $_createMessage() => PrivacySettings._();
  @$core.override
  PrivacySettings createEmptyInstance() => PrivacySettings._();
  @$core.pragma('dart2js:noInline')
  static PrivacySettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PrivacySettings>(
          PrivacySettings.$_createMessage);
  static PrivacySettings? _defaultInstance;

  /// Who may send friend requests.
  @$pb.TagNumber(1)
  Audience get friendRequestsFrom => $_getN(0);
  @$pb.TagNumber(1)
  set friendRequestsFrom(Audience value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriendRequestsFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriendRequestsFrom() => $_clearField(1);

  /// Who may see the friend list.
  @$pb.TagNumber(2)
  Audience get friendListVisibleTo => $_getN(1);
  @$pb.TagNumber(2)
  set friendListVisibleTo(Audience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFriendListVisibleTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriendListVisibleTo() => $_clearField(2);

  /// Who may see the scratch map (footprints) in full; others get percentages only.
  @$pb.TagNumber(3)
  Audience get footprintsVisibleTo => $_getN(2);
  @$pb.TagNumber(3)
  set footprintsVisibleTo(Audience value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasFootprintsVisibleTo() => $_has(2);
  @$pb.TagNumber(3)
  void clearFootprintsVisibleTo() => $_clearField(3);

  /// Appear in nearby discovery (within ~50 m) while the add-friend screen is open.
  @$pb.TagNumber(5)
  $core.bool get nearbyDiscoverable => $_getBF(3);
  @$pb.TagNumber(5)
  set nearbyDiscoverable($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(5)
  $core.bool hasNearbyDiscoverable() => $_has(3);
  @$pb.TagNumber(5)
  void clearNearbyDiscoverable() => $_clearField(5);

  /// Share battery level / charging state with friends.
  @$pb.TagNumber(6)
  $core.bool get shareBattery => $_getBF(4);
  @$pb.TagNumber(6)
  set shareBattery($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(6)
  $core.bool hasShareBattery() => $_has(4);
  @$pb.TagNumber(6)
  void clearShareBattery() => $_clearField(6);

  /// Share speed and activity (walking, driving...).
  @$pb.TagNumber(7)
  $core.bool get shareActivity => $_getBF(5);
  @$pb.TagNumber(7)
  set shareActivity($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(7)
  $core.bool hasShareActivity() => $_has(5);
  @$pb.TagNumber(7)
  void clearShareActivity() => $_clearField(7);

  /// Show the online ("in app") halo.
  @$pb.TagNumber(8)
  $core.bool get shareOnlineStatus => $_getBF(6);
  @$pb.TagNumber(8)
  set shareOnlineStatus($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(8)
  $core.bool hasShareOnlineStatus() => $_has(6);
  @$pb.TagNumber(8)
  void clearShareOnlineStatus() => $_clearField(8);

  /// Show home/work/school badges to friends.
  @$pb.TagNumber(9)
  $core.bool get sharePlaceLabels => $_getBF(7);
  @$pb.TagNumber(9)
  set sharePlaceLabels($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(9)
  $core.bool hasSharePlaceLabels() => $_has(7);
  @$pb.TagNumber(9)
  void clearSharePlaceLabels() => $_clearField(9);

  /// Share what is playing (connected music service).
  @$pb.TagNumber(10)
  $core.bool get shareNowPlaying => $_getBF(8);
  @$pb.TagNumber(10)
  set shareNowPlaying($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(10)
  $core.bool hasShareNowPlaying() => $_has(8);
  @$pb.TagNumber(10)
  void clearShareNowPlaying() => $_clearField(10);

  /// Days of raw location history to keep (0 = keep forever, minimum 1).
  @$pb.TagNumber(11)
  $core.int get locationHistoryDays => $_getIZ(9);
  @$pb.TagNumber(11)
  set locationHistoryDays($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(11)
  $core.bool hasLocationHistoryDays() => $_has(9);
  @$pb.TagNumber(11)
  void clearLocationHistoryDays() => $_clearField(11);

  /// Record footprints (scratch map) and visits.
  @$pb.TagNumber(12)
  $core.bool get recordHistory => $_getBF(10);
  @$pb.TagNumber(12)
  set recordHistory($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(12)
  $core.bool hasRecordHistory() => $_has(10);
  @$pb.TagNumber(12)
  void clearRecordHistory() => $_clearField(12);

  /// Tell people when I look at their location / profile.
  @$pb.TagNumber(13)
  $core.bool get shareViews => $_getBF(11);
  @$pb.TagNumber(13)
  set shareViews($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(13)
  $core.bool hasShareViews() => $_has(11);
  @$pb.TagNumber(13)
  void clearShareViews() => $_clearField(13);

  /// Who may message me directly.
  @$pb.TagNumber(14)
  Audience get directMessagesFrom => $_getN(12);
  @$pb.TagNumber(14)
  set directMessagesFrom(Audience value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasDirectMessagesFrom() => $_has(12);
  @$pb.TagNumber(14)
  void clearDirectMessagesFrom() => $_clearField(14);

  /// Who may call me.
  @$pb.TagNumber(15)
  Audience get callsFrom => $_getN(13);
  @$pb.TagNumber(15)
  set callsFrom(Audience value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasCallsFrom() => $_has(13);
  @$pb.TagNumber(15)
  void clearCallsFrom() => $_clearField(15);

  /// Notes default visibility: public, followers, friends or private.
  @$pb.TagNumber(16)
  $1.Visibility get defaultNoteVisibility => $_getN(14);
  @$pb.TagNumber(16)
  set defaultNoteVisibility($1.Visibility value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasDefaultNoteVisibility() => $_has(14);
  @$pb.TagNumber(16)
  void clearDefaultNoteVisibility() => $_clearField(16);

  /// Who sees my birthday (on the profile, in friends' calendars, birthday
  /// reminders): AUDIENCE_EVERYONE, AUDIENCE_FRIENDS or AUDIENCE_NOBODY
  /// (the default). The zodiac sign follows its own field visibility.
  @$pb.TagNumber(17)
  Audience get birthdayVisibleTo => $_getN(15);
  @$pb.TagNumber(17)
  set birthdayVisibleTo(Audience value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasBirthdayVisibleTo() => $_has(15);
  @$pb.TagNumber(17)
  void clearBirthdayVisibleTo() => $_clearField(17);

  /// Show the year as well as the month and day. Not with AUDIENCE_EVERYONE
  /// for an account under 18 (BIRTHDAY_YEAR_RESTRICTED): the year gives the
  /// age away.
  @$pb.TagNumber(18)
  $core.bool get birthdayShowYear => $_getBF(16);
  @$pb.TagNumber(18)
  set birthdayShowYear($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(18)
  $core.bool hasBirthdayShowYear() => $_has(16);
  @$pb.TagNumber(18)
  void clearBirthdayShowYear() => $_clearField(18);

  /// Who finds me in user search, address-book matching and "people you may
  /// know": AUDIENCE_EVERYONE (all of them), AUDIENCE_FRIENDS_OF_FRIENDS
  /// (only as a friend of a friend among "people you may know"; never
  /// through search or an address book) or AUDIENCE_NOBODY.
  @$pb.TagNumber(19)
  Audience get discoverableTo => $_getN(17);
  @$pb.TagNumber(19)
  set discoverableTo(Audience value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasDiscoverableTo() => $_has(17);
  @$pb.TagNumber(19)
  void clearDiscoverableTo() => $_clearField(19);
}

class AppearanceSettings extends $pb.GeneratedMessage {
  factory AppearanceSettings({
    $core.String? theme,
    $core.String? mapStyle,
    $core.String? accentColor,
    $core.int? dopamineLevel,
    $core.bool? sounds,
    $core.bool? haptics,
    $core.String? distanceUnit,
    $core.bool? autoplay,
    ThemeColors? customColors,
    DeckLayout? deck,
  }) {
    final result = AppearanceSettings._();
    if (theme != null) result.theme = theme;
    if (mapStyle != null) result.mapStyle = mapStyle;
    if (accentColor != null) result.accentColor = accentColor;
    if (dopamineLevel != null) result.dopamineLevel = dopamineLevel;
    if (sounds != null) result.sounds = sounds;
    if (haptics != null) result.haptics = haptics;
    if (distanceUnit != null) result.distanceUnit = distanceUnit;
    if (autoplay != null) result.autoplay = autoplay;
    if (customColors != null) result.customColors = customColors;
    if (deck != null) result.deck = deck;
    return result;
  }

  AppearanceSettings._();

  factory AppearanceSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppearanceSettings()..mergeFromBuffer(data, registry);
  factory AppearanceSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppearanceSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AppearanceSettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: AppearanceSettings.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'theme')
    ..aOS(2, _omitFieldNames ? '' : 'mapStyle')
    ..aOS(3, _omitFieldNames ? '' : 'accentColor')
    ..aI(4, _omitFieldNames ? '' : 'dopamineLevel')
    ..aOB(5, _omitFieldNames ? '' : 'sounds')
    ..aOB(6, _omitFieldNames ? '' : 'haptics')
    ..aOS(7, _omitFieldNames ? '' : 'distanceUnit')
    ..aOB(8, _omitFieldNames ? '' : 'autoplay')
    ..aOM<ThemeColors>(9, _omitFieldNames ? '' : 'customColors',
        subBuilder: ThemeColors.$_createMessage)
    ..aOM<DeckLayout>(10, _omitFieldNames ? '' : 'deck',
        subBuilder: DeckLayout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppearanceSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppearanceSettings copyWith(void Function(AppearanceSettings) updates) =>
      super.copyWith((message) => updates(message as AppearanceSettings))
          as AppearanceSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AppearanceSettings() / AppearanceSettings.new instead')
  static AppearanceSettings create() => AppearanceSettings._();
  static $pb.GeneratedMessage $_createMessage() => AppearanceSettings._();
  @$core.override
  AppearanceSettings createEmptyInstance() => AppearanceSettings._();
  @$core.pragma('dart2js:noInline')
  static AppearanceSettings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AppearanceSettings>(
          AppearanceSettings.$_createMessage);
  static AppearanceSettings? _defaultInstance;

  /// "system" | "light" | "dark".
  @$pb.TagNumber(1)
  $core.String get theme => $_getSZ(0);
  @$pb.TagNumber(1)
  set theme($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTheme() => $_has(0);
  @$pb.TagNumber(1)
  void clearTheme() => $_clearField(1);

  /// Map style ID, e.g. "tokuly", "light", "dark", "mono", "satellite".
  @$pb.TagNumber(2)
  $core.String get mapStyle => $_getSZ(1);
  @$pb.TagNumber(2)
  set mapStyle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMapStyle() => $_has(1);
  @$pb.TagNumber(2)
  void clearMapStyle() => $_clearField(2);

  /// Accent color as #rrggbb.
  @$pb.TagNumber(3)
  $core.String get accentColor => $_getSZ(2);
  @$pb.TagNumber(3)
  set accentColor($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAccentColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearAccentColor() => $_clearField(3);

  /// ドパガキ度: 0 (calm, reduced motion) .. 5 (maximum sparkle).
  @$pb.TagNumber(4)
  $core.int get dopamineLevel => $_getIZ(3);
  @$pb.TagNumber(4)
  set dopamineLevel($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDopamineLevel() => $_has(3);
  @$pb.TagNumber(4)
  void clearDopamineLevel() => $_clearField(4);

  /// Play interface sounds.
  @$pb.TagNumber(5)
  $core.bool get sounds => $_getBF(4);
  @$pb.TagNumber(5)
  set sounds($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSounds() => $_has(4);
  @$pb.TagNumber(5)
  void clearSounds() => $_clearField(5);

  /// Vibrate on interactions.
  @$pb.TagNumber(6)
  $core.bool get haptics => $_getBF(5);
  @$pb.TagNumber(6)
  set haptics($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasHaptics() => $_has(5);
  @$pb.TagNumber(6)
  void clearHaptics() => $_clearField(6);

  /// "km" | "mi".
  @$pb.TagNumber(7)
  $core.String get distanceUnit => $_getSZ(6);
  @$pb.TagNumber(7)
  set distanceUnit($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDistanceUnit() => $_has(6);
  @$pb.TagNumber(7)
  void clearDistanceUnit() => $_clearField(7);

  /// Autoplay videos in feeds.
  @$pb.TagNumber(8)
  $core.bool get autoplay => $_getBF(7);
  @$pb.TagNumber(8)
  set autoplay($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAutoplay() => $_has(7);
  @$pb.TagNumber(8)
  void clearAutoplay() => $_clearField(8);

  /// Colours of the theme editor, over the app's own and accent_color. Empty:
  /// the app's colours.
  @$pb.TagNumber(9)
  ThemeColors get customColors => $_getN(8);
  @$pb.TagNumber(9)
  set customColors(ThemeColors value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCustomColors() => $_has(8);
  @$pb.TagNumber(9)
  void clearCustomColors() => $_clearField(9);
  @$pb.TagNumber(9)
  ThemeColors ensureCustomColors() => $_ensure(8);

  /// The web deck (`/deck`, wide screens): the same on every computer the
  /// account signs in on. Unset: never set up (a client may offer its own).
  @$pb.TagNumber(10)
  DeckLayout get deck => $_getN(9);
  @$pb.TagNumber(10)
  set deck(DeckLayout value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasDeck() => $_has(9);
  @$pb.TagNumber(10)
  void clearDeck() => $_clearField(10);
  @$pb.TagNumber(10)
  DeckLayout ensureDeck() => $_ensure(9);
}

/// Columns side by side, like Misskey's deck or TweetDeck. What a column shows
/// is the client's business: the server keeps the layout as it is given.
class DeckLayout extends $pb.GeneratedMessage {
  factory DeckLayout({
    $core.bool? enabled,
    $core.Iterable<DeckColumn>? columns,
  }) {
    final result = DeckLayout._();
    if (enabled != null) result.enabled = enabled;
    if (columns != null) result.columns.addAll(columns);
    return result;
  }

  DeckLayout._();

  factory DeckLayout.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeckLayout()..mergeFromBuffer(data, registry);
  factory DeckLayout.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeckLayout()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeckLayout',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeckLayout.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..pPM<DeckColumn>(2, _omitFieldNames ? '' : 'columns',
        subBuilder: DeckColumn.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeckLayout clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeckLayout copyWith(void Function(DeckLayout) updates) =>
      super.copyWith((message) => updates(message as DeckLayout)) as DeckLayout;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeckLayout() / DeckLayout.new instead')
  static DeckLayout create() => DeckLayout._();
  static $pb.GeneratedMessage $_createMessage() => DeckLayout._();
  @$core.override
  DeckLayout createEmptyInstance() => DeckLayout._();
  @$core.pragma('dart2js:noInline')
  static DeckLayout getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeckLayout>(DeckLayout.$_createMessage);
  static DeckLayout? _defaultInstance;

  /// Off until the person turns it on; the columns stay while it is off.
  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);

  /// Left to right, at most 12.
  @$pb.TagNumber(2)
  $pb.PbList<DeckColumn> get columns => $_getList(1);
}

class DeckColumn extends $pb.GeneratedMessage {
  factory DeckColumn({
    $core.String? id,
    $core.String? kind,
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? params,
    $core.String? title,
    $core.int? width,
  }) {
    final result = DeckColumn._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (params != null) result.params.addEntries(params);
    if (title != null) result.title = title;
    if (width != null) result.width = width;
    return result;
  }

  DeckColumn._();

  factory DeckColumn.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeckColumn()..mergeFromBuffer(data, registry);
  factory DeckColumn.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeckColumn()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeckColumn',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeckColumn.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'kind')
    ..m<$core.String, $core.String>(3, _omitFieldNames ? '' : 'params',
        entryClassName: 'DeckColumn.ParamsEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.identity.v1'))
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aI(5, _omitFieldNames ? '' : 'width')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeckColumn clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeckColumn copyWith(void Function(DeckColumn) updates) =>
      super.copyWith((message) => updates(message as DeckColumn)) as DeckColumn;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeckColumn() / DeckColumn.new instead')
  static DeckColumn create() => DeckColumn._();
  static $pb.GeneratedMessage $_createMessage() => DeckColumn._();
  @$core.override
  DeckColumn createEmptyInstance() => DeckColumn._();
  @$core.pragma('dart2js:noInline')
  static DeckColumn getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeckColumn>(DeckColumn.$_createMessage);
  static DeckColumn? _defaultInstance;

  /// Chosen by the client, unique within the layout.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// What it shows, as the client names it ("notes-home", "chat-conversation").
  @$pb.TagNumber(2)
  $core.String get kind => $_getSZ(1);
  @$pb.TagNumber(2)
  set kind($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// What it shows within its kind (a list's ID, a hashtag).
  @$pb.TagNumber(3)
  $pb.PbMap<$core.String, $core.String> get params => $_getMap(2);

  /// The name of what it shows as last seen; empty: the kind's name.
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  /// In CSS pixels.
  @$pb.TagNumber(5)
  $core.int get width => $_getIZ(4);
  @$pb.TagNumber(5)
  set width($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasWidth() => $_has(4);
  @$pb.TagNumber(5)
  void clearWidth() => $_clearField(5);
}

/// Design tokens recoloured, per theme: a token name ("bg", "ink-soft", ...)
/// to #rrggbb, at most 64 per theme. A client ignores names it does not know.
class ThemeColors extends $pb.GeneratedMessage {
  factory ThemeColors({
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? light,
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? dark,
  }) {
    final result = ThemeColors._();
    if (light != null) result.light.addEntries(light);
    if (dark != null) result.dark.addEntries(dark);
    return result;
  }

  ThemeColors._();

  factory ThemeColors.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThemeColors()..mergeFromBuffer(data, registry);
  factory ThemeColors.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThemeColors()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThemeColors',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ThemeColors.$_createMessage)
    ..m<$core.String, $core.String>(1, _omitFieldNames ? '' : 'light',
        entryClassName: 'ThemeColors.LightEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.identity.v1'))
    ..m<$core.String, $core.String>(2, _omitFieldNames ? '' : 'dark',
        entryClassName: 'ThemeColors.DarkEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.identity.v1'))
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThemeColors clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThemeColors copyWith(void Function(ThemeColors) updates) =>
      super.copyWith((message) => updates(message as ThemeColors))
          as ThemeColors;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ThemeColors() / ThemeColors.new instead')
  static ThemeColors create() => ThemeColors._();
  static $pb.GeneratedMessage $_createMessage() => ThemeColors._();
  @$core.override
  ThemeColors createEmptyInstance() => ThemeColors._();
  @$core.pragma('dart2js:noInline')
  static ThemeColors getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ThemeColors>(
          ThemeColors.$_createMessage);
  static ThemeColors? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbMap<$core.String, $core.String> get light => $_getMap(0);

  @$pb.TagNumber(2)
  $pb.PbMap<$core.String, $core.String> get dark => $_getMap(1);
}

/// The account's settings, two groups that are read and replaced as a whole.
class Settings extends $pb.GeneratedMessage {
  factory Settings({
    PrivacySettings? privacy,
    AppearanceSettings? appearance,
  }) {
    final result = Settings._();
    if (privacy != null) result.privacy = privacy;
    if (appearance != null) result.appearance = appearance;
    return result;
  }

  Settings._();

  factory Settings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settings()..mergeFromBuffer(data, registry);
  factory Settings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Settings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Settings.$_createMessage)
    ..aOM<PrivacySettings>(1, _omitFieldNames ? '' : 'privacy',
        subBuilder: PrivacySettings.$_createMessage)
    ..aOM<AppearanceSettings>(2, _omitFieldNames ? '' : 'appearance',
        subBuilder: AppearanceSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settings copyWith(void Function(Settings) updates) =>
      super.copyWith((message) => updates(message as Settings)) as Settings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Settings() / Settings.new instead')
  static Settings create() => Settings._();
  static $pb.GeneratedMessage $_createMessage() => Settings._();
  @$core.override
  Settings createEmptyInstance() => Settings._();
  @$core.pragma('dart2js:noInline')
  static Settings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Settings>(Settings.$_createMessage);
  static Settings? _defaultInstance;

  @$pb.TagNumber(1)
  PrivacySettings get privacy => $_getN(0);
  @$pb.TagNumber(1)
  set privacy(PrivacySettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrivacy() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrivacy() => $_clearField(1);
  @$pb.TagNumber(1)
  PrivacySettings ensurePrivacy() => $_ensure(0);

  @$pb.TagNumber(2)
  AppearanceSettings get appearance => $_getN(1);
  @$pb.TagNumber(2)
  set appearance(AppearanceSettings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAppearance() => $_has(1);
  @$pb.TagNumber(2)
  void clearAppearance() => $_clearField(2);
  @$pb.TagNumber(2)
  AppearanceSettings ensureAppearance() => $_ensure(1);
}

class GetSettingsRequest extends $pb.GeneratedMessage {
  factory GetSettingsRequest() => GetSettingsRequest._();

  GetSettingsRequest._();

  factory GetSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsRequest copyWith(void Function(GetSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetSettingsRequest))
          as GetSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSettingsRequest() / GetSettingsRequest.new instead')
  static GetSettingsRequest create() => GetSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSettingsRequest._();
  @$core.override
  GetSettingsRequest createEmptyInstance() => GetSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSettingsRequest>(
          GetSettingsRequest.$_createMessage);
  static GetSettingsRequest? _defaultInstance;
}

class GetSettingsResponse extends $pb.GeneratedMessage {
  factory GetSettingsResponse({
    Settings? settings,
  }) {
    final result = GetSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetSettingsResponse._();

  factory GetSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetSettingsResponse.$_createMessage)
    ..aOM<Settings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: Settings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsResponse copyWith(void Function(GetSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetSettingsResponse))
          as GetSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetSettingsResponse() / GetSettingsResponse.new instead')
  static GetSettingsResponse create() => GetSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSettingsResponse._();
  @$core.override
  GetSettingsResponse createEmptyInstance() => GetSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSettingsResponse>(
          GetSettingsResponse.$_createMessage);
  static GetSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Settings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(Settings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  Settings ensureSettings() => $_ensure(0);
}

class UpdateSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateSettingsRequest({
    PrivacySettings? privacy,
    AppearanceSettings? appearance,
  }) {
    final result = UpdateSettingsRequest._();
    if (privacy != null) result.privacy = privacy;
    if (appearance != null) result.appearance = appearance;
    return result;
  }

  UpdateSettingsRequest._();

  factory UpdateSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateSettingsRequest.$_createMessage)
    ..aOM<PrivacySettings>(1, _omitFieldNames ? '' : 'privacy',
        subBuilder: PrivacySettings.$_createMessage)
    ..aOM<AppearanceSettings>(2, _omitFieldNames ? '' : 'appearance',
        subBuilder: AppearanceSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsRequest copyWith(
          void Function(UpdateSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSettingsRequest))
          as UpdateSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSettingsRequest() / UpdateSettingsRequest.new instead')
  static UpdateSettingsRequest create() => UpdateSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSettingsRequest._();
  @$core.override
  UpdateSettingsRequest createEmptyInstance() => UpdateSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSettingsRequest>(
          UpdateSettingsRequest.$_createMessage);
  static UpdateSettingsRequest? _defaultInstance;

  /// Fields present replace the stored group as a whole.
  @$pb.TagNumber(1)
  PrivacySettings get privacy => $_getN(0);
  @$pb.TagNumber(1)
  set privacy(PrivacySettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrivacy() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrivacy() => $_clearField(1);
  @$pb.TagNumber(1)
  PrivacySettings ensurePrivacy() => $_ensure(0);

  @$pb.TagNumber(2)
  AppearanceSettings get appearance => $_getN(1);
  @$pb.TagNumber(2)
  set appearance(AppearanceSettings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAppearance() => $_has(1);
  @$pb.TagNumber(2)
  void clearAppearance() => $_clearField(2);
  @$pb.TagNumber(2)
  AppearanceSettings ensureAppearance() => $_ensure(1);
}

class UpdateSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateSettingsResponse({
    Settings? settings,
  }) {
    final result = UpdateSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateSettingsResponse._();

  factory UpdateSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateSettingsResponse.$_createMessage)
    ..aOM<Settings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: Settings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsResponse copyWith(
          void Function(UpdateSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSettingsResponse))
          as UpdateSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSettingsResponse() / UpdateSettingsResponse.new instead')
  static UpdateSettingsResponse create() => UpdateSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSettingsResponse._();
  @$core.override
  UpdateSettingsResponse createEmptyInstance() => UpdateSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSettingsResponse>(
          UpdateSettingsResponse.$_createMessage);
  static UpdateSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Settings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(Settings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  Settings ensureSettings() => $_ensure(0);
}

class SetBirthdateRequest extends $pb.GeneratedMessage {
  factory SetBirthdateRequest({
    $core.String? birthdate,
  }) {
    final result = SetBirthdateRequest._();
    if (birthdate != null) result.birthdate = birthdate;
    return result;
  }

  SetBirthdateRequest._();

  factory SetBirthdateRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBirthdateRequest()..mergeFromBuffer(data, registry);
  factory SetBirthdateRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBirthdateRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBirthdateRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SetBirthdateRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'birthdate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBirthdateRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBirthdateRequest copyWith(void Function(SetBirthdateRequest) updates) =>
      super.copyWith((message) => updates(message as SetBirthdateRequest))
          as SetBirthdateRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetBirthdateRequest() / SetBirthdateRequest.new instead')
  static SetBirthdateRequest create() => SetBirthdateRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetBirthdateRequest._();
  @$core.override
  SetBirthdateRequest createEmptyInstance() => SetBirthdateRequest._();
  @$core.pragma('dart2js:noInline')
  static SetBirthdateRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBirthdateRequest>(
          SetBirthdateRequest.$_createMessage);
  static SetBirthdateRequest? _defaultInstance;

  /// YYYY-MM-DD.
  @$pb.TagNumber(1)
  $core.String get birthdate => $_getSZ(0);
  @$pb.TagNumber(1)
  set birthdate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBirthdate() => $_has(0);
  @$pb.TagNumber(1)
  void clearBirthdate() => $_clearField(1);
}

class SetBirthdateResponse extends $pb.GeneratedMessage {
  factory SetBirthdateResponse({
    Me? me,
    Settings? settings,
  }) {
    final result = SetBirthdateResponse._();
    if (me != null) result.me = me;
    if (settings != null) result.settings = settings;
    return result;
  }

  SetBirthdateResponse._();

  factory SetBirthdateResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBirthdateResponse()..mergeFromBuffer(data, registry);
  factory SetBirthdateResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBirthdateResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBirthdateResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SetBirthdateResponse.$_createMessage)
    ..aOM<Me>(1, _omitFieldNames ? '' : 'me', subBuilder: Me.$_createMessage)
    ..aOM<Settings>(2, _omitFieldNames ? '' : 'settings',
        subBuilder: Settings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBirthdateResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBirthdateResponse copyWith(void Function(SetBirthdateResponse) updates) =>
      super.copyWith((message) => updates(message as SetBirthdateResponse))
          as SetBirthdateResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBirthdateResponse() / SetBirthdateResponse.new instead')
  static SetBirthdateResponse create() => SetBirthdateResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetBirthdateResponse._();
  @$core.override
  SetBirthdateResponse createEmptyInstance() => SetBirthdateResponse._();
  @$core.pragma('dart2js:noInline')
  static SetBirthdateResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBirthdateResponse>(
          SetBirthdateResponse.$_createMessage);
  static SetBirthdateResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Me get me => $_getN(0);
  @$pb.TagNumber(1)
  set me(Me value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMe() => $_has(0);
  @$pb.TagNumber(1)
  void clearMe() => $_clearField(1);
  @$pb.TagNumber(1)
  Me ensureMe() => $_ensure(0);

  /// With the defaults of the age group applied.
  @$pb.TagNumber(2)
  Settings get settings => $_getN(1);
  @$pb.TagNumber(2)
  set settings(Settings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSettings() => $_has(1);
  @$pb.TagNumber(2)
  void clearSettings() => $_clearField(2);
  @$pb.TagNumber(2)
  Settings ensureSettings() => $_ensure(1);
}

/// Password changes, new passkeys and turning TOTP on or off are also told to
/// the account's address by mail.
class ChangePasswordRequest extends $pb.GeneratedMessage {
  factory ChangePasswordRequest({
    $core.String? currentPassword,
    $core.String? newPassword,
  }) {
    final result = ChangePasswordRequest._();
    if (currentPassword != null) result.currentPassword = currentPassword;
    if (newPassword != null) result.newPassword = newPassword;
    return result;
  }

  ChangePasswordRequest._();

  factory ChangePasswordRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangePasswordRequest()..mergeFromBuffer(data, registry);
  factory ChangePasswordRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangePasswordRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangePasswordRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ChangePasswordRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'currentPassword')
    ..aOS(2, _omitFieldNames ? '' : 'newPassword')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangePasswordRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangePasswordRequest copyWith(
          void Function(ChangePasswordRequest) updates) =>
      super.copyWith((message) => updates(message as ChangePasswordRequest))
          as ChangePasswordRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChangePasswordRequest() / ChangePasswordRequest.new instead')
  static ChangePasswordRequest create() => ChangePasswordRequest._();
  static $pb.GeneratedMessage $_createMessage() => ChangePasswordRequest._();
  @$core.override
  ChangePasswordRequest createEmptyInstance() => ChangePasswordRequest._();
  @$core.pragma('dart2js:noInline')
  static ChangePasswordRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangePasswordRequest>(
          ChangePasswordRequest.$_createMessage);
  static ChangePasswordRequest? _defaultInstance;

  /// Empty when the account has no password yet (passkey-only).
  @$pb.TagNumber(1)
  $core.String get currentPassword => $_getSZ(0);
  @$pb.TagNumber(1)
  set currentPassword($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCurrentPassword() => $_has(0);
  @$pb.TagNumber(1)
  void clearCurrentPassword() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get newPassword => $_getSZ(1);
  @$pb.TagNumber(2)
  set newPassword($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewPassword() => $_clearField(2);
}

class ChangePasswordResponse extends $pb.GeneratedMessage {
  factory ChangePasswordResponse() => ChangePasswordResponse._();

  ChangePasswordResponse._();

  factory ChangePasswordResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangePasswordResponse()..mergeFromBuffer(data, registry);
  factory ChangePasswordResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangePasswordResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangePasswordResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ChangePasswordResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangePasswordResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangePasswordResponse copyWith(
          void Function(ChangePasswordResponse) updates) =>
      super.copyWith((message) => updates(message as ChangePasswordResponse))
          as ChangePasswordResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChangePasswordResponse() / ChangePasswordResponse.new instead')
  static ChangePasswordResponse create() => ChangePasswordResponse._();
  static $pb.GeneratedMessage $_createMessage() => ChangePasswordResponse._();
  @$core.override
  ChangePasswordResponse createEmptyInstance() => ChangePasswordResponse._();
  @$core.pragma('dart2js:noInline')
  static ChangePasswordResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangePasswordResponse>(
          ChangePasswordResponse.$_createMessage);
  static ChangePasswordResponse? _defaultInstance;
}

class ChangeEmailRequest extends $pb.GeneratedMessage {
  factory ChangeEmailRequest({
    $core.String? newEmail,
    $core.String? currentPassword,
  }) {
    final result = ChangeEmailRequest._();
    if (newEmail != null) result.newEmail = newEmail;
    if (currentPassword != null) result.currentPassword = currentPassword;
    return result;
  }

  ChangeEmailRequest._();

  factory ChangeEmailRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeEmailRequest()..mergeFromBuffer(data, registry);
  factory ChangeEmailRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeEmailRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangeEmailRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ChangeEmailRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'newEmail')
    ..aOS(2, _omitFieldNames ? '' : 'currentPassword')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeEmailRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeEmailRequest copyWith(void Function(ChangeEmailRequest) updates) =>
      super.copyWith((message) => updates(message as ChangeEmailRequest))
          as ChangeEmailRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChangeEmailRequest() / ChangeEmailRequest.new instead')
  static ChangeEmailRequest create() => ChangeEmailRequest._();
  static $pb.GeneratedMessage $_createMessage() => ChangeEmailRequest._();
  @$core.override
  ChangeEmailRequest createEmptyInstance() => ChangeEmailRequest._();
  @$core.pragma('dart2js:noInline')
  static ChangeEmailRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangeEmailRequest>(
          ChangeEmailRequest.$_createMessage);
  static ChangeEmailRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get newEmail => $_getSZ(0);
  @$pb.TagNumber(1)
  set newEmail($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNewEmail() => $_has(0);
  @$pb.TagNumber(1)
  void clearNewEmail() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get currentPassword => $_getSZ(1);
  @$pb.TagNumber(2)
  set currentPassword($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCurrentPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearCurrentPassword() => $_clearField(2);
}

/// A verification mail is sent to the new address; the change applies on verify.
class ChangeEmailResponse extends $pb.GeneratedMessage {
  factory ChangeEmailResponse() => ChangeEmailResponse._();

  ChangeEmailResponse._();

  factory ChangeEmailResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeEmailResponse()..mergeFromBuffer(data, registry);
  factory ChangeEmailResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChangeEmailResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChangeEmailResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ChangeEmailResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeEmailResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChangeEmailResponse copyWith(void Function(ChangeEmailResponse) updates) =>
      super.copyWith((message) => updates(message as ChangeEmailResponse))
          as ChangeEmailResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ChangeEmailResponse() / ChangeEmailResponse.new instead')
  static ChangeEmailResponse create() => ChangeEmailResponse._();
  static $pb.GeneratedMessage $_createMessage() => ChangeEmailResponse._();
  @$core.override
  ChangeEmailResponse createEmptyInstance() => ChangeEmailResponse._();
  @$core.pragma('dart2js:noInline')
  static ChangeEmailResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChangeEmailResponse>(
          ChangeEmailResponse.$_createMessage);
  static ChangeEmailResponse? _defaultInstance;
}

/// A signed-in device of the account.
class Session extends $pb.GeneratedMessage {
  factory Session({
    $core.String? id,
    ClientInfo? client,
    $core.String? ip,
    $core.String? location,
    $0.Timestamp? createdAt,
    $0.Timestamp? lastActiveAt,
    $core.bool? current,
    $core.bool? addedBySwitch,
    $core.bool? parked,
    $0.Timestamp? lastSwitchedAt,
  }) {
    final result = Session._();
    if (id != null) result.id = id;
    if (client != null) result.client = client;
    if (ip != null) result.ip = ip;
    if (location != null) result.location = location;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastActiveAt != null) result.lastActiveAt = lastActiveAt;
    if (current != null) result.current = current;
    if (addedBySwitch != null) result.addedBySwitch = addedBySwitch;
    if (parked != null) result.parked = parked;
    if (lastSwitchedAt != null) result.lastSwitchedAt = lastSwitchedAt;
    return result;
  }

  Session._();

  factory Session.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Session()..mergeFromBuffer(data, registry);
  factory Session.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Session()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Session',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Session.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<ClientInfo>(2, _omitFieldNames ? '' : 'client',
        subBuilder: ClientInfo.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'ip')
    ..aOS(4, _omitFieldNames ? '' : 'location')
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'lastActiveAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'current')
    ..aOB(8, _omitFieldNames ? '' : 'addedBySwitch')
    ..aOB(9, _omitFieldNames ? '' : 'parked')
    ..aOM<$0.Timestamp>(10, _omitFieldNames ? '' : 'lastSwitchedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Session clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Session copyWith(void Function(Session) updates) =>
      super.copyWith((message) => updates(message as Session)) as Session;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Session() / Session.new instead')
  static Session create() => Session._();
  static $pb.GeneratedMessage $_createMessage() => Session._();
  @$core.override
  Session createEmptyInstance() => Session._();
  @$core.pragma('dart2js:noInline')
  static Session getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Session>(Session.$_createMessage);
  static Session? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ClientInfo get client => $_getN(1);
  @$pb.TagNumber(2)
  set client(ClientInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasClient() => $_has(1);
  @$pb.TagNumber(2)
  void clearClient() => $_clearField(2);
  @$pb.TagNumber(2)
  ClientInfo ensureClient() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get ip => $_getSZ(2);
  @$pb.TagNumber(3)
  set ip($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIp() => $_has(2);
  @$pb.TagNumber(3)
  void clearIp() => $_clearField(3);

  /// Coarse location derived from the IP (may be empty).
  @$pb.TagNumber(4)
  $core.String get location => $_getSZ(3);
  @$pb.TagNumber(4)
  set location($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLocation() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocation() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.Timestamp get createdAt => $_getN(4);
  @$pb.TagNumber(5)
  set createdAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureCreatedAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.Timestamp get lastActiveAt => $_getN(5);
  @$pb.TagNumber(6)
  set lastActiveAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasLastActiveAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearLastActiveAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureLastActiveAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get current => $_getBF(6);
  @$pb.TagNumber(7)
  set current($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCurrent() => $_has(6);
  @$pb.TagNumber(7)
  void clearCurrent() => $_clearField(7);

  /// Added beside another account on that device (account switching).
  @$pb.TagNumber(8)
  $core.bool get addedBySwitch => $_getBF(7);
  @$pb.TagNumber(8)
  set addedBySwitch($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAddedBySwitch() => $_has(7);
  @$pb.TagNumber(8)
  void clearAddedBySwitch() => $_clearField(8);

  /// Parked on that device: another account is the active one there.
  @$pb.TagNumber(9)
  $core.bool get parked => $_getBF(8);
  @$pb.TagNumber(9)
  set parked($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasParked() => $_has(8);
  @$pb.TagNumber(9)
  void clearParked() => $_clearField(9);

  /// Last time this account was switched to on that device.
  @$pb.TagNumber(10)
  $0.Timestamp get lastSwitchedAt => $_getN(9);
  @$pb.TagNumber(10)
  set lastSwitchedAt($0.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLastSwitchedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearLastSwitchedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.Timestamp ensureLastSwitchedAt() => $_ensure(9);
}

class ListSessionsRequest extends $pb.GeneratedMessage {
  factory ListSessionsRequest() => ListSessionsRequest._();

  ListSessionsRequest._();

  factory ListSessionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSessionsRequest()..mergeFromBuffer(data, registry);
  factory ListSessionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSessionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSessionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListSessionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSessionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSessionsRequest copyWith(void Function(ListSessionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSessionsRequest))
          as ListSessionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListSessionsRequest() / ListSessionsRequest.new instead')
  static ListSessionsRequest create() => ListSessionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSessionsRequest._();
  @$core.override
  ListSessionsRequest createEmptyInstance() => ListSessionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSessionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSessionsRequest>(
          ListSessionsRequest.$_createMessage);
  static ListSessionsRequest? _defaultInstance;
}

class ListSessionsResponse extends $pb.GeneratedMessage {
  factory ListSessionsResponse({
    $core.Iterable<Session>? sessions,
  }) {
    final result = ListSessionsResponse._();
    if (sessions != null) result.sessions.addAll(sessions);
    return result;
  }

  ListSessionsResponse._();

  factory ListSessionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSessionsResponse()..mergeFromBuffer(data, registry);
  factory ListSessionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSessionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSessionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListSessionsResponse.$_createMessage)
    ..pPM<Session>(1, _omitFieldNames ? '' : 'sessions',
        subBuilder: Session.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSessionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSessionsResponse copyWith(void Function(ListSessionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSessionsResponse))
          as ListSessionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSessionsResponse() / ListSessionsResponse.new instead')
  static ListSessionsResponse create() => ListSessionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSessionsResponse._();
  @$core.override
  ListSessionsResponse createEmptyInstance() => ListSessionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSessionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSessionsResponse>(
          ListSessionsResponse.$_createMessage);
  static ListSessionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Session> get sessions => $_getList(0);
}

class RevokeSessionRequest extends $pb.GeneratedMessage {
  factory RevokeSessionRequest({
    $core.String? sessionId,
  }) {
    final result = RevokeSessionRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    return result;
  }

  RevokeSessionRequest._();

  factory RevokeSessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSessionRequest()..mergeFromBuffer(data, registry);
  factory RevokeSessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeSessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RevokeSessionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSessionRequest copyWith(void Function(RevokeSessionRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeSessionRequest))
          as RevokeSessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeSessionRequest() / RevokeSessionRequest.new instead')
  static RevokeSessionRequest create() => RevokeSessionRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeSessionRequest._();
  @$core.override
  RevokeSessionRequest createEmptyInstance() => RevokeSessionRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeSessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeSessionRequest>(
          RevokeSessionRequest.$_createMessage);
  static RevokeSessionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);
}

class RevokeSessionResponse extends $pb.GeneratedMessage {
  factory RevokeSessionResponse() => RevokeSessionResponse._();

  RevokeSessionResponse._();

  factory RevokeSessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSessionResponse()..mergeFromBuffer(data, registry);
  factory RevokeSessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeSessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RevokeSessionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSessionResponse copyWith(
          void Function(RevokeSessionResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeSessionResponse))
          as RevokeSessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeSessionResponse() / RevokeSessionResponse.new instead')
  static RevokeSessionResponse create() => RevokeSessionResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeSessionResponse._();
  @$core.override
  RevokeSessionResponse createEmptyInstance() => RevokeSessionResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeSessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeSessionResponse>(
          RevokeSessionResponse.$_createMessage);
  static RevokeSessionResponse? _defaultInstance;
}

/// A passkey registered on the account.
class Passkey extends $pb.GeneratedMessage {
  factory Passkey({
    $core.String? id,
    $core.String? name,
    $0.Timestamp? createdAt,
    $0.Timestamp? lastUsedAt,
  }) {
    final result = Passkey._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastUsedAt != null) result.lastUsedAt = lastUsedAt;
    return result;
  }

  Passkey._();

  factory Passkey.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Passkey()..mergeFromBuffer(data, registry);
  factory Passkey.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Passkey()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Passkey',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Passkey.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'lastUsedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Passkey clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Passkey copyWith(void Function(Passkey) updates) =>
      super.copyWith((message) => updates(message as Passkey)) as Passkey;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Passkey() / Passkey.new instead')
  static Passkey create() => Passkey._();
  static $pb.GeneratedMessage $_createMessage() => Passkey._();
  @$core.override
  Passkey createEmptyInstance() => Passkey._();
  @$core.pragma('dart2js:noInline')
  static Passkey getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Passkey>(Passkey.$_createMessage);
  static Passkey? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The label given at registration.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get createdAt => $_getN(2);
  @$pb.TagNumber(3)
  set createdAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCreatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearCreatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureCreatedAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $0.Timestamp get lastUsedAt => $_getN(3);
  @$pb.TagNumber(4)
  set lastUsedAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLastUsedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLastUsedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureLastUsedAt() => $_ensure(3);
}

class ListPasskeysRequest extends $pb.GeneratedMessage {
  factory ListPasskeysRequest() => ListPasskeysRequest._();

  ListPasskeysRequest._();

  factory ListPasskeysRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPasskeysRequest()..mergeFromBuffer(data, registry);
  factory ListPasskeysRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPasskeysRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPasskeysRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListPasskeysRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPasskeysRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPasskeysRequest copyWith(void Function(ListPasskeysRequest) updates) =>
      super.copyWith((message) => updates(message as ListPasskeysRequest))
          as ListPasskeysRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListPasskeysRequest() / ListPasskeysRequest.new instead')
  static ListPasskeysRequest create() => ListPasskeysRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPasskeysRequest._();
  @$core.override
  ListPasskeysRequest createEmptyInstance() => ListPasskeysRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPasskeysRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPasskeysRequest>(
          ListPasskeysRequest.$_createMessage);
  static ListPasskeysRequest? _defaultInstance;
}

class ListPasskeysResponse extends $pb.GeneratedMessage {
  factory ListPasskeysResponse({
    $core.Iterable<Passkey>? passkeys,
  }) {
    final result = ListPasskeysResponse._();
    if (passkeys != null) result.passkeys.addAll(passkeys);
    return result;
  }

  ListPasskeysResponse._();

  factory ListPasskeysResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPasskeysResponse()..mergeFromBuffer(data, registry);
  factory ListPasskeysResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPasskeysResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPasskeysResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListPasskeysResponse.$_createMessage)
    ..pPM<Passkey>(1, _omitFieldNames ? '' : 'passkeys',
        subBuilder: Passkey.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPasskeysResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPasskeysResponse copyWith(void Function(ListPasskeysResponse) updates) =>
      super.copyWith((message) => updates(message as ListPasskeysResponse))
          as ListPasskeysResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPasskeysResponse() / ListPasskeysResponse.new instead')
  static ListPasskeysResponse create() => ListPasskeysResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPasskeysResponse._();
  @$core.override
  ListPasskeysResponse createEmptyInstance() => ListPasskeysResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPasskeysResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPasskeysResponse>(
          ListPasskeysResponse.$_createMessage);
  static ListPasskeysResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Passkey> get passkeys => $_getList(0);
}

class DeletePasskeyRequest extends $pb.GeneratedMessage {
  factory DeletePasskeyRequest({
    $core.String? passkeyId,
  }) {
    final result = DeletePasskeyRequest._();
    if (passkeyId != null) result.passkeyId = passkeyId;
    return result;
  }

  DeletePasskeyRequest._();

  factory DeletePasskeyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePasskeyRequest()..mergeFromBuffer(data, registry);
  factory DeletePasskeyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePasskeyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePasskeyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeletePasskeyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'passkeyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePasskeyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePasskeyRequest copyWith(void Function(DeletePasskeyRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePasskeyRequest))
          as DeletePasskeyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePasskeyRequest() / DeletePasskeyRequest.new instead')
  static DeletePasskeyRequest create() => DeletePasskeyRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePasskeyRequest._();
  @$core.override
  DeletePasskeyRequest createEmptyInstance() => DeletePasskeyRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePasskeyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePasskeyRequest>(
          DeletePasskeyRequest.$_createMessage);
  static DeletePasskeyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get passkeyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set passkeyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPasskeyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPasskeyId() => $_clearField(1);
}

class DeletePasskeyResponse extends $pb.GeneratedMessage {
  factory DeletePasskeyResponse() => DeletePasskeyResponse._();

  DeletePasskeyResponse._();

  factory DeletePasskeyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePasskeyResponse()..mergeFromBuffer(data, registry);
  factory DeletePasskeyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePasskeyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePasskeyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeletePasskeyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePasskeyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePasskeyResponse copyWith(
          void Function(DeletePasskeyResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePasskeyResponse))
          as DeletePasskeyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePasskeyResponse() / DeletePasskeyResponse.new instead')
  static DeletePasskeyResponse create() => DeletePasskeyResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePasskeyResponse._();
  @$core.override
  DeletePasskeyResponse createEmptyInstance() => DeletePasskeyResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePasskeyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePasskeyResponse>(
          DeletePasskeyResponse.$_createMessage);
  static DeletePasskeyResponse? _defaultInstance;
}

class BeginTotpSetupRequest extends $pb.GeneratedMessage {
  factory BeginTotpSetupRequest() => BeginTotpSetupRequest._();

  BeginTotpSetupRequest._();

  factory BeginTotpSetupRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginTotpSetupRequest()..mergeFromBuffer(data, registry);
  factory BeginTotpSetupRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginTotpSetupRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginTotpSetupRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginTotpSetupRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginTotpSetupRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginTotpSetupRequest copyWith(
          void Function(BeginTotpSetupRequest) updates) =>
      super.copyWith((message) => updates(message as BeginTotpSetupRequest))
          as BeginTotpSetupRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginTotpSetupRequest() / BeginTotpSetupRequest.new instead')
  static BeginTotpSetupRequest create() => BeginTotpSetupRequest._();
  static $pb.GeneratedMessage $_createMessage() => BeginTotpSetupRequest._();
  @$core.override
  BeginTotpSetupRequest createEmptyInstance() => BeginTotpSetupRequest._();
  @$core.pragma('dart2js:noInline')
  static BeginTotpSetupRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginTotpSetupRequest>(
          BeginTotpSetupRequest.$_createMessage);
  static BeginTotpSetupRequest? _defaultInstance;
}

class BeginTotpSetupResponse extends $pb.GeneratedMessage {
  factory BeginTotpSetupResponse({
    $core.String? secret,
    $core.String? otpauthUrl,
  }) {
    final result = BeginTotpSetupResponse._();
    if (secret != null) result.secret = secret;
    if (otpauthUrl != null) result.otpauthUrl = otpauthUrl;
    return result;
  }

  BeginTotpSetupResponse._();

  factory BeginTotpSetupResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginTotpSetupResponse()..mergeFromBuffer(data, registry);
  factory BeginTotpSetupResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginTotpSetupResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginTotpSetupResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginTotpSetupResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'secret')
    ..aOS(2, _omitFieldNames ? '' : 'otpauthUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginTotpSetupResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginTotpSetupResponse copyWith(
          void Function(BeginTotpSetupResponse) updates) =>
      super.copyWith((message) => updates(message as BeginTotpSetupResponse))
          as BeginTotpSetupResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginTotpSetupResponse() / BeginTotpSetupResponse.new instead')
  static BeginTotpSetupResponse create() => BeginTotpSetupResponse._();
  static $pb.GeneratedMessage $_createMessage() => BeginTotpSetupResponse._();
  @$core.override
  BeginTotpSetupResponse createEmptyInstance() => BeginTotpSetupResponse._();
  @$core.pragma('dart2js:noInline')
  static BeginTotpSetupResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginTotpSetupResponse>(
          BeginTotpSetupResponse.$_createMessage);
  static BeginTotpSetupResponse? _defaultInstance;

  /// Base32 secret for manual entry.
  @$pb.TagNumber(1)
  $core.String get secret => $_getSZ(0);
  @$pb.TagNumber(1)
  set secret($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSecret() => $_has(0);
  @$pb.TagNumber(1)
  void clearSecret() => $_clearField(1);

  /// otpauth:// URI to render as a QR code.
  @$pb.TagNumber(2)
  $core.String get otpauthUrl => $_getSZ(1);
  @$pb.TagNumber(2)
  set otpauthUrl($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOtpauthUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearOtpauthUrl() => $_clearField(2);
}

class EnableTotpRequest extends $pb.GeneratedMessage {
  factory EnableTotpRequest({
    $core.String? code,
    $core.String? currentPassword,
  }) {
    final result = EnableTotpRequest._();
    if (code != null) result.code = code;
    if (currentPassword != null) result.currentPassword = currentPassword;
    return result;
  }

  EnableTotpRequest._();

  factory EnableTotpRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableTotpRequest()..mergeFromBuffer(data, registry);
  factory EnableTotpRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableTotpRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EnableTotpRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: EnableTotpRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..aOS(2, _omitFieldNames ? '' : 'currentPassword')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableTotpRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableTotpRequest copyWith(void Function(EnableTotpRequest) updates) =>
      super.copyWith((message) => updates(message as EnableTotpRequest))
          as EnableTotpRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EnableTotpRequest() / EnableTotpRequest.new instead')
  static EnableTotpRequest create() => EnableTotpRequest._();
  static $pb.GeneratedMessage $_createMessage() => EnableTotpRequest._();
  @$core.override
  EnableTotpRequest createEmptyInstance() => EnableTotpRequest._();
  @$core.pragma('dart2js:noInline')
  static EnableTotpRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EnableTotpRequest>(
          EnableTotpRequest.$_createMessage);
  static EnableTotpRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);

  /// The account password (ignored when the account has none), so a session
  /// alone cannot put the account behind an authenticator someone else holds.
  @$pb.TagNumber(2)
  $core.String get currentPassword => $_getSZ(1);
  @$pb.TagNumber(2)
  set currentPassword($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCurrentPassword() => $_has(1);
  @$pb.TagNumber(2)
  void clearCurrentPassword() => $_clearField(2);
}

class EnableTotpResponse extends $pb.GeneratedMessage {
  factory EnableTotpResponse({
    $core.Iterable<$core.String>? recoveryCodes,
  }) {
    final result = EnableTotpResponse._();
    if (recoveryCodes != null) result.recoveryCodes.addAll(recoveryCodes);
    return result;
  }

  EnableTotpResponse._();

  factory EnableTotpResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableTotpResponse()..mergeFromBuffer(data, registry);
  factory EnableTotpResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableTotpResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EnableTotpResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: EnableTotpResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'recoveryCodes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableTotpResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableTotpResponse copyWith(void Function(EnableTotpResponse) updates) =>
      super.copyWith((message) => updates(message as EnableTotpResponse))
          as EnableTotpResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EnableTotpResponse() / EnableTotpResponse.new instead')
  static EnableTotpResponse create() => EnableTotpResponse._();
  static $pb.GeneratedMessage $_createMessage() => EnableTotpResponse._();
  @$core.override
  EnableTotpResponse createEmptyInstance() => EnableTotpResponse._();
  @$core.pragma('dart2js:noInline')
  static EnableTotpResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EnableTotpResponse>(
          EnableTotpResponse.$_createMessage);
  static EnableTotpResponse? _defaultInstance;

  /// One-time recovery codes; shown once.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get recoveryCodes => $_getList(0);
}

class DisableTotpRequest extends $pb.GeneratedMessage {
  factory DisableTotpRequest({
    $core.String? code,
  }) {
    final result = DisableTotpRequest._();
    if (code != null) result.code = code;
    return result;
  }

  DisableTotpRequest._();

  factory DisableTotpRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableTotpRequest()..mergeFromBuffer(data, registry);
  factory DisableTotpRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableTotpRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DisableTotpRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DisableTotpRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableTotpRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableTotpRequest copyWith(void Function(DisableTotpRequest) updates) =>
      super.copyWith((message) => updates(message as DisableTotpRequest))
          as DisableTotpRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DisableTotpRequest() / DisableTotpRequest.new instead')
  static DisableTotpRequest create() => DisableTotpRequest._();
  static $pb.GeneratedMessage $_createMessage() => DisableTotpRequest._();
  @$core.override
  DisableTotpRequest createEmptyInstance() => DisableTotpRequest._();
  @$core.pragma('dart2js:noInline')
  static DisableTotpRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DisableTotpRequest>(
          DisableTotpRequest.$_createMessage);
  static DisableTotpRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);
}

class DisableTotpResponse extends $pb.GeneratedMessage {
  factory DisableTotpResponse() => DisableTotpResponse._();

  DisableTotpResponse._();

  factory DisableTotpResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableTotpResponse()..mergeFromBuffer(data, registry);
  factory DisableTotpResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableTotpResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DisableTotpResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DisableTotpResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableTotpResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableTotpResponse copyWith(void Function(DisableTotpResponse) updates) =>
      super.copyWith((message) => updates(message as DisableTotpResponse))
          as DisableTotpResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DisableTotpResponse() / DisableTotpResponse.new instead')
  static DisableTotpResponse create() => DisableTotpResponse._();
  static $pb.GeneratedMessage $_createMessage() => DisableTotpResponse._();
  @$core.override
  DisableTotpResponse createEmptyInstance() => DisableTotpResponse._();
  @$core.pragma('dart2js:noInline')
  static DisableTotpResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DisableTotpResponse>(
          DisableTotpResponse.$_createMessage);
  static DisableTotpResponse? _defaultInstance;
}

/// One entry of the account's security log.
class SecurityEvent extends $pb.GeneratedMessage {
  factory SecurityEvent({
    $core.String? id,
    $core.String? type,
    $core.String? ip,
    $core.String? deviceName,
    $core.String? location,
    $0.Timestamp? createdAt,
  }) {
    final result = SecurityEvent._();
    if (id != null) result.id = id;
    if (type != null) result.type = type;
    if (ip != null) result.ip = ip;
    if (deviceName != null) result.deviceName = deviceName;
    if (location != null) result.location = location;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  SecurityEvent._();

  factory SecurityEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SecurityEvent()..mergeFromBuffer(data, registry);
  factory SecurityEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SecurityEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SecurityEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SecurityEvent.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'type')
    ..aOS(3, _omitFieldNames ? '' : 'ip')
    ..aOS(4, _omitFieldNames ? '' : 'deviceName')
    ..aOS(5, _omitFieldNames ? '' : 'location')
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SecurityEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SecurityEvent copyWith(void Function(SecurityEvent) updates) =>
      super.copyWith((message) => updates(message as SecurityEvent))
          as SecurityEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SecurityEvent() / SecurityEvent.new instead')
  static SecurityEvent create() => SecurityEvent._();
  static $pb.GeneratedMessage $_createMessage() => SecurityEvent._();
  @$core.override
  SecurityEvent createEmptyInstance() => SecurityEvent._();
  @$core.pragma('dart2js:noInline')
  static SecurityEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SecurityEvent>(
          SecurityEvent.$_createMessage);
  static SecurityEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// SIGN_IN | SIGN_IN_FAILED | SIGN_OUT | PASSWORD_CHANGED | EMAIL_CHANGED |
  /// PASSKEY_ADDED | PASSKEY_REMOVED | TOTP_ENABLED | TOTP_DISABLED |
  /// SESSION_REVOKED | DEVICE_LOGIN_APPROVED | DELETION_REQUESTED | ...
  @$pb.TagNumber(2)
  $core.String get type => $_getSZ(1);
  @$pb.TagNumber(2)
  set type($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasType() => $_has(1);
  @$pb.TagNumber(2)
  void clearType() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get ip => $_getSZ(2);
  @$pb.TagNumber(3)
  set ip($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIp() => $_has(2);
  @$pb.TagNumber(3)
  void clearIp() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get deviceName => $_getSZ(3);
  @$pb.TagNumber(4)
  set deviceName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDeviceName() => $_has(3);
  @$pb.TagNumber(4)
  void clearDeviceName() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get location => $_getSZ(4);
  @$pb.TagNumber(5)
  set location($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLocation() => $_has(4);
  @$pb.TagNumber(5)
  void clearLocation() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureCreatedAt() => $_ensure(5);
}

class ListSecurityEventsRequest extends $pb.GeneratedMessage {
  factory ListSecurityEventsRequest({
    $1.PageRequest? page,
  }) {
    final result = ListSecurityEventsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSecurityEventsRequest._();

  factory ListSecurityEventsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSecurityEventsRequest()..mergeFromBuffer(data, registry);
  factory ListSecurityEventsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSecurityEventsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSecurityEventsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListSecurityEventsRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSecurityEventsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSecurityEventsRequest copyWith(
          void Function(ListSecurityEventsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSecurityEventsRequest))
          as ListSecurityEventsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSecurityEventsRequest() / ListSecurityEventsRequest.new instead')
  static ListSecurityEventsRequest create() => ListSecurityEventsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSecurityEventsRequest._();
  @$core.override
  ListSecurityEventsRequest createEmptyInstance() =>
      ListSecurityEventsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSecurityEventsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSecurityEventsRequest>(
          ListSecurityEventsRequest.$_createMessage);
  static ListSecurityEventsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($1.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.PageRequest ensurePage() => $_ensure(0);
}

class ListSecurityEventsResponse extends $pb.GeneratedMessage {
  factory ListSecurityEventsResponse({
    $core.Iterable<SecurityEvent>? events,
    $1.PageInfo? page,
  }) {
    final result = ListSecurityEventsResponse._();
    if (events != null) result.events.addAll(events);
    if (page != null) result.page = page;
    return result;
  }

  ListSecurityEventsResponse._();

  factory ListSecurityEventsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSecurityEventsResponse()..mergeFromBuffer(data, registry);
  factory ListSecurityEventsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSecurityEventsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSecurityEventsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListSecurityEventsResponse.$_createMessage)
    ..pPM<SecurityEvent>(1, _omitFieldNames ? '' : 'events',
        subBuilder: SecurityEvent.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSecurityEventsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSecurityEventsResponse copyWith(
          void Function(ListSecurityEventsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListSecurityEventsResponse))
          as ListSecurityEventsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSecurityEventsResponse() / ListSecurityEventsResponse.new instead')
  static ListSecurityEventsResponse create() => ListSecurityEventsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSecurityEventsResponse._();
  @$core.override
  ListSecurityEventsResponse createEmptyInstance() =>
      ListSecurityEventsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSecurityEventsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSecurityEventsResponse>(
          ListSecurityEventsResponse.$_createMessage);
  static ListSecurityEventsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SecurityEvent> get events => $_getList(0);

  @$pb.TagNumber(2)
  $1.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageInfo ensurePage() => $_ensure(1);
}

class RequestAccountDeletionRequest extends $pb.GeneratedMessage {
  factory RequestAccountDeletionRequest({
    $core.String? currentPassword,
    $core.String? reason,
  }) {
    final result = RequestAccountDeletionRequest._();
    if (currentPassword != null) result.currentPassword = currentPassword;
    if (reason != null) result.reason = reason;
    return result;
  }

  RequestAccountDeletionRequest._();

  factory RequestAccountDeletionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestAccountDeletionRequest()..mergeFromBuffer(data, registry);
  factory RequestAccountDeletionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestAccountDeletionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestAccountDeletionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestAccountDeletionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'currentPassword')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestAccountDeletionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestAccountDeletionRequest copyWith(
          void Function(RequestAccountDeletionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RequestAccountDeletionRequest))
          as RequestAccountDeletionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestAccountDeletionRequest() / RequestAccountDeletionRequest.new instead')
  static RequestAccountDeletionRequest create() =>
      RequestAccountDeletionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestAccountDeletionRequest._();
  @$core.override
  RequestAccountDeletionRequest createEmptyInstance() =>
      RequestAccountDeletionRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestAccountDeletionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestAccountDeletionRequest>(
          RequestAccountDeletionRequest.$_createMessage);
  static RequestAccountDeletionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get currentPassword => $_getSZ(0);
  @$pb.TagNumber(1)
  set currentPassword($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCurrentPassword() => $_has(0);
  @$pb.TagNumber(1)
  void clearCurrentPassword() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class RequestAccountDeletionResponse extends $pb.GeneratedMessage {
  factory RequestAccountDeletionResponse({
    $0.Timestamp? deletionScheduledAt,
  }) {
    final result = RequestAccountDeletionResponse._();
    if (deletionScheduledAt != null)
      result.deletionScheduledAt = deletionScheduledAt;
    return result;
  }

  RequestAccountDeletionResponse._();

  factory RequestAccountDeletionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestAccountDeletionResponse()..mergeFromBuffer(data, registry);
  factory RequestAccountDeletionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestAccountDeletionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestAccountDeletionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestAccountDeletionResponse.$_createMessage)
    ..aOM<$0.Timestamp>(1, _omitFieldNames ? '' : 'deletionScheduledAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestAccountDeletionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestAccountDeletionResponse copyWith(
          void Function(RequestAccountDeletionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RequestAccountDeletionResponse))
          as RequestAccountDeletionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestAccountDeletionResponse() / RequestAccountDeletionResponse.new instead')
  static RequestAccountDeletionResponse create() =>
      RequestAccountDeletionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestAccountDeletionResponse._();
  @$core.override
  RequestAccountDeletionResponse createEmptyInstance() =>
      RequestAccountDeletionResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestAccountDeletionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestAccountDeletionResponse>(
          RequestAccountDeletionResponse.$_createMessage);
  static RequestAccountDeletionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.Timestamp get deletionScheduledAt => $_getN(0);
  @$pb.TagNumber(1)
  set deletionScheduledAt($0.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletionScheduledAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletionScheduledAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.Timestamp ensureDeletionScheduledAt() => $_ensure(0);
}

class CancelAccountDeletionRequest extends $pb.GeneratedMessage {
  factory CancelAccountDeletionRequest() => CancelAccountDeletionRequest._();

  CancelAccountDeletionRequest._();

  factory CancelAccountDeletionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAccountDeletionRequest()..mergeFromBuffer(data, registry);
  factory CancelAccountDeletionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAccountDeletionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelAccountDeletionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CancelAccountDeletionRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAccountDeletionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAccountDeletionRequest copyWith(
          void Function(CancelAccountDeletionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CancelAccountDeletionRequest))
          as CancelAccountDeletionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelAccountDeletionRequest() / CancelAccountDeletionRequest.new instead')
  static CancelAccountDeletionRequest create() =>
      CancelAccountDeletionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelAccountDeletionRequest._();
  @$core.override
  CancelAccountDeletionRequest createEmptyInstance() =>
      CancelAccountDeletionRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelAccountDeletionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelAccountDeletionRequest>(
          CancelAccountDeletionRequest.$_createMessage);
  static CancelAccountDeletionRequest? _defaultInstance;
}

class CancelAccountDeletionResponse extends $pb.GeneratedMessage {
  factory CancelAccountDeletionResponse() => CancelAccountDeletionResponse._();

  CancelAccountDeletionResponse._();

  factory CancelAccountDeletionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAccountDeletionResponse()..mergeFromBuffer(data, registry);
  factory CancelAccountDeletionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelAccountDeletionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelAccountDeletionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: CancelAccountDeletionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAccountDeletionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelAccountDeletionResponse copyWith(
          void Function(CancelAccountDeletionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CancelAccountDeletionResponse))
          as CancelAccountDeletionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelAccountDeletionResponse() / CancelAccountDeletionResponse.new instead')
  static CancelAccountDeletionResponse create() =>
      CancelAccountDeletionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelAccountDeletionResponse._();
  @$core.override
  CancelAccountDeletionResponse createEmptyInstance() =>
      CancelAccountDeletionResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelAccountDeletionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelAccountDeletionResponse>(
          CancelAccountDeletionResponse.$_createMessage);
  static CancelAccountDeletionResponse? _defaultInstance;
}

class RequestDataExportRequest extends $pb.GeneratedMessage {
  factory RequestDataExportRequest() => RequestDataExportRequest._();

  RequestDataExportRequest._();

  factory RequestDataExportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestDataExportRequest()..mergeFromBuffer(data, registry);
  factory RequestDataExportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestDataExportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestDataExportRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestDataExportRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestDataExportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestDataExportRequest copyWith(
          void Function(RequestDataExportRequest) updates) =>
      super.copyWith((message) => updates(message as RequestDataExportRequest))
          as RequestDataExportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestDataExportRequest() / RequestDataExportRequest.new instead')
  static RequestDataExportRequest create() => RequestDataExportRequest._();
  static $pb.GeneratedMessage $_createMessage() => RequestDataExportRequest._();
  @$core.override
  RequestDataExportRequest createEmptyInstance() =>
      RequestDataExportRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestDataExportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestDataExportRequest>(
          RequestDataExportRequest.$_createMessage);
  static RequestDataExportRequest? _defaultInstance;
}

class RequestDataExportResponse extends $pb.GeneratedMessage {
  factory RequestDataExportResponse({
    $core.String? exportId,
  }) {
    final result = RequestDataExportResponse._();
    if (exportId != null) result.exportId = exportId;
    return result;
  }

  RequestDataExportResponse._();

  factory RequestDataExportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestDataExportResponse()..mergeFromBuffer(data, registry);
  factory RequestDataExportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestDataExportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestDataExportResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RequestDataExportResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'exportId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestDataExportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestDataExportResponse copyWith(
          void Function(RequestDataExportResponse) updates) =>
      super.copyWith((message) => updates(message as RequestDataExportResponse))
          as RequestDataExportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestDataExportResponse() / RequestDataExportResponse.new instead')
  static RequestDataExportResponse create() => RequestDataExportResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RequestDataExportResponse._();
  @$core.override
  RequestDataExportResponse createEmptyInstance() =>
      RequestDataExportResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestDataExportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestDataExportResponse>(
          RequestDataExportResponse.$_createMessage);
  static RequestDataExportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get exportId => $_getSZ(0);
  @$pb.TagNumber(1)
  set exportId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExportId() => $_clearField(1);
}

/// An account at a third-party service linked to this one.
class Connection extends $pb.GeneratedMessage {
  factory Connection({
    $core.String? provider,
    $core.String? accountName,
    $0.Timestamp? connectedAt,
  }) {
    final result = Connection._();
    if (provider != null) result.provider = provider;
    if (accountName != null) result.accountName = accountName;
    if (connectedAt != null) result.connectedAt = connectedAt;
    return result;
  }

  Connection._();

  factory Connection.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Connection()..mergeFromBuffer(data, registry);
  factory Connection.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Connection()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Connection',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Connection.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..aOS(2, _omitFieldNames ? '' : 'accountName')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'connectedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Connection clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Connection copyWith(void Function(Connection) updates) =>
      super.copyWith((message) => updates(message as Connection)) as Connection;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Connection() / Connection.new instead')
  static Connection create() => Connection._();
  static $pb.GeneratedMessage $_createMessage() => Connection._();
  @$core.override
  Connection createEmptyInstance() => Connection._();
  @$core.pragma('dart2js:noInline')
  static Connection getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Connection>(Connection.$_createMessage);
  static Connection? _defaultInstance;

  /// "spotify" | ...
  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get accountName => $_getSZ(1);
  @$pb.TagNumber(2)
  set accountName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccountName() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccountName() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get connectedAt => $_getN(2);
  @$pb.TagNumber(3)
  set connectedAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasConnectedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearConnectedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureConnectedAt() => $_ensure(2);
}

class ListConnectionsRequest extends $pb.GeneratedMessage {
  factory ListConnectionsRequest() => ListConnectionsRequest._();

  ListConnectionsRequest._();

  factory ListConnectionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConnectionsRequest()..mergeFromBuffer(data, registry);
  factory ListConnectionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConnectionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListConnectionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListConnectionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConnectionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConnectionsRequest copyWith(
          void Function(ListConnectionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListConnectionsRequest))
          as ListConnectionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListConnectionsRequest() / ListConnectionsRequest.new instead')
  static ListConnectionsRequest create() => ListConnectionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListConnectionsRequest._();
  @$core.override
  ListConnectionsRequest createEmptyInstance() => ListConnectionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListConnectionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListConnectionsRequest>(
          ListConnectionsRequest.$_createMessage);
  static ListConnectionsRequest? _defaultInstance;
}

class ListConnectionsResponse extends $pb.GeneratedMessage {
  factory ListConnectionsResponse({
    $core.Iterable<Connection>? connections,
    $core.Iterable<$core.String>? availableProviders,
  }) {
    final result = ListConnectionsResponse._();
    if (connections != null) result.connections.addAll(connections);
    if (availableProviders != null)
      result.availableProviders.addAll(availableProviders);
    return result;
  }

  ListConnectionsResponse._();

  factory ListConnectionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConnectionsResponse()..mergeFromBuffer(data, registry);
  factory ListConnectionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConnectionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListConnectionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListConnectionsResponse.$_createMessage)
    ..pPM<Connection>(1, _omitFieldNames ? '' : 'connections',
        subBuilder: Connection.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'availableProviders')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConnectionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConnectionsResponse copyWith(
          void Function(ListConnectionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListConnectionsResponse))
          as ListConnectionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListConnectionsResponse() / ListConnectionsResponse.new instead')
  static ListConnectionsResponse create() => ListConnectionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListConnectionsResponse._();
  @$core.override
  ListConnectionsResponse createEmptyInstance() => ListConnectionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListConnectionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListConnectionsResponse>(
          ListConnectionsResponse.$_createMessage);
  static ListConnectionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Connection> get connections => $_getList(0);

  /// Providers the server is configured for.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get availableProviders => $_getList(1);
}

class BeginConnectionRequest extends $pb.GeneratedMessage {
  factory BeginConnectionRequest({
    $core.String? provider,
    $core.String? redirectUri,
  }) {
    final result = BeginConnectionRequest._();
    if (provider != null) result.provider = provider;
    if (redirectUri != null) result.redirectUri = redirectUri;
    return result;
  }

  BeginConnectionRequest._();

  factory BeginConnectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginConnectionRequest()..mergeFromBuffer(data, registry);
  factory BeginConnectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginConnectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginConnectionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginConnectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..aOS(2, _omitFieldNames ? '' : 'redirectUri')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginConnectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginConnectionRequest copyWith(
          void Function(BeginConnectionRequest) updates) =>
      super.copyWith((message) => updates(message as BeginConnectionRequest))
          as BeginConnectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginConnectionRequest() / BeginConnectionRequest.new instead')
  static BeginConnectionRequest create() => BeginConnectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => BeginConnectionRequest._();
  @$core.override
  BeginConnectionRequest createEmptyInstance() => BeginConnectionRequest._();
  @$core.pragma('dart2js:noInline')
  static BeginConnectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginConnectionRequest>(
          BeginConnectionRequest.$_createMessage);
  static BeginConnectionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  /// Where the provider should send the user back to.
  @$pb.TagNumber(2)
  $core.String get redirectUri => $_getSZ(1);
  @$pb.TagNumber(2)
  set redirectUri($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRedirectUri() => $_has(1);
  @$pb.TagNumber(2)
  void clearRedirectUri() => $_clearField(2);
}

class BeginConnectionResponse extends $pb.GeneratedMessage {
  factory BeginConnectionResponse({
    $core.String? authorizationUrl,
    $core.String? state,
  }) {
    final result = BeginConnectionResponse._();
    if (authorizationUrl != null) result.authorizationUrl = authorizationUrl;
    if (state != null) result.state = state;
    return result;
  }

  BeginConnectionResponse._();

  factory BeginConnectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginConnectionResponse()..mergeFromBuffer(data, registry);
  factory BeginConnectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BeginConnectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BeginConnectionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BeginConnectionResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'authorizationUrl')
    ..aOS(2, _omitFieldNames ? '' : 'state')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginConnectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BeginConnectionResponse copyWith(
          void Function(BeginConnectionResponse) updates) =>
      super.copyWith((message) => updates(message as BeginConnectionResponse))
          as BeginConnectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BeginConnectionResponse() / BeginConnectionResponse.new instead')
  static BeginConnectionResponse create() => BeginConnectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => BeginConnectionResponse._();
  @$core.override
  BeginConnectionResponse createEmptyInstance() => BeginConnectionResponse._();
  @$core.pragma('dart2js:noInline')
  static BeginConnectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BeginConnectionResponse>(
          BeginConnectionResponse.$_createMessage);
  static BeginConnectionResponse? _defaultInstance;

  /// Provider authorization URL to open.
  @$pb.TagNumber(1)
  $core.String get authorizationUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set authorizationUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAuthorizationUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearAuthorizationUrl() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get state => $_getSZ(1);
  @$pb.TagNumber(2)
  set state($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);
}

class FinishConnectionRequest extends $pb.GeneratedMessage {
  factory FinishConnectionRequest({
    $core.String? provider,
    $core.String? code,
    $core.String? state,
  }) {
    final result = FinishConnectionRequest._();
    if (provider != null) result.provider = provider;
    if (code != null) result.code = code;
    if (state != null) result.state = state;
    return result;
  }

  FinishConnectionRequest._();

  factory FinishConnectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishConnectionRequest()..mergeFromBuffer(data, registry);
  factory FinishConnectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishConnectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinishConnectionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: FinishConnectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..aOS(2, _omitFieldNames ? '' : 'code')
    ..aOS(3, _omitFieldNames ? '' : 'state')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishConnectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishConnectionRequest copyWith(
          void Function(FinishConnectionRequest) updates) =>
      super.copyWith((message) => updates(message as FinishConnectionRequest))
          as FinishConnectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinishConnectionRequest() / FinishConnectionRequest.new instead')
  static FinishConnectionRequest create() => FinishConnectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => FinishConnectionRequest._();
  @$core.override
  FinishConnectionRequest createEmptyInstance() => FinishConnectionRequest._();
  @$core.pragma('dart2js:noInline')
  static FinishConnectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinishConnectionRequest>(
          FinishConnectionRequest.$_createMessage);
  static FinishConnectionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get code => $_getSZ(1);
  @$pb.TagNumber(2)
  set code($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearCode() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get state => $_getSZ(2);
  @$pb.TagNumber(3)
  set state($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasState() => $_has(2);
  @$pb.TagNumber(3)
  void clearState() => $_clearField(3);
}

class FinishConnectionResponse extends $pb.GeneratedMessage {
  factory FinishConnectionResponse({
    Connection? connection,
  }) {
    final result = FinishConnectionResponse._();
    if (connection != null) result.connection = connection;
    return result;
  }

  FinishConnectionResponse._();

  factory FinishConnectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishConnectionResponse()..mergeFromBuffer(data, registry);
  factory FinishConnectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinishConnectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinishConnectionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: FinishConnectionResponse.$_createMessage)
    ..aOM<Connection>(1, _omitFieldNames ? '' : 'connection',
        subBuilder: Connection.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishConnectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinishConnectionResponse copyWith(
          void Function(FinishConnectionResponse) updates) =>
      super.copyWith((message) => updates(message as FinishConnectionResponse))
          as FinishConnectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinishConnectionResponse() / FinishConnectionResponse.new instead')
  static FinishConnectionResponse create() => FinishConnectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => FinishConnectionResponse._();
  @$core.override
  FinishConnectionResponse createEmptyInstance() =>
      FinishConnectionResponse._();
  @$core.pragma('dart2js:noInline')
  static FinishConnectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinishConnectionResponse>(
          FinishConnectionResponse.$_createMessage);
  static FinishConnectionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Connection get connection => $_getN(0);
  @$pb.TagNumber(1)
  set connection(Connection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConnection() => $_has(0);
  @$pb.TagNumber(1)
  void clearConnection() => $_clearField(1);
  @$pb.TagNumber(1)
  Connection ensureConnection() => $_ensure(0);
}

class DeleteConnectionRequest extends $pb.GeneratedMessage {
  factory DeleteConnectionRequest({
    $core.String? provider,
  }) {
    final result = DeleteConnectionRequest._();
    if (provider != null) result.provider = provider;
    return result;
  }

  DeleteConnectionRequest._();

  factory DeleteConnectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteConnectionRequest()..mergeFromBuffer(data, registry);
  factory DeleteConnectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteConnectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteConnectionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeleteConnectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteConnectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteConnectionRequest copyWith(
          void Function(DeleteConnectionRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteConnectionRequest))
          as DeleteConnectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteConnectionRequest() / DeleteConnectionRequest.new instead')
  static DeleteConnectionRequest create() => DeleteConnectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteConnectionRequest._();
  @$core.override
  DeleteConnectionRequest createEmptyInstance() => DeleteConnectionRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteConnectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteConnectionRequest>(
          DeleteConnectionRequest.$_createMessage);
  static DeleteConnectionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);
}

class DeleteConnectionResponse extends $pb.GeneratedMessage {
  factory DeleteConnectionResponse() => DeleteConnectionResponse._();

  DeleteConnectionResponse._();

  factory DeleteConnectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteConnectionResponse()..mergeFromBuffer(data, registry);
  factory DeleteConnectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteConnectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteConnectionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: DeleteConnectionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteConnectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteConnectionResponse copyWith(
          void Function(DeleteConnectionResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteConnectionResponse))
          as DeleteConnectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteConnectionResponse() / DeleteConnectionResponse.new instead')
  static DeleteConnectionResponse create() => DeleteConnectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteConnectionResponse._();
  @$core.override
  DeleteConnectionResponse createEmptyInstance() =>
      DeleteConnectionResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteConnectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteConnectionResponse>(
          DeleteConnectionResponse.$_createMessage);
  static DeleteConnectionResponse? _defaultInstance;
}

class UpdateProfileExtrasRequest extends $pb.GeneratedMessage {
  factory UpdateProfileExtrasRequest({
    $core.String? mbti,
    BloodType? bloodType,
    $core.String? pronouns,
    $core.String? longBio,
    ProfileTheme? theme,
    ProfileFieldVisibility? visibility,
    OshiList? oshi,
    ProfileTagList? tags,
    ProfileLinkList? links,
    ProfileQaCardList? qaCards,
  }) {
    final result = UpdateProfileExtrasRequest._();
    if (mbti != null) result.mbti = mbti;
    if (bloodType != null) result.bloodType = bloodType;
    if (pronouns != null) result.pronouns = pronouns;
    if (longBio != null) result.longBio = longBio;
    if (theme != null) result.theme = theme;
    if (visibility != null) result.visibility = visibility;
    if (oshi != null) result.oshi = oshi;
    if (tags != null) result.tags = tags;
    if (links != null) result.links = links;
    if (qaCards != null) result.qaCards = qaCards;
    return result;
  }

  UpdateProfileExtrasRequest._();

  factory UpdateProfileExtrasRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileExtrasRequest()..mergeFromBuffer(data, registry);
  factory UpdateProfileExtrasRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileExtrasRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateProfileExtrasRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateProfileExtrasRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'mbti')
    ..aE<BloodType>(2, _omitFieldNames ? '' : 'bloodType',
        enumValues: BloodType.values)
    ..aOS(3, _omitFieldNames ? '' : 'pronouns')
    ..aOS(4, _omitFieldNames ? '' : 'longBio')
    ..aOM<ProfileTheme>(5, _omitFieldNames ? '' : 'theme',
        subBuilder: ProfileTheme.$_createMessage)
    ..aOM<ProfileFieldVisibility>(6, _omitFieldNames ? '' : 'visibility',
        subBuilder: ProfileFieldVisibility.$_createMessage)
    ..aOM<OshiList>(7, _omitFieldNames ? '' : 'oshi',
        subBuilder: OshiList.$_createMessage)
    ..aOM<ProfileTagList>(8, _omitFieldNames ? '' : 'tags',
        subBuilder: ProfileTagList.$_createMessage)
    ..aOM<ProfileLinkList>(9, _omitFieldNames ? '' : 'links',
        subBuilder: ProfileLinkList.$_createMessage)
    ..aOM<ProfileQaCardList>(10, _omitFieldNames ? '' : 'qaCards',
        subBuilder: ProfileQaCardList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileExtrasRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileExtrasRequest copyWith(
          void Function(UpdateProfileExtrasRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateProfileExtrasRequest))
          as UpdateProfileExtrasRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateProfileExtrasRequest() / UpdateProfileExtrasRequest.new instead')
  static UpdateProfileExtrasRequest create() => UpdateProfileExtrasRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateProfileExtrasRequest._();
  @$core.override
  UpdateProfileExtrasRequest createEmptyInstance() =>
      UpdateProfileExtrasRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateProfileExtrasRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateProfileExtrasRequest>(
          UpdateProfileExtrasRequest.$_createMessage);
  static UpdateProfileExtrasRequest? _defaultInstance;

  /// Four letters (`ENFP`), optionally `-A` / `-T`; empty clears.
  @$pb.TagNumber(1)
  $core.String get mbti => $_getSZ(0);
  @$pb.TagNumber(1)
  set mbti($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMbti() => $_has(0);
  @$pb.TagNumber(1)
  void clearMbti() => $_clearField(1);

  @$pb.TagNumber(2)
  BloodType get bloodType => $_getN(1);
  @$pb.TagNumber(2)
  set bloodType(BloodType value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBloodType() => $_has(1);
  @$pb.TagNumber(2)
  void clearBloodType() => $_clearField(2);

  /// Free text, e.g. "she/her", "彼/彼女"; at most 24 characters.
  @$pb.TagNumber(3)
  $core.String get pronouns => $_getSZ(2);
  @$pb.TagNumber(3)
  set pronouns($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPronouns() => $_has(2);
  @$pb.TagNumber(3)
  void clearPronouns() => $_clearField(3);

  /// The long bio: up to 2000 characters, line breaks and the note markup.
  @$pb.TagNumber(4)
  $core.String get longBio => $_getSZ(3);
  @$pb.TagNumber(4)
  set longBio($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLongBio() => $_has(3);
  @$pb.TagNumber(4)
  void clearLongBio() => $_clearField(4);

  @$pb.TagNumber(5)
  ProfileTheme get theme => $_getN(4);
  @$pb.TagNumber(5)
  set theme(ProfileTheme value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTheme() => $_has(4);
  @$pb.TagNumber(5)
  void clearTheme() => $_clearField(5);
  @$pb.TagNumber(5)
  ProfileTheme ensureTheme() => $_ensure(4);

  /// Replaces every field audience at once (see ProfileFieldVisibility).
  @$pb.TagNumber(6)
  ProfileFieldVisibility get visibility => $_getN(5);
  @$pb.TagNumber(6)
  set visibility(ProfileFieldVisibility value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasVisibility() => $_has(5);
  @$pb.TagNumber(6)
  void clearVisibility() => $_clearField(6);
  @$pb.TagNumber(6)
  ProfileFieldVisibility ensureVisibility() => $_ensure(5);

  @$pb.TagNumber(7)
  OshiList get oshi => $_getN(6);
  @$pb.TagNumber(7)
  set oshi(OshiList value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasOshi() => $_has(6);
  @$pb.TagNumber(7)
  void clearOshi() => $_clearField(7);
  @$pb.TagNumber(7)
  OshiList ensureOshi() => $_ensure(6);

  @$pb.TagNumber(8)
  ProfileTagList get tags => $_getN(7);
  @$pb.TagNumber(8)
  set tags(ProfileTagList value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasTags() => $_has(7);
  @$pb.TagNumber(8)
  void clearTags() => $_clearField(8);
  @$pb.TagNumber(8)
  ProfileTagList ensureTags() => $_ensure(7);

  @$pb.TagNumber(9)
  ProfileLinkList get links => $_getN(8);
  @$pb.TagNumber(9)
  set links(ProfileLinkList value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasLinks() => $_has(8);
  @$pb.TagNumber(9)
  void clearLinks() => $_clearField(9);
  @$pb.TagNumber(9)
  ProfileLinkList ensureLinks() => $_ensure(8);

  @$pb.TagNumber(10)
  ProfileQaCardList get qaCards => $_getN(9);
  @$pb.TagNumber(10)
  set qaCards(ProfileQaCardList value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasQaCards() => $_has(9);
  @$pb.TagNumber(10)
  void clearQaCards() => $_clearField(10);
  @$pb.TagNumber(10)
  ProfileQaCardList ensureQaCards() => $_ensure(9);
}

/// Up to 10 推し, in display order.
class OshiList extends $pb.GeneratedMessage {
  factory OshiList({
    $core.Iterable<OshiInput>? items,
  }) {
    final result = OshiList._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  OshiList._();

  factory OshiList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OshiList()..mergeFromBuffer(data, registry);
  factory OshiList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OshiList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OshiList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: OshiList.$_createMessage)
    ..pPM<OshiInput>(1, _omitFieldNames ? '' : 'items',
        subBuilder: OshiInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OshiList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OshiList copyWith(void Function(OshiList) updates) =>
      super.copyWith((message) => updates(message as OshiList)) as OshiList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OshiList() / OshiList.new instead')
  static OshiList create() => OshiList._();
  static $pb.GeneratedMessage $_createMessage() => OshiList._();
  @$core.override
  OshiList createEmptyInstance() => OshiList._();
  @$core.pragma('dart2js:noInline')
  static OshiList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OshiList>(OshiList.$_createMessage);
  static OshiList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<OshiInput> get items => $_getList(0);
}

class OshiInput extends $pb.GeneratedMessage {
  factory OshiInput({
    $core.String? id,
    $core.String? name,
    $core.String? imageAssetId,
    $core.String? url,
    $core.String? emoji,
  }) {
    final result = OshiInput._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    if (url != null) result.url = url;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  OshiInput._();

  factory OshiInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OshiInput()..mergeFromBuffer(data, registry);
  factory OshiInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OshiInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OshiInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: OshiInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'imageAssetId')
    ..aOS(4, _omitFieldNames ? '' : 'url')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OshiInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OshiInput copyWith(void Function(OshiInput) updates) =>
      super.copyWith((message) => updates(message as OshiInput)) as OshiInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OshiInput() / OshiInput.new instead')
  static OshiInput create() => OshiInput._();
  static $pb.GeneratedMessage $_createMessage() => OshiInput._();
  @$core.override
  OshiInput createEmptyInstance() => OshiInput._();
  @$core.pragma('dart2js:noInline')
  static OshiInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OshiInput>(OshiInput.$_createMessage);
  static OshiInput? _defaultInstance;

  /// An existing 推し being kept (its image stays unless replaced); empty for a new one.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 1-40 characters.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Absent: keep the image; empty: no image; otherwise an uploaded image (purpose AVATAR: a square picture).
  @$pb.TagNumber(3)
  $core.String get imageAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set imageAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasImageAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearImageAssetId() => $_clearField(3);

  /// An https:// page about them (optional).
  @$pb.TagNumber(4)
  $core.String get url => $_getSZ(3);
  @$pb.TagNumber(4)
  set url($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearUrl() => $_clearField(4);

  /// One emoji standing in for an image (optional).
  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);
}

/// Up to 30 favourite things.
class ProfileTagList extends $pb.GeneratedMessage {
  factory ProfileTagList({
    $core.Iterable<ProfileTag>? items,
  }) {
    final result = ProfileTagList._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  ProfileTagList._();

  factory ProfileTagList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTagList()..mergeFromBuffer(data, registry);
  factory ProfileTagList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTagList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileTagList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileTagList.$_createMessage)
    ..pPM<ProfileTag>(1, _omitFieldNames ? '' : 'items',
        subBuilder: ProfileTag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTagList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTagList copyWith(void Function(ProfileTagList) updates) =>
      super.copyWith((message) => updates(message as ProfileTagList))
          as ProfileTagList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileTagList() / ProfileTagList.new instead')
  static ProfileTagList create() => ProfileTagList._();
  static $pb.GeneratedMessage $_createMessage() => ProfileTagList._();
  @$core.override
  ProfileTagList createEmptyInstance() => ProfileTagList._();
  @$core.pragma('dart2js:noInline')
  static ProfileTagList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileTagList>(
          ProfileTagList.$_createMessage);
  static ProfileTagList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ProfileTag> get items => $_getList(0);
}

/// Up to 8 links, in display order. A link keeps its verification while its URL stays.
class ProfileLinkList extends $pb.GeneratedMessage {
  factory ProfileLinkList({
    $core.Iterable<ProfileLinkInput>? items,
  }) {
    final result = ProfileLinkList._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  ProfileLinkList._();

  factory ProfileLinkList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLinkList()..mergeFromBuffer(data, registry);
  factory ProfileLinkList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLinkList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileLinkList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileLinkList.$_createMessage)
    ..pPM<ProfileLinkInput>(1, _omitFieldNames ? '' : 'items',
        subBuilder: ProfileLinkInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLinkList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLinkList copyWith(void Function(ProfileLinkList) updates) =>
      super.copyWith((message) => updates(message as ProfileLinkList))
          as ProfileLinkList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileLinkList() / ProfileLinkList.new instead')
  static ProfileLinkList create() => ProfileLinkList._();
  static $pb.GeneratedMessage $_createMessage() => ProfileLinkList._();
  @$core.override
  ProfileLinkList createEmptyInstance() => ProfileLinkList._();
  @$core.pragma('dart2js:noInline')
  static ProfileLinkList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileLinkList>(
          ProfileLinkList.$_createMessage);
  static ProfileLinkList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ProfileLinkInput> get items => $_getList(0);
}

class ProfileLinkInput extends $pb.GeneratedMessage {
  factory ProfileLinkInput({
    $core.String? title,
    $core.String? url,
  }) {
    final result = ProfileLinkInput._();
    if (title != null) result.title = title;
    if (url != null) result.url = url;
    return result;
  }

  ProfileLinkInput._();

  factory ProfileLinkInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLinkInput()..mergeFromBuffer(data, registry);
  factory ProfileLinkInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLinkInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileLinkInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileLinkInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLinkInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLinkInput copyWith(void Function(ProfileLinkInput) updates) =>
      super.copyWith((message) => updates(message as ProfileLinkInput))
          as ProfileLinkInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileLinkInput() / ProfileLinkInput.new instead')
  static ProfileLinkInput create() => ProfileLinkInput._();
  static $pb.GeneratedMessage $_createMessage() => ProfileLinkInput._();
  @$core.override
  ProfileLinkInput createEmptyInstance() => ProfileLinkInput._();
  @$core.pragma('dart2js:noInline')
  static ProfileLinkInput getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileLinkInput>(
          ProfileLinkInput.$_createMessage);
  static ProfileLinkInput? _defaultInstance;

  /// 1-40 characters; empty uses the host name.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// http(s), at most 500 characters.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);
}

/// Up to 30 cards of the プロフ帳, in display order.
class ProfileQaCardList extends $pb.GeneratedMessage {
  factory ProfileQaCardList({
    $core.Iterable<ProfileQaCardInput>? items,
  }) {
    final result = ProfileQaCardList._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  ProfileQaCardList._();

  factory ProfileQaCardList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCardList()..mergeFromBuffer(data, registry);
  factory ProfileQaCardList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCardList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileQaCardList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileQaCardList.$_createMessage)
    ..pPM<ProfileQaCardInput>(1, _omitFieldNames ? '' : 'items',
        subBuilder: ProfileQaCardInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCardList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCardList copyWith(void Function(ProfileQaCardList) updates) =>
      super.copyWith((message) => updates(message as ProfileQaCardList))
          as ProfileQaCardList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileQaCardList() / ProfileQaCardList.new instead')
  static ProfileQaCardList create() => ProfileQaCardList._();
  static $pb.GeneratedMessage $_createMessage() => ProfileQaCardList._();
  @$core.override
  ProfileQaCardList createEmptyInstance() => ProfileQaCardList._();
  @$core.pragma('dart2js:noInline')
  static ProfileQaCardList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileQaCardList>(
          ProfileQaCardList.$_createMessage);
  static ProfileQaCardList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ProfileQaCardInput> get items => $_getList(0);
}

class ProfileQaCardInput extends $pb.GeneratedMessage {
  factory ProfileQaCardInput({
    $core.String? id,
    $core.String? promptId,
    $core.String? question,
    $core.String? answer,
    $core.bool? hidden,
    $1.AudienceRef? audience,
  }) {
    final result = ProfileQaCardInput._();
    if (id != null) result.id = id;
    if (promptId != null) result.promptId = promptId;
    if (question != null) result.question = question;
    if (answer != null) result.answer = answer;
    if (hidden != null) result.hidden = hidden;
    if (audience != null) result.audience = audience;
    return result;
  }

  ProfileQaCardInput._();

  factory ProfileQaCardInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCardInput()..mergeFromBuffer(data, registry);
  factory ProfileQaCardInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCardInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileQaCardInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileQaCardInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'promptId')
    ..aOS(3, _omitFieldNames ? '' : 'question')
    ..aOS(4, _omitFieldNames ? '' : 'answer')
    ..aOB(6, _omitFieldNames ? '' : 'hidden')
    ..aOM<$1.AudienceRef>(7, _omitFieldNames ? '' : 'audience',
        subBuilder: $1.AudienceRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCardInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCardInput copyWith(void Function(ProfileQaCardInput) updates) =>
      super.copyWith((message) => updates(message as ProfileQaCardInput))
          as ProfileQaCardInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileQaCardInput() / ProfileQaCardInput.new instead')
  static ProfileQaCardInput create() => ProfileQaCardInput._();
  static $pb.GeneratedMessage $_createMessage() => ProfileQaCardInput._();
  @$core.override
  ProfileQaCardInput createEmptyInstance() => ProfileQaCardInput._();
  @$core.pragma('dart2js:noInline')
  static ProfileQaCardInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ProfileQaCardInput>(
          ProfileQaCardInput.$_createMessage);
  static ProfileQaCardInput? _defaultInstance;

  /// An existing card being kept; empty for a new one.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// A prompt from ListProfilePrompts; empty for a free question.
  @$pb.TagNumber(2)
  $core.String get promptId => $_getSZ(1);
  @$pb.TagNumber(2)
  set promptId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPromptId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPromptId() => $_clearField(2);

  /// The question of a free card: 1-60 characters. Ignored with `prompt_id`.
  @$pb.TagNumber(3)
  $core.String get question => $_getSZ(2);
  @$pb.TagNumber(3)
  set question($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasQuestion() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuestion() => $_clearField(3);

  /// 1-200 characters.
  @$pb.TagNumber(4)
  $core.String get answer => $_getSZ(3);
  @$pb.TagNumber(4)
  set answer($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnswer() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnswer() => $_clearField(4);

  /// Kept but not shown on the profile.
  @$pb.TagNumber(6)
  $core.bool get hidden => $_getBF(4);
  @$pb.TagNumber(6)
  set hidden($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(6)
  $core.bool hasHidden() => $_has(4);
  @$pb.TagNumber(6)
  void clearHidden() => $_clearField(6);

  /// Who sees the card: PUBLIC, FOLLOWERS, FRIENDS, CLOSE_FRIENDS, CIRCLE
  /// (with `circle_id`, one of the owner's circles) or PRIVATE (only me).
  @$pb.TagNumber(7)
  $1.AudienceRef get audience => $_getN(5);
  @$pb.TagNumber(7)
  set audience($1.AudienceRef value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasAudience() => $_has(5);
  @$pb.TagNumber(7)
  void clearAudience() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.AudienceRef ensureAudience() => $_ensure(5);
}

class UpdateProfileExtrasResponse extends $pb.GeneratedMessage {
  factory UpdateProfileExtrasResponse({
    ProfileExtras? extras,
  }) {
    final result = UpdateProfileExtrasResponse._();
    if (extras != null) result.extras = extras;
    return result;
  }

  UpdateProfileExtrasResponse._();

  factory UpdateProfileExtrasResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileExtrasResponse()..mergeFromBuffer(data, registry);
  factory UpdateProfileExtrasResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateProfileExtrasResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateProfileExtrasResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UpdateProfileExtrasResponse.$_createMessage)
    ..aOM<ProfileExtras>(1, _omitFieldNames ? '' : 'extras',
        subBuilder: ProfileExtras.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileExtrasResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateProfileExtrasResponse copyWith(
          void Function(UpdateProfileExtrasResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateProfileExtrasResponse))
          as UpdateProfileExtrasResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateProfileExtrasResponse() / UpdateProfileExtrasResponse.new instead')
  static UpdateProfileExtrasResponse create() =>
      UpdateProfileExtrasResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateProfileExtrasResponse._();
  @$core.override
  UpdateProfileExtrasResponse createEmptyInstance() =>
      UpdateProfileExtrasResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateProfileExtrasResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateProfileExtrasResponse>(
          UpdateProfileExtrasResponse.$_createMessage);
  static UpdateProfileExtrasResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ProfileExtras get extras => $_getN(0);
  @$pb.TagNumber(1)
  set extras(ProfileExtras value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExtras() => $_has(0);
  @$pb.TagNumber(1)
  void clearExtras() => $_clearField(1);
  @$pb.TagNumber(1)
  ProfileExtras ensureExtras() => $_ensure(0);
}

class PinSongRequest extends $pb.GeneratedMessage {
  factory PinSongRequest({
    $core.String? track,
    $core.bool? clear_2,
  }) {
    final result = PinSongRequest._();
    if (track != null) result.track = track;
    if (clear_2 != null) result.clear_2 = clear_2;
    return result;
  }

  PinSongRequest._();

  factory PinSongRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinSongRequest()..mergeFromBuffer(data, registry);
  factory PinSongRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinSongRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinSongRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PinSongRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'track')
    ..aOB(2, _omitFieldNames ? '' : 'clear')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinSongRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinSongRequest copyWith(void Function(PinSongRequest) updates) =>
      super.copyWith((message) => updates(message as PinSongRequest))
          as PinSongRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinSongRequest() / PinSongRequest.new instead')
  static PinSongRequest create() => PinSongRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinSongRequest._();
  @$core.override
  PinSongRequest createEmptyInstance() => PinSongRequest._();
  @$core.pragma('dart2js:noInline')
  static PinSongRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinSongRequest>(
          PinSongRequest.$_createMessage);
  static PinSongRequest? _defaultInstance;

  /// A Spotify track URL (`https://open.spotify.com/track/…`), URI or ID;
  /// empty pins what is playing now.
  @$pb.TagNumber(1)
  $core.String get track => $_getSZ(0);
  @$pb.TagNumber(1)
  set track($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTrack() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrack() => $_clearField(1);

  /// Removes the pinned song instead.
  @$pb.TagNumber(2)
  $core.bool get clear_2 => $_getBF(1);
  @$pb.TagNumber(2)
  set clear_2($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClear_2() => $_has(1);
  @$pb.TagNumber(2)
  void clearClear_2() => $_clearField(2);
}

class PinSongResponse extends $pb.GeneratedMessage {
  factory PinSongResponse({
    PinnedSong? song,
  }) {
    final result = PinSongResponse._();
    if (song != null) result.song = song;
    return result;
  }

  PinSongResponse._();

  factory PinSongResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinSongResponse()..mergeFromBuffer(data, registry);
  factory PinSongResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinSongResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinSongResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PinSongResponse.$_createMessage)
    ..aOM<PinnedSong>(1, _omitFieldNames ? '' : 'song',
        subBuilder: PinnedSong.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinSongResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinSongResponse copyWith(void Function(PinSongResponse) updates) =>
      super.copyWith((message) => updates(message as PinSongResponse))
          as PinSongResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinSongResponse() / PinSongResponse.new instead')
  static PinSongResponse create() => PinSongResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinSongResponse._();
  @$core.override
  PinSongResponse createEmptyInstance() => PinSongResponse._();
  @$core.pragma('dart2js:noInline')
  static PinSongResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinSongResponse>(
          PinSongResponse.$_createMessage);
  static PinSongResponse? _defaultInstance;

  /// Unset after `clear`.
  @$pb.TagNumber(1)
  PinnedSong get song => $_getN(0);
  @$pb.TagNumber(1)
  set song(PinnedSong value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSong() => $_has(0);
  @$pb.TagNumber(1)
  void clearSong() => $_clearField(1);
  @$pb.TagNumber(1)
  PinnedSong ensureSong() => $_ensure(0);
}

class RecheckProfileLinksRequest extends $pb.GeneratedMessage {
  factory RecheckProfileLinksRequest() => RecheckProfileLinksRequest._();

  RecheckProfileLinksRequest._();

  factory RecheckProfileLinksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecheckProfileLinksRequest()..mergeFromBuffer(data, registry);
  factory RecheckProfileLinksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecheckProfileLinksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecheckProfileLinksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RecheckProfileLinksRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecheckProfileLinksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecheckProfileLinksRequest copyWith(
          void Function(RecheckProfileLinksRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RecheckProfileLinksRequest))
          as RecheckProfileLinksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecheckProfileLinksRequest() / RecheckProfileLinksRequest.new instead')
  static RecheckProfileLinksRequest create() => RecheckProfileLinksRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RecheckProfileLinksRequest._();
  @$core.override
  RecheckProfileLinksRequest createEmptyInstance() =>
      RecheckProfileLinksRequest._();
  @$core.pragma('dart2js:noInline')
  static RecheckProfileLinksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecheckProfileLinksRequest>(
          RecheckProfileLinksRequest.$_createMessage);
  static RecheckProfileLinksRequest? _defaultInstance;
}

class RecheckProfileLinksResponse extends $pb.GeneratedMessage {
  factory RecheckProfileLinksResponse() => RecheckProfileLinksResponse._();

  RecheckProfileLinksResponse._();

  factory RecheckProfileLinksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecheckProfileLinksResponse()..mergeFromBuffer(data, registry);
  factory RecheckProfileLinksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecheckProfileLinksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecheckProfileLinksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RecheckProfileLinksResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecheckProfileLinksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecheckProfileLinksResponse copyWith(
          void Function(RecheckProfileLinksResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RecheckProfileLinksResponse))
          as RecheckProfileLinksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecheckProfileLinksResponse() / RecheckProfileLinksResponse.new instead')
  static RecheckProfileLinksResponse create() =>
      RecheckProfileLinksResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RecheckProfileLinksResponse._();
  @$core.override
  RecheckProfileLinksResponse createEmptyInstance() =>
      RecheckProfileLinksResponse._();
  @$core.pragma('dart2js:noInline')
  static RecheckProfileLinksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecheckProfileLinksResponse>(
          RecheckProfileLinksResponse.$_createMessage);
  static RecheckProfileLinksResponse? _defaultInstance;
}

class Profile extends $pb.GeneratedMessage {
  factory Profile({
    $1.UserSummary? user,
    $core.String? bio,
    $1.Image? banner,
    $0.Timestamp? joinedAt,
    Status? status,
    Relationship? relationship,
    ProfileStats? stats,
    NowPlaying? nowPlaying,
    $core.double? distanceMeters,
    $core.Iterable<$1.UserSummary>? mutualFriends,
    $core.int? mutualFriendCount,
    $0.Timestamp? friendsSince,
    $core.bool? bestFriend,
    $core.String? schoolName,
    $core.Iterable<ProfileCard>? cards,
    ProfileExtras? extras,
    $core.bool? bot,
    $1.UserSummary? botOwner,
    BirthdayView? birthday,
  }) {
    final result = Profile._();
    if (user != null) result.user = user;
    if (bio != null) result.bio = bio;
    if (banner != null) result.banner = banner;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (status != null) result.status = status;
    if (relationship != null) result.relationship = relationship;
    if (stats != null) result.stats = stats;
    if (nowPlaying != null) result.nowPlaying = nowPlaying;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (mutualFriends != null) result.mutualFriends.addAll(mutualFriends);
    if (mutualFriendCount != null) result.mutualFriendCount = mutualFriendCount;
    if (friendsSince != null) result.friendsSince = friendsSince;
    if (bestFriend != null) result.bestFriend = bestFriend;
    if (schoolName != null) result.schoolName = schoolName;
    if (cards != null) result.cards.addAll(cards);
    if (extras != null) result.extras = extras;
    if (bot != null) result.bot = bot;
    if (botOwner != null) result.botOwner = botOwner;
    if (birthday != null) result.birthday = birthday;
    return result;
  }

  Profile._();

  factory Profile.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Profile()..mergeFromBuffer(data, registry);
  factory Profile.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Profile()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Profile',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Profile.$_createMessage)
    ..aOM<$1.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'bio')
    ..aOM<$1.Image>(3, _omitFieldNames ? '' : 'banner',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<Status>(5, _omitFieldNames ? '' : 'status',
        subBuilder: Status.$_createMessage)
    ..aE<Relationship>(6, _omitFieldNames ? '' : 'relationship',
        enumValues: Relationship.values)
    ..aOM<ProfileStats>(7, _omitFieldNames ? '' : 'stats',
        subBuilder: ProfileStats.$_createMessage)
    ..aOM<NowPlaying>(8, _omitFieldNames ? '' : 'nowPlaying',
        subBuilder: NowPlaying.$_createMessage)
    ..aD(9, _omitFieldNames ? '' : 'distanceMeters')
    ..pPM<$1.UserSummary>(10, _omitFieldNames ? '' : 'mutualFriends',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aI(11, _omitFieldNames ? '' : 'mutualFriendCount')
    ..aOM<$0.Timestamp>(12, _omitFieldNames ? '' : 'friendsSince',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOB(13, _omitFieldNames ? '' : 'bestFriend')
    ..aOS(14, _omitFieldNames ? '' : 'schoolName')
    ..pPM<ProfileCard>(15, _omitFieldNames ? '' : 'cards',
        subBuilder: ProfileCard.$_createMessage)
    ..aOM<ProfileExtras>(16, _omitFieldNames ? '' : 'extras',
        subBuilder: ProfileExtras.$_createMessage)
    ..aOB(17, _omitFieldNames ? '' : 'bot')
    ..aOM<$1.UserSummary>(18, _omitFieldNames ? '' : 'botOwner',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<BirthdayView>(19, _omitFieldNames ? '' : 'birthday',
        subBuilder: BirthdayView.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Profile clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Profile copyWith(void Function(Profile) updates) =>
      super.copyWith((message) => updates(message as Profile)) as Profile;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Profile() / Profile.new instead')
  static Profile create() => Profile._();
  static $pb.GeneratedMessage $_createMessage() => Profile._();
  @$core.override
  Profile createEmptyInstance() => Profile._();
  @$core.pragma('dart2js:noInline')
  static Profile getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Profile>(Profile.$_createMessage);
  static Profile? _defaultInstance;

  @$pb.TagNumber(1)
  $1.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($1.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get bio => $_getSZ(1);
  @$pb.TagNumber(2)
  set bio($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBio() => $_has(1);
  @$pb.TagNumber(2)
  void clearBio() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Image get banner => $_getN(2);
  @$pb.TagNumber(3)
  set banner($1.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBanner() => $_has(2);
  @$pb.TagNumber(3)
  void clearBanner() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Image ensureBanner() => $_ensure(2);

  @$pb.TagNumber(4)
  $0.Timestamp get joinedAt => $_getN(3);
  @$pb.TagNumber(4)
  set joinedAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasJoinedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearJoinedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureJoinedAt() => $_ensure(3);

  @$pb.TagNumber(5)
  Status get status => $_getN(4);
  @$pb.TagNumber(5)
  set status(Status value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);
  @$pb.TagNumber(5)
  Status ensureStatus() => $_ensure(4);

  @$pb.TagNumber(6)
  Relationship get relationship => $_getN(5);
  @$pb.TagNumber(6)
  set relationship(Relationship value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRelationship() => $_has(5);
  @$pb.TagNumber(6)
  void clearRelationship() => $_clearField(6);

  @$pb.TagNumber(7)
  ProfileStats get stats => $_getN(6);
  @$pb.TagNumber(7)
  set stats(ProfileStats value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStats() => $_has(6);
  @$pb.TagNumber(7)
  void clearStats() => $_clearField(7);
  @$pb.TagNumber(7)
  ProfileStats ensureStats() => $_ensure(6);

  /// Now playing track, when shared.
  @$pb.TagNumber(8)
  NowPlaying get nowPlaying => $_getN(7);
  @$pb.TagNumber(8)
  set nowPlaying(NowPlaying value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasNowPlaying() => $_has(7);
  @$pb.TagNumber(8)
  void clearNowPlaying() => $_clearField(8);
  @$pb.TagNumber(8)
  NowPlaying ensureNowPlaying() => $_ensure(7);

  /// Distance in meters between viewer and owner (friends only, when both share location).
  @$pb.TagNumber(9)
  $core.double get distanceMeters => $_getN(8);
  @$pb.TagNumber(9)
  set distanceMeters($core.double value) => $_setDouble(8, value);
  @$pb.TagNumber(9)
  $core.bool hasDistanceMeters() => $_has(8);
  @$pb.TagNumber(9)
  void clearDistanceMeters() => $_clearField(9);

  /// Mutual friends preview (up to 6) and total.
  @$pb.TagNumber(10)
  $pb.PbList<$1.UserSummary> get mutualFriends => $_getList(9);

  @$pb.TagNumber(11)
  $core.int get mutualFriendCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set mutualFriendCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasMutualFriendCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearMutualFriendCount() => $_clearField(11);

  /// Friendship details when relationship is FRIENDS.
  @$pb.TagNumber(12)
  $0.Timestamp get friendsSince => $_getN(11);
  @$pb.TagNumber(12)
  set friendsSince($0.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasFriendsSince() => $_has(11);
  @$pb.TagNumber(12)
  void clearFriendsSince() => $_clearField(12);
  @$pb.TagNumber(12)
  $0.Timestamp ensureFriendsSince() => $_ensure(11);

  @$pb.TagNumber(13)
  $core.bool get bestFriend => $_getBF(12);
  @$pb.TagNumber(13)
  set bestFriend($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasBestFriend() => $_has(12);
  @$pb.TagNumber(13)
  void clearBestFriend() => $_clearField(13);

  /// School badge (optional).
  @$pb.TagNumber(14)
  $core.String get schoolName => $_getSZ(13);
  @$pb.TagNumber(14)
  set schoolName($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasSchoolName() => $_has(13);
  @$pb.TagNumber(14)
  void clearSchoolName() => $_clearField(14);

  /// Pieces contributed by other domains, in display order.
  @$pb.TagNumber(15)
  $pb.PbList<ProfileCard> get cards => $_getList(14);

  /// The プロフ帳 as the viewer may see it: fields whose audience leaves the
  /// viewer out are empty, cards hidden from them are absent.
  @$pb.TagNumber(16)
  ProfileExtras get extras => $_getN(15);
  @$pb.TagNumber(16)
  set extras(ProfileExtras value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasExtras() => $_has(15);
  @$pb.TagNumber(16)
  void clearExtras() => $_clearField(16);
  @$pb.TagNumber(16)
  ProfileExtras ensureExtras() => $_ensure(15);

  /// A bot account (developer platform) and the person it belongs to (unset
  /// when the viewer may not see that person).
  @$pb.TagNumber(17)
  $core.bool get bot => $_getBF(16);
  @$pb.TagNumber(17)
  set bot($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasBot() => $_has(16);
  @$pb.TagNumber(17)
  void clearBot() => $_clearField(17);

  @$pb.TagNumber(18)
  $1.UserSummary get botOwner => $_getN(17);
  @$pb.TagNumber(18)
  set botOwner($1.UserSummary value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasBotOwner() => $_has(17);
  @$pb.TagNumber(18)
  void clearBotOwner() => $_clearField(18);
  @$pb.TagNumber(18)
  $1.UserSummary ensureBotOwner() => $_ensure(17);

  /// The birthday when the owner shares it with the viewer.
  @$pb.TagNumber(19)
  BirthdayView get birthday => $_getN(18);
  @$pb.TagNumber(19)
  set birthday(BirthdayView value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasBirthday() => $_has(18);
  @$pb.TagNumber(19)
  void clearBirthday() => $_clearField(19);
  @$pb.TagNumber(19)
  BirthdayView ensureBirthday() => $_ensure(18);
}

/// A birthday as it is shared.
class BirthdayView extends $pb.GeneratedMessage {
  factory BirthdayView({
    $core.int? month,
    $core.int? day,
    $core.int? year,
  }) {
    final result = BirthdayView._();
    if (month != null) result.month = month;
    if (day != null) result.day = day;
    if (year != null) result.year = year;
    return result;
  }

  BirthdayView._();

  factory BirthdayView.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BirthdayView()..mergeFromBuffer(data, registry);
  factory BirthdayView.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BirthdayView()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BirthdayView',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BirthdayView.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'month')
    ..aI(2, _omitFieldNames ? '' : 'day')
    ..aI(3, _omitFieldNames ? '' : 'year')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BirthdayView clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BirthdayView copyWith(void Function(BirthdayView) updates) =>
      super.copyWith((message) => updates(message as BirthdayView))
          as BirthdayView;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BirthdayView() / BirthdayView.new instead')
  static BirthdayView create() => BirthdayView._();
  static $pb.GeneratedMessage $_createMessage() => BirthdayView._();
  @$core.override
  BirthdayView createEmptyInstance() => BirthdayView._();
  @$core.pragma('dart2js:noInline')
  static BirthdayView getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BirthdayView>(
          BirthdayView.$_createMessage);
  static BirthdayView? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get month => $_getIZ(0);
  @$pb.TagNumber(1)
  set month($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMonth() => $_has(0);
  @$pb.TagNumber(1)
  void clearMonth() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get day => $_getIZ(1);
  @$pb.TagNumber(2)
  set day($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDay() => $_has(1);
  @$pb.TagNumber(2)
  void clearDay() => $_clearField(2);

  /// 0 when the year is not shared.
  @$pb.TagNumber(3)
  $core.int get year => $_getIZ(2);
  @$pb.TagNumber(3)
  set year($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasYear() => $_has(2);
  @$pb.TagNumber(3)
  void clearYear() => $_clearField(3);
}

/// The プロフ帳: what makes a profile somebody's own.
class ProfileExtras extends $pb.GeneratedMessage {
  factory ProfileExtras({
    $core.String? mbti,
    BloodType? bloodType,
    $core.String? pronouns,
    Zodiac? zodiac,
    $core.Iterable<Oshi>? oshi,
    $core.Iterable<ProfileTag>? tags,
    $core.Iterable<ProfileLink>? links,
    $core.String? longBio,
    ProfileTheme? theme,
    PinnedSong? pinnedSong,
    $core.Iterable<ProfileQaCard>? qaCards,
    ProfileFieldVisibility? visibility,
  }) {
    final result = ProfileExtras._();
    if (mbti != null) result.mbti = mbti;
    if (bloodType != null) result.bloodType = bloodType;
    if (pronouns != null) result.pronouns = pronouns;
    if (zodiac != null) result.zodiac = zodiac;
    if (oshi != null) result.oshi.addAll(oshi);
    if (tags != null) result.tags.addAll(tags);
    if (links != null) result.links.addAll(links);
    if (longBio != null) result.longBio = longBio;
    if (theme != null) result.theme = theme;
    if (pinnedSong != null) result.pinnedSong = pinnedSong;
    if (qaCards != null) result.qaCards.addAll(qaCards);
    if (visibility != null) result.visibility = visibility;
    return result;
  }

  ProfileExtras._();

  factory ProfileExtras.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileExtras()..mergeFromBuffer(data, registry);
  factory ProfileExtras.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileExtras()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileExtras',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileExtras.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'mbti')
    ..aE<BloodType>(2, _omitFieldNames ? '' : 'bloodType',
        enumValues: BloodType.values)
    ..aOS(3, _omitFieldNames ? '' : 'pronouns')
    ..aE<Zodiac>(4, _omitFieldNames ? '' : 'zodiac', enumValues: Zodiac.values)
    ..pPM<Oshi>(5, _omitFieldNames ? '' : 'oshi',
        subBuilder: Oshi.$_createMessage)
    ..pPM<ProfileTag>(6, _omitFieldNames ? '' : 'tags',
        subBuilder: ProfileTag.$_createMessage)
    ..pPM<ProfileLink>(7, _omitFieldNames ? '' : 'links',
        subBuilder: ProfileLink.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'longBio')
    ..aOM<ProfileTheme>(9, _omitFieldNames ? '' : 'theme',
        subBuilder: ProfileTheme.$_createMessage)
    ..aOM<PinnedSong>(10, _omitFieldNames ? '' : 'pinnedSong',
        subBuilder: PinnedSong.$_createMessage)
    ..pPM<ProfileQaCard>(11, _omitFieldNames ? '' : 'qaCards',
        subBuilder: ProfileQaCard.$_createMessage)
    ..aOM<ProfileFieldVisibility>(12, _omitFieldNames ? '' : 'visibility',
        subBuilder: ProfileFieldVisibility.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileExtras clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileExtras copyWith(void Function(ProfileExtras) updates) =>
      super.copyWith((message) => updates(message as ProfileExtras))
          as ProfileExtras;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileExtras() / ProfileExtras.new instead')
  static ProfileExtras create() => ProfileExtras._();
  static $pb.GeneratedMessage $_createMessage() => ProfileExtras._();
  @$core.override
  ProfileExtras createEmptyInstance() => ProfileExtras._();
  @$core.pragma('dart2js:noInline')
  static ProfileExtras getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileExtras>(
          ProfileExtras.$_createMessage);
  static ProfileExtras? _defaultInstance;

  /// e.g. `ENFP` or `INFJ-T`.
  @$pb.TagNumber(1)
  $core.String get mbti => $_getSZ(0);
  @$pb.TagNumber(1)
  set mbti($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMbti() => $_has(0);
  @$pb.TagNumber(1)
  void clearMbti() => $_clearField(1);

  @$pb.TagNumber(2)
  BloodType get bloodType => $_getN(1);
  @$pb.TagNumber(2)
  set bloodType(BloodType value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBloodType() => $_has(1);
  @$pb.TagNumber(2)
  void clearBloodType() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get pronouns => $_getSZ(2);
  @$pb.TagNumber(3)
  set pronouns($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPronouns() => $_has(2);
  @$pb.TagNumber(3)
  void clearPronouns() => $_clearField(3);

  /// Derived from the birthday; shown when its field audience lets the viewer in.
  @$pb.TagNumber(4)
  Zodiac get zodiac => $_getN(3);
  @$pb.TagNumber(4)
  set zodiac(Zodiac value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasZodiac() => $_has(3);
  @$pb.TagNumber(4)
  void clearZodiac() => $_clearField(4);

  @$pb.TagNumber(5)
  $pb.PbList<Oshi> get oshi => $_getList(4);

  @$pb.TagNumber(6)
  $pb.PbList<ProfileTag> get tags => $_getList(5);

  @$pb.TagNumber(7)
  $pb.PbList<ProfileLink> get links => $_getList(6);

  @$pb.TagNumber(8)
  $core.String get longBio => $_getSZ(7);
  @$pb.TagNumber(8)
  set longBio($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLongBio() => $_has(7);
  @$pb.TagNumber(8)
  void clearLongBio() => $_clearField(8);

  /// Always public: it is how the page looks.
  @$pb.TagNumber(9)
  ProfileTheme get theme => $_getN(8);
  @$pb.TagNumber(9)
  set theme(ProfileTheme value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasTheme() => $_has(8);
  @$pb.TagNumber(9)
  void clearTheme() => $_clearField(9);
  @$pb.TagNumber(9)
  ProfileTheme ensureTheme() => $_ensure(8);

  @$pb.TagNumber(10)
  PinnedSong get pinnedSong => $_getN(9);
  @$pb.TagNumber(10)
  set pinnedSong(PinnedSong value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasPinnedSong() => $_has(9);
  @$pb.TagNumber(10)
  void clearPinnedSong() => $_clearField(10);
  @$pb.TagNumber(10)
  PinnedSong ensurePinnedSong() => $_ensure(9);

  @$pb.TagNumber(11)
  $pb.PbList<ProfileQaCard> get qaCards => $_getList(10);

  /// The owner's own view (Me, UpdateProfileExtras) only: who sees each field.
  @$pb.TagNumber(12)
  ProfileFieldVisibility get visibility => $_getN(11);
  @$pb.TagNumber(12)
  set visibility(ProfileFieldVisibility value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasVisibility() => $_has(11);
  @$pb.TagNumber(12)
  void clearVisibility() => $_clearField(12);
  @$pb.TagNumber(12)
  ProfileFieldVisibility ensureVisibility() => $_ensure(11);
}

/// Who sees each field of the プロフ帳: VISIBILITY_PUBLIC, VISIBILITY_FOLLOWERS,
/// VISIBILITY_FRIENDS, VISIBILITY_CLOSE_FRIENDS or VISIBILITY_PRIVATE (only
/// me), with the meaning of the social domain's audiences: the public fields
/// of a locked account reach only its followers and friends (and stay out of
/// search and tag suggestions). Defaults: public, except zodiac (private).
class ProfileFieldVisibility extends $pb.GeneratedMessage {
  factory ProfileFieldVisibility({
    $1.Visibility? mbti,
    $1.Visibility? bloodType,
    $1.Visibility? pronouns,
    $1.Visibility? zodiac,
    $1.Visibility? oshi,
    $1.Visibility? tags,
    $1.Visibility? links,
    $1.Visibility? longBio,
    $1.Visibility? pinnedSong,
  }) {
    final result = ProfileFieldVisibility._();
    if (mbti != null) result.mbti = mbti;
    if (bloodType != null) result.bloodType = bloodType;
    if (pronouns != null) result.pronouns = pronouns;
    if (zodiac != null) result.zodiac = zodiac;
    if (oshi != null) result.oshi = oshi;
    if (tags != null) result.tags = tags;
    if (links != null) result.links = links;
    if (longBio != null) result.longBio = longBio;
    if (pinnedSong != null) result.pinnedSong = pinnedSong;
    return result;
  }

  ProfileFieldVisibility._();

  factory ProfileFieldVisibility.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileFieldVisibility()..mergeFromBuffer(data, registry);
  factory ProfileFieldVisibility.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileFieldVisibility()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileFieldVisibility',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileFieldVisibility.$_createMessage)
    ..aE<$1.Visibility>(1, _omitFieldNames ? '' : 'mbti',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(2, _omitFieldNames ? '' : 'bloodType',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(3, _omitFieldNames ? '' : 'pronouns',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(4, _omitFieldNames ? '' : 'zodiac',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(5, _omitFieldNames ? '' : 'oshi',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(6, _omitFieldNames ? '' : 'tags',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(7, _omitFieldNames ? '' : 'links',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(8, _omitFieldNames ? '' : 'longBio',
        enumValues: $1.Visibility.values)
    ..aE<$1.Visibility>(9, _omitFieldNames ? '' : 'pinnedSong',
        enumValues: $1.Visibility.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileFieldVisibility clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileFieldVisibility copyWith(
          void Function(ProfileFieldVisibility) updates) =>
      super.copyWith((message) => updates(message as ProfileFieldVisibility))
          as ProfileFieldVisibility;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ProfileFieldVisibility() / ProfileFieldVisibility.new instead')
  static ProfileFieldVisibility create() => ProfileFieldVisibility._();
  static $pb.GeneratedMessage $_createMessage() => ProfileFieldVisibility._();
  @$core.override
  ProfileFieldVisibility createEmptyInstance() => ProfileFieldVisibility._();
  @$core.pragma('dart2js:noInline')
  static ProfileFieldVisibility getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ProfileFieldVisibility>(
          ProfileFieldVisibility.$_createMessage);
  static ProfileFieldVisibility? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Visibility get mbti => $_getN(0);
  @$pb.TagNumber(1)
  set mbti($1.Visibility value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMbti() => $_has(0);
  @$pb.TagNumber(1)
  void clearMbti() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Visibility get bloodType => $_getN(1);
  @$pb.TagNumber(2)
  set bloodType($1.Visibility value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBloodType() => $_has(1);
  @$pb.TagNumber(2)
  void clearBloodType() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Visibility get pronouns => $_getN(2);
  @$pb.TagNumber(3)
  set pronouns($1.Visibility value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPronouns() => $_has(2);
  @$pb.TagNumber(3)
  void clearPronouns() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Visibility get zodiac => $_getN(3);
  @$pb.TagNumber(4)
  set zodiac($1.Visibility value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasZodiac() => $_has(3);
  @$pb.TagNumber(4)
  void clearZodiac() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Visibility get oshi => $_getN(4);
  @$pb.TagNumber(5)
  set oshi($1.Visibility value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasOshi() => $_has(4);
  @$pb.TagNumber(5)
  void clearOshi() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Visibility get tags => $_getN(5);
  @$pb.TagNumber(6)
  set tags($1.Visibility value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasTags() => $_has(5);
  @$pb.TagNumber(6)
  void clearTags() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Visibility get links => $_getN(6);
  @$pb.TagNumber(7)
  set links($1.Visibility value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLinks() => $_has(6);
  @$pb.TagNumber(7)
  void clearLinks() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Visibility get longBio => $_getN(7);
  @$pb.TagNumber(8)
  set longBio($1.Visibility value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasLongBio() => $_has(7);
  @$pb.TagNumber(8)
  void clearLongBio() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Visibility get pinnedSong => $_getN(8);
  @$pb.TagNumber(9)
  set pinnedSong($1.Visibility value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasPinnedSong() => $_has(8);
  @$pb.TagNumber(9)
  void clearPinnedSong() => $_clearField(9);
}

/// A 推し: a person, a character, a group, a team...
class Oshi extends $pb.GeneratedMessage {
  factory Oshi({
    $core.String? id,
    $core.String? name,
    $1.Image? image,
    $core.String? url,
    $core.String? emoji,
  }) {
    final result = Oshi._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (image != null) result.image = image;
    if (url != null) result.url = url;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  Oshi._();

  factory Oshi.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Oshi()..mergeFromBuffer(data, registry);
  factory Oshi.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Oshi()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Oshi',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: Oshi.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOM<$1.Image>(3, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'url')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Oshi clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Oshi copyWith(void Function(Oshi) updates) =>
      super.copyWith((message) => updates(message as Oshi)) as Oshi;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Oshi() / Oshi.new instead')
  static Oshi create() => Oshi._();
  static $pb.GeneratedMessage $_createMessage() => Oshi._();
  @$core.override
  Oshi createEmptyInstance() => Oshi._();
  @$core.pragma('dart2js:noInline')
  static Oshi getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Oshi>(Oshi.$_createMessage);
  static Oshi? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Image get image => $_getN(2);
  @$pb.TagNumber(3)
  set image($1.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasImage() => $_has(2);
  @$pb.TagNumber(3)
  void clearImage() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Image ensureImage() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get url => $_getSZ(3);
  @$pb.TagNumber(4)
  set url($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);
}

/// A favourite thing: free text (1-24 characters) in a category.
class ProfileTag extends $pb.GeneratedMessage {
  factory ProfileTag({
    ProfileTagCategory? category,
    $core.String? name,
  }) {
    final result = ProfileTag._();
    if (category != null) result.category = category;
    if (name != null) result.name = name;
    return result;
  }

  ProfileTag._();

  factory ProfileTag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTag()..mergeFromBuffer(data, registry);
  factory ProfileTag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileTag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileTag.$_createMessage)
    ..aE<ProfileTagCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: ProfileTagCategory.values)
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTag copyWith(void Function(ProfileTag) updates) =>
      super.copyWith((message) => updates(message as ProfileTag)) as ProfileTag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileTag() / ProfileTag.new instead')
  static ProfileTag create() => ProfileTag._();
  static $pb.GeneratedMessage $_createMessage() => ProfileTag._();
  @$core.override
  ProfileTag createEmptyInstance() => ProfileTag._();
  @$core.pragma('dart2js:noInline')
  static ProfileTag getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ProfileTag>(ProfileTag.$_createMessage);
  static ProfileTag? _defaultInstance;

  @$pb.TagNumber(1)
  ProfileTagCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(ProfileTagCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
}

class ProfileLink extends $pb.GeneratedMessage {
  factory ProfileLink({
    $core.String? id,
    $core.String? title,
    $core.String? url,
    $core.bool? verified,
    $0.Timestamp? verifiedAt,
  }) {
    final result = ProfileLink._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (url != null) result.url = url;
    if (verified != null) result.verified = verified;
    if (verifiedAt != null) result.verifiedAt = verifiedAt;
    return result;
  }

  ProfileLink._();

  factory ProfileLink.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLink()..mergeFromBuffer(data, registry);
  factory ProfileLink.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileLink()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileLink',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileLink.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOB(4, _omitFieldNames ? '' : 'verified')
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'verifiedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLink clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileLink copyWith(void Function(ProfileLink) updates) =>
      super.copyWith((message) => updates(message as ProfileLink))
          as ProfileLink;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileLink() / ProfileLink.new instead')
  static ProfileLink create() => ProfileLink._();
  static $pb.GeneratedMessage $_createMessage() => ProfileLink._();
  @$core.override
  ProfileLink createEmptyInstance() => ProfileLink._();
  @$core.pragma('dart2js:noInline')
  static ProfileLink getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileLink>(
          ProfileLink.$_createMessage);
  static ProfileLink? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  /// The page links back to this profile with `rel="me"`.
  @$pb.TagNumber(4)
  $core.bool get verified => $_getBF(3);
  @$pb.TagNumber(4)
  set verified($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasVerified() => $_has(3);
  @$pb.TagNumber(4)
  void clearVerified() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.Timestamp get verifiedAt => $_getN(4);
  @$pb.TagNumber(5)
  set verifiedAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasVerifiedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearVerifiedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureVerifiedAt() => $_ensure(4);
}

/// How the profile page looks.
class ProfileTheme extends $pb.GeneratedMessage {
  factory ProfileTheme({
    $core.String? color,
    ProfileThemeStyle? style,
  }) {
    final result = ProfileTheme._();
    if (color != null) result.color = color;
    if (style != null) result.style = style;
    return result;
  }

  ProfileTheme._();

  factory ProfileTheme.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTheme()..mergeFromBuffer(data, registry);
  factory ProfileTheme.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileTheme()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileTheme',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileTheme.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'color')
    ..aE<ProfileThemeStyle>(2, _omitFieldNames ? '' : 'style',
        enumValues: ProfileThemeStyle.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTheme clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileTheme copyWith(void Function(ProfileTheme) updates) =>
      super.copyWith((message) => updates(message as ProfileTheme))
          as ProfileTheme;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileTheme() / ProfileTheme.new instead')
  static ProfileTheme create() => ProfileTheme._();
  static $pb.GeneratedMessage $_createMessage() => ProfileTheme._();
  @$core.override
  ProfileTheme createEmptyInstance() => ProfileTheme._();
  @$core.pragma('dart2js:noInline')
  static ProfileTheme getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileTheme>(
          ProfileTheme.$_createMessage);
  static ProfileTheme? _defaultInstance;

  /// #rrggbb; empty uses the app's accent.
  @$pb.TagNumber(1)
  $core.String get color => $_getSZ(0);
  @$pb.TagNumber(1)
  set color($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasColor() => $_has(0);
  @$pb.TagNumber(1)
  void clearColor() => $_clearField(1);

  @$pb.TagNumber(2)
  ProfileThemeStyle get style => $_getN(1);
  @$pb.TagNumber(2)
  set style(ProfileThemeStyle value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStyle() => $_has(1);
  @$pb.TagNumber(2)
  void clearStyle() => $_clearField(2);
}

/// A song pinned to the profile.
class PinnedSong extends $pb.GeneratedMessage {
  factory PinnedSong({
    $core.String? provider,
    $core.String? trackId,
    $core.String? title,
    $core.String? artist,
    $core.String? album,
    $core.String? artworkUrl,
    $core.String? trackUrl,
    $0.Timestamp? pinnedAt,
  }) {
    final result = PinnedSong._();
    if (provider != null) result.provider = provider;
    if (trackId != null) result.trackId = trackId;
    if (title != null) result.title = title;
    if (artist != null) result.artist = artist;
    if (album != null) result.album = album;
    if (artworkUrl != null) result.artworkUrl = artworkUrl;
    if (trackUrl != null) result.trackUrl = trackUrl;
    if (pinnedAt != null) result.pinnedAt = pinnedAt;
    return result;
  }

  PinnedSong._();

  factory PinnedSong.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinnedSong()..mergeFromBuffer(data, registry);
  factory PinnedSong.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinnedSong()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinnedSong',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: PinnedSong.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..aOS(2, _omitFieldNames ? '' : 'trackId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'artist')
    ..aOS(5, _omitFieldNames ? '' : 'album')
    ..aOS(6, _omitFieldNames ? '' : 'artworkUrl')
    ..aOS(7, _omitFieldNames ? '' : 'trackUrl')
    ..aOM<$0.Timestamp>(8, _omitFieldNames ? '' : 'pinnedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinnedSong clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinnedSong copyWith(void Function(PinnedSong) updates) =>
      super.copyWith((message) => updates(message as PinnedSong)) as PinnedSong;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinnedSong() / PinnedSong.new instead')
  static PinnedSong create() => PinnedSong._();
  static $pb.GeneratedMessage $_createMessage() => PinnedSong._();
  @$core.override
  PinnedSong createEmptyInstance() => PinnedSong._();
  @$core.pragma('dart2js:noInline')
  static PinnedSong getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinnedSong>(PinnedSong.$_createMessage);
  static PinnedSong? _defaultInstance;

  /// "spotify".
  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get trackId => $_getSZ(1);
  @$pb.TagNumber(2)
  set trackId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTrackId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTrackId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get artist => $_getSZ(3);
  @$pb.TagNumber(4)
  set artist($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasArtist() => $_has(3);
  @$pb.TagNumber(4)
  void clearArtist() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get album => $_getSZ(4);
  @$pb.TagNumber(5)
  set album($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAlbum() => $_has(4);
  @$pb.TagNumber(5)
  void clearAlbum() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get artworkUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set artworkUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasArtworkUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearArtworkUrl() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get trackUrl => $_getSZ(6);
  @$pb.TagNumber(7)
  set trackUrl($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTrackUrl() => $_has(6);
  @$pb.TagNumber(7)
  void clearTrackUrl() => $_clearField(7);

  @$pb.TagNumber(8)
  $0.Timestamp get pinnedAt => $_getN(7);
  @$pb.TagNumber(8)
  set pinnedAt($0.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPinnedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearPinnedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.Timestamp ensurePinnedAt() => $_ensure(7);
}

/// A question-and-answer card of the プロフ帳.
class ProfileQaCard extends $pb.GeneratedMessage {
  factory ProfileQaCard({
    $core.String? id,
    $core.String? promptId,
    $1.LocalizedText? question,
    $core.String? answer,
    $core.bool? hidden,
    $1.AudienceRef? audience,
  }) {
    final result = ProfileQaCard._();
    if (id != null) result.id = id;
    if (promptId != null) result.promptId = promptId;
    if (question != null) result.question = question;
    if (answer != null) result.answer = answer;
    if (hidden != null) result.hidden = hidden;
    if (audience != null) result.audience = audience;
    return result;
  }

  ProfileQaCard._();

  factory ProfileQaCard.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCard()..mergeFromBuffer(data, registry);
  factory ProfileQaCard.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileQaCard()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileQaCard',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileQaCard.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'promptId')
    ..aOM<$1.LocalizedText>(3, _omitFieldNames ? '' : 'question',
        subBuilder: $1.LocalizedText.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'answer')
    ..aOB(6, _omitFieldNames ? '' : 'hidden')
    ..aOM<$1.AudienceRef>(7, _omitFieldNames ? '' : 'audience',
        subBuilder: $1.AudienceRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCard clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileQaCard copyWith(void Function(ProfileQaCard) updates) =>
      super.copyWith((message) => updates(message as ProfileQaCard))
          as ProfileQaCard;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileQaCard() / ProfileQaCard.new instead')
  static ProfileQaCard create() => ProfileQaCard._();
  static $pb.GeneratedMessage $_createMessage() => ProfileQaCard._();
  @$core.override
  ProfileQaCard createEmptyInstance() => ProfileQaCard._();
  @$core.pragma('dart2js:noInline')
  static ProfileQaCard getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileQaCard>(
          ProfileQaCard.$_createMessage);
  static ProfileQaCard? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The prompt it answers; empty for a free question.
  @$pb.TagNumber(2)
  $core.String get promptId => $_getSZ(1);
  @$pb.TagNumber(2)
  set promptId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPromptId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPromptId() => $_clearField(2);

  /// The prompt's text, or the free question in both fields.
  @$pb.TagNumber(3)
  $1.LocalizedText get question => $_getN(2);
  @$pb.TagNumber(3)
  set question($1.LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasQuestion() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuestion() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.LocalizedText ensureQuestion() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get answer => $_getSZ(3);
  @$pb.TagNumber(4)
  set answer($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnswer() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnswer() => $_clearField(4);

  /// The owner's own view only: kept but not shown.
  @$pb.TagNumber(6)
  $core.bool get hidden => $_getBF(4);
  @$pb.TagNumber(6)
  set hidden($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(6)
  $core.bool hasHidden() => $_has(4);
  @$pb.TagNumber(6)
  void clearHidden() => $_clearField(6);

  /// The owner's own view only: who sees the card.
  @$pb.TagNumber(7)
  $1.AudienceRef get audience => $_getN(5);
  @$pb.TagNumber(7)
  set audience($1.AudienceRef value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasAudience() => $_has(5);
  @$pb.TagNumber(7)
  void clearAudience() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.AudienceRef ensureAudience() => $_ensure(5);
}

/// A question from the curated bank ("好きな教科", "無人島に1つ持っていくなら").
class ProfilePrompt extends $pb.GeneratedMessage {
  factory ProfilePrompt({
    $core.String? id,
    $1.LocalizedText? question,
    $core.String? group,
    $core.String? emoji,
  }) {
    final result = ProfilePrompt._();
    if (id != null) result.id = id;
    if (question != null) result.question = question;
    if (group != null) result.group = group;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  ProfilePrompt._();

  factory ProfilePrompt.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfilePrompt()..mergeFromBuffer(data, registry);
  factory ProfilePrompt.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfilePrompt()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfilePrompt',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfilePrompt.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.LocalizedText>(2, _omitFieldNames ? '' : 'question',
        subBuilder: $1.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'group')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfilePrompt clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfilePrompt copyWith(void Function(ProfilePrompt) updates) =>
      super.copyWith((message) => updates(message as ProfilePrompt))
          as ProfilePrompt;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfilePrompt() / ProfilePrompt.new instead')
  static ProfilePrompt create() => ProfilePrompt._();
  static $pb.GeneratedMessage $_createMessage() => ProfilePrompt._();
  @$core.override
  ProfilePrompt createEmptyInstance() => ProfilePrompt._();
  @$core.pragma('dart2js:noInline')
  static ProfilePrompt getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfilePrompt>(
          ProfilePrompt.$_createMessage);
  static ProfilePrompt? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.LocalizedText get question => $_getN(1);
  @$pb.TagNumber(2)
  set question($1.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuestion() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuestion() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.LocalizedText ensureQuestion() => $_ensure(1);

  /// A group for the picker: "school", "likes", "me", "if".
  @$pb.TagNumber(3)
  $core.String get group => $_getSZ(2);
  @$pb.TagNumber(3)
  set group($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasGroup() => $_has(2);
  @$pb.TagNumber(3)
  void clearGroup() => $_clearField(3);

  /// An emoji for the card.
  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);
}

/// A piece of a profile contributed by another domain: a level badge, a
/// "studying now" line, a link to the question box. Clients render the kinds
/// they know richly and every other kind as a plain titled row, so a new
/// feature shows up on profiles without a client release.
class ProfileCard extends $pb.GeneratedMessage {
  factory ProfileCard({
    $core.String? kind,
    $1.LocalizedText? title,
    $1.LocalizedText? text,
    $core.String? emoji,
    $1.Image? image,
    $core.String? path,
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? data,
    $core.int? order,
  }) {
    final result = ProfileCard._();
    if (kind != null) result.kind = kind;
    if (title != null) result.title = title;
    if (text != null) result.text = text;
    if (emoji != null) result.emoji = emoji;
    if (image != null) result.image = image;
    if (path != null) result.path = path;
    if (data != null) result.data.addEntries(data);
    if (order != null) result.order = order;
    return result;
  }

  ProfileCard._();

  factory ProfileCard.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileCard()..mergeFromBuffer(data, registry);
  factory ProfileCard.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileCard()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileCard',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileCard.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kind')
    ..aOM<$1.LocalizedText>(2, _omitFieldNames ? '' : 'title',
        subBuilder: $1.LocalizedText.$_createMessage)
    ..aOM<$1.LocalizedText>(3, _omitFieldNames ? '' : 'text',
        subBuilder: $1.LocalizedText.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aOM<$1.Image>(5, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'path')
    ..m<$core.String, $core.String>(7, _omitFieldNames ? '' : 'data',
        entryClassName: 'ProfileCard.DataEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.identity.v1'))
    ..aI(8, _omitFieldNames ? '' : 'order')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileCard clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileCard copyWith(void Function(ProfileCard) updates) =>
      super.copyWith((message) => updates(message as ProfileCard))
          as ProfileCard;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileCard() / ProfileCard.new instead')
  static ProfileCard create() => ProfileCard._();
  static $pb.GeneratedMessage $_createMessage() => ProfileCard._();
  @$core.override
  ProfileCard createEmptyInstance() => ProfileCard._();
  @$core.pragma('dart2js:noInline')
  static ProfileCard getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileCard>(
          ProfileCard.$_createMessage);
  static ProfileCard? _defaultInstance;

  /// "<domain>.<thing>", e.g. "quest.level", "school.studying", "ask.box".
  @$pb.TagNumber(1)
  $core.String get kind => $_getSZ(0);
  @$pb.TagNumber(1)
  set kind($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.LocalizedText get title => $_getN(1);
  @$pb.TagNumber(2)
  set title($1.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.LocalizedText ensureTitle() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.LocalizedText get text => $_getN(2);
  @$pb.TagNumber(3)
  set text($1.LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.LocalizedText ensureText() => $_ensure(2);

  /// A single emoji standing in for an icon; empty when `image` is set.
  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Image get image => $_getN(4);
  @$pb.TagNumber(5)
  set image($1.Image value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasImage() => $_has(4);
  @$pb.TagNumber(5)
  void clearImage() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Image ensureImage() => $_ensure(4);

  /// Where tapping the card leads inside the app (a path); empty if nowhere.
  @$pb.TagNumber(6)
  $core.String get path => $_getSZ(5);
  @$pb.TagNumber(6)
  set path($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPath() => $_has(5);
  @$pb.TagNumber(6)
  void clearPath() => $_clearField(6);

  /// Kind-specific values for clients that render the kind richly.
  @$pb.TagNumber(7)
  $pb.PbMap<$core.String, $core.String> get data => $_getMap(6);

  /// Position among the cards: lower comes first.
  @$pb.TagNumber(8)
  $core.int get order => $_getIZ(7);
  @$pb.TagNumber(8)
  set order($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasOrder() => $_has(7);
  @$pb.TagNumber(8)
  void clearOrder() => $_clearField(8);
}

class ProfileStats extends $pb.GeneratedMessage {
  factory ProfileStats({
    $core.int? friendCount,
    $core.int? introCount,
    $fixnum.Int64? profileViewCount,
    $core.int? noteCount,
    $core.int? bumpCount,
    $core.double? exploredPercent,
    $core.int? visitedCountryCount,
    $core.int? stampPackCount,
    $core.int? daysSinceJoined,
    $core.int? followerCount,
    $core.int? followingCount,
  }) {
    final result = ProfileStats._();
    if (friendCount != null) result.friendCount = friendCount;
    if (introCount != null) result.introCount = introCount;
    if (profileViewCount != null) result.profileViewCount = profileViewCount;
    if (noteCount != null) result.noteCount = noteCount;
    if (bumpCount != null) result.bumpCount = bumpCount;
    if (exploredPercent != null) result.exploredPercent = exploredPercent;
    if (visitedCountryCount != null)
      result.visitedCountryCount = visitedCountryCount;
    if (stampPackCount != null) result.stampPackCount = stampPackCount;
    if (daysSinceJoined != null) result.daysSinceJoined = daysSinceJoined;
    if (followerCount != null) result.followerCount = followerCount;
    if (followingCount != null) result.followingCount = followingCount;
    return result;
  }

  ProfileStats._();

  factory ProfileStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileStats()..mergeFromBuffer(data, registry);
  factory ProfileStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileStats.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'friendCount')
    ..aI(2, _omitFieldNames ? '' : 'introCount')
    ..aInt64(3, _omitFieldNames ? '' : 'profileViewCount')
    ..aI(4, _omitFieldNames ? '' : 'noteCount')
    ..aI(5, _omitFieldNames ? '' : 'bumpCount')
    ..aD(6, _omitFieldNames ? '' : 'exploredPercent')
    ..aI(7, _omitFieldNames ? '' : 'visitedCountryCount')
    ..aI(8, _omitFieldNames ? '' : 'stampPackCount')
    ..aI(9, _omitFieldNames ? '' : 'daysSinceJoined')
    ..aI(10, _omitFieldNames ? '' : 'followerCount')
    ..aI(11, _omitFieldNames ? '' : 'followingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileStats copyWith(void Function(ProfileStats) updates) =>
      super.copyWith((message) => updates(message as ProfileStats))
          as ProfileStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileStats() / ProfileStats.new instead')
  static ProfileStats create() => ProfileStats._();
  static $pb.GeneratedMessage $_createMessage() => ProfileStats._();
  @$core.override
  ProfileStats createEmptyInstance() => ProfileStats._();
  @$core.pragma('dart2js:noInline')
  static ProfileStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileStats>(
          ProfileStats.$_createMessage);
  static ProfileStats? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get friendCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set friendCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFriendCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriendCount() => $_clearField(1);

  /// People who joined through this user's invite links ("intros").
  @$pb.TagNumber(2)
  $core.int get introCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set introCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIntroCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearIntroCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get profileViewCount => $_getI64(2);
  @$pb.TagNumber(3)
  set profileViewCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasProfileViewCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearProfileViewCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get noteCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set noteCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNoteCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearNoteCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get bumpCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set bumpCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBumpCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearBumpCount() => $_clearField(5);

  /// Percentage of the home country uncovered on the scratch map (0-100).
  @$pb.TagNumber(6)
  $core.double get exploredPercent => $_getN(5);
  @$pb.TagNumber(6)
  set exploredPercent($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasExploredPercent() => $_has(5);
  @$pb.TagNumber(6)
  void clearExploredPercent() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get visitedCountryCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set visitedCountryCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasVisitedCountryCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearVisitedCountryCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get stampPackCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set stampPackCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasStampPackCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearStampPackCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.int get daysSinceJoined => $_getIZ(8);
  @$pb.TagNumber(9)
  set daysSinceJoined($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasDaysSinceJoined() => $_has(8);
  @$pb.TagNumber(9)
  void clearDaysSinceJoined() => $_clearField(9);

  /// Filled by the social domain for signed-in viewers, counted like its
  /// follow lists (active accounts, without people in a block with the viewer).
  @$pb.TagNumber(10)
  $core.int get followerCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set followerCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasFollowerCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearFollowerCount() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.int get followingCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set followingCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasFollowingCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearFollowingCount() => $_clearField(11);
}

class NowPlaying extends $pb.GeneratedMessage {
  factory NowPlaying({
    $core.String? provider,
    $core.String? title,
    $core.String? artist,
    $core.String? album,
    $core.String? artworkUrl,
    $core.String? trackUrl,
    $core.int? durationMs,
    $core.int? progressMs,
    $core.bool? playing,
    $0.Timestamp? updatedAt,
  }) {
    final result = NowPlaying._();
    if (provider != null) result.provider = provider;
    if (title != null) result.title = title;
    if (artist != null) result.artist = artist;
    if (album != null) result.album = album;
    if (artworkUrl != null) result.artworkUrl = artworkUrl;
    if (trackUrl != null) result.trackUrl = trackUrl;
    if (durationMs != null) result.durationMs = durationMs;
    if (progressMs != null) result.progressMs = progressMs;
    if (playing != null) result.playing = playing;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  NowPlaying._();

  factory NowPlaying.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NowPlaying()..mergeFromBuffer(data, registry);
  factory NowPlaying.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NowPlaying()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NowPlaying',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: NowPlaying.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'provider')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'artist')
    ..aOS(4, _omitFieldNames ? '' : 'album')
    ..aOS(5, _omitFieldNames ? '' : 'artworkUrl')
    ..aOS(6, _omitFieldNames ? '' : 'trackUrl')
    ..aI(7, _omitFieldNames ? '' : 'durationMs')
    ..aI(8, _omitFieldNames ? '' : 'progressMs')
    ..aOB(9, _omitFieldNames ? '' : 'playing')
    ..aOM<$0.Timestamp>(10, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NowPlaying clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NowPlaying copyWith(void Function(NowPlaying) updates) =>
      super.copyWith((message) => updates(message as NowPlaying)) as NowPlaying;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NowPlaying() / NowPlaying.new instead')
  static NowPlaying create() => NowPlaying._();
  static $pb.GeneratedMessage $_createMessage() => NowPlaying._();
  @$core.override
  NowPlaying createEmptyInstance() => NowPlaying._();
  @$core.pragma('dart2js:noInline')
  static NowPlaying getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NowPlaying>(NowPlaying.$_createMessage);
  static NowPlaying? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get provider => $_getSZ(0);
  @$pb.TagNumber(1)
  set provider($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get artist => $_getSZ(2);
  @$pb.TagNumber(3)
  set artist($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasArtist() => $_has(2);
  @$pb.TagNumber(3)
  void clearArtist() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get album => $_getSZ(3);
  @$pb.TagNumber(4)
  set album($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAlbum() => $_has(3);
  @$pb.TagNumber(4)
  void clearAlbum() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get artworkUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set artworkUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasArtworkUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearArtworkUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get trackUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set trackUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTrackUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearTrackUrl() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get durationMs => $_getIZ(6);
  @$pb.TagNumber(7)
  set durationMs($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDurationMs() => $_has(6);
  @$pb.TagNumber(7)
  void clearDurationMs() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get progressMs => $_getIZ(7);
  @$pb.TagNumber(8)
  set progressMs($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasProgressMs() => $_has(7);
  @$pb.TagNumber(8)
  void clearProgressMs() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get playing => $_getBF(8);
  @$pb.TagNumber(9)
  set playing($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPlaying() => $_has(8);
  @$pb.TagNumber(9)
  void clearPlaying() => $_clearField(9);

  @$pb.TagNumber(10)
  $0.Timestamp get updatedAt => $_getN(9);
  @$pb.TagNumber(10)
  set updatedAt($0.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasUpdatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearUpdatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.Timestamp ensureUpdatedAt() => $_ensure(9);
}

enum GetProfileRequest_By { userId, handle, notSet }

class GetProfileRequest extends $pb.GeneratedMessage {
  factory GetProfileRequest({
    $core.String? userId,
    $core.String? handle,
  }) {
    final result = GetProfileRequest._();
    if (userId != null) result.userId = userId;
    if (handle != null) result.handle = handle;
    return result;
  }

  GetProfileRequest._();

  factory GetProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileRequest()..mergeFromBuffer(data, registry);
  factory GetProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GetProfileRequest_By>
      _GetProfileRequest_ByByTag = {
    1: GetProfileRequest_By.userId,
    2: GetProfileRequest_By.handle,
    0: GetProfileRequest_By.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetProfileRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileRequest copyWith(void Function(GetProfileRequest) updates) =>
      super.copyWith((message) => updates(message as GetProfileRequest))
          as GetProfileRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetProfileRequest() / GetProfileRequest.new instead')
  static GetProfileRequest create() => GetProfileRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetProfileRequest._();
  @$core.override
  GetProfileRequest createEmptyInstance() => GetProfileRequest._();
  @$core.pragma('dart2js:noInline')
  static GetProfileRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetProfileRequest>(
          GetProfileRequest.$_createMessage);
  static GetProfileRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  GetProfileRequest_By whichBy() =>
      _GetProfileRequest_ByByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearBy() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);
}

class GetProfileResponse extends $pb.GeneratedMessage {
  factory GetProfileResponse({
    Profile? profile,
  }) {
    final result = GetProfileResponse._();
    if (profile != null) result.profile = profile;
    return result;
  }

  GetProfileResponse._();

  factory GetProfileResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileResponse()..mergeFromBuffer(data, registry);
  factory GetProfileResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProfileResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetProfileResponse.$_createMessage)
    ..aOM<Profile>(1, _omitFieldNames ? '' : 'profile',
        subBuilder: Profile.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileResponse copyWith(void Function(GetProfileResponse) updates) =>
      super.copyWith((message) => updates(message as GetProfileResponse))
          as GetProfileResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetProfileResponse() / GetProfileResponse.new instead')
  static GetProfileResponse create() => GetProfileResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetProfileResponse._();
  @$core.override
  GetProfileResponse createEmptyInstance() => GetProfileResponse._();
  @$core.pragma('dart2js:noInline')
  static GetProfileResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetProfileResponse>(
          GetProfileResponse.$_createMessage);
  static GetProfileResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Profile get profile => $_getN(0);
  @$pb.TagNumber(1)
  set profile(Profile value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProfile() => $_has(0);
  @$pb.TagNumber(1)
  void clearProfile() => $_clearField(1);
  @$pb.TagNumber(1)
  Profile ensureProfile() => $_ensure(0);
}

class BatchGetUsersRequest extends $pb.GeneratedMessage {
  factory BatchGetUsersRequest({
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = BatchGetUsersRequest._();
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  BatchGetUsersRequest._();

  factory BatchGetUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetUsersRequest()..mergeFromBuffer(data, registry);
  factory BatchGetUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetUsersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BatchGetUsersRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetUsersRequest copyWith(void Function(BatchGetUsersRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetUsersRequest))
          as BatchGetUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetUsersRequest() / BatchGetUsersRequest.new instead')
  static BatchGetUsersRequest create() => BatchGetUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetUsersRequest._();
  @$core.override
  BatchGetUsersRequest createEmptyInstance() => BatchGetUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetUsersRequest>(
          BatchGetUsersRequest.$_createMessage);
  static BatchGetUsersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get userIds => $_getList(0);
}

class BatchGetUsersResponse extends $pb.GeneratedMessage {
  factory BatchGetUsersResponse({
    $core.Iterable<$1.UserSummary>? users,
  }) {
    final result = BatchGetUsersResponse._();
    if (users != null) result.users.addAll(users);
    return result;
  }

  BatchGetUsersResponse._();

  factory BatchGetUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetUsersResponse()..mergeFromBuffer(data, registry);
  factory BatchGetUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetUsersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: BatchGetUsersResponse.$_createMessage)
    ..pPM<$1.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $1.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetUsersResponse copyWith(
          void Function(BatchGetUsersResponse) updates) =>
      super.copyWith((message) => updates(message as BatchGetUsersResponse))
          as BatchGetUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetUsersResponse() / BatchGetUsersResponse.new instead')
  static BatchGetUsersResponse create() => BatchGetUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetUsersResponse._();
  @$core.override
  BatchGetUsersResponse createEmptyInstance() => BatchGetUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetUsersResponse>(
          BatchGetUsersResponse.$_createMessage);
  static BatchGetUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$1.UserSummary> get users => $_getList(0);
}

class SearchUsersRequest extends $pb.GeneratedMessage {
  factory SearchUsersRequest({
    $core.String? query,
    $1.PageRequest? page,
  }) {
    final result = SearchUsersRequest._();
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  SearchUsersRequest._();

  factory SearchUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersRequest()..mergeFromBuffer(data, registry);
  factory SearchUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchUsersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SearchUsersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersRequest copyWith(void Function(SearchUsersRequest) updates) =>
      super.copyWith((message) => updates(message as SearchUsersRequest))
          as SearchUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchUsersRequest() / SearchUsersRequest.new instead')
  static SearchUsersRequest create() => SearchUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchUsersRequest._();
  @$core.override
  SearchUsersRequest createEmptyInstance() => SearchUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchUsersRequest>(
          SearchUsersRequest.$_createMessage);
  static SearchUsersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageRequest ensurePage() => $_ensure(1);
}

class SearchUsersResponse extends $pb.GeneratedMessage {
  factory SearchUsersResponse({
    $core.Iterable<UserSearchResult>? results,
    $1.PageInfo? page,
  }) {
    final result = SearchUsersResponse._();
    if (results != null) result.results.addAll(results);
    if (page != null) result.page = page;
    return result;
  }

  SearchUsersResponse._();

  factory SearchUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersResponse()..mergeFromBuffer(data, registry);
  factory SearchUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchUsersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SearchUsersResponse.$_createMessage)
    ..pPM<UserSearchResult>(1, _omitFieldNames ? '' : 'results',
        subBuilder: UserSearchResult.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersResponse copyWith(void Function(SearchUsersResponse) updates) =>
      super.copyWith((message) => updates(message as SearchUsersResponse))
          as SearchUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SearchUsersResponse() / SearchUsersResponse.new instead')
  static SearchUsersResponse create() => SearchUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchUsersResponse._();
  @$core.override
  SearchUsersResponse createEmptyInstance() => SearchUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchUsersResponse>(
          SearchUsersResponse.$_createMessage);
  static SearchUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<UserSearchResult> get results => $_getList(0);

  @$pb.TagNumber(2)
  $1.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageInfo ensurePage() => $_ensure(1);
}

class UserSearchResult extends $pb.GeneratedMessage {
  factory UserSearchResult({
    $1.UserSummary? user,
    Relationship? relationship,
    $core.int? mutualFriendCount,
    $core.bool? bot,
  }) {
    final result = UserSearchResult._();
    if (user != null) result.user = user;
    if (relationship != null) result.relationship = relationship;
    if (mutualFriendCount != null) result.mutualFriendCount = mutualFriendCount;
    if (bot != null) result.bot = bot;
    return result;
  }

  UserSearchResult._();

  factory UserSearchResult.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserSearchResult()..mergeFromBuffer(data, registry);
  factory UserSearchResult.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserSearchResult()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UserSearchResult',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: UserSearchResult.$_createMessage)
    ..aOM<$1.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aE<Relationship>(2, _omitFieldNames ? '' : 'relationship',
        enumValues: Relationship.values)
    ..aI(3, _omitFieldNames ? '' : 'mutualFriendCount')
    ..aOB(4, _omitFieldNames ? '' : 'bot')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserSearchResult clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserSearchResult copyWith(void Function(UserSearchResult) updates) =>
      super.copyWith((message) => updates(message as UserSearchResult))
          as UserSearchResult;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UserSearchResult() / UserSearchResult.new instead')
  static UserSearchResult create() => UserSearchResult._();
  static $pb.GeneratedMessage $_createMessage() => UserSearchResult._();
  @$core.override
  UserSearchResult createEmptyInstance() => UserSearchResult._();
  @$core.pragma('dart2js:noInline')
  static UserSearchResult getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UserSearchResult>(
          UserSearchResult.$_createMessage);
  static UserSearchResult? _defaultInstance;

  @$pb.TagNumber(1)
  $1.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($1.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  Relationship get relationship => $_getN(1);
  @$pb.TagNumber(2)
  set relationship(Relationship value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRelationship() => $_has(1);
  @$pb.TagNumber(2)
  void clearRelationship() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get mutualFriendCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set mutualFriendCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMutualFriendCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMutualFriendCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get bot => $_getBF(3);
  @$pb.TagNumber(4)
  set bot($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBot() => $_has(3);
  @$pb.TagNumber(4)
  void clearBot() => $_clearField(4);
}

class RecordProfileViewRequest extends $pb.GeneratedMessage {
  factory RecordProfileViewRequest({
    $core.String? userId,
  }) {
    final result = RecordProfileViewRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  RecordProfileViewRequest._();

  factory RecordProfileViewRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordProfileViewRequest()..mergeFromBuffer(data, registry);
  factory RecordProfileViewRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordProfileViewRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordProfileViewRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RecordProfileViewRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordProfileViewRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordProfileViewRequest copyWith(
          void Function(RecordProfileViewRequest) updates) =>
      super.copyWith((message) => updates(message as RecordProfileViewRequest))
          as RecordProfileViewRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordProfileViewRequest() / RecordProfileViewRequest.new instead')
  static RecordProfileViewRequest create() => RecordProfileViewRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordProfileViewRequest._();
  @$core.override
  RecordProfileViewRequest createEmptyInstance() =>
      RecordProfileViewRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordProfileViewRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordProfileViewRequest>(
          RecordProfileViewRequest.$_createMessage);
  static RecordProfileViewRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class RecordProfileViewResponse extends $pb.GeneratedMessage {
  factory RecordProfileViewResponse() => RecordProfileViewResponse._();

  RecordProfileViewResponse._();

  factory RecordProfileViewResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordProfileViewResponse()..mergeFromBuffer(data, registry);
  factory RecordProfileViewResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordProfileViewResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordProfileViewResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: RecordProfileViewResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordProfileViewResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordProfileViewResponse copyWith(
          void Function(RecordProfileViewResponse) updates) =>
      super.copyWith((message) => updates(message as RecordProfileViewResponse))
          as RecordProfileViewResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordProfileViewResponse() / RecordProfileViewResponse.new instead')
  static RecordProfileViewResponse create() => RecordProfileViewResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RecordProfileViewResponse._();
  @$core.override
  RecordProfileViewResponse createEmptyInstance() =>
      RecordProfileViewResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordProfileViewResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordProfileViewResponse>(
          RecordProfileViewResponse.$_createMessage);
  static RecordProfileViewResponse? _defaultInstance;
}

class GetProfileViewsRequest extends $pb.GeneratedMessage {
  factory GetProfileViewsRequest() => GetProfileViewsRequest._();

  GetProfileViewsRequest._();

  factory GetProfileViewsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileViewsRequest()..mergeFromBuffer(data, registry);
  factory GetProfileViewsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileViewsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProfileViewsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetProfileViewsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileViewsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileViewsRequest copyWith(
          void Function(GetProfileViewsRequest) updates) =>
      super.copyWith((message) => updates(message as GetProfileViewsRequest))
          as GetProfileViewsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetProfileViewsRequest() / GetProfileViewsRequest.new instead')
  static GetProfileViewsRequest create() => GetProfileViewsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetProfileViewsRequest._();
  @$core.override
  GetProfileViewsRequest createEmptyInstance() => GetProfileViewsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetProfileViewsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetProfileViewsRequest>(
          GetProfileViewsRequest.$_createMessage);
  static GetProfileViewsRequest? _defaultInstance;
}

class GetProfileViewsResponse extends $pb.GeneratedMessage {
  factory GetProfileViewsResponse({
    $fixnum.Int64? total,
    $core.int? last24h,
    $core.Iterable<ProfileViewer>? viewers,
  }) {
    final result = GetProfileViewsResponse._();
    if (total != null) result.total = total;
    if (last24h != null) result.last24h = last24h;
    if (viewers != null) result.viewers.addAll(viewers);
    return result;
  }

  GetProfileViewsResponse._();

  factory GetProfileViewsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileViewsResponse()..mergeFromBuffer(data, registry);
  factory GetProfileViewsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileViewsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProfileViewsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: GetProfileViewsResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'total')
    ..aI(2, _omitFieldNames ? '' : 'last24h', protoName: 'last_24h')
    ..pPM<ProfileViewer>(3, _omitFieldNames ? '' : 'viewers',
        subBuilder: ProfileViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileViewsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProfileViewsResponse copyWith(
          void Function(GetProfileViewsResponse) updates) =>
      super.copyWith((message) => updates(message as GetProfileViewsResponse))
          as GetProfileViewsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetProfileViewsResponse() / GetProfileViewsResponse.new instead')
  static GetProfileViewsResponse create() => GetProfileViewsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetProfileViewsResponse._();
  @$core.override
  GetProfileViewsResponse createEmptyInstance() => GetProfileViewsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetProfileViewsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetProfileViewsResponse>(
          GetProfileViewsResponse.$_createMessage);
  static GetProfileViewsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get total => $_getI64(0);
  @$pb.TagNumber(1)
  set total($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTotal() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotal() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get last24h => $_getIZ(1);
  @$pb.TagNumber(2)
  set last24h($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLast24h() => $_has(1);
  @$pb.TagNumber(2)
  void clearLast24h() => $_clearField(2);

  /// Recent viewers who allow their views to be shown.
  @$pb.TagNumber(3)
  $pb.PbList<ProfileViewer> get viewers => $_getList(2);
}

class ProfileViewer extends $pb.GeneratedMessage {
  factory ProfileViewer({
    $1.UserSummary? user,
    $0.Timestamp? viewedAt,
  }) {
    final result = ProfileViewer._();
    if (user != null) result.user = user;
    if (viewedAt != null) result.viewedAt = viewedAt;
    return result;
  }

  ProfileViewer._();

  factory ProfileViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileViewer()..mergeFromBuffer(data, registry);
  factory ProfileViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ProfileViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ProfileViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ProfileViewer.$_createMessage)
    ..aOM<$1.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'viewedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ProfileViewer copyWith(void Function(ProfileViewer) updates) =>
      super.copyWith((message) => updates(message as ProfileViewer))
          as ProfileViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ProfileViewer() / ProfileViewer.new instead')
  static ProfileViewer create() => ProfileViewer._();
  static $pb.GeneratedMessage $_createMessage() => ProfileViewer._();
  @$core.override
  ProfileViewer createEmptyInstance() => ProfileViewer._();
  @$core.pragma('dart2js:noInline')
  static ProfileViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ProfileViewer>(
          ProfileViewer.$_createMessage);
  static ProfileViewer? _defaultInstance;

  @$pb.TagNumber(1)
  $1.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($1.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get viewedAt => $_getN(1);
  @$pb.TagNumber(2)
  set viewedAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasViewedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureViewedAt() => $_ensure(1);
}

class ListProfilePromptsRequest extends $pb.GeneratedMessage {
  factory ListProfilePromptsRequest() => ListProfilePromptsRequest._();

  ListProfilePromptsRequest._();

  factory ListProfilePromptsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListProfilePromptsRequest()..mergeFromBuffer(data, registry);
  factory ListProfilePromptsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListProfilePromptsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListProfilePromptsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListProfilePromptsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListProfilePromptsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListProfilePromptsRequest copyWith(
          void Function(ListProfilePromptsRequest) updates) =>
      super.copyWith((message) => updates(message as ListProfilePromptsRequest))
          as ListProfilePromptsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListProfilePromptsRequest() / ListProfilePromptsRequest.new instead')
  static ListProfilePromptsRequest create() => ListProfilePromptsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListProfilePromptsRequest._();
  @$core.override
  ListProfilePromptsRequest createEmptyInstance() =>
      ListProfilePromptsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListProfilePromptsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListProfilePromptsRequest>(
          ListProfilePromptsRequest.$_createMessage);
  static ListProfilePromptsRequest? _defaultInstance;
}

class ListProfilePromptsResponse extends $pb.GeneratedMessage {
  factory ListProfilePromptsResponse({
    $core.Iterable<ProfilePrompt>? prompts,
  }) {
    final result = ListProfilePromptsResponse._();
    if (prompts != null) result.prompts.addAll(prompts);
    return result;
  }

  ListProfilePromptsResponse._();

  factory ListProfilePromptsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListProfilePromptsResponse()..mergeFromBuffer(data, registry);
  factory ListProfilePromptsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListProfilePromptsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListProfilePromptsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: ListProfilePromptsResponse.$_createMessage)
    ..pPM<ProfilePrompt>(1, _omitFieldNames ? '' : 'prompts',
        subBuilder: ProfilePrompt.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListProfilePromptsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListProfilePromptsResponse copyWith(
          void Function(ListProfilePromptsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListProfilePromptsResponse))
          as ListProfilePromptsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListProfilePromptsResponse() / ListProfilePromptsResponse.new instead')
  static ListProfilePromptsResponse create() => ListProfilePromptsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListProfilePromptsResponse._();
  @$core.override
  ListProfilePromptsResponse createEmptyInstance() =>
      ListProfilePromptsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListProfilePromptsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListProfilePromptsResponse>(
          ListProfilePromptsResponse.$_createMessage);
  static ListProfilePromptsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ProfilePrompt> get prompts => $_getList(0);
}

class SuggestProfileTagsRequest extends $pb.GeneratedMessage {
  factory SuggestProfileTagsRequest({
    ProfileTagCategory? category,
    $core.String? query,
  }) {
    final result = SuggestProfileTagsRequest._();
    if (category != null) result.category = category;
    if (query != null) result.query = query;
    return result;
  }

  SuggestProfileTagsRequest._();

  factory SuggestProfileTagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestProfileTagsRequest()..mergeFromBuffer(data, registry);
  factory SuggestProfileTagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestProfileTagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestProfileTagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SuggestProfileTagsRequest.$_createMessage)
    ..aE<ProfileTagCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: ProfileTagCategory.values)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestProfileTagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestProfileTagsRequest copyWith(
          void Function(SuggestProfileTagsRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestProfileTagsRequest))
          as SuggestProfileTagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestProfileTagsRequest() / SuggestProfileTagsRequest.new instead')
  static SuggestProfileTagsRequest create() => SuggestProfileTagsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SuggestProfileTagsRequest._();
  @$core.override
  SuggestProfileTagsRequest createEmptyInstance() =>
      SuggestProfileTagsRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestProfileTagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestProfileTagsRequest>(
          SuggestProfileTagsRequest.$_createMessage);
  static SuggestProfileTagsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ProfileTagCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(ProfileTagCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// Beginning of the tag; empty lists the most used ones. At most 24 characters.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);
}

class SuggestProfileTagsResponse extends $pb.GeneratedMessage {
  factory SuggestProfileTagsResponse({
    $core.Iterable<TagSuggestion>? suggestions,
  }) {
    final result = SuggestProfileTagsResponse._();
    if (suggestions != null) result.suggestions.addAll(suggestions);
    return result;
  }

  SuggestProfileTagsResponse._();

  factory SuggestProfileTagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestProfileTagsResponse()..mergeFromBuffer(data, registry);
  factory SuggestProfileTagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestProfileTagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestProfileTagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: SuggestProfileTagsResponse.$_createMessage)
    ..pPM<TagSuggestion>(1, _omitFieldNames ? '' : 'suggestions',
        subBuilder: TagSuggestion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestProfileTagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestProfileTagsResponse copyWith(
          void Function(SuggestProfileTagsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SuggestProfileTagsResponse))
          as SuggestProfileTagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestProfileTagsResponse() / SuggestProfileTagsResponse.new instead')
  static SuggestProfileTagsResponse create() => SuggestProfileTagsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SuggestProfileTagsResponse._();
  @$core.override
  SuggestProfileTagsResponse createEmptyInstance() =>
      SuggestProfileTagsResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestProfileTagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestProfileTagsResponse>(
          SuggestProfileTagsResponse.$_createMessage);
  static SuggestProfileTagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TagSuggestion> get suggestions => $_getList(0);
}

class TagSuggestion extends $pb.GeneratedMessage {
  factory TagSuggestion({
    $core.String? name,
    $core.int? count,
  }) {
    final result = TagSuggestion._();
    if (name != null) result.name = name;
    if (count != null) result.count = count;
    return result;
  }

  TagSuggestion._();

  factory TagSuggestion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagSuggestion()..mergeFromBuffer(data, registry);
  factory TagSuggestion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagSuggestion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TagSuggestion',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.identity.v1'),
      createEmptyInstance: TagSuggestion.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagSuggestion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagSuggestion copyWith(void Function(TagSuggestion) updates) =>
      super.copyWith((message) => updates(message as TagSuggestion))
          as TagSuggestion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TagSuggestion() / TagSuggestion.new instead')
  static TagSuggestion create() => TagSuggestion._();
  static $pb.GeneratedMessage $_createMessage() => TagSuggestion._();
  @$core.override
  TagSuggestion createEmptyInstance() => TagSuggestion._();
  @$core.pragma('dart2js:noInline')
  static TagSuggestion getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TagSuggestion>(
          TagSuggestion.$_createMessage);
  static TagSuggestion? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// How many people show it.
  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

/// Sign-up, sign-in and the token lifecycle.
///
/// Token model: a short-lived access token (JWT, EdDSA) sent as
/// `Authorization: Bearer`, and a rotating opaque refresh token; reusing a
/// rotated refresh token ends the session. Web clients send
/// `x-tokuly-client: web`; the server then stores the refresh token in an
/// HttpOnly cookie and leaves `refresh_token` empty in responses.
class AuthServiceApi {
  final $pb.RpcClient _client;

  AuthServiceApi(this._client);

  /// Creates an account and signs it in.
  /// Errors: REGISTRATION_CLOSED, EMAIL_INVALID, PASSWORD_TOO_WEAK,
  /// HANDLE_INVALID, HANDLE_RESERVED, HANDLE_TAKEN, DISPLAY_NAME_INVALID,
  /// BIRTHDATE_INVALID, AGE_RESTRICTED (under the minimum age), EMAIL_TAKEN,
  /// TOO_MANY_ACCOUNTS (`add_account`).
  $async.Future<AuthResponse> signUp(
          $pb.ClientContext? ctx, SignUpRequest request) =>
      _client.invoke<AuthResponse>(
          ctx, 'AuthService', 'SignUp', request, AuthResponse());

  /// Signs in with email or handle and password. With two-factor on and no
  /// `totp_code` the answer is `mfa_required` instead of tokens.
  /// Errors: INVALID_CREDENTIALS, INVALID_TOTP, ACCOUNT_BANNED,
  /// TOO_MANY_ACCOUNTS (`add_account`).
  $async.Future<AuthResponse> signIn(
          $pb.ClientContext? ctx, SignInRequest request) =>
      _client.invoke<AuthResponse>(
          ctx, 'AuthService', 'SignIn', request, AuthResponse());

  /// Exchanges a refresh token (body or cookie) for a new token pair.
  /// Errors: REFRESH_INVALID, SESSION_EXPIRED, REFRESH_TOKEN_REUSE,
  /// SWITCH_REQUIRED, ACCOUNT_BANNED.
  $async.Future<AuthResponse> refreshToken(
          $pb.ClientContext? ctx, RefreshTokenRequest request) =>
      _client.invoke<AuthResponse>(
          ctx, 'AuthService', 'RefreshToken', request, AuthResponse());

  /// Ends the session of the token it is called with, optionally every other
  /// session and every account on the device.
  $async.Future<SignOutResponse> signOut(
          $pb.ClientContext? ctx, SignOutRequest request) =>
      _client.invoke<SignOutResponse>(
          ctx, 'AuthService', 'SignOut', request, SignOutResponse());

  /// Whether a handle can be taken; the answer is in the response, not an error.
  /// Errors: none besides the shared ones.
  $async.Future<CheckHandleResponse> checkHandle(
          $pb.ClientContext? ctx, CheckHandleRequest request) =>
      _client.invoke<CheckHandleResponse>(
          ctx, 'AuthService', 'CheckHandle', request, CheckHandleResponse());

  /// What this server supports for signing in, so clients show only the ways
  /// that work. Needs no session: the sign-in screen asks it.
  $async.Future<GetAuthCapabilitiesResponse> getAuthCapabilities(
          $pb.ClientContext? ctx, GetAuthCapabilitiesRequest request) =>
      _client.invoke<GetAuthCapabilitiesResponse>(ctx, 'AuthService',
          'GetAuthCapabilities', request, GetAuthCapabilitiesResponse());

  /// Passkeys (WebAuthn). Option/response payloads are the standard WebAuthn
  /// JSON objects, passed through as strings. All four fail with
  /// PASSKEYS_UNAVAILABLE when the server has no passkeys
  /// (`AuthCapabilities.passkeys_available` is false).
  ///
  /// Starts adding a passkey to the signed-in account.
  /// Errors: INVALID_CREDENTIALS, TOO_MANY_PASSKEYS.
  $async.Future<BeginPasskeyRegistrationResponse> beginPasskeyRegistration(
          $pb.ClientContext? ctx, BeginPasskeyRegistrationRequest request) =>
      _client.invoke<BeginPasskeyRegistrationResponse>(
          ctx,
          'AuthService',
          'BeginPasskeyRegistration',
          request,
          BeginPasskeyRegistrationResponse());

  /// Stores the passkey the device made.
  /// Errors: PASSKEY_EXPIRED (the challenge timed out), PASSKEY_INVALID,
  /// PASSKEY_FAILED, PASSKEY_EXISTS.
  $async.Future<FinishPasskeyRegistrationResponse> finishPasskeyRegistration(
          $pb.ClientContext? ctx, FinishPasskeyRegistrationRequest request) =>
      _client.invoke<FinishPasskeyRegistrationResponse>(
          ctx,
          'AuthService',
          'FinishPasskeyRegistration',
          request,
          FinishPasskeyRegistrationResponse());

  /// Starts a passkey sign-in, for a given account or a discoverable one.
  $async.Future<BeginPasskeySignInResponse> beginPasskeySignIn(
          $pb.ClientContext? ctx, BeginPasskeySignInRequest request) =>
      _client.invoke<BeginPasskeySignInResponse>(ctx, 'AuthService',
          'BeginPasskeySignIn', request, BeginPasskeySignInResponse());

  /// Signs in with the passkey's assertion.
  /// Errors: PASSKEY_EXPIRED, PASSKEY_INVALID, PASSKEY_UNKNOWN, PASSKEY_FAILED,
  /// ACCOUNT_BANNED, TOO_MANY_ACCOUNTS (`add_account`).
  $async.Future<AuthResponse> finishPasskeySignIn(
          $pb.ClientContext? ctx, FinishPasskeySignInRequest request) =>
      _client.invoke<AuthResponse>(
          ctx, 'AuthService', 'FinishPasskeySignIn', request, AuthResponse());

  /// Mails a verification link to the account's address; signed-in callers only.
  /// Errors: EMAIL_ALREADY_VERIFIED, EMAIL_MISSING.
  $async.Future<RequestEmailVerificationResponse> requestEmailVerification(
          $pb.ClientContext? ctx, RequestEmailVerificationRequest request) =>
      _client.invoke<RequestEmailVerificationResponse>(
          ctx,
          'AuthService',
          'RequestEmailVerification',
          request,
          RequestEmailVerificationResponse());

  /// Opens a mailed link: confirms an address, completes an address change,
  /// or undoes one. A completed change signs out every other device and voids
  /// pending reset links; when the previous address was verified it is mailed
  /// an undo link (7 days, once) and stays reserved for it until then
  /// (sign-up and ChangeEmail treat it as taken). The undo restores the
  /// address with its original verification.
  /// Errors: TOKEN_INVALID, EMAIL_TAKEN (the link stays usable).
  $async.Future<VerifyEmailResponse> verifyEmail(
          $pb.ClientContext? ctx, VerifyEmailRequest request) =>
      _client.invoke<VerifyEmailResponse>(
          ctx, 'AuthService', 'VerifyEmail', request, VerifyEmailResponse());

  /// Mails a reset link when the address belongs to an account; the answer is
  /// the same either way.
  $async.Future<RequestPasswordResetResponse> requestPasswordReset(
          $pb.ClientContext? ctx, RequestPasswordResetRequest request) =>
      _client.invoke<RequestPasswordResetResponse>(ctx, 'AuthService',
          'RequestPasswordReset', request, RequestPasswordResetResponse());

  /// Sets a new password with the token of a reset mail and signs every
  /// device out.
  /// Errors: TOKEN_INVALID, PASSWORD_TOO_WEAK.
  $async.Future<ResetPasswordResponse> resetPassword(
          $pb.ClientContext? ctx, ResetPasswordRequest request) =>
      _client.invoke<ResetPasswordResponse>(ctx, 'AuthService', 'ResetPassword',
          request, ResetPasswordResponse());

  /// Device login: an app without a browser session (desktop Studio, TV, CLI)
  /// shows `user_code` / a QR of `verification_url`, the user approves it from a
  /// signed-in client, and the app polls until tokens are issued. Tokens never
  /// travel through URLs.
  $async.Future<StartDeviceLoginResponse> startDeviceLogin(
          $pb.ClientContext? ctx, StartDeviceLoginRequest request) =>
      _client.invoke<StartDeviceLoginResponse>(ctx, 'AuthService',
          'StartDeviceLogin', request, StartDeviceLoginResponse());

  /// The poll: `status` says whether the code was approved. An unknown or
  /// expired code answers EXPIRED.
  /// Errors: ACCOUNT_BANNED.
  $async.Future<PollDeviceLoginResponse> pollDeviceLogin(
          $pb.ClientContext? ctx, PollDeviceLoginRequest request) =>
      _client.invoke<PollDeviceLoginResponse>(ctx, 'AuthService',
          'PollDeviceLogin', request, PollDeviceLoginResponse());

  /// What a code asks for, so the user can compare it with the device. Needs a
  /// signed-in caller.
  /// Errors: DEVICE_CODE_INVALID.
  $async.Future<GetDeviceLoginResponse> getDeviceLogin(
          $pb.ClientContext? ctx, GetDeviceLoginRequest request) =>
      _client.invoke<GetDeviceLoginResponse>(ctx, 'AuthService',
          'GetDeviceLogin', request, GetDeviceLoginResponse());

  /// Approves or denies a code. Needs a signed-in caller.
  /// Errors: DEVICE_CODE_INVALID, DEVICE_CODE_USED.
  $async.Future<ApproveDeviceLoginResponse> approveDeviceLogin(
          $pb.ClientContext? ctx, ApproveDeviceLoginRequest request) =>
      _client.invoke<ApproveDeviceLoginResponse>(ctx, 'AuthService',
          'ApproveDeviceLogin', request, ApproveDeviceLoginResponse());

  /// Accounts on this device (quick switching between a main account, a 裏垢,
  /// a creator account...). Each account keeps a session of its own on the
  /// device; the server never records that they belong together. One of them
  /// is active, the others are parked: a parked session is refreshed only
  /// through SwitchAccount (RefreshToken answers SWITCH_REQUIRED). An account
  /// is added by signing in to it in full (SignIn, SignUp or
  /// FinishPasskeySignIn with `add_account`), with its own password and second
  /// factor; a device holds a limited number of accounts
  /// (`ListDeviceAccountsResponse.limit`, TOO_MANY_ACCOUNTS).
  ///
  /// Web keeps the parked refresh tokens in an HttpOnly cookie; native clients
  /// hold them and pass them in `refresh_tokens` / `refresh_token`.
  $async.Future<ListDeviceAccountsResponse> listDeviceAccounts(
          $pb.ClientContext? ctx, ListDeviceAccountsRequest request) =>
      _client.invoke<ListDeviceAccountsResponse>(ctx, 'AuthService',
          'ListDeviceAccounts', request, ListDeviceAccountsResponse());

  /// Makes a parked account the active one, without its password. The account
  /// that was active is parked. When the target account has two-factor
  /// authentication on and its session on this device has not passed the
  /// second factor in the last 12 hours, the answer is `mfa_required` until
  /// `totp_code` (or a recovery code) is given. The switch is written to the
  /// target account's security log (ACCOUNT_SWITCHED).
  /// Errors: ACCOUNT_NOT_ON_DEVICE (no such parked session: signed out,
  /// expired, revoked by a password change), ACCOUNT_ALREADY_ACTIVE,
  /// INVALID_TOTP, ACCOUNT_BANNED.
  $async.Future<AuthResponse> switchAccount(
          $pb.ClientContext? ctx, SwitchAccountRequest request) =>
      _client.invoke<AuthResponse>(
          ctx, 'AuthService', 'SwitchAccount', request, AuthResponse());

  /// Signs a parked account out of this device; the others stay.
  /// Errors: ACCOUNT_NOT_ON_DEVICE.
  $async.Future<RemoveDeviceAccountResponse> removeDeviceAccount(
          $pb.ClientContext? ctx, RemoveDeviceAccountRequest request) =>
      _client.invoke<RemoveDeviceAccountResponse>(ctx, 'AuthService',
          'RemoveDeviceAccount', request, RemoveDeviceAccountResponse());

  /// Opens the web signed in from an app: a single-use code (60 seconds) for
  /// the caller's session, which the app's web view loads as
  /// `<api path prefix>/auth/handoff?code=…`. That route (plain HTTP, not
  /// Connect) redeems it once, makes a web session of the same account linked
  /// to the app's session (ending the app's session ends it too; one per app
  /// session, a newer one replaces it), sets the refresh cookie and redirects
  /// to `path`. The session token never travels in a URL.
  ///
  /// The code is bound to the app (as PKCE binds an OAuth code): the app makes
  /// a random verifier, sends its SHA-256 here, and its web view sends the
  /// verifier itself on that first load, in the `x-tokuly-handoff-verifier`
  /// header, never in the URL. A load without it (a link someone was sent,
  /// the code leaked) signs nobody in, so nobody can be signed in as somebody
  /// else's account. Sessions only: not available to API tokens or OAuth apps,
  /// nor to a session that came from a hand-off itself.
  /// Errors: INVALID_VERIFIER, INVALID_PATH (not a path of the web app: a
  /// scheme, a host, `//`, a backslash, or an unknown route), NOT_AVAILABLE (a
  /// web session from a hand-off).
  $async.Future<CreateWebHandoffResponse> createWebHandoff(
          $pb.ClientContext? ctx, CreateWebHandoffRequest request) =>
      _client.invoke<CreateWebHandoffResponse>(ctx, 'AuthService',
          'CreateWebHandoff', request, CreateWebHandoffResponse());
}

/// Everything about the signed-in account itself.
class AccountServiceApi {
  final $pb.RpcClient _client;

  AccountServiceApi(this._client);

  /// The signed-in account in full.
  $async.Future<GetMeResponse> getMe(
          $pb.ClientContext? ctx, GetMeRequest request) =>
      _client.invoke<GetMeResponse>(
          ctx, 'AccountService', 'GetMe', request, GetMeResponse());

  /// Changes the profile fields present in the request. Asset IDs come from
  /// `tokuly.media.v1` uploads.
  /// Errors: HANDLE_INVALID, HANDLE_RESERVED, HANDLE_TAKEN,
  /// DISPLAY_NAME_INVALID, BIO_TOO_LONG, LOCALE_INVALID, TIME_ZONE_INVALID,
  /// SCHOOL_NAME_INVALID, the asset reasons of `tokuly.media.v1`
  /// (ASSET_NOT_FOUND, ASSET_NOT_READY, ASSET_NOT_IMAGE...) and ASSET_NOT_VIDEO
  /// (an avatar video that is not a video).
  $async.Future<UpdateProfileResponse> updateProfile(
          $pb.ClientContext? ctx, UpdateProfileRequest request) =>
      _client.invoke<UpdateProfileResponse>(ctx, 'AccountService',
          'UpdateProfile', request, UpdateProfileResponse());

  /// Sets or clears the status shown on the profile and the map pin.
  /// Errors: STATUS_INVALID.
  $async.Future<SetStatusResponse> setStatus(
          $pb.ClientContext? ctx, SetStatusRequest request) =>
      _client.invoke<SetStatusResponse>(
          ctx, 'AccountService', 'SetStatus', request, SetStatusResponse());
  $async.Future<GetSettingsResponse> getSettings(
          $pb.ClientContext? ctx, GetSettingsRequest request) =>
      _client.invoke<GetSettingsResponse>(
          ctx, 'AccountService', 'GetSettings', request, GetSettingsResponse());

  /// Replaces the setting groups present in the request.
  /// Errors: SETTING_RESTRICTED when an account under 18 widens a setting past
  /// what minors may choose (`PrivacySettings`), BIRTHDAY_YEAR_RESTRICTED.
  $async.Future<UpdateSettingsResponse> updateSettings(
          $pb.ClientContext? ctx, UpdateSettingsRequest request) =>
      _client.invoke<UpdateSettingsResponse>(ctx, 'AccountService',
          'UpdateSettings', request, UpdateSettingsResponse());

  /// Gives the birthdate of an account that has none (clients ask when
  /// `Me.birthdate` is empty). It cannot be changed afterwards. An account
  /// under 18 then gets the privacy defaults of minors, as at sign-up. Under
  /// the minimum age the account is too young (`Me.too_young`): the client
  /// refreshes its access token at once, and the new one reaches what a
  /// too-young account may.
  /// Errors: BIRTHDATE_INVALID, BIRTHDATE_ALREADY_SET.
  $async.Future<SetBirthdateResponse> setBirthdate(
          $pb.ClientContext? ctx, SetBirthdateRequest request) =>
      _client.invoke<SetBirthdateResponse>(ctx, 'AccountService',
          'SetBirthdate', request, SetBirthdateResponse());

  /// Sets a new password and signs the other sessions out.
  /// Errors: INVALID_CREDENTIALS (wrong `current_password`), PASSWORD_TOO_WEAK.
  $async.Future<ChangePasswordResponse> changePassword(
          $pb.ClientContext? ctx, ChangePasswordRequest request) =>
      _client.invoke<ChangePasswordResponse>(ctx, 'AccountService',
          'ChangePassword', request, ChangePasswordResponse());

  /// Mails a verification link to the new address; the change applies when the
  /// link is opened (`AuthService.VerifyEmail`). An address that belongs to
  /// another account is answered like any other (so the RPC does not reveal who
  /// is registered) but is sent no link.
  /// Errors: INVALID_CREDENTIALS, EMAIL_INVALID, EMAIL_UNCHANGED.
  $async.Future<ChangeEmailResponse> changeEmail(
          $pb.ClientContext? ctx, ChangeEmailRequest request) =>
      _client.invoke<ChangeEmailResponse>(
          ctx, 'AccountService', 'ChangeEmail', request, ChangeEmailResponse());

  /// The account's sessions, one per signed-in device.
  $async.Future<ListSessionsResponse> listSessions(
          $pb.ClientContext? ctx, ListSessionsRequest request) =>
      _client.invoke<ListSessionsResponse>(ctx, 'AccountService',
          'ListSessions', request, ListSessionsResponse());

  /// Signs one session out.
  /// Errors: SESSION_NOT_FOUND.
  $async.Future<RevokeSessionResponse> revokeSession(
          $pb.ClientContext? ctx, RevokeSessionRequest request) =>
      _client.invoke<RevokeSessionResponse>(ctx, 'AccountService',
          'RevokeSession', request, RevokeSessionResponse());
  $async.Future<ListPasskeysResponse> listPasskeys(
          $pb.ClientContext? ctx, ListPasskeysRequest request) =>
      _client.invoke<ListPasskeysResponse>(ctx, 'AccountService',
          'ListPasskeys', request, ListPasskeysResponse());

  /// Errors: PASSKEY_NOT_FOUND, LAST_CREDENTIAL (the account has no password
  /// and this is its only passkey).
  $async.Future<DeletePasskeyResponse> deletePasskey(
          $pb.ClientContext? ctx, DeletePasskeyRequest request) =>
      _client.invoke<DeletePasskeyResponse>(ctx, 'AccountService',
          'DeletePasskey', request, DeletePasskeyResponse());

  /// TOTP two-factor authentication. Every code is accepted once; wrong
  /// attempts are limited more tightly than other RPCs (RATE_LIMITED).
  /// Errors: TOTP_ALREADY_ENABLED.
  $async.Future<BeginTotpSetupResponse> beginTotpSetup(
          $pb.ClientContext? ctx, BeginTotpSetupRequest request) =>
      _client.invoke<BeginTotpSetupResponse>(ctx, 'AccountService',
          'BeginTotpSetup', request, BeginTotpSetupResponse());

  /// Turns two-factor on and returns the recovery codes.
  /// Errors: INVALID_CREDENTIALS (wrong `current_password`), INVALID_TOTP,
  /// TOTP_SETUP_EXPIRED.
  $async.Future<EnableTotpResponse> enableTotp(
          $pb.ClientContext? ctx, EnableTotpRequest request) =>
      _client.invoke<EnableTotpResponse>(
          ctx, 'AccountService', 'EnableTotp', request, EnableTotpResponse());

  /// Errors: INVALID_TOTP (wrong or already used code), TOTP_NOT_ENABLED.
  $async.Future<DisableTotpResponse> disableTotp(
          $pb.ClientContext? ctx, DisableTotpRequest request) =>
      _client.invoke<DisableTotpResponse>(
          ctx, 'AccountService', 'DisableTotp', request, DisableTotpResponse());

  /// Security log: sign-ins, password changes, new devices, etc.
  $async.Future<ListSecurityEventsResponse> listSecurityEvents(
          $pb.ClientContext? ctx, ListSecurityEventsRequest request) =>
      _client.invoke<ListSecurityEventsResponse>(ctx, 'AccountService',
          'ListSecurityEvents', request, ListSecurityEventsResponse());

  /// Account deletion has a grace period (30 days by default). The account
  /// keeps working meanwhile (`Me.deletion_scheduled_at` says when it ends) and
  /// CancelAccountDeletion calls it off; signing in does not. When the period
  /// ends the account is erased, its devices are signed out at once and its
  /// handle stays unclaimable for 30 days.
  /// Errors: INVALID_CREDENTIALS (wrong `current_password`).
  $async.Future<RequestAccountDeletionResponse> requestAccountDeletion(
          $pb.ClientContext? ctx, RequestAccountDeletionRequest request) =>
      _client.invoke<RequestAccountDeletionResponse>(ctx, 'AccountService',
          'RequestAccountDeletion', request, RequestAccountDeletionResponse());
  $async.Future<CancelAccountDeletionResponse> cancelAccountDeletion(
          $pb.ClientContext? ctx, CancelAccountDeletionRequest request) =>
      _client.invoke<CancelAccountDeletionResponse>(ctx, 'AccountService',
          'CancelAccountDeletion', request, CancelAccountDeletionResponse());

  /// Starts an asynchronous export of all personal data; the finished archive
  /// is delivered as a notification with a download link.
  $async.Future<RequestDataExportResponse> requestDataExport(
          $pb.ClientContext? ctx, RequestDataExportRequest request) =>
      _client.invoke<RequestDataExportResponse>(ctx, 'AccountService',
          'RequestDataExport', request, RequestDataExportResponse());

  /// Third-party connections (e.g. Spotify for "now playing"). All but
  /// ListConnections fail with PROVIDER_UNKNOWN for a provider that does not
  /// exist and PROVIDER_DISABLED for one this server is not configured for
  /// (`ListConnectionsResponse.available_providers`).
  $async.Future<ListConnectionsResponse> listConnections(
          $pb.ClientContext? ctx, ListConnectionsRequest request) =>
      _client.invoke<ListConnectionsResponse>(ctx, 'AccountService',
          'ListConnections', request, ListConnectionsResponse());

  /// Errors: REDIRECT_INVALID (`redirect_uri` is not of this server).
  $async.Future<BeginConnectionResponse> beginConnection(
          $pb.ClientContext? ctx, BeginConnectionRequest request) =>
      _client.invoke<BeginConnectionResponse>(ctx, 'AccountService',
          'BeginConnection', request, BeginConnectionResponse());

  /// Errors: CONNECTION_EXPIRED (no pending request for `state`),
  /// PROVIDER_UNAVAILABLE (the provider did not answer), FORBIDDEN (the request
  /// belongs to another account).
  $async.Future<FinishConnectionResponse> finishConnection(
          $pb.ClientContext? ctx, FinishConnectionRequest request) =>
      _client.invoke<FinishConnectionResponse>(ctx, 'AccountService',
          'FinishConnection', request, FinishConnectionResponse());
  $async.Future<DeleteConnectionResponse> deleteConnection(
          $pb.ClientContext? ctx, DeleteConnectionRequest request) =>
      _client.invoke<DeleteConnectionResponse>(ctx, 'AccountService',
          'DeleteConnection', request, DeleteConnectionResponse());

  /// Profile extras (プロフ帳): MBTI, blood type, zodiac, pronouns, 推し,
  /// favourite things, links, a longer bio, a theme and question cards, each
  /// with the audience that sees it. Groups present in the request replace
  /// what is stored; absent ones stay. Nothing here is needed at sign-up.
  /// MBTI_INVALID, BLOOD_TYPE_INVALID, PRONOUNS_INVALID, LONG_BIO_TOO_LONG,
  /// THEME_INVALID, VISIBILITY_INVALID, TOO_MANY_OSHI, OSHI_INVALID,
  /// TOO_MANY_TAGS, TAG_INVALID, TOO_MANY_LINKS, LINK_INVALID,
  /// TOO_MANY_CARDS, CARD_INVALID, PROMPT_NOT_FOUND, CARD_NOT_FOUND, the
  /// asset reasons of `tokuly.media.v1` for an oshi image.
  $async.Future<UpdateProfileExtrasResponse> updateProfileExtras(
          $pb.ClientContext? ctx, UpdateProfileExtrasRequest request) =>
      _client.invoke<UpdateProfileExtrasResponse>(ctx, 'AccountService',
          'UpdateProfileExtras', request, UpdateProfileExtrasResponse());

  /// Pins a song on the profile from the connected Spotify account: the track
  /// named, or what is playing now.
  /// Errors: SPOTIFY_NOT_CONNECTED, TRACK_INVALID, NOTHING_PLAYING,
  /// PROVIDER_UNAVAILABLE.
  $async.Future<PinSongResponse> pinSong(
          $pb.ClientContext? ctx, PinSongRequest request) =>
      _client.invoke<PinSongResponse>(
          ctx, 'AccountService', 'PinSong', request, PinSongResponse());

  /// Checks the profile links again for a link back (`rel="me"`) to this
  /// profile. The check runs in the background.
  $async.Future<RecheckProfileLinksResponse> recheckProfileLinks(
          $pb.ClientContext? ctx, RecheckProfileLinksRequest request) =>
      _client.invoke<RecheckProfileLinksResponse>(ctx, 'AccountService',
          'RecheckProfileLinks', request, RecheckProfileLinksResponse());
}

/// Public-facing profiles of any user.
class ProfileServiceApi {
  final $pb.RpcClient _client;

  ProfileServiceApi(this._client);

  /// Look up by ID or handle. Works anonymously for public data. A profile the
  /// caller may not see (a block between the two) is answered like a missing
  /// one.
  /// Errors: MISSING_TARGET, USER_NOT_FOUND.
  $async.Future<GetProfileResponse> getProfile(
          $pb.ClientContext? ctx, GetProfileRequest request) =>
      _client.invoke<GetProfileResponse>(
          ctx, 'ProfileService', 'GetProfile', request, GetProfileResponse());

  /// The summaries of the users with these IDs.
  $async.Future<BatchGetUsersResponse> batchGetUsers(
          $pb.ClientContext? ctx, BatchGetUsersRequest request) =>
      _client.invoke<BatchGetUsersResponse>(ctx, 'ProfileService',
          'BatchGetUsers', request, BatchGetUsersResponse());

  /// Finds users by handle or display name, within what each person's
  /// `PrivacySettings.discoverable_to` allows. Works anonymously.
  /// Errors: QUERY_TOO_LONG.
  $async.Future<SearchUsersResponse> searchUsers(
          $pb.ClientContext? ctx, SearchUsersRequest request) =>
      _client.invoke<SearchUsersResponse>(
          ctx, 'ProfileService', 'SearchUsers', request, SearchUsersResponse());

  /// Records that the caller viewed a profile (deduplicated per day). Does
  /// nothing for the caller's own profile or one they may not see, and answers
  /// the same then.
  $async.Future<RecordProfileViewResponse> recordProfileView(
          $pb.ClientContext? ctx, RecordProfileViewRequest request) =>
      _client.invoke<RecordProfileViewResponse>(ctx, 'ProfileService',
          'RecordProfileView', request, RecordProfileViewResponse());

  /// Who viewed my profile: cumulative count plus recent viewers who share views.
  $async.Future<GetProfileViewsResponse> getProfileViews(
          $pb.ClientContext? ctx, GetProfileViewsRequest request) =>
      _client.invoke<GetProfileViewsResponse>(ctx, 'ProfileService',
          'GetProfileViews', request, GetProfileViewsResponse());

  /// The curated questions of the プロフ帳. Works anonymously.
  $async.Future<ListProfilePromptsResponse> listProfilePrompts(
          $pb.ClientContext? ctx, ListProfilePromptsRequest request) =>
      _client.invoke<ListProfilePromptsResponse>(ctx, 'ProfileService',
          'ListProfilePrompts', request, ListProfilePromptsResponse());

  /// Favourite things other people show publicly, most used first, for the
  /// tag picker. A tag is suggested once enough people show it (one person's
  /// tag would point at them); locked accounts and bots do not count. Works
  /// anonymously.
  /// Errors: QUERY_TOO_LONG, TAG_INVALID (no category).
  $async.Future<SuggestProfileTagsResponse> suggestProfileTags(
          $pb.ClientContext? ctx, SuggestProfileTagsRequest request) =>
      _client.invoke<SuggestProfileTagsResponse>(ctx, 'ProfileService',
          'SuggestProfileTags', request, SuggestProfileTagsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
