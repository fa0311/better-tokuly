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

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $0;

import '../../common/v1/common.pb.dart' as $1;
import 'federation.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'federation.pbenum.dart';

class FederationSettings extends $pb.GeneratedMessage {
  factory FederationSettings({
    $core.bool? enabled,
    FederationUnavailableReason? unavailableReason,
    $core.String? address,
    $core.String? actorUrl,
    $0.Timestamp? keyCreatedAt,
    $core.int? remoteFollowerCount,
    $core.int? remoteFollowingCount,
  }) {
    final result = FederationSettings._();
    if (enabled != null) result.enabled = enabled;
    if (unavailableReason != null) result.unavailableReason = unavailableReason;
    if (address != null) result.address = address;
    if (actorUrl != null) result.actorUrl = actorUrl;
    if (keyCreatedAt != null) result.keyCreatedAt = keyCreatedAt;
    if (remoteFollowerCount != null)
      result.remoteFollowerCount = remoteFollowerCount;
    if (remoteFollowingCount != null)
      result.remoteFollowingCount = remoteFollowingCount;
    return result;
  }

  FederationSettings._();

  factory FederationSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FederationSettings()..mergeFromBuffer(data, registry);
  factory FederationSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FederationSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FederationSettings',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: FederationSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..aE<FederationUnavailableReason>(
        2, _omitFieldNames ? '' : 'unavailableReason',
        enumValues: FederationUnavailableReason.values)
    ..aOS(3, _omitFieldNames ? '' : 'address')
    ..aOS(4, _omitFieldNames ? '' : 'actorUrl')
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'keyCreatedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'remoteFollowerCount')
    ..aI(7, _omitFieldNames ? '' : 'remoteFollowingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FederationSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FederationSettings copyWith(void Function(FederationSettings) updates) =>
      super.copyWith((message) => updates(message as FederationSettings))
          as FederationSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FederationSettings() / FederationSettings.new instead')
  static FederationSettings create() => FederationSettings._();
  static $pb.GeneratedMessage $_createMessage() => FederationSettings._();
  @$core.override
  FederationSettings createEmptyInstance() => FederationSettings._();
  @$core.pragma('dart2js:noInline')
  static FederationSettings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FederationSettings>(
          FederationSettings.$_createMessage);
  static FederationSettings? _defaultInstance;

  /// Whether the caller federates now.
  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);

  /// Set when the caller cannot turn it on (`enabled` is then false).
  @$pb.TagNumber(2)
  FederationUnavailableReason get unavailableReason => $_getN(1);
  @$pb.TagNumber(2)
  set unavailableReason(FederationUnavailableReason value) =>
      $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUnavailableReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnavailableReason() => $_clearField(2);

  /// The account's address on other servers, e.g. `@yui@tokuly.example`.
  @$pb.TagNumber(3)
  $core.String get address => $_getSZ(2);
  @$pb.TagNumber(3)
  set address($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAddress() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddress() => $_clearField(3);

  /// The account's ActivityPub actor; empty while it does not federate.
  @$pb.TagNumber(4)
  $core.String get actorUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set actorUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasActorUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearActorUrl() => $_clearField(4);

  /// When the current key was made; unset while it does not federate.
  @$pb.TagNumber(5)
  $0.Timestamp get keyCreatedAt => $_getN(4);
  @$pb.TagNumber(5)
  set keyCreatedAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKeyCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearKeyCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureKeyCreatedAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.int get remoteFollowerCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set remoteFollowerCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRemoteFollowerCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearRemoteFollowerCount() => $_clearField(6);

  /// Accounts on other servers the caller follows (accepted or pending).
  @$pb.TagNumber(7)
  $core.int get remoteFollowingCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set remoteFollowingCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRemoteFollowingCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearRemoteFollowingCount() => $_clearField(7);
}

class GetFederationSettingsRequest extends $pb.GeneratedMessage {
  factory GetFederationSettingsRequest() => GetFederationSettingsRequest._();

  GetFederationSettingsRequest._();

  factory GetFederationSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFederationSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetFederationSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFederationSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFederationSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: GetFederationSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFederationSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFederationSettingsRequest copyWith(
          void Function(GetFederationSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetFederationSettingsRequest))
          as GetFederationSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFederationSettingsRequest() / GetFederationSettingsRequest.new instead')
  static GetFederationSettingsRequest create() =>
      GetFederationSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFederationSettingsRequest._();
  @$core.override
  GetFederationSettingsRequest createEmptyInstance() =>
      GetFederationSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFederationSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFederationSettingsRequest>(
          GetFederationSettingsRequest.$_createMessage);
  static GetFederationSettingsRequest? _defaultInstance;
}

class GetFederationSettingsResponse extends $pb.GeneratedMessage {
  factory GetFederationSettingsResponse({
    FederationSettings? settings,
  }) {
    final result = GetFederationSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetFederationSettingsResponse._();

  factory GetFederationSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFederationSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetFederationSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFederationSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFederationSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: GetFederationSettingsResponse.$_createMessage)
    ..aOM<FederationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FederationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFederationSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFederationSettingsResponse copyWith(
          void Function(GetFederationSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetFederationSettingsResponse))
          as GetFederationSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFederationSettingsResponse() / GetFederationSettingsResponse.new instead')
  static GetFederationSettingsResponse create() =>
      GetFederationSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFederationSettingsResponse._();
  @$core.override
  GetFederationSettingsResponse createEmptyInstance() =>
      GetFederationSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFederationSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFederationSettingsResponse>(
          GetFederationSettingsResponse.$_createMessage);
  static GetFederationSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FederationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FederationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FederationSettings ensureSettings() => $_ensure(0);
}

class UpdateFederationSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateFederationSettingsRequest({
    $core.bool? enabled,
  }) {
    final result = UpdateFederationSettingsRequest._();
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  UpdateFederationSettingsRequest._();

  factory UpdateFederationSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFederationSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateFederationSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFederationSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFederationSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UpdateFederationSettingsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFederationSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFederationSettingsRequest copyWith(
          void Function(UpdateFederationSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateFederationSettingsRequest))
          as UpdateFederationSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFederationSettingsRequest() / UpdateFederationSettingsRequest.new instead')
  static UpdateFederationSettingsRequest create() =>
      UpdateFederationSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFederationSettingsRequest._();
  @$core.override
  UpdateFederationSettingsRequest createEmptyInstance() =>
      UpdateFederationSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateFederationSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFederationSettingsRequest>(
          UpdateFederationSettingsRequest.$_createMessage);
  static UpdateFederationSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);
}

class UpdateFederationSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateFederationSettingsResponse({
    FederationSettings? settings,
  }) {
    final result = UpdateFederationSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateFederationSettingsResponse._();

  factory UpdateFederationSettingsResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFederationSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateFederationSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFederationSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFederationSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UpdateFederationSettingsResponse.$_createMessage)
    ..aOM<FederationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FederationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFederationSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFederationSettingsResponse copyWith(
          void Function(UpdateFederationSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateFederationSettingsResponse))
          as UpdateFederationSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFederationSettingsResponse() / UpdateFederationSettingsResponse.new instead')
  static UpdateFederationSettingsResponse create() =>
      UpdateFederationSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFederationSettingsResponse._();
  @$core.override
  UpdateFederationSettingsResponse createEmptyInstance() =>
      UpdateFederationSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateFederationSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFederationSettingsResponse>(
          UpdateFederationSettingsResponse.$_createMessage);
  static UpdateFederationSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FederationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FederationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FederationSettings ensureSettings() => $_ensure(0);
}

class RotateFederationKeyRequest extends $pb.GeneratedMessage {
  factory RotateFederationKeyRequest() => RotateFederationKeyRequest._();

  RotateFederationKeyRequest._();

  factory RotateFederationKeyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateFederationKeyRequest()..mergeFromBuffer(data, registry);
  factory RotateFederationKeyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateFederationKeyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateFederationKeyRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RotateFederationKeyRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateFederationKeyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateFederationKeyRequest copyWith(
          void Function(RotateFederationKeyRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RotateFederationKeyRequest))
          as RotateFederationKeyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateFederationKeyRequest() / RotateFederationKeyRequest.new instead')
  static RotateFederationKeyRequest create() => RotateFederationKeyRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateFederationKeyRequest._();
  @$core.override
  RotateFederationKeyRequest createEmptyInstance() =>
      RotateFederationKeyRequest._();
  @$core.pragma('dart2js:noInline')
  static RotateFederationKeyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateFederationKeyRequest>(
          RotateFederationKeyRequest.$_createMessage);
  static RotateFederationKeyRequest? _defaultInstance;
}

class RotateFederationKeyResponse extends $pb.GeneratedMessage {
  factory RotateFederationKeyResponse({
    FederationSettings? settings,
  }) {
    final result = RotateFederationKeyResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  RotateFederationKeyResponse._();

  factory RotateFederationKeyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateFederationKeyResponse()..mergeFromBuffer(data, registry);
  factory RotateFederationKeyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateFederationKeyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateFederationKeyResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RotateFederationKeyResponse.$_createMessage)
    ..aOM<FederationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FederationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateFederationKeyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateFederationKeyResponse copyWith(
          void Function(RotateFederationKeyResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RotateFederationKeyResponse))
          as RotateFederationKeyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateFederationKeyResponse() / RotateFederationKeyResponse.new instead')
  static RotateFederationKeyResponse create() =>
      RotateFederationKeyResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateFederationKeyResponse._();
  @$core.override
  RotateFederationKeyResponse createEmptyInstance() =>
      RotateFederationKeyResponse._();
  @$core.pragma('dart2js:noInline')
  static RotateFederationKeyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateFederationKeyResponse>(
          RotateFederationKeyResponse.$_createMessage);
  static RotateFederationKeyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FederationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FederationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FederationSettings ensureSettings() => $_ensure(0);
}

