// This is a generated file - do not edit.
//
// Generated from tokuly/social/v1/social.proto.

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
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import '../../identity/v1/identity.pb.dart' as $2;
import 'social.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'social.pbenum.dart';

enum SendFriendRequestRequest_Target { userId, handle, notSet }

class SendFriendRequestRequest extends $pb.GeneratedMessage {
  factory SendFriendRequestRequest({
    $core.String? userId,
    $core.String? handle,
    FriendSource? source,
    $core.String? message,
  }) {
    final result = SendFriendRequestRequest._();
    if (userId != null) result.userId = userId;
    if (handle != null) result.handle = handle;
    if (source != null) result.source = source;
    if (message != null) result.message = message;
    return result;
  }

  SendFriendRequestRequest._();

  factory SendFriendRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendFriendRequestRequest()..mergeFromBuffer(data, registry);
  factory SendFriendRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendFriendRequestRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, SendFriendRequestRequest_Target>
      _SendFriendRequestRequest_TargetByTag = {
    1: SendFriendRequestRequest_Target.userId,
    2: SendFriendRequestRequest_Target.handle,
    0: SendFriendRequestRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendFriendRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: SendFriendRequestRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aE<FriendSource>(3, _omitFieldNames ? '' : 'source',
        enumValues: FriendSource.values)
    ..aOS(4, _omitFieldNames ? '' : 'message')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendFriendRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendFriendRequestRequest copyWith(
          void Function(SendFriendRequestRequest) updates) =>
      super.copyWith((message) => updates(message as SendFriendRequestRequest))
          as SendFriendRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendFriendRequestRequest() / SendFriendRequestRequest.new instead')
  static SendFriendRequestRequest create() => SendFriendRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendFriendRequestRequest._();
  @$core.override
  SendFriendRequestRequest createEmptyInstance() =>
      SendFriendRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static SendFriendRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendFriendRequestRequest>(
          SendFriendRequestRequest.$_createMessage);
  static SendFriendRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  SendFriendRequestRequest_Target whichTarget() =>
      _SendFriendRequestRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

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

  @$pb.TagNumber(3)
  FriendSource get source => $_getN(2);
  @$pb.TagNumber(3)
  set source(FriendSource value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSource() => $_has(2);
  @$pb.TagNumber(3)
  void clearSource() => $_clearField(3);

  /// Optional short greeting shown with the request.
  @$pb.TagNumber(4)
  $core.String get message => $_getSZ(3);
  @$pb.TagNumber(4)
  set message($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMessage() => $_has(3);
  @$pb.TagNumber(4)
  void clearMessage() => $_clearField(4);
}

class SendFriendRequestResponse extends $pb.GeneratedMessage {
  factory SendFriendRequestResponse({
    $2.Relationship? relationship,
    FriendRequest? request,
  }) {
    final result = SendFriendRequestResponse._();
    if (relationship != null) result.relationship = relationship;
    if (request != null) result.request = request;
    return result;
  }

  SendFriendRequestResponse._();

  factory SendFriendRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendFriendRequestResponse()..mergeFromBuffer(data, registry);
  factory SendFriendRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendFriendRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendFriendRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: SendFriendRequestResponse.$_createMessage)
    ..aE<$2.Relationship>(1, _omitFieldNames ? '' : 'relationship',
        enumValues: $2.Relationship.values)
    ..aOM<FriendRequest>(2, _omitFieldNames ? '' : 'request',
        subBuilder: FriendRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendFriendRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendFriendRequestResponse copyWith(
          void Function(SendFriendRequestResponse) updates) =>
      super.copyWith((message) => updates(message as SendFriendRequestResponse))
          as SendFriendRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendFriendRequestResponse() / SendFriendRequestResponse.new instead')
  static SendFriendRequestResponse create() => SendFriendRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SendFriendRequestResponse._();
  @$core.override
  SendFriendRequestResponse createEmptyInstance() =>
      SendFriendRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static SendFriendRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendFriendRequestResponse>(
          SendFriendRequestResponse.$_createMessage);
  static SendFriendRequestResponse? _defaultInstance;

  /// FRIENDS when the other side had already sent a request (auto-accept),
  /// otherwise REQUEST_SENT.
  @$pb.TagNumber(1)
  $2.Relationship get relationship => $_getN(0);
  @$pb.TagNumber(1)
  set relationship($2.Relationship value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRelationship() => $_has(0);
  @$pb.TagNumber(1)
  void clearRelationship() => $_clearField(1);

  @$pb.TagNumber(2)
  FriendRequest get request => $_getN(1);
  @$pb.TagNumber(2)
  set request(FriendRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRequest() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequest() => $_clearField(2);
  @$pb.TagNumber(2)
  FriendRequest ensureRequest() => $_ensure(1);
}

class CancelFriendRequestRequest extends $pb.GeneratedMessage {
  factory CancelFriendRequestRequest({
    $core.String? requestId,
  }) {
    final result = CancelFriendRequestRequest._();
    if (requestId != null) result.requestId = requestId;
    return result;
  }

  CancelFriendRequestRequest._();

  factory CancelFriendRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFriendRequestRequest()..mergeFromBuffer(data, registry);
  factory CancelFriendRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFriendRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelFriendRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CancelFriendRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFriendRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFriendRequestRequest copyWith(
          void Function(CancelFriendRequestRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CancelFriendRequestRequest))
          as CancelFriendRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelFriendRequestRequest() / CancelFriendRequestRequest.new instead')
  static CancelFriendRequestRequest create() => CancelFriendRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelFriendRequestRequest._();
  @$core.override
  CancelFriendRequestRequest createEmptyInstance() =>
      CancelFriendRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelFriendRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelFriendRequestRequest>(
          CancelFriendRequestRequest.$_createMessage);
  static CancelFriendRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);
}

class CancelFriendRequestResponse extends $pb.GeneratedMessage {
  factory CancelFriendRequestResponse() => CancelFriendRequestResponse._();

  CancelFriendRequestResponse._();

  factory CancelFriendRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFriendRequestResponse()..mergeFromBuffer(data, registry);
  factory CancelFriendRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFriendRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelFriendRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CancelFriendRequestResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFriendRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFriendRequestResponse copyWith(
          void Function(CancelFriendRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CancelFriendRequestResponse))
          as CancelFriendRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelFriendRequestResponse() / CancelFriendRequestResponse.new instead')
  static CancelFriendRequestResponse create() =>
      CancelFriendRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelFriendRequestResponse._();
  @$core.override
  CancelFriendRequestResponse createEmptyInstance() =>
      CancelFriendRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelFriendRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelFriendRequestResponse>(
          CancelFriendRequestResponse.$_createMessage);
  static CancelFriendRequestResponse? _defaultInstance;
}

class RespondFriendRequestRequest extends $pb.GeneratedMessage {
  factory RespondFriendRequestRequest({
    $core.String? requestId,
    $core.bool? accept,
  }) {
    final result = RespondFriendRequestRequest._();
    if (requestId != null) result.requestId = requestId;
    if (accept != null) result.accept = accept;
    return result;
  }

  RespondFriendRequestRequest._();

  factory RespondFriendRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFriendRequestRequest()..mergeFromBuffer(data, registry);
  factory RespondFriendRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFriendRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondFriendRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RespondFriendRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..aOB(2, _omitFieldNames ? '' : 'accept')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFriendRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFriendRequestRequest copyWith(
          void Function(RespondFriendRequestRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondFriendRequestRequest))
          as RespondFriendRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondFriendRequestRequest() / RespondFriendRequestRequest.new instead')
  static RespondFriendRequestRequest create() =>
      RespondFriendRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondFriendRequestRequest._();
  @$core.override
  RespondFriendRequestRequest createEmptyInstance() =>
      RespondFriendRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondFriendRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondFriendRequestRequest>(
          RespondFriendRequestRequest.$_createMessage);
  static RespondFriendRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accept => $_getBF(1);
  @$pb.TagNumber(2)
  set accept($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccept() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccept() => $_clearField(2);
}

class RespondFriendRequestResponse extends $pb.GeneratedMessage {
  factory RespondFriendRequestResponse({
    Friend? friend,
  }) {
    final result = RespondFriendRequestResponse._();
    if (friend != null) result.friend = friend;
    return result;
  }

  RespondFriendRequestResponse._();

  factory RespondFriendRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFriendRequestResponse()..mergeFromBuffer(data, registry);
  factory RespondFriendRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFriendRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondFriendRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RespondFriendRequestResponse.$_createMessage)
    ..aOM<Friend>(1, _omitFieldNames ? '' : 'friend',
        subBuilder: Friend.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFriendRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFriendRequestResponse copyWith(
          void Function(RespondFriendRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondFriendRequestResponse))
          as RespondFriendRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondFriendRequestResponse() / RespondFriendRequestResponse.new instead')
  static RespondFriendRequestResponse create() =>
      RespondFriendRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondFriendRequestResponse._();
  @$core.override
  RespondFriendRequestResponse createEmptyInstance() =>
      RespondFriendRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondFriendRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondFriendRequestResponse>(
          RespondFriendRequestResponse.$_createMessage);
  static RespondFriendRequestResponse? _defaultInstance;

  /// Set when accepted.
  @$pb.TagNumber(1)
  Friend get friend => $_getN(0);
  @$pb.TagNumber(1)
  set friend(Friend value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriend() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriend() => $_clearField(1);
  @$pb.TagNumber(1)
  Friend ensureFriend() => $_ensure(0);
}

class FriendRequest extends $pb.GeneratedMessage {
  factory FriendRequest({
    $core.String? id,
    $0.UserSummary? from,
    $0.UserSummary? to,
    FriendSource? source,
    $core.String? message,
    $1.Timestamp? createdAt,
    $core.int? mutualFriendCount,
    $core.Iterable<$0.UserSummary>? mutualFriends,
  }) {
    final result = FriendRequest._();
    if (id != null) result.id = id;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (source != null) result.source = source;
    if (message != null) result.message = message;
    if (createdAt != null) result.createdAt = createdAt;
    if (mutualFriendCount != null) result.mutualFriendCount = mutualFriendCount;
    if (mutualFriends != null) result.mutualFriends.addAll(mutualFriends);
    return result;
  }

  FriendRequest._();

  factory FriendRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendRequest()..mergeFromBuffer(data, registry);
  factory FriendRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FriendRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'to',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<FriendSource>(4, _omitFieldNames ? '' : 'source',
        enumValues: FriendSource.values)
    ..aOS(5, _omitFieldNames ? '' : 'message')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'mutualFriendCount')
    ..pPM<$0.UserSummary>(8, _omitFieldNames ? '' : 'mutualFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendRequest copyWith(void Function(FriendRequest) updates) =>
      super.copyWith((message) => updates(message as FriendRequest))
          as FriendRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendRequest() / FriendRequest.new instead')
  static FriendRequest create() => FriendRequest._();
  static $pb.GeneratedMessage $_createMessage() => FriendRequest._();
  @$core.override
  FriendRequest createEmptyInstance() => FriendRequest._();
  @$core.pragma('dart2js:noInline')
  static FriendRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendRequest>(
          FriendRequest.$_createMessage);
  static FriendRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get from => $_getN(1);
  @$pb.TagNumber(2)
  set from($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFrom() => $_has(1);
  @$pb.TagNumber(2)
  void clearFrom() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureFrom() => $_ensure(1);

  @$pb.TagNumber(3)
  $0.UserSummary get to => $_getN(2);
  @$pb.TagNumber(3)
  set to($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTo() => $_has(2);
  @$pb.TagNumber(3)
  void clearTo() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureTo() => $_ensure(2);

  @$pb.TagNumber(4)
  FriendSource get source => $_getN(3);
  @$pb.TagNumber(4)
  set source(FriendSource value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSource() => $_has(3);
  @$pb.TagNumber(4)
  void clearSource() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get message => $_getSZ(4);
  @$pb.TagNumber(5)
  set message($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMessage() => $_has(4);
  @$pb.TagNumber(5)
  void clearMessage() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureCreatedAt() => $_ensure(5);

  /// Friends the caller shares with the other side; 0 unless the other
  /// side's friend list is visible to the caller (mutual friends are part
  /// of it). The same rule holds for every mutual-friend field, except on a
  /// request the caller received: whoever asks shows the people both know,
  /// whatever their friend list's audience.
  @$pb.TagNumber(7)
  $core.int get mutualFriendCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set mutualFriendCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMutualFriendCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearMutualFriendCount() => $_clearField(7);

  /// Up to three of them, under the same rule.
  @$pb.TagNumber(8)
  $pb.PbList<$0.UserSummary> get mutualFriends => $_getList(7);
}

class ListFriendRequestsRequest extends $pb.GeneratedMessage {
  factory ListFriendRequestsRequest({
    FriendRequestDirection? direction,
    $0.PageRequest? page,
  }) {
    final result = ListFriendRequestsRequest._();
    if (direction != null) result.direction = direction;
    if (page != null) result.page = page;
    return result;
  }

  ListFriendRequestsRequest._();

  factory ListFriendRequestsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendRequestsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendRequestsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendRequestsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendRequestsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFriendRequestsRequest.$_createMessage)
    ..aE<FriendRequestDirection>(1, _omitFieldNames ? '' : 'direction',
        enumValues: FriendRequestDirection.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendRequestsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendRequestsRequest copyWith(
          void Function(ListFriendRequestsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendRequestsRequest))
          as ListFriendRequestsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendRequestsRequest() / ListFriendRequestsRequest.new instead')
  static ListFriendRequestsRequest create() => ListFriendRequestsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendRequestsRequest._();
  @$core.override
  ListFriendRequestsRequest createEmptyInstance() =>
      ListFriendRequestsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendRequestsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendRequestsRequest>(
          ListFriendRequestsRequest.$_createMessage);
  static ListFriendRequestsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  FriendRequestDirection get direction => $_getN(0);
  @$pb.TagNumber(1)
  set direction(FriendRequestDirection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDirection() => $_has(0);
  @$pb.TagNumber(1)
  void clearDirection() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListFriendRequestsResponse extends $pb.GeneratedMessage {
  factory ListFriendRequestsResponse({
    $core.Iterable<FriendRequest>? requests,
    $0.PageInfo? page,
    $core.int? incomingCount,
  }) {
    final result = ListFriendRequestsResponse._();
    if (requests != null) result.requests.addAll(requests);
    if (page != null) result.page = page;
    if (incomingCount != null) result.incomingCount = incomingCount;
    return result;
  }

  ListFriendRequestsResponse._();

  factory ListFriendRequestsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendRequestsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendRequestsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendRequestsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendRequestsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFriendRequestsResponse.$_createMessage)
    ..pPM<FriendRequest>(1, _omitFieldNames ? '' : 'requests',
        subBuilder: FriendRequest.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'incomingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendRequestsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendRequestsResponse copyWith(
          void Function(ListFriendRequestsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendRequestsResponse))
          as ListFriendRequestsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendRequestsResponse() / ListFriendRequestsResponse.new instead')
  static ListFriendRequestsResponse create() => ListFriendRequestsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendRequestsResponse._();
  @$core.override
  ListFriendRequestsResponse createEmptyInstance() =>
      ListFriendRequestsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendRequestsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendRequestsResponse>(
          ListFriendRequestsResponse.$_createMessage);
  static ListFriendRequestsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FriendRequest> get requests => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get incomingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set incomingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIncomingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearIncomingCount() => $_clearField(3);
}

class Friend extends $pb.GeneratedMessage {
  factory Friend({
    $0.UserSummary? user,
    $1.Timestamp? friendsSince,
    $core.String? nickname,
    $core.bool? favorite,
    $core.int? bestFriendRank,
    $core.bool? muted,
    $2.Status? status,
    $core.bool? online,
    $1.Timestamp? lastSeenAt,
  }) {
    final result = Friend._();
    if (user != null) result.user = user;
    if (friendsSince != null) result.friendsSince = friendsSince;
    if (nickname != null) result.nickname = nickname;
    if (favorite != null) result.favorite = favorite;
    if (bestFriendRank != null) result.bestFriendRank = bestFriendRank;
    if (muted != null) result.muted = muted;
    if (status != null) result.status = status;
    if (online != null) result.online = online;
    if (lastSeenAt != null) result.lastSeenAt = lastSeenAt;
    return result;
  }

  Friend._();

  factory Friend.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Friend()..mergeFromBuffer(data, registry);
  factory Friend.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Friend()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Friend',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Friend.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'friendsSince',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'nickname')
    ..aOB(4, _omitFieldNames ? '' : 'favorite')
    ..aI(5, _omitFieldNames ? '' : 'bestFriendRank')
    ..aOB(6, _omitFieldNames ? '' : 'muted')
    ..aOM<$2.Status>(7, _omitFieldNames ? '' : 'status',
        subBuilder: $2.Status.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'online')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'lastSeenAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Friend clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Friend copyWith(void Function(Friend) updates) =>
      super.copyWith((message) => updates(message as Friend)) as Friend;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Friend() / Friend.new instead')
  static Friend create() => Friend._();
  static $pb.GeneratedMessage $_createMessage() => Friend._();
  @$core.override
  Friend createEmptyInstance() => Friend._();
  @$core.pragma('dart2js:noInline')
  static Friend getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Friend>(Friend.$_createMessage);
  static Friend? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get friendsSince => $_getN(1);
  @$pb.TagNumber(2)
  set friendsSince($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFriendsSince() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriendsSince() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureFriendsSince() => $_ensure(1);

  /// Private nickname set by the caller.
  @$pb.TagNumber(3)
  $core.String get nickname => $_getSZ(2);
  @$pb.TagNumber(3)
  set nickname($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNickname() => $_has(2);
  @$pb.TagNumber(3)
  void clearNickname() => $_clearField(3);

  /// Manually starred.
  @$pb.TagNumber(4)
  $core.bool get favorite => $_getBF(3);
  @$pb.TagNumber(4)
  set favorite($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasFavorite() => $_has(3);
  @$pb.TagNumber(4)
  void clearFavorite() => $_clearField(4);

  /// Rank among best friends (1 = closest); 0 when not a best friend.
  @$pb.TagNumber(5)
  $core.int get bestFriendRank => $_getIZ(4);
  @$pb.TagNumber(5)
  set bestFriendRank($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBestFriendRank() => $_has(4);
  @$pb.TagNumber(5)
  void clearBestFriendRank() => $_clearField(5);

  /// Muted friends do not trigger notifications.
  @$pb.TagNumber(6)
  $core.bool get muted => $_getBF(5);
  @$pb.TagNumber(6)
  set muted($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMuted() => $_has(5);
  @$pb.TagNumber(6)
  void clearMuted() => $_clearField(6);

  @$pb.TagNumber(7)
  $2.Status get status => $_getN(6);
  @$pb.TagNumber(7)
  set status($2.Status value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStatus() => $_has(6);
  @$pb.TagNumber(7)
  void clearStatus() => $_clearField(7);
  @$pb.TagNumber(7)
  $2.Status ensureStatus() => $_ensure(6);

  /// The friend has the app open right now. Always false when they do not
  /// share their online status. Later changes arrive as
  /// tokuly.realtime.v1.PresenceEvent.
  @$pb.TagNumber(8)
  $core.bool get online => $_getBF(7);
  @$pb.TagNumber(8)
  set online($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasOnline() => $_has(7);
  @$pb.TagNumber(8)
  void clearOnline() => $_clearField(8);

  /// When the friend was last online; unset when unknown or not shared.
  @$pb.TagNumber(9)
  $1.Timestamp get lastSeenAt => $_getN(8);
  @$pb.TagNumber(9)
  set lastSeenAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasLastSeenAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearLastSeenAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureLastSeenAt() => $_ensure(8);
}

class ListFriendsRequest extends $pb.GeneratedMessage {
  factory ListFriendsRequest({
    $core.String? userId,
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = ListFriendsRequest._();
    if (userId != null) result.userId = userId;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListFriendsRequest._();

  factory ListFriendsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFriendsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsRequest copyWith(void Function(ListFriendsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendsRequest))
          as ListFriendsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFriendsRequest() / ListFriendsRequest.new instead')
  static ListFriendsRequest create() => ListFriendsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFriendsRequest._();
  @$core.override
  ListFriendsRequest createEmptyInstance() => ListFriendsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsRequest>(
          ListFriendsRequest.$_createMessage);
  static ListFriendsRequest? _defaultInstance;

  /// Empty = the caller.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Optional name/handle filter.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListFriendsResponse extends $pb.GeneratedMessage {
  factory ListFriendsResponse({
    $core.Iterable<Friend>? friends,
    $0.PageInfo? page,
    $core.int? total,
  }) {
    final result = ListFriendsResponse._();
    if (friends != null) result.friends.addAll(friends);
    if (page != null) result.page = page;
    if (total != null) result.total = total;
    return result;
  }

  ListFriendsResponse._();

  factory ListFriendsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFriendsResponse.$_createMessage)
    ..pPM<Friend>(1, _omitFieldNames ? '' : 'friends',
        subBuilder: Friend.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'total')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsResponse copyWith(void Function(ListFriendsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFriendsResponse))
          as ListFriendsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListFriendsResponse() / ListFriendsResponse.new instead')
  static ListFriendsResponse create() => ListFriendsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFriendsResponse._();
  @$core.override
  ListFriendsResponse createEmptyInstance() => ListFriendsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsResponse>(
          ListFriendsResponse.$_createMessage);
  static ListFriendsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Friend> get friends => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get total => $_getIZ(2);
  @$pb.TagNumber(3)
  set total($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotal() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotal() => $_clearField(3);
}

class RemoveFriendRequest extends $pb.GeneratedMessage {
  factory RemoveFriendRequest({
    $core.String? userId,
  }) {
    final result = RemoveFriendRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveFriendRequest._();

  factory RemoveFriendRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFriendRequest()..mergeFromBuffer(data, registry);
  factory RemoveFriendRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFriendRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveFriendRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveFriendRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFriendRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFriendRequest copyWith(void Function(RemoveFriendRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveFriendRequest))
          as RemoveFriendRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RemoveFriendRequest() / RemoveFriendRequest.new instead')
  static RemoveFriendRequest create() => RemoveFriendRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveFriendRequest._();
  @$core.override
  RemoveFriendRequest createEmptyInstance() => RemoveFriendRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveFriendRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveFriendRequest>(
          RemoveFriendRequest.$_createMessage);
  static RemoveFriendRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class RemoveFriendResponse extends $pb.GeneratedMessage {
  factory RemoveFriendResponse() => RemoveFriendResponse._();

  RemoveFriendResponse._();

  factory RemoveFriendResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFriendResponse()..mergeFromBuffer(data, registry);
  factory RemoveFriendResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFriendResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveFriendResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveFriendResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFriendResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFriendResponse copyWith(void Function(RemoveFriendResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveFriendResponse))
          as RemoveFriendResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveFriendResponse() / RemoveFriendResponse.new instead')
  static RemoveFriendResponse create() => RemoveFriendResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveFriendResponse._();
  @$core.override
  RemoveFriendResponse createEmptyInstance() => RemoveFriendResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveFriendResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveFriendResponse>(
          RemoveFriendResponse.$_createMessage);
  static RemoveFriendResponse? _defaultInstance;
}

class GetFriendshipRequest extends $pb.GeneratedMessage {
  factory GetFriendshipRequest({
    $core.String? userId,
  }) {
    final result = GetFriendshipRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetFriendshipRequest._();

  factory GetFriendshipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendshipRequest()..mergeFromBuffer(data, registry);
  factory GetFriendshipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendshipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendshipRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFriendshipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendshipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendshipRequest copyWith(void Function(GetFriendshipRequest) updates) =>
      super.copyWith((message) => updates(message as GetFriendshipRequest))
          as GetFriendshipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendshipRequest() / GetFriendshipRequest.new instead')
  static GetFriendshipRequest create() => GetFriendshipRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFriendshipRequest._();
  @$core.override
  GetFriendshipRequest createEmptyInstance() => GetFriendshipRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFriendshipRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendshipRequest>(
          GetFriendshipRequest.$_createMessage);
  static GetFriendshipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetFriendshipResponse extends $pb.GeneratedMessage {
  factory GetFriendshipResponse({
    Friendship? friendship,
  }) {
    final result = GetFriendshipResponse._();
    if (friendship != null) result.friendship = friendship;
    return result;
  }

  GetFriendshipResponse._();

  factory GetFriendshipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendshipResponse()..mergeFromBuffer(data, registry);
  factory GetFriendshipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendshipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendshipResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFriendshipResponse.$_createMessage)
    ..aOM<Friendship>(1, _omitFieldNames ? '' : 'friendship',
        subBuilder: Friendship.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendshipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendshipResponse copyWith(
          void Function(GetFriendshipResponse) updates) =>
      super.copyWith((message) => updates(message as GetFriendshipResponse))
          as GetFriendshipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendshipResponse() / GetFriendshipResponse.new instead')
  static GetFriendshipResponse create() => GetFriendshipResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFriendshipResponse._();
  @$core.override
  GetFriendshipResponse createEmptyInstance() => GetFriendshipResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFriendshipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendshipResponse>(
          GetFriendshipResponse.$_createMessage);
  static GetFriendshipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Friendship get friendship => $_getN(0);
  @$pb.TagNumber(1)
  set friendship(Friendship value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriendship() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriendship() => $_clearField(1);
  @$pb.TagNumber(1)
  Friendship ensureFriendship() => $_ensure(0);
}

/// Shared history between the caller and a friend.
class Friendship extends $pb.GeneratedMessage {
  factory Friendship({
    Friend? friend,
    FriendSource? source,
    $core.int? bumpCount,
    $1.Timestamp? lastBumpAt,
    $fixnum.Int64? timeTogetherSeconds,
    $core.int? nightsTogether,
    $core.int? streakWeeks,
    $core.Iterable<$core.String>? titles,
    $core.int? mutualFriendCount,
    $core.int? interactionScore,
  }) {
    final result = Friendship._();
    if (friend != null) result.friend = friend;
    if (source != null) result.source = source;
    if (bumpCount != null) result.bumpCount = bumpCount;
    if (lastBumpAt != null) result.lastBumpAt = lastBumpAt;
    if (timeTogetherSeconds != null)
      result.timeTogetherSeconds = timeTogetherSeconds;
    if (nightsTogether != null) result.nightsTogether = nightsTogether;
    if (streakWeeks != null) result.streakWeeks = streakWeeks;
    if (titles != null) result.titles.addAll(titles);
    if (mutualFriendCount != null) result.mutualFriendCount = mutualFriendCount;
    if (interactionScore != null) result.interactionScore = interactionScore;
    return result;
  }

  Friendship._();

  factory Friendship.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Friendship()..mergeFromBuffer(data, registry);
  factory Friendship.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Friendship()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Friendship',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Friendship.$_createMessage)
    ..aOM<Friend>(1, _omitFieldNames ? '' : 'friend',
        subBuilder: Friend.$_createMessage)
    ..aE<FriendSource>(2, _omitFieldNames ? '' : 'source',
        enumValues: FriendSource.values)
    ..aI(3, _omitFieldNames ? '' : 'bumpCount')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'lastBumpAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'timeTogetherSeconds')
    ..aI(6, _omitFieldNames ? '' : 'nightsTogether')
    ..aI(7, _omitFieldNames ? '' : 'streakWeeks')
    ..pPS(8, _omitFieldNames ? '' : 'titles')
    ..aI(9, _omitFieldNames ? '' : 'mutualFriendCount')
    ..aI(10, _omitFieldNames ? '' : 'interactionScore')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Friendship clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Friendship copyWith(void Function(Friendship) updates) =>
      super.copyWith((message) => updates(message as Friendship)) as Friendship;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Friendship() / Friendship.new instead')
  static Friendship create() => Friendship._();
  static $pb.GeneratedMessage $_createMessage() => Friendship._();
  @$core.override
  Friendship createEmptyInstance() => Friendship._();
  @$core.pragma('dart2js:noInline')
  static Friendship getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Friendship>(Friendship.$_createMessage);
  static Friendship? _defaultInstance;

  @$pb.TagNumber(1)
  Friend get friend => $_getN(0);
  @$pb.TagNumber(1)
  set friend(Friend value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriend() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriend() => $_clearField(1);
  @$pb.TagNumber(1)
  Friend ensureFriend() => $_ensure(0);

  @$pb.TagNumber(2)
  FriendSource get source => $_getN(1);
  @$pb.TagNumber(2)
  set source(FriendSource value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get bumpCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set bumpCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBumpCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearBumpCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get lastBumpAt => $_getN(3);
  @$pb.TagNumber(4)
  set lastBumpAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLastBumpAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLastBumpAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLastBumpAt() => $_ensure(3);

  /// Total time physically spent together.
  @$pb.TagNumber(5)
  $fixnum.Int64 get timeTogetherSeconds => $_getI64(4);
  @$pb.TagNumber(5)
  set timeTogetherSeconds($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTimeTogetherSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimeTogetherSeconds() => $_clearField(5);

  /// Number of nights spent at the same place.
  @$pb.TagNumber(6)
  $core.int get nightsTogether => $_getIZ(5);
  @$pb.TagNumber(6)
  set nightsTogether($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNightsTogether() => $_has(5);
  @$pb.TagNumber(6)
  void clearNightsTogether() => $_clearField(6);

  /// Consecutive weeks with interaction (the best-friend counter).
  @$pb.TagNumber(7)
  $core.int get streakWeeks => $_getIZ(6);
  @$pb.TagNumber(7)
  set streakWeeks($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasStreakWeeks() => $_has(6);
  @$pb.TagNumber(7)
  void clearStreakWeeks() => $_clearField(7);

  /// Relationship titles such as "MUTUAL_LOVE" (each other's top time-together)
  /// and "PARTY_PEOPLE" (frequent night meetups). The full set:
  /// BFF (each other's closest friend), MUTUAL_LOVE, PARTY_PEOPLE,
  /// BUMP_BUDDIES (5+ bumps in 30 days), CHATTERBOX (200+ messages and stamps
  /// in 30 days), ON_FIRE (streak of 4+ weeks), NEW_FRIENDS (first week).
  @$pb.TagNumber(8)
  $pb.PbList<$core.String> get titles => $_getList(7);

  /// 0 unless the friend's friend list is visible to the caller.
  @$pb.TagNumber(9)
  $core.int get mutualFriendCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set mutualFriendCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMutualFriendCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearMutualFriendCount() => $_clearField(9);

  /// Messages + stamps exchanged in the last 30 days.
  @$pb.TagNumber(10)
  $core.int get interactionScore => $_getIZ(9);
  @$pb.TagNumber(10)
  set interactionScore($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasInteractionScore() => $_has(9);
  @$pb.TagNumber(10)
  void clearInteractionScore() => $_clearField(10);
}

class UpdateFriendPrefsRequest extends $pb.GeneratedMessage {
  factory UpdateFriendPrefsRequest({
    $core.String? userId,
    $core.String? nickname,
    $core.bool? favorite,
    $core.bool? muted,
  }) {
    final result = UpdateFriendPrefsRequest._();
    if (userId != null) result.userId = userId;
    if (nickname != null) result.nickname = nickname;
    if (favorite != null) result.favorite = favorite;
    if (muted != null) result.muted = muted;
    return result;
  }

  UpdateFriendPrefsRequest._();

  factory UpdateFriendPrefsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFriendPrefsRequest()..mergeFromBuffer(data, registry);
  factory UpdateFriendPrefsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFriendPrefsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFriendPrefsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFriendPrefsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'nickname')
    ..aOB(3, _omitFieldNames ? '' : 'favorite')
    ..aOB(4, _omitFieldNames ? '' : 'muted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFriendPrefsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFriendPrefsRequest copyWith(
          void Function(UpdateFriendPrefsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateFriendPrefsRequest))
          as UpdateFriendPrefsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFriendPrefsRequest() / UpdateFriendPrefsRequest.new instead')
  static UpdateFriendPrefsRequest create() => UpdateFriendPrefsRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateFriendPrefsRequest._();
  @$core.override
  UpdateFriendPrefsRequest createEmptyInstance() =>
      UpdateFriendPrefsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateFriendPrefsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFriendPrefsRequest>(
          UpdateFriendPrefsRequest.$_createMessage);
  static UpdateFriendPrefsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get nickname => $_getSZ(1);
  @$pb.TagNumber(2)
  set nickname($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNickname() => $_has(1);
  @$pb.TagNumber(2)
  void clearNickname() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get favorite => $_getBF(2);
  @$pb.TagNumber(3)
  set favorite($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFavorite() => $_has(2);
  @$pb.TagNumber(3)
  void clearFavorite() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get muted => $_getBF(3);
  @$pb.TagNumber(4)
  set muted($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMuted() => $_has(3);
  @$pb.TagNumber(4)
  void clearMuted() => $_clearField(4);
}

class UpdateFriendPrefsResponse extends $pb.GeneratedMessage {
  factory UpdateFriendPrefsResponse({
    Friend? friend,
  }) {
    final result = UpdateFriendPrefsResponse._();
    if (friend != null) result.friend = friend;
    return result;
  }

  UpdateFriendPrefsResponse._();

  factory UpdateFriendPrefsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFriendPrefsResponse()..mergeFromBuffer(data, registry);
  factory UpdateFriendPrefsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFriendPrefsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFriendPrefsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFriendPrefsResponse.$_createMessage)
    ..aOM<Friend>(1, _omitFieldNames ? '' : 'friend',
        subBuilder: Friend.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFriendPrefsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFriendPrefsResponse copyWith(
          void Function(UpdateFriendPrefsResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateFriendPrefsResponse))
          as UpdateFriendPrefsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFriendPrefsResponse() / UpdateFriendPrefsResponse.new instead')
  static UpdateFriendPrefsResponse create() => UpdateFriendPrefsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFriendPrefsResponse._();
  @$core.override
  UpdateFriendPrefsResponse createEmptyInstance() =>
      UpdateFriendPrefsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateFriendPrefsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFriendPrefsResponse>(
          UpdateFriendPrefsResponse.$_createMessage);
  static UpdateFriendPrefsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Friend get friend => $_getN(0);
  @$pb.TagNumber(1)
  set friend(Friend value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriend() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriend() => $_clearField(1);
  @$pb.TagNumber(1)
  Friend ensureFriend() => $_ensure(0);
}

class ListBestFriendsRequest extends $pb.GeneratedMessage {
  factory ListBestFriendsRequest({
    $core.String? userId,
  }) {
    final result = ListBestFriendsRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListBestFriendsRequest._();

  factory ListBestFriendsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBestFriendsRequest()..mergeFromBuffer(data, registry);
  factory ListBestFriendsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBestFriendsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBestFriendsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBestFriendsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBestFriendsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBestFriendsRequest copyWith(
          void Function(ListBestFriendsRequest) updates) =>
      super.copyWith((message) => updates(message as ListBestFriendsRequest))
          as ListBestFriendsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBestFriendsRequest() / ListBestFriendsRequest.new instead')
  static ListBestFriendsRequest create() => ListBestFriendsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBestFriendsRequest._();
  @$core.override
  ListBestFriendsRequest createEmptyInstance() => ListBestFriendsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBestFriendsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBestFriendsRequest>(
          ListBestFriendsRequest.$_createMessage);
  static ListBestFriendsRequest? _defaultInstance;

  /// Empty = the caller. Other users' best friends are visible to their
  /// friends, within the owner's friend list privacy.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListBestFriendsResponse extends $pb.GeneratedMessage {
  factory ListBestFriendsResponse({
    $core.Iterable<Friend>? friends,
  }) {
    final result = ListBestFriendsResponse._();
    if (friends != null) result.friends.addAll(friends);
    return result;
  }

  ListBestFriendsResponse._();

  factory ListBestFriendsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBestFriendsResponse()..mergeFromBuffer(data, registry);
  factory ListBestFriendsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBestFriendsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBestFriendsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBestFriendsResponse.$_createMessage)
    ..pPM<Friend>(1, _omitFieldNames ? '' : 'friends',
        subBuilder: Friend.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBestFriendsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBestFriendsResponse copyWith(
          void Function(ListBestFriendsResponse) updates) =>
      super.copyWith((message) => updates(message as ListBestFriendsResponse))
          as ListBestFriendsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBestFriendsResponse() / ListBestFriendsResponse.new instead')
  static ListBestFriendsResponse create() => ListBestFriendsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBestFriendsResponse._();
  @$core.override
  ListBestFriendsResponse createEmptyInstance() => ListBestFriendsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBestFriendsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBestFriendsResponse>(
          ListBestFriendsResponse.$_createMessage);
  static ListBestFriendsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Friend> get friends => $_getList(0);
}

class Suggestion extends $pb.GeneratedMessage {
  factory Suggestion({
    $0.UserSummary? user,
    $core.String? reason,
    $core.int? mutualFriendCount,
    $core.Iterable<$0.UserSummary>? mutualFriends,
  }) {
    final result = Suggestion._();
    if (user != null) result.user = user;
    if (reason != null) result.reason = reason;
    if (mutualFriendCount != null) result.mutualFriendCount = mutualFriendCount;
    if (mutualFriends != null) result.mutualFriends.addAll(mutualFriends);
    return result;
  }

  Suggestion._();

  factory Suggestion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Suggestion()..mergeFromBuffer(data, registry);
  factory Suggestion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Suggestion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Suggestion',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Suggestion.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aI(3, _omitFieldNames ? '' : 'mutualFriendCount')
    ..pPM<$0.UserSummary>(4, _omitFieldNames ? '' : 'mutualFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Suggestion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Suggestion copyWith(void Function(Suggestion) updates) =>
      super.copyWith((message) => updates(message as Suggestion)) as Suggestion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Suggestion() / Suggestion.new instead')
  static Suggestion create() => Suggestion._();
  static $pb.GeneratedMessage $_createMessage() => Suggestion._();
  @$core.override
  Suggestion createEmptyInstance() => Suggestion._();
  @$core.pragma('dart2js:noInline')
  static Suggestion getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Suggestion>(Suggestion.$_createMessage);
  static Suggestion? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  /// FRIEND_OF_FRIEND | CONTACT | INVITED_BY (they invited the caller) |
  /// INVITED (they joined through the caller's invite) | SAME_SCHOOL |
  /// NEARBY_OFTEN
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// Both empty unless the suggested user's friend list is visible to the
  /// caller.
  @$pb.TagNumber(3)
  $core.int get mutualFriendCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set mutualFriendCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMutualFriendCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMutualFriendCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<$0.UserSummary> get mutualFriends => $_getList(3);
}

class ListSuggestionsRequest extends $pb.GeneratedMessage {
  factory ListSuggestionsRequest({
    $core.int? limit,
  }) {
    final result = ListSuggestionsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListSuggestionsRequest._();

  factory ListSuggestionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSuggestionsRequest()..mergeFromBuffer(data, registry);
  factory ListSuggestionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSuggestionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSuggestionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListSuggestionsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSuggestionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSuggestionsRequest copyWith(
          void Function(ListSuggestionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSuggestionsRequest))
          as ListSuggestionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSuggestionsRequest() / ListSuggestionsRequest.new instead')
  static ListSuggestionsRequest create() => ListSuggestionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSuggestionsRequest._();
  @$core.override
  ListSuggestionsRequest createEmptyInstance() => ListSuggestionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSuggestionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSuggestionsRequest>(
          ListSuggestionsRequest.$_createMessage);
  static ListSuggestionsRequest? _defaultInstance;

  /// 0 = 20; at most 50.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListSuggestionsResponse extends $pb.GeneratedMessage {
  factory ListSuggestionsResponse({
    $core.Iterable<Suggestion>? suggestions,
  }) {
    final result = ListSuggestionsResponse._();
    if (suggestions != null) result.suggestions.addAll(suggestions);
    return result;
  }

  ListSuggestionsResponse._();

  factory ListSuggestionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSuggestionsResponse()..mergeFromBuffer(data, registry);
  factory ListSuggestionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSuggestionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSuggestionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListSuggestionsResponse.$_createMessage)
    ..pPM<Suggestion>(1, _omitFieldNames ? '' : 'suggestions',
        subBuilder: Suggestion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSuggestionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSuggestionsResponse copyWith(
          void Function(ListSuggestionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSuggestionsResponse))
          as ListSuggestionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSuggestionsResponse() / ListSuggestionsResponse.new instead')
  static ListSuggestionsResponse create() => ListSuggestionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSuggestionsResponse._();
  @$core.override
  ListSuggestionsResponse createEmptyInstance() => ListSuggestionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSuggestionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSuggestionsResponse>(
          ListSuggestionsResponse.$_createMessage);
  static ListSuggestionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Suggestion> get suggestions => $_getList(0);
}

class DismissSuggestionRequest extends $pb.GeneratedMessage {
  factory DismissSuggestionRequest({
    $core.String? userId,
  }) {
    final result = DismissSuggestionRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  DismissSuggestionRequest._();

  factory DismissSuggestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissSuggestionRequest()..mergeFromBuffer(data, registry);
  factory DismissSuggestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissSuggestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissSuggestionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DismissSuggestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissSuggestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissSuggestionRequest copyWith(
          void Function(DismissSuggestionRequest) updates) =>
      super.copyWith((message) => updates(message as DismissSuggestionRequest))
          as DismissSuggestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissSuggestionRequest() / DismissSuggestionRequest.new instead')
  static DismissSuggestionRequest create() => DismissSuggestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => DismissSuggestionRequest._();
  @$core.override
  DismissSuggestionRequest createEmptyInstance() =>
      DismissSuggestionRequest._();
  @$core.pragma('dart2js:noInline')
  static DismissSuggestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissSuggestionRequest>(
          DismissSuggestionRequest.$_createMessage);
  static DismissSuggestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class DismissSuggestionResponse extends $pb.GeneratedMessage {
  factory DismissSuggestionResponse() => DismissSuggestionResponse._();

  DismissSuggestionResponse._();

  factory DismissSuggestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissSuggestionResponse()..mergeFromBuffer(data, registry);
  factory DismissSuggestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissSuggestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissSuggestionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DismissSuggestionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissSuggestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissSuggestionResponse copyWith(
          void Function(DismissSuggestionResponse) updates) =>
      super.copyWith((message) => updates(message as DismissSuggestionResponse))
          as DismissSuggestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissSuggestionResponse() / DismissSuggestionResponse.new instead')
  static DismissSuggestionResponse create() => DismissSuggestionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DismissSuggestionResponse._();
  @$core.override
  DismissSuggestionResponse createEmptyInstance() =>
      DismissSuggestionResponse._();
  @$core.pragma('dart2js:noInline')
  static DismissSuggestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissSuggestionResponse>(
          DismissSuggestionResponse.$_createMessage);
  static DismissSuggestionResponse? _defaultInstance;
}

class MatchContactsRequest extends $pb.GeneratedMessage {
  factory MatchContactsRequest({
    $core.Iterable<$core.String>? contactHashes,
  }) {
    final result = MatchContactsRequest._();
    if (contactHashes != null) result.contactHashes.addAll(contactHashes);
    return result;
  }

  MatchContactsRequest._();

  factory MatchContactsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MatchContactsRequest()..mergeFromBuffer(data, registry);
  factory MatchContactsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MatchContactsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MatchContactsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: MatchContactsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'contactHashes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MatchContactsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MatchContactsRequest copyWith(void Function(MatchContactsRequest) updates) =>
      super.copyWith((message) => updates(message as MatchContactsRequest))
          as MatchContactsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MatchContactsRequest() / MatchContactsRequest.new instead')
  static MatchContactsRequest create() => MatchContactsRequest._();
  static $pb.GeneratedMessage $_createMessage() => MatchContactsRequest._();
  @$core.override
  MatchContactsRequest createEmptyInstance() => MatchContactsRequest._();
  @$core.pragma('dart2js:noInline')
  static MatchContactsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MatchContactsRequest>(
          MatchContactsRequest.$_createMessage);
  static MatchContactsRequest? _defaultInstance;

  /// SHA-256 (hex) of normalized E.164 phone numbers or lowercased emails.
  /// Accounts are matched by verified email; phone hashes are accepted so
  /// clients can send the whole address book, but never match.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get contactHashes => $_getList(0);
}

class MatchContactsResponse extends $pb.GeneratedMessage {
  factory MatchContactsResponse({
    $core.Iterable<ContactMatch>? matches,
  }) {
    final result = MatchContactsResponse._();
    if (matches != null) result.matches.addAll(matches);
    return result;
  }

  MatchContactsResponse._();

  factory MatchContactsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MatchContactsResponse()..mergeFromBuffer(data, registry);
  factory MatchContactsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MatchContactsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MatchContactsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: MatchContactsResponse.$_createMessage)
    ..pPM<ContactMatch>(1, _omitFieldNames ? '' : 'matches',
        subBuilder: ContactMatch.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MatchContactsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MatchContactsResponse copyWith(
          void Function(MatchContactsResponse) updates) =>
      super.copyWith((message) => updates(message as MatchContactsResponse))
          as MatchContactsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MatchContactsResponse() / MatchContactsResponse.new instead')
  static MatchContactsResponse create() => MatchContactsResponse._();
  static $pb.GeneratedMessage $_createMessage() => MatchContactsResponse._();
  @$core.override
  MatchContactsResponse createEmptyInstance() => MatchContactsResponse._();
  @$core.pragma('dart2js:noInline')
  static MatchContactsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MatchContactsResponse>(
          MatchContactsResponse.$_createMessage);
  static MatchContactsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ContactMatch> get matches => $_getList(0);
}

class ContactMatch extends $pb.GeneratedMessage {
  factory ContactMatch({
    $core.String? contactHash,
    $0.UserSummary? user,
    $2.Relationship? relationship,
  }) {
    final result = ContactMatch._();
    if (contactHash != null) result.contactHash = contactHash;
    if (user != null) result.user = user;
    if (relationship != null) result.relationship = relationship;
    return result;
  }

  ContactMatch._();

  factory ContactMatch.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContactMatch()..mergeFromBuffer(data, registry);
  factory ContactMatch.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContactMatch()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ContactMatch',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ContactMatch.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'contactHash')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<$2.Relationship>(3, _omitFieldNames ? '' : 'relationship',
        enumValues: $2.Relationship.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContactMatch clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContactMatch copyWith(void Function(ContactMatch) updates) =>
      super.copyWith((message) => updates(message as ContactMatch))
          as ContactMatch;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ContactMatch() / ContactMatch.new instead')
  static ContactMatch create() => ContactMatch._();
  static $pb.GeneratedMessage $_createMessage() => ContactMatch._();
  @$core.override
  ContactMatch createEmptyInstance() => ContactMatch._();
  @$core.pragma('dart2js:noInline')
  static ContactMatch getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ContactMatch>(
          ContactMatch.$_createMessage);
  static ContactMatch? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get contactHash => $_getSZ(0);
  @$pb.TagNumber(1)
  set contactHash($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasContactHash() => $_has(0);
  @$pb.TagNumber(1)
  void clearContactHash() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  $2.Relationship get relationship => $_getN(2);
  @$pb.TagNumber(3)
  set relationship($2.Relationship value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRelationship() => $_has(2);
  @$pb.TagNumber(3)
  void clearRelationship() => $_clearField(3);
}

class BlockUserRequest extends $pb.GeneratedMessage {
  factory BlockUserRequest({
    $core.String? userId,
  }) {
    final result = BlockUserRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  BlockUserRequest._();

  factory BlockUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockUserRequest()..mergeFromBuffer(data, registry);
  factory BlockUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BlockUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockUserRequest copyWith(void Function(BlockUserRequest) updates) =>
      super.copyWith((message) => updates(message as BlockUserRequest))
          as BlockUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BlockUserRequest() / BlockUserRequest.new instead')
  static BlockUserRequest create() => BlockUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => BlockUserRequest._();
  @$core.override
  BlockUserRequest createEmptyInstance() => BlockUserRequest._();
  @$core.pragma('dart2js:noInline')
  static BlockUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BlockUserRequest>(
          BlockUserRequest.$_createMessage);
  static BlockUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class BlockUserResponse extends $pb.GeneratedMessage {
  factory BlockUserResponse() => BlockUserResponse._();

  BlockUserResponse._();

  factory BlockUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockUserResponse()..mergeFromBuffer(data, registry);
  factory BlockUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BlockUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockUserResponse copyWith(void Function(BlockUserResponse) updates) =>
      super.copyWith((message) => updates(message as BlockUserResponse))
          as BlockUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BlockUserResponse() / BlockUserResponse.new instead')
  static BlockUserResponse create() => BlockUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => BlockUserResponse._();
  @$core.override
  BlockUserResponse createEmptyInstance() => BlockUserResponse._();
  @$core.pragma('dart2js:noInline')
  static BlockUserResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BlockUserResponse>(
          BlockUserResponse.$_createMessage);
  static BlockUserResponse? _defaultInstance;
}

class UnblockUserRequest extends $pb.GeneratedMessage {
  factory UnblockUserRequest({
    $core.String? userId,
  }) {
    final result = UnblockUserRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  UnblockUserRequest._();

  factory UnblockUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockUserRequest()..mergeFromBuffer(data, registry);
  factory UnblockUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UnblockUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockUserRequest copyWith(void Function(UnblockUserRequest) updates) =>
      super.copyWith((message) => updates(message as UnblockUserRequest))
          as UnblockUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnblockUserRequest() / UnblockUserRequest.new instead')
  static UnblockUserRequest create() => UnblockUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnblockUserRequest._();
  @$core.override
  UnblockUserRequest createEmptyInstance() => UnblockUserRequest._();
  @$core.pragma('dart2js:noInline')
  static UnblockUserRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockUserRequest>(
          UnblockUserRequest.$_createMessage);
  static UnblockUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class UnblockUserResponse extends $pb.GeneratedMessage {
  factory UnblockUserResponse() => UnblockUserResponse._();

  UnblockUserResponse._();

  factory UnblockUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockUserResponse()..mergeFromBuffer(data, registry);
  factory UnblockUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UnblockUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockUserResponse copyWith(void Function(UnblockUserResponse) updates) =>
      super.copyWith((message) => updates(message as UnblockUserResponse))
          as UnblockUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnblockUserResponse() / UnblockUserResponse.new instead')
  static UnblockUserResponse create() => UnblockUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnblockUserResponse._();
  @$core.override
  UnblockUserResponse createEmptyInstance() => UnblockUserResponse._();
  @$core.pragma('dart2js:noInline')
  static UnblockUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockUserResponse>(
          UnblockUserResponse.$_createMessage);
  static UnblockUserResponse? _defaultInstance;
}

class ListBlockedUsersRequest extends $pb.GeneratedMessage {
  factory ListBlockedUsersRequest({
    $0.PageRequest? page,
  }) {
    final result = ListBlockedUsersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedUsersRequest._();

  factory ListBlockedUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedUsersRequest()..mergeFromBuffer(data, registry);
  factory ListBlockedUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedUsersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBlockedUsersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedUsersRequest copyWith(
          void Function(ListBlockedUsersRequest) updates) =>
      super.copyWith((message) => updates(message as ListBlockedUsersRequest))
          as ListBlockedUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedUsersRequest() / ListBlockedUsersRequest.new instead')
  static ListBlockedUsersRequest create() => ListBlockedUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBlockedUsersRequest._();
  @$core.override
  ListBlockedUsersRequest createEmptyInstance() => ListBlockedUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedUsersRequest>(
          ListBlockedUsersRequest.$_createMessage);
  static ListBlockedUsersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListBlockedUsersResponse extends $pb.GeneratedMessage {
  factory ListBlockedUsersResponse({
    $core.Iterable<$0.UserSummary>? users,
    $0.PageInfo? page,
  }) {
    final result = ListBlockedUsersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedUsersResponse._();

  factory ListBlockedUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedUsersResponse()..mergeFromBuffer(data, registry);
  factory ListBlockedUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedUsersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBlockedUsersResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedUsersResponse copyWith(
          void Function(ListBlockedUsersResponse) updates) =>
      super.copyWith((message) => updates(message as ListBlockedUsersResponse))
          as ListBlockedUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedUsersResponse() / ListBlockedUsersResponse.new instead')
  static ListBlockedUsersResponse create() => ListBlockedUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBlockedUsersResponse._();
  @$core.override
  ListBlockedUsersResponse createEmptyInstance() =>
      ListBlockedUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedUsersResponse>(
          ListBlockedUsersResponse.$_createMessage);
  static ListBlockedUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get users => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class Invite extends $pb.GeneratedMessage {
  factory Invite({
    $core.String? code,
    $core.String? url,
    $core.int? introCount,
  }) {
    final result = Invite._();
    if (code != null) result.code = code;
    if (url != null) result.url = url;
    if (introCount != null) result.introCount = introCount;
    return result;
  }

  Invite._();

  factory Invite.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Invite()..mergeFromBuffer(data, registry);
  factory Invite.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Invite()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Invite',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Invite.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..aI(3, _omitFieldNames ? '' : 'introCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Invite clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Invite copyWith(void Function(Invite) updates) =>
      super.copyWith((message) => updates(message as Invite)) as Invite;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Invite() / Invite.new instead')
  static Invite create() => Invite._();
  static $pb.GeneratedMessage $_createMessage() => Invite._();
  @$core.override
  Invite createEmptyInstance() => Invite._();
  @$core.pragma('dart2js:noInline')
  static Invite getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Invite>(Invite.$_createMessage);
  static Invite? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);

  /// Full URL, also what the QR code encodes.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get introCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set introCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIntroCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearIntroCount() => $_clearField(3);
}

class GetMyInviteRequest extends $pb.GeneratedMessage {
  factory GetMyInviteRequest() => GetMyInviteRequest._();

  GetMyInviteRequest._();

  factory GetMyInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyInviteRequest()..mergeFromBuffer(data, registry);
  factory GetMyInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMyInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetMyInviteRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyInviteRequest copyWith(void Function(GetMyInviteRequest) updates) =>
      super.copyWith((message) => updates(message as GetMyInviteRequest))
          as GetMyInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMyInviteRequest() / GetMyInviteRequest.new instead')
  static GetMyInviteRequest create() => GetMyInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMyInviteRequest._();
  @$core.override
  GetMyInviteRequest createEmptyInstance() => GetMyInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMyInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMyInviteRequest>(
          GetMyInviteRequest.$_createMessage);
  static GetMyInviteRequest? _defaultInstance;
}

class GetMyInviteResponse extends $pb.GeneratedMessage {
  factory GetMyInviteResponse({
    Invite? invite,
  }) {
    final result = GetMyInviteResponse._();
    if (invite != null) result.invite = invite;
    return result;
  }

  GetMyInviteResponse._();

  factory GetMyInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyInviteResponse()..mergeFromBuffer(data, registry);
  factory GetMyInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMyInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetMyInviteResponse.$_createMessage)
    ..aOM<Invite>(1, _omitFieldNames ? '' : 'invite',
        subBuilder: Invite.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyInviteResponse copyWith(void Function(GetMyInviteResponse) updates) =>
      super.copyWith((message) => updates(message as GetMyInviteResponse))
          as GetMyInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetMyInviteResponse() / GetMyInviteResponse.new instead')
  static GetMyInviteResponse create() => GetMyInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMyInviteResponse._();
  @$core.override
  GetMyInviteResponse createEmptyInstance() => GetMyInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMyInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMyInviteResponse>(
          GetMyInviteResponse.$_createMessage);
  static GetMyInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Invite get invite => $_getN(0);
  @$pb.TagNumber(1)
  set invite(Invite value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInvite() => $_has(0);
  @$pb.TagNumber(1)
  void clearInvite() => $_clearField(1);
  @$pb.TagNumber(1)
  Invite ensureInvite() => $_ensure(0);
}

class ResetMyInviteRequest extends $pb.GeneratedMessage {
  factory ResetMyInviteRequest() => ResetMyInviteRequest._();

  ResetMyInviteRequest._();

  factory ResetMyInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetMyInviteRequest()..mergeFromBuffer(data, registry);
  factory ResetMyInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetMyInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetMyInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ResetMyInviteRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetMyInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetMyInviteRequest copyWith(void Function(ResetMyInviteRequest) updates) =>
      super.copyWith((message) => updates(message as ResetMyInviteRequest))
          as ResetMyInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetMyInviteRequest() / ResetMyInviteRequest.new instead')
  static ResetMyInviteRequest create() => ResetMyInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResetMyInviteRequest._();
  @$core.override
  ResetMyInviteRequest createEmptyInstance() => ResetMyInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static ResetMyInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetMyInviteRequest>(
          ResetMyInviteRequest.$_createMessage);
  static ResetMyInviteRequest? _defaultInstance;
}

class ResetMyInviteResponse extends $pb.GeneratedMessage {
  factory ResetMyInviteResponse({
    Invite? invite,
  }) {
    final result = ResetMyInviteResponse._();
    if (invite != null) result.invite = invite;
    return result;
  }

  ResetMyInviteResponse._();

  factory ResetMyInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetMyInviteResponse()..mergeFromBuffer(data, registry);
  factory ResetMyInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetMyInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetMyInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ResetMyInviteResponse.$_createMessage)
    ..aOM<Invite>(1, _omitFieldNames ? '' : 'invite',
        subBuilder: Invite.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetMyInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetMyInviteResponse copyWith(
          void Function(ResetMyInviteResponse) updates) =>
      super.copyWith((message) => updates(message as ResetMyInviteResponse))
          as ResetMyInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetMyInviteResponse() / ResetMyInviteResponse.new instead')
  static ResetMyInviteResponse create() => ResetMyInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResetMyInviteResponse._();
  @$core.override
  ResetMyInviteResponse createEmptyInstance() => ResetMyInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static ResetMyInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetMyInviteResponse>(
          ResetMyInviteResponse.$_createMessage);
  static ResetMyInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Invite get invite => $_getN(0);
  @$pb.TagNumber(1)
  set invite(Invite value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInvite() => $_has(0);
  @$pb.TagNumber(1)
  void clearInvite() => $_clearField(1);
  @$pb.TagNumber(1)
  Invite ensureInvite() => $_ensure(0);
}

class ResolveInviteRequest extends $pb.GeneratedMessage {
  factory ResolveInviteRequest({
    $core.String? code,
  }) {
    final result = ResolveInviteRequest._();
    if (code != null) result.code = code;
    return result;
  }

  ResolveInviteRequest._();

  factory ResolveInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveInviteRequest()..mergeFromBuffer(data, registry);
  factory ResolveInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ResolveInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveInviteRequest copyWith(void Function(ResolveInviteRequest) updates) =>
      super.copyWith((message) => updates(message as ResolveInviteRequest))
          as ResolveInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResolveInviteRequest() / ResolveInviteRequest.new instead')
  static ResolveInviteRequest create() => ResolveInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResolveInviteRequest._();
  @$core.override
  ResolveInviteRequest createEmptyInstance() => ResolveInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static ResolveInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResolveInviteRequest>(
          ResolveInviteRequest.$_createMessage);
  static ResolveInviteRequest? _defaultInstance;

  /// The invite code, or the whole invite link.
  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);
}

class ResolveInviteResponse extends $pb.GeneratedMessage {
  factory ResolveInviteResponse({
    $0.UserSummary? inviter,
    $2.Relationship? relationship,
  }) {
    final result = ResolveInviteResponse._();
    if (inviter != null) result.inviter = inviter;
    if (relationship != null) result.relationship = relationship;
    return result;
  }

  ResolveInviteResponse._();

  factory ResolveInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveInviteResponse()..mergeFromBuffer(data, registry);
  factory ResolveInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ResolveInviteResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'inviter',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<$2.Relationship>(2, _omitFieldNames ? '' : 'relationship',
        enumValues: $2.Relationship.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveInviteResponse copyWith(
          void Function(ResolveInviteResponse) updates) =>
      super.copyWith((message) => updates(message as ResolveInviteResponse))
          as ResolveInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResolveInviteResponse() / ResolveInviteResponse.new instead')
  static ResolveInviteResponse create() => ResolveInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResolveInviteResponse._();
  @$core.override
  ResolveInviteResponse createEmptyInstance() => ResolveInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static ResolveInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResolveInviteResponse>(
          ResolveInviteResponse.$_createMessage);
  static ResolveInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get inviter => $_getN(0);
  @$pb.TagNumber(1)
  set inviter($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInviter() => $_has(0);
  @$pb.TagNumber(1)
  void clearInviter() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureInviter() => $_ensure(0);

  /// What the caller is to the inviter; UNSPECIFIED for anonymous callers.
  @$pb.TagNumber(2)
  $2.Relationship get relationship => $_getN(1);
  @$pb.TagNumber(2)
  set relationship($2.Relationship value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRelationship() => $_has(1);
  @$pb.TagNumber(2)
  void clearRelationship() => $_clearField(2);
}

class ListIntrosRequest extends $pb.GeneratedMessage {
  factory ListIntrosRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListIntrosRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListIntrosRequest._();

  factory ListIntrosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListIntrosRequest()..mergeFromBuffer(data, registry);
  factory ListIntrosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListIntrosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListIntrosRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListIntrosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListIntrosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListIntrosRequest copyWith(void Function(ListIntrosRequest) updates) =>
      super.copyWith((message) => updates(message as ListIntrosRequest))
          as ListIntrosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListIntrosRequest() / ListIntrosRequest.new instead')
  static ListIntrosRequest create() => ListIntrosRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListIntrosRequest._();
  @$core.override
  ListIntrosRequest createEmptyInstance() => ListIntrosRequest._();
  @$core.pragma('dart2js:noInline')
  static ListIntrosRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListIntrosRequest>(
          ListIntrosRequest.$_createMessage);
  static ListIntrosRequest? _defaultInstance;

  /// Empty = the caller.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListIntrosResponse extends $pb.GeneratedMessage {
  factory ListIntrosResponse({
    $core.Iterable<$0.UserSummary>? users,
    $0.PageInfo? page,
    $core.int? total,
  }) {
    final result = ListIntrosResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    if (total != null) result.total = total;
    return result;
  }

  ListIntrosResponse._();

  factory ListIntrosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListIntrosResponse()..mergeFromBuffer(data, registry);
  factory ListIntrosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListIntrosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListIntrosResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListIntrosResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'total')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListIntrosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListIntrosResponse copyWith(void Function(ListIntrosResponse) updates) =>
      super.copyWith((message) => updates(message as ListIntrosResponse))
          as ListIntrosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListIntrosResponse() / ListIntrosResponse.new instead')
  static ListIntrosResponse create() => ListIntrosResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListIntrosResponse._();
  @$core.override
  ListIntrosResponse createEmptyInstance() => ListIntrosResponse._();
  @$core.pragma('dart2js:noInline')
  static ListIntrosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListIntrosResponse>(
          ListIntrosResponse.$_createMessage);
  static ListIntrosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get users => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get total => $_getIZ(2);
  @$pb.TagNumber(3)
  set total($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotal() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotal() => $_clearField(3);
}

class DiscoverNearbyRequest extends $pb.GeneratedMessage {
  factory DiscoverNearbyRequest({
    $0.LatLng? location,
    $core.double? accuracyMeters,
  }) {
    final result = DiscoverNearbyRequest._();
    if (location != null) result.location = location;
    if (accuracyMeters != null) result.accuracyMeters = accuracyMeters;
    return result;
  }

  DiscoverNearbyRequest._();

  factory DiscoverNearbyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DiscoverNearbyRequest()..mergeFromBuffer(data, registry);
  factory DiscoverNearbyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DiscoverNearbyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DiscoverNearbyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DiscoverNearbyRequest.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(2, _omitFieldNames ? '' : 'accuracyMeters')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DiscoverNearbyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DiscoverNearbyRequest copyWith(
          void Function(DiscoverNearbyRequest) updates) =>
      super.copyWith((message) => updates(message as DiscoverNearbyRequest))
          as DiscoverNearbyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DiscoverNearbyRequest() / DiscoverNearbyRequest.new instead')
  static DiscoverNearbyRequest create() => DiscoverNearbyRequest._();
  static $pb.GeneratedMessage $_createMessage() => DiscoverNearbyRequest._();
  @$core.override
  DiscoverNearbyRequest createEmptyInstance() => DiscoverNearbyRequest._();
  @$core.pragma('dart2js:noInline')
  static DiscoverNearbyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DiscoverNearbyRequest>(
          DiscoverNearbyRequest.$_createMessage);
  static DiscoverNearbyRequest? _defaultInstance;

  /// Where the caller is. Never shown to other users; they only get a distance.
  @$pb.TagNumber(1)
  $0.LatLng get location => $_getN(0);
  @$pb.TagNumber(1)
  set location($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocation() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensureLocation() => $_ensure(0);

  /// Reported GPS accuracy; widens the search radius a little (capped).
  @$pb.TagNumber(2)
  $core.double get accuracyMeters => $_getN(1);
  @$pb.TagNumber(2)
  set accuracyMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccuracyMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccuracyMeters() => $_clearField(2);
}

class DiscoverNearbyResponse extends $pb.GeneratedMessage {
  factory DiscoverNearbyResponse({
    $core.Iterable<NearbyUser>? users,
  }) {
    final result = DiscoverNearbyResponse._();
    if (users != null) result.users.addAll(users);
    return result;
  }

  DiscoverNearbyResponse._();

  factory DiscoverNearbyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DiscoverNearbyResponse()..mergeFromBuffer(data, registry);
  factory DiscoverNearbyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DiscoverNearbyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DiscoverNearbyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DiscoverNearbyResponse.$_createMessage)
    ..pPM<NearbyUser>(1, _omitFieldNames ? '' : 'users',
        subBuilder: NearbyUser.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DiscoverNearbyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DiscoverNearbyResponse copyWith(
          void Function(DiscoverNearbyResponse) updates) =>
      super.copyWith((message) => updates(message as DiscoverNearbyResponse))
          as DiscoverNearbyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DiscoverNearbyResponse() / DiscoverNearbyResponse.new instead')
  static DiscoverNearbyResponse create() => DiscoverNearbyResponse._();
  static $pb.GeneratedMessage $_createMessage() => DiscoverNearbyResponse._();
  @$core.override
  DiscoverNearbyResponse createEmptyInstance() => DiscoverNearbyResponse._();
  @$core.pragma('dart2js:noInline')
  static DiscoverNearbyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DiscoverNearbyResponse>(
          DiscoverNearbyResponse.$_createMessage);
  static DiscoverNearbyResponse? _defaultInstance;

  /// Full current set of nearby users; sent whenever it changes.
  @$pb.TagNumber(1)
  $pb.PbList<NearbyUser> get users => $_getList(0);
}

class NearbyUser extends $pb.GeneratedMessage {
  factory NearbyUser({
    $0.UserSummary? user,
    $core.double? distanceMeters,
    $2.Relationship? relationship,
  }) {
    final result = NearbyUser._();
    if (user != null) result.user = user;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (relationship != null) result.relationship = relationship;
    return result;
  }

  NearbyUser._();

  factory NearbyUser.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NearbyUser()..mergeFromBuffer(data, registry);
  factory NearbyUser.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NearbyUser()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NearbyUser',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: NearbyUser.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aD(2, _omitFieldNames ? '' : 'distanceMeters')
    ..aE<$2.Relationship>(3, _omitFieldNames ? '' : 'relationship',
        enumValues: $2.Relationship.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NearbyUser clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NearbyUser copyWith(void Function(NearbyUser) updates) =>
      super.copyWith((message) => updates(message as NearbyUser)) as NearbyUser;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NearbyUser() / NearbyUser.new instead')
  static NearbyUser create() => NearbyUser._();
  static $pb.GeneratedMessage $_createMessage() => NearbyUser._();
  @$core.override
  NearbyUser createEmptyInstance() => NearbyUser._();
  @$core.pragma('dart2js:noInline')
  static NearbyUser getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NearbyUser>(NearbyUser.$_createMessage);
  static NearbyUser? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  /// How far away they are, in bands: 10, 25, 50 or 75 ("within N m").
  /// Never the exact distance.
  @$pb.TagNumber(2)
  $core.double get distanceMeters => $_getN(1);
  @$pb.TagNumber(2)
  set distanceMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDistanceMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearDistanceMeters() => $_clearField(2);

  @$pb.TagNumber(3)
  $2.Relationship get relationship => $_getN(2);
  @$pb.TagNumber(3)
  set relationship($2.Relationship value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRelationship() => $_has(2);
  @$pb.TagNumber(3)
  void clearRelationship() => $_clearField(3);
}

class BumpRequest extends $pb.GeneratedMessage {
  factory BumpRequest({
    $0.LatLng? location,
    $core.double? accuracyMeters,
    $1.Timestamp? shakenAt,
    $core.double? intensity,
  }) {
    final result = BumpRequest._();
    if (location != null) result.location = location;
    if (accuracyMeters != null) result.accuracyMeters = accuracyMeters;
    if (shakenAt != null) result.shakenAt = shakenAt;
    if (intensity != null) result.intensity = intensity;
    return result;
  }

  BumpRequest._();

  factory BumpRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BumpRequest()..mergeFromBuffer(data, registry);
  factory BumpRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BumpRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BumpRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BumpRequest.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(2, _omitFieldNames ? '' : 'accuracyMeters')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'shakenAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aD(4, _omitFieldNames ? '' : 'intensity')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BumpRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BumpRequest copyWith(void Function(BumpRequest) updates) =>
      super.copyWith((message) => updates(message as BumpRequest))
          as BumpRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BumpRequest() / BumpRequest.new instead')
  static BumpRequest create() => BumpRequest._();
  static $pb.GeneratedMessage $_createMessage() => BumpRequest._();
  @$core.override
  BumpRequest createEmptyInstance() => BumpRequest._();
  @$core.pragma('dart2js:noInline')
  static BumpRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BumpRequest>(
          BumpRequest.$_createMessage);
  static BumpRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get location => $_getN(0);
  @$pb.TagNumber(1)
  set location($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocation() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensureLocation() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.double get accuracyMeters => $_getN(1);
  @$pb.TagNumber(2)
  set accuracyMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccuracyMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccuracyMeters() => $_clearField(2);

  /// Device time of the shake.
  @$pb.TagNumber(3)
  $1.Timestamp get shakenAt => $_getN(2);
  @$pb.TagNumber(3)
  set shakenAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasShakenAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearShakenAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureShakenAt() => $_ensure(2);

  /// Peak acceleration magnitude in g, for ranking simultaneous candidates.
  @$pb.TagNumber(4)
  $core.double get intensity => $_getN(3);
  @$pb.TagNumber(4)
  set intensity($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIntensity() => $_has(3);
  @$pb.TagNumber(4)
  void clearIntensity() => $_clearField(4);
}

class BumpResponse extends $pb.GeneratedMessage {
  factory BumpResponse({
    $core.Iterable<Bump>? bumps,
  }) {
    final result = BumpResponse._();
    if (bumps != null) result.bumps.addAll(bumps);
    return result;
  }

  BumpResponse._();

  factory BumpResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BumpResponse()..mergeFromBuffer(data, registry);
  factory BumpResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BumpResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BumpResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BumpResponse.$_createMessage)
    ..pPM<Bump>(1, _omitFieldNames ? '' : 'bumps',
        subBuilder: Bump.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BumpResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BumpResponse copyWith(void Function(BumpResponse) updates) =>
      super.copyWith((message) => updates(message as BumpResponse))
          as BumpResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BumpResponse() / BumpResponse.new instead')
  static BumpResponse create() => BumpResponse._();
  static $pb.GeneratedMessage $_createMessage() => BumpResponse._();
  @$core.override
  BumpResponse createEmptyInstance() => BumpResponse._();
  @$core.pragma('dart2js:noInline')
  static BumpResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BumpResponse>(
          BumpResponse.$_createMessage);
  static BumpResponse? _defaultInstance;

  /// Empty when nobody else shook nearby (clients may retry for a few seconds).
  @$pb.TagNumber(1)
  $pb.PbList<Bump> get bumps => $_getList(0);
}

class Bump extends $pb.GeneratedMessage {
  factory Bump({
    $core.String? id,
    $core.Iterable<$0.UserSummary>? participants,
    $0.LatLng? location,
    $core.String? placeName,
    $1.Timestamp? createdAt,
    $core.int? pairCount,
    $core.bool? friendRequestCreated,
  }) {
    final result = Bump._();
    if (id != null) result.id = id;
    if (participants != null) result.participants.addAll(participants);
    if (location != null) result.location = location;
    if (placeName != null) result.placeName = placeName;
    if (createdAt != null) result.createdAt = createdAt;
    if (pairCount != null) result.pairCount = pairCount;
    if (friendRequestCreated != null)
      result.friendRequestCreated = friendRequestCreated;
    return result;
  }

  Bump._();

  factory Bump.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bump()..mergeFromBuffer(data, registry);
  factory Bump.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bump()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Bump',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Bump.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..pPM<$0.UserSummary>(2, _omitFieldNames ? '' : 'participants',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.LatLng>(3, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'placeName')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'pairCount')
    ..aOB(7, _omitFieldNames ? '' : 'friendRequestCreated')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bump clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bump copyWith(void Function(Bump) updates) =>
      super.copyWith((message) => updates(message as Bump)) as Bump;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Bump() / Bump.new instead')
  static Bump create() => Bump._();
  static $pb.GeneratedMessage $_createMessage() => Bump._();
  @$core.override
  Bump createEmptyInstance() => Bump._();
  @$core.pragma('dart2js:noInline')
  static Bump getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Bump>(Bump.$_createMessage);
  static Bump? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$0.UserSummary> get participants => $_getList(1);

  /// Between the two phones for friends. For two people who were not friends
  /// when they shook, each gets the position of their own shake: never
  /// anything that tells them where the other was.
  @$pb.TagNumber(3)
  $0.LatLng get location => $_getN(2);
  @$pb.TagNumber(3)
  set location($0.LatLng value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLocation() => $_has(2);
  @$pb.TagNumber(3)
  void clearLocation() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LatLng ensureLocation() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get placeName => $_getSZ(3);
  @$pb.TagNumber(4)
  set placeName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlaceName() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlaceName() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get createdAt => $_getN(4);
  @$pb.TagNumber(5)
  set createdAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureCreatedAt() => $_ensure(4);

  /// Total bumps between the caller and the other participant so far.
  @$pb.TagNumber(6)
  $core.int get pairCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set pairCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPairCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearPairCount() => $_clearField(6);

  /// True when this bump created a friend request instead (not yet friends).
  @$pb.TagNumber(7)
  $core.bool get friendRequestCreated => $_getBF(6);
  @$pb.TagNumber(7)
  set friendRequestCreated($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasFriendRequestCreated() => $_has(6);
  @$pb.TagNumber(7)
  void clearFriendRequestCreated() => $_clearField(7);
}

class ListBumpsRequest extends $pb.GeneratedMessage {
  factory ListBumpsRequest({
    $core.String? withUserId,
    $0.PageRequest? page,
  }) {
    final result = ListBumpsRequest._();
    if (withUserId != null) result.withUserId = withUserId;
    if (page != null) result.page = page;
    return result;
  }

  ListBumpsRequest._();

  factory ListBumpsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBumpsRequest()..mergeFromBuffer(data, registry);
  factory ListBumpsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBumpsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBumpsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBumpsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'withUserId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBumpsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBumpsRequest copyWith(void Function(ListBumpsRequest) updates) =>
      super.copyWith((message) => updates(message as ListBumpsRequest))
          as ListBumpsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBumpsRequest() / ListBumpsRequest.new instead')
  static ListBumpsRequest create() => ListBumpsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBumpsRequest._();
  @$core.override
  ListBumpsRequest createEmptyInstance() => ListBumpsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBumpsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBumpsRequest>(
          ListBumpsRequest.$_createMessage);
  static ListBumpsRequest? _defaultInstance;

  /// Optional: only bumps involving this friend.
  @$pb.TagNumber(1)
  $core.String get withUserId => $_getSZ(0);
  @$pb.TagNumber(1)
  set withUserId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWithUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWithUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListBumpsResponse extends $pb.GeneratedMessage {
  factory ListBumpsResponse({
    $core.Iterable<Bump>? bumps,
    $0.PageInfo? page,
  }) {
    final result = ListBumpsResponse._();
    if (bumps != null) result.bumps.addAll(bumps);
    if (page != null) result.page = page;
    return result;
  }

  ListBumpsResponse._();

  factory ListBumpsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBumpsResponse()..mergeFromBuffer(data, registry);
  factory ListBumpsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBumpsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBumpsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListBumpsResponse.$_createMessage)
    ..pPM<Bump>(1, _omitFieldNames ? '' : 'bumps',
        subBuilder: Bump.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBumpsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBumpsResponse copyWith(void Function(ListBumpsResponse) updates) =>
      super.copyWith((message) => updates(message as ListBumpsResponse))
          as ListBumpsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBumpsResponse() / ListBumpsResponse.new instead')
  static ListBumpsResponse create() => ListBumpsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBumpsResponse._();
  @$core.override
  ListBumpsResponse createEmptyInstance() => ListBumpsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBumpsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBumpsResponse>(
          ListBumpsResponse.$_createMessage);
  static ListBumpsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Bump> get bumps => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class BuzzRequest extends $pb.GeneratedMessage {
  factory BuzzRequest({
    $core.String? userId,
  }) {
    final result = BuzzRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  BuzzRequest._();

  factory BuzzRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzRequest()..mergeFromBuffer(data, registry);
  factory BuzzRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BuzzRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BuzzRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzRequest copyWith(void Function(BuzzRequest) updates) =>
      super.copyWith((message) => updates(message as BuzzRequest))
          as BuzzRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BuzzRequest() / BuzzRequest.new instead')
  static BuzzRequest create() => BuzzRequest._();
  static $pb.GeneratedMessage $_createMessage() => BuzzRequest._();
  @$core.override
  BuzzRequest createEmptyInstance() => BuzzRequest._();
  @$core.pragma('dart2js:noInline')
  static BuzzRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BuzzRequest>(
          BuzzRequest.$_createMessage);
  static BuzzRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class BuzzResponse extends $pb.GeneratedMessage {
  factory BuzzResponse() => BuzzResponse._();

  BuzzResponse._();

  factory BuzzResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzResponse()..mergeFromBuffer(data, registry);
  factory BuzzResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BuzzResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BuzzResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzResponse copyWith(void Function(BuzzResponse) updates) =>
      super.copyWith((message) => updates(message as BuzzResponse))
          as BuzzResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BuzzResponse() / BuzzResponse.new instead')
  static BuzzResponse create() => BuzzResponse._();
  static $pb.GeneratedMessage $_createMessage() => BuzzResponse._();
  @$core.override
  BuzzResponse createEmptyInstance() => BuzzResponse._();
  @$core.pragma('dart2js:noInline')
  static BuzzResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BuzzResponse>(
          BuzzResponse.$_createMessage);
  static BuzzResponse? _defaultInstance;
}

class KnockRequest extends $pb.GeneratedMessage {
  factory KnockRequest({
    $core.String? userId,
    $core.int? count,
  }) {
    final result = KnockRequest._();
    if (userId != null) result.userId = userId;
    if (count != null) result.count = count;
    return result;
  }

  KnockRequest._();

  factory KnockRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockRequest()..mergeFromBuffer(data, registry);
  factory KnockRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KnockRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: KnockRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockRequest copyWith(void Function(KnockRequest) updates) =>
      super.copyWith((message) => updates(message as KnockRequest))
          as KnockRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KnockRequest() / KnockRequest.new instead')
  static KnockRequest create() => KnockRequest._();
  static $pb.GeneratedMessage $_createMessage() => KnockRequest._();
  @$core.override
  KnockRequest createEmptyInstance() => KnockRequest._();
  @$core.pragma('dart2js:noInline')
  static KnockRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<KnockRequest>(
          KnockRequest.$_createMessage);
  static KnockRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Number of knocks in this burst (1-20).
  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class KnockResponse extends $pb.GeneratedMessage {
  factory KnockResponse() => KnockResponse._();

  KnockResponse._();

  factory KnockResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockResponse()..mergeFromBuffer(data, registry);
  factory KnockResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KnockResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: KnockResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockResponse copyWith(void Function(KnockResponse) updates) =>
      super.copyWith((message) => updates(message as KnockResponse))
          as KnockResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KnockResponse() / KnockResponse.new instead')
  static KnockResponse create() => KnockResponse._();
  static $pb.GeneratedMessage $_createMessage() => KnockResponse._();
  @$core.override
  KnockResponse createEmptyInstance() => KnockResponse._();
  @$core.pragma('dart2js:noInline')
  static KnockResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<KnockResponse>(
          KnockResponse.$_createMessage);
  static KnockResponse? _defaultInstance;
}

class SendMapReactionRequest extends $pb.GeneratedMessage {
  factory SendMapReactionRequest({
    $core.Iterable<$core.String>? userIds,
    MapReactionKind? kind,
    $core.String? emoji,
    $core.String? stampId,
    $core.int? intensity,
  }) {
    final result = SendMapReactionRequest._();
    if (userIds != null) result.userIds.addAll(userIds);
    if (kind != null) result.kind = kind;
    if (emoji != null) result.emoji = emoji;
    if (stampId != null) result.stampId = stampId;
    if (intensity != null) result.intensity = intensity;
    return result;
  }

  SendMapReactionRequest._();

  factory SendMapReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMapReactionRequest()..mergeFromBuffer(data, registry);
  factory SendMapReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMapReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendMapReactionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: SendMapReactionRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'userIds')
    ..aE<MapReactionKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: MapReactionKind.values)
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aOS(5, _omitFieldNames ? '' : 'stampId')
    ..aI(6, _omitFieldNames ? '' : 'intensity')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMapReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMapReactionRequest copyWith(
          void Function(SendMapReactionRequest) updates) =>
      super.copyWith((message) => updates(message as SendMapReactionRequest))
          as SendMapReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendMapReactionRequest() / SendMapReactionRequest.new instead')
  static SendMapReactionRequest create() => SendMapReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendMapReactionRequest._();
  @$core.override
  SendMapReactionRequest createEmptyInstance() => SendMapReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static SendMapReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendMapReactionRequest>(
          SendMapReactionRequest.$_createMessage);
  static SendMapReactionRequest? _defaultInstance;

  /// One friend, or several at once (e.g. every member of a gathering).
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get userIds => $_getList(0);

  @$pb.TagNumber(3)
  MapReactionKind get kind => $_getN(1);
  @$pb.TagNumber(3)
  set kind(MapReactionKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// For EMOJI.
  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  /// For STAMP.
  @$pb.TagNumber(5)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(5)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(5)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(5)
  void clearStampId() => $_clearField(5);

  /// 1 (tap) .. 5 (long press): scales the animation.
  @$pb.TagNumber(6)
  $core.int get intensity => $_getIZ(4);
  @$pb.TagNumber(6)
  set intensity($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(6)
  $core.bool hasIntensity() => $_has(4);
  @$pb.TagNumber(6)
  void clearIntensity() => $_clearField(6);
}

class SendMapReactionResponse extends $pb.GeneratedMessage {
  factory SendMapReactionResponse({
    $core.Iterable<MapReaction>? reactions,
  }) {
    final result = SendMapReactionResponse._();
    if (reactions != null) result.reactions.addAll(reactions);
    return result;
  }

  SendMapReactionResponse._();

  factory SendMapReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMapReactionResponse()..mergeFromBuffer(data, registry);
  factory SendMapReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMapReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendMapReactionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: SendMapReactionResponse.$_createMessage)
    ..pPM<MapReaction>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: MapReaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMapReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMapReactionResponse copyWith(
          void Function(SendMapReactionResponse) updates) =>
      super.copyWith((message) => updates(message as SendMapReactionResponse))
          as SendMapReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendMapReactionResponse() / SendMapReactionResponse.new instead')
  static SendMapReactionResponse create() => SendMapReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendMapReactionResponse._();
  @$core.override
  SendMapReactionResponse createEmptyInstance() => SendMapReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static SendMapReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendMapReactionResponse>(
          SendMapReactionResponse.$_createMessage);
  static SendMapReactionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MapReaction> get reactions => $_getList(0);
}

class MapReaction extends $pb.GeneratedMessage {
  factory MapReaction({
    $core.String? id,
    $0.UserSummary? from,
    $core.String? toUserId,
    MapReactionKind? kind,
    $core.String? emoji,
    $0.StampRef? stamp,
    $core.int? intensity,
    $1.Timestamp? createdAt,
  }) {
    final result = MapReaction._();
    if (id != null) result.id = id;
    if (from != null) result.from = from;
    if (toUserId != null) result.toUserId = toUserId;
    if (kind != null) result.kind = kind;
    if (emoji != null) result.emoji = emoji;
    if (stamp != null) result.stamp = stamp;
    if (intensity != null) result.intensity = intensity;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  MapReaction._();

  factory MapReaction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapReaction()..mergeFromBuffer(data, registry);
  factory MapReaction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapReaction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MapReaction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: MapReaction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'toUserId')
    ..aE<MapReactionKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: MapReactionKind.values)
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aOM<$0.StampRef>(6, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'intensity')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapReaction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapReaction copyWith(void Function(MapReaction) updates) =>
      super.copyWith((message) => updates(message as MapReaction))
          as MapReaction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MapReaction() / MapReaction.new instead')
  static MapReaction create() => MapReaction._();
  static $pb.GeneratedMessage $_createMessage() => MapReaction._();
  @$core.override
  MapReaction createEmptyInstance() => MapReaction._();
  @$core.pragma('dart2js:noInline')
  static MapReaction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MapReaction>(
          MapReaction.$_createMessage);
  static MapReaction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get from => $_getN(1);
  @$pb.TagNumber(2)
  set from($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFrom() => $_has(1);
  @$pb.TagNumber(2)
  void clearFrom() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureFrom() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get toUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set toUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasToUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearToUserId() => $_clearField(3);

  @$pb.TagNumber(4)
  MapReactionKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(MapReactionKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.StampRef get stamp => $_getN(5);
  @$pb.TagNumber(6)
  set stamp($0.StampRef value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStamp() => $_has(5);
  @$pb.TagNumber(6)
  void clearStamp() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.StampRef ensureStamp() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.int get intensity => $_getIZ(6);
  @$pb.TagNumber(7)
  set intensity($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasIntensity() => $_has(6);
  @$pb.TagNumber(7)
  void clearIntensity() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get createdAt => $_getN(7);
  @$pb.TagNumber(8)
  set createdAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCreatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearCreatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureCreatedAt() => $_ensure(7);
}

class ListPendingMapReactionsRequest extends $pb.GeneratedMessage {
  factory ListPendingMapReactionsRequest() =>
      ListPendingMapReactionsRequest._();

  ListPendingMapReactionsRequest._();

  factory ListPendingMapReactionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPendingMapReactionsRequest()..mergeFromBuffer(data, registry);
  factory ListPendingMapReactionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPendingMapReactionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPendingMapReactionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListPendingMapReactionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPendingMapReactionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPendingMapReactionsRequest copyWith(
          void Function(ListPendingMapReactionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListPendingMapReactionsRequest))
          as ListPendingMapReactionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPendingMapReactionsRequest() / ListPendingMapReactionsRequest.new instead')
  static ListPendingMapReactionsRequest create() =>
      ListPendingMapReactionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPendingMapReactionsRequest._();
  @$core.override
  ListPendingMapReactionsRequest createEmptyInstance() =>
      ListPendingMapReactionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPendingMapReactionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPendingMapReactionsRequest>(
          ListPendingMapReactionsRequest.$_createMessage);
  static ListPendingMapReactionsRequest? _defaultInstance;
}

class ListPendingMapReactionsResponse extends $pb.GeneratedMessage {
  factory ListPendingMapReactionsResponse({
    $core.Iterable<MapReaction>? reactions,
  }) {
    final result = ListPendingMapReactionsResponse._();
    if (reactions != null) result.reactions.addAll(reactions);
    return result;
  }

  ListPendingMapReactionsResponse._();

  factory ListPendingMapReactionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPendingMapReactionsResponse()..mergeFromBuffer(data, registry);
  factory ListPendingMapReactionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPendingMapReactionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPendingMapReactionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListPendingMapReactionsResponse.$_createMessage)
    ..pPM<MapReaction>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: MapReaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPendingMapReactionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPendingMapReactionsResponse copyWith(
          void Function(ListPendingMapReactionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPendingMapReactionsResponse))
          as ListPendingMapReactionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPendingMapReactionsResponse() / ListPendingMapReactionsResponse.new instead')
  static ListPendingMapReactionsResponse create() =>
      ListPendingMapReactionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPendingMapReactionsResponse._();
  @$core.override
  ListPendingMapReactionsResponse createEmptyInstance() =>
      ListPendingMapReactionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPendingMapReactionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPendingMapReactionsResponse>(
          ListPendingMapReactionsResponse.$_createMessage);
  static ListPendingMapReactionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MapReaction> get reactions => $_getList(0);
}

class AckMapReactionsRequest extends $pb.GeneratedMessage {
  factory AckMapReactionsRequest({
    $core.Iterable<$core.String>? reactionIds,
  }) {
    final result = AckMapReactionsRequest._();
    if (reactionIds != null) result.reactionIds.addAll(reactionIds);
    return result;
  }

  AckMapReactionsRequest._();

  factory AckMapReactionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AckMapReactionsRequest()..mergeFromBuffer(data, registry);
  factory AckMapReactionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AckMapReactionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AckMapReactionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: AckMapReactionsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'reactionIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AckMapReactionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AckMapReactionsRequest copyWith(
          void Function(AckMapReactionsRequest) updates) =>
      super.copyWith((message) => updates(message as AckMapReactionsRequest))
          as AckMapReactionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AckMapReactionsRequest() / AckMapReactionsRequest.new instead')
  static AckMapReactionsRequest create() => AckMapReactionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => AckMapReactionsRequest._();
  @$core.override
  AckMapReactionsRequest createEmptyInstance() => AckMapReactionsRequest._();
  @$core.pragma('dart2js:noInline')
  static AckMapReactionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AckMapReactionsRequest>(
          AckMapReactionsRequest.$_createMessage);
  static AckMapReactionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get reactionIds => $_getList(0);
}

class AckMapReactionsResponse extends $pb.GeneratedMessage {
  factory AckMapReactionsResponse() => AckMapReactionsResponse._();

  AckMapReactionsResponse._();

  factory AckMapReactionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AckMapReactionsResponse()..mergeFromBuffer(data, registry);
  factory AckMapReactionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AckMapReactionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AckMapReactionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: AckMapReactionsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AckMapReactionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AckMapReactionsResponse copyWith(
          void Function(AckMapReactionsResponse) updates) =>
      super.copyWith((message) => updates(message as AckMapReactionsResponse))
          as AckMapReactionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AckMapReactionsResponse() / AckMapReactionsResponse.new instead')
  static AckMapReactionsResponse create() => AckMapReactionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => AckMapReactionsResponse._();
  @$core.override
  AckMapReactionsResponse createEmptyInstance() => AckMapReactionsResponse._();
  @$core.pragma('dart2js:noInline')
  static AckMapReactionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AckMapReactionsResponse>(
          AckMapReactionsResponse.$_createMessage);
  static AckMapReactionsResponse? _defaultInstance;
}

class RecordMapViewRequest extends $pb.GeneratedMessage {
  factory RecordMapViewRequest({
    $core.String? userId,
  }) {
    final result = RecordMapViewRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  RecordMapViewRequest._();

  factory RecordMapViewRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordMapViewRequest()..mergeFromBuffer(data, registry);
  factory RecordMapViewRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordMapViewRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordMapViewRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RecordMapViewRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordMapViewRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordMapViewRequest copyWith(void Function(RecordMapViewRequest) updates) =>
      super.copyWith((message) => updates(message as RecordMapViewRequest))
          as RecordMapViewRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordMapViewRequest() / RecordMapViewRequest.new instead')
  static RecordMapViewRequest create() => RecordMapViewRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordMapViewRequest._();
  @$core.override
  RecordMapViewRequest createEmptyInstance() => RecordMapViewRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordMapViewRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordMapViewRequest>(
          RecordMapViewRequest.$_createMessage);
  static RecordMapViewRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class RecordMapViewResponse extends $pb.GeneratedMessage {
  factory RecordMapViewResponse() => RecordMapViewResponse._();

  RecordMapViewResponse._();

  factory RecordMapViewResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordMapViewResponse()..mergeFromBuffer(data, registry);
  factory RecordMapViewResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordMapViewResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordMapViewResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RecordMapViewResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordMapViewResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordMapViewResponse copyWith(
          void Function(RecordMapViewResponse) updates) =>
      super.copyWith((message) => updates(message as RecordMapViewResponse))
          as RecordMapViewResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordMapViewResponse() / RecordMapViewResponse.new instead')
  static RecordMapViewResponse create() => RecordMapViewResponse._();
  static $pb.GeneratedMessage $_createMessage() => RecordMapViewResponse._();
  @$core.override
  RecordMapViewResponse createEmptyInstance() => RecordMapViewResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordMapViewResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordMapViewResponse>(
          RecordMapViewResponse.$_createMessage);
  static RecordMapViewResponse? _defaultInstance;
}

class GetMapViewsRequest extends $pb.GeneratedMessage {
  factory GetMapViewsRequest() => GetMapViewsRequest._();

  GetMapViewsRequest._();

  factory GetMapViewsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapViewsRequest()..mergeFromBuffer(data, registry);
  factory GetMapViewsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapViewsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMapViewsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetMapViewsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapViewsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapViewsRequest copyWith(void Function(GetMapViewsRequest) updates) =>
      super.copyWith((message) => updates(message as GetMapViewsRequest))
          as GetMapViewsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMapViewsRequest() / GetMapViewsRequest.new instead')
  static GetMapViewsRequest create() => GetMapViewsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMapViewsRequest._();
  @$core.override
  GetMapViewsRequest createEmptyInstance() => GetMapViewsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMapViewsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMapViewsRequest>(
          GetMapViewsRequest.$_createMessage);
  static GetMapViewsRequest? _defaultInstance;
}

class GetMapViewsResponse extends $pb.GeneratedMessage {
  factory GetMapViewsResponse({
    $core.int? viewerCount,
    $core.int? viewCount,
    $core.Iterable<$0.UserSummary>? viewers,
  }) {
    final result = GetMapViewsResponse._();
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (viewCount != null) result.viewCount = viewCount;
    if (viewers != null) result.viewers.addAll(viewers);
    return result;
  }

  GetMapViewsResponse._();

  factory GetMapViewsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapViewsResponse()..mergeFromBuffer(data, registry);
  factory GetMapViewsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapViewsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMapViewsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetMapViewsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'viewerCount')
    ..aI(2, _omitFieldNames ? '' : 'viewCount')
    ..pPM<$0.UserSummary>(3, _omitFieldNames ? '' : 'viewers',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapViewsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapViewsResponse copyWith(void Function(GetMapViewsResponse) updates) =>
      super.copyWith((message) => updates(message as GetMapViewsResponse))
          as GetMapViewsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetMapViewsResponse() / GetMapViewsResponse.new instead')
  static GetMapViewsResponse create() => GetMapViewsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMapViewsResponse._();
  @$core.override
  GetMapViewsResponse createEmptyInstance() => GetMapViewsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMapViewsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMapViewsResponse>(
          GetMapViewsResponse.$_createMessage);
  static GetMapViewsResponse? _defaultInstance;

  /// Distinct friends who looked in the last 24 h.
  @$pb.TagNumber(1)
  $core.int get viewerCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set viewerCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasViewerCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearViewerCount() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get viewCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set viewCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewCount() => $_clearField(2);

  /// Viewers who share their views.
  @$pb.TagNumber(3)
  $pb.PbList<$0.UserSummary> get viewers => $_getList(2);
}

/// What the viewer is to one user, as far as follows go.
class FollowRelation extends $pb.GeneratedMessage {
  factory FollowRelation({
    FollowState? following,
    $core.bool? followsYou,
    $core.bool? friends,
    $core.bool? self,
    $core.bool? blocked,
  }) {
    final result = FollowRelation._();
    if (following != null) result.following = following;
    if (followsYou != null) result.followsYou = followsYou;
    if (friends != null) result.friends = friends;
    if (self != null) result.self = self;
    if (blocked != null) result.blocked = blocked;
    return result;
  }

  FollowRelation._();

  factory FollowRelation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRelation()..mergeFromBuffer(data, registry);
  factory FollowRelation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRelation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowRelation',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowRelation.$_createMessage)
    ..aE<FollowState>(1, _omitFieldNames ? '' : 'following',
        enumValues: FollowState.values)
    ..aOB(2, _omitFieldNames ? '' : 'followsYou')
    ..aOB(3, _omitFieldNames ? '' : 'friends')
    ..aOB(4, _omitFieldNames ? '' : 'self')
    ..aOB(5, _omitFieldNames ? '' : 'blocked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRelation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRelation copyWith(void Function(FollowRelation) updates) =>
      super.copyWith((message) => updates(message as FollowRelation))
          as FollowRelation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowRelation() / FollowRelation.new instead')
  static FollowRelation create() => FollowRelation._();
  static $pb.GeneratedMessage $_createMessage() => FollowRelation._();
  @$core.override
  FollowRelation createEmptyInstance() => FollowRelation._();
  @$core.pragma('dart2js:noInline')
  static FollowRelation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowRelation>(
          FollowRelation.$_createMessage);
  static FollowRelation? _defaultInstance;

  /// Whether the viewer follows them.
  @$pb.TagNumber(1)
  FollowState get following => $_getN(0);
  @$pb.TagNumber(1)
  set following(FollowState value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFollowing() => $_has(0);
  @$pb.TagNumber(1)
  void clearFollowing() => $_clearField(1);

  /// They follow the viewer ("フォローされています").
  @$pb.TagNumber(2)
  $core.bool get followsYou => $_getBF(1);
  @$pb.TagNumber(2)
  set followsYou($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFollowsYou() => $_has(1);
  @$pb.TagNumber(2)
  void clearFollowsYou() => $_clearField(2);

  /// The two are friends (mutual, with the map).
  @$pb.TagNumber(3)
  $core.bool get friends => $_getBF(2);
  @$pb.TagNumber(3)
  set friends($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFriends() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriends() => $_clearField(3);

  /// The user is the viewer.
  @$pb.TagNumber(4)
  $core.bool get self => $_getBF(3);
  @$pb.TagNumber(4)
  set self($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSelf() => $_has(3);
  @$pb.TagNumber(4)
  void clearSelf() => $_clearField(4);

  /// The viewer blocked them.
  @$pb.TagNumber(5)
  $core.bool get blocked => $_getBF(4);
  @$pb.TagNumber(5)
  set blocked($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBlocked() => $_has(4);
  @$pb.TagNumber(5)
  void clearBlocked() => $_clearField(5);
}

enum FollowRequest_Target { userId, handle, notSet }

class FollowRequest extends $pb.GeneratedMessage {
  factory FollowRequest({
    $core.String? userId,
    $core.String? handle,
  }) {
    final result = FollowRequest._();
    if (userId != null) result.userId = userId;
    if (handle != null) result.handle = handle;
    return result;
  }

  FollowRequest._();

  factory FollowRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRequest()..mergeFromBuffer(data, registry);
  factory FollowRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, FollowRequest_Target>
      _FollowRequest_TargetByTag = {
    1: FollowRequest_Target.userId,
    2: FollowRequest_Target.handle,
    0: FollowRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRequest copyWith(void Function(FollowRequest) updates) =>
      super.copyWith((message) => updates(message as FollowRequest))
          as FollowRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowRequest() / FollowRequest.new instead')
  static FollowRequest create() => FollowRequest._();
  static $pb.GeneratedMessage $_createMessage() => FollowRequest._();
  @$core.override
  FollowRequest createEmptyInstance() => FollowRequest._();
  @$core.pragma('dart2js:noInline')
  static FollowRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowRequest>(
          FollowRequest.$_createMessage);
  static FollowRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  FollowRequest_Target whichTarget() =>
      _FollowRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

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

class FollowResponse extends $pb.GeneratedMessage {
  factory FollowResponse({
    FollowState? state,
    FollowRequestEntry? request,
  }) {
    final result = FollowResponse._();
    if (state != null) result.state = state;
    if (request != null) result.request = request;
    return result;
  }

  FollowResponse._();

  factory FollowResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowResponse()..mergeFromBuffer(data, registry);
  factory FollowResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowResponse.$_createMessage)
    ..aE<FollowState>(1, _omitFieldNames ? '' : 'state',
        enumValues: FollowState.values)
    ..aOM<FollowRequestEntry>(2, _omitFieldNames ? '' : 'request',
        subBuilder: FollowRequestEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowResponse copyWith(void Function(FollowResponse) updates) =>
      super.copyWith((message) => updates(message as FollowResponse))
          as FollowResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowResponse() / FollowResponse.new instead')
  static FollowResponse create() => FollowResponse._();
  static $pb.GeneratedMessage $_createMessage() => FollowResponse._();
  @$core.override
  FollowResponse createEmptyInstance() => FollowResponse._();
  @$core.pragma('dart2js:noInline')
  static FollowResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowResponse>(
          FollowResponse.$_createMessage);
  static FollowResponse? _defaultInstance;

  /// FOLLOWING, or REQUESTED for a locked account.
  @$pb.TagNumber(1)
  FollowState get state => $_getN(0);
  @$pb.TagNumber(1)
  set state(FollowState value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasState() => $_has(0);
  @$pb.TagNumber(1)
  void clearState() => $_clearField(1);

  /// The pending request, when REQUESTED.
  @$pb.TagNumber(2)
  FollowRequestEntry get request => $_getN(1);
  @$pb.TagNumber(2)
  set request(FollowRequestEntry value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRequest() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequest() => $_clearField(2);
  @$pb.TagNumber(2)
  FollowRequestEntry ensureRequest() => $_ensure(1);
}

class UnfollowRequest extends $pb.GeneratedMessage {
  factory UnfollowRequest({
    $core.String? userId,
  }) {
    final result = UnfollowRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  UnfollowRequest._();

  factory UnfollowRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRequest()..mergeFromBuffer(data, registry);
  factory UnfollowRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UnfollowRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowRequest copyWith(void Function(UnfollowRequest) updates) =>
      super.copyWith((message) => updates(message as UnfollowRequest))
          as UnfollowRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnfollowRequest() / UnfollowRequest.new instead')
  static UnfollowRequest create() => UnfollowRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowRequest._();
  @$core.override
  UnfollowRequest createEmptyInstance() => UnfollowRequest._();
  @$core.pragma('dart2js:noInline')
  static UnfollowRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnfollowRequest>(
          UnfollowRequest.$_createMessage);
  static UnfollowRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class UnfollowResponse extends $pb.GeneratedMessage {
  factory UnfollowResponse() => UnfollowResponse._();

  UnfollowResponse._();

  factory UnfollowResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowResponse()..mergeFromBuffer(data, registry);
  factory UnfollowResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UnfollowResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowResponse copyWith(void Function(UnfollowResponse) updates) =>
      super.copyWith((message) => updates(message as UnfollowResponse))
          as UnfollowResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnfollowResponse() / UnfollowResponse.new instead')
  static UnfollowResponse create() => UnfollowResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowResponse._();
  @$core.override
  UnfollowResponse createEmptyInstance() => UnfollowResponse._();
  @$core.pragma('dart2js:noInline')
  static UnfollowResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnfollowResponse>(
          UnfollowResponse.$_createMessage);
  static UnfollowResponse? _defaultInstance;
}

class RemoveFollowerRequest extends $pb.GeneratedMessage {
  factory RemoveFollowerRequest({
    $core.String? userId,
  }) {
    final result = RemoveFollowerRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveFollowerRequest._();

  factory RemoveFollowerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFollowerRequest()..mergeFromBuffer(data, registry);
  factory RemoveFollowerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFollowerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveFollowerRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveFollowerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFollowerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFollowerRequest copyWith(
          void Function(RemoveFollowerRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveFollowerRequest))
          as RemoveFollowerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveFollowerRequest() / RemoveFollowerRequest.new instead')
  static RemoveFollowerRequest create() => RemoveFollowerRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveFollowerRequest._();
  @$core.override
  RemoveFollowerRequest createEmptyInstance() => RemoveFollowerRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveFollowerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveFollowerRequest>(
          RemoveFollowerRequest.$_createMessage);
  static RemoveFollowerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class RemoveFollowerResponse extends $pb.GeneratedMessage {
  factory RemoveFollowerResponse() => RemoveFollowerResponse._();

  RemoveFollowerResponse._();

  factory RemoveFollowerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFollowerResponse()..mergeFromBuffer(data, registry);
  factory RemoveFollowerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveFollowerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveFollowerResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveFollowerResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFollowerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveFollowerResponse copyWith(
          void Function(RemoveFollowerResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveFollowerResponse))
          as RemoveFollowerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveFollowerResponse() / RemoveFollowerResponse.new instead')
  static RemoveFollowerResponse create() => RemoveFollowerResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveFollowerResponse._();
  @$core.override
  RemoveFollowerResponse createEmptyInstance() => RemoveFollowerResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveFollowerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveFollowerResponse>(
          RemoveFollowerResponse.$_createMessage);
  static RemoveFollowerResponse? _defaultInstance;
}

/// A request to follow a locked account.
class FollowRequestEntry extends $pb.GeneratedMessage {
  factory FollowRequestEntry({
    $core.String? id,
    $0.UserSummary? from,
    $0.UserSummary? to,
    $1.Timestamp? createdAt,
    $core.int? knownFollowerCount,
  }) {
    final result = FollowRequestEntry._();
    if (id != null) result.id = id;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (createdAt != null) result.createdAt = createdAt;
    if (knownFollowerCount != null)
      result.knownFollowerCount = knownFollowerCount;
    return result;
  }

  FollowRequestEntry._();

  factory FollowRequestEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRequestEntry()..mergeFromBuffer(data, registry);
  factory FollowRequestEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowRequestEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowRequestEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowRequestEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'to',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'knownFollowerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRequestEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowRequestEntry copyWith(void Function(FollowRequestEntry) updates) =>
      super.copyWith((message) => updates(message as FollowRequestEntry))
          as FollowRequestEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowRequestEntry() / FollowRequestEntry.new instead')
  static FollowRequestEntry create() => FollowRequestEntry._();
  static $pb.GeneratedMessage $_createMessage() => FollowRequestEntry._();
  @$core.override
  FollowRequestEntry createEmptyInstance() => FollowRequestEntry._();
  @$core.pragma('dart2js:noInline')
  static FollowRequestEntry getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowRequestEntry>(
          FollowRequestEntry.$_createMessage);
  static FollowRequestEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get from => $_getN(1);
  @$pb.TagNumber(2)
  set from($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFrom() => $_has(1);
  @$pb.TagNumber(2)
  void clearFrom() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureFrom() => $_ensure(1);

  @$pb.TagNumber(3)
  $0.UserSummary get to => $_getN(2);
  @$pb.TagNumber(3)
  set to($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTo() => $_has(2);
  @$pb.TagNumber(3)
  void clearTo() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureTo() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get createdAt => $_getN(3);
  @$pb.TagNumber(4)
  set createdAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCreatedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreatedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureCreatedAt() => $_ensure(3);

  /// People the viewer follows who follow the other side; 0 unless the
  /// other side's follow lists are visible to the viewer.
  @$pb.TagNumber(5)
  $core.int get knownFollowerCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set knownFollowerCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasKnownFollowerCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearKnownFollowerCount() => $_clearField(5);
}

class ListFollowRequestsRequest extends $pb.GeneratedMessage {
  factory ListFollowRequestsRequest({
    FollowRequestDirection? direction,
    $0.PageRequest? page,
  }) {
    final result = ListFollowRequestsRequest._();
    if (direction != null) result.direction = direction;
    if (page != null) result.page = page;
    return result;
  }

  ListFollowRequestsRequest._();

  factory ListFollowRequestsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowRequestsRequest()..mergeFromBuffer(data, registry);
  factory ListFollowRequestsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowRequestsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowRequestsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowRequestsRequest.$_createMessage)
    ..aE<FollowRequestDirection>(1, _omitFieldNames ? '' : 'direction',
        enumValues: FollowRequestDirection.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowRequestsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowRequestsRequest copyWith(
          void Function(ListFollowRequestsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFollowRequestsRequest))
          as ListFollowRequestsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowRequestsRequest() / ListFollowRequestsRequest.new instead')
  static ListFollowRequestsRequest create() => ListFollowRequestsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowRequestsRequest._();
  @$core.override
  ListFollowRequestsRequest createEmptyInstance() =>
      ListFollowRequestsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFollowRequestsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowRequestsRequest>(
          ListFollowRequestsRequest.$_createMessage);
  static ListFollowRequestsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  FollowRequestDirection get direction => $_getN(0);
  @$pb.TagNumber(1)
  set direction(FollowRequestDirection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDirection() => $_has(0);
  @$pb.TagNumber(1)
  void clearDirection() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListFollowRequestsResponse extends $pb.GeneratedMessage {
  factory ListFollowRequestsResponse({
    $core.Iterable<FollowRequestEntry>? requests,
    $0.PageInfo? page,
    $core.int? incomingCount,
  }) {
    final result = ListFollowRequestsResponse._();
    if (requests != null) result.requests.addAll(requests);
    if (page != null) result.page = page;
    if (incomingCount != null) result.incomingCount = incomingCount;
    return result;
  }

  ListFollowRequestsResponse._();

  factory ListFollowRequestsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowRequestsResponse()..mergeFromBuffer(data, registry);
  factory ListFollowRequestsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowRequestsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowRequestsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowRequestsResponse.$_createMessage)
    ..pPM<FollowRequestEntry>(1, _omitFieldNames ? '' : 'requests',
        subBuilder: FollowRequestEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'incomingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowRequestsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowRequestsResponse copyWith(
          void Function(ListFollowRequestsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFollowRequestsResponse))
          as ListFollowRequestsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowRequestsResponse() / ListFollowRequestsResponse.new instead')
  static ListFollowRequestsResponse create() => ListFollowRequestsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowRequestsResponse._();
  @$core.override
  ListFollowRequestsResponse createEmptyInstance() =>
      ListFollowRequestsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFollowRequestsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowRequestsResponse>(
          ListFollowRequestsResponse.$_createMessage);
  static ListFollowRequestsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FollowRequestEntry> get requests => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  /// Requests waiting for the caller's answer.
  @$pb.TagNumber(3)
  $core.int get incomingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set incomingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIncomingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearIncomingCount() => $_clearField(3);
}

class RespondFollowRequestRequest extends $pb.GeneratedMessage {
  factory RespondFollowRequestRequest({
    $core.String? requestId,
    $core.bool? approve,
  }) {
    final result = RespondFollowRequestRequest._();
    if (requestId != null) result.requestId = requestId;
    if (approve != null) result.approve = approve;
    return result;
  }

  RespondFollowRequestRequest._();

  factory RespondFollowRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFollowRequestRequest()..mergeFromBuffer(data, registry);
  factory RespondFollowRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFollowRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondFollowRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RespondFollowRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..aOB(2, _omitFieldNames ? '' : 'approve')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFollowRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFollowRequestRequest copyWith(
          void Function(RespondFollowRequestRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondFollowRequestRequest))
          as RespondFollowRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondFollowRequestRequest() / RespondFollowRequestRequest.new instead')
  static RespondFollowRequestRequest create() =>
      RespondFollowRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondFollowRequestRequest._();
  @$core.override
  RespondFollowRequestRequest createEmptyInstance() =>
      RespondFollowRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondFollowRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondFollowRequestRequest>(
          RespondFollowRequestRequest.$_createMessage);
  static RespondFollowRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get approve => $_getBF(1);
  @$pb.TagNumber(2)
  set approve($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApprove() => $_has(1);
  @$pb.TagNumber(2)
  void clearApprove() => $_clearField(2);
}

class RespondFollowRequestResponse extends $pb.GeneratedMessage {
  factory RespondFollowRequestResponse({
    FollowEntry? follower,
  }) {
    final result = RespondFollowRequestResponse._();
    if (follower != null) result.follower = follower;
    return result;
  }

  RespondFollowRequestResponse._();

  factory RespondFollowRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFollowRequestResponse()..mergeFromBuffer(data, registry);
  factory RespondFollowRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondFollowRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondFollowRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RespondFollowRequestResponse.$_createMessage)
    ..aOM<FollowEntry>(1, _omitFieldNames ? '' : 'follower',
        subBuilder: FollowEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFollowRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondFollowRequestResponse copyWith(
          void Function(RespondFollowRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondFollowRequestResponse))
          as RespondFollowRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondFollowRequestResponse() / RespondFollowRequestResponse.new instead')
  static RespondFollowRequestResponse create() =>
      RespondFollowRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondFollowRequestResponse._();
  @$core.override
  RespondFollowRequestResponse createEmptyInstance() =>
      RespondFollowRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondFollowRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondFollowRequestResponse>(
          RespondFollowRequestResponse.$_createMessage);
  static RespondFollowRequestResponse? _defaultInstance;

  /// The new follower, when approved.
  @$pb.TagNumber(1)
  FollowEntry get follower => $_getN(0);
  @$pb.TagNumber(1)
  set follower(FollowEntry value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFollower() => $_has(0);
  @$pb.TagNumber(1)
  void clearFollower() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowEntry ensureFollower() => $_ensure(0);
}

class CancelFollowRequestRequest extends $pb.GeneratedMessage {
  factory CancelFollowRequestRequest({
    $core.String? requestId,
  }) {
    final result = CancelFollowRequestRequest._();
    if (requestId != null) result.requestId = requestId;
    return result;
  }

  CancelFollowRequestRequest._();

  factory CancelFollowRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFollowRequestRequest()..mergeFromBuffer(data, registry);
  factory CancelFollowRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFollowRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelFollowRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CancelFollowRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFollowRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFollowRequestRequest copyWith(
          void Function(CancelFollowRequestRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CancelFollowRequestRequest))
          as CancelFollowRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelFollowRequestRequest() / CancelFollowRequestRequest.new instead')
  static CancelFollowRequestRequest create() => CancelFollowRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelFollowRequestRequest._();
  @$core.override
  CancelFollowRequestRequest createEmptyInstance() =>
      CancelFollowRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelFollowRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelFollowRequestRequest>(
          CancelFollowRequestRequest.$_createMessage);
  static CancelFollowRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);
}

class CancelFollowRequestResponse extends $pb.GeneratedMessage {
  factory CancelFollowRequestResponse() => CancelFollowRequestResponse._();

  CancelFollowRequestResponse._();

  factory CancelFollowRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFollowRequestResponse()..mergeFromBuffer(data, registry);
  factory CancelFollowRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelFollowRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelFollowRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CancelFollowRequestResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFollowRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelFollowRequestResponse copyWith(
          void Function(CancelFollowRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CancelFollowRequestResponse))
          as CancelFollowRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelFollowRequestResponse() / CancelFollowRequestResponse.new instead')
  static CancelFollowRequestResponse create() =>
      CancelFollowRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelFollowRequestResponse._();
  @$core.override
  CancelFollowRequestResponse createEmptyInstance() =>
      CancelFollowRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelFollowRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelFollowRequestResponse>(
          CancelFollowRequestResponse.$_createMessage);
  static CancelFollowRequestResponse? _defaultInstance;
}

/// One row of a follow list.
class FollowEntry extends $pb.GeneratedMessage {
  factory FollowEntry({
    $0.UserSummary? user,
    $1.Timestamp? followedAt,
    FollowRelation? relation,
    FollowPrefs? prefs,
  }) {
    final result = FollowEntry._();
    if (user != null) result.user = user;
    if (followedAt != null) result.followedAt = followedAt;
    if (relation != null) result.relation = relation;
    if (prefs != null) result.prefs = prefs;
    return result;
  }

  FollowEntry._();

  factory FollowEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowEntry()..mergeFromBuffer(data, registry);
  factory FollowEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowEntry.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'followedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<FollowRelation>(3, _omitFieldNames ? '' : 'relation',
        subBuilder: FollowRelation.$_createMessage)
    ..aOM<FollowPrefs>(4, _omitFieldNames ? '' : 'prefs',
        subBuilder: FollowPrefs.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowEntry copyWith(void Function(FollowEntry) updates) =>
      super.copyWith((message) => updates(message as FollowEntry))
          as FollowEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowEntry() / FollowEntry.new instead')
  static FollowEntry create() => FollowEntry._();
  static $pb.GeneratedMessage $_createMessage() => FollowEntry._();
  @$core.override
  FollowEntry createEmptyInstance() => FollowEntry._();
  @$core.pragma('dart2js:noInline')
  static FollowEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowEntry>(
          FollowEntry.$_createMessage);
  static FollowEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  /// When the follow in this list began.
  @$pb.TagNumber(2)
  $1.Timestamp get followedAt => $_getN(1);
  @$pb.TagNumber(2)
  set followedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFollowedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearFollowedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureFollowedAt() => $_ensure(1);

  /// What the viewer is to this user.
  @$pb.TagNumber(3)
  FollowRelation get relation => $_getN(2);
  @$pb.TagNumber(3)
  set relation(FollowRelation value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRelation() => $_has(2);
  @$pb.TagNumber(3)
  void clearRelation() => $_clearField(3);
  @$pb.TagNumber(3)
  FollowRelation ensureRelation() => $_ensure(2);

  /// The viewer's own preferences, set only in the viewer's FOLLOWING list.
  @$pb.TagNumber(4)
  FollowPrefs get prefs => $_getN(3);
  @$pb.TagNumber(4)
  set prefs(FollowPrefs value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPrefs() => $_has(3);
  @$pb.TagNumber(4)
  void clearPrefs() => $_clearField(4);
  @$pb.TagNumber(4)
  FollowPrefs ensurePrefs() => $_ensure(3);
}

/// What the follower keeps about one account they follow.
class FollowPrefs extends $pb.GeneratedMessage {
  factory FollowPrefs({
    $core.bool? muted,
    $1.Timestamp? mutedUntil,
    FollowNotifyLevel? notifyLevel,
  }) {
    final result = FollowPrefs._();
    if (muted != null) result.muted = muted;
    if (mutedUntil != null) result.mutedUntil = mutedUntil;
    if (notifyLevel != null) result.notifyLevel = notifyLevel;
    return result;
  }

  FollowPrefs._();

  factory FollowPrefs.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowPrefs()..mergeFromBuffer(data, registry);
  factory FollowPrefs.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowPrefs()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowPrefs',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowPrefs.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'muted')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'mutedUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<FollowNotifyLevel>(3, _omitFieldNames ? '' : 'notifyLevel',
        enumValues: FollowNotifyLevel.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowPrefs clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowPrefs copyWith(void Function(FollowPrefs) updates) =>
      super.copyWith((message) => updates(message as FollowPrefs))
          as FollowPrefs;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowPrefs() / FollowPrefs.new instead')
  static FollowPrefs create() => FollowPrefs._();
  static $pb.GeneratedMessage $_createMessage() => FollowPrefs._();
  @$core.override
  FollowPrefs createEmptyInstance() => FollowPrefs._();
  @$core.pragma('dart2js:noInline')
  static FollowPrefs getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowPrefs>(
          FollowPrefs.$_createMessage);
  static FollowPrefs? _defaultInstance;

  /// Muted: still followed, but left out of the follower's timelines.
  @$pb.TagNumber(1)
  $core.bool get muted => $_getBF(0);
  @$pb.TagNumber(1)
  set muted($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMuted() => $_has(0);
  @$pb.TagNumber(1)
  void clearMuted() => $_clearField(1);

  /// When a timed mute ends; unset for a mute without end (or no mute).
  @$pb.TagNumber(2)
  $1.Timestamp get mutedUntil => $_getN(1);
  @$pb.TagNumber(2)
  set mutedUntil($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMutedUntil() => $_has(1);
  @$pb.TagNumber(2)
  void clearMutedUntil() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureMutedUntil() => $_ensure(1);

  @$pb.TagNumber(3)
  FollowNotifyLevel get notifyLevel => $_getN(2);
  @$pb.TagNumber(3)
  set notifyLevel(FollowNotifyLevel value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasNotifyLevel() => $_has(2);
  @$pb.TagNumber(3)
  void clearNotifyLevel() => $_clearField(3);
}

class ListFollowsRequest extends $pb.GeneratedMessage {
  factory ListFollowsRequest({
    $core.String? userId,
    FollowList? list,
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = ListFollowsRequest._();
    if (userId != null) result.userId = userId;
    if (list != null) result.list = list;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListFollowsRequest._();

  factory ListFollowsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowsRequest()..mergeFromBuffer(data, registry);
  factory ListFollowsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<FollowList>(2, _omitFieldNames ? '' : 'list',
        enumValues: FollowList.values)
    ..aOS(3, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowsRequest copyWith(void Function(ListFollowsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFollowsRequest))
          as ListFollowsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFollowsRequest() / ListFollowsRequest.new instead')
  static ListFollowsRequest create() => ListFollowsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFollowsRequest._();
  @$core.override
  ListFollowsRequest createEmptyInstance() => ListFollowsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFollowsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowsRequest>(
          ListFollowsRequest.$_createMessage);
  static ListFollowsRequest? _defaultInstance;

  /// Empty = the caller.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  FollowList get list => $_getN(1);
  @$pb.TagNumber(2)
  set list(FollowList value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasList() => $_has(1);
  @$pb.TagNumber(2)
  void clearList() => $_clearField(2);

  /// Optional name/handle filter.
  @$pb.TagNumber(3)
  $core.String get query => $_getSZ(2);
  @$pb.TagNumber(3)
  set query($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasQuery() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuery() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.PageRequest get page => $_getN(3);
  @$pb.TagNumber(4)
  set page($0.PageRequest value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPage() => $_has(3);
  @$pb.TagNumber(4)
  void clearPage() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.PageRequest ensurePage() => $_ensure(3);
}

class ListFollowsResponse extends $pb.GeneratedMessage {
  factory ListFollowsResponse({
    $core.Iterable<FollowEntry>? entries,
    $0.PageInfo? page,
    $core.int? total,
  }) {
    final result = ListFollowsResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    if (total != null) result.total = total;
    return result;
  }

  ListFollowsResponse._();

  factory ListFollowsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowsResponse()..mergeFromBuffer(data, registry);
  factory ListFollowsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowsResponse.$_createMessage)
    ..pPM<FollowEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: FollowEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'total')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowsResponse copyWith(void Function(ListFollowsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFollowsResponse))
          as ListFollowsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListFollowsResponse() / ListFollowsResponse.new instead')
  static ListFollowsResponse create() => ListFollowsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFollowsResponse._();
  @$core.override
  ListFollowsResponse createEmptyInstance() => ListFollowsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFollowsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowsResponse>(
          ListFollowsResponse.$_createMessage);
  static ListFollowsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FollowEntry> get entries => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  /// Rows matching the query, as the caller may see them.
  @$pb.TagNumber(3)
  $core.int get total => $_getIZ(2);
  @$pb.TagNumber(3)
  set total($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotal() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotal() => $_clearField(3);
}

class GetFollowSummaryRequest extends $pb.GeneratedMessage {
  factory GetFollowSummaryRequest({
    $core.String? userId,
  }) {
    final result = GetFollowSummaryRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetFollowSummaryRequest._();

  factory GetFollowSummaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSummaryRequest()..mergeFromBuffer(data, registry);
  factory GetFollowSummaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSummaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowSummaryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFollowSummaryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSummaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSummaryRequest copyWith(
          void Function(GetFollowSummaryRequest) updates) =>
      super.copyWith((message) => updates(message as GetFollowSummaryRequest))
          as GetFollowSummaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowSummaryRequest() / GetFollowSummaryRequest.new instead')
  static GetFollowSummaryRequest create() => GetFollowSummaryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFollowSummaryRequest._();
  @$core.override
  GetFollowSummaryRequest createEmptyInstance() => GetFollowSummaryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFollowSummaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowSummaryRequest>(
          GetFollowSummaryRequest.$_createMessage);
  static GetFollowSummaryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetFollowSummaryResponse extends $pb.GeneratedMessage {
  factory GetFollowSummaryResponse({
    FollowSummary? summary,
  }) {
    final result = GetFollowSummaryResponse._();
    if (summary != null) result.summary = summary;
    return result;
  }

  GetFollowSummaryResponse._();

  factory GetFollowSummaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSummaryResponse()..mergeFromBuffer(data, registry);
  factory GetFollowSummaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSummaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowSummaryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFollowSummaryResponse.$_createMessage)
    ..aOM<FollowSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: FollowSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSummaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSummaryResponse copyWith(
          void Function(GetFollowSummaryResponse) updates) =>
      super.copyWith((message) => updates(message as GetFollowSummaryResponse))
          as GetFollowSummaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowSummaryResponse() / GetFollowSummaryResponse.new instead')
  static GetFollowSummaryResponse create() => GetFollowSummaryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFollowSummaryResponse._();
  @$core.override
  GetFollowSummaryResponse createEmptyInstance() =>
      GetFollowSummaryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFollowSummaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowSummaryResponse>(
          GetFollowSummaryResponse.$_createMessage);
  static GetFollowSummaryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FollowSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(FollowSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowSummary ensureSummary() => $_ensure(0);
}

/// A user's follow numbers as the viewer sees them.
class FollowSummary extends $pb.GeneratedMessage {
  factory FollowSummary({
    $core.String? userId,
    $core.int? followerCount,
    $core.int? followingCount,
    FollowRelation? relation,
    $core.bool? locked,
    $core.int? knownFollowerCount,
    $core.Iterable<$0.UserSummary>? knownFollowers,
    FollowPrefs? prefs,
  }) {
    final result = FollowSummary._();
    if (userId != null) result.userId = userId;
    if (followerCount != null) result.followerCount = followerCount;
    if (followingCount != null) result.followingCount = followingCount;
    if (relation != null) result.relation = relation;
    if (locked != null) result.locked = locked;
    if (knownFollowerCount != null)
      result.knownFollowerCount = knownFollowerCount;
    if (knownFollowers != null) result.knownFollowers.addAll(knownFollowers);
    if (prefs != null) result.prefs = prefs;
    return result;
  }

  FollowSummary._();

  factory FollowSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSummary()..mergeFromBuffer(data, registry);
  factory FollowSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aI(2, _omitFieldNames ? '' : 'followerCount')
    ..aI(3, _omitFieldNames ? '' : 'followingCount')
    ..aOM<FollowRelation>(4, _omitFieldNames ? '' : 'relation',
        subBuilder: FollowRelation.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'locked')
    ..aI(6, _omitFieldNames ? '' : 'knownFollowerCount')
    ..pPM<$0.UserSummary>(7, _omitFieldNames ? '' : 'knownFollowers',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<FollowPrefs>(8, _omitFieldNames ? '' : 'prefs',
        subBuilder: FollowPrefs.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSummary copyWith(void Function(FollowSummary) updates) =>
      super.copyWith((message) => updates(message as FollowSummary))
          as FollowSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowSummary() / FollowSummary.new instead')
  static FollowSummary create() => FollowSummary._();
  static $pb.GeneratedMessage $_createMessage() => FollowSummary._();
  @$core.override
  FollowSummary createEmptyInstance() => FollowSummary._();
  @$core.pragma('dart2js:noInline')
  static FollowSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowSummary>(
          FollowSummary.$_createMessage);
  static FollowSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Counted like the lists: active accounts, without people in a block
  /// with the viewer.
  @$pb.TagNumber(2)
  $core.int get followerCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set followerCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFollowerCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearFollowerCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get followingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set followingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFollowingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearFollowingCount() => $_clearField(3);

  @$pb.TagNumber(4)
  FollowRelation get relation => $_getN(3);
  @$pb.TagNumber(4)
  set relation(FollowRelation value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasRelation() => $_has(3);
  @$pb.TagNumber(4)
  void clearRelation() => $_clearField(4);
  @$pb.TagNumber(4)
  FollowRelation ensureRelation() => $_ensure(3);

  /// The account approves its followers.
  @$pb.TagNumber(5)
  $core.bool get locked => $_getBF(4);
  @$pb.TagNumber(5)
  set locked($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLocked() => $_has(4);
  @$pb.TagNumber(5)
  void clearLocked() => $_clearField(5);

  /// Followers of the user whom the viewer follows ("followed by A, B and
  /// N others"); empty unless the user's lists are visible to the viewer.
  @$pb.TagNumber(6)
  $core.int get knownFollowerCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set knownFollowerCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasKnownFollowerCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearKnownFollowerCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $pb.PbList<$0.UserSummary> get knownFollowers => $_getList(6);

  /// The viewer's preferences, when they follow the user.
  @$pb.TagNumber(8)
  FollowPrefs get prefs => $_getN(7);
  @$pb.TagNumber(8)
  set prefs(FollowPrefs value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPrefs() => $_has(7);
  @$pb.TagNumber(8)
  void clearPrefs() => $_clearField(8);
  @$pb.TagNumber(8)
  FollowPrefs ensurePrefs() => $_ensure(7);
}

class UpdateFollowPrefsRequest extends $pb.GeneratedMessage {
  factory UpdateFollowPrefsRequest({
    $core.String? userId,
    $core.bool? muted,
    $fixnum.Int64? muteSeconds,
    FollowNotifyLevel? notifyLevel,
  }) {
    final result = UpdateFollowPrefsRequest._();
    if (userId != null) result.userId = userId;
    if (muted != null) result.muted = muted;
    if (muteSeconds != null) result.muteSeconds = muteSeconds;
    if (notifyLevel != null) result.notifyLevel = notifyLevel;
    return result;
  }

  UpdateFollowPrefsRequest._();

  factory UpdateFollowPrefsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowPrefsRequest()..mergeFromBuffer(data, registry);
  factory UpdateFollowPrefsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowPrefsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFollowPrefsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFollowPrefsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'muted')
    ..aInt64(3, _omitFieldNames ? '' : 'muteSeconds')
    ..aE<FollowNotifyLevel>(4, _omitFieldNames ? '' : 'notifyLevel',
        enumValues: FollowNotifyLevel.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowPrefsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowPrefsRequest copyWith(
          void Function(UpdateFollowPrefsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateFollowPrefsRequest))
          as UpdateFollowPrefsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFollowPrefsRequest() / UpdateFollowPrefsRequest.new instead')
  static UpdateFollowPrefsRequest create() => UpdateFollowPrefsRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateFollowPrefsRequest._();
  @$core.override
  UpdateFollowPrefsRequest createEmptyInstance() =>
      UpdateFollowPrefsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateFollowPrefsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFollowPrefsRequest>(
          UpdateFollowPrefsRequest.$_createMessage);
  static UpdateFollowPrefsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Mute or unmute.
  @$pb.TagNumber(2)
  $core.bool get muted => $_getBF(1);
  @$pb.TagNumber(2)
  set muted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMuted() => $_has(1);
  @$pb.TagNumber(2)
  void clearMuted() => $_clearField(2);

  /// With `muted: true`: how long, in seconds (1 hour to 365 days);
  /// 0 = until unmuted.
  @$pb.TagNumber(3)
  $fixnum.Int64 get muteSeconds => $_getI64(2);
  @$pb.TagNumber(3)
  set muteSeconds($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMuteSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearMuteSeconds() => $_clearField(3);

  @$pb.TagNumber(4)
  FollowNotifyLevel get notifyLevel => $_getN(3);
  @$pb.TagNumber(4)
  set notifyLevel(FollowNotifyLevel value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasNotifyLevel() => $_has(3);
  @$pb.TagNumber(4)
  void clearNotifyLevel() => $_clearField(4);
}

class UpdateFollowPrefsResponse extends $pb.GeneratedMessage {
  factory UpdateFollowPrefsResponse({
    FollowPrefs? prefs,
  }) {
    final result = UpdateFollowPrefsResponse._();
    if (prefs != null) result.prefs = prefs;
    return result;
  }

  UpdateFollowPrefsResponse._();

  factory UpdateFollowPrefsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowPrefsResponse()..mergeFromBuffer(data, registry);
  factory UpdateFollowPrefsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowPrefsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFollowPrefsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFollowPrefsResponse.$_createMessage)
    ..aOM<FollowPrefs>(1, _omitFieldNames ? '' : 'prefs',
        subBuilder: FollowPrefs.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowPrefsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowPrefsResponse copyWith(
          void Function(UpdateFollowPrefsResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateFollowPrefsResponse))
          as UpdateFollowPrefsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFollowPrefsResponse() / UpdateFollowPrefsResponse.new instead')
  static UpdateFollowPrefsResponse create() => UpdateFollowPrefsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFollowPrefsResponse._();
  @$core.override
  UpdateFollowPrefsResponse createEmptyInstance() =>
      UpdateFollowPrefsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateFollowPrefsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFollowPrefsResponse>(
          UpdateFollowPrefsResponse.$_createMessage);
  static UpdateFollowPrefsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FollowPrefs get prefs => $_getN(0);
  @$pb.TagNumber(1)
  set prefs(FollowPrefs value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrefs() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrefs() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowPrefs ensurePrefs() => $_ensure(0);
}

class FollowSettings extends $pb.GeneratedMessage {
  factory FollowSettings({
    $core.bool? locked,
  }) {
    final result = FollowSettings._();
    if (locked != null) result.locked = locked;
    return result;
  }

  FollowSettings._();

  factory FollowSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSettings()..mergeFromBuffer(data, registry);
  factory FollowSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowSettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'locked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSettings copyWith(void Function(FollowSettings) updates) =>
      super.copyWith((message) => updates(message as FollowSettings))
          as FollowSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowSettings() / FollowSettings.new instead')
  static FollowSettings create() => FollowSettings._();
  static $pb.GeneratedMessage $_createMessage() => FollowSettings._();
  @$core.override
  FollowSettings createEmptyInstance() => FollowSettings._();
  @$core.pragma('dart2js:noInline')
  static FollowSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowSettings>(
          FollowSettings.$_createMessage);
  static FollowSettings? _defaultInstance;

  /// New followers need the owner's approval, and what the owner shares
  /// publicly is shown to their followers (and friends) only.
  @$pb.TagNumber(1)
  $core.bool get locked => $_getBF(0);
  @$pb.TagNumber(1)
  set locked($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLocked() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocked() => $_clearField(1);
}

class GetFollowSettingsRequest extends $pb.GeneratedMessage {
  factory GetFollowSettingsRequest() => GetFollowSettingsRequest._();

  GetFollowSettingsRequest._();

  factory GetFollowSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetFollowSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFollowSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSettingsRequest copyWith(
          void Function(GetFollowSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetFollowSettingsRequest))
          as GetFollowSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowSettingsRequest() / GetFollowSettingsRequest.new instead')
  static GetFollowSettingsRequest create() => GetFollowSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFollowSettingsRequest._();
  @$core.override
  GetFollowSettingsRequest createEmptyInstance() =>
      GetFollowSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFollowSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowSettingsRequest>(
          GetFollowSettingsRequest.$_createMessage);
  static GetFollowSettingsRequest? _defaultInstance;
}

class GetFollowSettingsResponse extends $pb.GeneratedMessage {
  factory GetFollowSettingsResponse({
    FollowSettings? settings,
    $core.int? pendingRequestCount,
  }) {
    final result = GetFollowSettingsResponse._();
    if (settings != null) result.settings = settings;
    if (pendingRequestCount != null)
      result.pendingRequestCount = pendingRequestCount;
    return result;
  }

  GetFollowSettingsResponse._();

  factory GetFollowSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetFollowSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetFollowSettingsResponse.$_createMessage)
    ..aOM<FollowSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FollowSettings.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'pendingRequestCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowSettingsResponse copyWith(
          void Function(GetFollowSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetFollowSettingsResponse))
          as GetFollowSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowSettingsResponse() / GetFollowSettingsResponse.new instead')
  static GetFollowSettingsResponse create() => GetFollowSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFollowSettingsResponse._();
  @$core.override
  GetFollowSettingsResponse createEmptyInstance() =>
      GetFollowSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFollowSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowSettingsResponse>(
          GetFollowSettingsResponse.$_createMessage);
  static GetFollowSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FollowSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FollowSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowSettings ensureSettings() => $_ensure(0);

  /// Requests waiting for the caller's answer.
  @$pb.TagNumber(2)
  $core.int get pendingRequestCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set pendingRequestCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPendingRequestCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPendingRequestCount() => $_clearField(2);
}

class UpdateFollowSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateFollowSettingsRequest({
    FollowSettings? settings,
  }) {
    final result = UpdateFollowSettingsRequest._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateFollowSettingsRequest._();

  factory UpdateFollowSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateFollowSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFollowSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFollowSettingsRequest.$_createMessage)
    ..aOM<FollowSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FollowSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowSettingsRequest copyWith(
          void Function(UpdateFollowSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateFollowSettingsRequest))
          as UpdateFollowSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFollowSettingsRequest() / UpdateFollowSettingsRequest.new instead')
  static UpdateFollowSettingsRequest create() =>
      UpdateFollowSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFollowSettingsRequest._();
  @$core.override
  UpdateFollowSettingsRequest createEmptyInstance() =>
      UpdateFollowSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateFollowSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFollowSettingsRequest>(
          UpdateFollowSettingsRequest.$_createMessage);
  static UpdateFollowSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  FollowSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FollowSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowSettings ensureSettings() => $_ensure(0);
}

class UpdateFollowSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateFollowSettingsResponse({
    FollowSettings? settings,
    $core.int? approvedRequestCount,
  }) {
    final result = UpdateFollowSettingsResponse._();
    if (settings != null) result.settings = settings;
    if (approvedRequestCount != null)
      result.approvedRequestCount = approvedRequestCount;
    return result;
  }

  UpdateFollowSettingsResponse._();

  factory UpdateFollowSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateFollowSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFollowSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFollowSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateFollowSettingsResponse.$_createMessage)
    ..aOM<FollowSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: FollowSettings.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'approvedRequestCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFollowSettingsResponse copyWith(
          void Function(UpdateFollowSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateFollowSettingsResponse))
          as UpdateFollowSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateFollowSettingsResponse() / UpdateFollowSettingsResponse.new instead')
  static UpdateFollowSettingsResponse create() =>
      UpdateFollowSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateFollowSettingsResponse._();
  @$core.override
  UpdateFollowSettingsResponse createEmptyInstance() =>
      UpdateFollowSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateFollowSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFollowSettingsResponse>(
          UpdateFollowSettingsResponse.$_createMessage);
  static UpdateFollowSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FollowSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(FollowSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  FollowSettings ensureSettings() => $_ensure(0);

  /// Requests approved because the account was unlocked.
  @$pb.TagNumber(2)
  $core.int get approvedRequestCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set approvedRequestCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApprovedRequestCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearApprovedRequestCount() => $_clearField(2);
}

class FollowSuggestion extends $pb.GeneratedMessage {
  factory FollowSuggestion({
    $0.UserSummary? user,
    $core.Iterable<$core.String>? reasons,
    $core.Iterable<$0.UserSummary>? followedBy,
    $core.int? followedByCount,
    FollowRelation? relation,
  }) {
    final result = FollowSuggestion._();
    if (user != null) result.user = user;
    if (reasons != null) result.reasons.addAll(reasons);
    if (followedBy != null) result.followedBy.addAll(followedBy);
    if (followedByCount != null) result.followedByCount = followedByCount;
    if (relation != null) result.relation = relation;
    return result;
  }

  FollowSuggestion._();

  factory FollowSuggestion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSuggestion()..mergeFromBuffer(data, registry);
  factory FollowSuggestion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowSuggestion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowSuggestion',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: FollowSuggestion.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'reasons')
    ..pPM<$0.UserSummary>(3, _omitFieldNames ? '' : 'followedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'followedByCount')
    ..aOM<FollowRelation>(5, _omitFieldNames ? '' : 'relation',
        subBuilder: FollowRelation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSuggestion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowSuggestion copyWith(void Function(FollowSuggestion) updates) =>
      super.copyWith((message) => updates(message as FollowSuggestion))
          as FollowSuggestion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowSuggestion() / FollowSuggestion.new instead')
  static FollowSuggestion create() => FollowSuggestion._();
  static $pb.GeneratedMessage $_createMessage() => FollowSuggestion._();
  @$core.override
  FollowSuggestion createEmptyInstance() => FollowSuggestion._();
  @$core.pragma('dart2js:noInline')
  static FollowSuggestion getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowSuggestion>(
          FollowSuggestion.$_createMessage);
  static FollowSuggestion? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  /// Why, strongest first: FOLLOWS_YOU | FRIEND_OF_FRIEND |
  /// FOLLOWED_BY_FOLLOWING | POPULAR_AT_SCHOOL, or a reason another domain
  /// contributes (POPULAR_IN_COMMUNITY).
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get reasons => $_getList(1);

  /// People the caller follows who follow this user (up to 3), when the
  /// user's lists are visible to the caller.
  @$pb.TagNumber(3)
  $pb.PbList<$0.UserSummary> get followedBy => $_getList(2);

  @$pb.TagNumber(4)
  $core.int get followedByCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set followedByCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasFollowedByCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearFollowedByCount() => $_clearField(4);

  @$pb.TagNumber(5)
  FollowRelation get relation => $_getN(4);
  @$pb.TagNumber(5)
  set relation(FollowRelation value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasRelation() => $_has(4);
  @$pb.TagNumber(5)
  void clearRelation() => $_clearField(5);
  @$pb.TagNumber(5)
  FollowRelation ensureRelation() => $_ensure(4);
}

class ListFollowSuggestionsRequest extends $pb.GeneratedMessage {
  factory ListFollowSuggestionsRequest({
    $core.int? limit,
  }) {
    final result = ListFollowSuggestionsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListFollowSuggestionsRequest._();

  factory ListFollowSuggestionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowSuggestionsRequest()..mergeFromBuffer(data, registry);
  factory ListFollowSuggestionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowSuggestionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowSuggestionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowSuggestionsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowSuggestionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowSuggestionsRequest copyWith(
          void Function(ListFollowSuggestionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFollowSuggestionsRequest))
          as ListFollowSuggestionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowSuggestionsRequest() / ListFollowSuggestionsRequest.new instead')
  static ListFollowSuggestionsRequest create() =>
      ListFollowSuggestionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowSuggestionsRequest._();
  @$core.override
  ListFollowSuggestionsRequest createEmptyInstance() =>
      ListFollowSuggestionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFollowSuggestionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowSuggestionsRequest>(
          ListFollowSuggestionsRequest.$_createMessage);
  static ListFollowSuggestionsRequest? _defaultInstance;

  /// 0 = 20; at most 50.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListFollowSuggestionsResponse extends $pb.GeneratedMessage {
  factory ListFollowSuggestionsResponse({
    $core.Iterable<FollowSuggestion>? suggestions,
  }) {
    final result = ListFollowSuggestionsResponse._();
    if (suggestions != null) result.suggestions.addAll(suggestions);
    return result;
  }

  ListFollowSuggestionsResponse._();

  factory ListFollowSuggestionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowSuggestionsResponse()..mergeFromBuffer(data, registry);
  factory ListFollowSuggestionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowSuggestionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowSuggestionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListFollowSuggestionsResponse.$_createMessage)
    ..pPM<FollowSuggestion>(1, _omitFieldNames ? '' : 'suggestions',
        subBuilder: FollowSuggestion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowSuggestionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowSuggestionsResponse copyWith(
          void Function(ListFollowSuggestionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFollowSuggestionsResponse))
          as ListFollowSuggestionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowSuggestionsResponse() / ListFollowSuggestionsResponse.new instead')
  static ListFollowSuggestionsResponse create() =>
      ListFollowSuggestionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowSuggestionsResponse._();
  @$core.override
  ListFollowSuggestionsResponse createEmptyInstance() =>
      ListFollowSuggestionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFollowSuggestionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowSuggestionsResponse>(
          ListFollowSuggestionsResponse.$_createMessage);
  static ListFollowSuggestionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FollowSuggestion> get suggestions => $_getList(0);
}

class DismissFollowSuggestionRequest extends $pb.GeneratedMessage {
  factory DismissFollowSuggestionRequest({
    $core.String? userId,
  }) {
    final result = DismissFollowSuggestionRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  DismissFollowSuggestionRequest._();

  factory DismissFollowSuggestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissFollowSuggestionRequest()..mergeFromBuffer(data, registry);
  factory DismissFollowSuggestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissFollowSuggestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissFollowSuggestionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DismissFollowSuggestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissFollowSuggestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissFollowSuggestionRequest copyWith(
          void Function(DismissFollowSuggestionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DismissFollowSuggestionRequest))
          as DismissFollowSuggestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissFollowSuggestionRequest() / DismissFollowSuggestionRequest.new instead')
  static DismissFollowSuggestionRequest create() =>
      DismissFollowSuggestionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DismissFollowSuggestionRequest._();
  @$core.override
  DismissFollowSuggestionRequest createEmptyInstance() =>
      DismissFollowSuggestionRequest._();
  @$core.pragma('dart2js:noInline')
  static DismissFollowSuggestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissFollowSuggestionRequest>(
          DismissFollowSuggestionRequest.$_createMessage);
  static DismissFollowSuggestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class DismissFollowSuggestionResponse extends $pb.GeneratedMessage {
  factory DismissFollowSuggestionResponse() =>
      DismissFollowSuggestionResponse._();

  DismissFollowSuggestionResponse._();

  factory DismissFollowSuggestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissFollowSuggestionResponse()..mergeFromBuffer(data, registry);
  factory DismissFollowSuggestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissFollowSuggestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissFollowSuggestionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DismissFollowSuggestionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissFollowSuggestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissFollowSuggestionResponse copyWith(
          void Function(DismissFollowSuggestionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DismissFollowSuggestionResponse))
          as DismissFollowSuggestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissFollowSuggestionResponse() / DismissFollowSuggestionResponse.new instead')
  static DismissFollowSuggestionResponse create() =>
      DismissFollowSuggestionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DismissFollowSuggestionResponse._();
  @$core.override
  DismissFollowSuggestionResponse createEmptyInstance() =>
      DismissFollowSuggestionResponse._();
  @$core.pragma('dart2js:noInline')
  static DismissFollowSuggestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissFollowSuggestionResponse>(
          DismissFollowSuggestionResponse.$_createMessage);
  static DismissFollowSuggestionResponse? _defaultInstance;
}

class Circle extends $pb.GeneratedMessage {
  factory Circle({
    $core.String? id,
    CircleKind? kind,
    $core.String? name,
    $core.String? emoji,
    CircleColor? color,
    $core.int? memberCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Circle._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (color != null) result.color = color;
    if (memberCount != null) result.memberCount = memberCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Circle._();

  factory Circle.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Circle()..mergeFromBuffer(data, registry);
  factory Circle.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Circle()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Circle',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: Circle.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<CircleKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: CircleKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aE<CircleColor>(5, _omitFieldNames ? '' : 'color',
        enumValues: CircleColor.values)
    ..aI(6, _omitFieldNames ? '' : 'memberCount')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Circle clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Circle copyWith(void Function(Circle) updates) =>
      super.copyWith((message) => updates(message as Circle)) as Circle;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Circle() / Circle.new instead')
  static Circle create() => Circle._();
  static $pb.GeneratedMessage $_createMessage() => Circle._();
  @$core.override
  Circle createEmptyInstance() => Circle._();
  @$core.pragma('dart2js:noInline')
  static Circle getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Circle>(Circle.$_createMessage);
  static Circle? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  CircleKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(CircleKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Empty for close friends (clients show their own words for it).
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// One emoji, or empty.
  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  @$pb.TagNumber(5)
  CircleColor get color => $_getN(4);
  @$pb.TagNumber(5)
  set color(CircleColor value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasColor() => $_has(4);
  @$pb.TagNumber(5)
  void clearColor() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get memberCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set memberCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMemberCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearMemberCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureCreatedAt() => $_ensure(6);

  @$pb.TagNumber(8)
  $1.Timestamp get updatedAt => $_getN(7);
  @$pb.TagNumber(8)
  set updatedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasUpdatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearUpdatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureUpdatedAt() => $_ensure(7);
}

class ListCirclesRequest extends $pb.GeneratedMessage {
  factory ListCirclesRequest() => ListCirclesRequest._();

  ListCirclesRequest._();

  factory ListCirclesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCirclesRequest()..mergeFromBuffer(data, registry);
  factory ListCirclesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCirclesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCirclesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCirclesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCirclesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCirclesRequest copyWith(void Function(ListCirclesRequest) updates) =>
      super.copyWith((message) => updates(message as ListCirclesRequest))
          as ListCirclesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListCirclesRequest() / ListCirclesRequest.new instead')
  static ListCirclesRequest create() => ListCirclesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCirclesRequest._();
  @$core.override
  ListCirclesRequest createEmptyInstance() => ListCirclesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCirclesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCirclesRequest>(
          ListCirclesRequest.$_createMessage);
  static ListCirclesRequest? _defaultInstance;
}

class ListCirclesResponse extends $pb.GeneratedMessage {
  factory ListCirclesResponse({
    $core.Iterable<Circle>? circles,
  }) {
    final result = ListCirclesResponse._();
    if (circles != null) result.circles.addAll(circles);
    return result;
  }

  ListCirclesResponse._();

  factory ListCirclesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCirclesResponse()..mergeFromBuffer(data, registry);
  factory ListCirclesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCirclesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCirclesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCirclesResponse.$_createMessage)
    ..pPM<Circle>(1, _omitFieldNames ? '' : 'circles',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCirclesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCirclesResponse copyWith(void Function(ListCirclesResponse) updates) =>
      super.copyWith((message) => updates(message as ListCirclesResponse))
          as ListCirclesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListCirclesResponse() / ListCirclesResponse.new instead')
  static ListCirclesResponse create() => ListCirclesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCirclesResponse._();
  @$core.override
  ListCirclesResponse createEmptyInstance() => ListCirclesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCirclesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCirclesResponse>(
          ListCirclesResponse.$_createMessage);
  static ListCirclesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Circle> get circles => $_getList(0);
}

class GetCircleRequest extends $pb.GeneratedMessage {
  factory GetCircleRequest({
    $core.String? circleId,
  }) {
    final result = GetCircleRequest._();
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  GetCircleRequest._();

  factory GetCircleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCircleRequest()..mergeFromBuffer(data, registry);
  factory GetCircleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCircleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCircleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetCircleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCircleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCircleRequest copyWith(void Function(GetCircleRequest) updates) =>
      super.copyWith((message) => updates(message as GetCircleRequest))
          as GetCircleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCircleRequest() / GetCircleRequest.new instead')
  static GetCircleRequest create() => GetCircleRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCircleRequest._();
  @$core.override
  GetCircleRequest createEmptyInstance() => GetCircleRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCircleRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCircleRequest>(
          GetCircleRequest.$_createMessage);
  static GetCircleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);
}

class GetCircleResponse extends $pb.GeneratedMessage {
  factory GetCircleResponse({
    Circle? circle,
  }) {
    final result = GetCircleResponse._();
    if (circle != null) result.circle = circle;
    return result;
  }

  GetCircleResponse._();

  factory GetCircleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCircleResponse()..mergeFromBuffer(data, registry);
  factory GetCircleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCircleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCircleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: GetCircleResponse.$_createMessage)
    ..aOM<Circle>(1, _omitFieldNames ? '' : 'circle',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCircleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCircleResponse copyWith(void Function(GetCircleResponse) updates) =>
      super.copyWith((message) => updates(message as GetCircleResponse))
          as GetCircleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCircleResponse() / GetCircleResponse.new instead')
  static GetCircleResponse create() => GetCircleResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCircleResponse._();
  @$core.override
  GetCircleResponse createEmptyInstance() => GetCircleResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCircleResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCircleResponse>(
          GetCircleResponse.$_createMessage);
  static GetCircleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Circle get circle => $_getN(0);
  @$pb.TagNumber(1)
  set circle(Circle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCircle() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircle() => $_clearField(1);
  @$pb.TagNumber(1)
  Circle ensureCircle() => $_ensure(0);
}

class CreateCircleRequest extends $pb.GeneratedMessage {
  factory CreateCircleRequest({
    $core.String? name,
    $core.String? emoji,
    CircleColor? color,
  }) {
    final result = CreateCircleRequest._();
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (color != null) result.color = color;
    return result;
  }

  CreateCircleRequest._();

  factory CreateCircleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCircleRequest()..mergeFromBuffer(data, registry);
  factory CreateCircleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCircleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCircleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CreateCircleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aE<CircleColor>(3, _omitFieldNames ? '' : 'color',
        enumValues: CircleColor.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCircleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCircleRequest copyWith(void Function(CreateCircleRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCircleRequest))
          as CreateCircleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateCircleRequest() / CreateCircleRequest.new instead')
  static CreateCircleRequest create() => CreateCircleRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCircleRequest._();
  @$core.override
  CreateCircleRequest createEmptyInstance() => CreateCircleRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCircleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCircleRequest>(
          CreateCircleRequest.$_createMessage);
  static CreateCircleRequest? _defaultInstance;

  /// 1-30 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  @$pb.TagNumber(3)
  CircleColor get color => $_getN(2);
  @$pb.TagNumber(3)
  set color(CircleColor value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);
}

class CreateCircleResponse extends $pb.GeneratedMessage {
  factory CreateCircleResponse({
    Circle? circle,
  }) {
    final result = CreateCircleResponse._();
    if (circle != null) result.circle = circle;
    return result;
  }

  CreateCircleResponse._();

  factory CreateCircleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCircleResponse()..mergeFromBuffer(data, registry);
  factory CreateCircleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCircleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCircleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CreateCircleResponse.$_createMessage)
    ..aOM<Circle>(1, _omitFieldNames ? '' : 'circle',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCircleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCircleResponse copyWith(void Function(CreateCircleResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCircleResponse))
          as CreateCircleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCircleResponse() / CreateCircleResponse.new instead')
  static CreateCircleResponse create() => CreateCircleResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCircleResponse._();
  @$core.override
  CreateCircleResponse createEmptyInstance() => CreateCircleResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCircleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCircleResponse>(
          CreateCircleResponse.$_createMessage);
  static CreateCircleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Circle get circle => $_getN(0);
  @$pb.TagNumber(1)
  set circle(Circle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCircle() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircle() => $_clearField(1);
  @$pb.TagNumber(1)
  Circle ensureCircle() => $_ensure(0);
}

class UpdateCircleRequest extends $pb.GeneratedMessage {
  factory UpdateCircleRequest({
    $core.String? circleId,
    $core.String? name,
    $core.String? emoji,
    CircleColor? color,
  }) {
    final result = UpdateCircleRequest._();
    if (circleId != null) result.circleId = circleId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (color != null) result.color = color;
    return result;
  }

  UpdateCircleRequest._();

  factory UpdateCircleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCircleRequest()..mergeFromBuffer(data, registry);
  factory UpdateCircleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCircleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCircleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateCircleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aE<CircleColor>(4, _omitFieldNames ? '' : 'color',
        enumValues: CircleColor.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCircleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCircleRequest copyWith(void Function(UpdateCircleRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateCircleRequest))
          as UpdateCircleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateCircleRequest() / UpdateCircleRequest.new instead')
  static UpdateCircleRequest create() => UpdateCircleRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCircleRequest._();
  @$core.override
  UpdateCircleRequest createEmptyInstance() => UpdateCircleRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateCircleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCircleRequest>(
          UpdateCircleRequest.$_createMessage);
  static UpdateCircleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Empty clears it.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  CircleColor get color => $_getN(3);
  @$pb.TagNumber(4)
  set color(CircleColor value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasColor() => $_has(3);
  @$pb.TagNumber(4)
  void clearColor() => $_clearField(4);
}

class UpdateCircleResponse extends $pb.GeneratedMessage {
  factory UpdateCircleResponse({
    Circle? circle,
  }) {
    final result = UpdateCircleResponse._();
    if (circle != null) result.circle = circle;
    return result;
  }

  UpdateCircleResponse._();

  factory UpdateCircleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCircleResponse()..mergeFromBuffer(data, registry);
  factory UpdateCircleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCircleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCircleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: UpdateCircleResponse.$_createMessage)
    ..aOM<Circle>(1, _omitFieldNames ? '' : 'circle',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCircleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCircleResponse copyWith(void Function(UpdateCircleResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateCircleResponse))
          as UpdateCircleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCircleResponse() / UpdateCircleResponse.new instead')
  static UpdateCircleResponse create() => UpdateCircleResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCircleResponse._();
  @$core.override
  UpdateCircleResponse createEmptyInstance() => UpdateCircleResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateCircleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCircleResponse>(
          UpdateCircleResponse.$_createMessage);
  static UpdateCircleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Circle get circle => $_getN(0);
  @$pb.TagNumber(1)
  set circle(Circle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCircle() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircle() => $_clearField(1);
  @$pb.TagNumber(1)
  Circle ensureCircle() => $_ensure(0);
}

class DeleteCircleRequest extends $pb.GeneratedMessage {
  factory DeleteCircleRequest({
    $core.String? circleId,
  }) {
    final result = DeleteCircleRequest._();
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  DeleteCircleRequest._();

  factory DeleteCircleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCircleRequest()..mergeFromBuffer(data, registry);
  factory DeleteCircleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCircleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCircleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DeleteCircleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCircleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCircleRequest copyWith(void Function(DeleteCircleRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCircleRequest))
          as DeleteCircleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteCircleRequest() / DeleteCircleRequest.new instead')
  static DeleteCircleRequest create() => DeleteCircleRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCircleRequest._();
  @$core.override
  DeleteCircleRequest createEmptyInstance() => DeleteCircleRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCircleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCircleRequest>(
          DeleteCircleRequest.$_createMessage);
  static DeleteCircleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);
}

class DeleteCircleResponse extends $pb.GeneratedMessage {
  factory DeleteCircleResponse() => DeleteCircleResponse._();

  DeleteCircleResponse._();

  factory DeleteCircleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCircleResponse()..mergeFromBuffer(data, registry);
  factory DeleteCircleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCircleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCircleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: DeleteCircleResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCircleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCircleResponse copyWith(void Function(DeleteCircleResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCircleResponse))
          as DeleteCircleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCircleResponse() / DeleteCircleResponse.new instead')
  static DeleteCircleResponse create() => DeleteCircleResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCircleResponse._();
  @$core.override
  DeleteCircleResponse createEmptyInstance() => DeleteCircleResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCircleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCircleResponse>(
          DeleteCircleResponse.$_createMessage);
  static DeleteCircleResponse? _defaultInstance;
}

class ReorderCirclesRequest extends $pb.GeneratedMessage {
  factory ReorderCirclesRequest({
    $core.Iterable<$core.String>? circleIds,
  }) {
    final result = ReorderCirclesRequest._();
    if (circleIds != null) result.circleIds.addAll(circleIds);
    return result;
  }

  ReorderCirclesRequest._();

  factory ReorderCirclesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCirclesRequest()..mergeFromBuffer(data, registry);
  factory ReorderCirclesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCirclesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderCirclesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ReorderCirclesRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'circleIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCirclesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCirclesRequest copyWith(
          void Function(ReorderCirclesRequest) updates) =>
      super.copyWith((message) => updates(message as ReorderCirclesRequest))
          as ReorderCirclesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderCirclesRequest() / ReorderCirclesRequest.new instead')
  static ReorderCirclesRequest create() => ReorderCirclesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReorderCirclesRequest._();
  @$core.override
  ReorderCirclesRequest createEmptyInstance() => ReorderCirclesRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderCirclesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderCirclesRequest>(
          ReorderCirclesRequest.$_createMessage);
  static ReorderCirclesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get circleIds => $_getList(0);
}

class ReorderCirclesResponse extends $pb.GeneratedMessage {
  factory ReorderCirclesResponse({
    $core.Iterable<Circle>? circles,
  }) {
    final result = ReorderCirclesResponse._();
    if (circles != null) result.circles.addAll(circles);
    return result;
  }

  ReorderCirclesResponse._();

  factory ReorderCirclesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCirclesResponse()..mergeFromBuffer(data, registry);
  factory ReorderCirclesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCirclesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderCirclesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ReorderCirclesResponse.$_createMessage)
    ..pPM<Circle>(1, _omitFieldNames ? '' : 'circles',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCirclesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCirclesResponse copyWith(
          void Function(ReorderCirclesResponse) updates) =>
      super.copyWith((message) => updates(message as ReorderCirclesResponse))
          as ReorderCirclesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderCirclesResponse() / ReorderCirclesResponse.new instead')
  static ReorderCirclesResponse create() => ReorderCirclesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReorderCirclesResponse._();
  @$core.override
  ReorderCirclesResponse createEmptyInstance() => ReorderCirclesResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderCirclesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderCirclesResponse>(
          ReorderCirclesResponse.$_createMessage);
  static ReorderCirclesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Circle> get circles => $_getList(0);
}

class AddCircleMembersRequest extends $pb.GeneratedMessage {
  factory AddCircleMembersRequest({
    $core.String? circleId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = AddCircleMembersRequest._();
    if (circleId != null) result.circleId = circleId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  AddCircleMembersRequest._();

  factory AddCircleMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCircleMembersRequest()..mergeFromBuffer(data, registry);
  factory AddCircleMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCircleMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddCircleMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: AddCircleMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCircleMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCircleMembersRequest copyWith(
          void Function(AddCircleMembersRequest) updates) =>
      super.copyWith((message) => updates(message as AddCircleMembersRequest))
          as AddCircleMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddCircleMembersRequest() / AddCircleMembersRequest.new instead')
  static AddCircleMembersRequest create() => AddCircleMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddCircleMembersRequest._();
  @$core.override
  AddCircleMembersRequest createEmptyInstance() => AddCircleMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static AddCircleMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddCircleMembersRequest>(
          AddCircleMembersRequest.$_createMessage);
  static AddCircleMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class AddCircleMembersResponse extends $pb.GeneratedMessage {
  factory AddCircleMembersResponse({
    Circle? circle,
  }) {
    final result = AddCircleMembersResponse._();
    if (circle != null) result.circle = circle;
    return result;
  }

  AddCircleMembersResponse._();

  factory AddCircleMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCircleMembersResponse()..mergeFromBuffer(data, registry);
  factory AddCircleMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCircleMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddCircleMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: AddCircleMembersResponse.$_createMessage)
    ..aOM<Circle>(1, _omitFieldNames ? '' : 'circle',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCircleMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCircleMembersResponse copyWith(
          void Function(AddCircleMembersResponse) updates) =>
      super.copyWith((message) => updates(message as AddCircleMembersResponse))
          as AddCircleMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddCircleMembersResponse() / AddCircleMembersResponse.new instead')
  static AddCircleMembersResponse create() => AddCircleMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddCircleMembersResponse._();
  @$core.override
  AddCircleMembersResponse createEmptyInstance() =>
      AddCircleMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static AddCircleMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddCircleMembersResponse>(
          AddCircleMembersResponse.$_createMessage);
  static AddCircleMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Circle get circle => $_getN(0);
  @$pb.TagNumber(1)
  set circle(Circle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCircle() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircle() => $_clearField(1);
  @$pb.TagNumber(1)
  Circle ensureCircle() => $_ensure(0);
}

class RemoveCircleMembersRequest extends $pb.GeneratedMessage {
  factory RemoveCircleMembersRequest({
    $core.String? circleId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = RemoveCircleMembersRequest._();
    if (circleId != null) result.circleId = circleId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  RemoveCircleMembersRequest._();

  factory RemoveCircleMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveCircleMembersRequest()..mergeFromBuffer(data, registry);
  factory RemoveCircleMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveCircleMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveCircleMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveCircleMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveCircleMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveCircleMembersRequest copyWith(
          void Function(RemoveCircleMembersRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveCircleMembersRequest))
          as RemoveCircleMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveCircleMembersRequest() / RemoveCircleMembersRequest.new instead')
  static RemoveCircleMembersRequest create() => RemoveCircleMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveCircleMembersRequest._();
  @$core.override
  RemoveCircleMembersRequest createEmptyInstance() =>
      RemoveCircleMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveCircleMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveCircleMembersRequest>(
          RemoveCircleMembersRequest.$_createMessage);
  static RemoveCircleMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class RemoveCircleMembersResponse extends $pb.GeneratedMessage {
  factory RemoveCircleMembersResponse({
    Circle? circle,
  }) {
    final result = RemoveCircleMembersResponse._();
    if (circle != null) result.circle = circle;
    return result;
  }

  RemoveCircleMembersResponse._();

  factory RemoveCircleMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveCircleMembersResponse()..mergeFromBuffer(data, registry);
  factory RemoveCircleMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveCircleMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveCircleMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: RemoveCircleMembersResponse.$_createMessage)
    ..aOM<Circle>(1, _omitFieldNames ? '' : 'circle',
        subBuilder: Circle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveCircleMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveCircleMembersResponse copyWith(
          void Function(RemoveCircleMembersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveCircleMembersResponse))
          as RemoveCircleMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveCircleMembersResponse() / RemoveCircleMembersResponse.new instead')
  static RemoveCircleMembersResponse create() =>
      RemoveCircleMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveCircleMembersResponse._();
  @$core.override
  RemoveCircleMembersResponse createEmptyInstance() =>
      RemoveCircleMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveCircleMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveCircleMembersResponse>(
          RemoveCircleMembersResponse.$_createMessage);
  static RemoveCircleMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Circle get circle => $_getN(0);
  @$pb.TagNumber(1)
  set circle(Circle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCircle() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircle() => $_clearField(1);
  @$pb.TagNumber(1)
  Circle ensureCircle() => $_ensure(0);
}

class CircleMember extends $pb.GeneratedMessage {
  factory CircleMember({
    $0.UserSummary? user,
    $1.Timestamp? addedAt,
    $core.bool? friend,
    $core.bool? follower,
  }) {
    final result = CircleMember._();
    if (user != null) result.user = user;
    if (addedAt != null) result.addedAt = addedAt;
    if (friend != null) result.friend = friend;
    if (follower != null) result.follower = follower;
    return result;
  }

  CircleMember._();

  factory CircleMember.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CircleMember()..mergeFromBuffer(data, registry);
  factory CircleMember.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CircleMember()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CircleMember',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CircleMember.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'addedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'friend')
    ..aOB(4, _omitFieldNames ? '' : 'follower')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CircleMember clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CircleMember copyWith(void Function(CircleMember) updates) =>
      super.copyWith((message) => updates(message as CircleMember))
          as CircleMember;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CircleMember() / CircleMember.new instead')
  static CircleMember create() => CircleMember._();
  static $pb.GeneratedMessage $_createMessage() => CircleMember._();
  @$core.override
  CircleMember createEmptyInstance() => CircleMember._();
  @$core.pragma('dart2js:noInline')
  static CircleMember getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CircleMember>(
          CircleMember.$_createMessage);
  static CircleMember? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get addedAt => $_getN(1);
  @$pb.TagNumber(2)
  set addedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAddedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearAddedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureAddedAt() => $_ensure(1);

  /// Why they can be in the circle.
  @$pb.TagNumber(3)
  $core.bool get friend => $_getBF(2);
  @$pb.TagNumber(3)
  set friend($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFriend() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriend() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get follower => $_getBF(3);
  @$pb.TagNumber(4)
  set follower($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasFollower() => $_has(3);
  @$pb.TagNumber(4)
  void clearFollower() => $_clearField(4);
}

class ListCircleMembersRequest extends $pb.GeneratedMessage {
  factory ListCircleMembersRequest({
    $core.String? circleId,
    $0.PageRequest? page,
  }) {
    final result = ListCircleMembersRequest._();
    if (circleId != null) result.circleId = circleId;
    if (page != null) result.page = page;
    return result;
  }

  ListCircleMembersRequest._();

  factory ListCircleMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleMembersRequest()..mergeFromBuffer(data, registry);
  factory ListCircleMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCircleMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCircleMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleMembersRequest copyWith(
          void Function(ListCircleMembersRequest) updates) =>
      super.copyWith((message) => updates(message as ListCircleMembersRequest))
          as ListCircleMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCircleMembersRequest() / ListCircleMembersRequest.new instead')
  static ListCircleMembersRequest create() => ListCircleMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCircleMembersRequest._();
  @$core.override
  ListCircleMembersRequest createEmptyInstance() =>
      ListCircleMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCircleMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCircleMembersRequest>(
          ListCircleMembersRequest.$_createMessage);
  static ListCircleMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListCircleMembersResponse extends $pb.GeneratedMessage {
  factory ListCircleMembersResponse({
    $core.Iterable<CircleMember>? members,
    $0.PageInfo? page,
    $core.int? total,
  }) {
    final result = ListCircleMembersResponse._();
    if (members != null) result.members.addAll(members);
    if (page != null) result.page = page;
    if (total != null) result.total = total;
    return result;
  }

  ListCircleMembersResponse._();

  factory ListCircleMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleMembersResponse()..mergeFromBuffer(data, registry);
  factory ListCircleMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCircleMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCircleMembersResponse.$_createMessage)
    ..pPM<CircleMember>(1, _omitFieldNames ? '' : 'members',
        subBuilder: CircleMember.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'total')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleMembersResponse copyWith(
          void Function(ListCircleMembersResponse) updates) =>
      super.copyWith((message) => updates(message as ListCircleMembersResponse))
          as ListCircleMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCircleMembersResponse() / ListCircleMembersResponse.new instead')
  static ListCircleMembersResponse create() => ListCircleMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListCircleMembersResponse._();
  @$core.override
  ListCircleMembersResponse createEmptyInstance() =>
      ListCircleMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCircleMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCircleMembersResponse>(
          ListCircleMembersResponse.$_createMessage);
  static ListCircleMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CircleMember> get members => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get total => $_getIZ(2);
  @$pb.TagNumber(3)
  set total($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotal() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotal() => $_clearField(3);
}

class CircleCandidate extends $pb.GeneratedMessage {
  factory CircleCandidate({
    $0.UserSummary? user,
    $core.bool? friend,
    $core.bool? follower,
    $core.bool? member,
  }) {
    final result = CircleCandidate._();
    if (user != null) result.user = user;
    if (friend != null) result.friend = friend;
    if (follower != null) result.follower = follower;
    if (member != null) result.member = member;
    return result;
  }

  CircleCandidate._();

  factory CircleCandidate.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CircleCandidate()..mergeFromBuffer(data, registry);
  factory CircleCandidate.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CircleCandidate()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CircleCandidate',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: CircleCandidate.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'friend')
    ..aOB(3, _omitFieldNames ? '' : 'follower')
    ..aOB(4, _omitFieldNames ? '' : 'member')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CircleCandidate clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CircleCandidate copyWith(void Function(CircleCandidate) updates) =>
      super.copyWith((message) => updates(message as CircleCandidate))
          as CircleCandidate;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CircleCandidate() / CircleCandidate.new instead')
  static CircleCandidate create() => CircleCandidate._();
  static $pb.GeneratedMessage $_createMessage() => CircleCandidate._();
  @$core.override
  CircleCandidate createEmptyInstance() => CircleCandidate._();
  @$core.pragma('dart2js:noInline')
  static CircleCandidate getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CircleCandidate>(
          CircleCandidate.$_createMessage);
  static CircleCandidate? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.bool get friend => $_getBF(1);
  @$pb.TagNumber(2)
  set friend($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFriend() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriend() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get follower => $_getBF(2);
  @$pb.TagNumber(3)
  set follower($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFollower() => $_has(2);
  @$pb.TagNumber(3)
  void clearFollower() => $_clearField(3);

  /// Already in the circle.
  @$pb.TagNumber(4)
  $core.bool get member => $_getBF(3);
  @$pb.TagNumber(4)
  set member($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMember() => $_has(3);
  @$pb.TagNumber(4)
  void clearMember() => $_clearField(4);
}

class ListCircleCandidatesRequest extends $pb.GeneratedMessage {
  factory ListCircleCandidatesRequest({
    $core.String? circleId,
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = ListCircleCandidatesRequest._();
    if (circleId != null) result.circleId = circleId;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListCircleCandidatesRequest._();

  factory ListCircleCandidatesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleCandidatesRequest()..mergeFromBuffer(data, registry);
  factory ListCircleCandidatesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleCandidatesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCircleCandidatesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCircleCandidatesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'circleId')
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleCandidatesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleCandidatesRequest copyWith(
          void Function(ListCircleCandidatesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListCircleCandidatesRequest))
          as ListCircleCandidatesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCircleCandidatesRequest() / ListCircleCandidatesRequest.new instead')
  static ListCircleCandidatesRequest create() =>
      ListCircleCandidatesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListCircleCandidatesRequest._();
  @$core.override
  ListCircleCandidatesRequest createEmptyInstance() =>
      ListCircleCandidatesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCircleCandidatesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCircleCandidatesRequest>(
          ListCircleCandidatesRequest.$_createMessage);
  static ListCircleCandidatesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get circleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set circleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCircleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCircleId() => $_clearField(1);

  /// Optional name/handle filter.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListCircleCandidatesResponse extends $pb.GeneratedMessage {
  factory ListCircleCandidatesResponse({
    $core.Iterable<CircleCandidate>? candidates,
    $0.PageInfo? page,
  }) {
    final result = ListCircleCandidatesResponse._();
    if (candidates != null) result.candidates.addAll(candidates);
    if (page != null) result.page = page;
    return result;
  }

  ListCircleCandidatesResponse._();

  factory ListCircleCandidatesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleCandidatesResponse()..mergeFromBuffer(data, registry);
  factory ListCircleCandidatesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCircleCandidatesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCircleCandidatesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: ListCircleCandidatesResponse.$_createMessage)
    ..pPM<CircleCandidate>(1, _omitFieldNames ? '' : 'candidates',
        subBuilder: CircleCandidate.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleCandidatesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCircleCandidatesResponse copyWith(
          void Function(ListCircleCandidatesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListCircleCandidatesResponse))
          as ListCircleCandidatesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCircleCandidatesResponse() / ListCircleCandidatesResponse.new instead')
  static ListCircleCandidatesResponse create() =>
      ListCircleCandidatesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListCircleCandidatesResponse._();
  @$core.override
  ListCircleCandidatesResponse createEmptyInstance() =>
      ListCircleCandidatesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCircleCandidatesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCircleCandidatesResponse>(
          ListCircleCandidatesResponse.$_createMessage);
  static ListCircleCandidatesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CircleCandidate> get candidates => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

enum SocialEvent_Event {
  friendRequestReceived,
  friendRequestAccepted,
  friendRemovedUserId,
  bump,
  friendsBumped,
  buzz,
  knock,
  mapReaction,
  mapView,
  friendRequestCancelledId,
  followRequestReceived,
  followRequestCancelledId,
  followRequestApproved,
  newFollower,
  blockedUserId,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
class SocialEvent extends $pb.GeneratedMessage {
  factory SocialEvent({
    FriendRequest? friendRequestReceived,
    Friend? friendRequestAccepted,
    $core.String? friendRemovedUserId,
    Bump? bump,
    Bump? friendsBumped,
    BuzzEvent? buzz,
    KnockEvent? knock,
    MapReaction? mapReaction,
    MapViewEvent? mapView,
    $core.String? friendRequestCancelledId,
    FollowRequestEntry? followRequestReceived,
    $core.String? followRequestCancelledId,
    FollowEntry? followRequestApproved,
    FollowEntry? newFollower,
    $core.String? blockedUserId,
  }) {
    final result = SocialEvent._();
    if (friendRequestReceived != null)
      result.friendRequestReceived = friendRequestReceived;
    if (friendRequestAccepted != null)
      result.friendRequestAccepted = friendRequestAccepted;
    if (friendRemovedUserId != null)
      result.friendRemovedUserId = friendRemovedUserId;
    if (bump != null) result.bump = bump;
    if (friendsBumped != null) result.friendsBumped = friendsBumped;
    if (buzz != null) result.buzz = buzz;
    if (knock != null) result.knock = knock;
    if (mapReaction != null) result.mapReaction = mapReaction;
    if (mapView != null) result.mapView = mapView;
    if (friendRequestCancelledId != null)
      result.friendRequestCancelledId = friendRequestCancelledId;
    if (followRequestReceived != null)
      result.followRequestReceived = followRequestReceived;
    if (followRequestCancelledId != null)
      result.followRequestCancelledId = followRequestCancelledId;
    if (followRequestApproved != null)
      result.followRequestApproved = followRequestApproved;
    if (newFollower != null) result.newFollower = newFollower;
    if (blockedUserId != null) result.blockedUserId = blockedUserId;
    return result;
  }

  SocialEvent._();

  factory SocialEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SocialEvent()..mergeFromBuffer(data, registry);
  factory SocialEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SocialEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, SocialEvent_Event> _SocialEvent_EventByTag =
      {
    1: SocialEvent_Event.friendRequestReceived,
    2: SocialEvent_Event.friendRequestAccepted,
    3: SocialEvent_Event.friendRemovedUserId,
    4: SocialEvent_Event.bump,
    5: SocialEvent_Event.friendsBumped,
    6: SocialEvent_Event.buzz,
    7: SocialEvent_Event.knock,
    8: SocialEvent_Event.mapReaction,
    9: SocialEvent_Event.mapView,
    10: SocialEvent_Event.friendRequestCancelledId,
    11: SocialEvent_Event.followRequestReceived,
    12: SocialEvent_Event.followRequestCancelledId,
    13: SocialEvent_Event.followRequestApproved,
    14: SocialEvent_Event.newFollower,
    15: SocialEvent_Event.blockedUserId,
    0: SocialEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SocialEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: SocialEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    ..aOM<FriendRequest>(1, _omitFieldNames ? '' : 'friendRequestReceived',
        subBuilder: FriendRequest.$_createMessage)
    ..aOM<Friend>(2, _omitFieldNames ? '' : 'friendRequestAccepted',
        subBuilder: Friend.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'friendRemovedUserId')
    ..aOM<Bump>(4, _omitFieldNames ? '' : 'bump',
        subBuilder: Bump.$_createMessage)
    ..aOM<Bump>(5, _omitFieldNames ? '' : 'friendsBumped',
        subBuilder: Bump.$_createMessage)
    ..aOM<BuzzEvent>(6, _omitFieldNames ? '' : 'buzz',
        subBuilder: BuzzEvent.$_createMessage)
    ..aOM<KnockEvent>(7, _omitFieldNames ? '' : 'knock',
        subBuilder: KnockEvent.$_createMessage)
    ..aOM<MapReaction>(8, _omitFieldNames ? '' : 'mapReaction',
        subBuilder: MapReaction.$_createMessage)
    ..aOM<MapViewEvent>(9, _omitFieldNames ? '' : 'mapView',
        subBuilder: MapViewEvent.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'friendRequestCancelledId')
    ..aOM<FollowRequestEntry>(
        11, _omitFieldNames ? '' : 'followRequestReceived',
        subBuilder: FollowRequestEntry.$_createMessage)
    ..aOS(12, _omitFieldNames ? '' : 'followRequestCancelledId')
    ..aOM<FollowEntry>(13, _omitFieldNames ? '' : 'followRequestApproved',
        subBuilder: FollowEntry.$_createMessage)
    ..aOM<FollowEntry>(14, _omitFieldNames ? '' : 'newFollower',
        subBuilder: FollowEntry.$_createMessage)
    ..aOS(15, _omitFieldNames ? '' : 'blockedUserId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SocialEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SocialEvent copyWith(void Function(SocialEvent) updates) =>
      super.copyWith((message) => updates(message as SocialEvent))
          as SocialEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SocialEvent() / SocialEvent.new instead')
  static SocialEvent create() => SocialEvent._();
  static $pb.GeneratedMessage $_createMessage() => SocialEvent._();
  @$core.override
  SocialEvent createEmptyInstance() => SocialEvent._();
  @$core.pragma('dart2js:noInline')
  static SocialEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SocialEvent>(
          SocialEvent.$_createMessage);
  static SocialEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  SocialEvent_Event whichEvent() => _SocialEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  void clearEvent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  FriendRequest get friendRequestReceived => $_getN(0);
  @$pb.TagNumber(1)
  set friendRequestReceived(FriendRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriendRequestReceived() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriendRequestReceived() => $_clearField(1);
  @$pb.TagNumber(1)
  FriendRequest ensureFriendRequestReceived() => $_ensure(0);

  @$pb.TagNumber(2)
  Friend get friendRequestAccepted => $_getN(1);
  @$pb.TagNumber(2)
  set friendRequestAccepted(Friend value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFriendRequestAccepted() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriendRequestAccepted() => $_clearField(2);
  @$pb.TagNumber(2)
  Friend ensureFriendRequestAccepted() => $_ensure(1);

  /// A friendship ended or a user blocked the recipient; drop them from the map.
  @$pb.TagNumber(3)
  $core.String get friendRemovedUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set friendRemovedUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFriendRemovedUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriendRemovedUserId() => $_clearField(3);

  @$pb.TagNumber(4)
  Bump get bump => $_getN(3);
  @$pb.TagNumber(4)
  set bump(Bump value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasBump() => $_has(3);
  @$pb.TagNumber(4)
  void clearBump() => $_clearField(4);
  @$pb.TagNumber(4)
  Bump ensureBump() => $_ensure(3);

  /// A bump between two of the recipient's friends ("A and B bumped!").
  /// Carries no location: either of the two may hide their position from
  /// the recipient.
  @$pb.TagNumber(5)
  Bump get friendsBumped => $_getN(4);
  @$pb.TagNumber(5)
  set friendsBumped(Bump value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasFriendsBumped() => $_has(4);
  @$pb.TagNumber(5)
  void clearFriendsBumped() => $_clearField(5);
  @$pb.TagNumber(5)
  Bump ensureFriendsBumped() => $_ensure(4);

  @$pb.TagNumber(6)
  BuzzEvent get buzz => $_getN(5);
  @$pb.TagNumber(6)
  set buzz(BuzzEvent value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasBuzz() => $_has(5);
  @$pb.TagNumber(6)
  void clearBuzz() => $_clearField(6);
  @$pb.TagNumber(6)
  BuzzEvent ensureBuzz() => $_ensure(5);

  @$pb.TagNumber(7)
  KnockEvent get knock => $_getN(6);
  @$pb.TagNumber(7)
  set knock(KnockEvent value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasKnock() => $_has(6);
  @$pb.TagNumber(7)
  void clearKnock() => $_clearField(7);
  @$pb.TagNumber(7)
  KnockEvent ensureKnock() => $_ensure(6);

  @$pb.TagNumber(8)
  MapReaction get mapReaction => $_getN(7);
  @$pb.TagNumber(8)
  set mapReaction(MapReaction value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasMapReaction() => $_has(7);
  @$pb.TagNumber(8)
  void clearMapReaction() => $_clearField(8);
  @$pb.TagNumber(8)
  MapReaction ensureMapReaction() => $_ensure(7);

  /// Someone opened the recipient's pin.
  @$pb.TagNumber(9)
  MapViewEvent get mapView => $_getN(8);
  @$pb.TagNumber(9)
  set mapView(MapViewEvent value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasMapView() => $_has(8);
  @$pb.TagNumber(9)
  void clearMapView() => $_clearField(9);
  @$pb.TagNumber(9)
  MapViewEvent ensureMapView() => $_ensure(8);

  /// ID of a request to the recipient that its sender withdrew.
  @$pb.TagNumber(10)
  $core.String get friendRequestCancelledId => $_getSZ(9);
  @$pb.TagNumber(10)
  set friendRequestCancelledId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasFriendRequestCancelledId() => $_has(9);
  @$pb.TagNumber(10)
  void clearFriendRequestCancelledId() => $_clearField(10);

  /// Someone asked to follow the recipient (a locked account).
  @$pb.TagNumber(11)
  FollowRequestEntry get followRequestReceived => $_getN(10);
  @$pb.TagNumber(11)
  set followRequestReceived(FollowRequestEntry value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasFollowRequestReceived() => $_has(10);
  @$pb.TagNumber(11)
  void clearFollowRequestReceived() => $_clearField(11);
  @$pb.TagNumber(11)
  FollowRequestEntry ensureFollowRequestReceived() => $_ensure(10);

  /// ID of a follow request to the recipient that its sender withdrew.
  @$pb.TagNumber(12)
  $core.String get followRequestCancelledId => $_getSZ(11);
  @$pb.TagNumber(12)
  set followRequestCancelledId($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasFollowRequestCancelledId() => $_has(11);
  @$pb.TagNumber(12)
  void clearFollowRequestCancelledId() => $_clearField(12);

  /// The recipient's request was approved: they follow the user now.
  @$pb.TagNumber(13)
  FollowEntry get followRequestApproved => $_getN(12);
  @$pb.TagNumber(13)
  set followRequestApproved(FollowEntry value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasFollowRequestApproved() => $_has(12);
  @$pb.TagNumber(13)
  void clearFollowRequestApproved() => $_clearField(13);
  @$pb.TagNumber(13)
  FollowEntry ensureFollowRequestApproved() => $_ensure(12);

  /// Someone started following the recipient.
  @$pb.TagNumber(14)
  FollowEntry get newFollower => $_getN(13);
  @$pb.TagNumber(14)
  set newFollower(FollowEntry value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasNewFollower() => $_has(13);
  @$pb.TagNumber(14)
  void clearNewFollower() => $_clearField(14);
  @$pb.TagNumber(14)
  FollowEntry ensureNewFollower() => $_ensure(13);

  /// The recipient blocked this user (from this session or another of
  /// theirs): forget what only a block hides. Sent to the blocker alone;
  /// to the person blocked a block looks like an unfriend.
  @$pb.TagNumber(15)
  $core.String get blockedUserId => $_getSZ(14);
  @$pb.TagNumber(15)
  set blockedUserId($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasBlockedUserId() => $_has(14);
  @$pb.TagNumber(15)
  void clearBlockedUserId() => $_clearField(15);
}

class BuzzEvent extends $pb.GeneratedMessage {
  factory BuzzEvent({
    $0.UserSummary? from,
    $1.Timestamp? createdAt,
  }) {
    final result = BuzzEvent._();
    if (from != null) result.from = from;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  BuzzEvent._();

  factory BuzzEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzEvent()..mergeFromBuffer(data, registry);
  factory BuzzEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuzzEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BuzzEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: BuzzEvent.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuzzEvent copyWith(void Function(BuzzEvent) updates) =>
      super.copyWith((message) => updates(message as BuzzEvent)) as BuzzEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BuzzEvent() / BuzzEvent.new instead')
  static BuzzEvent create() => BuzzEvent._();
  static $pb.GeneratedMessage $_createMessage() => BuzzEvent._();
  @$core.override
  BuzzEvent createEmptyInstance() => BuzzEvent._();
  @$core.pragma('dart2js:noInline')
  static BuzzEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BuzzEvent>(BuzzEvent.$_createMessage);
  static BuzzEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get createdAt => $_getN(1);
  @$pb.TagNumber(2)
  set createdAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCreatedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearCreatedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureCreatedAt() => $_ensure(1);
}

class KnockEvent extends $pb.GeneratedMessage {
  factory KnockEvent({
    $0.UserSummary? from,
    $core.int? count,
    $1.Timestamp? createdAt,
  }) {
    final result = KnockEvent._();
    if (from != null) result.from = from;
    if (count != null) result.count = count;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  KnockEvent._();

  factory KnockEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockEvent()..mergeFromBuffer(data, registry);
  factory KnockEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KnockEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KnockEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: KnockEvent.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KnockEvent copyWith(void Function(KnockEvent) updates) =>
      super.copyWith((message) => updates(message as KnockEvent)) as KnockEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KnockEvent() / KnockEvent.new instead')
  static KnockEvent create() => KnockEvent._();
  static $pb.GeneratedMessage $_createMessage() => KnockEvent._();
  @$core.override
  KnockEvent createEmptyInstance() => KnockEvent._();
  @$core.pragma('dart2js:noInline')
  static KnockEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<KnockEvent>(KnockEvent.$_createMessage);
  static KnockEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get createdAt => $_getN(2);
  @$pb.TagNumber(3)
  set createdAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCreatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearCreatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureCreatedAt() => $_ensure(2);
}

class MapViewEvent extends $pb.GeneratedMessage {
  factory MapViewEvent({
    $0.UserSummary? viewer,
    $core.int? viewerCount24h,
  }) {
    final result = MapViewEvent._();
    if (viewer != null) result.viewer = viewer;
    if (viewerCount24h != null) result.viewerCount24h = viewerCount24h;
    return result;
  }

  MapViewEvent._();

  factory MapViewEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapViewEvent()..mergeFromBuffer(data, registry);
  factory MapViewEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapViewEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MapViewEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.social.v1'),
      createEmptyInstance: MapViewEvent.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'viewer',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'viewerCount24h',
        protoName: 'viewer_count_24h')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapViewEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapViewEvent copyWith(void Function(MapViewEvent) updates) =>
      super.copyWith((message) => updates(message as MapViewEvent))
          as MapViewEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MapViewEvent() / MapViewEvent.new instead')
  static MapViewEvent create() => MapViewEvent._();
  static $pb.GeneratedMessage $_createMessage() => MapViewEvent._();
  @$core.override
  MapViewEvent createEmptyInstance() => MapViewEvent._();
  @$core.pragma('dart2js:noInline')
  static MapViewEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MapViewEvent>(
          MapViewEvent.$_createMessage);
  static MapViewEvent? _defaultInstance;

  /// Set only when the viewer shares views.
  @$pb.TagNumber(1)
  $0.UserSummary get viewer => $_getN(0);
  @$pb.TagNumber(1)
  set viewer($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasViewer() => $_has(0);
  @$pb.TagNumber(1)
  void clearViewer() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureViewer() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get viewerCount24h => $_getIZ(1);
  @$pb.TagNumber(2)
  set viewerCount24h($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewerCount24h() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewerCount24h() => $_clearField(2);
}

/// The friend graph: requests, friends, best friends, suggestions, blocks,
/// invites and nearby discovery.
///
/// Every RPC except ResolveInvite needs a signed-in caller. Blocking is
/// silent: a user who was blocked gets the same errors as for a user that does
/// not exist (USER_NOT_FOUND).
class FriendServiceApi {
  final $pb.RpcClient _client;

  FriendServiceApi(this._client);

  /// Sends a friend request. When the target had already requested the caller
  /// the two become friends right away (crossed requests auto-accept). Sending
  /// the same request again returns the pending one.
  /// Errors: MISSING_TARGET, USER_NOT_FOUND, CANNOT_FRIEND_SELF, USER_BLOCKED
  /// (the caller blocked the target), ALREADY_FRIENDS,
  /// FRIEND_REQUESTS_RESTRICTED (the target's privacy), FRIEND_LIMIT_REACHED,
  /// TOO_MANY_PENDING_REQUESTS, MESSAGE_TOO_LONG, RATE_LIMITED, REQUEST_CHANGED
  /// (aborted: the other side withdrew their request at the same moment; retry).
  $async.Future<SendFriendRequestResponse> sendFriendRequest(
          $pb.ClientContext? ctx, SendFriendRequestRequest request) =>
      _client.invoke<SendFriendRequestResponse>(ctx, 'FriendService',
          'SendFriendRequest', request, SendFriendRequestResponse());

  /// Withdraws a request the caller sent.
  /// Errors: REQUEST_NOT_FOUND.
  $async.Future<CancelFriendRequestResponse> cancelFriendRequest(
          $pb.ClientContext? ctx, CancelFriendRequestRequest request) =>
      _client.invoke<CancelFriendRequestResponse>(ctx, 'FriendService',
          'CancelFriendRequest', request, CancelFriendRequestResponse());

  /// Accepts or declines a request addressed to the caller. Declining is
  /// silent: the sender keeps seeing the request as pending.
  /// Errors: REQUEST_NOT_FOUND, FRIEND_LIMIT_REACHED.
  $async.Future<RespondFriendRequestResponse> respondFriendRequest(
          $pb.ClientContext? ctx, RespondFriendRequestRequest request) =>
      _client.invoke<RespondFriendRequestResponse>(ctx, 'FriendService',
          'RespondFriendRequest', request, RespondFriendRequestResponse());

  /// Pending requests in one direction, newest first.
  $async.Future<ListFriendRequestsResponse> listFriendRequests(
          $pb.ClientContext? ctx, ListFriendRequestsRequest request) =>
      _client.invoke<ListFriendRequestsResponse>(ctx, 'FriendService',
          'ListFriendRequests', request, ListFriendRequestsResponse());

  /// Friends of the caller, or of another user when their privacy allows it,
  /// newest friendships first.
  /// Errors: USER_NOT_FOUND, FRIEND_LIST_PRIVATE, QUERY_TOO_LONG.
  $async.Future<ListFriendsResponse> listFriends(
          $pb.ClientContext? ctx, ListFriendsRequest request) =>
      _client.invoke<ListFriendsResponse>(
          ctx, 'FriendService', 'ListFriends', request, ListFriendsResponse());

  /// Ends a friendship (both sides).
  /// Errors: NOT_FRIENDS.
  $async.Future<RemoveFriendResponse> removeFriend(
          $pb.ClientContext? ctx, RemoveFriendRequest request) =>
      _client.invoke<RemoveFriendResponse>(ctx, 'FriendService', 'RemoveFriend',
          request, RemoveFriendResponse());

  /// Relationship details between the caller and one friend.
  /// Errors: NOT_FRIENDS.
  $async.Future<GetFriendshipResponse> getFriendship(
          $pb.ClientContext? ctx, GetFriendshipRequest request) =>
      _client.invoke<GetFriendshipResponse>(ctx, 'FriendService',
          'GetFriendship', request, GetFriendshipResponse());

  /// Per-friend preferences (nickname, favorite, mute).
  /// Errors: NOT_FRIENDS, NICKNAME_TOO_LONG, TOO_MANY_FAVORITES.
  $async.Future<UpdateFriendPrefsResponse> updateFriendPrefs(
          $pb.ClientContext? ctx, UpdateFriendPrefsRequest request) =>
      _client.invoke<UpdateFriendPrefsResponse>(ctx, 'FriendService',
          'UpdateFriendPrefs', request, UpdateFriendPrefsResponse());

  /// Automatically ranked closest friends plus manually starred ones.
  /// Someone else's list is shown to their friends only, and only to those
  /// their friend list privacy lets see it.
  /// Errors: NOT_FRIENDS, FRIEND_LIST_PRIVATE.
  $async.Future<ListBestFriendsResponse> listBestFriends(
          $pb.ClientContext? ctx, ListBestFriendsRequest request) =>
      _client.invoke<ListBestFriendsResponse>(ctx, 'FriendService',
          'ListBestFriends', request, ListBestFriendsResponse());

  /// "もしかして、友達!?" — friends of friends, contacts, and people met via invites.
  $async.Future<ListSuggestionsResponse> listSuggestions(
          $pb.ClientContext? ctx, ListSuggestionsRequest request) =>
      _client.invoke<ListSuggestionsResponse>(ctx, 'FriendService',
          'ListSuggestions', request, ListSuggestionsResponse());

  /// Hides a suggested user from the caller's suggestions for good.
  /// Errors: USER_NOT_FOUND.
  $async.Future<DismissSuggestionResponse> dismissSuggestion(
          $pb.ClientContext? ctx, DismissSuggestionRequest request) =>
      _client.invoke<DismissSuggestionResponse>(ctx, 'FriendService',
          'DismissSuggestion', request, DismissSuggestionResponse());

  /// Matches hashed emails from the address book against discoverable accounts
  /// with a verified email. The uploaded hashes are not stored. A user can
  /// look up 5000 different hashes a day (sending the same ones again is
  /// free), in at most 6 calls an hour.
  /// Errors: TOO_MANY_CONTACTS (more than 2000), INVALID_CONTACT_HASH, RATE_LIMITED.
  $async.Future<MatchContactsResponse> matchContacts(
          $pb.ClientContext? ctx, MatchContactsRequest request) =>
      _client.invoke<MatchContactsResponse>(ctx, 'FriendService',
          'MatchContacts', request, MatchContactsResponse());

  /// Blocks a user silently: ends the friendship, drops pending requests in
  /// both directions and hides both users from each other everywhere.
  /// Errors: USER_NOT_FOUND, CANNOT_BLOCK_SELF, RATE_LIMITED.
  $async.Future<BlockUserResponse> blockUser(
          $pb.ClientContext? ctx, BlockUserRequest request) =>
      _client.invoke<BlockUserResponse>(
          ctx, 'FriendService', 'BlockUser', request, BlockUserResponse());

  /// Lifts a block (the friendship is not restored). Succeeds when not blocked.
  $async.Future<UnblockUserResponse> unblockUser(
          $pb.ClientContext? ctx, UnblockUserRequest request) =>
      _client.invoke<UnblockUserResponse>(
          ctx, 'FriendService', 'UnblockUser', request, UnblockUserResponse());

  /// Users the caller blocked, most recent first.
  $async.Future<ListBlockedUsersResponse> listBlockedUsers(
          $pb.ClientContext? ctx, ListBlockedUsersRequest request) =>
      _client.invoke<ListBlockedUsersResponse>(ctx, 'FriendService',
          'ListBlockedUsers', request, ListBlockedUsersResponse());

  /// Invite links and QR codes. Signing up through one counts as an "intro".
  ///
  /// The caller's invite, created on first use.
  $async.Future<GetMyInviteResponse> getMyInvite(
          $pb.ClientContext? ctx, GetMyInviteRequest request) =>
      _client.invoke<GetMyInviteResponse>(
          ctx, 'FriendService', 'GetMyInvite', request, GetMyInviteResponse());

  /// Replaces the caller's code; the old link stops working.
  /// Errors: RATE_LIMITED.
  $async.Future<ResetMyInviteResponse> resetMyInvite(
          $pb.ClientContext? ctx, ResetMyInviteRequest request) =>
      _client.invoke<ResetMyInviteResponse>(ctx, 'FriendService',
          'ResetMyInvite', request, ResetMyInviteResponse());

  /// Who an invite code belongs to. Works anonymously, so the sign-up page can
  /// show the inviter.
  /// Errors: INVITE_NOT_FOUND, RATE_LIMITED.
  $async.Future<ResolveInviteResponse> resolveInvite(
          $pb.ClientContext? ctx, ResolveInviteRequest request) =>
      _client.invoke<ResolveInviteResponse>(ctx, 'FriendService',
          'ResolveInvite', request, ResolveInviteResponse());

  /// People who joined through a user's invites, newest first. Someone else's
  /// list follows their friend list privacy.
  /// Errors: USER_NOT_FOUND, FRIEND_LIST_PRIVATE.
  $async.Future<ListIntrosResponse> listIntros(
          $pb.ClientContext? ctx, ListIntrosRequest request) =>
      _client.invoke<ListIntrosResponse>(
          ctx, 'FriendService', 'ListIntros', request, ListIntrosResponse());

  /// Nearby discovery: while a client keeps this stream open it is visible to,
  /// and receives, other users with the add-friend screen open within ~50 m.
  /// Minors and adults never see each other here.
  /// The first message arrives immediately (possibly empty). The server ends
  /// the stream after 10 minutes; reopen it to keep going or after moving
  /// (at most 20 streams per 10 minutes). A user has one stream at a time:
  /// opening a new one ends the previous one.
  /// `location` must agree with the caller's own location as the server last
  /// received it (LocationService / the realtime gateway): a fix from the
  /// last 10 minutes (45 while staying in one spot), accurate to 100 m, not
  /// from a mock location, and within a few hundred meters of the claim; a
  /// fix far from the previous one counts only after a few consistent fixes
  /// over two minutes. Clients report a fresh fix before opening the stream.
  /// Errors: INVALID_LOCATION, NEARBY_DISCOVERY_DISABLED (the caller switched
  /// off `nearby_discoverable`), LOCATION_NOT_VERIFIED (no such fix, or the
  /// location is too far from it), LOCATION_TOO_COARSE (the same, while the
  /// device only reports approximate locations, worse than 100 m: the client
  /// asks for precise location), RATE_LIMITED.
  $async.Future<DiscoverNearbyResponse> discoverNearby(
          $pb.ClientContext? ctx, DiscoverNearbyRequest request) =>
      _client.invoke<DiscoverNearbyResponse>(ctx, 'FriendService',
          'DiscoverNearby', request, DiscoverNearbyResponse());
}

/// Physical-world and map interactions between friends. Every RPC needs a
/// signed-in caller; the ones aimed at a user answer NOT_FRIENDS unless that
/// user is a friend.
class InteractionServiceApi {
  final $pb.RpcClient _client;

  InteractionServiceApi(this._client);

  /// Call when the phone detects a shake. Two attempts within a few seconds and
  /// ~30 m of each other become a bump; mutual friends are told
  /// "A and B bumped!". Bumping a non-friend creates a friend request; two
  /// strangers only bump when both have `nearby_discoverable` on, both are
  /// minors or both adults (by their birthdates), and each is the other's
  /// best match; one shake bumps at most one stranger. The
  /// other participant learns about the bump through SocialEvent.bump.
  /// Calling again within a few seconds returns the same bump, not a new one.
  /// `location` is checked like DiscoverNearby's: a shake where the caller's
  /// own recent fixes do not put them is refused before it can match anyone.
  /// Errors: INVALID_LOCATION, LOCATION_NOT_VERIFIED, LOCATION_TOO_COARSE,
  /// RATE_LIMITED.
  $async.Future<BumpResponse> bump(
          $pb.ClientContext? ctx, BumpRequest request) =>
      _client.invoke<BumpResponse>(
          ctx, 'InteractionService', 'Bump', request, BumpResponse());

  /// The caller's bumps, newest first.
  /// Errors: INVALID_ID.
  $async.Future<ListBumpsResponse> listBumps(
          $pb.ClientContext? ctx, ListBumpsRequest request) =>
      _client.invoke<ListBumpsResponse>(
          ctx, 'InteractionService', 'ListBumps', request, ListBumpsResponse());

  /// Buzz: a burst of notifications/vibration; only allowed while physically near.
  /// Errors: NOT_FRIENDS, NOT_NEARBY (farther than 200 m apart, or one of the
  /// two has no location from the last 10 minutes), RATE_LIMITED.
  $async.Future<BuzzResponse> buzz(
          $pb.ClientContext? ctx, BuzzRequest request) =>
      _client.invoke<BuzzResponse>(
          ctx, 'InteractionService', 'Buzz', request, BuzzResponse());

  /// Knock: a 3D knock on the friend's map screen. Repeated knocks stack.
  /// Errors: NOT_FRIENDS, INVALID_KNOCK_COUNT, RATE_LIMITED.
  $async.Future<KnockResponse> knock(
          $pb.ClientContext? ctx, KnockRequest request) =>
      _client.invoke<KnockResponse>(
          ctx, 'InteractionService', 'Knock', request, KnockResponse());

  /// Map reactions ("supersends"): animated emoji or stamps thrown at a friend's
  /// pin or a whole gathering. They play immediately when the recipient is
  /// online and are replayed on next app open otherwise.
  /// Errors: NO_RECIPIENTS, TOO_MANY_RECIPIENTS (more than 50), NOT_FRIENDS,
  /// INVALID_REACTION_KIND, INVALID_EMOJI, INVALID_ID (stamp), INVALID_INTENSITY,
  /// RATE_LIMITED.
  $async.Future<SendMapReactionResponse> sendMapReaction(
          $pb.ClientContext? ctx, SendMapReactionRequest request) =>
      _client.invoke<SendMapReactionResponse>(ctx, 'InteractionService',
          'SendMapReaction', request, SendMapReactionResponse());

  /// Reactions the caller has not acknowledged yet (oldest first, last 7 days).
  $async.Future<ListPendingMapReactionsResponse> listPendingMapReactions(
          $pb.ClientContext? ctx, ListPendingMapReactionsRequest request) =>
      _client.invoke<ListPendingMapReactionsResponse>(
          ctx,
          'InteractionService',
          'ListPendingMapReactions',
          request,
          ListPendingMapReactionsResponse());

  /// Marks reactions as played so they are not replayed. Unknown IDs and
  /// reactions addressed to someone else are ignored.
  /// Errors: INVALID_ID, TOO_MANY_IDS (more than 500).
  $async.Future<AckMapReactionsResponse> ackMapReactions(
          $pb.ClientContext? ctx, AckMapReactionsRequest request) =>
      _client.invoke<AckMapReactionsResponse>(ctx, 'InteractionService',
          'AckMapReactions', request, AckMapReactionsResponse());

  /// Records that the caller opened a friend's pin ("eyes" / map views).
  /// Repeats within a minute count once.
  /// Errors: NOT_FRIENDS, RATE_LIMITED.
  $async.Future<RecordMapViewResponse> recordMapView(
          $pb.ClientContext? ctx, RecordMapViewRequest request) =>
      _client.invoke<RecordMapViewResponse>(ctx, 'InteractionService',
          'RecordMapView', request, RecordMapViewResponse());

  /// Who looked at my location in the last 24 h (count only unless shared).
  $async.Future<GetMapViewsResponse> getMapViews(
          $pb.ClientContext? ctx, GetMapViewsRequest request) =>
      _client.invoke<GetMapViewsResponse>(ctx, 'InteractionService',
          'GetMapViews', request, GetMapViewsResponse());
}

/// Follows: the one-way relationship behind public content (notes, shorts,
/// videos, lives, communities), next to the mutual friendship behind the map.
///
/// A friendship does not imply a follow, nor the reverse: friends see what is
/// shared with friends (and with followers), followers see what is shared
/// with followers. Following someone never gives access to their location.
///
/// Locked accounts approve every new follower. Accounts of minors (by their
/// birthdate) are created locked and stay so until their owner unlocks them
/// (turning 18 changes nothing).
///
/// Every RPC needs a signed-in caller. Blocking is silent here too: a user who
/// blocked the caller looks like one that does not exist (USER_NOT_FOUND), and
/// a block ends follows and follow requests in both directions.
class FollowServiceApi {
  final $pb.RpcClient _client;

  FollowServiceApi(this._client);

  /// Follows a user, or asks to when their account is locked. Following
  /// someone already followed (or asking again) returns the current state.
  /// Errors: MISSING_TARGET, USER_NOT_FOUND, CANNOT_FOLLOW_SELF, USER_BLOCKED
  /// (the caller blocked the target), FOLLOW_LIMIT_REACHED (following plus
  /// pending requests), RATE_LIMITED.
  $async.Future<FollowResponse> follow(
          $pb.ClientContext? ctx, FollowRequest request) =>
      _client.invoke<FollowResponse>(
          ctx, 'FollowService', 'Follow', request, FollowResponse());

  /// Stops following a user, or withdraws a pending request to them.
  /// Succeeds when there was nothing to undo.
  $async.Future<UnfollowResponse> unfollow(
          $pb.ClientContext? ctx, UnfollowRequest request) =>
      _client.invoke<UnfollowResponse>(
          ctx, 'FollowService', 'Unfollow', request, UnfollowResponse());

  /// Removes a follower of the caller. Silent: they are not told, and can
  /// follow again (or ask to, when the caller is locked). Succeeds when the
  /// user does not follow the caller.
  /// Errors: RATE_LIMITED.
  $async.Future<RemoveFollowerResponse> removeFollower(
          $pb.ClientContext? ctx, RemoveFollowerRequest request) =>
      _client.invoke<RemoveFollowerResponse>(ctx, 'FollowService',
          'RemoveFollower', request, RemoveFollowerResponse());

  /// Follow requests in one direction, newest first. Incoming requests are
  /// the ones the caller has not answered; outgoing ones include requests
  /// that were declined (declining is silent).
  $async.Future<ListFollowRequestsResponse> listFollowRequests(
          $pb.ClientContext? ctx, ListFollowRequestsRequest request) =>
      _client.invoke<ListFollowRequestsResponse>(ctx, 'FollowService',
          'ListFollowRequests', request, ListFollowRequestsResponse());

  /// Approves or (silently) declines a request to follow the caller.
  /// Errors: REQUEST_NOT_FOUND.
  $async.Future<RespondFollowRequestResponse> respondFollowRequest(
          $pb.ClientContext? ctx, RespondFollowRequestRequest request) =>
      _client.invoke<RespondFollowRequestResponse>(ctx, 'FollowService',
          'RespondFollowRequest', request, RespondFollowRequestResponse());

  /// Withdraws a follow request the caller sent.
  /// Errors: REQUEST_NOT_FOUND.
  $async.Future<CancelFollowRequestResponse> cancelFollowRequest(
          $pb.ClientContext? ctx, CancelFollowRequestRequest request) =>
      _client.invoke<CancelFollowRequestResponse>(ctx, 'FollowService',
          'CancelFollowRequest', request, CancelFollowRequestResponse());

  /// Someone's followers, the accounts they follow, their mutual follows, or
  /// their followers the caller follows too ("followed by ..."), newest
  /// first, each with the caller's relationship to them. The lists of a
  /// locked account are shown to the owner, their followers and their
  /// friends only. People in a block with the caller are left out of lists
  /// and totals alike.
  /// Errors: USER_NOT_FOUND, FOLLOW_LIST_PRIVATE, QUERY_TOO_LONG.
  $async.Future<ListFollowsResponse> listFollows(
          $pb.ClientContext? ctx, ListFollowsRequest request) =>
      _client.invoke<ListFollowsResponse>(
          ctx, 'FollowService', 'ListFollows', request, ListFollowsResponse());

  /// Counts and the caller's relationship to one user (what a profile header
  /// shows).
  /// Errors: USER_NOT_FOUND.
  $async.Future<GetFollowSummaryResponse> getFollowSummary(
          $pb.ClientContext? ctx, GetFollowSummaryRequest request) =>
      _client.invoke<GetFollowSummaryResponse>(ctx, 'FollowService',
          'GetFollowSummary', request, GetFollowSummaryResponse());

  /// The caller's own settings for one account they follow: mute (with an
  /// optional duration) and notifications for their posts. Both are private.
  /// Errors: NOT_FOLLOWING, INVALID_MUTE_DURATION.
  $async.Future<UpdateFollowPrefsResponse> updateFollowPrefs(
          $pb.ClientContext? ctx, UpdateFollowPrefsRequest request) =>
      _client.invoke<UpdateFollowPrefsResponse>(ctx, 'FollowService',
          'UpdateFollowPrefs', request, UpdateFollowPrefsResponse());

  /// The caller's follow settings.
  $async.Future<GetFollowSettingsResponse> getFollowSettings(
          $pb.ClientContext? ctx, GetFollowSettingsRequest request) =>
      _client.invoke<GetFollowSettingsResponse>(ctx, 'FollowService',
          'GetFollowSettings', request, GetFollowSettingsResponse());

  /// Locks or unlocks the caller's account. Unlocking approves every request
  /// that is still waiting; declined ones are dropped silently (their senders
  /// then see an open account they do not follow).
  $async.Future<UpdateFollowSettingsResponse> updateFollowSettings(
          $pb.ClientContext? ctx, UpdateFollowSettingsRequest request) =>
      _client.invoke<UpdateFollowSettingsResponse>(ctx, 'FollowService',
          'UpdateFollowSettings', request, UpdateFollowSettingsResponse());

  /// Accounts the caller may want to follow: people who follow the caller,
  /// friends of friends, accounts followed by people the caller follows,
  /// accounts popular among the caller's schoolmates (and other signals as
  /// domains provide them). Only discoverable accounts in the caller's own
  /// age group.
  /// Errors: RATE_LIMITED.
  $async.Future<ListFollowSuggestionsResponse> listFollowSuggestions(
          $pb.ClientContext? ctx, ListFollowSuggestionsRequest request) =>
      _client.invoke<ListFollowSuggestionsResponse>(ctx, 'FollowService',
          'ListFollowSuggestions', request, ListFollowSuggestionsResponse());

  /// Stops suggesting a user to follow, for good.
  /// Errors: USER_NOT_FOUND.
  $async.Future<DismissFollowSuggestionResponse> dismissFollowSuggestion(
          $pb.ClientContext? ctx, DismissFollowSuggestionRequest request) =>
      _client.invoke<DismissFollowSuggestionResponse>(
          ctx,
          'FollowService',
          'DismissFollowSuggestion',
          request,
          DismissFollowSuggestionResponse());
}

/// Circles: lists of people to share with. Everyone has one built-in
/// "close friends" circle (親しい友達) and can make custom ones.
///
/// Members are drawn from the owner's friends and followers: a circle is an
/// audience for what the owner shares, and only people who already have a
/// tie to the owner can be in it (no lists of strangers). Someone who stops
/// being either is taken out of the owner's circles.
///
/// Members are never told which circles they are in, and cannot find out:
/// adding or removing is silent and no RPC answers "am I in it". The one
/// exception is content shared with close friends, which may carry a mark
/// for its viewers (as on Instagram).
///
/// Every RPC needs a signed-in caller and works on the caller's own circles;
/// someone else's circle answers CIRCLE_NOT_FOUND.
class CircleServiceApi {
  final $pb.RpcClient _client;

  CircleServiceApi(this._client);

  /// The caller's circles: close friends first, then custom circles in the
  /// caller's order.
  $async.Future<ListCirclesResponse> listCircles(
          $pb.ClientContext? ctx, ListCirclesRequest request) =>
      _client.invoke<ListCirclesResponse>(
          ctx, 'CircleService', 'ListCircles', request, ListCirclesResponse());

  /// Errors: CIRCLE_NOT_FOUND.
  $async.Future<GetCircleResponse> getCircle(
          $pb.ClientContext? ctx, GetCircleRequest request) =>
      _client.invoke<GetCircleResponse>(
          ctx, 'CircleService', 'GetCircle', request, GetCircleResponse());

  /// Errors: NAME_REQUIRED, NAME_TOO_LONG, INVALID_EMOJI, TOO_MANY_CIRCLES,
  /// RATE_LIMITED.
  $async.Future<CreateCircleResponse> createCircle(
          $pb.ClientContext? ctx, CreateCircleRequest request) =>
      _client.invoke<CreateCircleResponse>(ctx, 'CircleService', 'CreateCircle',
          request, CreateCircleResponse());

  /// Renames, re-emojis or recolours a custom circle (close friends only
  /// takes a colour).
  /// Errors: CIRCLE_NOT_FOUND, NAME_REQUIRED, NAME_TOO_LONG,
  /// INVALID_EMOJI, CLOSE_FRIENDS_FIXED.
  $async.Future<UpdateCircleResponse> updateCircle(
          $pb.ClientContext? ctx, UpdateCircleRequest request) =>
      _client.invoke<UpdateCircleResponse>(ctx, 'CircleService', 'UpdateCircle',
          request, UpdateCircleResponse());

  /// Deletes a custom circle. Content shared with it stays visible to its
  /// owner only.
  /// Errors: CIRCLE_NOT_FOUND, CLOSE_FRIENDS_FIXED.
  $async.Future<DeleteCircleResponse> deleteCircle(
          $pb.ClientContext? ctx, DeleteCircleRequest request) =>
      _client.invoke<DeleteCircleResponse>(ctx, 'CircleService', 'DeleteCircle',
          request, DeleteCircleResponse());

  /// Puts the custom circles in a new order: every custom circle's ID,
  /// exactly once.
  /// Errors: INVALID_ORDER.
  $async.Future<ReorderCirclesResponse> reorderCircles(
          $pb.ClientContext? ctx, ReorderCirclesRequest request) =>
      _client.invoke<ReorderCirclesResponse>(ctx, 'CircleService',
          'ReorderCircles', request, ReorderCirclesResponse());

  /// Adds people (up to 100 per call). Adding a member again is harmless.
  /// Errors: CIRCLE_NOT_FOUND, INVALID_ID, TOO_MANY_IDS, NOT_CONNECTED (one of
  /// them is neither a friend nor a follower of the caller), TOO_MANY_MEMBERS,
  /// RATE_LIMITED.
  $async.Future<AddCircleMembersResponse> addCircleMembers(
          $pb.ClientContext? ctx, AddCircleMembersRequest request) =>
      _client.invoke<AddCircleMembersResponse>(ctx, 'CircleService',
          'AddCircleMembers', request, AddCircleMembersResponse());

  /// Removes people (up to 100 per call); unknown ones are ignored.
  /// Errors: CIRCLE_NOT_FOUND, INVALID_ID, TOO_MANY_IDS.
  $async.Future<RemoveCircleMembersResponse> removeCircleMembers(
          $pb.ClientContext? ctx, RemoveCircleMembersRequest request) =>
      _client.invoke<RemoveCircleMembersResponse>(ctx, 'CircleService',
          'RemoveCircleMembers', request, RemoveCircleMembersResponse());

  /// Members, most recently added first.
  /// Errors: CIRCLE_NOT_FOUND.
  $async.Future<ListCircleMembersResponse> listCircleMembers(
          $pb.ClientContext? ctx, ListCircleMembersRequest request) =>
      _client.invoke<ListCircleMembersResponse>(ctx, 'CircleService',
          'ListCircleMembers', request, ListCircleMembersResponse());

  /// People who can be added: the caller's friends and followers, by name,
  /// each marked if already a member.
  /// Errors: CIRCLE_NOT_FOUND, QUERY_TOO_LONG.
  $async.Future<ListCircleCandidatesResponse> listCircleCandidates(
          $pb.ClientContext? ctx, ListCircleCandidatesRequest request) =>
      _client.invoke<ListCircleCandidatesResponse>(ctx, 'CircleService',
          'ListCircleCandidates', request, ListCircleCandidatesResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