/// An account on another server that follows the caller. Names come from
/// that server and are shown as plain text.
class RemoteFollower extends $pb.GeneratedMessage {
  factory RemoteFollower({
    $core.String? id,
    $core.String? actorUrl,
    $core.String? address,
    $core.String? displayName,
    $core.String? profileUrl,
    $0.Timestamp? followedAt,
  }) {
    final result = RemoteFollower._();
    if (id != null) result.id = id;
    if (actorUrl != null) result.actorUrl = actorUrl;
    if (address != null) result.address = address;
    if (displayName != null) result.displayName = displayName;
    if (profileUrl != null) result.profileUrl = profileUrl;
    if (followedAt != null) result.followedAt = followedAt;
    return result;
  }

  RemoteFollower._();

  factory RemoteFollower.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteFollower()..mergeFromBuffer(data, registry);
  factory RemoteFollower.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteFollower()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteFollower',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoteFollower.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'actorUrl')
    ..aOS(3, _omitFieldNames ? '' : 'address')
    ..aOS(4, _omitFieldNames ? '' : 'displayName')
    ..aOS(5, _omitFieldNames ? '' : 'profileUrl')
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'followedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteFollower clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteFollower copyWith(void Function(RemoteFollower) updates) =>
      super.copyWith((message) => updates(message as RemoteFollower))
          as RemoteFollower;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteFollower() / RemoteFollower.new instead')
  static RemoteFollower create() => RemoteFollower._();
  static $pb.GeneratedMessage $_createMessage() => RemoteFollower._();
  @$core.override
  RemoteFollower createEmptyInstance() => RemoteFollower._();
  @$core.pragma('dart2js:noInline')
  static RemoteFollower getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteFollower>(
          RemoteFollower.$_createMessage);
  static RemoteFollower? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Its ActivityPub actor.
  @$pb.TagNumber(2)
  $core.String get actorUrl => $_getSZ(1);
  @$pb.TagNumber(2)
  set actorUrl($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasActorUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearActorUrl() => $_clearField(2);

  /// `@name@host`.
  @$pb.TagNumber(3)
  $core.String get address => $_getSZ(2);
  @$pb.TagNumber(3)
  set address($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAddress() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddress() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get displayName => $_getSZ(3);
  @$pb.TagNumber(4)
  set displayName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDisplayName() => $_has(3);
  @$pb.TagNumber(4)
  void clearDisplayName() => $_clearField(4);

  /// Its profile page on its own server, when it gave one.
  @$pb.TagNumber(5)
  $core.String get profileUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set profileUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasProfileUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearProfileUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.Timestamp get followedAt => $_getN(5);
  @$pb.TagNumber(6)
  set followedAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasFollowedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearFollowedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureFollowedAt() => $_ensure(5);
}

class ListRemoteFollowersRequest extends $pb.GeneratedMessage {
  factory ListRemoteFollowersRequest({
    $1.PageRequest? page,
  }) {
    final result = ListRemoteFollowersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListRemoteFollowersRequest._();

  factory ListRemoteFollowersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowersRequest()..mergeFromBuffer(data, registry);
  factory ListRemoteFollowersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemoteFollowersRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListRemoteFollowersRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowersRequest copyWith(
          void Function(ListRemoteFollowersRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListRemoteFollowersRequest))
          as ListRemoteFollowersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRemoteFollowersRequest() / ListRemoteFollowersRequest.new instead')
  static ListRemoteFollowersRequest create() => ListRemoteFollowersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRemoteFollowersRequest._();
  @$core.override
  ListRemoteFollowersRequest createEmptyInstance() =>
      ListRemoteFollowersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRemoteFollowersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemoteFollowersRequest>(
          ListRemoteFollowersRequest.$_createMessage);
  static ListRemoteFollowersRequest? _defaultInstance;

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

class ListRemoteFollowersResponse extends $pb.GeneratedMessage {
  factory ListRemoteFollowersResponse({
    $core.Iterable<RemoteFollower>? followers,
    $1.PageInfo? page,
  }) {
    final result = ListRemoteFollowersResponse._();
    if (followers != null) result.followers.addAll(followers);
    if (page != null) result.page = page;
    return result;
  }

  ListRemoteFollowersResponse._();

  factory ListRemoteFollowersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowersResponse()..mergeFromBuffer(data, registry);
  factory ListRemoteFollowersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemoteFollowersResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListRemoteFollowersResponse.$_createMessage)
    ..pPM<RemoteFollower>(1, _omitFieldNames ? '' : 'followers',
        subBuilder: RemoteFollower.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowersResponse copyWith(
          void Function(ListRemoteFollowersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListRemoteFollowersResponse))
          as ListRemoteFollowersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRemoteFollowersResponse() / ListRemoteFollowersResponse.new instead')
  static ListRemoteFollowersResponse create() =>
      ListRemoteFollowersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRemoteFollowersResponse._();
  @$core.override
  ListRemoteFollowersResponse createEmptyInstance() =>
      ListRemoteFollowersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRemoteFollowersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemoteFollowersResponse>(
          ListRemoteFollowersResponse.$_createMessage);
  static ListRemoteFollowersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<RemoteFollower> get followers => $_getList(0);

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

class RemoveRemoteFollowerRequest extends $pb.GeneratedMessage {
  factory RemoveRemoteFollowerRequest({
    $core.String? followerId,
    $core.bool? block,
  }) {
    final result = RemoveRemoteFollowerRequest._();
    if (followerId != null) result.followerId = followerId;
    if (block != null) result.block = block;
    return result;
  }

  RemoveRemoteFollowerRequest._();

  factory RemoveRemoteFollowerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveRemoteFollowerRequest()..mergeFromBuffer(data, registry);
  factory RemoveRemoteFollowerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveRemoteFollowerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveRemoteFollowerRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoveRemoteFollowerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'followerId')
    ..aOB(2, _omitFieldNames ? '' : 'block')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveRemoteFollowerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveRemoteFollowerRequest copyWith(
          void Function(RemoveRemoteFollowerRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveRemoteFollowerRequest))
          as RemoveRemoteFollowerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveRemoteFollowerRequest() / RemoveRemoteFollowerRequest.new instead')
  static RemoveRemoteFollowerRequest create() =>
      RemoveRemoteFollowerRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveRemoteFollowerRequest._();
  @$core.override
  RemoveRemoteFollowerRequest createEmptyInstance() =>
      RemoveRemoteFollowerRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveRemoteFollowerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveRemoteFollowerRequest>(
          RemoveRemoteFollowerRequest.$_createMessage);
  static RemoveRemoteFollowerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get followerId => $_getSZ(0);
  @$pb.TagNumber(1)
  set followerId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFollowerId() => $_has(0);
  @$pb.TagNumber(1)
  void clearFollowerId() => $_clearField(1);

  /// Also refuse that account's follows from now on.
  @$pb.TagNumber(2)
  $core.bool get block => $_getBF(1);
  @$pb.TagNumber(2)
  set block($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBlock() => $_has(1);
  @$pb.TagNumber(2)
  void clearBlock() => $_clearField(2);
}

class RemoveRemoteFollowerResponse extends $pb.GeneratedMessage {
  factory RemoveRemoteFollowerResponse() => RemoveRemoteFollowerResponse._();

  RemoveRemoteFollowerResponse._();

  factory RemoveRemoteFollowerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveRemoteFollowerResponse()..mergeFromBuffer(data, registry);
  factory RemoveRemoteFollowerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveRemoteFollowerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveRemoteFollowerResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoveRemoteFollowerResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveRemoteFollowerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveRemoteFollowerResponse copyWith(
          void Function(RemoveRemoteFollowerResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveRemoteFollowerResponse))
          as RemoveRemoteFollowerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveRemoteFollowerResponse() / RemoveRemoteFollowerResponse.new instead')
  static RemoveRemoteFollowerResponse create() =>
      RemoveRemoteFollowerResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveRemoteFollowerResponse._();
  @$core.override
  RemoveRemoteFollowerResponse createEmptyInstance() =>
      RemoveRemoteFollowerResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveRemoteFollowerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveRemoteFollowerResponse>(
          RemoveRemoteFollowerResponse.$_createMessage);
  static RemoveRemoteFollowerResponse? _defaultInstance;
}

/// An account on another server, as its server describes it. Every text
/// comes from that server and is shown as plain text; its avatar is served
/// by this server, never loaded from there.
class RemoteAccount extends $pb.GeneratedMessage {
  factory RemoteAccount({
    $core.String? actorUrl,
    $core.String? address,
    $core.String? displayName,
    $core.String? summary,
    $core.String? profileUrl,
    $core.bool? bot,
    RemoteFollowState? followState,
    $core.bool? blocked,
    $core.bool? serverHidden,
    $core.String? id,
    $1.Image? avatar,
    $1.Image? header,
    $core.Iterable<RemoteProfileField>? fields,
    $core.Iterable<RemoteEmoji>? emojis,
  }) {
    final result = RemoteAccount._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    if (address != null) result.address = address;
    if (displayName != null) result.displayName = displayName;
    if (summary != null) result.summary = summary;
    if (profileUrl != null) result.profileUrl = profileUrl;
    if (bot != null) result.bot = bot;
    if (followState != null) result.followState = followState;
    if (blocked != null) result.blocked = blocked;
    if (serverHidden != null) result.serverHidden = serverHidden;
    if (id != null) result.id = id;
    if (avatar != null) result.avatar = avatar;
    if (header != null) result.header = header;
    if (fields != null) result.fields.addAll(fields);
    if (emojis != null) result.emojis.addAll(emojis);
    return result;
  }

  RemoteAccount._();

  factory RemoteAccount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteAccount()..mergeFromBuffer(data, registry);
  factory RemoteAccount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteAccount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteAccount',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoteAccount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..aOS(2, _omitFieldNames ? '' : 'address')
    ..aOS(3, _omitFieldNames ? '' : 'displayName')
    ..aOS(4, _omitFieldNames ? '' : 'summary')
    ..aOS(5, _omitFieldNames ? '' : 'profileUrl')
    ..aOB(6, _omitFieldNames ? '' : 'bot')
    ..aE<RemoteFollowState>(7, _omitFieldNames ? '' : 'followState',
        enumValues: RemoteFollowState.values)
    ..aOB(8, _omitFieldNames ? '' : 'blocked')
    ..aOB(9, _omitFieldNames ? '' : 'serverHidden')
    ..aOS(10, _omitFieldNames ? '' : 'id')
    ..aOM<$1.Image>(11, _omitFieldNames ? '' : 'avatar',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<$1.Image>(12, _omitFieldNames ? '' : 'header',
        subBuilder: $1.Image.$_createMessage)
    ..pPM<RemoteProfileField>(13, _omitFieldNames ? '' : 'fields',
        subBuilder: RemoteProfileField.$_createMessage)
    ..pPM<RemoteEmoji>(14, _omitFieldNames ? '' : 'emojis',
        subBuilder: RemoteEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteAccount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteAccount copyWith(void Function(RemoteAccount) updates) =>
      super.copyWith((message) => updates(message as RemoteAccount))
          as RemoteAccount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteAccount() / RemoteAccount.new instead')
  static RemoteAccount create() => RemoteAccount._();
  static $pb.GeneratedMessage $_createMessage() => RemoteAccount._();
  @$core.override
  RemoteAccount createEmptyInstance() => RemoteAccount._();
  @$core.pragma('dart2js:noInline')
  static RemoteAccount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteAccount>(
          RemoteAccount.$_createMessage);
  static RemoteAccount? _defaultInstance;

  /// Its ActivityPub actor: what the other RPCs take.
  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);

  /// `@name@host`.
  @$pb.TagNumber(2)
  $core.String get address => $_getSZ(1);
  @$pb.TagNumber(2)
  set address($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAddress() => $_has(1);
  @$pb.TagNumber(2)
  void clearAddress() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get displayName => $_getSZ(2);
  @$pb.TagNumber(3)
  set displayName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDisplayName() => $_has(2);
  @$pb.TagNumber(3)
  void clearDisplayName() => $_clearField(3);

  /// Its profile text, as plain text (markup removed), at most 500 characters.
  @$pb.TagNumber(4)
  $core.String get summary => $_getSZ(3);
  @$pb.TagNumber(4)
  set summary($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSummary() => $_has(3);
  @$pb.TagNumber(4)
  void clearSummary() => $_clearField(4);

  /// Its profile page on its own server, when it gave one.
  @$pb.TagNumber(5)
  $core.String get profileUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set profileUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasProfileUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearProfileUrl() => $_clearField(5);

  /// An automated account (`Service` or `Application`).
  @$pb.TagNumber(6)
  $core.bool get bot => $_getBF(5);
  @$pb.TagNumber(6)
  set bot($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBot() => $_has(5);
  @$pb.TagNumber(6)
  void clearBot() => $_clearField(6);

  @$pb.TagNumber(7)
  RemoteFollowState get followState => $_getN(6);
  @$pb.TagNumber(7)
  set followState(RemoteFollowState value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasFollowState() => $_has(6);
  @$pb.TagNumber(7)
  void clearFollowState() => $_clearField(7);

  /// The caller blocked it.
  @$pb.TagNumber(8)
  $core.bool get blocked => $_getBF(7);
  @$pb.TagNumber(8)
  set blocked($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBlocked() => $_has(7);
  @$pb.TagNumber(8)
  void clearBlocked() => $_clearField(8);

  /// The caller hides its server (HideRemoteServer).
  @$pb.TagNumber(9)
  $core.bool get serverHidden => $_getBF(8);
  @$pb.TagNumber(9)
  set serverHidden($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasServerHidden() => $_has(8);
  @$pb.TagNumber(9)
  void clearServerHidden() => $_clearField(9);

  /// What reports name it by (SUBJECT_TYPE_REMOTE_ACCOUNT).
  @$pb.TagNumber(10)
  $core.String get id => $_getSZ(9);
  @$pb.TagNumber(10)
  set id($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasId() => $_has(9);
  @$pb.TagNumber(10)
  void clearId() => $_clearField(10);

  /// Its avatar, served by this server (fetched from its server, re-encoded,
  /// cached); unset when it has none.
  @$pb.TagNumber(11)
  $1.Image get avatar => $_getN(10);
  @$pb.TagNumber(11)
  set avatar($1.Image value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasAvatar() => $_has(10);
  @$pb.TagNumber(11)
  void clearAvatar() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Image ensureAvatar() => $_ensure(10);

  /// Its header image, served by this server like the avatar; unset when it
  /// has none.
  @$pb.TagNumber(12)
  $1.Image get header => $_getN(11);
  @$pb.TagNumber(12)
  set header($1.Image value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasHeader() => $_has(11);
  @$pb.TagNumber(12)
  void clearHeader() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Image ensureHeader() => $_ensure(11);

  /// Its profile fields (at most 16), plain text.
  @$pb.TagNumber(13)
  $pb.PbList<RemoteProfileField> get fields => $_getList(12);

  /// The custom emoji its server gives for `:name:`s in its display name,
  /// profile text and fields (their pictures served by this server).
  @$pb.TagNumber(14)
  $pb.PbList<RemoteEmoji> get emojis => $_getList(13);
}

/// One profile field of an account elsewhere (a name and its value).
class RemoteProfileField extends $pb.GeneratedMessage {
  factory RemoteProfileField({
    $core.String? name,
    $core.String? value,
  }) {
    final result = RemoteProfileField._();
    if (name != null) result.name = name;
    if (value != null) result.value = value;
    return result;
  }

  RemoteProfileField._();

  factory RemoteProfileField.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteProfileField()..mergeFromBuffer(data, registry);
  factory RemoteProfileField.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteProfileField()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteProfileField',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoteProfileField.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'value')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteProfileField clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteProfileField copyWith(void Function(RemoteProfileField) updates) =>
      super.copyWith((message) => updates(message as RemoteProfileField))
          as RemoteProfileField;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteProfileField() / RemoteProfileField.new instead')
  static RemoteProfileField create() => RemoteProfileField._();
  static $pb.GeneratedMessage $_createMessage() => RemoteProfileField._();
  @$core.override
  RemoteProfileField createEmptyInstance() => RemoteProfileField._();
  @$core.pragma('dart2js:noInline')
  static RemoteProfileField getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoteProfileField>(
          RemoteProfileField.$_createMessage);
  static RemoteProfileField? _defaultInstance;

  /// At most 100 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// At most 500 characters; links in it are plain text.
  @$pb.TagNumber(2)
  $core.String get value => $_getSZ(1);
  @$pb.TagNumber(2)
  set value($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasValue() => $_has(1);
  @$pb.TagNumber(2)
  void clearValue() => $_clearField(2);
}

/// A custom emoji of another server: drawn where `:name:` appears.
class RemoteEmoji extends $pb.GeneratedMessage {
  factory RemoteEmoji({
    $core.String? name,
    $1.Image? image,
  }) {
    final result = RemoteEmoji._();
    if (name != null) result.name = name;
    if (image != null) result.image = image;
    return result;
  }

  RemoteEmoji._();

  factory RemoteEmoji.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteEmoji()..mergeFromBuffer(data, registry);
  factory RemoteEmoji.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteEmoji()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteEmoji',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: RemoteEmoji.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$1.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteEmoji clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteEmoji copyWith(void Function(RemoteEmoji) updates) =>
      super.copyWith((message) => updates(message as RemoteEmoji))
          as RemoteEmoji;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteEmoji() / RemoteEmoji.new instead')
  static RemoteEmoji create() => RemoteEmoji._();
  static $pb.GeneratedMessage $_createMessage() => RemoteEmoji._();
  @$core.override
  RemoteEmoji createEmptyInstance() => RemoteEmoji._();
  @$core.pragma('dart2js:noInline')
  static RemoteEmoji getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteEmoji>(
          RemoteEmoji.$_createMessage);
  static RemoteEmoji? _defaultInstance;

  /// The shortcode, without colons.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Image get image => $_getN(1);
  @$pb.TagNumber(2)
  set image($1.Image value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasImage() => $_has(1);
  @$pb.TagNumber(2)
  void clearImage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Image ensureImage() => $_ensure(1);
}

class LookUpRemoteAccountRequest extends $pb.GeneratedMessage {
  factory LookUpRemoteAccountRequest({
    $core.String? address,
  }) {
    final result = LookUpRemoteAccountRequest._();
    if (address != null) result.address = address;
    return result;
  }

  LookUpRemoteAccountRequest._();

  factory LookUpRemoteAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LookUpRemoteAccountRequest()..mergeFromBuffer(data, registry);
  factory LookUpRemoteAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LookUpRemoteAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LookUpRemoteAccountRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: LookUpRemoteAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'address')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LookUpRemoteAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LookUpRemoteAccountRequest copyWith(
          void Function(LookUpRemoteAccountRequest) updates) =>
      super.copyWith(
              (message) => updates(message as LookUpRemoteAccountRequest))
          as LookUpRemoteAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LookUpRemoteAccountRequest() / LookUpRemoteAccountRequest.new instead')
  static LookUpRemoteAccountRequest create() => LookUpRemoteAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      LookUpRemoteAccountRequest._();
  @$core.override
  LookUpRemoteAccountRequest createEmptyInstance() =>
      LookUpRemoteAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static LookUpRemoteAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LookUpRemoteAccountRequest>(
          LookUpRemoteAccountRequest.$_createMessage);
  static LookUpRemoteAccountRequest? _defaultInstance;

  /// `@name@host`, or an actor URL.
  @$pb.TagNumber(1)
  $core.String get address => $_getSZ(0);
  @$pb.TagNumber(1)
  set address($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAddress() => $_has(0);
  @$pb.TagNumber(1)
  void clearAddress() => $_clearField(1);
}

class LookUpRemoteAccountResponse extends $pb.GeneratedMessage {
  factory LookUpRemoteAccountResponse({
    RemoteAccount? account,
  }) {
    final result = LookUpRemoteAccountResponse._();
    if (account != null) result.account = account;
    return result;
  }

  LookUpRemoteAccountResponse._();

  factory LookUpRemoteAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LookUpRemoteAccountResponse()..mergeFromBuffer(data, registry);
  factory LookUpRemoteAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LookUpRemoteAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LookUpRemoteAccountResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: LookUpRemoteAccountResponse.$_createMessage)
    ..aOM<RemoteAccount>(1, _omitFieldNames ? '' : 'account',
        subBuilder: RemoteAccount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LookUpRemoteAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LookUpRemoteAccountResponse copyWith(
          void Function(LookUpRemoteAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as LookUpRemoteAccountResponse))
          as LookUpRemoteAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LookUpRemoteAccountResponse() / LookUpRemoteAccountResponse.new instead')
  static LookUpRemoteAccountResponse create() =>
      LookUpRemoteAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      LookUpRemoteAccountResponse._();
  @$core.override
  LookUpRemoteAccountResponse createEmptyInstance() =>
      LookUpRemoteAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static LookUpRemoteAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LookUpRemoteAccountResponse>(
          LookUpRemoteAccountResponse.$_createMessage);
  static LookUpRemoteAccountResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RemoteAccount get account => $_getN(0);
  @$pb.TagNumber(1)
  set account(RemoteAccount value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAccount() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccount() => $_clearField(1);
  @$pb.TagNumber(1)
  RemoteAccount ensureAccount() => $_ensure(0);
}

class FollowRemoteAccountRequest extends $pb.GeneratedMessage {
  factory FollowRemoteAccountRequest({
    $core.String? actorUrl,
  }) {
    final result = FollowRemoteAccountRequest._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    return result;
  }

  FollowRemoteAccountRequest._();

  factory FollowRemoteAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRemoteAccountRequest()..mergeFromBuffer(data, registry);
  factory FollowRemoteAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRemoteAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowRemoteAccountRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: FollowRemoteAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRemoteAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRemoteAccountRequest copyWith(
          void Function(FollowRemoteAccountRequest) updates) =>
      super.copyWith(
              (message) => updates(message as FollowRemoteAccountRequest))
          as FollowRemoteAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FollowRemoteAccountRequest() / FollowRemoteAccountRequest.new instead')
  static FollowRemoteAccountRequest create() => FollowRemoteAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      FollowRemoteAccountRequest._();
  @$core.override
  FollowRemoteAccountRequest createEmptyInstance() =>
      FollowRemoteAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static FollowRemoteAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowRemoteAccountRequest>(
          FollowRemoteAccountRequest.$_createMessage);
  static FollowRemoteAccountRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);
}

class FollowRemoteAccountResponse extends $pb.GeneratedMessage {
  factory FollowRemoteAccountResponse({
    RemoteAccount? account,
  }) {
    final result = FollowRemoteAccountResponse._();
    if (account != null) result.account = account;
    return result;
  }

  FollowRemoteAccountResponse._();

  factory FollowRemoteAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRemoteAccountResponse()..mergeFromBuffer(data, registry);
  factory FollowRemoteAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRemoteAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowRemoteAccountResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: FollowRemoteAccountResponse.$_createMessage)
    ..aOM<RemoteAccount>(1, _omitFieldNames ? '' : 'account',
        subBuilder: RemoteAccount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRemoteAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRemoteAccountResponse copyWith(
          void Function(FollowRemoteAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as FollowRemoteAccountResponse))
          as FollowRemoteAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FollowRemoteAccountResponse() / FollowRemoteAccountResponse.new instead')
  static FollowRemoteAccountResponse create() =>
      FollowRemoteAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      FollowRemoteAccountResponse._();
  @$core.override
  FollowRemoteAccountResponse createEmptyInstance() =>
      FollowRemoteAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static FollowRemoteAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowRemoteAccountResponse>(
          FollowRemoteAccountResponse.$_createMessage);
  static FollowRemoteAccountResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RemoteAccount get account => $_getN(0);
  @$pb.TagNumber(1)
  set account(RemoteAccount value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAccount() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccount() => $_clearField(1);
  @$pb.TagNumber(1)
  RemoteAccount ensureAccount() => $_ensure(0);
}

class UnfollowRemoteAccountRequest extends $pb.GeneratedMessage {
  factory UnfollowRemoteAccountRequest({
    $core.String? actorUrl,
  }) {
    final result = UnfollowRemoteAccountRequest._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    return result;
  }

  UnfollowRemoteAccountRequest._();

  factory UnfollowRemoteAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRemoteAccountRequest()..mergeFromBuffer(data, registry);
  factory UnfollowRemoteAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRemoteAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowRemoteAccountRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnfollowRemoteAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRemoteAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRemoteAccountRequest copyWith(
          void Function(UnfollowRemoteAccountRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UnfollowRemoteAccountRequest))
          as UnfollowRemoteAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfollowRemoteAccountRequest() / UnfollowRemoteAccountRequest.new instead')
  static UnfollowRemoteAccountRequest create() =>
      UnfollowRemoteAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnfollowRemoteAccountRequest._();
  @$core.override
  UnfollowRemoteAccountRequest createEmptyInstance() =>
      UnfollowRemoteAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static UnfollowRemoteAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowRemoteAccountRequest>(
          UnfollowRemoteAccountRequest.$_createMessage);
  static UnfollowRemoteAccountRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);
}

class UnfollowRemoteAccountResponse extends $pb.GeneratedMessage {
  factory UnfollowRemoteAccountResponse() => UnfollowRemoteAccountResponse._();

  UnfollowRemoteAccountResponse._();

  factory UnfollowRemoteAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRemoteAccountResponse()..mergeFromBuffer(data, registry);
  factory UnfollowRemoteAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRemoteAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowRemoteAccountResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnfollowRemoteAccountResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRemoteAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRemoteAccountResponse copyWith(
          void Function(UnfollowRemoteAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UnfollowRemoteAccountResponse))
          as UnfollowRemoteAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfollowRemoteAccountResponse() / UnfollowRemoteAccountResponse.new instead')
  static UnfollowRemoteAccountResponse create() =>
      UnfollowRemoteAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnfollowRemoteAccountResponse._();
  @$core.override
  UnfollowRemoteAccountResponse createEmptyInstance() =>
      UnfollowRemoteAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static UnfollowRemoteAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowRemoteAccountResponse>(
          UnfollowRemoteAccountResponse.$_createMessage);
  static UnfollowRemoteAccountResponse? _defaultInstance;
}

class ListRemoteFollowingRequest extends $pb.GeneratedMessage {
  factory ListRemoteFollowingRequest({
    $1.PageRequest? page,
  }) {
    final result = ListRemoteFollowingRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListRemoteFollowingRequest._();

  factory ListRemoteFollowingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowingRequest()..mergeFromBuffer(data, registry);
  factory ListRemoteFollowingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemoteFollowingRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListRemoteFollowingRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowingRequest copyWith(
          void Function(ListRemoteFollowingRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListRemoteFollowingRequest))
          as ListRemoteFollowingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRemoteFollowingRequest() / ListRemoteFollowingRequest.new instead')
  static ListRemoteFollowingRequest create() => ListRemoteFollowingRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRemoteFollowingRequest._();
  @$core.override
  ListRemoteFollowingRequest createEmptyInstance() =>
      ListRemoteFollowingRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRemoteFollowingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemoteFollowingRequest>(
          ListRemoteFollowingRequest.$_createMessage);
  static ListRemoteFollowingRequest? _defaultInstance;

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

class ListRemoteFollowingResponse extends $pb.GeneratedMessage {
  factory ListRemoteFollowingResponse({
    $core.Iterable<RemoteAccount>? accounts,
    $1.PageInfo? page,
  }) {
    final result = ListRemoteFollowingResponse._();
    if (accounts != null) result.accounts.addAll(accounts);
    if (page != null) result.page = page;
    return result;
  }

  ListRemoteFollowingResponse._();

  factory ListRemoteFollowingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowingResponse()..mergeFromBuffer(data, registry);
  factory ListRemoteFollowingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemoteFollowingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemoteFollowingResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListRemoteFollowingResponse.$_createMessage)
    ..pPM<RemoteAccount>(1, _omitFieldNames ? '' : 'accounts',
        subBuilder: RemoteAccount.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemoteFollowingResponse copyWith(
          void Function(ListRemoteFollowingResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListRemoteFollowingResponse))
          as ListRemoteFollowingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRemoteFollowingResponse() / ListRemoteFollowingResponse.new instead')
  static ListRemoteFollowingResponse create() =>
      ListRemoteFollowingResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRemoteFollowingResponse._();
  @$core.override
  ListRemoteFollowingResponse createEmptyInstance() =>
      ListRemoteFollowingResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRemoteFollowingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemoteFollowingResponse>(
          ListRemoteFollowingResponse.$_createMessage);
  static ListRemoteFollowingResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<RemoteAccount> get accounts => $_getList(0);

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

class BlockRemoteAccountRequest extends $pb.GeneratedMessage {
  factory BlockRemoteAccountRequest({
    $core.String? actorUrl,
  }) {
    final result = BlockRemoteAccountRequest._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    return result;
  }

  BlockRemoteAccountRequest._();

  factory BlockRemoteAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockRemoteAccountRequest()..mergeFromBuffer(data, registry);
  factory BlockRemoteAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockRemoteAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockRemoteAccountRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: BlockRemoteAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockRemoteAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockRemoteAccountRequest copyWith(
          void Function(BlockRemoteAccountRequest) updates) =>
      super.copyWith((message) => updates(message as BlockRemoteAccountRequest))
          as BlockRemoteAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BlockRemoteAccountRequest() / BlockRemoteAccountRequest.new instead')
  static BlockRemoteAccountRequest create() => BlockRemoteAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      BlockRemoteAccountRequest._();
  @$core.override
  BlockRemoteAccountRequest createEmptyInstance() =>
      BlockRemoteAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static BlockRemoteAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockRemoteAccountRequest>(
          BlockRemoteAccountRequest.$_createMessage);
  static BlockRemoteAccountRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);
}

class BlockRemoteAccountResponse extends $pb.GeneratedMessage {
  factory BlockRemoteAccountResponse() => BlockRemoteAccountResponse._();

  BlockRemoteAccountResponse._();

  factory BlockRemoteAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockRemoteAccountResponse()..mergeFromBuffer(data, registry);
  factory BlockRemoteAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockRemoteAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockRemoteAccountResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: BlockRemoteAccountResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockRemoteAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockRemoteAccountResponse copyWith(
          void Function(BlockRemoteAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as BlockRemoteAccountResponse))
          as BlockRemoteAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BlockRemoteAccountResponse() / BlockRemoteAccountResponse.new instead')
  static BlockRemoteAccountResponse create() => BlockRemoteAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      BlockRemoteAccountResponse._();
  @$core.override
  BlockRemoteAccountResponse createEmptyInstance() =>
      BlockRemoteAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static BlockRemoteAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockRemoteAccountResponse>(
          BlockRemoteAccountResponse.$_createMessage);
  static BlockRemoteAccountResponse? _defaultInstance;
}

class UnblockRemoteAccountRequest extends $pb.GeneratedMessage {
  factory UnblockRemoteAccountRequest({
    $core.String? actorUrl,
  }) {
    final result = UnblockRemoteAccountRequest._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    return result;
  }

  UnblockRemoteAccountRequest._();

  factory UnblockRemoteAccountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockRemoteAccountRequest()..mergeFromBuffer(data, registry);
  factory UnblockRemoteAccountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockRemoteAccountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockRemoteAccountRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnblockRemoteAccountRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockRemoteAccountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockRemoteAccountRequest copyWith(
          void Function(UnblockRemoteAccountRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UnblockRemoteAccountRequest))
          as UnblockRemoteAccountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockRemoteAccountRequest() / UnblockRemoteAccountRequest.new instead')
  static UnblockRemoteAccountRequest create() =>
      UnblockRemoteAccountRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnblockRemoteAccountRequest._();
  @$core.override
  UnblockRemoteAccountRequest createEmptyInstance() =>
      UnblockRemoteAccountRequest._();
  @$core.pragma('dart2js:noInline')
  static UnblockRemoteAccountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockRemoteAccountRequest>(
          UnblockRemoteAccountRequest.$_createMessage);
  static UnblockRemoteAccountRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);
}

class UnblockRemoteAccountResponse extends $pb.GeneratedMessage {
  factory UnblockRemoteAccountResponse() => UnblockRemoteAccountResponse._();

  UnblockRemoteAccountResponse._();

  factory UnblockRemoteAccountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockRemoteAccountResponse()..mergeFromBuffer(data, registry);
  factory UnblockRemoteAccountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockRemoteAccountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockRemoteAccountResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnblockRemoteAccountResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockRemoteAccountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockRemoteAccountResponse copyWith(
          void Function(UnblockRemoteAccountResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UnblockRemoteAccountResponse))
          as UnblockRemoteAccountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockRemoteAccountResponse() / UnblockRemoteAccountResponse.new instead')
  static UnblockRemoteAccountResponse create() =>
      UnblockRemoteAccountResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnblockRemoteAccountResponse._();
  @$core.override
  UnblockRemoteAccountResponse createEmptyInstance() =>
      UnblockRemoteAccountResponse._();
  @$core.pragma('dart2js:noInline')
  static UnblockRemoteAccountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockRemoteAccountResponse>(
          UnblockRemoteAccountResponse.$_createMessage);
  static UnblockRemoteAccountResponse? _defaultInstance;
}

class HideRemoteServerRequest extends $pb.GeneratedMessage {
  factory HideRemoteServerRequest({
    $core.String? host,
  }) {
    final result = HideRemoteServerRequest._();
    if (host != null) result.host = host;
    return result;
  }

  HideRemoteServerRequest._();

  factory HideRemoteServerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRemoteServerRequest()..mergeFromBuffer(data, registry);
  factory HideRemoteServerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRemoteServerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideRemoteServerRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: HideRemoteServerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'host')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRemoteServerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRemoteServerRequest copyWith(
          void Function(HideRemoteServerRequest) updates) =>
      super.copyWith((message) => updates(message as HideRemoteServerRequest))
          as HideRemoteServerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideRemoteServerRequest() / HideRemoteServerRequest.new instead')
  static HideRemoteServerRequest create() => HideRemoteServerRequest._();
  static $pb.GeneratedMessage $_createMessage() => HideRemoteServerRequest._();
  @$core.override
  HideRemoteServerRequest createEmptyInstance() => HideRemoteServerRequest._();
  @$core.pragma('dart2js:noInline')
  static HideRemoteServerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideRemoteServerRequest>(
          HideRemoteServerRequest.$_createMessage);
  static HideRemoteServerRequest? _defaultInstance;

  /// The server's host, e.g. `mastodon.example`.
  @$pb.TagNumber(1)
  $core.String get host => $_getSZ(0);
  @$pb.TagNumber(1)
  set host($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHost() => $_has(0);
  @$pb.TagNumber(1)
  void clearHost() => $_clearField(1);
}

class HideRemoteServerResponse extends $pb.GeneratedMessage {
  factory HideRemoteServerResponse() => HideRemoteServerResponse._();

  HideRemoteServerResponse._();

  factory HideRemoteServerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRemoteServerResponse()..mergeFromBuffer(data, registry);
  factory HideRemoteServerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRemoteServerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideRemoteServerResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: HideRemoteServerResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRemoteServerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRemoteServerResponse copyWith(
          void Function(HideRemoteServerResponse) updates) =>
      super.copyWith((message) => updates(message as HideRemoteServerResponse))
          as HideRemoteServerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideRemoteServerResponse() / HideRemoteServerResponse.new instead')
  static HideRemoteServerResponse create() => HideRemoteServerResponse._();
  static $pb.GeneratedMessage $_createMessage() => HideRemoteServerResponse._();
  @$core.override
  HideRemoteServerResponse createEmptyInstance() =>
      HideRemoteServerResponse._();
  @$core.pragma('dart2js:noInline')
  static HideRemoteServerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideRemoteServerResponse>(
          HideRemoteServerResponse.$_createMessage);
  static HideRemoteServerResponse? _defaultInstance;
}

class UnhideRemoteServerRequest extends $pb.GeneratedMessage {
  factory UnhideRemoteServerRequest({
    $core.String? host,
  }) {
    final result = UnhideRemoteServerRequest._();
    if (host != null) result.host = host;
    return result;
  }

  UnhideRemoteServerRequest._();

  factory UnhideRemoteServerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnhideRemoteServerRequest()..mergeFromBuffer(data, registry);
  factory UnhideRemoteServerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnhideRemoteServerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnhideRemoteServerRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnhideRemoteServerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'host')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnhideRemoteServerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnhideRemoteServerRequest copyWith(
          void Function(UnhideRemoteServerRequest) updates) =>
      super.copyWith((message) => updates(message as UnhideRemoteServerRequest))
          as UnhideRemoteServerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnhideRemoteServerRequest() / UnhideRemoteServerRequest.new instead')
  static UnhideRemoteServerRequest create() => UnhideRemoteServerRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnhideRemoteServerRequest._();
  @$core.override
  UnhideRemoteServerRequest createEmptyInstance() =>
      UnhideRemoteServerRequest._();
  @$core.pragma('dart2js:noInline')
  static UnhideRemoteServerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnhideRemoteServerRequest>(
          UnhideRemoteServerRequest.$_createMessage);
  static UnhideRemoteServerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get host => $_getSZ(0);
  @$pb.TagNumber(1)
  set host($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHost() => $_has(0);
  @$pb.TagNumber(1)
  void clearHost() => $_clearField(1);
}

class UnhideRemoteServerResponse extends $pb.GeneratedMessage {
  factory UnhideRemoteServerResponse() => UnhideRemoteServerResponse._();

  UnhideRemoteServerResponse._();

  factory UnhideRemoteServerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnhideRemoteServerResponse()..mergeFromBuffer(data, registry);
  factory UnhideRemoteServerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnhideRemoteServerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnhideRemoteServerResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: UnhideRemoteServerResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnhideRemoteServerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnhideRemoteServerResponse copyWith(
          void Function(UnhideRemoteServerResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UnhideRemoteServerResponse))
          as UnhideRemoteServerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnhideRemoteServerResponse() / UnhideRemoteServerResponse.new instead')
  static UnhideRemoteServerResponse create() => UnhideRemoteServerResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnhideRemoteServerResponse._();
  @$core.override
  UnhideRemoteServerResponse createEmptyInstance() =>
      UnhideRemoteServerResponse._();
  @$core.pragma('dart2js:noInline')
  static UnhideRemoteServerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnhideRemoteServerResponse>(
          UnhideRemoteServerResponse.$_createMessage);
  static UnhideRemoteServerResponse? _defaultInstance;
}

class ListHiddenRemoteServersRequest extends $pb.GeneratedMessage {
  factory ListHiddenRemoteServersRequest({
    $1.PageRequest? page,
  }) {
    final result = ListHiddenRemoteServersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListHiddenRemoteServersRequest._();

  factory ListHiddenRemoteServersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHiddenRemoteServersRequest()..mergeFromBuffer(data, registry);
  factory ListHiddenRemoteServersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHiddenRemoteServersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHiddenRemoteServersRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListHiddenRemoteServersRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHiddenRemoteServersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHiddenRemoteServersRequest copyWith(
          void Function(ListHiddenRemoteServersRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListHiddenRemoteServersRequest))
          as ListHiddenRemoteServersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHiddenRemoteServersRequest() / ListHiddenRemoteServersRequest.new instead')
  static ListHiddenRemoteServersRequest create() =>
      ListHiddenRemoteServersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListHiddenRemoteServersRequest._();
  @$core.override
  ListHiddenRemoteServersRequest createEmptyInstance() =>
      ListHiddenRemoteServersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListHiddenRemoteServersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHiddenRemoteServersRequest>(
          ListHiddenRemoteServersRequest.$_createMessage);
  static ListHiddenRemoteServersRequest? _defaultInstance;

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

class ListHiddenRemoteServersResponse extends $pb.GeneratedMessage {
  factory ListHiddenRemoteServersResponse({
    $core.Iterable<$core.String>? hosts,
    $1.PageInfo? page,
  }) {
    final result = ListHiddenRemoteServersResponse._();
    if (hosts != null) result.hosts.addAll(hosts);
    if (page != null) result.page = page;
    return result;
  }

  ListHiddenRemoteServersResponse._();

  factory ListHiddenRemoteServersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHiddenRemoteServersResponse()..mergeFromBuffer(data, registry);
  factory ListHiddenRemoteServersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHiddenRemoteServersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHiddenRemoteServersResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListHiddenRemoteServersResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'hosts')
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHiddenRemoteServersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHiddenRemoteServersResponse copyWith(
          void Function(ListHiddenRemoteServersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListHiddenRemoteServersResponse))
          as ListHiddenRemoteServersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHiddenRemoteServersResponse() / ListHiddenRemoteServersResponse.new instead')
  static ListHiddenRemoteServersResponse create() =>
      ListHiddenRemoteServersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListHiddenRemoteServersResponse._();
  @$core.override
  ListHiddenRemoteServersResponse createEmptyInstance() =>
      ListHiddenRemoteServersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListHiddenRemoteServersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHiddenRemoteServersResponse>(
          ListHiddenRemoteServersResponse.$_createMessage);
  static ListHiddenRemoteServersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get hosts => $_getList(0);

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

/// A server this one has heard from.
class Instance extends $pb.GeneratedMessage {
  factory Instance({
    $core.String? host,
    InstancePolicy? policy,
    $core.String? reason,
    $0.Timestamp? firstSeenAt,
    $0.Timestamp? lastSeenAt,
    $0.Timestamp? policyChangedAt,
    $fixnum.Int64? accountCount,
    $fixnum.Int64? followerCount,
    $fixnum.Int64? followingCount,
    $fixnum.Int64? interactionCount,
  }) {
    final result = Instance._();
    if (host != null) result.host = host;
    if (policy != null) result.policy = policy;
    if (reason != null) result.reason = reason;
    if (firstSeenAt != null) result.firstSeenAt = firstSeenAt;
    if (lastSeenAt != null) result.lastSeenAt = lastSeenAt;
    if (policyChangedAt != null) result.policyChangedAt = policyChangedAt;
    if (accountCount != null) result.accountCount = accountCount;
    if (followerCount != null) result.followerCount = followerCount;
    if (followingCount != null) result.followingCount = followingCount;
    if (interactionCount != null) result.interactionCount = interactionCount;
    return result;
  }

  Instance._();

  factory Instance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Instance()..mergeFromBuffer(data, registry);
  factory Instance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Instance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Instance',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: Instance.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'host')
    ..aE<InstancePolicy>(2, _omitFieldNames ? '' : 'policy',
        enumValues: InstancePolicy.values)
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'firstSeenAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'lastSeenAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'policyChangedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aInt64(7, _omitFieldNames ? '' : 'accountCount')
    ..aInt64(8, _omitFieldNames ? '' : 'followerCount')
    ..aInt64(9, _omitFieldNames ? '' : 'followingCount')
    ..aInt64(10, _omitFieldNames ? '' : 'interactionCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Instance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Instance copyWith(void Function(Instance) updates) =>
      super.copyWith((message) => updates(message as Instance)) as Instance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Instance() / Instance.new instead')
  static Instance create() => Instance._();
  static $pb.GeneratedMessage $_createMessage() => Instance._();
  @$core.override
  Instance createEmptyInstance() => Instance._();
  @$core.pragma('dart2js:noInline')
  static Instance getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Instance>(Instance.$_createMessage);
  static Instance? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get host => $_getSZ(0);
  @$pb.TagNumber(1)
  set host($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHost() => $_has(0);
  @$pb.TagNumber(1)
  void clearHost() => $_clearField(1);

  @$pb.TagNumber(2)
  InstancePolicy get policy => $_getN(1);
  @$pb.TagNumber(2)
  set policy(InstancePolicy value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPolicy() => $_has(1);
  @$pb.TagNumber(2)
  void clearPolicy() => $_clearField(2);

  /// Why, as the moderator wrote it.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.Timestamp get firstSeenAt => $_getN(3);
  @$pb.TagNumber(4)
  set firstSeenAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasFirstSeenAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearFirstSeenAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureFirstSeenAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.Timestamp get lastSeenAt => $_getN(4);
  @$pb.TagNumber(5)
  set lastSeenAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLastSeenAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearLastSeenAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureLastSeenAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.Timestamp get policyChangedAt => $_getN(5);
  @$pb.TagNumber(6)
  set policyChangedAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPolicyChangedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearPolicyChangedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensurePolicyChangedAt() => $_ensure(5);

  /// Its accounts known here.
  @$pb.TagNumber(7)
  $fixnum.Int64 get accountCount => $_getI64(6);
  @$pb.TagNumber(7)
  set accountCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAccountCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearAccountCount() => $_clearField(7);

  /// Follows of accounts here by its accounts, and of its accounts by ours.
  @$pb.TagNumber(8)
  $fixnum.Int64 get followerCount => $_getI64(7);
  @$pb.TagNumber(8)
  set followerCount($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFollowerCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearFollowerCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get followingCount => $_getI64(8);
  @$pb.TagNumber(9)
  set followingCount($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasFollowingCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearFollowingCount() => $_clearField(9);

  /// Likes, boosts, replies and mentions of its accounts kept here.
  @$pb.TagNumber(10)
  $fixnum.Int64 get interactionCount => $_getI64(9);
  @$pb.TagNumber(10)
  set interactionCount($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasInteractionCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearInteractionCount() => $_clearField(10);
}

class ListInstancesRequest extends $pb.GeneratedMessage {
  factory ListInstancesRequest({
    InstancePolicy? policy,
    $core.String? query,
    $1.PageRequest? page,
  }) {
    final result = ListInstancesRequest._();
    if (policy != null) result.policy = policy;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListInstancesRequest._();

  factory ListInstancesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstancesRequest()..mergeFromBuffer(data, registry);
  factory ListInstancesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstancesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstancesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListInstancesRequest.$_createMessage)
    ..aE<InstancePolicy>(1, _omitFieldNames ? '' : 'policy',
        enumValues: InstancePolicy.values)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOM<$1.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstancesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstancesRequest copyWith(void Function(ListInstancesRequest) updates) =>
      super.copyWith((message) => updates(message as ListInstancesRequest))
          as ListInstancesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstancesRequest() / ListInstancesRequest.new instead')
  static ListInstancesRequest create() => ListInstancesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListInstancesRequest._();
  @$core.override
  ListInstancesRequest createEmptyInstance() => ListInstancesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListInstancesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstancesRequest>(
          ListInstancesRequest.$_createMessage);
  static ListInstancesRequest? _defaultInstance;

  /// Only servers with this policy; unset: every server.
  @$pb.TagNumber(1)
  InstancePolicy get policy => $_getN(0);
  @$pb.TagNumber(1)
  set policy(InstancePolicy value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPolicy() => $_has(0);
  @$pb.TagNumber(1)
  void clearPolicy() => $_clearField(1);

  /// The start of a host.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($1.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.PageRequest ensurePage() => $_ensure(2);
}

class ListInstancesResponse extends $pb.GeneratedMessage {
  factory ListInstancesResponse({
    $core.Iterable<Instance>? instances,
    $1.PageInfo? page,
  }) {
    final result = ListInstancesResponse._();
    if (instances != null) result.instances.addAll(instances);
    if (page != null) result.page = page;
    return result;
  }

  ListInstancesResponse._();

  factory ListInstancesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstancesResponse()..mergeFromBuffer(data, registry);
  factory ListInstancesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstancesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstancesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListInstancesResponse.$_createMessage)
    ..pPM<Instance>(1, _omitFieldNames ? '' : 'instances',
        subBuilder: Instance.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstancesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstancesResponse copyWith(
          void Function(ListInstancesResponse) updates) =>
      super.copyWith((message) => updates(message as ListInstancesResponse))
          as ListInstancesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstancesResponse() / ListInstancesResponse.new instead')
  static ListInstancesResponse create() => ListInstancesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListInstancesResponse._();
  @$core.override
  ListInstancesResponse createEmptyInstance() => ListInstancesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListInstancesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstancesResponse>(
          ListInstancesResponse.$_createMessage);
  static ListInstancesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Instance> get instances => $_getList(0);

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

class SetInstancePolicyRequest extends $pb.GeneratedMessage {
  factory SetInstancePolicyRequest({
    $core.String? host,
    InstancePolicy? policy,
    $core.String? reason,
  }) {
    final result = SetInstancePolicyRequest._();
    if (host != null) result.host = host;
    if (policy != null) result.policy = policy;
    if (reason != null) result.reason = reason;
    return result;
  }

  SetInstancePolicyRequest._();

  factory SetInstancePolicyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetInstancePolicyRequest()..mergeFromBuffer(data, registry);
  factory SetInstancePolicyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetInstancePolicyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetInstancePolicyRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: SetInstancePolicyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'host')
    ..aE<InstancePolicy>(2, _omitFieldNames ? '' : 'policy',
        enumValues: InstancePolicy.values)
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetInstancePolicyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetInstancePolicyRequest copyWith(
          void Function(SetInstancePolicyRequest) updates) =>
      super.copyWith((message) => updates(message as SetInstancePolicyRequest))
          as SetInstancePolicyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetInstancePolicyRequest() / SetInstancePolicyRequest.new instead')
  static SetInstancePolicyRequest create() => SetInstancePolicyRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetInstancePolicyRequest._();
  @$core.override
  SetInstancePolicyRequest createEmptyInstance() =>
      SetInstancePolicyRequest._();
  @$core.pragma('dart2js:noInline')
  static SetInstancePolicyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetInstancePolicyRequest>(
          SetInstancePolicyRequest.$_createMessage);
  static SetInstancePolicyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get host => $_getSZ(0);
  @$pb.TagNumber(1)
  set host($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHost() => $_has(0);
  @$pb.TagNumber(1)
  void clearHost() => $_clearField(1);

  @$pb.TagNumber(2)
  InstancePolicy get policy => $_getN(1);
  @$pb.TagNumber(2)
  set policy(InstancePolicy value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPolicy() => $_has(1);
  @$pb.TagNumber(2)
  void clearPolicy() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class SetInstancePolicyResponse extends $pb.GeneratedMessage {
  factory SetInstancePolicyResponse() => SetInstancePolicyResponse._();

  SetInstancePolicyResponse._();

  factory SetInstancePolicyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetInstancePolicyResponse()..mergeFromBuffer(data, registry);
  factory SetInstancePolicyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetInstancePolicyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetInstancePolicyResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: SetInstancePolicyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetInstancePolicyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetInstancePolicyResponse copyWith(
          void Function(SetInstancePolicyResponse) updates) =>
      super.copyWith((message) => updates(message as SetInstancePolicyResponse))
          as SetInstancePolicyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetInstancePolicyResponse() / SetInstancePolicyResponse.new instead')
  static SetInstancePolicyResponse create() => SetInstancePolicyResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetInstancePolicyResponse._();
  @$core.override
  SetInstancePolicyResponse createEmptyInstance() =>
      SetInstancePolicyResponse._();
  @$core.pragma('dart2js:noInline')
  static SetInstancePolicyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetInstancePolicyResponse>(
          SetInstancePolicyResponse.$_createMessage);
  static SetInstancePolicyResponse? _defaultInstance;
}

/// One decision about a server.
class InstanceAction extends $pb.GeneratedMessage {
  factory InstanceAction({
    $core.String? id,
    $core.String? host,
    InstancePolicy? policyBefore,
    InstancePolicy? policyAfter,
    $core.String? reason,
    $1.UserSummary? staff,
    $0.Timestamp? createdAt,
  }) {
    final result = InstanceAction._();
    if (id != null) result.id = id;
    if (host != null) result.host = host;
    if (policyBefore != null) result.policyBefore = policyBefore;
    if (policyAfter != null) result.policyAfter = policyAfter;
    if (reason != null) result.reason = reason;
    if (staff != null) result.staff = staff;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  InstanceAction._();

  factory InstanceAction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstanceAction()..mergeFromBuffer(data, registry);
  factory InstanceAction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstanceAction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InstanceAction',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: InstanceAction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'host')
    ..aE<InstancePolicy>(3, _omitFieldNames ? '' : 'policyBefore',
        enumValues: InstancePolicy.values)
    ..aE<InstancePolicy>(4, _omitFieldNames ? '' : 'policyAfter',
        enumValues: InstancePolicy.values)
    ..aOS(5, _omitFieldNames ? '' : 'reason')
    ..aOM<$1.UserSummary>(6, _omitFieldNames ? '' : 'staff',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<$0.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstanceAction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstanceAction copyWith(void Function(InstanceAction) updates) =>
      super.copyWith((message) => updates(message as InstanceAction))
          as InstanceAction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use InstanceAction() / InstanceAction.new instead')
  static InstanceAction create() => InstanceAction._();
  static $pb.GeneratedMessage $_createMessage() => InstanceAction._();
  @$core.override
  InstanceAction createEmptyInstance() => InstanceAction._();
  @$core.pragma('dart2js:noInline')
  static InstanceAction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<InstanceAction>(
          InstanceAction.$_createMessage);
  static InstanceAction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get host => $_getSZ(1);
  @$pb.TagNumber(2)
  set host($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHost() => $_has(1);
  @$pb.TagNumber(2)
  void clearHost() => $_clearField(2);

  @$pb.TagNumber(3)
  InstancePolicy get policyBefore => $_getN(2);
  @$pb.TagNumber(3)
  set policyBefore(InstancePolicy value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPolicyBefore() => $_has(2);
  @$pb.TagNumber(3)
  void clearPolicyBefore() => $_clearField(3);

  @$pb.TagNumber(4)
  InstancePolicy get policyAfter => $_getN(3);
  @$pb.TagNumber(4)
  set policyAfter(InstancePolicy value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPolicyAfter() => $_has(3);
  @$pb.TagNumber(4)
  void clearPolicyAfter() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get reason => $_getSZ(4);
  @$pb.TagNumber(5)
  set reason($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReason() => $_has(4);
  @$pb.TagNumber(5)
  void clearReason() => $_clearField(5);

  /// Who decided; unset once their account is gone.
  @$pb.TagNumber(6)
  $1.UserSummary get staff => $_getN(5);
  @$pb.TagNumber(6)
  set staff($1.UserSummary value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStaff() => $_has(5);
  @$pb.TagNumber(6)
  void clearStaff() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.UserSummary ensureStaff() => $_ensure(5);

  @$pb.TagNumber(7)
  $0.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($0.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.Timestamp ensureCreatedAt() => $_ensure(6);
}

class ListInstanceActionsRequest extends $pb.GeneratedMessage {
  factory ListInstanceActionsRequest({
    $core.String? host,
    $1.PageRequest? page,
  }) {
    final result = ListInstanceActionsRequest._();
    if (host != null) result.host = host;
    if (page != null) result.page = page;
    return result;
  }

  ListInstanceActionsRequest._();

  factory ListInstanceActionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstanceActionsRequest()..mergeFromBuffer(data, registry);
  factory ListInstanceActionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstanceActionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstanceActionsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListInstanceActionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'host')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstanceActionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstanceActionsRequest copyWith(
          void Function(ListInstanceActionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListInstanceActionsRequest))
          as ListInstanceActionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstanceActionsRequest() / ListInstanceActionsRequest.new instead')
  static ListInstanceActionsRequest create() => ListInstanceActionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListInstanceActionsRequest._();
  @$core.override
  ListInstanceActionsRequest createEmptyInstance() =>
      ListInstanceActionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListInstanceActionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstanceActionsRequest>(
          ListInstanceActionsRequest.$_createMessage);
  static ListInstanceActionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get host => $_getSZ(0);
  @$pb.TagNumber(1)
  set host($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHost() => $_has(0);
  @$pb.TagNumber(1)
  void clearHost() => $_clearField(1);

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

class ListInstanceActionsResponse extends $pb.GeneratedMessage {
  factory ListInstanceActionsResponse({
    $core.Iterable<InstanceAction>? actions,
    $1.PageInfo? page,
  }) {
    final result = ListInstanceActionsResponse._();
    if (actions != null) result.actions.addAll(actions);
    if (page != null) result.page = page;
    return result;
  }

  ListInstanceActionsResponse._();

  factory ListInstanceActionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstanceActionsResponse()..mergeFromBuffer(data, registry);
  factory ListInstanceActionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstanceActionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstanceActionsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.federation.v1'),
      createEmptyInstance: ListInstanceActionsResponse.$_createMessage)
    ..pPM<InstanceAction>(1, _omitFieldNames ? '' : 'actions',
        subBuilder: InstanceAction.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstanceActionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstanceActionsResponse copyWith(
          void Function(ListInstanceActionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListInstanceActionsResponse))
          as ListInstanceActionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstanceActionsResponse() / ListInstanceActionsResponse.new instead')
  static ListInstanceActionsResponse create() =>
      ListInstanceActionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListInstanceActionsResponse._();
  @$core.override
  ListInstanceActionsResponse createEmptyInstance() =>
      ListInstanceActionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListInstanceActionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstanceActionsResponse>(
          ListInstanceActionsResponse.$_createMessage);
  static ListInstanceActionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<InstanceAction> get actions => $_getList(0);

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

/// The caller's federation settings and their followers on other servers.
/// Changes are rate limited per caller (RATE_LIMITED).
class FederationServiceApi {
  final $pb.RpcClient _client;

  FederationServiceApi(this._client);

  /// Whether the caller federates and, if not, why they cannot.
  $async.Future<GetFederationSettingsResponse> getFederationSettings(
          $pb.ClientContext? ctx, GetFederationSettingsRequest request) =>
      _client.invoke<GetFederationSettingsResponse>(ctx, 'FederationService',
          'GetFederationSettings', request, GetFederationSettingsResponse());

  /// Turns federation on or off for the caller. On: the account gets its
  /// key and can be found and followed from other servers; its public notes
  /// from now on are delivered to its followers there. Off: other servers
  /// are told the account is gone, and its followers there are removed.
  /// Errors: FEDERATION_UNAVAILABLE (the server does not federate),
  /// MINORS_CANNOT_FEDERATE (under 18, or no birthdate given), RATE_LIMITED.
  $async.Future<UpdateFederationSettingsResponse> updateFederationSettings(
          $pb.ClientContext? ctx, UpdateFederationSettingsRequest request) =>
      _client.invoke<UpdateFederationSettingsResponse>(
          ctx,
          'FederationService',
          'UpdateFederationSettings',
          request,
          UpdateFederationSettingsResponse());

  /// Replaces the key other servers check the account's deliveries with,
  /// and tells its followers' servers.
  /// Errors: FEDERATION_OFF (the caller
  /// does not federate), RATE_LIMITED.
  $async.Future<RotateFederationKeyResponse> rotateFederationKey(
          $pb.ClientContext? ctx, RotateFederationKeyRequest request) =>
      _client.invoke<RotateFederationKeyResponse>(ctx, 'FederationService',
          'RotateFederationKey', request, RotateFederationKeyResponse());

  /// The caller's followers on other servers, newest first.
  $async.Future<ListRemoteFollowersResponse> listRemoteFollowers(
          $pb.ClientContext? ctx, ListRemoteFollowersRequest request) =>
      _client.invoke<ListRemoteFollowersResponse>(ctx, 'FederationService',
          'ListRemoteFollowers', request, ListRemoteFollowersResponse());

  /// Removes one of them (their server is told). With `block`, that account
  /// cannot follow again.
  /// Errors: FOLLOWER_NOT_FOUND, RATE_LIMITED.
  $async.Future<RemoveRemoteFollowerResponse> removeRemoteFollower(
          $pb.ClientContext? ctx, RemoveRemoteFollowerRequest request) =>
      _client.invoke<RemoveRemoteFollowerResponse>(ctx, 'FederationService',
          'RemoveRemoteFollower', request, RemoveRemoteFollowerResponse());

  /// Finds an account on another server by its address (`@name@host`, the
  /// first `@` optional) through WebFinger, or by its actor URL, and says
  /// where the caller stands with it. The caller must federate.
  /// Errors:
  /// FEDERATION_OFF, INVALID_ADDRESS, REMOTE_ACCOUNT_NOT_FOUND (no such
  /// account, or its server gave no usable answer), RATE_LIMITED.
  $async.Future<LookUpRemoteAccountResponse> lookUpRemoteAccount(
          $pb.ClientContext? ctx, LookUpRemoteAccountRequest request) =>
      _client.invoke<LookUpRemoteAccountResponse>(ctx, 'FederationService',
          'LookUpRemoteAccount', request, LookUpRemoteAccountResponse());

  /// Follows an account on another server (`actor_url` of a lookup). A
  /// signed Follow goes to its server; the follow is pending until that
  /// server accepts it, and from then on the account's public posts arrive
  /// in the caller's following timeline. Following again is not an error.
  /// Errors:
  /// FEDERATION_OFF, REMOTE_ACCOUNT_NOT_FOUND, REMOTE_ACCOUNT_BLOCKED (one
  /// of the two blocked the other), FOLLOWING_LIMIT_REACHED, RATE_LIMITED.
  $async.Future<FollowRemoteAccountResponse> followRemoteAccount(
          $pb.ClientContext? ctx, FollowRemoteAccountRequest request) =>
      _client.invoke<FollowRemoteAccountResponse>(ctx, 'FederationService',
          'FollowRemoteAccount', request, FollowRemoteAccountResponse());

  /// Stops following it (its server is told); its posts leave the home
  /// timeline. Not following it is not an error.
  /// Errors: RATE_LIMITED.
  $async.Future<UnfollowRemoteAccountResponse> unfollowRemoteAccount(
          $pb.ClientContext? ctx, UnfollowRemoteAccountRequest request) =>
      _client.invoke<UnfollowRemoteAccountResponse>(ctx, 'FederationService',
          'UnfollowRemoteAccount', request, UnfollowRemoteAccountResponse());

  /// The accounts on other servers the caller follows or asked to follow, newest first.
  $async.Future<ListRemoteFollowingResponse> listRemoteFollowing(
          $pb.ClientContext? ctx, ListRemoteFollowingRequest request) =>
      _client.invoke<ListRemoteFollowingResponse>(ctx, 'FederationService',
          'ListRemoteFollowing', request, ListRemoteFollowingResponse());

  /// Blocks an account on another server: each stops following the other
  /// (its server is told), its follows are refused and its posts no longer
  /// arrive.
  /// Errors: REMOTE_ACCOUNT_NOT_FOUND, RATE_LIMITED.
  $async.Future<BlockRemoteAccountResponse> blockRemoteAccount(
          $pb.ClientContext? ctx, BlockRemoteAccountRequest request) =>
      _client.invoke<BlockRemoteAccountResponse>(ctx, 'FederationService',
          'BlockRemoteAccount', request, BlockRemoteAccountResponse());

  /// Lifts the caller's block. Not blocking it is not an error.
  /// Errors: RATE_LIMITED.
  $async.Future<UnblockRemoteAccountResponse> unblockRemoteAccount(
          $pb.ClientContext? ctx, UnblockRemoteAccountRequest request) =>
      _client.invoke<UnblockRemoteAccountResponse>(ctx, 'FederationService',
          'UnblockRemoteAccount', request, UnblockRemoteAccountResponse());

  /// Hides a server for the caller: the posts of its accounts leave their
  /// following timeline (they still follow them) and what its accounts do to
  /// the caller's notes is not announced to them. Hiding it again is not an
  /// error.
  /// Errors: INVALID_HOST, HIDDEN_LIMIT_REACHED, RATE_LIMITED.
  $async.Future<HideRemoteServerResponse> hideRemoteServer(
          $pb.ClientContext? ctx, HideRemoteServerRequest request) =>
      _client.invoke<HideRemoteServerResponse>(ctx, 'FederationService',
          'HideRemoteServer', request, HideRemoteServerResponse());

  /// Shows a hidden server again.
  /// Errors: INVALID_HOST, RATE_LIMITED.
  $async.Future<UnhideRemoteServerResponse> unhideRemoteServer(
          $pb.ClientContext? ctx, UnhideRemoteServerRequest request) =>
      _client.invoke<UnhideRemoteServerResponse>(ctx, 'FederationService',
          'UnhideRemoteServer', request, UnhideRemoteServerResponse());

  /// The servers the caller hides, most recently hidden first.
  $async.Future<ListHiddenRemoteServersResponse> listHiddenRemoteServers(
          $pb.ClientContext? ctx, ListHiddenRemoteServersRequest request) =>
      _client.invoke<ListHiddenRemoteServersResponse>(
          ctx,
          'FederationService',
          'ListHiddenRemoteServers',
          request,
          ListHiddenRemoteServersResponse());
}

/// Staff: the other servers this one has heard from, and what is decided
/// about them. Every RPC needs the moderator role (FORBIDDEN).
///
/// - SILENCE: its posts and its accounts' likes, boosts, replies and
///   mentions reach only people who follow its accounts.
/// - LIMIT: that, and no new follows either way.
/// - SUSPEND: nothing from it is taken, nothing is fetched from or sent to
///   it, and what there was of it here goes (follows both ways, its posts,
///   its interactions). Lifting it brings none of that back.
class FederationAdminServiceApi {
  final $pb.RpcClient _client;

  FederationAdminServiceApi(this._client);

  /// Servers, most recently heard from first: those with `policy` (when
  /// set), or whose host starts with `query`.
  $async.Future<ListInstancesResponse> listInstances(
          $pb.ClientContext? ctx, ListInstancesRequest request) =>
      _client.invoke<ListInstancesResponse>(ctx, 'FederationAdminService',
          'ListInstances', request, ListInstancesResponse());

  /// Decides about a server (also one not heard from yet), with a reason
  /// that is kept.
  /// Errors: INVALID_HOST, REASON_REQUIRED (1–500 characters).
  $async.Future<SetInstancePolicyResponse> setInstancePolicy(
          $pb.ClientContext? ctx, SetInstancePolicyRequest request) =>
      _client.invoke<SetInstancePolicyResponse>(ctx, 'FederationAdminService',
          'SetInstancePolicy', request, SetInstancePolicyResponse());

  /// The decisions about servers (`host`: one of them), newest first.
  $async.Future<ListInstanceActionsResponse> listInstanceActions(
          $pb.ClientContext? ctx, ListInstanceActionsRequest request) =>
      _client.invoke<ListInstanceActionsResponse>(ctx, 'FederationAdminService',
          'ListInstanceActions', request, ListInstanceActionsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
