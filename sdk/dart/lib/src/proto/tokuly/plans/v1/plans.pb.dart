// This is a generated file - do not edit.
//
// Generated from tokuly/plans/v1/plans.proto.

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
import 'plans.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'plans.pbenum.dart';

class FreeStatus extends $pb.GeneratedMessage {
  factory FreeStatus({
    $core.String? id,
    $0.UserSummary? user,
    FreeWindow? window,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    $core.String? note,
    $0.LatLng? area,
    $core.String? areaName,
    $core.bool? freeNow,
    $1.Timestamp? createdAt,
    $core.bool? answeredByMe,
    FreeAudience? audience,
    $core.Iterable<$0.UserSummary>? chosen,
    $core.int? answerCount,
  }) {
    final result = FreeStatus._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (window != null) result.window = window;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (note != null) result.note = note;
    if (area != null) result.area = area;
    if (areaName != null) result.areaName = areaName;
    if (freeNow != null) result.freeNow = freeNow;
    if (createdAt != null) result.createdAt = createdAt;
    if (answeredByMe != null) result.answeredByMe = answeredByMe;
    if (audience != null) result.audience = audience;
    if (chosen != null) result.chosen.addAll(chosen);
    if (answerCount != null) result.answerCount = answerCount;
    return result;
  }

  FreeStatus._();

  factory FreeStatus.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeStatus()..mergeFromBuffer(data, registry);
  factory FreeStatus.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeStatus()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FreeStatus',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: FreeStatus.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<FreeWindow>(3, _omitFieldNames ? '' : 'window',
        enumValues: FreeWindow.values)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'note')
    ..aOM<$0.LatLng>(7, _omitFieldNames ? '' : 'area',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'areaName')
    ..aOB(9, _omitFieldNames ? '' : 'freeNow')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(11, _omitFieldNames ? '' : 'answeredByMe')
    ..aE<FreeAudience>(12, _omitFieldNames ? '' : 'audience',
        enumValues: FreeAudience.values)
    ..pPM<$0.UserSummary>(13, _omitFieldNames ? '' : 'chosen',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(14, _omitFieldNames ? '' : 'answerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeStatus clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeStatus copyWith(void Function(FreeStatus) updates) =>
      super.copyWith((message) => updates(message as FreeStatus)) as FreeStatus;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FreeStatus() / FreeStatus.new instead')
  static FreeStatus create() => FreeStatus._();
  static $pb.GeneratedMessage $_createMessage() => FreeStatus._();
  @$core.override
  FreeStatus createEmptyInstance() => FreeStatus._();
  @$core.pragma('dart2js:noInline')
  static FreeStatus getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FreeStatus>(FreeStatus.$_createMessage);
  static FreeStatus? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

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
  FreeWindow get window => $_getN(2);
  @$pb.TagNumber(3)
  set window(FreeWindow value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasWindow() => $_has(2);
  @$pb.TagNumber(3)
  void clearWindow() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get startsAt => $_getN(3);
  @$pb.TagNumber(4)
  set startsAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartsAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartsAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartsAt() => $_ensure(3);

  /// The status disappears at this time.
  @$pb.TagNumber(5)
  $1.Timestamp get endsAt => $_getN(4);
  @$pb.TagNumber(5)
  set endsAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasEndsAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearEndsAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureEndsAt() => $_ensure(4);

  /// Optional short note, e.g. "カラオケ行きたい".
  @$pb.TagNumber(6)
  $core.String get note => $_getSZ(5);
  @$pb.TagNumber(6)
  set note($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNote() => $_has(5);
  @$pb.TagNumber(6)
  void clearNote() => $_clearField(6);

  /// Rough area, rounded by the server to about 1 km; never a precise position.
  @$pb.TagNumber(7)
  $0.LatLng get area => $_getN(6);
  @$pb.TagNumber(7)
  set area($0.LatLng value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasArea() => $_has(6);
  @$pb.TagNumber(7)
  void clearArea() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.LatLng ensureArea() => $_ensure(6);

  /// Optional name for the area, e.g. "渋谷あたり".
  @$pb.TagNumber(8)
  $core.String get areaName => $_getSZ(7);
  @$pb.TagNumber(8)
  set areaName($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAreaName() => $_has(7);
  @$pb.TagNumber(8)
  void clearAreaName() => $_clearField(8);

  /// True when the window has started.
  @$pb.TagNumber(9)
  $core.bool get freeNow => $_getBF(8);
  @$pb.TagNumber(9)
  set freeNow($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasFreeNow() => $_has(8);
  @$pb.TagNumber(9)
  void clearFreeNow() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureCreatedAt() => $_ensure(9);

  /// Whether the caller already answered "あそぼ!".
  @$pb.TagNumber(11)
  $core.bool get answeredByMe => $_getBF(10);
  @$pb.TagNumber(11)
  set answeredByMe($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasAnsweredByMe() => $_has(10);
  @$pb.TagNumber(11)
  void clearAnsweredByMe() => $_clearField(11);

  /// The fields below are only filled for the owner.
  @$pb.TagNumber(12)
  FreeAudience get audience => $_getN(11);
  @$pb.TagNumber(12)
  set audience(FreeAudience value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasAudience() => $_has(11);
  @$pb.TagNumber(12)
  void clearAudience() => $_clearField(12);

  @$pb.TagNumber(13)
  $pb.PbList<$0.UserSummary> get chosen => $_getList(12);

  /// How many friends answered "あそぼ!".
  @$pb.TagNumber(14)
  $core.int get answerCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set answerCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasAnswerCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearAnswerCount() => $_clearField(14);
}

class SetFreeStatusRequest extends $pb.GeneratedMessage {
  factory SetFreeStatusRequest({
    FreeWindow? window,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    $core.String? note,
    $0.LatLng? area,
    $core.String? areaName,
    FreeAudience? audience,
    $core.Iterable<$core.String>? chosenUserIds,
  }) {
    final result = SetFreeStatusRequest._();
    if (window != null) result.window = window;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (note != null) result.note = note;
    if (area != null) result.area = area;
    if (areaName != null) result.areaName = areaName;
    if (audience != null) result.audience = audience;
    if (chosenUserIds != null) result.chosenUserIds.addAll(chosenUserIds);
    return result;
  }

  SetFreeStatusRequest._();

  factory SetFreeStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeStatusRequest()..mergeFromBuffer(data, registry);
  factory SetFreeStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetFreeStatusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetFreeStatusRequest.$_createMessage)
    ..aE<FreeWindow>(1, _omitFieldNames ? '' : 'window',
        enumValues: FreeWindow.values)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'note')
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'area',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'areaName')
    ..aE<FreeAudience>(7, _omitFieldNames ? '' : 'audience',
        enumValues: FreeAudience.values)
    ..pPS(8, _omitFieldNames ? '' : 'chosenUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeStatusRequest copyWith(void Function(SetFreeStatusRequest) updates) =>
      super.copyWith((message) => updates(message as SetFreeStatusRequest))
          as SetFreeStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetFreeStatusRequest() / SetFreeStatusRequest.new instead')
  static SetFreeStatusRequest create() => SetFreeStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetFreeStatusRequest._();
  @$core.override
  SetFreeStatusRequest createEmptyInstance() => SetFreeStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static SetFreeStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetFreeStatusRequest>(
          SetFreeStatusRequest.$_createMessage);
  static SetFreeStatusRequest? _defaultInstance;

  @$pb.TagNumber(1)
  FreeWindow get window => $_getN(0);
  @$pb.TagNumber(1)
  set window(FreeWindow value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWindow() => $_has(0);
  @$pb.TagNumber(1)
  void clearWindow() => $_clearField(1);

  /// Only for FREE_WINDOW_CUSTOM. `starts_at` defaults to now.
  @$pb.TagNumber(2)
  $1.Timestamp get startsAt => $_getN(1);
  @$pb.TagNumber(2)
  set startsAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStartsAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartsAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureStartsAt() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get endsAt => $_getN(2);
  @$pb.TagNumber(3)
  set endsAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEndsAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndsAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureEndsAt() => $_ensure(2);

  /// At most 60 characters.
  @$pb.TagNumber(4)
  $core.String get note => $_getSZ(3);
  @$pb.TagNumber(4)
  set note($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNote() => $_has(3);
  @$pb.TagNumber(4)
  void clearNote() => $_clearField(4);

  /// Optional; stored rounded to about 1 km.
  @$pb.TagNumber(5)
  $0.LatLng get area => $_getN(4);
  @$pb.TagNumber(5)
  set area($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasArea() => $_has(4);
  @$pb.TagNumber(5)
  void clearArea() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureArea() => $_ensure(4);

  /// At most 40 characters.
  @$pb.TagNumber(6)
  $core.String get areaName => $_getSZ(5);
  @$pb.TagNumber(6)
  set areaName($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAreaName() => $_has(5);
  @$pb.TagNumber(6)
  void clearAreaName() => $_clearField(6);

  @$pb.TagNumber(7)
  FreeAudience get audience => $_getN(6);
  @$pb.TagNumber(7)
  set audience(FreeAudience value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasAudience() => $_has(6);
  @$pb.TagNumber(7)
  void clearAudience() => $_clearField(7);

  /// Friends who see the status when the audience is FREE_AUDIENCE_CHOSEN (1 to 50).
  @$pb.TagNumber(8)
  $pb.PbList<$core.String> get chosenUserIds => $_getList(7);
}

class SetFreeStatusResponse extends $pb.GeneratedMessage {
  factory SetFreeStatusResponse({
    FreeStatus? status,
  }) {
    final result = SetFreeStatusResponse._();
    if (status != null) result.status = status;
    return result;
  }

  SetFreeStatusResponse._();

  factory SetFreeStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeStatusResponse()..mergeFromBuffer(data, registry);
  factory SetFreeStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetFreeStatusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetFreeStatusResponse.$_createMessage)
    ..aOM<FreeStatus>(1, _omitFieldNames ? '' : 'status',
        subBuilder: FreeStatus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeStatusResponse copyWith(
          void Function(SetFreeStatusResponse) updates) =>
      super.copyWith((message) => updates(message as SetFreeStatusResponse))
          as SetFreeStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetFreeStatusResponse() / SetFreeStatusResponse.new instead')
  static SetFreeStatusResponse create() => SetFreeStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetFreeStatusResponse._();
  @$core.override
  SetFreeStatusResponse createEmptyInstance() => SetFreeStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static SetFreeStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetFreeStatusResponse>(
          SetFreeStatusResponse.$_createMessage);
  static SetFreeStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FreeStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(FreeStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);
  @$pb.TagNumber(1)
  FreeStatus ensureStatus() => $_ensure(0);
}

class ClearFreeStatusRequest extends $pb.GeneratedMessage {
  factory ClearFreeStatusRequest() => ClearFreeStatusRequest._();

  ClearFreeStatusRequest._();

  factory ClearFreeStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearFreeStatusRequest()..mergeFromBuffer(data, registry);
  factory ClearFreeStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearFreeStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearFreeStatusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ClearFreeStatusRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearFreeStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearFreeStatusRequest copyWith(
          void Function(ClearFreeStatusRequest) updates) =>
      super.copyWith((message) => updates(message as ClearFreeStatusRequest))
          as ClearFreeStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearFreeStatusRequest() / ClearFreeStatusRequest.new instead')
  static ClearFreeStatusRequest create() => ClearFreeStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearFreeStatusRequest._();
  @$core.override
  ClearFreeStatusRequest createEmptyInstance() => ClearFreeStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearFreeStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearFreeStatusRequest>(
          ClearFreeStatusRequest.$_createMessage);
  static ClearFreeStatusRequest? _defaultInstance;
}

class ClearFreeStatusResponse extends $pb.GeneratedMessage {
  factory ClearFreeStatusResponse() => ClearFreeStatusResponse._();

  ClearFreeStatusResponse._();

  factory ClearFreeStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearFreeStatusResponse()..mergeFromBuffer(data, registry);
  factory ClearFreeStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearFreeStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearFreeStatusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ClearFreeStatusResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearFreeStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearFreeStatusResponse copyWith(
          void Function(ClearFreeStatusResponse) updates) =>
      super.copyWith((message) => updates(message as ClearFreeStatusResponse))
          as ClearFreeStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearFreeStatusResponse() / ClearFreeStatusResponse.new instead')
  static ClearFreeStatusResponse create() => ClearFreeStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClearFreeStatusResponse._();
  @$core.override
  ClearFreeStatusResponse createEmptyInstance() => ClearFreeStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearFreeStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearFreeStatusResponse>(
          ClearFreeStatusResponse.$_createMessage);
  static ClearFreeStatusResponse? _defaultInstance;
}

class GetFreeStatusRequest extends $pb.GeneratedMessage {
  factory GetFreeStatusRequest({
    $core.String? userId,
  }) {
    final result = GetFreeStatusRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetFreeStatusRequest._();

  factory GetFreeStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFreeStatusRequest()..mergeFromBuffer(data, registry);
  factory GetFreeStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFreeStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFreeStatusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetFreeStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFreeStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFreeStatusRequest copyWith(void Function(GetFreeStatusRequest) updates) =>
      super.copyWith((message) => updates(message as GetFreeStatusRequest))
          as GetFreeStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFreeStatusRequest() / GetFreeStatusRequest.new instead')
  static GetFreeStatusRequest create() => GetFreeStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFreeStatusRequest._();
  @$core.override
  GetFreeStatusRequest createEmptyInstance() => GetFreeStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFreeStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFreeStatusRequest>(
          GetFreeStatusRequest.$_createMessage);
  static GetFreeStatusRequest? _defaultInstance;

  /// Empty: the caller's own status.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetFreeStatusResponse extends $pb.GeneratedMessage {
  factory GetFreeStatusResponse({
    FreeStatus? status,
  }) {
    final result = GetFreeStatusResponse._();
    if (status != null) result.status = status;
    return result;
  }

  GetFreeStatusResponse._();

  factory GetFreeStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFreeStatusResponse()..mergeFromBuffer(data, registry);
  factory GetFreeStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFreeStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFreeStatusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetFreeStatusResponse.$_createMessage)
    ..aOM<FreeStatus>(1, _omitFieldNames ? '' : 'status',
        subBuilder: FreeStatus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFreeStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFreeStatusResponse copyWith(
          void Function(GetFreeStatusResponse) updates) =>
      super.copyWith((message) => updates(message as GetFreeStatusResponse))
          as GetFreeStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFreeStatusResponse() / GetFreeStatusResponse.new instead')
  static GetFreeStatusResponse create() => GetFreeStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFreeStatusResponse._();
  @$core.override
  GetFreeStatusResponse createEmptyInstance() => GetFreeStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFreeStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFreeStatusResponse>(
          GetFreeStatusResponse.$_createMessage);
  static GetFreeStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FreeStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(FreeStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);
  @$pb.TagNumber(1)
  FreeStatus ensureStatus() => $_ensure(0);
}

class ListFreeFriendsRequest extends $pb.GeneratedMessage {
  factory ListFreeFriendsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFreeFriendsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFreeFriendsRequest._();

  factory ListFreeFriendsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeFriendsRequest()..mergeFromBuffer(data, registry);
  factory ListFreeFriendsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeFriendsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeFriendsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeFriendsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeFriendsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeFriendsRequest copyWith(
          void Function(ListFreeFriendsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFreeFriendsRequest))
          as ListFreeFriendsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeFriendsRequest() / ListFreeFriendsRequest.new instead')
  static ListFreeFriendsRequest create() => ListFreeFriendsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeFriendsRequest._();
  @$core.override
  ListFreeFriendsRequest createEmptyInstance() => ListFreeFriendsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFreeFriendsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeFriendsRequest>(
          ListFreeFriendsRequest.$_createMessage);
  static ListFreeFriendsRequest? _defaultInstance;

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

class ListFreeFriendsResponse extends $pb.GeneratedMessage {
  factory ListFreeFriendsResponse({
    $core.Iterable<FreeStatus>? statuses,
    $0.PageInfo? page,
    FreeStatus? mine,
  }) {
    final result = ListFreeFriendsResponse._();
    if (statuses != null) result.statuses.addAll(statuses);
    if (page != null) result.page = page;
    if (mine != null) result.mine = mine;
    return result;
  }

  ListFreeFriendsResponse._();

  factory ListFreeFriendsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeFriendsResponse()..mergeFromBuffer(data, registry);
  factory ListFreeFriendsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeFriendsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeFriendsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeFriendsResponse.$_createMessage)
    ..pPM<FreeStatus>(1, _omitFieldNames ? '' : 'statuses',
        subBuilder: FreeStatus.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOM<FreeStatus>(3, _omitFieldNames ? '' : 'mine',
        subBuilder: FreeStatus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeFriendsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeFriendsResponse copyWith(
          void Function(ListFreeFriendsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFreeFriendsResponse))
          as ListFreeFriendsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeFriendsResponse() / ListFreeFriendsResponse.new instead')
  static ListFreeFriendsResponse create() => ListFreeFriendsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeFriendsResponse._();
  @$core.override
  ListFreeFriendsResponse createEmptyInstance() => ListFreeFriendsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFreeFriendsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeFriendsResponse>(
          ListFreeFriendsResponse.$_createMessage);
  static ListFreeFriendsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FreeStatus> get statuses => $_getList(0);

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

  /// The caller's own status, when they have one (first page only).
  @$pb.TagNumber(3)
  FreeStatus get mine => $_getN(2);
  @$pb.TagNumber(3)
  set mine(FreeStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasMine() => $_has(2);
  @$pb.TagNumber(3)
  void clearMine() => $_clearField(3);
  @$pb.TagNumber(3)
  FreeStatus ensureMine() => $_ensure(2);
}

/// One "あそぼ!".
class FreeAnswer extends $pb.GeneratedMessage {
  factory FreeAnswer({
    $0.UserSummary? user,
    $core.String? message,
    $1.Timestamp? createdAt,
  }) {
    final result = FreeAnswer._();
    if (user != null) result.user = user;
    if (message != null) result.message = message;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  FreeAnswer._();

  factory FreeAnswer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeAnswer()..mergeFromBuffer(data, registry);
  factory FreeAnswer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeAnswer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FreeAnswer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: FreeAnswer.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'message')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeAnswer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeAnswer copyWith(void Function(FreeAnswer) updates) =>
      super.copyWith((message) => updates(message as FreeAnswer)) as FreeAnswer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FreeAnswer() / FreeAnswer.new instead')
  static FreeAnswer create() => FreeAnswer._();
  static $pb.GeneratedMessage $_createMessage() => FreeAnswer._();
  @$core.override
  FreeAnswer createEmptyInstance() => FreeAnswer._();
  @$core.pragma('dart2js:noInline')
  static FreeAnswer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FreeAnswer>(FreeAnswer.$_createMessage);
  static FreeAnswer? _defaultInstance;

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
  $core.String get message => $_getSZ(1);
  @$pb.TagNumber(2)
  set message($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);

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

class AnswerFreeStatusRequest extends $pb.GeneratedMessage {
  factory AnswerFreeStatusRequest({
    $core.String? userId,
    $core.String? message,
  }) {
    final result = AnswerFreeStatusRequest._();
    if (userId != null) result.userId = userId;
    if (message != null) result.message = message;
    return result;
  }

  AnswerFreeStatusRequest._();

  factory AnswerFreeStatusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerFreeStatusRequest()..mergeFromBuffer(data, registry);
  factory AnswerFreeStatusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerFreeStatusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerFreeStatusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AnswerFreeStatusRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'message')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerFreeStatusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerFreeStatusRequest copyWith(
          void Function(AnswerFreeStatusRequest) updates) =>
      super.copyWith((message) => updates(message as AnswerFreeStatusRequest))
          as AnswerFreeStatusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AnswerFreeStatusRequest() / AnswerFreeStatusRequest.new instead')
  static AnswerFreeStatusRequest create() => AnswerFreeStatusRequest._();
  static $pb.GeneratedMessage $_createMessage() => AnswerFreeStatusRequest._();
  @$core.override
  AnswerFreeStatusRequest createEmptyInstance() => AnswerFreeStatusRequest._();
  @$core.pragma('dart2js:noInline')
  static AnswerFreeStatusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnswerFreeStatusRequest>(
          AnswerFreeStatusRequest.$_createMessage);
  static AnswerFreeStatusRequest? _defaultInstance;

  /// The friend whose status is answered.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Optional, at most 100 characters.
  @$pb.TagNumber(2)
  $core.String get message => $_getSZ(1);
  @$pb.TagNumber(2)
  set message($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);
}

class AnswerFreeStatusResponse extends $pb.GeneratedMessage {
  factory AnswerFreeStatusResponse({
    FreeAnswer? answer,
    FreeStatus? status,
    CreatePlanRequest? planDraft,
  }) {
    final result = AnswerFreeStatusResponse._();
    if (answer != null) result.answer = answer;
    if (status != null) result.status = status;
    if (planDraft != null) result.planDraft = planDraft;
    return result;
  }

  AnswerFreeStatusResponse._();

  factory AnswerFreeStatusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerFreeStatusResponse()..mergeFromBuffer(data, registry);
  factory AnswerFreeStatusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerFreeStatusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerFreeStatusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AnswerFreeStatusResponse.$_createMessage)
    ..aOM<FreeAnswer>(1, _omitFieldNames ? '' : 'answer',
        subBuilder: FreeAnswer.$_createMessage)
    ..aOM<FreeStatus>(2, _omitFieldNames ? '' : 'status',
        subBuilder: FreeStatus.$_createMessage)
    ..aOM<CreatePlanRequest>(3, _omitFieldNames ? '' : 'planDraft',
        subBuilder: CreatePlanRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerFreeStatusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerFreeStatusResponse copyWith(
          void Function(AnswerFreeStatusResponse) updates) =>
      super.copyWith((message) => updates(message as AnswerFreeStatusResponse))
          as AnswerFreeStatusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AnswerFreeStatusResponse() / AnswerFreeStatusResponse.new instead')
  static AnswerFreeStatusResponse create() => AnswerFreeStatusResponse._();
  static $pb.GeneratedMessage $_createMessage() => AnswerFreeStatusResponse._();
  @$core.override
  AnswerFreeStatusResponse createEmptyInstance() =>
      AnswerFreeStatusResponse._();
  @$core.pragma('dart2js:noInline')
  static AnswerFreeStatusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnswerFreeStatusResponse>(
          AnswerFreeStatusResponse.$_createMessage);
  static AnswerFreeStatusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FreeAnswer get answer => $_getN(0);
  @$pb.TagNumber(1)
  set answer(FreeAnswer value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnswer() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnswer() => $_clearField(1);
  @$pb.TagNumber(1)
  FreeAnswer ensureAnswer() => $_ensure(0);

  /// The status that was answered; `status.user` is the friend to open a chat with.
  @$pb.TagNumber(2)
  FreeStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(FreeStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);
  @$pb.TagNumber(2)
  FreeStatus ensureStatus() => $_ensure(1);

  /// A plan for the two, prefilled from the status (its window and area),
  /// ready to be edited and sent to PlanService.CreatePlan.
  @$pb.TagNumber(3)
  CreatePlanRequest get planDraft => $_getN(2);
  @$pb.TagNumber(3)
  set planDraft(CreatePlanRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPlanDraft() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlanDraft() => $_clearField(3);
  @$pb.TagNumber(3)
  CreatePlanRequest ensurePlanDraft() => $_ensure(2);
}

class ListFreeAnswersRequest extends $pb.GeneratedMessage {
  factory ListFreeAnswersRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFreeAnswersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFreeAnswersRequest._();

  factory ListFreeAnswersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAnswersRequest()..mergeFromBuffer(data, registry);
  factory ListFreeAnswersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAnswersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeAnswersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeAnswersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAnswersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAnswersRequest copyWith(
          void Function(ListFreeAnswersRequest) updates) =>
      super.copyWith((message) => updates(message as ListFreeAnswersRequest))
          as ListFreeAnswersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeAnswersRequest() / ListFreeAnswersRequest.new instead')
  static ListFreeAnswersRequest create() => ListFreeAnswersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeAnswersRequest._();
  @$core.override
  ListFreeAnswersRequest createEmptyInstance() => ListFreeAnswersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFreeAnswersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeAnswersRequest>(
          ListFreeAnswersRequest.$_createMessage);
  static ListFreeAnswersRequest? _defaultInstance;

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

class ListFreeAnswersResponse extends $pb.GeneratedMessage {
  factory ListFreeAnswersResponse({
    $core.Iterable<FreeAnswer>? answers,
    $0.PageInfo? page,
  }) {
    final result = ListFreeAnswersResponse._();
    if (answers != null) result.answers.addAll(answers);
    if (page != null) result.page = page;
    return result;
  }

  ListFreeAnswersResponse._();

  factory ListFreeAnswersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAnswersResponse()..mergeFromBuffer(data, registry);
  factory ListFreeAnswersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAnswersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeAnswersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeAnswersResponse.$_createMessage)
    ..pPM<FreeAnswer>(1, _omitFieldNames ? '' : 'answers',
        subBuilder: FreeAnswer.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAnswersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAnswersResponse copyWith(
          void Function(ListFreeAnswersResponse) updates) =>
      super.copyWith((message) => updates(message as ListFreeAnswersResponse))
          as ListFreeAnswersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeAnswersResponse() / ListFreeAnswersResponse.new instead')
  static ListFreeAnswersResponse create() => ListFreeAnswersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeAnswersResponse._();
  @$core.override
  ListFreeAnswersResponse createEmptyInstance() => ListFreeAnswersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFreeAnswersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeAnswersResponse>(
          ListFreeAnswersResponse.$_createMessage);
  static ListFreeAnswersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FreeAnswer> get answers => $_getList(0);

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

class SetFreeAlertRequest extends $pb.GeneratedMessage {
  factory SetFreeAlertRequest({
    $core.String? userId,
    $core.bool? enabled,
  }) {
    final result = SetFreeAlertRequest._();
    if (userId != null) result.userId = userId;
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetFreeAlertRequest._();

  factory SetFreeAlertRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeAlertRequest()..mergeFromBuffer(data, registry);
  factory SetFreeAlertRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeAlertRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetFreeAlertRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetFreeAlertRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeAlertRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeAlertRequest copyWith(void Function(SetFreeAlertRequest) updates) =>
      super.copyWith((message) => updates(message as SetFreeAlertRequest))
          as SetFreeAlertRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetFreeAlertRequest() / SetFreeAlertRequest.new instead')
  static SetFreeAlertRequest create() => SetFreeAlertRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetFreeAlertRequest._();
  @$core.override
  SetFreeAlertRequest createEmptyInstance() => SetFreeAlertRequest._();
  @$core.pragma('dart2js:noInline')
  static SetFreeAlertRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetFreeAlertRequest>(
          SetFreeAlertRequest.$_createMessage);
  static SetFreeAlertRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);
}

class SetFreeAlertResponse extends $pb.GeneratedMessage {
  factory SetFreeAlertResponse() => SetFreeAlertResponse._();

  SetFreeAlertResponse._();

  factory SetFreeAlertResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeAlertResponse()..mergeFromBuffer(data, registry);
  factory SetFreeAlertResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetFreeAlertResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetFreeAlertResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetFreeAlertResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeAlertResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetFreeAlertResponse copyWith(void Function(SetFreeAlertResponse) updates) =>
      super.copyWith((message) => updates(message as SetFreeAlertResponse))
          as SetFreeAlertResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetFreeAlertResponse() / SetFreeAlertResponse.new instead')
  static SetFreeAlertResponse create() => SetFreeAlertResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetFreeAlertResponse._();
  @$core.override
  SetFreeAlertResponse createEmptyInstance() => SetFreeAlertResponse._();
  @$core.pragma('dart2js:noInline')
  static SetFreeAlertResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetFreeAlertResponse>(
          SetFreeAlertResponse.$_createMessage);
  static SetFreeAlertResponse? _defaultInstance;
}

class ListFreeAlertsRequest extends $pb.GeneratedMessage {
  factory ListFreeAlertsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFreeAlertsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFreeAlertsRequest._();

  factory ListFreeAlertsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAlertsRequest()..mergeFromBuffer(data, registry);
  factory ListFreeAlertsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAlertsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeAlertsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeAlertsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAlertsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAlertsRequest copyWith(
          void Function(ListFreeAlertsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFreeAlertsRequest))
          as ListFreeAlertsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeAlertsRequest() / ListFreeAlertsRequest.new instead')
  static ListFreeAlertsRequest create() => ListFreeAlertsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeAlertsRequest._();
  @$core.override
  ListFreeAlertsRequest createEmptyInstance() => ListFreeAlertsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFreeAlertsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeAlertsRequest>(
          ListFreeAlertsRequest.$_createMessage);
  static ListFreeAlertsRequest? _defaultInstance;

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

class ListFreeAlertsResponse extends $pb.GeneratedMessage {
  factory ListFreeAlertsResponse({
    $core.Iterable<$0.UserSummary>? users,
    $0.PageInfo? page,
  }) {
    final result = ListFreeAlertsResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListFreeAlertsResponse._();

  factory ListFreeAlertsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAlertsResponse()..mergeFromBuffer(data, registry);
  factory ListFreeAlertsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFreeAlertsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFreeAlertsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListFreeAlertsResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAlertsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFreeAlertsResponse copyWith(
          void Function(ListFreeAlertsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFreeAlertsResponse))
          as ListFreeAlertsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFreeAlertsResponse() / ListFreeAlertsResponse.new instead')
  static ListFreeAlertsResponse create() => ListFreeAlertsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFreeAlertsResponse._();
  @$core.override
  ListFreeAlertsResponse createEmptyInstance() => ListFreeAlertsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFreeAlertsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFreeAlertsResponse>(
          ListFreeAlertsResponse.$_createMessage);
  static ListFreeAlertsResponse? _defaultInstance;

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

enum PlanTime_Start { startAt, startDate, notSet }

enum PlanTime_End { endAt, endDate, notSet }

/// When a plan happens. No start at all means "to be decided" (未定).
class PlanTime extends $pb.GeneratedMessage {
  factory PlanTime({
    $1.Timestamp? startAt,
    $core.String? startDate,
    $1.Timestamp? endAt,
    $core.String? endDate,
    $core.String? timeZone,
  }) {
    final result = PlanTime._();
    if (startAt != null) result.startAt = startAt;
    if (startDate != null) result.startDate = startDate;
    if (endAt != null) result.endAt = endAt;
    if (endDate != null) result.endDate = endDate;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  PlanTime._();

  factory PlanTime.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanTime()..mergeFromBuffer(data, registry);
  factory PlanTime.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanTime()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, PlanTime_Start> _PlanTime_StartByTag = {
    1: PlanTime_Start.startAt,
    2: PlanTime_Start.startDate,
    0: PlanTime_Start.notSet
  };
  static const $core.Map<$core.int, PlanTime_End> _PlanTime_EndByTag = {
    3: PlanTime_End.endAt,
    4: PlanTime_End.endDate,
    0: PlanTime_End.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanTime',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanTime.$_createMessage)
    ..oo(0, [1, 2])
    ..oo(1, [3, 4])
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'startAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'endAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aOS(5, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanTime clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanTime copyWith(void Function(PlanTime) updates) =>
      super.copyWith((message) => updates(message as PlanTime)) as PlanTime;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanTime() / PlanTime.new instead')
  static PlanTime create() => PlanTime._();
  static $pb.GeneratedMessage $_createMessage() => PlanTime._();
  @$core.override
  PlanTime createEmptyInstance() => PlanTime._();
  @$core.pragma('dart2js:noInline')
  static PlanTime getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlanTime>(PlanTime.$_createMessage);
  static PlanTime? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  PlanTime_Start whichStart() => _PlanTime_StartByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearStart() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  PlanTime_End whichEnd() => _PlanTime_EndByTag[$_whichOneof(1)]!;
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearEnd() => $_clearField($_whichOneof(1));

  @$pb.TagNumber(1)
  $1.Timestamp get startAt => $_getN(0);
  @$pb.TagNumber(1)
  set startAt($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStartAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureStartAt() => $_ensure(0);

  /// A day without a time.
  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get endAt => $_getN(2);
  @$pb.TagNumber(3)
  set endAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEndAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureEndAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  /// IANA time zone the plan is written in: it decides which day a date means
  /// and when "the day before" is. Defaults to the creator's.
  @$pb.TagNumber(5)
  $core.String get timeZone => $_getSZ(4);
  @$pb.TagNumber(5)
  set timeZone($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTimeZone() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimeZone() => $_clearField(5);
}

/// Where a plan happens. Only the name is required.
class PlanPlace extends $pb.GeneratedMessage {
  factory PlanPlace({
    $core.String? name,
    $0.LatLng? location,
    $core.String? placeId,
    $core.String? address,
  }) {
    final result = PlanPlace._();
    if (name != null) result.name = name;
    if (location != null) result.location = location;
    if (placeId != null) result.placeId = placeId;
    if (address != null) result.address = address;
    return result;
  }

  PlanPlace._();

  factory PlanPlace.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanPlace()..mergeFromBuffer(data, registry);
  factory PlanPlace.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanPlace()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanPlace',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanPlace.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'placeId')
    ..aOS(4, _omitFieldNames ? '' : 'address')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanPlace clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanPlace copyWith(void Function(PlanPlace) updates) =>
      super.copyWith((message) => updates(message as PlanPlace)) as PlanPlace;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanPlace() / PlanPlace.new instead')
  static PlanPlace create() => PlanPlace._();
  static $pb.GeneratedMessage $_createMessage() => PlanPlace._();
  @$core.override
  PlanPlace createEmptyInstance() => PlanPlace._();
  @$core.pragma('dart2js:noInline')
  static PlanPlace getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlanPlace>(PlanPlace.$_createMessage);
  static PlanPlace? _defaultInstance;

  /// At most 80 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LatLng get location => $_getN(1);
  @$pb.TagNumber(2)
  set location($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLocation() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocation() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensureLocation() => $_ensure(1);

  /// A place ID of the geo domain, when the place was picked from the map.
  @$pb.TagNumber(3)
  $core.String get placeId => $_getSZ(2);
  @$pb.TagNumber(3)
  set placeId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaceId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaceId() => $_clearField(3);

  /// At most 200 characters.
  @$pb.TagNumber(4)
  $core.String get address => $_getSZ(3);
  @$pb.TagNumber(4)
  set address($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAddress() => $_has(3);
  @$pb.TagNumber(4)
  void clearAddress() => $_clearField(4);
}

class PlanCounts extends $pb.GeneratedMessage {
  factory PlanCounts({
    $core.int? going,
    $core.int? maybe,
    $core.int? declined,
    $core.int? invited,
    $core.int? waitlisted,
  }) {
    final result = PlanCounts._();
    if (going != null) result.going = going;
    if (maybe != null) result.maybe = maybe;
    if (declined != null) result.declined = declined;
    if (invited != null) result.invited = invited;
    if (waitlisted != null) result.waitlisted = waitlisted;
    return result;
  }

  PlanCounts._();

  factory PlanCounts.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanCounts()..mergeFromBuffer(data, registry);
  factory PlanCounts.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanCounts()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanCounts',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanCounts.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'going')
    ..aI(2, _omitFieldNames ? '' : 'maybe')
    ..aI(3, _omitFieldNames ? '' : 'declined')
    ..aI(4, _omitFieldNames ? '' : 'invited')
    ..aI(5, _omitFieldNames ? '' : 'waitlisted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanCounts clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanCounts copyWith(void Function(PlanCounts) updates) =>
      super.copyWith((message) => updates(message as PlanCounts)) as PlanCounts;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanCounts() / PlanCounts.new instead')
  static PlanCounts create() => PlanCounts._();
  static $pb.GeneratedMessage $_createMessage() => PlanCounts._();
  @$core.override
  PlanCounts createEmptyInstance() => PlanCounts._();
  @$core.pragma('dart2js:noInline')
  static PlanCounts getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlanCounts>(PlanCounts.$_createMessage);
  static PlanCounts? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get going => $_getIZ(0);
  @$pb.TagNumber(1)
  set going($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasGoing() => $_has(0);
  @$pb.TagNumber(1)
  void clearGoing() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get maybe => $_getIZ(1);
  @$pb.TagNumber(2)
  set maybe($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaybe() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaybe() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get declined => $_getIZ(2);
  @$pb.TagNumber(3)
  set declined($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDeclined() => $_has(2);
  @$pb.TagNumber(3)
  void clearDeclined() => $_clearField(3);

  /// Invited and not answered.
  @$pb.TagNumber(4)
  $core.int get invited => $_getIZ(3);
  @$pb.TagNumber(4)
  set invited($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasInvited() => $_has(3);
  @$pb.TagNumber(4)
  void clearInvited() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get waitlisted => $_getIZ(4);
  @$pb.TagNumber(5)
  set waitlisted($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasWaitlisted() => $_has(4);
  @$pb.TagNumber(5)
  void clearWaitlisted() => $_clearField(5);
}

class PlanParticipant extends $pb.GeneratedMessage {
  factory PlanParticipant({
    $0.UserSummary? user,
    PlanRole? role,
    Rsvp? rsvp,
    $core.String? comment,
    $1.Timestamp? respondedAt,
    $core.String? invitedByUserId,
    $core.int? waitlistPosition,
  }) {
    final result = PlanParticipant._();
    if (user != null) result.user = user;
    if (role != null) result.role = role;
    if (rsvp != null) result.rsvp = rsvp;
    if (comment != null) result.comment = comment;
    if (respondedAt != null) result.respondedAt = respondedAt;
    if (invitedByUserId != null) result.invitedByUserId = invitedByUserId;
    if (waitlistPosition != null) result.waitlistPosition = waitlistPosition;
    return result;
  }

  PlanParticipant._();

  factory PlanParticipant.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanParticipant()..mergeFromBuffer(data, registry);
  factory PlanParticipant.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanParticipant()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanParticipant',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanParticipant.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<PlanRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: PlanRole.values)
    ..aE<Rsvp>(3, _omitFieldNames ? '' : 'rsvp', enumValues: Rsvp.values)
    ..aOS(4, _omitFieldNames ? '' : 'comment')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'respondedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'invitedByUserId')
    ..aI(7, _omitFieldNames ? '' : 'waitlistPosition')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanParticipant clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanParticipant copyWith(void Function(PlanParticipant) updates) =>
      super.copyWith((message) => updates(message as PlanParticipant))
          as PlanParticipant;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanParticipant() / PlanParticipant.new instead')
  static PlanParticipant create() => PlanParticipant._();
  static $pb.GeneratedMessage $_createMessage() => PlanParticipant._();
  @$core.override
  PlanParticipant createEmptyInstance() => PlanParticipant._();
  @$core.pragma('dart2js:noInline')
  static PlanParticipant getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlanParticipant>(
          PlanParticipant.$_createMessage);
  static PlanParticipant? _defaultInstance;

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
  PlanRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(PlanRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  @$pb.TagNumber(3)
  Rsvp get rsvp => $_getN(2);
  @$pb.TagNumber(3)
  set rsvp(Rsvp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRsvp() => $_has(2);
  @$pb.TagNumber(3)
  void clearRsvp() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get comment => $_getSZ(3);
  @$pb.TagNumber(4)
  set comment($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasComment() => $_has(3);
  @$pb.TagNumber(4)
  void clearComment() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get respondedAt => $_getN(4);
  @$pb.TagNumber(5)
  set respondedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasRespondedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearRespondedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureRespondedAt() => $_ensure(4);

  /// Who brought them into the plan.
  @$pb.TagNumber(6)
  $core.String get invitedByUserId => $_getSZ(5);
  @$pb.TagNumber(6)
  set invitedByUserId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasInvitedByUserId() => $_has(5);
  @$pb.TagNumber(6)
  void clearInvitedByUserId() => $_clearField(6);

  /// 1 = next in line; 0 when not waitlisted.
  @$pb.TagNumber(7)
  $core.int get waitlistPosition => $_getIZ(6);
  @$pb.TagNumber(7)
  set waitlistPosition($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWaitlistPosition() => $_has(6);
  @$pb.TagNumber(7)
  void clearWaitlistPosition() => $_clearField(7);
}

class Plan extends $pb.GeneratedMessage {
  factory Plan({
    $core.String? id,
    $core.String? title,
    $core.String? emoji,
    $core.String? description,
    PlanTime? time,
    PlanPlace? place,
    PlanStatus? status,
    $core.String? hostUserId,
    $core.bool? guestsCanInvite,
    $core.int? capacity,
    $core.bool? remindDayBefore,
    $core.int? remindMinutesBefore,
    $core.String? currency,
    PlanCounts? counts,
    $core.Iterable<PlanParticipant>? participants,
    PlanRole? myRole,
    Rsvp? myRsvp,
    $core.Iterable<ChecklistItem>? checklist,
    $core.int? checklistCount,
    $core.int? checklistDoneCount,
    $core.int? expenseCount,
    $core.int? commentCount,
    $core.String? pollId,
    $core.String? cancelReason,
    $1.Timestamp? cancelledAt,
    $core.bool? over,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Plan._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (description != null) result.description = description;
    if (time != null) result.time = time;
    if (place != null) result.place = place;
    if (status != null) result.status = status;
    if (hostUserId != null) result.hostUserId = hostUserId;
    if (guestsCanInvite != null) result.guestsCanInvite = guestsCanInvite;
    if (capacity != null) result.capacity = capacity;
    if (remindDayBefore != null) result.remindDayBefore = remindDayBefore;
    if (remindMinutesBefore != null)
      result.remindMinutesBefore = remindMinutesBefore;
    if (currency != null) result.currency = currency;
    if (counts != null) result.counts = counts;
    if (participants != null) result.participants.addAll(participants);
    if (myRole != null) result.myRole = myRole;
    if (myRsvp != null) result.myRsvp = myRsvp;
    if (checklist != null) result.checklist.addAll(checklist);
    if (checklistCount != null) result.checklistCount = checklistCount;
    if (checklistDoneCount != null)
      result.checklistDoneCount = checklistDoneCount;
    if (expenseCount != null) result.expenseCount = expenseCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (pollId != null) result.pollId = pollId;
    if (cancelReason != null) result.cancelReason = cancelReason;
    if (cancelledAt != null) result.cancelledAt = cancelledAt;
    if (over != null) result.over = over;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Plan._();

  factory Plan.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Plan()..mergeFromBuffer(data, registry);
  factory Plan.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Plan()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Plan',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Plan.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOM<PlanTime>(5, _omitFieldNames ? '' : 'time',
        subBuilder: PlanTime.$_createMessage)
    ..aOM<PlanPlace>(6, _omitFieldNames ? '' : 'place',
        subBuilder: PlanPlace.$_createMessage)
    ..aE<PlanStatus>(7, _omitFieldNames ? '' : 'status',
        enumValues: PlanStatus.values)
    ..aOS(8, _omitFieldNames ? '' : 'hostUserId')
    ..aOB(9, _omitFieldNames ? '' : 'guestsCanInvite')
    ..aI(10, _omitFieldNames ? '' : 'capacity')
    ..aOB(11, _omitFieldNames ? '' : 'remindDayBefore')
    ..aI(12, _omitFieldNames ? '' : 'remindMinutesBefore')
    ..aOS(13, _omitFieldNames ? '' : 'currency')
    ..aOM<PlanCounts>(14, _omitFieldNames ? '' : 'counts',
        subBuilder: PlanCounts.$_createMessage)
    ..pPM<PlanParticipant>(15, _omitFieldNames ? '' : 'participants',
        subBuilder: PlanParticipant.$_createMessage)
    ..aE<PlanRole>(16, _omitFieldNames ? '' : 'myRole',
        enumValues: PlanRole.values)
    ..aE<Rsvp>(17, _omitFieldNames ? '' : 'myRsvp', enumValues: Rsvp.values)
    ..pPM<ChecklistItem>(18, _omitFieldNames ? '' : 'checklist',
        subBuilder: ChecklistItem.$_createMessage)
    ..aI(19, _omitFieldNames ? '' : 'checklistCount')
    ..aI(20, _omitFieldNames ? '' : 'checklistDoneCount')
    ..aI(21, _omitFieldNames ? '' : 'expenseCount')
    ..aI(22, _omitFieldNames ? '' : 'commentCount')
    ..aOS(23, _omitFieldNames ? '' : 'pollId')
    ..aOS(24, _omitFieldNames ? '' : 'cancelReason')
    ..aOM<$1.Timestamp>(25, _omitFieldNames ? '' : 'cancelledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(26, _omitFieldNames ? '' : 'over')
    ..aOM<$1.Timestamp>(27, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(28, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Plan clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Plan copyWith(void Function(Plan) updates) =>
      super.copyWith((message) => updates(message as Plan)) as Plan;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Plan() / Plan.new instead')
  static Plan create() => Plan._();
  static $pb.GeneratedMessage $_createMessage() => Plan._();
  @$core.override
  Plan createEmptyInstance() => Plan._();
  @$core.pragma('dart2js:noInline')
  static Plan getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Plan>(Plan.$_createMessage);
  static Plan? _defaultInstance;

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

  /// One emoji standing for the plan; may be empty.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  PlanTime get time => $_getN(4);
  @$pb.TagNumber(5)
  set time(PlanTime value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTime() => $_has(4);
  @$pb.TagNumber(5)
  void clearTime() => $_clearField(5);
  @$pb.TagNumber(5)
  PlanTime ensureTime() => $_ensure(4);

  /// Unset when no place was given.
  @$pb.TagNumber(6)
  PlanPlace get place => $_getN(5);
  @$pb.TagNumber(6)
  set place(PlanPlace value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlace() => $_clearField(6);
  @$pb.TagNumber(6)
  PlanPlace ensurePlace() => $_ensure(5);

  @$pb.TagNumber(7)
  PlanStatus get status => $_getN(6);
  @$pb.TagNumber(7)
  set status(PlanStatus value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStatus() => $_has(6);
  @$pb.TagNumber(7)
  void clearStatus() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get hostUserId => $_getSZ(7);
  @$pb.TagNumber(8)
  set hostUserId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasHostUserId() => $_has(7);
  @$pb.TagNumber(8)
  void clearHostUserId() => $_clearField(8);

  /// Guests may invite their own friends.
  @$pb.TagNumber(9)
  $core.bool get guestsCanInvite => $_getBF(8);
  @$pb.TagNumber(9)
  set guestsCanInvite($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasGuestsCanInvite() => $_has(8);
  @$pb.TagNumber(9)
  void clearGuestsCanInvite() => $_clearField(9);

  /// Most people who can be GOING; 0 = no limit.
  @$pb.TagNumber(10)
  $core.int get capacity => $_getIZ(9);
  @$pb.TagNumber(10)
  set capacity($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCapacity() => $_has(9);
  @$pb.TagNumber(10)
  void clearCapacity() => $_clearField(10);

  /// Remind people going or maybe the day before / this many minutes before
  /// the start (0 = no such reminder).
  @$pb.TagNumber(11)
  $core.bool get remindDayBefore => $_getBF(10);
  @$pb.TagNumber(11)
  set remindDayBefore($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasRemindDayBefore() => $_has(10);
  @$pb.TagNumber(11)
  void clearRemindDayBefore() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.int get remindMinutesBefore => $_getIZ(11);
  @$pb.TagNumber(12)
  set remindMinutesBefore($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasRemindMinutesBefore() => $_has(11);
  @$pb.TagNumber(12)
  void clearRemindMinutesBefore() => $_clearField(12);

  /// Currency offered for new expenses.
  @$pb.TagNumber(13)
  $core.String get currency => $_getSZ(12);
  @$pb.TagNumber(13)
  set currency($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasCurrency() => $_has(12);
  @$pb.TagNumber(13)
  void clearCurrency() => $_clearField(13);

  @$pb.TagNumber(14)
  PlanCounts get counts => $_getN(13);
  @$pb.TagNumber(14)
  set counts(PlanCounts value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCounts() => $_has(13);
  @$pb.TagNumber(14)
  void clearCounts() => $_clearField(14);
  @$pb.TagNumber(14)
  PlanCounts ensureCounts() => $_ensure(13);

  /// Everyone in the plan (GetPlan and every RPC returning one plan). Lists
  /// carry a preview: the host and the first few people going.
  @$pb.TagNumber(15)
  $pb.PbList<PlanParticipant> get participants => $_getList(14);

  @$pb.TagNumber(16)
  PlanRole get myRole => $_getN(15);
  @$pb.TagNumber(16)
  set myRole(PlanRole value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasMyRole() => $_has(15);
  @$pb.TagNumber(16)
  void clearMyRole() => $_clearField(16);

  @$pb.TagNumber(17)
  Rsvp get myRsvp => $_getN(16);
  @$pb.TagNumber(17)
  set myRsvp(Rsvp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasMyRsvp() => $_has(16);
  @$pb.TagNumber(17)
  void clearMyRsvp() => $_clearField(17);

  /// Filled by GetPlan and the RPCs returning one plan; empty in lists.
  @$pb.TagNumber(18)
  $pb.PbList<ChecklistItem> get checklist => $_getList(17);

  @$pb.TagNumber(19)
  $core.int get checklistCount => $_getIZ(18);
  @$pb.TagNumber(19)
  set checklistCount($core.int value) => $_setSignedInt32(18, value);
  @$pb.TagNumber(19)
  $core.bool hasChecklistCount() => $_has(18);
  @$pb.TagNumber(19)
  void clearChecklistCount() => $_clearField(19);

  @$pb.TagNumber(20)
  $core.int get checklistDoneCount => $_getIZ(19);
  @$pb.TagNumber(20)
  set checklistDoneCount($core.int value) => $_setSignedInt32(19, value);
  @$pb.TagNumber(20)
  $core.bool hasChecklistDoneCount() => $_has(19);
  @$pb.TagNumber(20)
  void clearChecklistDoneCount() => $_clearField(20);

  @$pb.TagNumber(21)
  $core.int get expenseCount => $_getIZ(20);
  @$pb.TagNumber(21)
  set expenseCount($core.int value) => $_setSignedInt32(20, value);
  @$pb.TagNumber(21)
  $core.bool hasExpenseCount() => $_has(20);
  @$pb.TagNumber(21)
  void clearExpenseCount() => $_clearField(21);

  @$pb.TagNumber(22)
  $core.int get commentCount => $_getIZ(21);
  @$pb.TagNumber(22)
  set commentCount($core.int value) => $_setSignedInt32(21, value);
  @$pb.TagNumber(22)
  $core.bool hasCommentCount() => $_has(21);
  @$pb.TagNumber(22)
  void clearCommentCount() => $_clearField(22);

  /// The date poll this plan came out of, if any.
  @$pb.TagNumber(23)
  $core.String get pollId => $_getSZ(22);
  @$pb.TagNumber(23)
  set pollId($core.String value) => $_setString(22, value);
  @$pb.TagNumber(23)
  $core.bool hasPollId() => $_has(22);
  @$pb.TagNumber(23)
  void clearPollId() => $_clearField(23);

  @$pb.TagNumber(24)
  $core.String get cancelReason => $_getSZ(23);
  @$pb.TagNumber(24)
  set cancelReason($core.String value) => $_setString(23, value);
  @$pb.TagNumber(24)
  $core.bool hasCancelReason() => $_has(23);
  @$pb.TagNumber(24)
  void clearCancelReason() => $_clearField(24);

  @$pb.TagNumber(25)
  $1.Timestamp get cancelledAt => $_getN(24);
  @$pb.TagNumber(25)
  set cancelledAt($1.Timestamp value) => $_setField(25, value);
  @$pb.TagNumber(25)
  $core.bool hasCancelledAt() => $_has(24);
  @$pb.TagNumber(25)
  void clearCancelledAt() => $_clearField(25);
  @$pb.TagNumber(25)
  $1.Timestamp ensureCancelledAt() => $_ensure(24);

  /// The plan's time has passed.
  @$pb.TagNumber(26)
  $core.bool get over => $_getBF(25);
  @$pb.TagNumber(26)
  set over($core.bool value) => $_setBool(25, value);
  @$pb.TagNumber(26)
  $core.bool hasOver() => $_has(25);
  @$pb.TagNumber(26)
  void clearOver() => $_clearField(26);

  @$pb.TagNumber(27)
  $1.Timestamp get createdAt => $_getN(26);
  @$pb.TagNumber(27)
  set createdAt($1.Timestamp value) => $_setField(27, value);
  @$pb.TagNumber(27)
  $core.bool hasCreatedAt() => $_has(26);
  @$pb.TagNumber(27)
  void clearCreatedAt() => $_clearField(27);
  @$pb.TagNumber(27)
  $1.Timestamp ensureCreatedAt() => $_ensure(26);

  @$pb.TagNumber(28)
  $1.Timestamp get updatedAt => $_getN(27);
  @$pb.TagNumber(28)
  set updatedAt($1.Timestamp value) => $_setField(28, value);
  @$pb.TagNumber(28)
  $core.bool hasUpdatedAt() => $_has(27);
  @$pb.TagNumber(28)
  void clearUpdatedAt() => $_clearField(28);
  @$pb.TagNumber(28)
  $1.Timestamp ensureUpdatedAt() => $_ensure(27);
}

class CreatePlanRequest extends $pb.GeneratedMessage {
  factory CreatePlanRequest({
    $core.String? title,
    $core.String? emoji,
    $core.String? description,
    PlanTime? time,
    PlanPlace? place,
    $core.Iterable<$core.String>? inviteeIds,
    $core.bool? guestsCanInvite,
    $core.int? capacity,
    $core.bool? remindDayBefore,
    $core.int? remindMinutesBefore,
    $core.String? currency,
  }) {
    final result = CreatePlanRequest._();
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (description != null) result.description = description;
    if (time != null) result.time = time;
    if (place != null) result.place = place;
    if (inviteeIds != null) result.inviteeIds.addAll(inviteeIds);
    if (guestsCanInvite != null) result.guestsCanInvite = guestsCanInvite;
    if (capacity != null) result.capacity = capacity;
    if (remindDayBefore != null) result.remindDayBefore = remindDayBefore;
    if (remindMinutesBefore != null)
      result.remindMinutesBefore = remindMinutesBefore;
    if (currency != null) result.currency = currency;
    return result;
  }

  CreatePlanRequest._();

  factory CreatePlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlanRequest()..mergeFromBuffer(data, registry);
  factory CreatePlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreatePlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<PlanTime>(4, _omitFieldNames ? '' : 'time',
        subBuilder: PlanTime.$_createMessage)
    ..aOM<PlanPlace>(5, _omitFieldNames ? '' : 'place',
        subBuilder: PlanPlace.$_createMessage)
    ..pPS(6, _omitFieldNames ? '' : 'inviteeIds')
    ..aOB(7, _omitFieldNames ? '' : 'guestsCanInvite')
    ..aI(8, _omitFieldNames ? '' : 'capacity')
    ..aOB(9, _omitFieldNames ? '' : 'remindDayBefore')
    ..aI(10, _omitFieldNames ? '' : 'remindMinutesBefore')
    ..aOS(11, _omitFieldNames ? '' : 'currency')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlanRequest copyWith(void Function(CreatePlanRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePlanRequest))
          as CreatePlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePlanRequest() / CreatePlanRequest.new instead')
  static CreatePlanRequest create() => CreatePlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlanRequest._();
  @$core.override
  CreatePlanRequest createEmptyInstance() => CreatePlanRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePlanRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreatePlanRequest>(
          CreatePlanRequest.$_createMessage);
  static CreatePlanRequest? _defaultInstance;

  /// 1 to 80 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// At most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  /// Unset or empty: to be decided.
  @$pb.TagNumber(4)
  PlanTime get time => $_getN(3);
  @$pb.TagNumber(4)
  set time(PlanTime value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTime() => $_has(3);
  @$pb.TagNumber(4)
  void clearTime() => $_clearField(4);
  @$pb.TagNumber(4)
  PlanTime ensureTime() => $_ensure(3);

  @$pb.TagNumber(5)
  PlanPlace get place => $_getN(4);
  @$pb.TagNumber(5)
  set place(PlanPlace value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPlace() => $_has(4);
  @$pb.TagNumber(5)
  void clearPlace() => $_clearField(5);
  @$pb.TagNumber(5)
  PlanPlace ensurePlace() => $_ensure(4);

  /// Friends of the caller.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get inviteeIds => $_getList(5);

  @$pb.TagNumber(7)
  $core.bool get guestsCanInvite => $_getBF(6);
  @$pb.TagNumber(7)
  set guestsCanInvite($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGuestsCanInvite() => $_has(6);
  @$pb.TagNumber(7)
  void clearGuestsCanInvite() => $_clearField(7);

  /// 0 = no limit; otherwise 1 or more (the host takes one place).
  @$pb.TagNumber(8)
  $core.int get capacity => $_getIZ(7);
  @$pb.TagNumber(8)
  set capacity($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCapacity() => $_has(7);
  @$pb.TagNumber(8)
  void clearCapacity() => $_clearField(8);

  /// Defaults: the day before, and 60 minutes before.
  @$pb.TagNumber(9)
  $core.bool get remindDayBefore => $_getBF(8);
  @$pb.TagNumber(9)
  set remindDayBefore($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRemindDayBefore() => $_has(8);
  @$pb.TagNumber(9)
  void clearRemindDayBefore() => $_clearField(9);

  /// 0 (off) to 10080 (a week).
  @$pb.TagNumber(10)
  $core.int get remindMinutesBefore => $_getIZ(9);
  @$pb.TagNumber(10)
  set remindMinutesBefore($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRemindMinutesBefore() => $_has(9);
  @$pb.TagNumber(10)
  void clearRemindMinutesBefore() => $_clearField(10);

  /// Empty: JPY.
  @$pb.TagNumber(11)
  $core.String get currency => $_getSZ(10);
  @$pb.TagNumber(11)
  set currency($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasCurrency() => $_has(10);
  @$pb.TagNumber(11)
  void clearCurrency() => $_clearField(11);
}

class CreatePlanResponse extends $pb.GeneratedMessage {
  factory CreatePlanResponse({
    Plan? plan,
  }) {
    final result = CreatePlanResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  CreatePlanResponse._();

  factory CreatePlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlanResponse()..mergeFromBuffer(data, registry);
  factory CreatePlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreatePlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlanResponse copyWith(void Function(CreatePlanResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePlanResponse))
          as CreatePlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePlanResponse() / CreatePlanResponse.new instead')
  static CreatePlanResponse create() => CreatePlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlanResponse._();
  @$core.override
  CreatePlanResponse createEmptyInstance() => CreatePlanResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePlanResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlanResponse>(
          CreatePlanResponse.$_createMessage);
  static CreatePlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class GetPlanRequest extends $pb.GeneratedMessage {
  factory GetPlanRequest({
    $core.String? planId,
  }) {
    final result = GetPlanRequest._();
    if (planId != null) result.planId = planId;
    return result;
  }

  GetPlanRequest._();

  factory GetPlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlanRequest()..mergeFromBuffer(data, registry);
  factory GetPlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlanRequest copyWith(void Function(GetPlanRequest) updates) =>
      super.copyWith((message) => updates(message as GetPlanRequest))
          as GetPlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPlanRequest() / GetPlanRequest.new instead')
  static GetPlanRequest create() => GetPlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPlanRequest._();
  @$core.override
  GetPlanRequest createEmptyInstance() => GetPlanRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPlanRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPlanRequest>(
          GetPlanRequest.$_createMessage);
  static GetPlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);
}

class GetPlanResponse extends $pb.GeneratedMessage {
  factory GetPlanResponse({
    Plan? plan,
  }) {
    final result = GetPlanResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  GetPlanResponse._();

  factory GetPlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlanResponse()..mergeFromBuffer(data, registry);
  factory GetPlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlanResponse copyWith(void Function(GetPlanResponse) updates) =>
      super.copyWith((message) => updates(message as GetPlanResponse))
          as GetPlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPlanResponse() / GetPlanResponse.new instead')
  static GetPlanResponse create() => GetPlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPlanResponse._();
  @$core.override
  GetPlanResponse createEmptyInstance() => GetPlanResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPlanResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPlanResponse>(
          GetPlanResponse.$_createMessage);
  static GetPlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class UpdatePlanRequest extends $pb.GeneratedMessage {
  factory UpdatePlanRequest({
    $core.String? planId,
    $core.String? title,
    $core.String? emoji,
    $core.String? description,
    PlanTime? time,
    PlanPlace? place,
    $core.bool? guestsCanInvite,
    $core.int? capacity,
    $core.bool? remindDayBefore,
    $core.int? remindMinutesBefore,
    $core.String? currency,
  }) {
    final result = UpdatePlanRequest._();
    if (planId != null) result.planId = planId;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (description != null) result.description = description;
    if (time != null) result.time = time;
    if (place != null) result.place = place;
    if (guestsCanInvite != null) result.guestsCanInvite = guestsCanInvite;
    if (capacity != null) result.capacity = capacity;
    if (remindDayBefore != null) result.remindDayBefore = remindDayBefore;
    if (remindMinutesBefore != null)
      result.remindMinutesBefore = remindMinutesBefore;
    if (currency != null) result.currency = currency;
    return result;
  }

  UpdatePlanRequest._();

  factory UpdatePlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlanRequest()..mergeFromBuffer(data, registry);
  factory UpdatePlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOM<PlanTime>(5, _omitFieldNames ? '' : 'time',
        subBuilder: PlanTime.$_createMessage)
    ..aOM<PlanPlace>(6, _omitFieldNames ? '' : 'place',
        subBuilder: PlanPlace.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'guestsCanInvite')
    ..aI(8, _omitFieldNames ? '' : 'capacity')
    ..aOB(9, _omitFieldNames ? '' : 'remindDayBefore')
    ..aI(10, _omitFieldNames ? '' : 'remindMinutesBefore')
    ..aOS(11, _omitFieldNames ? '' : 'currency')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlanRequest copyWith(void Function(UpdatePlanRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePlanRequest))
          as UpdatePlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePlanRequest() / UpdatePlanRequest.new instead')
  static UpdatePlanRequest create() => UpdatePlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlanRequest._();
  @$core.override
  UpdatePlanRequest createEmptyInstance() => UpdatePlanRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlanRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdatePlanRequest>(
          UpdatePlanRequest.$_createMessage);
  static UpdatePlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  /// When set, replaces the time; an empty message makes it "to be decided".
  @$pb.TagNumber(5)
  PlanTime get time => $_getN(4);
  @$pb.TagNumber(5)
  set time(PlanTime value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTime() => $_has(4);
  @$pb.TagNumber(5)
  void clearTime() => $_clearField(5);
  @$pb.TagNumber(5)
  PlanTime ensureTime() => $_ensure(4);

  /// When set, replaces the place; an empty name removes it.
  @$pb.TagNumber(6)
  PlanPlace get place => $_getN(5);
  @$pb.TagNumber(6)
  set place(PlanPlace value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlace() => $_clearField(6);
  @$pb.TagNumber(6)
  PlanPlace ensurePlace() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get guestsCanInvite => $_getBF(6);
  @$pb.TagNumber(7)
  set guestsCanInvite($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGuestsCanInvite() => $_has(6);
  @$pb.TagNumber(7)
  void clearGuestsCanInvite() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get capacity => $_getIZ(7);
  @$pb.TagNumber(8)
  set capacity($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCapacity() => $_has(7);
  @$pb.TagNumber(8)
  void clearCapacity() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get remindDayBefore => $_getBF(8);
  @$pb.TagNumber(9)
  set remindDayBefore($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRemindDayBefore() => $_has(8);
  @$pb.TagNumber(9)
  void clearRemindDayBefore() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get remindMinutesBefore => $_getIZ(9);
  @$pb.TagNumber(10)
  set remindMinutesBefore($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRemindMinutesBefore() => $_has(9);
  @$pb.TagNumber(10)
  void clearRemindMinutesBefore() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.String get currency => $_getSZ(10);
  @$pb.TagNumber(11)
  set currency($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasCurrency() => $_has(10);
  @$pb.TagNumber(11)
  void clearCurrency() => $_clearField(11);
}

class UpdatePlanResponse extends $pb.GeneratedMessage {
  factory UpdatePlanResponse({
    Plan? plan,
  }) {
    final result = UpdatePlanResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  UpdatePlanResponse._();

  factory UpdatePlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlanResponse()..mergeFromBuffer(data, registry);
  factory UpdatePlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlanResponse copyWith(void Function(UpdatePlanResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePlanResponse))
          as UpdatePlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePlanResponse() / UpdatePlanResponse.new instead')
  static UpdatePlanResponse create() => UpdatePlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlanResponse._();
  @$core.override
  UpdatePlanResponse createEmptyInstance() => UpdatePlanResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlanResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlanResponse>(
          UpdatePlanResponse.$_createMessage);
  static UpdatePlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class CancelPlanRequest extends $pb.GeneratedMessage {
  factory CancelPlanRequest({
    $core.String? planId,
    $core.String? reason,
  }) {
    final result = CancelPlanRequest._();
    if (planId != null) result.planId = planId;
    if (reason != null) result.reason = reason;
    return result;
  }

  CancelPlanRequest._();

  factory CancelPlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPlanRequest()..mergeFromBuffer(data, registry);
  factory CancelPlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CancelPlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPlanRequest copyWith(void Function(CancelPlanRequest) updates) =>
      super.copyWith((message) => updates(message as CancelPlanRequest))
          as CancelPlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelPlanRequest() / CancelPlanRequest.new instead')
  static CancelPlanRequest create() => CancelPlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelPlanRequest._();
  @$core.override
  CancelPlanRequest createEmptyInstance() => CancelPlanRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelPlanRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CancelPlanRequest>(
          CancelPlanRequest.$_createMessage);
  static CancelPlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  /// Optional, at most 200 characters; shown to the participants.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class CancelPlanResponse extends $pb.GeneratedMessage {
  factory CancelPlanResponse({
    Plan? plan,
  }) {
    final result = CancelPlanResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  CancelPlanResponse._();

  factory CancelPlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPlanResponse()..mergeFromBuffer(data, registry);
  factory CancelPlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CancelPlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPlanResponse copyWith(void Function(CancelPlanResponse) updates) =>
      super.copyWith((message) => updates(message as CancelPlanResponse))
          as CancelPlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelPlanResponse() / CancelPlanResponse.new instead')
  static CancelPlanResponse create() => CancelPlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelPlanResponse._();
  @$core.override
  CancelPlanResponse createEmptyInstance() => CancelPlanResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelPlanResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelPlanResponse>(
          CancelPlanResponse.$_createMessage);
  static CancelPlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class ListPlansRequest extends $pb.GeneratedMessage {
  factory ListPlansRequest({
    PlanListFilter? filter,
    $core.bool? includeDeclined,
    $0.PageRequest? page,
  }) {
    final result = ListPlansRequest._();
    if (filter != null) result.filter = filter;
    if (includeDeclined != null) result.includeDeclined = includeDeclined;
    if (page != null) result.page = page;
    return result;
  }

  ListPlansRequest._();

  factory ListPlansRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlansRequest()..mergeFromBuffer(data, registry);
  factory ListPlansRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlansRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlansRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListPlansRequest.$_createMessage)
    ..aE<PlanListFilter>(1, _omitFieldNames ? '' : 'filter',
        enumValues: PlanListFilter.values)
    ..aOB(2, _omitFieldNames ? '' : 'includeDeclined')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlansRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlansRequest copyWith(void Function(ListPlansRequest) updates) =>
      super.copyWith((message) => updates(message as ListPlansRequest))
          as ListPlansRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPlansRequest() / ListPlansRequest.new instead')
  static ListPlansRequest create() => ListPlansRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPlansRequest._();
  @$core.override
  ListPlansRequest createEmptyInstance() => ListPlansRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPlansRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPlansRequest>(
          ListPlansRequest.$_createMessage);
  static ListPlansRequest? _defaultInstance;

  @$pb.TagNumber(1)
  PlanListFilter get filter => $_getN(0);
  @$pb.TagNumber(1)
  set filter(PlanListFilter value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearFilter() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get includeDeclined => $_getBF(1);
  @$pb.TagNumber(2)
  set includeDeclined($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIncludeDeclined() => $_has(1);
  @$pb.TagNumber(2)
  void clearIncludeDeclined() => $_clearField(2);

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

class ListPlansResponse extends $pb.GeneratedMessage {
  factory ListPlansResponse({
    $core.Iterable<Plan>? plans,
    $0.PageInfo? page,
  }) {
    final result = ListPlansResponse._();
    if (plans != null) result.plans.addAll(plans);
    if (page != null) result.page = page;
    return result;
  }

  ListPlansResponse._();

  factory ListPlansResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlansResponse()..mergeFromBuffer(data, registry);
  factory ListPlansResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlansResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlansResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListPlansResponse.$_createMessage)
    ..pPM<Plan>(1, _omitFieldNames ? '' : 'plans',
        subBuilder: Plan.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlansResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlansResponse copyWith(void Function(ListPlansResponse) updates) =>
      super.copyWith((message) => updates(message as ListPlansResponse))
          as ListPlansResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPlansResponse() / ListPlansResponse.new instead')
  static ListPlansResponse create() => ListPlansResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPlansResponse._();
  @$core.override
  ListPlansResponse createEmptyInstance() => ListPlansResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPlansResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPlansResponse>(
          ListPlansResponse.$_createMessage);
  static ListPlansResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Plan> get plans => $_getList(0);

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

class InviteToPlanRequest extends $pb.GeneratedMessage {
  factory InviteToPlanRequest({
    $core.String? planId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToPlanRequest._();
    if (planId != null) result.planId = planId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToPlanRequest._();

  factory InviteToPlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPlanRequest()..mergeFromBuffer(data, registry);
  factory InviteToPlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteToPlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPlanRequest copyWith(void Function(InviteToPlanRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToPlanRequest))
          as InviteToPlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use InviteToPlanRequest() / InviteToPlanRequest.new instead')
  static InviteToPlanRequest create() => InviteToPlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPlanRequest._();
  @$core.override
  InviteToPlanRequest createEmptyInstance() => InviteToPlanRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToPlanRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPlanRequest>(
          InviteToPlanRequest.$_createMessage);
  static InviteToPlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToPlanResponse extends $pb.GeneratedMessage {
  factory InviteToPlanResponse({
    Plan? plan,
    $core.int? invitedCount,
  }) {
    final result = InviteToPlanResponse._();
    if (plan != null) result.plan = plan;
    if (invitedCount != null) result.invitedCount = invitedCount;
    return result;
  }

  InviteToPlanResponse._();

  factory InviteToPlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPlanResponse()..mergeFromBuffer(data, registry);
  factory InviteToPlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteToPlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'invitedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPlanResponse copyWith(void Function(InviteToPlanResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToPlanResponse))
          as InviteToPlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToPlanResponse() / InviteToPlanResponse.new instead')
  static InviteToPlanResponse create() => InviteToPlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPlanResponse._();
  @$core.override
  InviteToPlanResponse createEmptyInstance() => InviteToPlanResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToPlanResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPlanResponse>(
          InviteToPlanResponse.$_createMessage);
  static InviteToPlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);

  /// How many people were newly invited.
  @$pb.TagNumber(2)
  $core.int get invitedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set invitedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedCount() => $_clearField(2);
}

class RemovePlanParticipantRequest extends $pb.GeneratedMessage {
  factory RemovePlanParticipantRequest({
    $core.String? planId,
    $core.String? userId,
  }) {
    final result = RemovePlanParticipantRequest._();
    if (planId != null) result.planId = planId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemovePlanParticipantRequest._();

  factory RemovePlanParticipantRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlanParticipantRequest()..mergeFromBuffer(data, registry);
  factory RemovePlanParticipantRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlanParticipantRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePlanParticipantRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemovePlanParticipantRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlanParticipantRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlanParticipantRequest copyWith(
          void Function(RemovePlanParticipantRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemovePlanParticipantRequest))
          as RemovePlanParticipantRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePlanParticipantRequest() / RemovePlanParticipantRequest.new instead')
  static RemovePlanParticipantRequest create() =>
      RemovePlanParticipantRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePlanParticipantRequest._();
  @$core.override
  RemovePlanParticipantRequest createEmptyInstance() =>
      RemovePlanParticipantRequest._();
  @$core.pragma('dart2js:noInline')
  static RemovePlanParticipantRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePlanParticipantRequest>(
          RemovePlanParticipantRequest.$_createMessage);
  static RemovePlanParticipantRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemovePlanParticipantResponse extends $pb.GeneratedMessage {
  factory RemovePlanParticipantResponse({
    Plan? plan,
  }) {
    final result = RemovePlanParticipantResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  RemovePlanParticipantResponse._();

  factory RemovePlanParticipantResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlanParticipantResponse()..mergeFromBuffer(data, registry);
  factory RemovePlanParticipantResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlanParticipantResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePlanParticipantResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemovePlanParticipantResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlanParticipantResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlanParticipantResponse copyWith(
          void Function(RemovePlanParticipantResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemovePlanParticipantResponse))
          as RemovePlanParticipantResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePlanParticipantResponse() / RemovePlanParticipantResponse.new instead')
  static RemovePlanParticipantResponse create() =>
      RemovePlanParticipantResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePlanParticipantResponse._();
  @$core.override
  RemovePlanParticipantResponse createEmptyInstance() =>
      RemovePlanParticipantResponse._();
  @$core.pragma('dart2js:noInline')
  static RemovePlanParticipantResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePlanParticipantResponse>(
          RemovePlanParticipantResponse.$_createMessage);
  static RemovePlanParticipantResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class LeavePlanRequest extends $pb.GeneratedMessage {
  factory LeavePlanRequest({
    $core.String? planId,
  }) {
    final result = LeavePlanRequest._();
    if (planId != null) result.planId = planId;
    return result;
  }

  LeavePlanRequest._();

  factory LeavePlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePlanRequest()..mergeFromBuffer(data, registry);
  factory LeavePlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: LeavePlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePlanRequest copyWith(void Function(LeavePlanRequest) updates) =>
      super.copyWith((message) => updates(message as LeavePlanRequest))
          as LeavePlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePlanRequest() / LeavePlanRequest.new instead')
  static LeavePlanRequest create() => LeavePlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeavePlanRequest._();
  @$core.override
  LeavePlanRequest createEmptyInstance() => LeavePlanRequest._();
  @$core.pragma('dart2js:noInline')
  static LeavePlanRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeavePlanRequest>(
          LeavePlanRequest.$_createMessage);
  static LeavePlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);
}

class LeavePlanResponse extends $pb.GeneratedMessage {
  factory LeavePlanResponse() => LeavePlanResponse._();

  LeavePlanResponse._();

  factory LeavePlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePlanResponse()..mergeFromBuffer(data, registry);
  factory LeavePlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: LeavePlanResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePlanResponse copyWith(void Function(LeavePlanResponse) updates) =>
      super.copyWith((message) => updates(message as LeavePlanResponse))
          as LeavePlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePlanResponse() / LeavePlanResponse.new instead')
  static LeavePlanResponse create() => LeavePlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeavePlanResponse._();
  @$core.override
  LeavePlanResponse createEmptyInstance() => LeavePlanResponse._();
  @$core.pragma('dart2js:noInline')
  static LeavePlanResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeavePlanResponse>(
          LeavePlanResponse.$_createMessage);
  static LeavePlanResponse? _defaultInstance;
}

class SetPlanRoleRequest extends $pb.GeneratedMessage {
  factory SetPlanRoleRequest({
    $core.String? planId,
    $core.String? userId,
    PlanRole? role,
  }) {
    final result = SetPlanRoleRequest._();
    if (planId != null) result.planId = planId;
    if (userId != null) result.userId = userId;
    if (role != null) result.role = role;
    return result;
  }

  SetPlanRoleRequest._();

  factory SetPlanRoleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPlanRoleRequest()..mergeFromBuffer(data, registry);
  factory SetPlanRoleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPlanRoleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPlanRoleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetPlanRoleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aE<PlanRole>(3, _omitFieldNames ? '' : 'role',
        enumValues: PlanRole.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPlanRoleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPlanRoleRequest copyWith(void Function(SetPlanRoleRequest) updates) =>
      super.copyWith((message) => updates(message as SetPlanRoleRequest))
          as SetPlanRoleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetPlanRoleRequest() / SetPlanRoleRequest.new instead')
  static SetPlanRoleRequest create() => SetPlanRoleRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetPlanRoleRequest._();
  @$core.override
  SetPlanRoleRequest createEmptyInstance() => SetPlanRoleRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPlanRoleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPlanRoleRequest>(
          SetPlanRoleRequest.$_createMessage);
  static SetPlanRoleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  PlanRole get role => $_getN(2);
  @$pb.TagNumber(3)
  set role(PlanRole value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRole() => $_has(2);
  @$pb.TagNumber(3)
  void clearRole() => $_clearField(3);
}

class SetPlanRoleResponse extends $pb.GeneratedMessage {
  factory SetPlanRoleResponse({
    Plan? plan,
  }) {
    final result = SetPlanRoleResponse._();
    if (plan != null) result.plan = plan;
    return result;
  }

  SetPlanRoleResponse._();

  factory SetPlanRoleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPlanRoleResponse()..mergeFromBuffer(data, registry);
  factory SetPlanRoleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPlanRoleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPlanRoleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SetPlanRoleResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPlanRoleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPlanRoleResponse copyWith(void Function(SetPlanRoleResponse) updates) =>
      super.copyWith((message) => updates(message as SetPlanRoleResponse))
          as SetPlanRoleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetPlanRoleResponse() / SetPlanRoleResponse.new instead')
  static SetPlanRoleResponse create() => SetPlanRoleResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetPlanRoleResponse._();
  @$core.override
  SetPlanRoleResponse createEmptyInstance() => SetPlanRoleResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPlanRoleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPlanRoleResponse>(
          SetPlanRoleResponse.$_createMessage);
  static SetPlanRoleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);
}

class RespondToPlanRequest extends $pb.GeneratedMessage {
  factory RespondToPlanRequest({
    $core.String? planId,
    Rsvp? rsvp,
    $core.String? comment,
  }) {
    final result = RespondToPlanRequest._();
    if (planId != null) result.planId = planId;
    if (rsvp != null) result.rsvp = rsvp;
    if (comment != null) result.comment = comment;
    return result;
  }

  RespondToPlanRequest._();

  factory RespondToPlanRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPlanRequest()..mergeFromBuffer(data, registry);
  factory RespondToPlanRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPlanRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToPlanRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RespondToPlanRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aE<Rsvp>(2, _omitFieldNames ? '' : 'rsvp', enumValues: Rsvp.values)
    ..aOS(3, _omitFieldNames ? '' : 'comment')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPlanRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPlanRequest copyWith(void Function(RespondToPlanRequest) updates) =>
      super.copyWith((message) => updates(message as RespondToPlanRequest))
          as RespondToPlanRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToPlanRequest() / RespondToPlanRequest.new instead')
  static RespondToPlanRequest create() => RespondToPlanRequest._();
  static $pb.GeneratedMessage $_createMessage() => RespondToPlanRequest._();
  @$core.override
  RespondToPlanRequest createEmptyInstance() => RespondToPlanRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToPlanRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToPlanRequest>(
          RespondToPlanRequest.$_createMessage);
  static RespondToPlanRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  /// GOING, MAYBE or DECLINED.
  @$pb.TagNumber(2)
  Rsvp get rsvp => $_getN(1);
  @$pb.TagNumber(2)
  set rsvp(Rsvp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRsvp() => $_has(1);
  @$pb.TagNumber(2)
  void clearRsvp() => $_clearField(2);

  /// At most 140 characters.
  @$pb.TagNumber(3)
  $core.String get comment => $_getSZ(2);
  @$pb.TagNumber(3)
  set comment($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasComment() => $_has(2);
  @$pb.TagNumber(3)
  void clearComment() => $_clearField(3);
}

class RespondToPlanResponse extends $pb.GeneratedMessage {
  factory RespondToPlanResponse({
    Plan? plan,
    Rsvp? rsvp,
  }) {
    final result = RespondToPlanResponse._();
    if (plan != null) result.plan = plan;
    if (rsvp != null) result.rsvp = rsvp;
    return result;
  }

  RespondToPlanResponse._();

  factory RespondToPlanResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPlanResponse()..mergeFromBuffer(data, registry);
  factory RespondToPlanResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPlanResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToPlanResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RespondToPlanResponse.$_createMessage)
    ..aOM<Plan>(1, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..aE<Rsvp>(2, _omitFieldNames ? '' : 'rsvp', enumValues: Rsvp.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPlanResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPlanResponse copyWith(
          void Function(RespondToPlanResponse) updates) =>
      super.copyWith((message) => updates(message as RespondToPlanResponse))
          as RespondToPlanResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToPlanResponse() / RespondToPlanResponse.new instead')
  static RespondToPlanResponse create() => RespondToPlanResponse._();
  static $pb.GeneratedMessage $_createMessage() => RespondToPlanResponse._();
  @$core.override
  RespondToPlanResponse createEmptyInstance() => RespondToPlanResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToPlanResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToPlanResponse>(
          RespondToPlanResponse.$_createMessage);
  static RespondToPlanResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Plan get plan => $_getN(0);
  @$pb.TagNumber(1)
  set plan(Plan value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlan() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlan() => $_clearField(1);
  @$pb.TagNumber(1)
  Plan ensurePlan() => $_ensure(0);

  /// What the caller ended up as: WAITLISTED when they asked for GOING and the
  /// plan is full.
  @$pb.TagNumber(2)
  Rsvp get rsvp => $_getN(1);
  @$pb.TagNumber(2)
  set rsvp(Rsvp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRsvp() => $_has(1);
  @$pb.TagNumber(2)
  void clearRsvp() => $_clearField(2);
}

class ChecklistItem extends $pb.GeneratedMessage {
  factory ChecklistItem({
    $core.String? id,
    $core.String? planId,
    ChecklistKind? kind,
    $core.String? text,
    $core.String? createdByUserId,
    $core.String? claimedByUserId,
    $core.bool? done,
    $core.String? doneByUserId,
    $1.Timestamp? doneAt,
    $1.Timestamp? createdAt,
  }) {
    final result = ChecklistItem._();
    if (id != null) result.id = id;
    if (planId != null) result.planId = planId;
    if (kind != null) result.kind = kind;
    if (text != null) result.text = text;
    if (createdByUserId != null) result.createdByUserId = createdByUserId;
    if (claimedByUserId != null) result.claimedByUserId = claimedByUserId;
    if (done != null) result.done = done;
    if (doneByUserId != null) result.doneByUserId = doneByUserId;
    if (doneAt != null) result.doneAt = doneAt;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  ChecklistItem._();

  factory ChecklistItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChecklistItem()..mergeFromBuffer(data, registry);
  factory ChecklistItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChecklistItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChecklistItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ChecklistItem.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'planId')
    ..aE<ChecklistKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: ChecklistKind.values)
    ..aOS(4, _omitFieldNames ? '' : 'text')
    ..aOS(5, _omitFieldNames ? '' : 'createdByUserId')
    ..aOS(6, _omitFieldNames ? '' : 'claimedByUserId')
    ..aOB(7, _omitFieldNames ? '' : 'done')
    ..aOS(8, _omitFieldNames ? '' : 'doneByUserId')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'doneAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChecklistItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChecklistItem copyWith(void Function(ChecklistItem) updates) =>
      super.copyWith((message) => updates(message as ChecklistItem))
          as ChecklistItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChecklistItem() / ChecklistItem.new instead')
  static ChecklistItem create() => ChecklistItem._();
  static $pb.GeneratedMessage $_createMessage() => ChecklistItem._();
  @$core.override
  ChecklistItem createEmptyInstance() => ChecklistItem._();
  @$core.pragma('dart2js:noInline')
  static ChecklistItem getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChecklistItem>(
          ChecklistItem.$_createMessage);
  static ChecklistItem? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get planId => $_getSZ(1);
  @$pb.TagNumber(2)
  set planId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlanId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlanId() => $_clearField(2);

  @$pb.TagNumber(3)
  ChecklistKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(ChecklistKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get text => $_getSZ(3);
  @$pb.TagNumber(4)
  set text($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasText() => $_has(3);
  @$pb.TagNumber(4)
  void clearText() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get createdByUserId => $_getSZ(4);
  @$pb.TagNumber(5)
  set createdByUserId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedByUserId() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedByUserId() => $_clearField(5);

  /// Who said "I'll take care of it"; empty when open.
  @$pb.TagNumber(6)
  $core.String get claimedByUserId => $_getSZ(5);
  @$pb.TagNumber(6)
  set claimedByUserId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasClaimedByUserId() => $_has(5);
  @$pb.TagNumber(6)
  void clearClaimedByUserId() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get done => $_getBF(6);
  @$pb.TagNumber(7)
  set done($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDone() => $_has(6);
  @$pb.TagNumber(7)
  void clearDone() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get doneByUserId => $_getSZ(7);
  @$pb.TagNumber(8)
  set doneByUserId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDoneByUserId() => $_has(7);
  @$pb.TagNumber(8)
  void clearDoneByUserId() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get doneAt => $_getN(8);
  @$pb.TagNumber(9)
  set doneAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasDoneAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearDoneAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureDoneAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $1.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureCreatedAt() => $_ensure(9);
}

class AddChecklistItemRequest extends $pb.GeneratedMessage {
  factory AddChecklistItemRequest({
    $core.String? planId,
    ChecklistKind? kind,
    $core.String? text,
  }) {
    final result = AddChecklistItemRequest._();
    if (planId != null) result.planId = planId;
    if (kind != null) result.kind = kind;
    if (text != null) result.text = text;
    return result;
  }

  AddChecklistItemRequest._();

  factory AddChecklistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChecklistItemRequest()..mergeFromBuffer(data, registry);
  factory AddChecklistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChecklistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddChecklistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AddChecklistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aE<ChecklistKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: ChecklistKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChecklistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChecklistItemRequest copyWith(
          void Function(AddChecklistItemRequest) updates) =>
      super.copyWith((message) => updates(message as AddChecklistItemRequest))
          as AddChecklistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddChecklistItemRequest() / AddChecklistItemRequest.new instead')
  static AddChecklistItemRequest create() => AddChecklistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddChecklistItemRequest._();
  @$core.override
  AddChecklistItemRequest createEmptyInstance() => AddChecklistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static AddChecklistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddChecklistItemRequest>(
          AddChecklistItemRequest.$_createMessage);
  static AddChecklistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  /// Defaults to BRING.
  @$pb.TagNumber(2)
  ChecklistKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(ChecklistKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// 1 to 100 characters.
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);
}

class AddChecklistItemResponse extends $pb.GeneratedMessage {
  factory AddChecklistItemResponse({
    ChecklistItem? item,
  }) {
    final result = AddChecklistItemResponse._();
    if (item != null) result.item = item;
    return result;
  }

  AddChecklistItemResponse._();

  factory AddChecklistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChecklistItemResponse()..mergeFromBuffer(data, registry);
  factory AddChecklistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChecklistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddChecklistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AddChecklistItemResponse.$_createMessage)
    ..aOM<ChecklistItem>(1, _omitFieldNames ? '' : 'item',
        subBuilder: ChecklistItem.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChecklistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChecklistItemResponse copyWith(
          void Function(AddChecklistItemResponse) updates) =>
      super.copyWith((message) => updates(message as AddChecklistItemResponse))
          as AddChecklistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddChecklistItemResponse() / AddChecklistItemResponse.new instead')
  static AddChecklistItemResponse create() => AddChecklistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddChecklistItemResponse._();
  @$core.override
  AddChecklistItemResponse createEmptyInstance() =>
      AddChecklistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static AddChecklistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddChecklistItemResponse>(
          AddChecklistItemResponse.$_createMessage);
  static AddChecklistItemResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChecklistItem get item => $_getN(0);
  @$pb.TagNumber(1)
  set item(ChecklistItem value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasItem() => $_has(0);
  @$pb.TagNumber(1)
  void clearItem() => $_clearField(1);
  @$pb.TagNumber(1)
  ChecklistItem ensureItem() => $_ensure(0);
}

class UpdateChecklistItemRequest extends $pb.GeneratedMessage {
  factory UpdateChecklistItemRequest({
    $core.String? itemId,
    $core.String? text,
    ChecklistKind? kind,
    $core.bool? claimed,
    $core.bool? done,
  }) {
    final result = UpdateChecklistItemRequest._();
    if (itemId != null) result.itemId = itemId;
    if (text != null) result.text = text;
    if (kind != null) result.kind = kind;
    if (claimed != null) result.claimed = claimed;
    if (done != null) result.done = done;
    return result;
  }

  UpdateChecklistItemRequest._();

  factory UpdateChecklistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChecklistItemRequest()..mergeFromBuffer(data, registry);
  factory UpdateChecklistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChecklistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChecklistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateChecklistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'itemId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aE<ChecklistKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: ChecklistKind.values)
    ..aOB(4, _omitFieldNames ? '' : 'claimed')
    ..aOB(5, _omitFieldNames ? '' : 'done')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChecklistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChecklistItemRequest copyWith(
          void Function(UpdateChecklistItemRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateChecklistItemRequest))
          as UpdateChecklistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChecklistItemRequest() / UpdateChecklistItemRequest.new instead')
  static UpdateChecklistItemRequest create() => UpdateChecklistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateChecklistItemRequest._();
  @$core.override
  UpdateChecklistItemRequest createEmptyInstance() =>
      UpdateChecklistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateChecklistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChecklistItemRequest>(
          UpdateChecklistItemRequest.$_createMessage);
  static UpdateChecklistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get itemId => $_getSZ(0);
  @$pb.TagNumber(1)
  set itemId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasItemId() => $_has(0);
  @$pb.TagNumber(1)
  void clearItemId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  @$pb.TagNumber(3)
  ChecklistKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(ChecklistKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// true: the caller takes it; false: the claim is released.
  @$pb.TagNumber(4)
  $core.bool get claimed => $_getBF(3);
  @$pb.TagNumber(4)
  set claimed($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasClaimed() => $_has(3);
  @$pb.TagNumber(4)
  void clearClaimed() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get done => $_getBF(4);
  @$pb.TagNumber(5)
  set done($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDone() => $_has(4);
  @$pb.TagNumber(5)
  void clearDone() => $_clearField(5);
}

class UpdateChecklistItemResponse extends $pb.GeneratedMessage {
  factory UpdateChecklistItemResponse({
    ChecklistItem? item,
  }) {
    final result = UpdateChecklistItemResponse._();
    if (item != null) result.item = item;
    return result;
  }

  UpdateChecklistItemResponse._();

  factory UpdateChecklistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChecklistItemResponse()..mergeFromBuffer(data, registry);
  factory UpdateChecklistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChecklistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChecklistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateChecklistItemResponse.$_createMessage)
    ..aOM<ChecklistItem>(1, _omitFieldNames ? '' : 'item',
        subBuilder: ChecklistItem.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChecklistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChecklistItemResponse copyWith(
          void Function(UpdateChecklistItemResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateChecklistItemResponse))
          as UpdateChecklistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChecklistItemResponse() / UpdateChecklistItemResponse.new instead')
  static UpdateChecklistItemResponse create() =>
      UpdateChecklistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateChecklistItemResponse._();
  @$core.override
  UpdateChecklistItemResponse createEmptyInstance() =>
      UpdateChecklistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateChecklistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChecklistItemResponse>(
          UpdateChecklistItemResponse.$_createMessage);
  static UpdateChecklistItemResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChecklistItem get item => $_getN(0);
  @$pb.TagNumber(1)
  set item(ChecklistItem value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasItem() => $_has(0);
  @$pb.TagNumber(1)
  void clearItem() => $_clearField(1);
  @$pb.TagNumber(1)
  ChecklistItem ensureItem() => $_ensure(0);
}

class RemoveChecklistItemRequest extends $pb.GeneratedMessage {
  factory RemoveChecklistItemRequest({
    $core.String? itemId,
  }) {
    final result = RemoveChecklistItemRequest._();
    if (itemId != null) result.itemId = itemId;
    return result;
  }

  RemoveChecklistItemRequest._();

  factory RemoveChecklistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChecklistItemRequest()..mergeFromBuffer(data, registry);
  factory RemoveChecklistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChecklistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChecklistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveChecklistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'itemId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChecklistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChecklistItemRequest copyWith(
          void Function(RemoveChecklistItemRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveChecklistItemRequest))
          as RemoveChecklistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChecklistItemRequest() / RemoveChecklistItemRequest.new instead')
  static RemoveChecklistItemRequest create() => RemoveChecklistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveChecklistItemRequest._();
  @$core.override
  RemoveChecklistItemRequest createEmptyInstance() =>
      RemoveChecklistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveChecklistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChecklistItemRequest>(
          RemoveChecklistItemRequest.$_createMessage);
  static RemoveChecklistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get itemId => $_getSZ(0);
  @$pb.TagNumber(1)
  set itemId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasItemId() => $_has(0);
  @$pb.TagNumber(1)
  void clearItemId() => $_clearField(1);
}

class RemoveChecklistItemResponse extends $pb.GeneratedMessage {
  factory RemoveChecklistItemResponse() => RemoveChecklistItemResponse._();

  RemoveChecklistItemResponse._();

  factory RemoveChecklistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChecklistItemResponse()..mergeFromBuffer(data, registry);
  factory RemoveChecklistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChecklistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChecklistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveChecklistItemResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChecklistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChecklistItemResponse copyWith(
          void Function(RemoveChecklistItemResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveChecklistItemResponse))
          as RemoveChecklistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChecklistItemResponse() / RemoveChecklistItemResponse.new instead')
  static RemoveChecklistItemResponse create() =>
      RemoveChecklistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveChecklistItemResponse._();
  @$core.override
  RemoveChecklistItemResponse createEmptyInstance() =>
      RemoveChecklistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveChecklistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChecklistItemResponse>(
          RemoveChecklistItemResponse.$_createMessage);
  static RemoveChecklistItemResponse? _defaultInstance;
}

class ExpenseShare extends $pb.GeneratedMessage {
  factory ExpenseShare({
    $core.String? userId,
    $fixnum.Int64? amount,
    $core.int? weight,
  }) {
    final result = ExpenseShare._();
    if (userId != null) result.userId = userId;
    if (amount != null) result.amount = amount;
    if (weight != null) result.weight = weight;
    return result;
  }

  ExpenseShare._();

  factory ExpenseShare.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpenseShare()..mergeFromBuffer(data, registry);
  factory ExpenseShare.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpenseShare()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExpenseShare',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ExpenseShare.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aInt64(2, _omitFieldNames ? '' : 'amount')
    ..aI(3, _omitFieldNames ? '' : 'weight')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpenseShare clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpenseShare copyWith(void Function(ExpenseShare) updates) =>
      super.copyWith((message) => updates(message as ExpenseShare))
          as ExpenseShare;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExpenseShare() / ExpenseShare.new instead')
  static ExpenseShare create() => ExpenseShare._();
  static $pb.GeneratedMessage $_createMessage() => ExpenseShare._();
  @$core.override
  ExpenseShare createEmptyInstance() => ExpenseShare._();
  @$core.pragma('dart2js:noInline')
  static ExpenseShare getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ExpenseShare>(
          ExpenseShare.$_createMessage);
  static ExpenseShare? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// What this person owes for the expense. Given by the client for EXACT;
  /// computed by the server otherwise.
  @$pb.TagNumber(2)
  $fixnum.Int64 get amount => $_getI64(1);
  @$pb.TagNumber(2)
  set amount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAmount() => $_has(1);
  @$pb.TagNumber(2)
  void clearAmount() => $_clearField(2);

  /// Only for SPLIT_METHOD_SHARES: 1 to 1000.
  @$pb.TagNumber(3)
  $core.int get weight => $_getIZ(2);
  @$pb.TagNumber(3)
  set weight($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWeight() => $_has(2);
  @$pb.TagNumber(3)
  void clearWeight() => $_clearField(3);
}

class Expense extends $pb.GeneratedMessage {
  factory Expense({
    $core.String? id,
    $core.String? planId,
    $core.String? title,
    $fixnum.Int64? amount,
    $core.String? currency,
    $core.String? paidByUserId,
    SplitMethod? method,
    $core.Iterable<ExpenseShare>? shares,
    $core.String? createdByUserId,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Expense._();
    if (id != null) result.id = id;
    if (planId != null) result.planId = planId;
    if (title != null) result.title = title;
    if (amount != null) result.amount = amount;
    if (currency != null) result.currency = currency;
    if (paidByUserId != null) result.paidByUserId = paidByUserId;
    if (method != null) result.method = method;
    if (shares != null) result.shares.addAll(shares);
    if (createdByUserId != null) result.createdByUserId = createdByUserId;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Expense._();

  factory Expense.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Expense()..mergeFromBuffer(data, registry);
  factory Expense.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Expense()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Expense',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Expense.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'planId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aInt64(4, _omitFieldNames ? '' : 'amount')
    ..aOS(5, _omitFieldNames ? '' : 'currency')
    ..aOS(6, _omitFieldNames ? '' : 'paidByUserId')
    ..aE<SplitMethod>(7, _omitFieldNames ? '' : 'method',
        enumValues: SplitMethod.values)
    ..pPM<ExpenseShare>(8, _omitFieldNames ? '' : 'shares',
        subBuilder: ExpenseShare.$_createMessage)
    ..aOS(9, _omitFieldNames ? '' : 'createdByUserId')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Expense clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Expense copyWith(void Function(Expense) updates) =>
      super.copyWith((message) => updates(message as Expense)) as Expense;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Expense() / Expense.new instead')
  static Expense create() => Expense._();
  static $pb.GeneratedMessage $_createMessage() => Expense._();
  @$core.override
  Expense createEmptyInstance() => Expense._();
  @$core.pragma('dart2js:noInline')
  static Expense getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Expense>(Expense.$_createMessage);
  static Expense? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get planId => $_getSZ(1);
  @$pb.TagNumber(2)
  set planId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlanId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlanId() => $_clearField(2);

  /// What it was for, e.g. "カラオケ代".
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// In the currency's minor unit.
  @$pb.TagNumber(4)
  $fixnum.Int64 get amount => $_getI64(3);
  @$pb.TagNumber(4)
  set amount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAmount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAmount() => $_clearField(4);

  /// ISO 4217 code.
  @$pb.TagNumber(5)
  $core.String get currency => $_getSZ(4);
  @$pb.TagNumber(5)
  set currency($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCurrency() => $_has(4);
  @$pb.TagNumber(5)
  void clearCurrency() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get paidByUserId => $_getSZ(5);
  @$pb.TagNumber(6)
  set paidByUserId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPaidByUserId() => $_has(5);
  @$pb.TagNumber(6)
  void clearPaidByUserId() => $_clearField(6);

  @$pb.TagNumber(7)
  SplitMethod get method => $_getN(6);
  @$pb.TagNumber(7)
  set method(SplitMethod value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasMethod() => $_has(6);
  @$pb.TagNumber(7)
  void clearMethod() => $_clearField(7);

  @$pb.TagNumber(8)
  $pb.PbList<ExpenseShare> get shares => $_getList(7);

  @$pb.TagNumber(9)
  $core.String get createdByUserId => $_getSZ(8);
  @$pb.TagNumber(9)
  set createdByUserId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedByUserId() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedByUserId() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureCreatedAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get updatedAt => $_getN(10);
  @$pb.TagNumber(11)
  set updatedAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasUpdatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearUpdatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureUpdatedAt() => $_ensure(10);
}

/// An expense as written by a client.
class ExpenseInput extends $pb.GeneratedMessage {
  factory ExpenseInput({
    $core.String? title,
    $fixnum.Int64? amount,
    $core.String? currency,
    $core.String? paidByUserId,
    SplitMethod? method,
    $core.Iterable<ExpenseShare>? shares,
  }) {
    final result = ExpenseInput._();
    if (title != null) result.title = title;
    if (amount != null) result.amount = amount;
    if (currency != null) result.currency = currency;
    if (paidByUserId != null) result.paidByUserId = paidByUserId;
    if (method != null) result.method = method;
    if (shares != null) result.shares.addAll(shares);
    return result;
  }

  ExpenseInput._();

  factory ExpenseInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpenseInput()..mergeFromBuffer(data, registry);
  factory ExpenseInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpenseInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExpenseInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ExpenseInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aInt64(2, _omitFieldNames ? '' : 'amount')
    ..aOS(3, _omitFieldNames ? '' : 'currency')
    ..aOS(4, _omitFieldNames ? '' : 'paidByUserId')
    ..aE<SplitMethod>(5, _omitFieldNames ? '' : 'method',
        enumValues: SplitMethod.values)
    ..pPM<ExpenseShare>(6, _omitFieldNames ? '' : 'shares',
        subBuilder: ExpenseShare.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpenseInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpenseInput copyWith(void Function(ExpenseInput) updates) =>
      super.copyWith((message) => updates(message as ExpenseInput))
          as ExpenseInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExpenseInput() / ExpenseInput.new instead')
  static ExpenseInput create() => ExpenseInput._();
  static $pb.GeneratedMessage $_createMessage() => ExpenseInput._();
  @$core.override
  ExpenseInput createEmptyInstance() => ExpenseInput._();
  @$core.pragma('dart2js:noInline')
  static ExpenseInput getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ExpenseInput>(
          ExpenseInput.$_createMessage);
  static ExpenseInput? _defaultInstance;

  /// 1 to 80 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// 1 to 1,000,000,000,000 minor units.
  @$pb.TagNumber(2)
  $fixnum.Int64 get amount => $_getI64(1);
  @$pb.TagNumber(2)
  set amount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAmount() => $_has(1);
  @$pb.TagNumber(2)
  void clearAmount() => $_clearField(2);

  /// Empty: the plan's currency.
  @$pb.TagNumber(3)
  $core.String get currency => $_getSZ(2);
  @$pb.TagNumber(3)
  set currency($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCurrency() => $_has(2);
  @$pb.TagNumber(3)
  void clearCurrency() => $_clearField(3);

  /// Empty: the caller.
  @$pb.TagNumber(4)
  $core.String get paidByUserId => $_getSZ(3);
  @$pb.TagNumber(4)
  set paidByUserId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPaidByUserId() => $_has(3);
  @$pb.TagNumber(4)
  void clearPaidByUserId() => $_clearField(4);

  @$pb.TagNumber(5)
  SplitMethod get method => $_getN(4);
  @$pb.TagNumber(5)
  set method(SplitMethod value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasMethod() => $_has(4);
  @$pb.TagNumber(5)
  void clearMethod() => $_clearField(5);

  /// The participants the expense was for (1 to 100, each once).
  @$pb.TagNumber(6)
  $pb.PbList<ExpenseShare> get shares => $_getList(5);
}

class AddExpenseRequest extends $pb.GeneratedMessage {
  factory AddExpenseRequest({
    $core.String? planId,
    ExpenseInput? expense,
  }) {
    final result = AddExpenseRequest._();
    if (planId != null) result.planId = planId;
    if (expense != null) result.expense = expense;
    return result;
  }

  AddExpenseRequest._();

  factory AddExpenseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddExpenseRequest()..mergeFromBuffer(data, registry);
  factory AddExpenseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddExpenseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddExpenseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AddExpenseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOM<ExpenseInput>(2, _omitFieldNames ? '' : 'expense',
        subBuilder: ExpenseInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddExpenseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddExpenseRequest copyWith(void Function(AddExpenseRequest) updates) =>
      super.copyWith((message) => updates(message as AddExpenseRequest))
          as AddExpenseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddExpenseRequest() / AddExpenseRequest.new instead')
  static AddExpenseRequest create() => AddExpenseRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddExpenseRequest._();
  @$core.override
  AddExpenseRequest createEmptyInstance() => AddExpenseRequest._();
  @$core.pragma('dart2js:noInline')
  static AddExpenseRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddExpenseRequest>(
          AddExpenseRequest.$_createMessage);
  static AddExpenseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  ExpenseInput get expense => $_getN(1);
  @$pb.TagNumber(2)
  set expense(ExpenseInput value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExpense() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpense() => $_clearField(2);
  @$pb.TagNumber(2)
  ExpenseInput ensureExpense() => $_ensure(1);
}

class AddExpenseResponse extends $pb.GeneratedMessage {
  factory AddExpenseResponse({
    Expense? expense,
  }) {
    final result = AddExpenseResponse._();
    if (expense != null) result.expense = expense;
    return result;
  }

  AddExpenseResponse._();

  factory AddExpenseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddExpenseResponse()..mergeFromBuffer(data, registry);
  factory AddExpenseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddExpenseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddExpenseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AddExpenseResponse.$_createMessage)
    ..aOM<Expense>(1, _omitFieldNames ? '' : 'expense',
        subBuilder: Expense.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddExpenseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddExpenseResponse copyWith(void Function(AddExpenseResponse) updates) =>
      super.copyWith((message) => updates(message as AddExpenseResponse))
          as AddExpenseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddExpenseResponse() / AddExpenseResponse.new instead')
  static AddExpenseResponse create() => AddExpenseResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddExpenseResponse._();
  @$core.override
  AddExpenseResponse createEmptyInstance() => AddExpenseResponse._();
  @$core.pragma('dart2js:noInline')
  static AddExpenseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddExpenseResponse>(
          AddExpenseResponse.$_createMessage);
  static AddExpenseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Expense get expense => $_getN(0);
  @$pb.TagNumber(1)
  set expense(Expense value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExpense() => $_has(0);
  @$pb.TagNumber(1)
  void clearExpense() => $_clearField(1);
  @$pb.TagNumber(1)
  Expense ensureExpense() => $_ensure(0);
}

class UpdateExpenseRequest extends $pb.GeneratedMessage {
  factory UpdateExpenseRequest({
    $core.String? expenseId,
    ExpenseInput? expense,
  }) {
    final result = UpdateExpenseRequest._();
    if (expenseId != null) result.expenseId = expenseId;
    if (expense != null) result.expense = expense;
    return result;
  }

  UpdateExpenseRequest._();

  factory UpdateExpenseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExpenseRequest()..mergeFromBuffer(data, registry);
  factory UpdateExpenseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExpenseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateExpenseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateExpenseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'expenseId')
    ..aOM<ExpenseInput>(2, _omitFieldNames ? '' : 'expense',
        subBuilder: ExpenseInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExpenseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExpenseRequest copyWith(void Function(UpdateExpenseRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateExpenseRequest))
          as UpdateExpenseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateExpenseRequest() / UpdateExpenseRequest.new instead')
  static UpdateExpenseRequest create() => UpdateExpenseRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateExpenseRequest._();
  @$core.override
  UpdateExpenseRequest createEmptyInstance() => UpdateExpenseRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateExpenseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateExpenseRequest>(
          UpdateExpenseRequest.$_createMessage);
  static UpdateExpenseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get expenseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set expenseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExpenseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExpenseId() => $_clearField(1);

  @$pb.TagNumber(2)
  ExpenseInput get expense => $_getN(1);
  @$pb.TagNumber(2)
  set expense(ExpenseInput value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExpense() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpense() => $_clearField(2);
  @$pb.TagNumber(2)
  ExpenseInput ensureExpense() => $_ensure(1);
}

class UpdateExpenseResponse extends $pb.GeneratedMessage {
  factory UpdateExpenseResponse({
    Expense? expense,
  }) {
    final result = UpdateExpenseResponse._();
    if (expense != null) result.expense = expense;
    return result;
  }

  UpdateExpenseResponse._();

  factory UpdateExpenseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExpenseResponse()..mergeFromBuffer(data, registry);
  factory UpdateExpenseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExpenseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateExpenseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateExpenseResponse.$_createMessage)
    ..aOM<Expense>(1, _omitFieldNames ? '' : 'expense',
        subBuilder: Expense.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExpenseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExpenseResponse copyWith(
          void Function(UpdateExpenseResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateExpenseResponse))
          as UpdateExpenseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateExpenseResponse() / UpdateExpenseResponse.new instead')
  static UpdateExpenseResponse create() => UpdateExpenseResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateExpenseResponse._();
  @$core.override
  UpdateExpenseResponse createEmptyInstance() => UpdateExpenseResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateExpenseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateExpenseResponse>(
          UpdateExpenseResponse.$_createMessage);
  static UpdateExpenseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Expense get expense => $_getN(0);
  @$pb.TagNumber(1)
  set expense(Expense value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExpense() => $_has(0);
  @$pb.TagNumber(1)
  void clearExpense() => $_clearField(1);
  @$pb.TagNumber(1)
  Expense ensureExpense() => $_ensure(0);
}

class RemoveExpenseRequest extends $pb.GeneratedMessage {
  factory RemoveExpenseRequest({
    $core.String? expenseId,
  }) {
    final result = RemoveExpenseRequest._();
    if (expenseId != null) result.expenseId = expenseId;
    return result;
  }

  RemoveExpenseRequest._();

  factory RemoveExpenseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveExpenseRequest()..mergeFromBuffer(data, registry);
  factory RemoveExpenseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveExpenseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveExpenseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveExpenseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'expenseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveExpenseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveExpenseRequest copyWith(void Function(RemoveExpenseRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveExpenseRequest))
          as RemoveExpenseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveExpenseRequest() / RemoveExpenseRequest.new instead')
  static RemoveExpenseRequest create() => RemoveExpenseRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveExpenseRequest._();
  @$core.override
  RemoveExpenseRequest createEmptyInstance() => RemoveExpenseRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveExpenseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveExpenseRequest>(
          RemoveExpenseRequest.$_createMessage);
  static RemoveExpenseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get expenseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set expenseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExpenseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExpenseId() => $_clearField(1);
}

class RemoveExpenseResponse extends $pb.GeneratedMessage {
  factory RemoveExpenseResponse() => RemoveExpenseResponse._();

  RemoveExpenseResponse._();

  factory RemoveExpenseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveExpenseResponse()..mergeFromBuffer(data, registry);
  factory RemoveExpenseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveExpenseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveExpenseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveExpenseResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveExpenseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveExpenseResponse copyWith(
          void Function(RemoveExpenseResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveExpenseResponse))
          as RemoveExpenseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveExpenseResponse() / RemoveExpenseResponse.new instead')
  static RemoveExpenseResponse create() => RemoveExpenseResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveExpenseResponse._();
  @$core.override
  RemoveExpenseResponse createEmptyInstance() => RemoveExpenseResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveExpenseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveExpenseResponse>(
          RemoveExpenseResponse.$_createMessage);
  static RemoveExpenseResponse? _defaultInstance;
}

class ListExpensesRequest extends $pb.GeneratedMessage {
  factory ListExpensesRequest({
    $core.String? planId,
    $0.PageRequest? page,
  }) {
    final result = ListExpensesRequest._();
    if (planId != null) result.planId = planId;
    if (page != null) result.page = page;
    return result;
  }

  ListExpensesRequest._();

  factory ListExpensesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExpensesRequest()..mergeFromBuffer(data, registry);
  factory ListExpensesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExpensesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExpensesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListExpensesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExpensesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExpensesRequest copyWith(void Function(ListExpensesRequest) updates) =>
      super.copyWith((message) => updates(message as ListExpensesRequest))
          as ListExpensesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListExpensesRequest() / ListExpensesRequest.new instead')
  static ListExpensesRequest create() => ListExpensesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListExpensesRequest._();
  @$core.override
  ListExpensesRequest createEmptyInstance() => ListExpensesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListExpensesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListExpensesRequest>(
          ListExpensesRequest.$_createMessage);
  static ListExpensesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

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

class ListExpensesResponse extends $pb.GeneratedMessage {
  factory ListExpensesResponse({
    $core.Iterable<Expense>? expenses,
    $0.PageInfo? page,
  }) {
    final result = ListExpensesResponse._();
    if (expenses != null) result.expenses.addAll(expenses);
    if (page != null) result.page = page;
    return result;
  }

  ListExpensesResponse._();

  factory ListExpensesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExpensesResponse()..mergeFromBuffer(data, registry);
  factory ListExpensesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExpensesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExpensesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListExpensesResponse.$_createMessage)
    ..pPM<Expense>(1, _omitFieldNames ? '' : 'expenses',
        subBuilder: Expense.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExpensesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExpensesResponse copyWith(void Function(ListExpensesResponse) updates) =>
      super.copyWith((message) => updates(message as ListExpensesResponse))
          as ListExpensesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListExpensesResponse() / ListExpensesResponse.new instead')
  static ListExpensesResponse create() => ListExpensesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListExpensesResponse._();
  @$core.override
  ListExpensesResponse createEmptyInstance() => ListExpensesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListExpensesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListExpensesResponse>(
          ListExpensesResponse.$_createMessage);
  static ListExpensesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Expense> get expenses => $_getList(0);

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

/// One person's position in one currency. `net` = paid − owed + sent − received:
/// positive means the others still owe them, negative means they owe.
/// The `net` of everyone always adds up to zero.
class Balance extends $pb.GeneratedMessage {
  factory Balance({
    $core.String? userId,
    $fixnum.Int64? paid,
    $fixnum.Int64? owed,
    $fixnum.Int64? sent,
    $fixnum.Int64? received,
    $fixnum.Int64? net,
  }) {
    final result = Balance._();
    if (userId != null) result.userId = userId;
    if (paid != null) result.paid = paid;
    if (owed != null) result.owed = owed;
    if (sent != null) result.sent = sent;
    if (received != null) result.received = received;
    if (net != null) result.net = net;
    return result;
  }

  Balance._();

  factory Balance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Balance()..mergeFromBuffer(data, registry);
  factory Balance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Balance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Balance',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Balance.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aInt64(2, _omitFieldNames ? '' : 'paid')
    ..aInt64(3, _omitFieldNames ? '' : 'owed')
    ..aInt64(4, _omitFieldNames ? '' : 'sent')
    ..aInt64(5, _omitFieldNames ? '' : 'received')
    ..aInt64(6, _omitFieldNames ? '' : 'net')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Balance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Balance copyWith(void Function(Balance) updates) =>
      super.copyWith((message) => updates(message as Balance)) as Balance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Balance() / Balance.new instead')
  static Balance create() => Balance._();
  static $pb.GeneratedMessage $_createMessage() => Balance._();
  @$core.override
  Balance createEmptyInstance() => Balance._();
  @$core.pragma('dart2js:noInline')
  static Balance getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Balance>(Balance.$_createMessage);
  static Balance? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Total of the expenses they paid.
  @$pb.TagNumber(2)
  $fixnum.Int64 get paid => $_getI64(1);
  @$pb.TagNumber(2)
  set paid($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPaid() => $_has(1);
  @$pb.TagNumber(2)
  void clearPaid() => $_clearField(2);

  /// Total of their shares.
  @$pb.TagNumber(3)
  $fixnum.Int64 get owed => $_getI64(2);
  @$pb.TagNumber(3)
  set owed($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOwed() => $_has(2);
  @$pb.TagNumber(3)
  void clearOwed() => $_clearField(3);

  /// Transfers already marked as done, from them / to them.
  @$pb.TagNumber(4)
  $fixnum.Int64 get sent => $_getI64(3);
  @$pb.TagNumber(4)
  set sent($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSent() => $_has(3);
  @$pb.TagNumber(4)
  void clearSent() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get received => $_getI64(4);
  @$pb.TagNumber(5)
  set received($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReceived() => $_has(4);
  @$pb.TagNumber(5)
  void clearReceived() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get net => $_getI64(5);
  @$pb.TagNumber(6)
  set net($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNet() => $_has(5);
  @$pb.TagNumber(6)
  void clearNet() => $_clearField(6);
}

/// "`from` gives `to` this much."
class Transfer extends $pb.GeneratedMessage {
  factory Transfer({
    $core.String? fromUserId,
    $core.String? toUserId,
    $fixnum.Int64? amount,
  }) {
    final result = Transfer._();
    if (fromUserId != null) result.fromUserId = fromUserId;
    if (toUserId != null) result.toUserId = toUserId;
    if (amount != null) result.amount = amount;
    return result;
  }

  Transfer._();

  factory Transfer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Transfer()..mergeFromBuffer(data, registry);
  factory Transfer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Transfer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Transfer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Transfer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'fromUserId')
    ..aOS(2, _omitFieldNames ? '' : 'toUserId')
    ..aInt64(3, _omitFieldNames ? '' : 'amount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Transfer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Transfer copyWith(void Function(Transfer) updates) =>
      super.copyWith((message) => updates(message as Transfer)) as Transfer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Transfer() / Transfer.new instead')
  static Transfer create() => Transfer._();
  static $pb.GeneratedMessage $_createMessage() => Transfer._();
  @$core.override
  Transfer createEmptyInstance() => Transfer._();
  @$core.pragma('dart2js:noInline')
  static Transfer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Transfer>(Transfer.$_createMessage);
  static Transfer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get fromUserId => $_getSZ(0);
  @$pb.TagNumber(1)
  set fromUserId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFromUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearFromUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get toUserId => $_getSZ(1);
  @$pb.TagNumber(2)
  set toUserId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasToUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearToUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get amount => $_getI64(2);
  @$pb.TagNumber(3)
  set amount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAmount() => $_has(2);
  @$pb.TagNumber(3)
  void clearAmount() => $_clearField(3);
}

/// A transfer marked as done.
class Settlement extends $pb.GeneratedMessage {
  factory Settlement({
    $core.String? id,
    $core.String? planId,
    $core.String? fromUserId,
    $core.String? toUserId,
    $fixnum.Int64? amount,
    $core.String? currency,
    $core.String? recordedByUserId,
    $1.Timestamp? createdAt,
    $1.Timestamp? removedAt,
    $core.String? removedByUserId,
  }) {
    final result = Settlement._();
    if (id != null) result.id = id;
    if (planId != null) result.planId = planId;
    if (fromUserId != null) result.fromUserId = fromUserId;
    if (toUserId != null) result.toUserId = toUserId;
    if (amount != null) result.amount = amount;
    if (currency != null) result.currency = currency;
    if (recordedByUserId != null) result.recordedByUserId = recordedByUserId;
    if (createdAt != null) result.createdAt = createdAt;
    if (removedAt != null) result.removedAt = removedAt;
    if (removedByUserId != null) result.removedByUserId = removedByUserId;
    return result;
  }

  Settlement._();

  factory Settlement.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settlement()..mergeFromBuffer(data, registry);
  factory Settlement.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settlement()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Settlement',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Settlement.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'planId')
    ..aOS(3, _omitFieldNames ? '' : 'fromUserId')
    ..aOS(4, _omitFieldNames ? '' : 'toUserId')
    ..aInt64(5, _omitFieldNames ? '' : 'amount')
    ..aOS(6, _omitFieldNames ? '' : 'currency')
    ..aOS(7, _omitFieldNames ? '' : 'recordedByUserId')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'removedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'removedByUserId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settlement clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settlement copyWith(void Function(Settlement) updates) =>
      super.copyWith((message) => updates(message as Settlement)) as Settlement;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Settlement() / Settlement.new instead')
  static Settlement create() => Settlement._();
  static $pb.GeneratedMessage $_createMessage() => Settlement._();
  @$core.override
  Settlement createEmptyInstance() => Settlement._();
  @$core.pragma('dart2js:noInline')
  static Settlement getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Settlement>(Settlement.$_createMessage);
  static Settlement? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get planId => $_getSZ(1);
  @$pb.TagNumber(2)
  set planId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlanId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlanId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get fromUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set fromUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFromUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearFromUserId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get toUserId => $_getSZ(3);
  @$pb.TagNumber(4)
  set toUserId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasToUserId() => $_has(3);
  @$pb.TagNumber(4)
  void clearToUserId() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get amount => $_getI64(4);
  @$pb.TagNumber(5)
  set amount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAmount() => $_has(4);
  @$pb.TagNumber(5)
  void clearAmount() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get currency => $_getSZ(5);
  @$pb.TagNumber(6)
  set currency($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCurrency() => $_has(5);
  @$pb.TagNumber(6)
  void clearCurrency() => $_clearField(6);

  /// Always `to_user_id`: the receiver confirms.
  @$pb.TagNumber(7)
  $core.String get recordedByUserId => $_getSZ(6);
  @$pb.TagNumber(7)
  set recordedByUserId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRecordedByUserId() => $_has(6);
  @$pb.TagNumber(7)
  void clearRecordedByUserId() => $_clearField(7);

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

  /// Set when the transfer was taken back; it does not count then.
  @$pb.TagNumber(9)
  $1.Timestamp get removedAt => $_getN(8);
  @$pb.TagNumber(9)
  set removedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasRemovedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearRemovedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureRemovedAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $core.String get removedByUserId => $_getSZ(9);
  @$pb.TagNumber(10)
  set removedByUserId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRemovedByUserId() => $_has(9);
  @$pb.TagNumber(10)
  void clearRemovedByUserId() => $_clearField(10);
}

class CurrencySplit extends $pb.GeneratedMessage {
  factory CurrencySplit({
    $core.String? currency,
    $fixnum.Int64? total,
    $core.Iterable<Balance>? balances,
    $core.Iterable<Transfer>? transfers,
  }) {
    final result = CurrencySplit._();
    if (currency != null) result.currency = currency;
    if (total != null) result.total = total;
    if (balances != null) result.balances.addAll(balances);
    if (transfers != null) result.transfers.addAll(transfers);
    return result;
  }

  CurrencySplit._();

  factory CurrencySplit.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CurrencySplit()..mergeFromBuffer(data, registry);
  factory CurrencySplit.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CurrencySplit()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CurrencySplit',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CurrencySplit.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'currency')
    ..aInt64(2, _omitFieldNames ? '' : 'total')
    ..pPM<Balance>(3, _omitFieldNames ? '' : 'balances',
        subBuilder: Balance.$_createMessage)
    ..pPM<Transfer>(4, _omitFieldNames ? '' : 'transfers',
        subBuilder: Transfer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CurrencySplit clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CurrencySplit copyWith(void Function(CurrencySplit) updates) =>
      super.copyWith((message) => updates(message as CurrencySplit))
          as CurrencySplit;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CurrencySplit() / CurrencySplit.new instead')
  static CurrencySplit create() => CurrencySplit._();
  static $pb.GeneratedMessage $_createMessage() => CurrencySplit._();
  @$core.override
  CurrencySplit createEmptyInstance() => CurrencySplit._();
  @$core.pragma('dart2js:noInline')
  static CurrencySplit getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CurrencySplit>(
          CurrencySplit.$_createMessage);
  static CurrencySplit? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get currency => $_getSZ(0);
  @$pb.TagNumber(1)
  set currency($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCurrency() => $_has(0);
  @$pb.TagNumber(1)
  void clearCurrency() => $_clearField(1);

  /// Sum of all expenses in this currency.
  @$pb.TagNumber(2)
  $fixnum.Int64 get total => $_getI64(1);
  @$pb.TagNumber(2)
  set total($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTotal() => $_has(1);
  @$pb.TagNumber(2)
  void clearTotal() => $_clearField(2);

  /// Everyone who paid, owes, sent or received something; ascending user ID.
  @$pb.TagNumber(3)
  $pb.PbList<Balance> get balances => $_getList(2);

  /// The fewest transfers that bring every balance to zero.
  @$pb.TagNumber(4)
  $pb.PbList<Transfer> get transfers => $_getList(3);
}

class GetSplitRequest extends $pb.GeneratedMessage {
  factory GetSplitRequest({
    $core.String? planId,
  }) {
    final result = GetSplitRequest._();
    if (planId != null) result.planId = planId;
    return result;
  }

  GetSplitRequest._();

  factory GetSplitRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSplitRequest()..mergeFromBuffer(data, registry);
  factory GetSplitRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSplitRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSplitRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetSplitRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSplitRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSplitRequest copyWith(void Function(GetSplitRequest) updates) =>
      super.copyWith((message) => updates(message as GetSplitRequest))
          as GetSplitRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSplitRequest() / GetSplitRequest.new instead')
  static GetSplitRequest create() => GetSplitRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSplitRequest._();
  @$core.override
  GetSplitRequest createEmptyInstance() => GetSplitRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSplitRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSplitRequest>(
          GetSplitRequest.$_createMessage);
  static GetSplitRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);
}

class GetSplitResponse extends $pb.GeneratedMessage {
  factory GetSplitResponse({
    $core.Iterable<CurrencySplit>? splits,
    $core.Iterable<Settlement>? settlements,
    $core.Iterable<Settlement>? removedSettlements,
  }) {
    final result = GetSplitResponse._();
    if (splits != null) result.splits.addAll(splits);
    if (settlements != null) result.settlements.addAll(settlements);
    if (removedSettlements != null)
      result.removedSettlements.addAll(removedSettlements);
    return result;
  }

  GetSplitResponse._();

  factory GetSplitResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSplitResponse()..mergeFromBuffer(data, registry);
  factory GetSplitResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSplitResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSplitResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetSplitResponse.$_createMessage)
    ..pPM<CurrencySplit>(1, _omitFieldNames ? '' : 'splits',
        subBuilder: CurrencySplit.$_createMessage)
    ..pPM<Settlement>(2, _omitFieldNames ? '' : 'settlements',
        subBuilder: Settlement.$_createMessage)
    ..pPM<Settlement>(3, _omitFieldNames ? '' : 'removedSettlements',
        subBuilder: Settlement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSplitResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSplitResponse copyWith(void Function(GetSplitResponse) updates) =>
      super.copyWith((message) => updates(message as GetSplitResponse))
          as GetSplitResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSplitResponse() / GetSplitResponse.new instead')
  static GetSplitResponse create() => GetSplitResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSplitResponse._();
  @$core.override
  GetSplitResponse createEmptyInstance() => GetSplitResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSplitResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSplitResponse>(
          GetSplitResponse.$_createMessage);
  static GetSplitResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CurrencySplit> get splits => $_getList(0);

  /// Transfers marked as received, newest first.
  @$pb.TagNumber(2)
  $pb.PbList<Settlement> get settlements => $_getList(1);

  /// Transfers that were taken back, most recently removed first.
  @$pb.TagNumber(3)
  $pb.PbList<Settlement> get removedSettlements => $_getList(2);
}

class SettleTransferRequest extends $pb.GeneratedMessage {
  factory SettleTransferRequest({
    $core.String? planId,
    $core.String? fromUserId,
    $core.String? toUserId,
    $fixnum.Int64? amount,
    $core.String? currency,
  }) {
    final result = SettleTransferRequest._();
    if (planId != null) result.planId = planId;
    if (fromUserId != null) result.fromUserId = fromUserId;
    if (toUserId != null) result.toUserId = toUserId;
    if (amount != null) result.amount = amount;
    if (currency != null) result.currency = currency;
    return result;
  }

  SettleTransferRequest._();

  factory SettleTransferRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SettleTransferRequest()..mergeFromBuffer(data, registry);
  factory SettleTransferRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SettleTransferRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SettleTransferRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SettleTransferRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'fromUserId')
    ..aOS(3, _omitFieldNames ? '' : 'toUserId')
    ..aInt64(4, _omitFieldNames ? '' : 'amount')
    ..aOS(5, _omitFieldNames ? '' : 'currency')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SettleTransferRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SettleTransferRequest copyWith(
          void Function(SettleTransferRequest) updates) =>
      super.copyWith((message) => updates(message as SettleTransferRequest))
          as SettleTransferRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SettleTransferRequest() / SettleTransferRequest.new instead')
  static SettleTransferRequest create() => SettleTransferRequest._();
  static $pb.GeneratedMessage $_createMessage() => SettleTransferRequest._();
  @$core.override
  SettleTransferRequest createEmptyInstance() => SettleTransferRequest._();
  @$core.pragma('dart2js:noInline')
  static SettleTransferRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SettleTransferRequest>(
          SettleTransferRequest.$_createMessage);
  static SettleTransferRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get fromUserId => $_getSZ(1);
  @$pb.TagNumber(2)
  set fromUserId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFromUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearFromUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get toUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set toUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasToUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearToUserId() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get amount => $_getI64(3);
  @$pb.TagNumber(4)
  set amount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAmount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAmount() => $_clearField(4);

  /// Empty: the plan's currency.
  @$pb.TagNumber(5)
  $core.String get currency => $_getSZ(4);
  @$pb.TagNumber(5)
  set currency($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCurrency() => $_has(4);
  @$pb.TagNumber(5)
  void clearCurrency() => $_clearField(5);
}

class SettleTransferResponse extends $pb.GeneratedMessage {
  factory SettleTransferResponse({
    Settlement? settlement,
  }) {
    final result = SettleTransferResponse._();
    if (settlement != null) result.settlement = settlement;
    return result;
  }

  SettleTransferResponse._();

  factory SettleTransferResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SettleTransferResponse()..mergeFromBuffer(data, registry);
  factory SettleTransferResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SettleTransferResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SettleTransferResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SettleTransferResponse.$_createMessage)
    ..aOM<Settlement>(1, _omitFieldNames ? '' : 'settlement',
        subBuilder: Settlement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SettleTransferResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SettleTransferResponse copyWith(
          void Function(SettleTransferResponse) updates) =>
      super.copyWith((message) => updates(message as SettleTransferResponse))
          as SettleTransferResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SettleTransferResponse() / SettleTransferResponse.new instead')
  static SettleTransferResponse create() => SettleTransferResponse._();
  static $pb.GeneratedMessage $_createMessage() => SettleTransferResponse._();
  @$core.override
  SettleTransferResponse createEmptyInstance() => SettleTransferResponse._();
  @$core.pragma('dart2js:noInline')
  static SettleTransferResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SettleTransferResponse>(
          SettleTransferResponse.$_createMessage);
  static SettleTransferResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Settlement get settlement => $_getN(0);
  @$pb.TagNumber(1)
  set settlement(Settlement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettlement() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettlement() => $_clearField(1);
  @$pb.TagNumber(1)
  Settlement ensureSettlement() => $_ensure(0);
}

class RemoveSettlementRequest extends $pb.GeneratedMessage {
  factory RemoveSettlementRequest({
    $core.String? settlementId,
  }) {
    final result = RemoveSettlementRequest._();
    if (settlementId != null) result.settlementId = settlementId;
    return result;
  }

  RemoveSettlementRequest._();

  factory RemoveSettlementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveSettlementRequest()..mergeFromBuffer(data, registry);
  factory RemoveSettlementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveSettlementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveSettlementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveSettlementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'settlementId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveSettlementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveSettlementRequest copyWith(
          void Function(RemoveSettlementRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveSettlementRequest))
          as RemoveSettlementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveSettlementRequest() / RemoveSettlementRequest.new instead')
  static RemoveSettlementRequest create() => RemoveSettlementRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveSettlementRequest._();
  @$core.override
  RemoveSettlementRequest createEmptyInstance() => RemoveSettlementRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveSettlementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveSettlementRequest>(
          RemoveSettlementRequest.$_createMessage);
  static RemoveSettlementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get settlementId => $_getSZ(0);
  @$pb.TagNumber(1)
  set settlementId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSettlementId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettlementId() => $_clearField(1);
}

class RemoveSettlementResponse extends $pb.GeneratedMessage {
  factory RemoveSettlementResponse() => RemoveSettlementResponse._();

  RemoveSettlementResponse._();

  factory RemoveSettlementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveSettlementResponse()..mergeFromBuffer(data, registry);
  factory RemoveSettlementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveSettlementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveSettlementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemoveSettlementResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveSettlementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveSettlementResponse copyWith(
          void Function(RemoveSettlementResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveSettlementResponse))
          as RemoveSettlementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveSettlementResponse() / RemoveSettlementResponse.new instead')
  static RemoveSettlementResponse create() => RemoveSettlementResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveSettlementResponse._();
  @$core.override
  RemoveSettlementResponse createEmptyInstance() =>
      RemoveSettlementResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveSettlementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveSettlementResponse>(
          RemoveSettlementResponse.$_createMessage);
  static RemoveSettlementResponse? _defaultInstance;
}

enum PollSlotInput_Start { startAt, date, notSet }

/// A candidate: a whole day or a time (with an optional end).
class PollSlotInput extends $pb.GeneratedMessage {
  factory PollSlotInput({
    $1.Timestamp? startAt,
    $core.String? date,
    $1.Timestamp? endAt,
  }) {
    final result = PollSlotInput._();
    if (startAt != null) result.startAt = startAt;
    if (date != null) result.date = date;
    if (endAt != null) result.endAt = endAt;
    return result;
  }

  PollSlotInput._();

  factory PollSlotInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlotInput()..mergeFromBuffer(data, registry);
  factory PollSlotInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlotInput()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, PollSlotInput_Start>
      _PollSlotInput_StartByTag = {
    1: PollSlotInput_Start.startAt,
    2: PollSlotInput_Start.date,
    0: PollSlotInput_Start.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollSlotInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PollSlotInput.$_createMessage)
    ..oo(0, [1, 2])
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'startAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'date')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'endAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlotInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlotInput copyWith(void Function(PollSlotInput) updates) =>
      super.copyWith((message) => updates(message as PollSlotInput))
          as PollSlotInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollSlotInput() / PollSlotInput.new instead')
  static PollSlotInput create() => PollSlotInput._();
  static $pb.GeneratedMessage $_createMessage() => PollSlotInput._();
  @$core.override
  PollSlotInput createEmptyInstance() => PollSlotInput._();
  @$core.pragma('dart2js:noInline')
  static PollSlotInput getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollSlotInput>(
          PollSlotInput.$_createMessage);
  static PollSlotInput? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  PollSlotInput_Start whichStart() =>
      _PollSlotInput_StartByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearStart() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $1.Timestamp get startAt => $_getN(0);
  @$pb.TagNumber(1)
  set startAt($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStartAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureStartAt() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get date => $_getSZ(1);
  @$pb.TagNumber(2)
  set date($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDate() => $_clearField(2);

  /// Only together with `start_at`.
  @$pb.TagNumber(3)
  $1.Timestamp get endAt => $_getN(2);
  @$pb.TagNumber(3)
  set endAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEndAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureEndAt() => $_ensure(2);
}

enum PollSlot_Start { startAt, date, notSet }

class PollSlot extends $pb.GeneratedMessage {
  factory PollSlot({
    $core.String? id,
    $1.Timestamp? startAt,
    $core.String? date,
    $1.Timestamp? endAt,
    $core.int? yesCount,
    $core.int? maybeCount,
    $core.int? noCount,
    PollAnswer? myAnswer,
  }) {
    final result = PollSlot._();
    if (id != null) result.id = id;
    if (startAt != null) result.startAt = startAt;
    if (date != null) result.date = date;
    if (endAt != null) result.endAt = endAt;
    if (yesCount != null) result.yesCount = yesCount;
    if (maybeCount != null) result.maybeCount = maybeCount;
    if (noCount != null) result.noCount = noCount;
    if (myAnswer != null) result.myAnswer = myAnswer;
    return result;
  }

  PollSlot._();

  factory PollSlot.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlot()..mergeFromBuffer(data, registry);
  factory PollSlot.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlot()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, PollSlot_Start> _PollSlot_StartByTag = {
    2: PollSlot_Start.startAt,
    3: PollSlot_Start.date,
    0: PollSlot_Start.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollSlot',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PollSlot.$_createMessage)
    ..oo(0, [2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'startAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'date')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'endAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'yesCount')
    ..aI(6, _omitFieldNames ? '' : 'maybeCount')
    ..aI(7, _omitFieldNames ? '' : 'noCount')
    ..aE<PollAnswer>(8, _omitFieldNames ? '' : 'myAnswer',
        enumValues: PollAnswer.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlot clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlot copyWith(void Function(PollSlot) updates) =>
      super.copyWith((message) => updates(message as PollSlot)) as PollSlot;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollSlot() / PollSlot.new instead')
  static PollSlot create() => PollSlot._();
  static $pb.GeneratedMessage $_createMessage() => PollSlot._();
  @$core.override
  PollSlot createEmptyInstance() => PollSlot._();
  @$core.pragma('dart2js:noInline')
  static PollSlot getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollSlot>(PollSlot.$_createMessage);
  static PollSlot? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  PollSlot_Start whichStart() => _PollSlot_StartByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearStart() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Timestamp get startAt => $_getN(1);
  @$pb.TagNumber(2)
  set startAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStartAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureStartAt() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get date => $_getSZ(2);
  @$pb.TagNumber(3)
  set date($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get endAt => $_getN(3);
  @$pb.TagNumber(4)
  set endAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasEndAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureEndAt() => $_ensure(3);

  /// Live tallies.
  @$pb.TagNumber(5)
  $core.int get yesCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set yesCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasYesCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearYesCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get maybeCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set maybeCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMaybeCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearMaybeCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get noCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set noCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasNoCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearNoCount() => $_clearField(7);

  /// The caller's own answer; UNSPECIFIED when they gave none.
  @$pb.TagNumber(8)
  PollAnswer get myAnswer => $_getN(7);
  @$pb.TagNumber(8)
  set myAnswer(PollAnswer value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasMyAnswer() => $_has(7);
  @$pb.TagNumber(8)
  void clearMyAnswer() => $_clearField(8);
}

class SlotAnswer extends $pb.GeneratedMessage {
  factory SlotAnswer({
    $core.String? slotId,
    PollAnswer? answer,
  }) {
    final result = SlotAnswer._();
    if (slotId != null) result.slotId = slotId;
    if (answer != null) result.answer = answer;
    return result;
  }

  SlotAnswer._();

  factory SlotAnswer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SlotAnswer()..mergeFromBuffer(data, registry);
  factory SlotAnswer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SlotAnswer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SlotAnswer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: SlotAnswer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'slotId')
    ..aE<PollAnswer>(2, _omitFieldNames ? '' : 'answer',
        enumValues: PollAnswer.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SlotAnswer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SlotAnswer copyWith(void Function(SlotAnswer) updates) =>
      super.copyWith((message) => updates(message as SlotAnswer)) as SlotAnswer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SlotAnswer() / SlotAnswer.new instead')
  static SlotAnswer create() => SlotAnswer._();
  static $pb.GeneratedMessage $_createMessage() => SlotAnswer._();
  @$core.override
  SlotAnswer createEmptyInstance() => SlotAnswer._();
  @$core.pragma('dart2js:noInline')
  static SlotAnswer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SlotAnswer>(SlotAnswer.$_createMessage);
  static SlotAnswer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get slotId => $_getSZ(0);
  @$pb.TagNumber(1)
  set slotId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSlotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSlotId() => $_clearField(1);

  @$pb.TagNumber(2)
  PollAnswer get answer => $_getN(1);
  @$pb.TagNumber(2)
  set answer(PollAnswer value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAnswer() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnswer() => $_clearField(2);
}

class PollParticipant extends $pb.GeneratedMessage {
  factory PollParticipant({
    $0.UserSummary? user,
    $core.bool? invited,
    $core.Iterable<SlotAnswer>? answers,
    $core.String? comment,
    $1.Timestamp? answeredAt,
  }) {
    final result = PollParticipant._();
    if (user != null) result.user = user;
    if (invited != null) result.invited = invited;
    if (answers != null) result.answers.addAll(answers);
    if (comment != null) result.comment = comment;
    if (answeredAt != null) result.answeredAt = answeredAt;
    return result;
  }

  PollParticipant._();

  factory PollParticipant.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollParticipant()..mergeFromBuffer(data, registry);
  factory PollParticipant.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollParticipant()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollParticipant',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PollParticipant.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'invited')
    ..pPM<SlotAnswer>(3, _omitFieldNames ? '' : 'answers',
        subBuilder: SlotAnswer.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'comment')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'answeredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollParticipant clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollParticipant copyWith(void Function(PollParticipant) updates) =>
      super.copyWith((message) => updates(message as PollParticipant))
          as PollParticipant;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollParticipant() / PollParticipant.new instead')
  static PollParticipant create() => PollParticipant._();
  static $pb.GeneratedMessage $_createMessage() => PollParticipant._();
  @$core.override
  PollParticipant createEmptyInstance() => PollParticipant._();
  @$core.pragma('dart2js:noInline')
  static PollParticipant getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollParticipant>(
          PollParticipant.$_createMessage);
  static PollParticipant? _defaultInstance;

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

  /// Invited by the creator (as opposed to having joined through the link).
  @$pb.TagNumber(2)
  $core.bool get invited => $_getBF(1);
  @$pb.TagNumber(2)
  set invited($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvited() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvited() => $_clearField(2);

  /// Empty until they answer.
  @$pb.TagNumber(3)
  $pb.PbList<SlotAnswer> get answers => $_getList(2);

  @$pb.TagNumber(4)
  $core.String get comment => $_getSZ(3);
  @$pb.TagNumber(4)
  set comment($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasComment() => $_has(3);
  @$pb.TagNumber(4)
  void clearComment() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get answeredAt => $_getN(4);
  @$pb.TagNumber(5)
  set answeredAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAnsweredAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearAnsweredAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureAnsweredAt() => $_ensure(4);
}

class Poll extends $pb.GeneratedMessage {
  factory Poll({
    $core.String? id,
    $core.String? shortId,
    $core.String? title,
    $core.String? description,
    $0.UserSummary? creator,
    $core.String? timeZone,
    $core.Iterable<PollSlot>? slots,
    PollStatus? status,
    $core.bool? openToFriends,
    $1.Timestamp? deadline,
    $core.Iterable<PollParticipant>? participants,
    $core.int? participantCount,
    $core.int? answeredCount,
    $core.String? bestSlotId,
    $core.String? finalSlotId,
    $core.String? planId,
    $core.bool? mine,
    $core.bool? answeredByMe,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Poll._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (creator != null) result.creator = creator;
    if (timeZone != null) result.timeZone = timeZone;
    if (slots != null) result.slots.addAll(slots);
    if (status != null) result.status = status;
    if (openToFriends != null) result.openToFriends = openToFriends;
    if (deadline != null) result.deadline = deadline;
    if (participants != null) result.participants.addAll(participants);
    if (participantCount != null) result.participantCount = participantCount;
    if (answeredCount != null) result.answeredCount = answeredCount;
    if (bestSlotId != null) result.bestSlotId = bestSlotId;
    if (finalSlotId != null) result.finalSlotId = finalSlotId;
    if (planId != null) result.planId = planId;
    if (mine != null) result.mine = mine;
    if (answeredByMe != null) result.answeredByMe = answeredByMe;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Poll._();

  factory Poll.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromBuffer(data, registry);
  factory Poll.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Poll',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Poll.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'creator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'timeZone')
    ..pPM<PollSlot>(7, _omitFieldNames ? '' : 'slots',
        subBuilder: PollSlot.$_createMessage)
    ..aE<PollStatus>(8, _omitFieldNames ? '' : 'status',
        enumValues: PollStatus.values)
    ..aOB(9, _omitFieldNames ? '' : 'openToFriends')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'deadline',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<PollParticipant>(11, _omitFieldNames ? '' : 'participants',
        subBuilder: PollParticipant.$_createMessage)
    ..aI(12, _omitFieldNames ? '' : 'participantCount')
    ..aI(13, _omitFieldNames ? '' : 'answeredCount')
    ..aOS(14, _omitFieldNames ? '' : 'bestSlotId')
    ..aOS(15, _omitFieldNames ? '' : 'finalSlotId')
    ..aOS(16, _omitFieldNames ? '' : 'planId')
    ..aOB(17, _omitFieldNames ? '' : 'mine')
    ..aOB(18, _omitFieldNames ? '' : 'answeredByMe')
    ..aOM<$1.Timestamp>(19, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(20, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll copyWith(void Function(Poll) updates) =>
      super.copyWith((message) => updates(message as Poll)) as Poll;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Poll() / Poll.new instead')
  static Poll create() => Poll._();
  static $pb.GeneratedMessage $_createMessage() => Poll._();
  @$core.override
  Poll createEmptyInstance() => Poll._();
  @$core.pragma('dart2js:noInline')
  static Poll getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Poll>(Poll.$_createMessage);
  static Poll? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The link: /plans/polls/<short_id>.
  @$pb.TagNumber(2)
  $core.String get shortId => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortId() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.UserSummary get creator => $_getN(4);
  @$pb.TagNumber(5)
  set creator($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreator() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreator() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureCreator() => $_ensure(4);

  /// Time zone the dates were written in.
  @$pb.TagNumber(6)
  $core.String get timeZone => $_getSZ(5);
  @$pb.TagNumber(6)
  set timeZone($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTimeZone() => $_has(5);
  @$pb.TagNumber(6)
  void clearTimeZone() => $_clearField(6);

  /// In chronological order.
  @$pb.TagNumber(7)
  $pb.PbList<PollSlot> get slots => $_getList(6);

  @$pb.TagNumber(8)
  PollStatus get status => $_getN(7);
  @$pb.TagNumber(8)
  set status(PollStatus value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasStatus() => $_has(7);
  @$pb.TagNumber(8)
  void clearStatus() => $_clearField(8);

  /// Any friend of the creator with the link may answer.
  @$pb.TagNumber(9)
  $core.bool get openToFriends => $_getBF(8);
  @$pb.TagNumber(9)
  set openToFriends($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasOpenToFriends() => $_has(8);
  @$pb.TagNumber(9)
  void clearOpenToFriends() => $_clearField(9);

  /// The poll closes by itself at this time; unset = no deadline.
  @$pb.TagNumber(10)
  $1.Timestamp get deadline => $_getN(9);
  @$pb.TagNumber(10)
  set deadline($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasDeadline() => $_has(9);
  @$pb.TagNumber(10)
  void clearDeadline() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureDeadline() => $_ensure(9);

  /// Everyone invited or who answered, creator included (GetPoll and RPCs
  /// returning one poll; empty in lists).
  @$pb.TagNumber(11)
  $pb.PbList<PollParticipant> get participants => $_getList(10);

  @$pb.TagNumber(12)
  $core.int get participantCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set participantCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasParticipantCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearParticipantCount() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.int get answeredCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set answeredCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasAnsweredCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearAnsweredCount() => $_clearField(13);

  /// The suggestion: most ○, then fewest ×, then the earliest. Empty while
  /// nobody has answered.
  @$pb.TagNumber(14)
  $core.String get bestSlotId => $_getSZ(13);
  @$pb.TagNumber(14)
  set bestSlotId($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasBestSlotId() => $_has(13);
  @$pb.TagNumber(14)
  void clearBestSlotId() => $_clearField(14);

  /// Set once finalized.
  @$pb.TagNumber(15)
  $core.String get finalSlotId => $_getSZ(14);
  @$pb.TagNumber(15)
  set finalSlotId($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasFinalSlotId() => $_has(14);
  @$pb.TagNumber(15)
  void clearFinalSlotId() => $_clearField(15);

  @$pb.TagNumber(16)
  $core.String get planId => $_getSZ(15);
  @$pb.TagNumber(16)
  set planId($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasPlanId() => $_has(15);
  @$pb.TagNumber(16)
  void clearPlanId() => $_clearField(16);

  /// The caller created it.
  @$pb.TagNumber(17)
  $core.bool get mine => $_getBF(16);
  @$pb.TagNumber(17)
  set mine($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasMine() => $_has(16);
  @$pb.TagNumber(17)
  void clearMine() => $_clearField(17);

  @$pb.TagNumber(18)
  $core.bool get answeredByMe => $_getBF(17);
  @$pb.TagNumber(18)
  set answeredByMe($core.bool value) => $_setBool(17, value);
  @$pb.TagNumber(18)
  $core.bool hasAnsweredByMe() => $_has(17);
  @$pb.TagNumber(18)
  void clearAnsweredByMe() => $_clearField(18);

  @$pb.TagNumber(19)
  $1.Timestamp get createdAt => $_getN(18);
  @$pb.TagNumber(19)
  set createdAt($1.Timestamp value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasCreatedAt() => $_has(18);
  @$pb.TagNumber(19)
  void clearCreatedAt() => $_clearField(19);
  @$pb.TagNumber(19)
  $1.Timestamp ensureCreatedAt() => $_ensure(18);

  @$pb.TagNumber(20)
  $1.Timestamp get updatedAt => $_getN(19);
  @$pb.TagNumber(20)
  set updatedAt($1.Timestamp value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasUpdatedAt() => $_has(19);
  @$pb.TagNumber(20)
  void clearUpdatedAt() => $_clearField(20);
  @$pb.TagNumber(20)
  $1.Timestamp ensureUpdatedAt() => $_ensure(19);
}

class CreatePollRequest extends $pb.GeneratedMessage {
  factory CreatePollRequest({
    $core.String? title,
    $core.String? description,
    $core.Iterable<PollSlotInput>? slots,
    $core.Iterable<$core.String>? inviteeIds,
    $core.bool? openToFriends,
    $1.Timestamp? deadline,
    $core.String? timeZone,
  }) {
    final result = CreatePollRequest._();
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (slots != null) result.slots.addAll(slots);
    if (inviteeIds != null) result.inviteeIds.addAll(inviteeIds);
    if (openToFriends != null) result.openToFriends = openToFriends;
    if (deadline != null) result.deadline = deadline;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  CreatePollRequest._();

  factory CreatePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollRequest()..mergeFromBuffer(data, registry);
  factory CreatePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreatePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPM<PollSlotInput>(3, _omitFieldNames ? '' : 'slots',
        subBuilder: PollSlotInput.$_createMessage)
    ..pPS(4, _omitFieldNames ? '' : 'inviteeIds')
    ..aOB(5, _omitFieldNames ? '' : 'openToFriends')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'deadline',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollRequest copyWith(void Function(CreatePollRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePollRequest))
          as CreatePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePollRequest() / CreatePollRequest.new instead')
  static CreatePollRequest create() => CreatePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePollRequest._();
  @$core.override
  CreatePollRequest createEmptyInstance() => CreatePollRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreatePollRequest>(
          CreatePollRequest.$_createMessage);
  static CreatePollRequest? _defaultInstance;

  /// 1 to 80 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// At most 1000 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// Each candidate once.
  @$pb.TagNumber(3)
  $pb.PbList<PollSlotInput> get slots => $_getList(2);

  /// Friends of the caller.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get inviteeIds => $_getList(3);

  @$pb.TagNumber(5)
  $core.bool get openToFriends => $_getBF(4);
  @$pb.TagNumber(5)
  set openToFriends($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOpenToFriends() => $_has(4);
  @$pb.TagNumber(5)
  void clearOpenToFriends() => $_clearField(5);

  /// Optional; must be in the future.
  @$pb.TagNumber(6)
  $1.Timestamp get deadline => $_getN(5);
  @$pb.TagNumber(6)
  set deadline($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDeadline() => $_has(5);
  @$pb.TagNumber(6)
  void clearDeadline() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDeadline() => $_ensure(5);

  /// Defaults to the caller's.
  @$pb.TagNumber(7)
  $core.String get timeZone => $_getSZ(6);
  @$pb.TagNumber(7)
  set timeZone($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTimeZone() => $_has(6);
  @$pb.TagNumber(7)
  void clearTimeZone() => $_clearField(7);
}

class CreatePollResponse extends $pb.GeneratedMessage {
  factory CreatePollResponse({
    Poll? poll,
  }) {
    final result = CreatePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  CreatePollResponse._();

  factory CreatePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollResponse()..mergeFromBuffer(data, registry);
  factory CreatePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreatePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollResponse copyWith(void Function(CreatePollResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePollResponse))
          as CreatePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePollResponse() / CreatePollResponse.new instead')
  static CreatePollResponse create() => CreatePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePollResponse._();
  @$core.override
  CreatePollResponse createEmptyInstance() => CreatePollResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePollResponse>(
          CreatePollResponse.$_createMessage);
  static CreatePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class GetPollRequest extends $pb.GeneratedMessage {
  factory GetPollRequest({
    $core.String? pollId,
  }) {
    final result = GetPollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  GetPollRequest._();

  factory GetPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPollRequest()..mergeFromBuffer(data, registry);
  factory GetPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPollRequest copyWith(void Function(GetPollRequest) updates) =>
      super.copyWith((message) => updates(message as GetPollRequest))
          as GetPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPollRequest() / GetPollRequest.new instead')
  static GetPollRequest create() => GetPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPollRequest._();
  @$core.override
  GetPollRequest createEmptyInstance() => GetPollRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPollRequest>(
          GetPollRequest.$_createMessage);
  static GetPollRequest? _defaultInstance;

  /// ID or short ID.
  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class GetPollResponse extends $pb.GeneratedMessage {
  factory GetPollResponse({
    Poll? poll,
  }) {
    final result = GetPollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  GetPollResponse._();

  factory GetPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPollResponse()..mergeFromBuffer(data, registry);
  factory GetPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPollResponse copyWith(void Function(GetPollResponse) updates) =>
      super.copyWith((message) => updates(message as GetPollResponse))
          as GetPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPollResponse() / GetPollResponse.new instead')
  static GetPollResponse create() => GetPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPollResponse._();
  @$core.override
  GetPollResponse createEmptyInstance() => GetPollResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPollResponse>(
          GetPollResponse.$_createMessage);
  static GetPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class UpdatePollRequest extends $pb.GeneratedMessage {
  factory UpdatePollRequest({
    $core.String? pollId,
    $core.String? title,
    $core.String? description,
    $core.bool? openToFriends,
    $1.Timestamp? deadline,
    $core.bool? clearDeadline_6,
    $core.Iterable<PollSlotInput>? addSlots,
    $core.Iterable<$core.String>? removeSlotIds,
  }) {
    final result = UpdatePollRequest._();
    if (pollId != null) result.pollId = pollId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (openToFriends != null) result.openToFriends = openToFriends;
    if (deadline != null) result.deadline = deadline;
    if (clearDeadline_6 != null) result.clearDeadline_6 = clearDeadline_6;
    if (addSlots != null) result.addSlots.addAll(addSlots);
    if (removeSlotIds != null) result.removeSlotIds.addAll(removeSlotIds);
    return result;
  }

  UpdatePollRequest._();

  factory UpdatePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePollRequest()..mergeFromBuffer(data, registry);
  factory UpdatePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOB(4, _omitFieldNames ? '' : 'openToFriends')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'deadline',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'clearDeadline')
    ..pPM<PollSlotInput>(7, _omitFieldNames ? '' : 'addSlots',
        subBuilder: PollSlotInput.$_createMessage)
    ..pPS(8, _omitFieldNames ? '' : 'removeSlotIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePollRequest copyWith(void Function(UpdatePollRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePollRequest))
          as UpdatePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePollRequest() / UpdatePollRequest.new instead')
  static UpdatePollRequest create() => UpdatePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePollRequest._();
  @$core.override
  UpdatePollRequest createEmptyInstance() => UpdatePollRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdatePollRequest>(
          UpdatePollRequest.$_createMessage);
  static UpdatePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get openToFriends => $_getBF(3);
  @$pb.TagNumber(4)
  set openToFriends($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasOpenToFriends() => $_has(3);
  @$pb.TagNumber(4)
  void clearOpenToFriends() => $_clearField(4);

  /// When set, replaces the deadline.
  @$pb.TagNumber(5)
  $1.Timestamp get deadline => $_getN(4);
  @$pb.TagNumber(5)
  set deadline($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasDeadline() => $_has(4);
  @$pb.TagNumber(5)
  void clearDeadline() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureDeadline() => $_ensure(4);

  /// Removes the deadline (wins over `deadline`).
  @$pb.TagNumber(6)
  $core.bool get clearDeadline_6 => $_getBF(5);
  @$pb.TagNumber(6)
  set clearDeadline_6($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasClearDeadline_6() => $_has(5);
  @$pb.TagNumber(6)
  void clearClearDeadline_6() => $_clearField(6);

  @$pb.TagNumber(7)
  $pb.PbList<PollSlotInput> get addSlots => $_getList(6);

  @$pb.TagNumber(8)
  $pb.PbList<$core.String> get removeSlotIds => $_getList(7);
}

class UpdatePollResponse extends $pb.GeneratedMessage {
  factory UpdatePollResponse({
    Poll? poll,
  }) {
    final result = UpdatePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  UpdatePollResponse._();

  factory UpdatePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePollResponse()..mergeFromBuffer(data, registry);
  factory UpdatePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePollResponse copyWith(void Function(UpdatePollResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePollResponse))
          as UpdatePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePollResponse() / UpdatePollResponse.new instead')
  static UpdatePollResponse create() => UpdatePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePollResponse._();
  @$core.override
  UpdatePollResponse createEmptyInstance() => UpdatePollResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePollResponse>(
          UpdatePollResponse.$_createMessage);
  static UpdatePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class ListPollsRequest extends $pb.GeneratedMessage {
  factory ListPollsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPollsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPollsRequest._();

  factory ListPollsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsRequest()..mergeFromBuffer(data, registry);
  factory ListPollsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListPollsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsRequest copyWith(void Function(ListPollsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPollsRequest))
          as ListPollsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPollsRequest() / ListPollsRequest.new instead')
  static ListPollsRequest create() => ListPollsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPollsRequest._();
  @$core.override
  ListPollsRequest createEmptyInstance() => ListPollsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPollsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPollsRequest>(
          ListPollsRequest.$_createMessage);
  static ListPollsRequest? _defaultInstance;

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

class ListPollsResponse extends $pb.GeneratedMessage {
  factory ListPollsResponse({
    $core.Iterable<Poll>? polls,
    $0.PageInfo? page,
  }) {
    final result = ListPollsResponse._();
    if (polls != null) result.polls.addAll(polls);
    if (page != null) result.page = page;
    return result;
  }

  ListPollsResponse._();

  factory ListPollsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsResponse()..mergeFromBuffer(data, registry);
  factory ListPollsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListPollsResponse.$_createMessage)
    ..pPM<Poll>(1, _omitFieldNames ? '' : 'polls',
        subBuilder: Poll.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsResponse copyWith(void Function(ListPollsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPollsResponse))
          as ListPollsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPollsResponse() / ListPollsResponse.new instead')
  static ListPollsResponse create() => ListPollsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPollsResponse._();
  @$core.override
  ListPollsResponse createEmptyInstance() => ListPollsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPollsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPollsResponse>(
          ListPollsResponse.$_createMessage);
  static ListPollsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Poll> get polls => $_getList(0);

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

class InviteToPollRequest extends $pb.GeneratedMessage {
  factory InviteToPollRequest({
    $core.String? pollId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToPollRequest._();
    if (pollId != null) result.pollId = pollId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToPollRequest._();

  factory InviteToPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPollRequest()..mergeFromBuffer(data, registry);
  factory InviteToPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteToPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPollRequest copyWith(void Function(InviteToPollRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToPollRequest))
          as InviteToPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use InviteToPollRequest() / InviteToPollRequest.new instead')
  static InviteToPollRequest create() => InviteToPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPollRequest._();
  @$core.override
  InviteToPollRequest createEmptyInstance() => InviteToPollRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToPollRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPollRequest>(
          InviteToPollRequest.$_createMessage);
  static InviteToPollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToPollResponse extends $pb.GeneratedMessage {
  factory InviteToPollResponse({
    Poll? poll,
    $core.int? invitedCount,
  }) {
    final result = InviteToPollResponse._();
    if (poll != null) result.poll = poll;
    if (invitedCount != null) result.invitedCount = invitedCount;
    return result;
  }

  InviteToPollResponse._();

  factory InviteToPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPollResponse()..mergeFromBuffer(data, registry);
  factory InviteToPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteToPollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'invitedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPollResponse copyWith(void Function(InviteToPollResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToPollResponse))
          as InviteToPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToPollResponse() / InviteToPollResponse.new instead')
  static InviteToPollResponse create() => InviteToPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPollResponse._();
  @$core.override
  InviteToPollResponse createEmptyInstance() => InviteToPollResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToPollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPollResponse>(
          InviteToPollResponse.$_createMessage);
  static InviteToPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get invitedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set invitedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedCount() => $_clearField(2);
}

class AnswerPollRequest extends $pb.GeneratedMessage {
  factory AnswerPollRequest({
    $core.String? pollId,
    $core.Iterable<SlotAnswer>? answers,
    $core.String? comment,
  }) {
    final result = AnswerPollRequest._();
    if (pollId != null) result.pollId = pollId;
    if (answers != null) result.answers.addAll(answers);
    if (comment != null) result.comment = comment;
    return result;
  }

  AnswerPollRequest._();

  factory AnswerPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPollRequest()..mergeFromBuffer(data, registry);
  factory AnswerPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerPollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AnswerPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..pPM<SlotAnswer>(2, _omitFieldNames ? '' : 'answers',
        subBuilder: SlotAnswer.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'comment')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPollRequest copyWith(void Function(AnswerPollRequest) updates) =>
      super.copyWith((message) => updates(message as AnswerPollRequest))
          as AnswerPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnswerPollRequest() / AnswerPollRequest.new instead')
  static AnswerPollRequest create() => AnswerPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => AnswerPollRequest._();
  @$core.override
  AnswerPollRequest createEmptyInstance() => AnswerPollRequest._();
  @$core.pragma('dart2js:noInline')
  static AnswerPollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AnswerPollRequest>(
          AnswerPollRequest.$_createMessage);
  static AnswerPollRequest? _defaultInstance;

  /// ID or short ID.
  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  /// Slots left out count as not answered.
  @$pb.TagNumber(2)
  $pb.PbList<SlotAnswer> get answers => $_getList(1);

  /// At most 140 characters.
  @$pb.TagNumber(3)
  $core.String get comment => $_getSZ(2);
  @$pb.TagNumber(3)
  set comment($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasComment() => $_has(2);
  @$pb.TagNumber(3)
  void clearComment() => $_clearField(3);
}

class AnswerPollResponse extends $pb.GeneratedMessage {
  factory AnswerPollResponse({
    Poll? poll,
  }) {
    final result = AnswerPollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  AnswerPollResponse._();

  factory AnswerPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPollResponse()..mergeFromBuffer(data, registry);
  factory AnswerPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerPollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AnswerPollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPollResponse copyWith(void Function(AnswerPollResponse) updates) =>
      super.copyWith((message) => updates(message as AnswerPollResponse))
          as AnswerPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnswerPollResponse() / AnswerPollResponse.new instead')
  static AnswerPollResponse create() => AnswerPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => AnswerPollResponse._();
  @$core.override
  AnswerPollResponse createEmptyInstance() => AnswerPollResponse._();
  @$core.pragma('dart2js:noInline')
  static AnswerPollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnswerPollResponse>(
          AnswerPollResponse.$_createMessage);
  static AnswerPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class ClosePollRequest extends $pb.GeneratedMessage {
  factory ClosePollRequest({
    $core.String? pollId,
  }) {
    final result = ClosePollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  ClosePollRequest._();

  factory ClosePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollRequest()..mergeFromBuffer(data, registry);
  factory ClosePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ClosePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollRequest copyWith(void Function(ClosePollRequest) updates) =>
      super.copyWith((message) => updates(message as ClosePollRequest))
          as ClosePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClosePollRequest() / ClosePollRequest.new instead')
  static ClosePollRequest create() => ClosePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClosePollRequest._();
  @$core.override
  ClosePollRequest createEmptyInstance() => ClosePollRequest._();
  @$core.pragma('dart2js:noInline')
  static ClosePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ClosePollRequest>(
          ClosePollRequest.$_createMessage);
  static ClosePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class ClosePollResponse extends $pb.GeneratedMessage {
  factory ClosePollResponse({
    Poll? poll,
  }) {
    final result = ClosePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  ClosePollResponse._();

  factory ClosePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollResponse()..mergeFromBuffer(data, registry);
  factory ClosePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ClosePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollResponse copyWith(void Function(ClosePollResponse) updates) =>
      super.copyWith((message) => updates(message as ClosePollResponse))
          as ClosePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClosePollResponse() / ClosePollResponse.new instead')
  static ClosePollResponse create() => ClosePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClosePollResponse._();
  @$core.override
  ClosePollResponse createEmptyInstance() => ClosePollResponse._();
  @$core.pragma('dart2js:noInline')
  static ClosePollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ClosePollResponse>(
          ClosePollResponse.$_createMessage);
  static ClosePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class ReopenPollRequest extends $pb.GeneratedMessage {
  factory ReopenPollRequest({
    $core.String? pollId,
  }) {
    final result = ReopenPollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  ReopenPollRequest._();

  factory ReopenPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenPollRequest()..mergeFromBuffer(data, registry);
  factory ReopenPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReopenPollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ReopenPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenPollRequest copyWith(void Function(ReopenPollRequest) updates) =>
      super.copyWith((message) => updates(message as ReopenPollRequest))
          as ReopenPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReopenPollRequest() / ReopenPollRequest.new instead')
  static ReopenPollRequest create() => ReopenPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReopenPollRequest._();
  @$core.override
  ReopenPollRequest createEmptyInstance() => ReopenPollRequest._();
  @$core.pragma('dart2js:noInline')
  static ReopenPollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReopenPollRequest>(
          ReopenPollRequest.$_createMessage);
  static ReopenPollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class ReopenPollResponse extends $pb.GeneratedMessage {
  factory ReopenPollResponse({
    Poll? poll,
  }) {
    final result = ReopenPollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  ReopenPollResponse._();

  factory ReopenPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenPollResponse()..mergeFromBuffer(data, registry);
  factory ReopenPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReopenPollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ReopenPollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenPollResponse copyWith(void Function(ReopenPollResponse) updates) =>
      super.copyWith((message) => updates(message as ReopenPollResponse))
          as ReopenPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReopenPollResponse() / ReopenPollResponse.new instead')
  static ReopenPollResponse create() => ReopenPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReopenPollResponse._();
  @$core.override
  ReopenPollResponse createEmptyInstance() => ReopenPollResponse._();
  @$core.pragma('dart2js:noInline')
  static ReopenPollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReopenPollResponse>(
          ReopenPollResponse.$_createMessage);
  static ReopenPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class FinalizePollRequest extends $pb.GeneratedMessage {
  factory FinalizePollRequest({
    $core.String? pollId,
    $core.String? slotId,
    $core.String? emoji,
    PlanPlace? place,
    $core.String? description,
  }) {
    final result = FinalizePollRequest._();
    if (pollId != null) result.pollId = pollId;
    if (slotId != null) result.slotId = slotId;
    if (emoji != null) result.emoji = emoji;
    if (place != null) result.place = place;
    if (description != null) result.description = description;
    return result;
  }

  FinalizePollRequest._();

  factory FinalizePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinalizePollRequest()..mergeFromBuffer(data, registry);
  factory FinalizePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinalizePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinalizePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: FinalizePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aOS(2, _omitFieldNames ? '' : 'slotId')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<PlanPlace>(4, _omitFieldNames ? '' : 'place',
        subBuilder: PlanPlace.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'description')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinalizePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinalizePollRequest copyWith(void Function(FinalizePollRequest) updates) =>
      super.copyWith((message) => updates(message as FinalizePollRequest))
          as FinalizePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use FinalizePollRequest() / FinalizePollRequest.new instead')
  static FinalizePollRequest create() => FinalizePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => FinalizePollRequest._();
  @$core.override
  FinalizePollRequest createEmptyInstance() => FinalizePollRequest._();
  @$core.pragma('dart2js:noInline')
  static FinalizePollRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinalizePollRequest>(
          FinalizePollRequest.$_createMessage);
  static FinalizePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  /// Empty: the suggested slot.
  @$pb.TagNumber(2)
  $core.String get slotId => $_getSZ(1);
  @$pb.TagNumber(2)
  set slotId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSlotId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSlotId() => $_clearField(2);

  /// Optional details for the plan; its title is the poll's.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  PlanPlace get place => $_getN(3);
  @$pb.TagNumber(4)
  set place(PlanPlace value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPlace() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlace() => $_clearField(4);
  @$pb.TagNumber(4)
  PlanPlace ensurePlace() => $_ensure(3);

  /// Empty: the poll's description.
  @$pb.TagNumber(5)
  $core.String get description => $_getSZ(4);
  @$pb.TagNumber(5)
  set description($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDescription() => $_has(4);
  @$pb.TagNumber(5)
  void clearDescription() => $_clearField(5);
}

class FinalizePollResponse extends $pb.GeneratedMessage {
  factory FinalizePollResponse({
    Poll? poll,
    Plan? plan,
  }) {
    final result = FinalizePollResponse._();
    if (poll != null) result.poll = poll;
    if (plan != null) result.plan = plan;
    return result;
  }

  FinalizePollResponse._();

  factory FinalizePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinalizePollResponse()..mergeFromBuffer(data, registry);
  factory FinalizePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FinalizePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FinalizePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: FinalizePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..aOM<Plan>(2, _omitFieldNames ? '' : 'plan',
        subBuilder: Plan.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinalizePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FinalizePollResponse copyWith(void Function(FinalizePollResponse) updates) =>
      super.copyWith((message) => updates(message as FinalizePollResponse))
          as FinalizePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FinalizePollResponse() / FinalizePollResponse.new instead')
  static FinalizePollResponse create() => FinalizePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => FinalizePollResponse._();
  @$core.override
  FinalizePollResponse createEmptyInstance() => FinalizePollResponse._();
  @$core.pragma('dart2js:noInline')
  static FinalizePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FinalizePollResponse>(
          FinalizePollResponse.$_createMessage);
  static FinalizePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);

  @$pb.TagNumber(2)
  Plan get plan => $_getN(1);
  @$pb.TagNumber(2)
  set plan(Plan value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPlan() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlan() => $_clearField(2);
  @$pb.TagNumber(2)
  Plan ensurePlan() => $_ensure(1);
}

class DeletePollRequest extends $pb.GeneratedMessage {
  factory DeletePollRequest({
    $core.String? pollId,
  }) {
    final result = DeletePollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  DeletePollRequest._();

  factory DeletePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePollRequest()..mergeFromBuffer(data, registry);
  factory DeletePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: DeletePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePollRequest copyWith(void Function(DeletePollRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePollRequest))
          as DeletePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeletePollRequest() / DeletePollRequest.new instead')
  static DeletePollRequest create() => DeletePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePollRequest._();
  @$core.override
  DeletePollRequest createEmptyInstance() => DeletePollRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeletePollRequest>(
          DeletePollRequest.$_createMessage);
  static DeletePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class DeletePollResponse extends $pb.GeneratedMessage {
  factory DeletePollResponse() => DeletePollResponse._();

  DeletePollResponse._();

  factory DeletePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePollResponse()..mergeFromBuffer(data, registry);
  factory DeletePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: DeletePollResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePollResponse copyWith(void Function(DeletePollResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePollResponse))
          as DeletePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeletePollResponse() / DeletePollResponse.new instead')
  static DeletePollResponse create() => DeletePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePollResponse._();
  @$core.override
  DeletePollResponse createEmptyInstance() => DeletePollResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePollResponse>(
          DeletePollResponse.$_createMessage);
  static DeletePollResponse? _defaultInstance;
}

class LeavePollRequest extends $pb.GeneratedMessage {
  factory LeavePollRequest({
    $core.String? pollId,
  }) {
    final result = LeavePollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  LeavePollRequest._();

  factory LeavePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePollRequest()..mergeFromBuffer(data, registry);
  factory LeavePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: LeavePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePollRequest copyWith(void Function(LeavePollRequest) updates) =>
      super.copyWith((message) => updates(message as LeavePollRequest))
          as LeavePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePollRequest() / LeavePollRequest.new instead')
  static LeavePollRequest create() => LeavePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeavePollRequest._();
  @$core.override
  LeavePollRequest createEmptyInstance() => LeavePollRequest._();
  @$core.pragma('dart2js:noInline')
  static LeavePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeavePollRequest>(
          LeavePollRequest.$_createMessage);
  static LeavePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class LeavePollResponse extends $pb.GeneratedMessage {
  factory LeavePollResponse() => LeavePollResponse._();

  LeavePollResponse._();

  factory LeavePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePollResponse()..mergeFromBuffer(data, registry);
  factory LeavePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: LeavePollResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePollResponse copyWith(void Function(LeavePollResponse) updates) =>
      super.copyWith((message) => updates(message as LeavePollResponse))
          as LeavePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePollResponse() / LeavePollResponse.new instead')
  static LeavePollResponse create() => LeavePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeavePollResponse._();
  @$core.override
  LeavePollResponse createEmptyInstance() => LeavePollResponse._();
  @$core.pragma('dart2js:noInline')
  static LeavePollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeavePollResponse>(
          LeavePollResponse.$_createMessage);
  static LeavePollResponse? _defaultInstance;
}

class RemovePollParticipantRequest extends $pb.GeneratedMessage {
  factory RemovePollParticipantRequest({
    $core.String? pollId,
    $core.String? userId,
  }) {
    final result = RemovePollParticipantRequest._();
    if (pollId != null) result.pollId = pollId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemovePollParticipantRequest._();

  factory RemovePollParticipantRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePollParticipantRequest()..mergeFromBuffer(data, registry);
  factory RemovePollParticipantRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePollParticipantRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePollParticipantRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemovePollParticipantRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePollParticipantRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePollParticipantRequest copyWith(
          void Function(RemovePollParticipantRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemovePollParticipantRequest))
          as RemovePollParticipantRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePollParticipantRequest() / RemovePollParticipantRequest.new instead')
  static RemovePollParticipantRequest create() =>
      RemovePollParticipantRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePollParticipantRequest._();
  @$core.override
  RemovePollParticipantRequest createEmptyInstance() =>
      RemovePollParticipantRequest._();
  @$core.pragma('dart2js:noInline')
  static RemovePollParticipantRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePollParticipantRequest>(
          RemovePollParticipantRequest.$_createMessage);
  static RemovePollParticipantRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemovePollParticipantResponse extends $pb.GeneratedMessage {
  factory RemovePollParticipantResponse({
    Poll? poll,
  }) {
    final result = RemovePollParticipantResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  RemovePollParticipantResponse._();

  factory RemovePollParticipantResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePollParticipantResponse()..mergeFromBuffer(data, registry);
  factory RemovePollParticipantResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePollParticipantResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePollParticipantResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemovePollParticipantResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePollParticipantResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePollParticipantResponse copyWith(
          void Function(RemovePollParticipantResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemovePollParticipantResponse))
          as RemovePollParticipantResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePollParticipantResponse() / RemovePollParticipantResponse.new instead')
  static RemovePollParticipantResponse create() =>
      RemovePollParticipantResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePollParticipantResponse._();
  @$core.override
  RemovePollParticipantResponse createEmptyInstance() =>
      RemovePollParticipantResponse._();
  @$core.pragma('dart2js:noInline')
  static RemovePollParticipantResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePollParticipantResponse>(
          RemovePollParticipantResponse.$_createMessage);
  static RemovePollParticipantResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class RemindPollParticipantsRequest extends $pb.GeneratedMessage {
  factory RemindPollParticipantsRequest({
    $core.String? pollId,
  }) {
    final result = RemindPollParticipantsRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  RemindPollParticipantsRequest._();

  factory RemindPollParticipantsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemindPollParticipantsRequest()..mergeFromBuffer(data, registry);
  factory RemindPollParticipantsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemindPollParticipantsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemindPollParticipantsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemindPollParticipantsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemindPollParticipantsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemindPollParticipantsRequest copyWith(
          void Function(RemindPollParticipantsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemindPollParticipantsRequest))
          as RemindPollParticipantsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemindPollParticipantsRequest() / RemindPollParticipantsRequest.new instead')
  static RemindPollParticipantsRequest create() =>
      RemindPollParticipantsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemindPollParticipantsRequest._();
  @$core.override
  RemindPollParticipantsRequest createEmptyInstance() =>
      RemindPollParticipantsRequest._();
  @$core.pragma('dart2js:noInline')
  static RemindPollParticipantsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemindPollParticipantsRequest>(
          RemindPollParticipantsRequest.$_createMessage);
  static RemindPollParticipantsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class RemindPollParticipantsResponse extends $pb.GeneratedMessage {
  factory RemindPollParticipantsResponse({
    $core.int? remindedCount,
  }) {
    final result = RemindPollParticipantsResponse._();
    if (remindedCount != null) result.remindedCount = remindedCount;
    return result;
  }

  RemindPollParticipantsResponse._();

  factory RemindPollParticipantsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemindPollParticipantsResponse()..mergeFromBuffer(data, registry);
  factory RemindPollParticipantsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemindPollParticipantsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemindPollParticipantsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RemindPollParticipantsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'remindedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemindPollParticipantsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemindPollParticipantsResponse copyWith(
          void Function(RemindPollParticipantsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemindPollParticipantsResponse))
          as RemindPollParticipantsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemindPollParticipantsResponse() / RemindPollParticipantsResponse.new instead')
  static RemindPollParticipantsResponse create() =>
      RemindPollParticipantsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemindPollParticipantsResponse._();
  @$core.override
  RemindPollParticipantsResponse createEmptyInstance() =>
      RemindPollParticipantsResponse._();
  @$core.pragma('dart2js:noInline')
  static RemindPollParticipantsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemindPollParticipantsResponse>(
          RemindPollParticipantsResponse.$_createMessage);
  static RemindPollParticipantsResponse? _defaultInstance;

  /// How many people were reminded.
  @$pb.TagNumber(1)
  $core.int get remindedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set remindedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRemindedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearRemindedCount() => $_clearField(1);
}

class Countdown extends $pb.GeneratedMessage {
  factory Countdown({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? title,
    $core.String? emoji,
    $core.String? date,
    $core.bool? repeatsYearly,
    $core.String? nextDate,
    $core.int? daysLeft,
    $1.Timestamp? createdAt,
    CountdownSharing? sharing,
    $core.Iterable<$0.UserSummary>? sharedWith,
  }) {
    final result = Countdown._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (date != null) result.date = date;
    if (repeatsYearly != null) result.repeatsYearly = repeatsYearly;
    if (nextDate != null) result.nextDate = nextDate;
    if (daysLeft != null) result.daysLeft = daysLeft;
    if (createdAt != null) result.createdAt = createdAt;
    if (sharing != null) result.sharing = sharing;
    if (sharedWith != null) result.sharedWith.addAll(sharedWith);
    return result;
  }

  Countdown._();

  factory Countdown.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Countdown()..mergeFromBuffer(data, registry);
  factory Countdown.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Countdown()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Countdown',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Countdown.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aOS(5, _omitFieldNames ? '' : 'date')
    ..aOB(6, _omitFieldNames ? '' : 'repeatsYearly')
    ..aOS(7, _omitFieldNames ? '' : 'nextDate')
    ..aI(8, _omitFieldNames ? '' : 'daysLeft')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<CountdownSharing>(10, _omitFieldNames ? '' : 'sharing',
        enumValues: CountdownSharing.values)
    ..pPM<$0.UserSummary>(11, _omitFieldNames ? '' : 'sharedWith',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Countdown clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Countdown copyWith(void Function(Countdown) updates) =>
      super.copyWith((message) => updates(message as Countdown)) as Countdown;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Countdown() / Countdown.new instead')
  static Countdown create() => Countdown._();
  static $pb.GeneratedMessage $_createMessage() => Countdown._();
  @$core.override
  Countdown createEmptyInstance() => Countdown._();
  @$core.pragma('dart2js:noInline')
  static Countdown getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Countdown>(Countdown.$_createMessage);
  static Countdown? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  /// The day counted down to, as written.
  @$pb.TagNumber(5)
  $core.String get date => $_getSZ(4);
  @$pb.TagNumber(5)
  set date($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDate() => $_has(4);
  @$pb.TagNumber(5)
  void clearDate() => $_clearField(5);

  /// Comes back every year (the next occurrence is `next_date`).
  @$pb.TagNumber(6)
  $core.bool get repeatsYearly => $_getBF(5);
  @$pb.TagNumber(6)
  set repeatsYearly($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRepeatsYearly() => $_has(5);
  @$pb.TagNumber(6)
  void clearRepeatsYearly() => $_clearField(6);

  /// The occurrence being counted down to: `date`, or its next anniversary.
  @$pb.TagNumber(7)
  $core.String get nextDate => $_getSZ(6);
  @$pb.TagNumber(7)
  set nextDate($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasNextDate() => $_has(6);
  @$pb.TagNumber(7)
  void clearNextDate() => $_clearField(7);

  /// Days until `next_date` in the owner's time zone: 0 on the day, negative
  /// once a one-off day has passed.
  @$pb.TagNumber(8)
  $core.int get daysLeft => $_getIZ(7);
  @$pb.TagNumber(8)
  set daysLeft($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDaysLeft() => $_has(7);
  @$pb.TagNumber(8)
  void clearDaysLeft() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get createdAt => $_getN(8);
  @$pb.TagNumber(9)
  set createdAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureCreatedAt() => $_ensure(8);

  /// Only filled for the owner.
  @$pb.TagNumber(10)
  CountdownSharing get sharing => $_getN(9);
  @$pb.TagNumber(10)
  set sharing(CountdownSharing value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasSharing() => $_has(9);
  @$pb.TagNumber(10)
  void clearSharing() => $_clearField(10);

  @$pb.TagNumber(11)
  $pb.PbList<$0.UserSummary> get sharedWith => $_getList(10);
}

class CreateCountdownRequest extends $pb.GeneratedMessage {
  factory CreateCountdownRequest({
    $core.String? title,
    $core.String? emoji,
    $core.String? date,
    $core.bool? repeatsYearly,
    CountdownSharing? sharing,
    $core.Iterable<$core.String>? sharedWithIds,
  }) {
    final result = CreateCountdownRequest._();
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (date != null) result.date = date;
    if (repeatsYearly != null) result.repeatsYearly = repeatsYearly;
    if (sharing != null) result.sharing = sharing;
    if (sharedWithIds != null) result.sharedWithIds.addAll(sharedWithIds);
    return result;
  }

  CreateCountdownRequest._();

  factory CreateCountdownRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCountdownRequest()..mergeFromBuffer(data, registry);
  factory CreateCountdownRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCountdownRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCountdownRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreateCountdownRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOS(3, _omitFieldNames ? '' : 'date')
    ..aOB(4, _omitFieldNames ? '' : 'repeatsYearly')
    ..aE<CountdownSharing>(5, _omitFieldNames ? '' : 'sharing',
        enumValues: CountdownSharing.values)
    ..pPS(6, _omitFieldNames ? '' : 'sharedWithIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCountdownRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCountdownRequest copyWith(
          void Function(CreateCountdownRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCountdownRequest))
          as CreateCountdownRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCountdownRequest() / CreateCountdownRequest.new instead')
  static CreateCountdownRequest create() => CreateCountdownRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCountdownRequest._();
  @$core.override
  CreateCountdownRequest createEmptyInstance() => CreateCountdownRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCountdownRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCountdownRequest>(
          CreateCountdownRequest.$_createMessage);
  static CreateCountdownRequest? _defaultInstance;

  /// 1 to 60 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// YYYY-MM-DD.
  @$pb.TagNumber(3)
  $core.String get date => $_getSZ(2);
  @$pb.TagNumber(3)
  set date($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get repeatsYearly => $_getBF(3);
  @$pb.TagNumber(4)
  set repeatsYearly($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRepeatsYearly() => $_has(3);
  @$pb.TagNumber(4)
  void clearRepeatsYearly() => $_clearField(4);

  /// Unset: private.
  @$pb.TagNumber(5)
  CountdownSharing get sharing => $_getN(4);
  @$pb.TagNumber(5)
  set sharing(CountdownSharing value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSharing() => $_has(4);
  @$pb.TagNumber(5)
  void clearSharing() => $_clearField(5);

  /// 1 to 50 friends, for COUNTDOWN_SHARING_CHOSEN.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get sharedWithIds => $_getList(5);
}

class CreateCountdownResponse extends $pb.GeneratedMessage {
  factory CreateCountdownResponse({
    Countdown? countdown,
  }) {
    final result = CreateCountdownResponse._();
    if (countdown != null) result.countdown = countdown;
    return result;
  }

  CreateCountdownResponse._();

  factory CreateCountdownResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCountdownResponse()..mergeFromBuffer(data, registry);
  factory CreateCountdownResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCountdownResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCountdownResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CreateCountdownResponse.$_createMessage)
    ..aOM<Countdown>(1, _omitFieldNames ? '' : 'countdown',
        subBuilder: Countdown.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCountdownResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCountdownResponse copyWith(
          void Function(CreateCountdownResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCountdownResponse))
          as CreateCountdownResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCountdownResponse() / CreateCountdownResponse.new instead')
  static CreateCountdownResponse create() => CreateCountdownResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCountdownResponse._();
  @$core.override
  CreateCountdownResponse createEmptyInstance() => CreateCountdownResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCountdownResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCountdownResponse>(
          CreateCountdownResponse.$_createMessage);
  static CreateCountdownResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Countdown get countdown => $_getN(0);
  @$pb.TagNumber(1)
  set countdown(Countdown value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdown() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdown() => $_clearField(1);
  @$pb.TagNumber(1)
  Countdown ensureCountdown() => $_ensure(0);
}

class UpdateCountdownRequest extends $pb.GeneratedMessage {
  factory UpdateCountdownRequest({
    $core.String? countdownId,
    $core.String? title,
    $core.String? emoji,
    $core.String? date,
    $core.bool? repeatsYearly,
    CountdownSharing? sharing,
    $core.Iterable<$core.String>? sharedWithIds,
  }) {
    final result = UpdateCountdownRequest._();
    if (countdownId != null) result.countdownId = countdownId;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (date != null) result.date = date;
    if (repeatsYearly != null) result.repeatsYearly = repeatsYearly;
    if (sharing != null) result.sharing = sharing;
    if (sharedWithIds != null) result.sharedWithIds.addAll(sharedWithIds);
    return result;
  }

  UpdateCountdownRequest._();

  factory UpdateCountdownRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCountdownRequest()..mergeFromBuffer(data, registry);
  factory UpdateCountdownRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCountdownRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCountdownRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateCountdownRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'countdownId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOS(4, _omitFieldNames ? '' : 'date')
    ..aOB(5, _omitFieldNames ? '' : 'repeatsYearly')
    ..aE<CountdownSharing>(6, _omitFieldNames ? '' : 'sharing',
        enumValues: CountdownSharing.values)
    ..pPS(7, _omitFieldNames ? '' : 'sharedWithIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCountdownRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCountdownRequest copyWith(
          void Function(UpdateCountdownRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateCountdownRequest))
          as UpdateCountdownRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCountdownRequest() / UpdateCountdownRequest.new instead')
  static UpdateCountdownRequest create() => UpdateCountdownRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCountdownRequest._();
  @$core.override
  UpdateCountdownRequest createEmptyInstance() => UpdateCountdownRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateCountdownRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCountdownRequest>(
          UpdateCountdownRequest.$_createMessage);
  static UpdateCountdownRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get countdownId => $_getSZ(0);
  @$pb.TagNumber(1)
  set countdownId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdownId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdownId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get date => $_getSZ(3);
  @$pb.TagNumber(4)
  set date($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearDate() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get repeatsYearly => $_getBF(4);
  @$pb.TagNumber(5)
  set repeatsYearly($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRepeatsYearly() => $_has(4);
  @$pb.TagNumber(5)
  void clearRepeatsYearly() => $_clearField(5);

  /// When set (not UNSPECIFIED), replaces the sharing together with `shared_with_ids`.
  @$pb.TagNumber(6)
  CountdownSharing get sharing => $_getN(5);
  @$pb.TagNumber(6)
  set sharing(CountdownSharing value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSharing() => $_has(5);
  @$pb.TagNumber(6)
  void clearSharing() => $_clearField(6);

  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get sharedWithIds => $_getList(6);
}

class UpdateCountdownResponse extends $pb.GeneratedMessage {
  factory UpdateCountdownResponse({
    Countdown? countdown,
  }) {
    final result = UpdateCountdownResponse._();
    if (countdown != null) result.countdown = countdown;
    return result;
  }

  UpdateCountdownResponse._();

  factory UpdateCountdownResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCountdownResponse()..mergeFromBuffer(data, registry);
  factory UpdateCountdownResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCountdownResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCountdownResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateCountdownResponse.$_createMessage)
    ..aOM<Countdown>(1, _omitFieldNames ? '' : 'countdown',
        subBuilder: Countdown.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCountdownResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCountdownResponse copyWith(
          void Function(UpdateCountdownResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateCountdownResponse))
          as UpdateCountdownResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCountdownResponse() / UpdateCountdownResponse.new instead')
  static UpdateCountdownResponse create() => UpdateCountdownResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCountdownResponse._();
  @$core.override
  UpdateCountdownResponse createEmptyInstance() => UpdateCountdownResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateCountdownResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCountdownResponse>(
          UpdateCountdownResponse.$_createMessage);
  static UpdateCountdownResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Countdown get countdown => $_getN(0);
  @$pb.TagNumber(1)
  set countdown(Countdown value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdown() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdown() => $_clearField(1);
  @$pb.TagNumber(1)
  Countdown ensureCountdown() => $_ensure(0);
}

class DeleteCountdownRequest extends $pb.GeneratedMessage {
  factory DeleteCountdownRequest({
    $core.String? countdownId,
  }) {
    final result = DeleteCountdownRequest._();
    if (countdownId != null) result.countdownId = countdownId;
    return result;
  }

  DeleteCountdownRequest._();

  factory DeleteCountdownRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCountdownRequest()..mergeFromBuffer(data, registry);
  factory DeleteCountdownRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCountdownRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCountdownRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: DeleteCountdownRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'countdownId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCountdownRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCountdownRequest copyWith(
          void Function(DeleteCountdownRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCountdownRequest))
          as DeleteCountdownRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCountdownRequest() / DeleteCountdownRequest.new instead')
  static DeleteCountdownRequest create() => DeleteCountdownRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCountdownRequest._();
  @$core.override
  DeleteCountdownRequest createEmptyInstance() => DeleteCountdownRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCountdownRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCountdownRequest>(
          DeleteCountdownRequest.$_createMessage);
  static DeleteCountdownRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get countdownId => $_getSZ(0);
  @$pb.TagNumber(1)
  set countdownId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdownId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdownId() => $_clearField(1);
}

class DeleteCountdownResponse extends $pb.GeneratedMessage {
  factory DeleteCountdownResponse() => DeleteCountdownResponse._();

  DeleteCountdownResponse._();

  factory DeleteCountdownResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCountdownResponse()..mergeFromBuffer(data, registry);
  factory DeleteCountdownResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCountdownResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCountdownResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: DeleteCountdownResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCountdownResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCountdownResponse copyWith(
          void Function(DeleteCountdownResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCountdownResponse))
          as DeleteCountdownResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCountdownResponse() / DeleteCountdownResponse.new instead')
  static DeleteCountdownResponse create() => DeleteCountdownResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCountdownResponse._();
  @$core.override
  DeleteCountdownResponse createEmptyInstance() => DeleteCountdownResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCountdownResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCountdownResponse>(
          DeleteCountdownResponse.$_createMessage);
  static DeleteCountdownResponse? _defaultInstance;
}

class GetCountdownRequest extends $pb.GeneratedMessage {
  factory GetCountdownRequest({
    $core.String? countdownId,
  }) {
    final result = GetCountdownRequest._();
    if (countdownId != null) result.countdownId = countdownId;
    return result;
  }

  GetCountdownRequest._();

  factory GetCountdownRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCountdownRequest()..mergeFromBuffer(data, registry);
  factory GetCountdownRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCountdownRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCountdownRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetCountdownRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'countdownId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCountdownRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCountdownRequest copyWith(void Function(GetCountdownRequest) updates) =>
      super.copyWith((message) => updates(message as GetCountdownRequest))
          as GetCountdownRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetCountdownRequest() / GetCountdownRequest.new instead')
  static GetCountdownRequest create() => GetCountdownRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCountdownRequest._();
  @$core.override
  GetCountdownRequest createEmptyInstance() => GetCountdownRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCountdownRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCountdownRequest>(
          GetCountdownRequest.$_createMessage);
  static GetCountdownRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get countdownId => $_getSZ(0);
  @$pb.TagNumber(1)
  set countdownId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdownId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdownId() => $_clearField(1);
}

class GetCountdownResponse extends $pb.GeneratedMessage {
  factory GetCountdownResponse({
    Countdown? countdown,
  }) {
    final result = GetCountdownResponse._();
    if (countdown != null) result.countdown = countdown;
    return result;
  }

  GetCountdownResponse._();

  factory GetCountdownResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCountdownResponse()..mergeFromBuffer(data, registry);
  factory GetCountdownResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCountdownResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCountdownResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetCountdownResponse.$_createMessage)
    ..aOM<Countdown>(1, _omitFieldNames ? '' : 'countdown',
        subBuilder: Countdown.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCountdownResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCountdownResponse copyWith(void Function(GetCountdownResponse) updates) =>
      super.copyWith((message) => updates(message as GetCountdownResponse))
          as GetCountdownResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCountdownResponse() / GetCountdownResponse.new instead')
  static GetCountdownResponse create() => GetCountdownResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCountdownResponse._();
  @$core.override
  GetCountdownResponse createEmptyInstance() => GetCountdownResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCountdownResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCountdownResponse>(
          GetCountdownResponse.$_createMessage);
  static GetCountdownResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Countdown get countdown => $_getN(0);
  @$pb.TagNumber(1)
  set countdown(Countdown value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCountdown() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountdown() => $_clearField(1);
  @$pb.TagNumber(1)
  Countdown ensureCountdown() => $_ensure(0);
}

class ListCountdownsRequest extends $pb.GeneratedMessage {
  factory ListCountdownsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListCountdownsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListCountdownsRequest._();

  factory ListCountdownsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCountdownsRequest()..mergeFromBuffer(data, registry);
  factory ListCountdownsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCountdownsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCountdownsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListCountdownsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCountdownsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCountdownsRequest copyWith(
          void Function(ListCountdownsRequest) updates) =>
      super.copyWith((message) => updates(message as ListCountdownsRequest))
          as ListCountdownsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCountdownsRequest() / ListCountdownsRequest.new instead')
  static ListCountdownsRequest create() => ListCountdownsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCountdownsRequest._();
  @$core.override
  ListCountdownsRequest createEmptyInstance() => ListCountdownsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCountdownsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCountdownsRequest>(
          ListCountdownsRequest.$_createMessage);
  static ListCountdownsRequest? _defaultInstance;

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

class ListCountdownsResponse extends $pb.GeneratedMessage {
  factory ListCountdownsResponse({
    $core.Iterable<Countdown>? countdowns,
    $0.PageInfo? page,
  }) {
    final result = ListCountdownsResponse._();
    if (countdowns != null) result.countdowns.addAll(countdowns);
    if (page != null) result.page = page;
    return result;
  }

  ListCountdownsResponse._();

  factory ListCountdownsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCountdownsResponse()..mergeFromBuffer(data, registry);
  factory ListCountdownsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCountdownsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCountdownsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListCountdownsResponse.$_createMessage)
    ..pPM<Countdown>(1, _omitFieldNames ? '' : 'countdowns',
        subBuilder: Countdown.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCountdownsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCountdownsResponse copyWith(
          void Function(ListCountdownsResponse) updates) =>
      super.copyWith((message) => updates(message as ListCountdownsResponse))
          as ListCountdownsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCountdownsResponse() / ListCountdownsResponse.new instead')
  static ListCountdownsResponse create() => ListCountdownsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCountdownsResponse._();
  @$core.override
  ListCountdownsResponse createEmptyInstance() => ListCountdownsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCountdownsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCountdownsResponse>(
          ListCountdownsResponse.$_createMessage);
  static ListCountdownsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Countdown> get countdowns => $_getList(0);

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

class Milestone extends $pb.GeneratedMessage {
  factory Milestone({
    MilestoneKind? kind,
    $core.int? number,
    $core.String? date,
    $core.int? daysLeft,
    $0.LocalizedText? label,
  }) {
    final result = Milestone._();
    if (kind != null) result.kind = kind;
    if (number != null) result.number = number;
    if (date != null) result.date = date;
    if (daysLeft != null) result.daysLeft = daysLeft;
    if (label != null) result.label = label;
    return result;
  }

  Milestone._();

  factory Milestone.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Milestone()..mergeFromBuffer(data, registry);
  factory Milestone.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Milestone()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Milestone',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Milestone.$_createMessage)
    ..aE<MilestoneKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: MilestoneKind.values)
    ..aI(2, _omitFieldNames ? '' : 'number')
    ..aOS(3, _omitFieldNames ? '' : 'date')
    ..aI(4, _omitFieldNames ? '' : 'daysLeft')
    ..aOM<$0.LocalizedText>(5, _omitFieldNames ? '' : 'label',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Milestone clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Milestone copyWith(void Function(Milestone) updates) =>
      super.copyWith((message) => updates(message as Milestone)) as Milestone;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Milestone() / Milestone.new instead')
  static Milestone create() => Milestone._();
  static $pb.GeneratedMessage $_createMessage() => Milestone._();
  @$core.override
  Milestone createEmptyInstance() => Milestone._();
  @$core.pragma('dart2js:noInline')
  static Milestone getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Milestone>(Milestone.$_createMessage);
  static Milestone? _defaultInstance;

  @$pb.TagNumber(1)
  MilestoneKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(MilestoneKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get number => $_getIZ(1);
  @$pb.TagNumber(2)
  set number($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNumber() => $_has(1);
  @$pb.TagNumber(2)
  void clearNumber() => $_clearField(2);

  /// The day it falls on.
  @$pb.TagNumber(3)
  $core.String get date => $_getSZ(2);
  @$pb.TagNumber(3)
  set date($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearDate() => $_clearField(3);

  /// Days until then, in the caller's time zone.
  @$pb.TagNumber(4)
  $core.int get daysLeft => $_getIZ(3);
  @$pb.TagNumber(4)
  set daysLeft($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDaysLeft() => $_has(3);
  @$pb.TagNumber(4)
  void clearDaysLeft() => $_clearField(4);

  /// "100日記念日", "半年記念日", "2周年".
  @$pb.TagNumber(5)
  $0.LocalizedText get label => $_getN(4);
  @$pb.TagNumber(5)
  set label($0.LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLabel() => $_has(4);
  @$pb.TagNumber(5)
  void clearLabel() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LocalizedText ensureLabel() => $_ensure(4);
}

/// A "days since" counter shared by two people.
class Anniversary extends $pb.GeneratedMessage {
  factory Anniversary({
    $core.String? id,
    AnniversaryKind? kind,
    AnniversaryStatus? status,
    $0.UserSummary? partner,
    $core.String? startDate,
    $core.bool? countStartDay,
    $core.int? days,
    $core.String? title,
    $core.String? emoji,
    $core.bool? invitedByMe,
    $core.bool? showOnProfile,
    $core.bool? partnerShowsOnProfile,
    $core.Iterable<Milestone>? upcoming,
    $1.Timestamp? createdAt,
  }) {
    final result = Anniversary._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (status != null) result.status = status;
    if (partner != null) result.partner = partner;
    if (startDate != null) result.startDate = startDate;
    if (countStartDay != null) result.countStartDay = countStartDay;
    if (days != null) result.days = days;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (invitedByMe != null) result.invitedByMe = invitedByMe;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (partnerShowsOnProfile != null)
      result.partnerShowsOnProfile = partnerShowsOnProfile;
    if (upcoming != null) result.upcoming.addAll(upcoming);
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  Anniversary._();

  factory Anniversary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Anniversary()..mergeFromBuffer(data, registry);
  factory Anniversary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Anniversary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Anniversary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Anniversary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<AnniversaryKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: AnniversaryKind.values)
    ..aE<AnniversaryStatus>(3, _omitFieldNames ? '' : 'status',
        enumValues: AnniversaryStatus.values)
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'partner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'startDate')
    ..aOB(6, _omitFieldNames ? '' : 'countStartDay')
    ..aI(7, _omitFieldNames ? '' : 'days')
    ..aOS(8, _omitFieldNames ? '' : 'title')
    ..aOS(9, _omitFieldNames ? '' : 'emoji')
    ..aOB(10, _omitFieldNames ? '' : 'invitedByMe')
    ..aOB(11, _omitFieldNames ? '' : 'showOnProfile')
    ..aOB(12, _omitFieldNames ? '' : 'partnerShowsOnProfile')
    ..pPM<Milestone>(13, _omitFieldNames ? '' : 'upcoming',
        subBuilder: Milestone.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Anniversary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Anniversary copyWith(void Function(Anniversary) updates) =>
      super.copyWith((message) => updates(message as Anniversary))
          as Anniversary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Anniversary() / Anniversary.new instead')
  static Anniversary create() => Anniversary._();
  static $pb.GeneratedMessage $_createMessage() => Anniversary._();
  @$core.override
  Anniversary createEmptyInstance() => Anniversary._();
  @$core.pragma('dart2js:noInline')
  static Anniversary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Anniversary>(
          Anniversary.$_createMessage);
  static Anniversary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  AnniversaryKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(AnniversaryKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  AnniversaryStatus get status => $_getN(2);
  @$pb.TagNumber(3)
  set status(AnniversaryStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStatus() => $_has(2);
  @$pb.TagNumber(3)
  void clearStatus() => $_clearField(3);

  /// The other person.
  @$pb.TagNumber(4)
  $0.UserSummary get partner => $_getN(3);
  @$pb.TagNumber(4)
  set partner($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPartner() => $_has(3);
  @$pb.TagNumber(4)
  void clearPartner() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensurePartner() => $_ensure(3);

  /// The day it all began.
  @$pb.TagNumber(5)
  $core.String get startDate => $_getSZ(4);
  @$pb.TagNumber(5)
  set startDate($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStartDate() => $_has(4);
  @$pb.TagNumber(5)
  void clearStartDate() => $_clearField(5);

  /// Counting style: true makes the first day "day 1" (1日目), false counts
  /// the days that have passed since.
  @$pb.TagNumber(6)
  $core.bool get countStartDay => $_getBF(5);
  @$pb.TagNumber(6)
  set countStartDay($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCountStartDay() => $_has(5);
  @$pb.TagNumber(6)
  void clearCountStartDay() => $_clearField(6);

  /// The count today, in the caller's time zone.
  @$pb.TagNumber(7)
  $core.int get days => $_getIZ(6);
  @$pb.TagNumber(7)
  set days($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDays() => $_has(6);
  @$pb.TagNumber(7)
  void clearDays() => $_clearField(7);

  /// Optional name and emoji the two gave it.
  @$pb.TagNumber(8)
  $core.String get title => $_getSZ(7);
  @$pb.TagNumber(8)
  set title($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTitle() => $_has(7);
  @$pb.TagNumber(8)
  void clearTitle() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get emoji => $_getSZ(8);
  @$pb.TagNumber(9)
  set emoji($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasEmoji() => $_has(8);
  @$pb.TagNumber(9)
  void clearEmoji() => $_clearField(9);

  /// For a pending invitation: the caller sent it.
  @$pb.TagNumber(10)
  $core.bool get invitedByMe => $_getBF(9);
  @$pb.TagNumber(10)
  set invitedByMe($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasInvitedByMe() => $_has(9);
  @$pb.TagNumber(10)
  void clearInvitedByMe() => $_clearField(10);

  /// The caller's / the partner's choice to show it on their profile. It is
  /// shown on both profiles when both are true (friendship counters are never
  /// shown on profiles).
  @$pb.TagNumber(11)
  $core.bool get showOnProfile => $_getBF(10);
  @$pb.TagNumber(11)
  set showOnProfile($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasShowOnProfile() => $_has(10);
  @$pb.TagNumber(11)
  void clearShowOnProfile() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.bool get partnerShowsOnProfile => $_getBF(11);
  @$pb.TagNumber(12)
  set partnerShowsOnProfile($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasPartnerShowsOnProfile() => $_has(11);
  @$pb.TagNumber(12)
  void clearPartnerShowsOnProfile() => $_clearField(12);

  /// The next few milestones.
  @$pb.TagNumber(13)
  $pb.PbList<Milestone> get upcoming => $_getList(12);

  @$pb.TagNumber(14)
  $1.Timestamp get createdAt => $_getN(13);
  @$pb.TagNumber(14)
  set createdAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCreatedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearCreatedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureCreatedAt() => $_ensure(13);
}

class StartFriendshipCounterRequest extends $pb.GeneratedMessage {
  factory StartFriendshipCounterRequest({
    $core.String? userId,
    $core.String? startDate,
  }) {
    final result = StartFriendshipCounterRequest._();
    if (userId != null) result.userId = userId;
    if (startDate != null) result.startDate = startDate;
    return result;
  }

  StartFriendshipCounterRequest._();

  factory StartFriendshipCounterRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartFriendshipCounterRequest()..mergeFromBuffer(data, registry);
  factory StartFriendshipCounterRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartFriendshipCounterRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartFriendshipCounterRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: StartFriendshipCounterRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartFriendshipCounterRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartFriendshipCounterRequest copyWith(
          void Function(StartFriendshipCounterRequest) updates) =>
      super.copyWith(
              (message) => updates(message as StartFriendshipCounterRequest))
          as StartFriendshipCounterRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartFriendshipCounterRequest() / StartFriendshipCounterRequest.new instead')
  static StartFriendshipCounterRequest create() =>
      StartFriendshipCounterRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      StartFriendshipCounterRequest._();
  @$core.override
  StartFriendshipCounterRequest createEmptyInstance() =>
      StartFriendshipCounterRequest._();
  @$core.pragma('dart2js:noInline')
  static StartFriendshipCounterRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartFriendshipCounterRequest>(
          StartFriendshipCounterRequest.$_createMessage);
  static StartFriendshipCounterRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Empty: the day the two became friends.
  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);
}

class StartFriendshipCounterResponse extends $pb.GeneratedMessage {
  factory StartFriendshipCounterResponse({
    Anniversary? anniversary,
  }) {
    final result = StartFriendshipCounterResponse._();
    if (anniversary != null) result.anniversary = anniversary;
    return result;
  }

  StartFriendshipCounterResponse._();

  factory StartFriendshipCounterResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartFriendshipCounterResponse()..mergeFromBuffer(data, registry);
  factory StartFriendshipCounterResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartFriendshipCounterResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartFriendshipCounterResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: StartFriendshipCounterResponse.$_createMessage)
    ..aOM<Anniversary>(1, _omitFieldNames ? '' : 'anniversary',
        subBuilder: Anniversary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartFriendshipCounterResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartFriendshipCounterResponse copyWith(
          void Function(StartFriendshipCounterResponse) updates) =>
      super.copyWith(
              (message) => updates(message as StartFriendshipCounterResponse))
          as StartFriendshipCounterResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartFriendshipCounterResponse() / StartFriendshipCounterResponse.new instead')
  static StartFriendshipCounterResponse create() =>
      StartFriendshipCounterResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      StartFriendshipCounterResponse._();
  @$core.override
  StartFriendshipCounterResponse createEmptyInstance() =>
      StartFriendshipCounterResponse._();
  @$core.pragma('dart2js:noInline')
  static StartFriendshipCounterResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartFriendshipCounterResponse>(
          StartFriendshipCounterResponse.$_createMessage);
  static StartFriendshipCounterResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Anniversary get anniversary => $_getN(0);
  @$pb.TagNumber(1)
  set anniversary(Anniversary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversary() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversary() => $_clearField(1);
  @$pb.TagNumber(1)
  Anniversary ensureAnniversary() => $_ensure(0);
}

class InviteCoupleRequest extends $pb.GeneratedMessage {
  factory InviteCoupleRequest({
    $core.String? userId,
    $core.String? startDate,
  }) {
    final result = InviteCoupleRequest._();
    if (userId != null) result.userId = userId;
    if (startDate != null) result.startDate = startDate;
    return result;
  }

  InviteCoupleRequest._();

  factory InviteCoupleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteCoupleRequest()..mergeFromBuffer(data, registry);
  factory InviteCoupleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteCoupleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteCoupleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteCoupleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteCoupleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteCoupleRequest copyWith(void Function(InviteCoupleRequest) updates) =>
      super.copyWith((message) => updates(message as InviteCoupleRequest))
          as InviteCoupleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use InviteCoupleRequest() / InviteCoupleRequest.new instead')
  static InviteCoupleRequest create() => InviteCoupleRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteCoupleRequest._();
  @$core.override
  InviteCoupleRequest createEmptyInstance() => InviteCoupleRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteCoupleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteCoupleRequest>(
          InviteCoupleRequest.$_createMessage);
  static InviteCoupleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// The day the two got together; today when empty. Not in the future.
  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);
}

class InviteCoupleResponse extends $pb.GeneratedMessage {
  factory InviteCoupleResponse({
    Anniversary? anniversary,
  }) {
    final result = InviteCoupleResponse._();
    if (anniversary != null) result.anniversary = anniversary;
    return result;
  }

  InviteCoupleResponse._();

  factory InviteCoupleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteCoupleResponse()..mergeFromBuffer(data, registry);
  factory InviteCoupleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteCoupleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteCoupleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: InviteCoupleResponse.$_createMessage)
    ..aOM<Anniversary>(1, _omitFieldNames ? '' : 'anniversary',
        subBuilder: Anniversary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteCoupleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteCoupleResponse copyWith(void Function(InviteCoupleResponse) updates) =>
      super.copyWith((message) => updates(message as InviteCoupleResponse))
          as InviteCoupleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteCoupleResponse() / InviteCoupleResponse.new instead')
  static InviteCoupleResponse create() => InviteCoupleResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteCoupleResponse._();
  @$core.override
  InviteCoupleResponse createEmptyInstance() => InviteCoupleResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteCoupleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteCoupleResponse>(
          InviteCoupleResponse.$_createMessage);
  static InviteCoupleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Anniversary get anniversary => $_getN(0);
  @$pb.TagNumber(1)
  set anniversary(Anniversary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversary() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversary() => $_clearField(1);
  @$pb.TagNumber(1)
  Anniversary ensureAnniversary() => $_ensure(0);
}

class RespondCoupleInviteRequest extends $pb.GeneratedMessage {
  factory RespondCoupleInviteRequest({
    $core.String? anniversaryId,
    $core.bool? accept,
  }) {
    final result = RespondCoupleInviteRequest._();
    if (anniversaryId != null) result.anniversaryId = anniversaryId;
    if (accept != null) result.accept = accept;
    return result;
  }

  RespondCoupleInviteRequest._();

  factory RespondCoupleInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondCoupleInviteRequest()..mergeFromBuffer(data, registry);
  factory RespondCoupleInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondCoupleInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondCoupleInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RespondCoupleInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'anniversaryId')
    ..aOB(2, _omitFieldNames ? '' : 'accept')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondCoupleInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondCoupleInviteRequest copyWith(
          void Function(RespondCoupleInviteRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondCoupleInviteRequest))
          as RespondCoupleInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondCoupleInviteRequest() / RespondCoupleInviteRequest.new instead')
  static RespondCoupleInviteRequest create() => RespondCoupleInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondCoupleInviteRequest._();
  @$core.override
  RespondCoupleInviteRequest createEmptyInstance() =>
      RespondCoupleInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondCoupleInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondCoupleInviteRequest>(
          RespondCoupleInviteRequest.$_createMessage);
  static RespondCoupleInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get anniversaryId => $_getSZ(0);
  @$pb.TagNumber(1)
  set anniversaryId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversaryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversaryId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accept => $_getBF(1);
  @$pb.TagNumber(2)
  set accept($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccept() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccept() => $_clearField(2);
}

class RespondCoupleInviteResponse extends $pb.GeneratedMessage {
  factory RespondCoupleInviteResponse({
    Anniversary? anniversary,
  }) {
    final result = RespondCoupleInviteResponse._();
    if (anniversary != null) result.anniversary = anniversary;
    return result;
  }

  RespondCoupleInviteResponse._();

  factory RespondCoupleInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondCoupleInviteResponse()..mergeFromBuffer(data, registry);
  factory RespondCoupleInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondCoupleInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondCoupleInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: RespondCoupleInviteResponse.$_createMessage)
    ..aOM<Anniversary>(1, _omitFieldNames ? '' : 'anniversary',
        subBuilder: Anniversary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondCoupleInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondCoupleInviteResponse copyWith(
          void Function(RespondCoupleInviteResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondCoupleInviteResponse))
          as RespondCoupleInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondCoupleInviteResponse() / RespondCoupleInviteResponse.new instead')
  static RespondCoupleInviteResponse create() =>
      RespondCoupleInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondCoupleInviteResponse._();
  @$core.override
  RespondCoupleInviteResponse createEmptyInstance() =>
      RespondCoupleInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondCoupleInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondCoupleInviteResponse>(
          RespondCoupleInviteResponse.$_createMessage);
  static RespondCoupleInviteResponse? _defaultInstance;

  /// Unset when declined.
  @$pb.TagNumber(1)
  Anniversary get anniversary => $_getN(0);
  @$pb.TagNumber(1)
  set anniversary(Anniversary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversary() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversary() => $_clearField(1);
  @$pb.TagNumber(1)
  Anniversary ensureAnniversary() => $_ensure(0);
}

class UpdateAnniversaryRequest extends $pb.GeneratedMessage {
  factory UpdateAnniversaryRequest({
    $core.String? anniversaryId,
    $core.String? startDate,
    $core.bool? countStartDay,
    $core.String? title,
    $core.String? emoji,
    $core.bool? showOnProfile,
  }) {
    final result = UpdateAnniversaryRequest._();
    if (anniversaryId != null) result.anniversaryId = anniversaryId;
    if (startDate != null) result.startDate = startDate;
    if (countStartDay != null) result.countStartDay = countStartDay;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    return result;
  }

  UpdateAnniversaryRequest._();

  factory UpdateAnniversaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnniversaryRequest()..mergeFromBuffer(data, registry);
  factory UpdateAnniversaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnniversaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnniversaryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateAnniversaryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'anniversaryId')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOB(3, _omitFieldNames ? '' : 'countStartDay')
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aOB(6, _omitFieldNames ? '' : 'showOnProfile')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnniversaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnniversaryRequest copyWith(
          void Function(UpdateAnniversaryRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAnniversaryRequest))
          as UpdateAnniversaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAnniversaryRequest() / UpdateAnniversaryRequest.new instead')
  static UpdateAnniversaryRequest create() => UpdateAnniversaryRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAnniversaryRequest._();
  @$core.override
  UpdateAnniversaryRequest createEmptyInstance() =>
      UpdateAnniversaryRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnniversaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnniversaryRequest>(
          UpdateAnniversaryRequest.$_createMessage);
  static UpdateAnniversaryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get anniversaryId => $_getSZ(0);
  @$pb.TagNumber(1)
  set anniversaryId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversaryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversaryId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get countStartDay => $_getBF(2);
  @$pb.TagNumber(3)
  set countStartDay($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCountStartDay() => $_has(2);
  @$pb.TagNumber(3)
  void clearCountStartDay() => $_clearField(3);

  /// At most 40 characters.
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get showOnProfile => $_getBF(5);
  @$pb.TagNumber(6)
  set showOnProfile($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasShowOnProfile() => $_has(5);
  @$pb.TagNumber(6)
  void clearShowOnProfile() => $_clearField(6);
}

class UpdateAnniversaryResponse extends $pb.GeneratedMessage {
  factory UpdateAnniversaryResponse({
    Anniversary? anniversary,
  }) {
    final result = UpdateAnniversaryResponse._();
    if (anniversary != null) result.anniversary = anniversary;
    return result;
  }

  UpdateAnniversaryResponse._();

  factory UpdateAnniversaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnniversaryResponse()..mergeFromBuffer(data, registry);
  factory UpdateAnniversaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnniversaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnniversaryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdateAnniversaryResponse.$_createMessage)
    ..aOM<Anniversary>(1, _omitFieldNames ? '' : 'anniversary',
        subBuilder: Anniversary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnniversaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnniversaryResponse copyWith(
          void Function(UpdateAnniversaryResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAnniversaryResponse))
          as UpdateAnniversaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAnniversaryResponse() / UpdateAnniversaryResponse.new instead')
  static UpdateAnniversaryResponse create() => UpdateAnniversaryResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAnniversaryResponse._();
  @$core.override
  UpdateAnniversaryResponse createEmptyInstance() =>
      UpdateAnniversaryResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnniversaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnniversaryResponse>(
          UpdateAnniversaryResponse.$_createMessage);
  static UpdateAnniversaryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Anniversary get anniversary => $_getN(0);
  @$pb.TagNumber(1)
  set anniversary(Anniversary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversary() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversary() => $_clearField(1);
  @$pb.TagNumber(1)
  Anniversary ensureAnniversary() => $_ensure(0);
}

class EndAnniversaryRequest extends $pb.GeneratedMessage {
  factory EndAnniversaryRequest({
    $core.String? anniversaryId,
  }) {
    final result = EndAnniversaryRequest._();
    if (anniversaryId != null) result.anniversaryId = anniversaryId;
    return result;
  }

  EndAnniversaryRequest._();

  factory EndAnniversaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndAnniversaryRequest()..mergeFromBuffer(data, registry);
  factory EndAnniversaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndAnniversaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndAnniversaryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: EndAnniversaryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'anniversaryId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndAnniversaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndAnniversaryRequest copyWith(
          void Function(EndAnniversaryRequest) updates) =>
      super.copyWith((message) => updates(message as EndAnniversaryRequest))
          as EndAnniversaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use EndAnniversaryRequest() / EndAnniversaryRequest.new instead')
  static EndAnniversaryRequest create() => EndAnniversaryRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndAnniversaryRequest._();
  @$core.override
  EndAnniversaryRequest createEmptyInstance() => EndAnniversaryRequest._();
  @$core.pragma('dart2js:noInline')
  static EndAnniversaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EndAnniversaryRequest>(
          EndAnniversaryRequest.$_createMessage);
  static EndAnniversaryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get anniversaryId => $_getSZ(0);
  @$pb.TagNumber(1)
  set anniversaryId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversaryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversaryId() => $_clearField(1);
}

class EndAnniversaryResponse extends $pb.GeneratedMessage {
  factory EndAnniversaryResponse() => EndAnniversaryResponse._();

  EndAnniversaryResponse._();

  factory EndAnniversaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndAnniversaryResponse()..mergeFromBuffer(data, registry);
  factory EndAnniversaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndAnniversaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndAnniversaryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: EndAnniversaryResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndAnniversaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndAnniversaryResponse copyWith(
          void Function(EndAnniversaryResponse) updates) =>
      super.copyWith((message) => updates(message as EndAnniversaryResponse))
          as EndAnniversaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use EndAnniversaryResponse() / EndAnniversaryResponse.new instead')
  static EndAnniversaryResponse create() => EndAnniversaryResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndAnniversaryResponse._();
  @$core.override
  EndAnniversaryResponse createEmptyInstance() => EndAnniversaryResponse._();
  @$core.pragma('dart2js:noInline')
  static EndAnniversaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EndAnniversaryResponse>(
          EndAnniversaryResponse.$_createMessage);
  static EndAnniversaryResponse? _defaultInstance;
}

class ListAnniversariesRequest extends $pb.GeneratedMessage {
  factory ListAnniversariesRequest() => ListAnniversariesRequest._();

  ListAnniversariesRequest._();

  factory ListAnniversariesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnniversariesRequest()..mergeFromBuffer(data, registry);
  factory ListAnniversariesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnniversariesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnniversariesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListAnniversariesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnniversariesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnniversariesRequest copyWith(
          void Function(ListAnniversariesRequest) updates) =>
      super.copyWith((message) => updates(message as ListAnniversariesRequest))
          as ListAnniversariesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnniversariesRequest() / ListAnniversariesRequest.new instead')
  static ListAnniversariesRequest create() => ListAnniversariesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAnniversariesRequest._();
  @$core.override
  ListAnniversariesRequest createEmptyInstance() =>
      ListAnniversariesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAnniversariesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnniversariesRequest>(
          ListAnniversariesRequest.$_createMessage);
  static ListAnniversariesRequest? _defaultInstance;
}

class ListAnniversariesResponse extends $pb.GeneratedMessage {
  factory ListAnniversariesResponse({
    $core.Iterable<Anniversary>? anniversaries,
  }) {
    final result = ListAnniversariesResponse._();
    if (anniversaries != null) result.anniversaries.addAll(anniversaries);
    return result;
  }

  ListAnniversariesResponse._();

  factory ListAnniversariesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnniversariesResponse()..mergeFromBuffer(data, registry);
  factory ListAnniversariesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnniversariesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnniversariesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListAnniversariesResponse.$_createMessage)
    ..pPM<Anniversary>(1, _omitFieldNames ? '' : 'anniversaries',
        subBuilder: Anniversary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnniversariesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnniversariesResponse copyWith(
          void Function(ListAnniversariesResponse) updates) =>
      super.copyWith((message) => updates(message as ListAnniversariesResponse))
          as ListAnniversariesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnniversariesResponse() / ListAnniversariesResponse.new instead')
  static ListAnniversariesResponse create() => ListAnniversariesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAnniversariesResponse._();
  @$core.override
  ListAnniversariesResponse createEmptyInstance() =>
      ListAnniversariesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAnniversariesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnniversariesResponse>(
          ListAnniversariesResponse.$_createMessage);
  static ListAnniversariesResponse? _defaultInstance;

  /// Active counters and invitations (sent and received), oldest start first.
  @$pb.TagNumber(1)
  $pb.PbList<Anniversary> get anniversaries => $_getList(0);
}

/// A friend's birthday. The year of birth is never shared.
class Birthday extends $pb.GeneratedMessage {
  factory Birthday({
    $0.UserSummary? user,
    $core.int? month,
    $core.int? day,
    $core.String? nextDate,
    $core.int? daysLeft,
  }) {
    final result = Birthday._();
    if (user != null) result.user = user;
    if (month != null) result.month = month;
    if (day != null) result.day = day;
    if (nextDate != null) result.nextDate = nextDate;
    if (daysLeft != null) result.daysLeft = daysLeft;
    return result;
  }

  Birthday._();

  factory Birthday.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Birthday()..mergeFromBuffer(data, registry);
  factory Birthday.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Birthday()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Birthday',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: Birthday.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'month')
    ..aI(3, _omitFieldNames ? '' : 'day')
    ..aOS(4, _omitFieldNames ? '' : 'nextDate')
    ..aI(5, _omitFieldNames ? '' : 'daysLeft')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Birthday clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Birthday copyWith(void Function(Birthday) updates) =>
      super.copyWith((message) => updates(message as Birthday)) as Birthday;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Birthday() / Birthday.new instead')
  static Birthday create() => Birthday._();
  static $pb.GeneratedMessage $_createMessage() => Birthday._();
  @$core.override
  Birthday createEmptyInstance() => Birthday._();
  @$core.pragma('dart2js:noInline')
  static Birthday getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Birthday>(Birthday.$_createMessage);
  static Birthday? _defaultInstance;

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
  $core.int get month => $_getIZ(1);
  @$pb.TagNumber(2)
  set month($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMonth() => $_has(1);
  @$pb.TagNumber(2)
  void clearMonth() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get day => $_getIZ(2);
  @$pb.TagNumber(3)
  set day($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDay() => $_has(2);
  @$pb.TagNumber(3)
  void clearDay() => $_clearField(3);

  /// The next time it comes around, and how many days until then (0 = today),
  /// in the caller's time zone.
  @$pb.TagNumber(4)
  $core.String get nextDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set nextDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNextDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearNextDate() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get daysLeft => $_getIZ(4);
  @$pb.TagNumber(5)
  set daysLeft($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDaysLeft() => $_has(4);
  @$pb.TagNumber(5)
  void clearDaysLeft() => $_clearField(5);
}

class ListBirthdaysRequest extends $pb.GeneratedMessage {
  factory ListBirthdaysRequest() => ListBirthdaysRequest._();

  ListBirthdaysRequest._();

  factory ListBirthdaysRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBirthdaysRequest()..mergeFromBuffer(data, registry);
  factory ListBirthdaysRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBirthdaysRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBirthdaysRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListBirthdaysRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBirthdaysRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBirthdaysRequest copyWith(void Function(ListBirthdaysRequest) updates) =>
      super.copyWith((message) => updates(message as ListBirthdaysRequest))
          as ListBirthdaysRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBirthdaysRequest() / ListBirthdaysRequest.new instead')
  static ListBirthdaysRequest create() => ListBirthdaysRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBirthdaysRequest._();
  @$core.override
  ListBirthdaysRequest createEmptyInstance() => ListBirthdaysRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBirthdaysRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBirthdaysRequest>(
          ListBirthdaysRequest.$_createMessage);
  static ListBirthdaysRequest? _defaultInstance;
}

class ListBirthdaysResponse extends $pb.GeneratedMessage {
  factory ListBirthdaysResponse({
    $core.Iterable<Birthday>? birthdays,
  }) {
    final result = ListBirthdaysResponse._();
    if (birthdays != null) result.birthdays.addAll(birthdays);
    return result;
  }

  ListBirthdaysResponse._();

  factory ListBirthdaysResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBirthdaysResponse()..mergeFromBuffer(data, registry);
  factory ListBirthdaysResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBirthdaysResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBirthdaysResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ListBirthdaysResponse.$_createMessage)
    ..pPM<Birthday>(1, _omitFieldNames ? '' : 'birthdays',
        subBuilder: Birthday.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBirthdaysResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBirthdaysResponse copyWith(
          void Function(ListBirthdaysResponse) updates) =>
      super.copyWith((message) => updates(message as ListBirthdaysResponse))
          as ListBirthdaysResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBirthdaysResponse() / ListBirthdaysResponse.new instead')
  static ListBirthdaysResponse create() => ListBirthdaysResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBirthdaysResponse._();
  @$core.override
  ListBirthdaysResponse createEmptyInstance() => ListBirthdaysResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBirthdaysResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBirthdaysResponse>(
          ListBirthdaysResponse.$_createMessage);
  static ListBirthdaysResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Birthday> get birthdays => $_getList(0);
}

/// The caller's preferences in this domain.
class PlansSettings extends $pb.GeneratedMessage {
  factory PlansSettings({
    $core.bool? shareBirthday,
  }) {
    final result = PlansSettings._();
    if (shareBirthday != null) result.shareBirthday = shareBirthday;
    return result;
  }

  PlansSettings._();

  factory PlansSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlansSettings()..mergeFromBuffer(data, registry);
  factory PlansSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlansSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlansSettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlansSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'shareBirthday')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlansSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlansSettings copyWith(void Function(PlansSettings) updates) =>
      super.copyWith((message) => updates(message as PlansSettings))
          as PlansSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlansSettings() / PlansSettings.new instead')
  static PlansSettings create() => PlansSettings._();
  static $pb.GeneratedMessage $_createMessage() => PlansSettings._();
  @$core.override
  PlansSettings createEmptyInstance() => PlansSettings._();
  @$core.pragma('dart2js:noInline')
  static PlansSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlansSettings>(
          PlansSettings.$_createMessage);
  static PlansSettings? _defaultInstance;

  /// Let friends see my birthday (month and day) in their calendar. Off by default.
  @$pb.TagNumber(1)
  $core.bool get shareBirthday => $_getBF(0);
  @$pb.TagNumber(1)
  set shareBirthday($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareBirthday() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareBirthday() => $_clearField(1);
}

class GetPlansSettingsRequest extends $pb.GeneratedMessage {
  factory GetPlansSettingsRequest() => GetPlansSettingsRequest._();

  GetPlansSettingsRequest._();

  factory GetPlansSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlansSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetPlansSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlansSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlansSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPlansSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlansSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlansSettingsRequest copyWith(
          void Function(GetPlansSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetPlansSettingsRequest))
          as GetPlansSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPlansSettingsRequest() / GetPlansSettingsRequest.new instead')
  static GetPlansSettingsRequest create() => GetPlansSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPlansSettingsRequest._();
  @$core.override
  GetPlansSettingsRequest createEmptyInstance() => GetPlansSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPlansSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPlansSettingsRequest>(
          GetPlansSettingsRequest.$_createMessage);
  static GetPlansSettingsRequest? _defaultInstance;
}

class GetPlansSettingsResponse extends $pb.GeneratedMessage {
  factory GetPlansSettingsResponse({
    PlansSettings? settings,
  }) {
    final result = GetPlansSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetPlansSettingsResponse._();

  factory GetPlansSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlansSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetPlansSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlansSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlansSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetPlansSettingsResponse.$_createMessage)
    ..aOM<PlansSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: PlansSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlansSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlansSettingsResponse copyWith(
          void Function(GetPlansSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetPlansSettingsResponse))
          as GetPlansSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPlansSettingsResponse() / GetPlansSettingsResponse.new instead')
  static GetPlansSettingsResponse create() => GetPlansSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPlansSettingsResponse._();
  @$core.override
  GetPlansSettingsResponse createEmptyInstance() =>
      GetPlansSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPlansSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPlansSettingsResponse>(
          GetPlansSettingsResponse.$_createMessage);
  static GetPlansSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PlansSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(PlansSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  PlansSettings ensureSettings() => $_ensure(0);
}

class UpdatePlansSettingsRequest extends $pb.GeneratedMessage {
  factory UpdatePlansSettingsRequest({
    $core.bool? shareBirthday,
  }) {
    final result = UpdatePlansSettingsRequest._();
    if (shareBirthday != null) result.shareBirthday = shareBirthday;
    return result;
  }

  UpdatePlansSettingsRequest._();

  factory UpdatePlansSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlansSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdatePlansSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlansSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlansSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePlansSettingsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'shareBirthday')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlansSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlansSettingsRequest copyWith(
          void Function(UpdatePlansSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdatePlansSettingsRequest))
          as UpdatePlansSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePlansSettingsRequest() / UpdatePlansSettingsRequest.new instead')
  static UpdatePlansSettingsRequest create() => UpdatePlansSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePlansSettingsRequest._();
  @$core.override
  UpdatePlansSettingsRequest createEmptyInstance() =>
      UpdatePlansSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlansSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlansSettingsRequest>(
          UpdatePlansSettingsRequest.$_createMessage);
  static UpdatePlansSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get shareBirthday => $_getBF(0);
  @$pb.TagNumber(1)
  set shareBirthday($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareBirthday() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareBirthday() => $_clearField(1);
}

class UpdatePlansSettingsResponse extends $pb.GeneratedMessage {
  factory UpdatePlansSettingsResponse({
    PlansSettings? settings,
  }) {
    final result = UpdatePlansSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdatePlansSettingsResponse._();

  factory UpdatePlansSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlansSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdatePlansSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlansSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlansSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: UpdatePlansSettingsResponse.$_createMessage)
    ..aOM<PlansSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: PlansSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlansSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlansSettingsResponse copyWith(
          void Function(UpdatePlansSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdatePlansSettingsResponse))
          as UpdatePlansSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePlansSettingsResponse() / UpdatePlansSettingsResponse.new instead')
  static UpdatePlansSettingsResponse create() =>
      UpdatePlansSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePlansSettingsResponse._();
  @$core.override
  UpdatePlansSettingsResponse createEmptyInstance() =>
      UpdatePlansSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlansSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlansSettingsResponse>(
          UpdatePlansSettingsResponse.$_createMessage);
  static UpdatePlansSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PlansSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(PlansSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  PlansSettings ensureSettings() => $_ensure(0);
}

class CalendarEntry extends $pb.GeneratedMessage {
  factory CalendarEntry({
    CalendarEntryKind? kind,
    $core.String? date,
    $1.Timestamp? startAt,
    $core.String? title,
    $0.LocalizedText? label,
    $core.String? emoji,
    $core.String? refId,
    $0.UserSummary? user,
    $core.String? path,
    Rsvp? rsvp,
  }) {
    final result = CalendarEntry._();
    if (kind != null) result.kind = kind;
    if (date != null) result.date = date;
    if (startAt != null) result.startAt = startAt;
    if (title != null) result.title = title;
    if (label != null) result.label = label;
    if (emoji != null) result.emoji = emoji;
    if (refId != null) result.refId = refId;
    if (user != null) result.user = user;
    if (path != null) result.path = path;
    if (rsvp != null) result.rsvp = rsvp;
    return result;
  }

  CalendarEntry._();

  factory CalendarEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEntry()..mergeFromBuffer(data, registry);
  factory CalendarEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CalendarEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: CalendarEntry.$_createMessage)
    ..aE<CalendarEntryKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: CalendarEntryKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'date')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'startAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aOM<$0.LocalizedText>(5, _omitFieldNames ? '' : 'label',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'emoji')
    ..aOS(7, _omitFieldNames ? '' : 'refId')
    ..aOM<$0.UserSummary>(8, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(9, _omitFieldNames ? '' : 'path')
    ..aE<Rsvp>(10, _omitFieldNames ? '' : 'rsvp', enumValues: Rsvp.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEntry copyWith(void Function(CalendarEntry) updates) =>
      super.copyWith((message) => updates(message as CalendarEntry))
          as CalendarEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CalendarEntry() / CalendarEntry.new instead')
  static CalendarEntry create() => CalendarEntry._();
  static $pb.GeneratedMessage $_createMessage() => CalendarEntry._();
  @$core.override
  CalendarEntry createEmptyInstance() => CalendarEntry._();
  @$core.pragma('dart2js:noInline')
  static CalendarEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CalendarEntry>(
          CalendarEntry.$_createMessage);
  static CalendarEntry? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEntryKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(CalendarEntryKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// The day it is on, in the requested time zone.
  @$pb.TagNumber(2)
  $core.String get date => $_getSZ(1);
  @$pb.TagNumber(2)
  set date($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDate() => $_clearField(2);

  /// Set for entries with a time (plans with a start time, poll deadlines);
  /// unset entries are all-day and sort first within their day.
  @$pb.TagNumber(3)
  $1.Timestamp get startAt => $_getN(2);
  @$pb.TagNumber(3)
  set startAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStartAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureStartAt() => $_ensure(2);

  /// User-written title: the plan, poll or countdown title, or the name of an
  /// anniversary. Empty for birthdays.
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  /// Server-written description: "100日記念日", "〇〇の誕生日", "回答しめきり".
  @$pb.TagNumber(5)
  $0.LocalizedText get label => $_getN(4);
  @$pb.TagNumber(5)
  set label($0.LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLabel() => $_has(4);
  @$pb.TagNumber(5)
  void clearLabel() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LocalizedText ensureLabel() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.String get emoji => $_getSZ(5);
  @$pb.TagNumber(6)
  set emoji($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasEmoji() => $_has(5);
  @$pb.TagNumber(6)
  void clearEmoji() => $_clearField(6);

  /// ID of the plan, poll, countdown or anniversary; empty for birthdays.
  @$pb.TagNumber(7)
  $core.String get refId => $_getSZ(6);
  @$pb.TagNumber(7)
  set refId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRefId() => $_has(6);
  @$pb.TagNumber(7)
  void clearRefId() => $_clearField(7);

  /// Whose birthday, the partner of an anniversary, or the owner of a
  /// countdown shared with the caller.
  @$pb.TagNumber(8)
  $0.UserSummary get user => $_getN(7);
  @$pb.TagNumber(8)
  set user($0.UserSummary value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasUser() => $_has(7);
  @$pb.TagNumber(8)
  void clearUser() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.UserSummary ensureUser() => $_ensure(7);

  /// Where the entry leads inside the app.
  @$pb.TagNumber(9)
  $core.String get path => $_getSZ(8);
  @$pb.TagNumber(9)
  set path($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPath() => $_has(8);
  @$pb.TagNumber(9)
  void clearPath() => $_clearField(9);

  /// Plans only: the caller's answer.
  @$pb.TagNumber(10)
  Rsvp get rsvp => $_getN(9);
  @$pb.TagNumber(10)
  set rsvp(Rsvp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasRsvp() => $_has(9);
  @$pb.TagNumber(10)
  void clearRsvp() => $_clearField(10);
}

class GetCalendarRequest extends $pb.GeneratedMessage {
  factory GetCalendarRequest({
    $core.String? month,
    $core.String? timeZone,
  }) {
    final result = GetCalendarRequest._();
    if (month != null) result.month = month;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  GetCalendarRequest._();

  factory GetCalendarRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarRequest()..mergeFromBuffer(data, registry);
  factory GetCalendarRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCalendarRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetCalendarRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'month')
    ..aOS(2, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarRequest copyWith(void Function(GetCalendarRequest) updates) =>
      super.copyWith((message) => updates(message as GetCalendarRequest))
          as GetCalendarRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCalendarRequest() / GetCalendarRequest.new instead')
  static GetCalendarRequest create() => GetCalendarRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCalendarRequest._();
  @$core.override
  GetCalendarRequest createEmptyInstance() => GetCalendarRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCalendarRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCalendarRequest>(
          GetCalendarRequest.$_createMessage);
  static GetCalendarRequest? _defaultInstance;

  /// YYYY-MM.
  @$pb.TagNumber(1)
  $core.String get month => $_getSZ(0);
  @$pb.TagNumber(1)
  set month($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMonth() => $_has(0);
  @$pb.TagNumber(1)
  void clearMonth() => $_clearField(1);

  /// IANA time zone deciding which day a time falls on; defaults to the caller's.
  @$pb.TagNumber(2)
  $core.String get timeZone => $_getSZ(1);
  @$pb.TagNumber(2)
  set timeZone($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTimeZone() => $_has(1);
  @$pb.TagNumber(2)
  void clearTimeZone() => $_clearField(2);
}

class GetCalendarResponse extends $pb.GeneratedMessage {
  factory GetCalendarResponse({
    $core.Iterable<CalendarEntry>? entries,
  }) {
    final result = GetCalendarResponse._();
    if (entries != null) result.entries.addAll(entries);
    return result;
  }

  GetCalendarResponse._();

  factory GetCalendarResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarResponse()..mergeFromBuffer(data, registry);
  factory GetCalendarResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCalendarResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: GetCalendarResponse.$_createMessage)
    ..pPM<CalendarEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: CalendarEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarResponse copyWith(void Function(GetCalendarResponse) updates) =>
      super.copyWith((message) => updates(message as GetCalendarResponse))
          as GetCalendarResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetCalendarResponse() / GetCalendarResponse.new instead')
  static GetCalendarResponse create() => GetCalendarResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCalendarResponse._();
  @$core.override
  GetCalendarResponse createEmptyInstance() => GetCalendarResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCalendarResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCalendarResponse>(
          GetCalendarResponse.$_createMessage);
  static GetCalendarResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CalendarEntry> get entries => $_getList(0);
}

enum PlansEvent_Event {
  freeStatusChanged,
  freeAnswer,
  planChanged,
  planRsvpChanged,
  checklistChanged,
  expensesChanged,
  pollChanged,
  anniversaryChanged,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event),
/// always to individual users. Plan and poll events carry IDs and counters,
/// never names or comments, so the same event is right for every participant.
class PlansEvent extends $pb.GeneratedMessage {
  factory PlansEvent({
    FreeStatusChanged? freeStatusChanged,
    FreeAnswer? freeAnswer,
    PlanChanged? planChanged,
    PlanRsvpChanged? planRsvpChanged,
    ChecklistChanged? checklistChanged,
    ExpensesChanged? expensesChanged,
    PollChanged? pollChanged,
    AnniversaryChanged? anniversaryChanged,
  }) {
    final result = PlansEvent._();
    if (freeStatusChanged != null) result.freeStatusChanged = freeStatusChanged;
    if (freeAnswer != null) result.freeAnswer = freeAnswer;
    if (planChanged != null) result.planChanged = planChanged;
    if (planRsvpChanged != null) result.planRsvpChanged = planRsvpChanged;
    if (checklistChanged != null) result.checklistChanged = checklistChanged;
    if (expensesChanged != null) result.expensesChanged = expensesChanged;
    if (pollChanged != null) result.pollChanged = pollChanged;
    if (anniversaryChanged != null)
      result.anniversaryChanged = anniversaryChanged;
    return result;
  }

  PlansEvent._();

  factory PlansEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlansEvent()..mergeFromBuffer(data, registry);
  factory PlansEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlansEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, PlansEvent_Event> _PlansEvent_EventByTag = {
    1: PlansEvent_Event.freeStatusChanged,
    2: PlansEvent_Event.freeAnswer,
    3: PlansEvent_Event.planChanged,
    4: PlansEvent_Event.planRsvpChanged,
    5: PlansEvent_Event.checklistChanged,
    6: PlansEvent_Event.expensesChanged,
    7: PlansEvent_Event.pollChanged,
    8: PlansEvent_Event.anniversaryChanged,
    0: PlansEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlansEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlansEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8])
    ..aOM<FreeStatusChanged>(1, _omitFieldNames ? '' : 'freeStatusChanged',
        subBuilder: FreeStatusChanged.$_createMessage)
    ..aOM<FreeAnswer>(2, _omitFieldNames ? '' : 'freeAnswer',
        subBuilder: FreeAnswer.$_createMessage)
    ..aOM<PlanChanged>(3, _omitFieldNames ? '' : 'planChanged',
        subBuilder: PlanChanged.$_createMessage)
    ..aOM<PlanRsvpChanged>(4, _omitFieldNames ? '' : 'planRsvpChanged',
        subBuilder: PlanRsvpChanged.$_createMessage)
    ..aOM<ChecklistChanged>(5, _omitFieldNames ? '' : 'checklistChanged',
        subBuilder: ChecklistChanged.$_createMessage)
    ..aOM<ExpensesChanged>(6, _omitFieldNames ? '' : 'expensesChanged',
        subBuilder: ExpensesChanged.$_createMessage)
    ..aOM<PollChanged>(7, _omitFieldNames ? '' : 'pollChanged',
        subBuilder: PollChanged.$_createMessage)
    ..aOM<AnniversaryChanged>(8, _omitFieldNames ? '' : 'anniversaryChanged',
        subBuilder: AnniversaryChanged.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlansEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlansEvent copyWith(void Function(PlansEvent) updates) =>
      super.copyWith((message) => updates(message as PlansEvent)) as PlansEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlansEvent() / PlansEvent.new instead')
  static PlansEvent create() => PlansEvent._();
  static $pb.GeneratedMessage $_createMessage() => PlansEvent._();
  @$core.override
  PlansEvent createEmptyInstance() => PlansEvent._();
  @$core.pragma('dart2js:noInline')
  static PlansEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlansEvent>(PlansEvent.$_createMessage);
  static PlansEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  PlansEvent_Event whichEvent() => _PlansEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// A friend's status the recipient may see was set, changed or ended.
  @$pb.TagNumber(1)
  FreeStatusChanged get freeStatusChanged => $_getN(0);
  @$pb.TagNumber(1)
  set freeStatusChanged(FreeStatusChanged value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFreeStatusChanged() => $_has(0);
  @$pb.TagNumber(1)
  void clearFreeStatusChanged() => $_clearField(1);
  @$pb.TagNumber(1)
  FreeStatusChanged ensureFreeStatusChanged() => $_ensure(0);

  /// To the owner of a status: someone answered "あそぼ!".
  @$pb.TagNumber(2)
  FreeAnswer get freeAnswer => $_getN(1);
  @$pb.TagNumber(2)
  set freeAnswer(FreeAnswer value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFreeAnswer() => $_has(1);
  @$pb.TagNumber(2)
  void clearFreeAnswer() => $_clearField(2);
  @$pb.TagNumber(2)
  FreeAnswer ensureFreeAnswer() => $_ensure(1);

  /// A plan the recipient is in changed (or they were invited / removed).
  @$pb.TagNumber(3)
  PlanChanged get planChanged => $_getN(2);
  @$pb.TagNumber(3)
  set planChanged(PlanChanged value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPlanChanged() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlanChanged() => $_clearField(3);
  @$pb.TagNumber(3)
  PlanChanged ensurePlanChanged() => $_ensure(2);

  /// Someone in a plan the recipient is in answered; carries the new counts.
  @$pb.TagNumber(4)
  PlanRsvpChanged get planRsvpChanged => $_getN(3);
  @$pb.TagNumber(4)
  set planRsvpChanged(PlanRsvpChanged value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPlanRsvpChanged() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlanRsvpChanged() => $_clearField(4);
  @$pb.TagNumber(4)
  PlanRsvpChanged ensurePlanRsvpChanged() => $_ensure(3);

  /// A checklist item of such a plan was added, changed or removed.
  @$pb.TagNumber(5)
  ChecklistChanged get checklistChanged => $_getN(4);
  @$pb.TagNumber(5)
  set checklistChanged(ChecklistChanged value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasChecklistChanged() => $_has(4);
  @$pb.TagNumber(5)
  void clearChecklistChanged() => $_clearField(5);
  @$pb.TagNumber(5)
  ChecklistChanged ensureChecklistChanged() => $_ensure(4);

  /// An expense of such a plan was added, changed or removed, or a transfer
  /// was marked as done or taken back.
  @$pb.TagNumber(6)
  ExpensesChanged get expensesChanged => $_getN(5);
  @$pb.TagNumber(6)
  set expensesChanged(ExpensesChanged value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasExpensesChanged() => $_has(5);
  @$pb.TagNumber(6)
  void clearExpensesChanged() => $_clearField(6);
  @$pb.TagNumber(6)
  ExpensesChanged ensureExpensesChanged() => $_ensure(5);

  /// A poll the recipient takes part in changed: live tallies.
  @$pb.TagNumber(7)
  PollChanged get pollChanged => $_getN(6);
  @$pb.TagNumber(7)
  set pollChanged(PollChanged value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPollChanged() => $_has(6);
  @$pb.TagNumber(7)
  void clearPollChanged() => $_clearField(7);
  @$pb.TagNumber(7)
  PollChanged ensurePollChanged() => $_ensure(6);

  /// A counter of the recipient was started, invited to, changed or ended.
  @$pb.TagNumber(8)
  AnniversaryChanged get anniversaryChanged => $_getN(7);
  @$pb.TagNumber(8)
  set anniversaryChanged(AnniversaryChanged value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasAnniversaryChanged() => $_has(7);
  @$pb.TagNumber(8)
  void clearAnniversaryChanged() => $_clearField(8);
  @$pb.TagNumber(8)
  AnniversaryChanged ensureAnniversaryChanged() => $_ensure(7);
}

class FreeStatusChanged extends $pb.GeneratedMessage {
  factory FreeStatusChanged({
    $core.String? userId,
    FreeStatus? status,
  }) {
    final result = FreeStatusChanged._();
    if (userId != null) result.userId = userId;
    if (status != null) result.status = status;
    return result;
  }

  FreeStatusChanged._();

  factory FreeStatusChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeStatusChanged()..mergeFromBuffer(data, registry);
  factory FreeStatusChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreeStatusChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FreeStatusChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: FreeStatusChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<FreeStatus>(2, _omitFieldNames ? '' : 'status',
        subBuilder: FreeStatus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeStatusChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreeStatusChanged copyWith(void Function(FreeStatusChanged) updates) =>
      super.copyWith((message) => updates(message as FreeStatusChanged))
          as FreeStatusChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FreeStatusChanged() / FreeStatusChanged.new instead')
  static FreeStatusChanged create() => FreeStatusChanged._();
  static $pb.GeneratedMessage $_createMessage() => FreeStatusChanged._();
  @$core.override
  FreeStatusChanged createEmptyInstance() => FreeStatusChanged._();
  @$core.pragma('dart2js:noInline')
  static FreeStatusChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FreeStatusChanged>(
          FreeStatusChanged.$_createMessage);
  static FreeStatusChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Unset when the status ended.
  @$pb.TagNumber(2)
  FreeStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(FreeStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);
  @$pb.TagNumber(2)
  FreeStatus ensureStatus() => $_ensure(1);
}

class PlanChanged extends $pb.GeneratedMessage {
  factory PlanChanged({
    $core.String? planId,
    PlanChange? change,
  }) {
    final result = PlanChanged._();
    if (planId != null) result.planId = planId;
    if (change != null) result.change = change;
    return result;
  }

  PlanChanged._();

  factory PlanChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanChanged()..mergeFromBuffer(data, registry);
  factory PlanChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aE<PlanChange>(2, _omitFieldNames ? '' : 'change',
        enumValues: PlanChange.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanChanged copyWith(void Function(PlanChanged) updates) =>
      super.copyWith((message) => updates(message as PlanChanged))
          as PlanChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanChanged() / PlanChanged.new instead')
  static PlanChanged create() => PlanChanged._();
  static $pb.GeneratedMessage $_createMessage() => PlanChanged._();
  @$core.override
  PlanChanged createEmptyInstance() => PlanChanged._();
  @$core.pragma('dart2js:noInline')
  static PlanChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlanChanged>(
          PlanChanged.$_createMessage);
  static PlanChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  PlanChange get change => $_getN(1);
  @$pb.TagNumber(2)
  set change(PlanChange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChange() => $_has(1);
  @$pb.TagNumber(2)
  void clearChange() => $_clearField(2);
}

class PlanRsvpChanged extends $pb.GeneratedMessage {
  factory PlanRsvpChanged({
    $core.String? planId,
    $core.String? userId,
    Rsvp? rsvp,
    PlanCounts? counts,
  }) {
    final result = PlanRsvpChanged._();
    if (planId != null) result.planId = planId;
    if (userId != null) result.userId = userId;
    if (rsvp != null) result.rsvp = rsvp;
    if (counts != null) result.counts = counts;
    return result;
  }

  PlanRsvpChanged._();

  factory PlanRsvpChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanRsvpChanged()..mergeFromBuffer(data, registry);
  factory PlanRsvpChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlanRsvpChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlanRsvpChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PlanRsvpChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aE<Rsvp>(3, _omitFieldNames ? '' : 'rsvp', enumValues: Rsvp.values)
    ..aOM<PlanCounts>(4, _omitFieldNames ? '' : 'counts',
        subBuilder: PlanCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanRsvpChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlanRsvpChanged copyWith(void Function(PlanRsvpChanged) updates) =>
      super.copyWith((message) => updates(message as PlanRsvpChanged))
          as PlanRsvpChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlanRsvpChanged() / PlanRsvpChanged.new instead')
  static PlanRsvpChanged create() => PlanRsvpChanged._();
  static $pb.GeneratedMessage $_createMessage() => PlanRsvpChanged._();
  @$core.override
  PlanRsvpChanged createEmptyInstance() => PlanRsvpChanged._();
  @$core.pragma('dart2js:noInline')
  static PlanRsvpChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlanRsvpChanged>(
          PlanRsvpChanged.$_createMessage);
  static PlanRsvpChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  Rsvp get rsvp => $_getN(2);
  @$pb.TagNumber(3)
  set rsvp(Rsvp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRsvp() => $_has(2);
  @$pb.TagNumber(3)
  void clearRsvp() => $_clearField(3);

  @$pb.TagNumber(4)
  PlanCounts get counts => $_getN(3);
  @$pb.TagNumber(4)
  set counts(PlanCounts value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCounts() => $_has(3);
  @$pb.TagNumber(4)
  void clearCounts() => $_clearField(4);
  @$pb.TagNumber(4)
  PlanCounts ensureCounts() => $_ensure(3);
}

class ChecklistChanged extends $pb.GeneratedMessage {
  factory ChecklistChanged({
    $core.String? planId,
    ChecklistItem? item,
    $core.String? removedItemId,
  }) {
    final result = ChecklistChanged._();
    if (planId != null) result.planId = planId;
    if (item != null) result.item = item;
    if (removedItemId != null) result.removedItemId = removedItemId;
    return result;
  }

  ChecklistChanged._();

  factory ChecklistChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChecklistChanged()..mergeFromBuffer(data, registry);
  factory ChecklistChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChecklistChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChecklistChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ChecklistChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOM<ChecklistItem>(2, _omitFieldNames ? '' : 'item',
        subBuilder: ChecklistItem.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'removedItemId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChecklistChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChecklistChanged copyWith(void Function(ChecklistChanged) updates) =>
      super.copyWith((message) => updates(message as ChecklistChanged))
          as ChecklistChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChecklistChanged() / ChecklistChanged.new instead')
  static ChecklistChanged create() => ChecklistChanged._();
  static $pb.GeneratedMessage $_createMessage() => ChecklistChanged._();
  @$core.override
  ChecklistChanged createEmptyInstance() => ChecklistChanged._();
  @$core.pragma('dart2js:noInline')
  static ChecklistChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChecklistChanged>(
          ChecklistChanged.$_createMessage);
  static ChecklistChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  /// The item as it is now; unset when it was removed.
  @$pb.TagNumber(2)
  ChecklistItem get item => $_getN(1);
  @$pb.TagNumber(2)
  set item(ChecklistItem value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasItem() => $_has(1);
  @$pb.TagNumber(2)
  void clearItem() => $_clearField(2);
  @$pb.TagNumber(2)
  ChecklistItem ensureItem() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get removedItemId => $_getSZ(2);
  @$pb.TagNumber(3)
  set removedItemId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemovedItemId() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemovedItemId() => $_clearField(3);
}

class ExpensesChanged extends $pb.GeneratedMessage {
  factory ExpensesChanged({
    $core.String? planId,
    Expense? expense,
    $core.String? removedExpenseId,
    $core.bool? settlementsChanged,
  }) {
    final result = ExpensesChanged._();
    if (planId != null) result.planId = planId;
    if (expense != null) result.expense = expense;
    if (removedExpenseId != null) result.removedExpenseId = removedExpenseId;
    if (settlementsChanged != null)
      result.settlementsChanged = settlementsChanged;
    return result;
  }

  ExpensesChanged._();

  factory ExpensesChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpensesChanged()..mergeFromBuffer(data, registry);
  factory ExpensesChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExpensesChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExpensesChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: ExpensesChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'planId')
    ..aOM<Expense>(2, _omitFieldNames ? '' : 'expense',
        subBuilder: Expense.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'removedExpenseId')
    ..aOB(4, _omitFieldNames ? '' : 'settlementsChanged')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpensesChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExpensesChanged copyWith(void Function(ExpensesChanged) updates) =>
      super.copyWith((message) => updates(message as ExpensesChanged))
          as ExpensesChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExpensesChanged() / ExpensesChanged.new instead')
  static ExpensesChanged create() => ExpensesChanged._();
  static $pb.GeneratedMessage $_createMessage() => ExpensesChanged._();
  @$core.override
  ExpensesChanged createEmptyInstance() => ExpensesChanged._();
  @$core.pragma('dart2js:noInline')
  static ExpensesChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ExpensesChanged>(
          ExpensesChanged.$_createMessage);
  static ExpensesChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get planId => $_getSZ(0);
  @$pb.TagNumber(1)
  set planId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlanId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlanId() => $_clearField(1);

  /// The expense as it is now; unset when one was removed or a transfer was
  /// marked as done / taken back.
  @$pb.TagNumber(2)
  Expense get expense => $_getN(1);
  @$pb.TagNumber(2)
  set expense(Expense value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExpense() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpense() => $_clearField(2);
  @$pb.TagNumber(2)
  Expense ensureExpense() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get removedExpenseId => $_getSZ(2);
  @$pb.TagNumber(3)
  set removedExpenseId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemovedExpenseId() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemovedExpenseId() => $_clearField(3);

  /// A settlement was recorded or removed: fetch the split again.
  @$pb.TagNumber(4)
  $core.bool get settlementsChanged => $_getBF(3);
  @$pb.TagNumber(4)
  set settlementsChanged($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSettlementsChanged() => $_has(3);
  @$pb.TagNumber(4)
  void clearSettlementsChanged() => $_clearField(4);
}

class PollSlotTally extends $pb.GeneratedMessage {
  factory PollSlotTally({
    $core.String? slotId,
    $core.int? yesCount,
    $core.int? maybeCount,
    $core.int? noCount,
  }) {
    final result = PollSlotTally._();
    if (slotId != null) result.slotId = slotId;
    if (yesCount != null) result.yesCount = yesCount;
    if (maybeCount != null) result.maybeCount = maybeCount;
    if (noCount != null) result.noCount = noCount;
    return result;
  }

  PollSlotTally._();

  factory PollSlotTally.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlotTally()..mergeFromBuffer(data, registry);
  factory PollSlotTally.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollSlotTally()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollSlotTally',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PollSlotTally.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'slotId')
    ..aI(2, _omitFieldNames ? '' : 'yesCount')
    ..aI(3, _omitFieldNames ? '' : 'maybeCount')
    ..aI(4, _omitFieldNames ? '' : 'noCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlotTally clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollSlotTally copyWith(void Function(PollSlotTally) updates) =>
      super.copyWith((message) => updates(message as PollSlotTally))
          as PollSlotTally;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollSlotTally() / PollSlotTally.new instead')
  static PollSlotTally create() => PollSlotTally._();
  static $pb.GeneratedMessage $_createMessage() => PollSlotTally._();
  @$core.override
  PollSlotTally createEmptyInstance() => PollSlotTally._();
  @$core.pragma('dart2js:noInline')
  static PollSlotTally getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollSlotTally>(
          PollSlotTally.$_createMessage);
  static PollSlotTally? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get slotId => $_getSZ(0);
  @$pb.TagNumber(1)
  set slotId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSlotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSlotId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get yesCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set yesCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasYesCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearYesCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get maybeCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set maybeCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaybeCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaybeCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get noCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set noCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNoCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearNoCount() => $_clearField(4);
}

class PollChanged extends $pb.GeneratedMessage {
  factory PollChanged({
    $core.String? pollId,
    PollStatus? status,
    $core.Iterable<PollSlotTally>? tallies,
    $core.int? answeredCount,
    $core.String? bestSlotId,
    $core.String? planId,
    $core.bool? deleted,
    $core.bool? detailsChanged,
  }) {
    final result = PollChanged._();
    if (pollId != null) result.pollId = pollId;
    if (status != null) result.status = status;
    if (tallies != null) result.tallies.addAll(tallies);
    if (answeredCount != null) result.answeredCount = answeredCount;
    if (bestSlotId != null) result.bestSlotId = bestSlotId;
    if (planId != null) result.planId = planId;
    if (deleted != null) result.deleted = deleted;
    if (detailsChanged != null) result.detailsChanged = detailsChanged;
    return result;
  }

  PollChanged._();

  factory PollChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollChanged()..mergeFromBuffer(data, registry);
  factory PollChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: PollChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aE<PollStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: PollStatus.values)
    ..pPM<PollSlotTally>(3, _omitFieldNames ? '' : 'tallies',
        subBuilder: PollSlotTally.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'answeredCount')
    ..aOS(5, _omitFieldNames ? '' : 'bestSlotId')
    ..aOS(6, _omitFieldNames ? '' : 'planId')
    ..aOB(7, _omitFieldNames ? '' : 'deleted')
    ..aOB(8, _omitFieldNames ? '' : 'detailsChanged')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollChanged copyWith(void Function(PollChanged) updates) =>
      super.copyWith((message) => updates(message as PollChanged))
          as PollChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollChanged() / PollChanged.new instead')
  static PollChanged create() => PollChanged._();
  static $pb.GeneratedMessage $_createMessage() => PollChanged._();
  @$core.override
  PollChanged createEmptyInstance() => PollChanged._();
  @$core.pragma('dart2js:noInline')
  static PollChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollChanged>(
          PollChanged.$_createMessage);
  static PollChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  @$pb.TagNumber(2)
  PollStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(PollStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<PollSlotTally> get tallies => $_getList(2);

  @$pb.TagNumber(4)
  $core.int get answeredCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set answeredCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnsweredCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnsweredCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get bestSlotId => $_getSZ(4);
  @$pb.TagNumber(5)
  set bestSlotId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBestSlotId() => $_has(4);
  @$pb.TagNumber(5)
  void clearBestSlotId() => $_clearField(5);

  /// Set once finalized.
  @$pb.TagNumber(6)
  $core.String get planId => $_getSZ(5);
  @$pb.TagNumber(6)
  set planId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPlanId() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlanId() => $_clearField(6);

  /// The poll was deleted.
  @$pb.TagNumber(7)
  $core.bool get deleted => $_getBF(6);
  @$pb.TagNumber(7)
  set deleted($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDeleted() => $_has(6);
  @$pb.TagNumber(7)
  void clearDeleted() => $_clearField(7);

  /// Texts, slots, deadline or participants changed: fetch the poll again.
  @$pb.TagNumber(8)
  $core.bool get detailsChanged => $_getBF(7);
  @$pb.TagNumber(8)
  set detailsChanged($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDetailsChanged() => $_has(7);
  @$pb.TagNumber(8)
  void clearDetailsChanged() => $_clearField(8);
}

class AnniversaryChanged extends $pb.GeneratedMessage {
  factory AnniversaryChanged({
    Anniversary? anniversary,
    $core.String? endedAnniversaryId,
  }) {
    final result = AnniversaryChanged._();
    if (anniversary != null) result.anniversary = anniversary;
    if (endedAnniversaryId != null)
      result.endedAnniversaryId = endedAnniversaryId;
    return result;
  }

  AnniversaryChanged._();

  factory AnniversaryChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnniversaryChanged()..mergeFromBuffer(data, registry);
  factory AnniversaryChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnniversaryChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnniversaryChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.plans.v1'),
      createEmptyInstance: AnniversaryChanged.$_createMessage)
    ..aOM<Anniversary>(1, _omitFieldNames ? '' : 'anniversary',
        subBuilder: Anniversary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'endedAnniversaryId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnniversaryChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnniversaryChanged copyWith(void Function(AnniversaryChanged) updates) =>
      super.copyWith((message) => updates(message as AnniversaryChanged))
          as AnniversaryChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnniversaryChanged() / AnniversaryChanged.new instead')
  static AnniversaryChanged create() => AnniversaryChanged._();
  static $pb.GeneratedMessage $_createMessage() => AnniversaryChanged._();
  @$core.override
  AnniversaryChanged createEmptyInstance() => AnniversaryChanged._();
  @$core.pragma('dart2js:noInline')
  static AnniversaryChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnniversaryChanged>(
          AnniversaryChanged.$_createMessage);
  static AnniversaryChanged? _defaultInstance;

  /// The counter as the recipient sees it; unset when it ended.
  @$pb.TagNumber(1)
  Anniversary get anniversary => $_getN(0);
  @$pb.TagNumber(1)
  set anniversary(Anniversary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnniversary() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnniversary() => $_clearField(1);
  @$pb.TagNumber(1)
  Anniversary ensureAnniversary() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get endedAnniversaryId => $_getSZ(1);
  @$pb.TagNumber(2)
  set endedAnniversaryId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndedAnniversaryId() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndedAnniversaryId() => $_clearField(2);
}

/// "ひま" — telling friends you are free, and answering "あそぼ!".
class FreeServiceApi {
  final $pb.RpcClient _client;

  FreeServiceApi(this._client);

  /// Says "ひま" for a while, replacing the caller's current status. It expires
  /// by itself at the end of the window. Nobody is notified, except friends
  /// who asked to be told about the caller (SetFreeAlert).
  /// Errors: WINDOW_REQUIRED, WINDOW_INVALID (custom window in the past, longer
  /// than 14 days or starting more than 30 days ahead), NOTE_TOO_LONG,
  /// AREA_INVALID, AREA_NAME_TOO_LONG, AUDIENCE_REQUIRED, CHOSEN_REQUIRED,
  /// TOO_MANY_CHOSEN, NOT_FRIENDS (a chosen user is not a friend), RATE_LIMITED.
  $async.Future<SetFreeStatusResponse> setFreeStatus(
          $pb.ClientContext? ctx, SetFreeStatusRequest request) =>
      _client.invoke<SetFreeStatusResponse>(ctx, 'FreeService', 'SetFreeStatus',
          request, SetFreeStatusResponse());

  /// Ends the caller's status early. Harmless when there is none.
  $async.Future<ClearFreeStatusResponse> clearFreeStatus(
          $pb.ClientContext? ctx, ClearFreeStatusRequest request) =>
      _client.invoke<ClearFreeStatusResponse>(ctx, 'FreeService',
          'ClearFreeStatus', request, ClearFreeStatusResponse());

  /// The caller's status, or a friend's when the caller is in its audience.
  /// `status` is unset when there is none to see.
  $async.Future<GetFreeStatusResponse> getFreeStatus(
          $pb.ClientContext? ctx, GetFreeStatusRequest request) =>
      _client.invoke<GetFreeStatusResponse>(ctx, 'FreeService', 'GetFreeStatus',
          request, GetFreeStatusResponse());

  /// Friends who are free and let the caller know: statuses already running
  /// first, then upcoming ones by start time.
  $async.Future<ListFreeFriendsResponse> listFreeFriends(
          $pb.ClientContext? ctx, ListFreeFriendsRequest request) =>
      _client.invoke<ListFreeFriendsResponse>(ctx, 'FreeService',
          'ListFreeFriends', request, ListFreeFriendsResponse());

  /// "あそぼ!" — answers a friend's status in one tap. The friend is notified
  /// (once per sender) and the response carries what is needed to open a chat
  /// with them or start a plan. Answering again replaces the message.
  /// Errors: FREE_STATUS_NOT_FOUND (none, expired, or the caller is not in its
  /// audience), CANNOT_ANSWER_SELF, MESSAGE_TOO_LONG, RATE_LIMITED.
  $async.Future<AnswerFreeStatusResponse> answerFreeStatus(
          $pb.ClientContext? ctx, AnswerFreeStatusRequest request) =>
      _client.invoke<AnswerFreeStatusResponse>(ctx, 'FreeService',
          'AnswerFreeStatus', request, AnswerFreeStatusResponse());

  /// Who answered the caller's current status, newest first.
  $async.Future<ListFreeAnswersResponse> listFreeAnswers(
          $pb.ClientContext? ctx, ListFreeAnswersRequest request) =>
      _client.invoke<ListFreeAnswersResponse>(ctx, 'FreeService',
          'ListFreeAnswers', request, ListFreeAnswersResponse());

  /// "Tell me when they are free": opts in to (or out of) a notification
  /// whenever this friend sets a status the caller may see, at most once per
  /// window and once an hour. Errors: NOT_FRIENDS, TOO_MANY_ALERTS, RATE_LIMITED.
  $async.Future<SetFreeAlertResponse> setFreeAlert(
          $pb.ClientContext? ctx, SetFreeAlertRequest request) =>
      _client.invoke<SetFreeAlertResponse>(
          ctx, 'FreeService', 'SetFreeAlert', request, SetFreeAlertResponse());

  /// The friends the caller asked to be told about.
  $async.Future<ListFreeAlertsResponse> listFreeAlerts(
          $pb.ClientContext? ctx, ListFreeAlertsRequest request) =>
      _client.invoke<ListFreeAlertsResponse>(ctx, 'FreeService',
          'ListFreeAlerts', request, ListFreeAlertsResponse());
}

/// Plans (あそぶ予定): invitations, RSVP, reminders, a checklist and the cost
/// split. A plan is visible to its participants only.
///
/// Roles: the host and co-hosts edit the plan, invite and remove people.
/// Guests invite their own friends only when the host allows it. "Anyone
/// going" (the host, co-hosts and guests who answered GOING) works on the
/// checklist and the expenses.
class PlanServiceApi {
  final $pb.RpcClient _client;

  PlanServiceApi(this._client);

  /// Creates a plan hosted by the caller and invites friends to it.
  /// Errors: TITLE_REQUIRED, TITLE_TOO_LONG, EMOJI_INVALID,
  /// DESCRIPTION_TOO_LONG, TIME_INVALID, TIME_ZONE_INVALID, PLACE_INVALID,
  /// CAPACITY_INVALID, REMINDER_INVALID, CURRENCY_INVALID, NOT_FRIENDS (an
  /// invitee is not a friend of the caller), TOO_MANY_PARTICIPANTS, RATE_LIMITED.
  $async.Future<CreatePlanResponse> createPlan(
          $pb.ClientContext? ctx, CreatePlanRequest request) =>
      _client.invoke<CreatePlanResponse>(
          ctx, 'PlanService', 'CreatePlan', request, CreatePlanResponse());

  /// A plan with its participants and checklist. Errors: PLAN_NOT_FOUND.
  $async.Future<GetPlanResponse> getPlan(
          $pb.ClientContext? ctx, GetPlanRequest request) =>
      _client.invoke<GetPlanResponse>(
          ctx, 'PlanService', 'GetPlan', request, GetPlanResponse());

  /// Changes a plan (host and co-hosts). Participants who have not declined
  /// are notified when the time or the place changes; such announcements are
  /// limited per plan. Reminders are sent again only for a new start
  /// time, and attendance is counted once per plan.
  /// Errors: PLAN_NOT_FOUND, NOT_A_HOST, PLAN_CANCELLED, RATE_LIMITED, and the
  /// validation errors of CreatePlan.
  $async.Future<UpdatePlanResponse> updatePlan(
          $pb.ClientContext? ctx, UpdatePlanRequest request) =>
      _client.invoke<UpdatePlanResponse>(
          ctx, 'PlanService', 'UpdatePlan', request, UpdatePlanResponse());

  /// Calls a plan off (host only). Everyone who had not declined is notified;
  /// the plan stays readable. Errors: PLAN_NOT_FOUND, NOT_THE_HOST,
  /// PLAN_CANCELLED, REASON_TOO_LONG, RATE_LIMITED.
  $async.Future<CancelPlanResponse> cancelPlan(
          $pb.ClientContext? ctx, CancelPlanRequest request) =>
      _client.invoke<CancelPlanResponse>(
          ctx, 'PlanService', 'CancelPlan', request, CancelPlanResponse());

  /// The caller's plans: upcoming, waiting for an answer, or past.
  $async.Future<ListPlansResponse> listPlans(
          $pb.ClientContext? ctx, ListPlansRequest request) =>
      _client.invoke<ListPlansResponse>(
          ctx, 'PlanService', 'ListPlans', request, ListPlansResponse());

  /// Invites more friends of the caller. Hosts and co-hosts always may; guests
  /// only when the plan allows it. People already in the plan are skipped,
  /// and so is anyone who left it by their own choice (LeavePlan).
  /// Errors: PLAN_NOT_FOUND, CANNOT_INVITE, PLAN_CANCELLED, NOT_FRIENDS,
  /// TOO_MANY_PARTICIPANTS, RATE_LIMITED (invitations are limited per caller,
  /// CreatePlan and polls included, and per invited friend), PLAN_CHANGED (aborted: the plan was handed over at the same moment; retry).
  $async.Future<InviteToPlanResponse> inviteToPlan(
          $pb.ClientContext? ctx, InviteToPlanRequest request) =>
      _client.invoke<InviteToPlanResponse>(
          ctx, 'PlanService', 'InviteToPlan', request, InviteToPlanResponse());

  /// Takes someone out of the plan (host and co-hosts; only the host removes
  /// a co-host). Errors: PLAN_NOT_FOUND, NOT_A_HOST, PARTICIPANT_NOT_FOUND,
  /// CANNOT_REMOVE_HOST, NOT_THE_HOST (a co-host removing a co-host),
  /// HAS_EXPENSES (they paid or owe something in the cost split), RATE_LIMITED.
  $async.Future<RemovePlanParticipantResponse> removePlanParticipant(
          $pb.ClientContext? ctx, RemovePlanParticipantRequest request) =>
      _client.invoke<RemovePlanParticipantResponse>(ctx, 'PlanService',
          'RemovePlanParticipant', request, RemovePlanParticipantResponse());

  /// Leaves a plan for good: the caller cannot be invited to it again.
  /// Errors: PLAN_NOT_FOUND, HOST_CANNOT_LEAVE (hand the plan over or cancel
  /// it), HAS_EXPENSES (decline instead), RATE_LIMITED.
  $async.Future<LeavePlanResponse> leavePlan(
          $pb.ClientContext? ctx, LeavePlanRequest request) =>
      _client.invoke<LeavePlanResponse>(
          ctx, 'PlanService', 'LeavePlan', request, LeavePlanResponse());

  /// Makes a participant a co-host or a guest again, or hands the plan over
  /// (role HOST: the previous host becomes a co-host). Host only.
  /// Errors: PLAN_NOT_FOUND, NOT_THE_HOST, PARTICIPANT_NOT_FOUND, RATE_LIMITED.
  $async.Future<SetPlanRoleResponse> setPlanRole(
          $pb.ClientContext? ctx, SetPlanRoleRequest request) =>
      _client.invoke<SetPlanRoleResponse>(
          ctx, 'PlanService', 'SetPlanRole', request, SetPlanRoleResponse());

  /// RSVP: going, maybe or declined, with a short comment. When the plan is
  /// full, GOING puts the caller on the waitlist; a place that frees up goes
  /// to whoever has waited longest. The host is told (collapsed per plan).
  /// Errors: PLAN_NOT_FOUND, PLAN_CANCELLED, PLAN_OVER, HOST_IS_GOING (the
  /// host cannot decline their own plan), COMMENT_TOO_LONG, RATE_LIMITED.
  $async.Future<RespondToPlanResponse> respondToPlan(
          $pb.ClientContext? ctx, RespondToPlanRequest request) =>
      _client.invoke<RespondToPlanResponse>(ctx, 'PlanService', 'RespondToPlan',
          request, RespondToPlanResponse());

  /// Adds something to bring (持ち物) or to do (やること). Anyone going.
  /// Errors: PLAN_NOT_FOUND, NOT_GOING, PLAN_CANCELLED, TEXT_REQUIRED,
  /// TEXT_TOO_LONG, TOO_MANY_ITEMS, RATE_LIMITED.
  $async.Future<AddChecklistItemResponse> addChecklistItem(
          $pb.ClientContext? ctx, AddChecklistItemRequest request) =>
      _client.invoke<AddChecklistItemResponse>(ctx, 'PlanService',
          'AddChecklistItem', request, AddChecklistItemResponse());

  /// Rewrites, claims ("I'll bring it") or ticks off an item. Anyone going may
  /// claim and tick; only the author or a host rewrites, and only the claimer
  /// or a host releases someone's claim.
  /// Errors: ITEM_NOT_FOUND, NOT_GOING, NOT_ALLOWED, ALREADY_CLAIMED,
  /// TEXT_REQUIRED, TEXT_TOO_LONG, RATE_LIMITED.
  $async.Future<UpdateChecklistItemResponse> updateChecklistItem(
          $pb.ClientContext? ctx, UpdateChecklistItemRequest request) =>
      _client.invoke<UpdateChecklistItemResponse>(ctx, 'PlanService',
          'UpdateChecklistItem', request, UpdateChecklistItemResponse());

  /// Deletes an item (its author or a host).
  /// Errors: ITEM_NOT_FOUND, NOT_ALLOWED, RATE_LIMITED.
  $async.Future<RemoveChecklistItemResponse> removeChecklistItem(
          $pb.ClientContext? ctx, RemoveChecklistItemRequest request) =>
      _client.invoke<RemoveChecklistItemResponse>(ctx, 'PlanService',
          'RemoveChecklistItem', request, RemoveChecklistItemResponse());

  /// Records who paid what and how it is split. Anyone going; the payer and
  /// everyone with a share must be going too (nobody is charged for a plan
  /// they declined or never answered).
  /// Errors: PLAN_NOT_FOUND, NOT_GOING, TITLE_REQUIRED, TITLE_TOO_LONG,
  /// AMOUNT_INVALID, CURRENCY_INVALID, PAYER_NOT_IN_PLAN, PAYER_NOT_GOING,
  /// SHARES_REQUIRED, SHARE_NOT_IN_PLAN, SHARE_NOT_GOING, SHARE_DUPLICATE,
  /// SHARES_INVALID (exact amounts do not add up, or a weight is not
  /// positive), SPLIT_METHOD_REQUIRED, TOO_MANY_EXPENSES, RATE_LIMITED.
  $async.Future<AddExpenseResponse> addExpense(
          $pb.ClientContext? ctx, AddExpenseRequest request) =>
      _client.invoke<AddExpenseResponse>(
          ctx, 'PlanService', 'AddExpense', request, AddExpenseResponse());

  /// Replaces an expense (the person who recorded it, the payer or a host).
  /// Errors: EXPENSE_NOT_FOUND, NOT_ALLOWED, and the errors of AddExpense.
  $async.Future<UpdateExpenseResponse> updateExpense(
          $pb.ClientContext? ctx, UpdateExpenseRequest request) =>
      _client.invoke<UpdateExpenseResponse>(ctx, 'PlanService', 'UpdateExpense',
          request, UpdateExpenseResponse());

  /// Deletes an expense (same people as UpdateExpense).
  /// Errors: EXPENSE_NOT_FOUND, NOT_ALLOWED, RATE_LIMITED.
  $async.Future<RemoveExpenseResponse> removeExpense(
          $pb.ClientContext? ctx, RemoveExpenseRequest request) =>
      _client.invoke<RemoveExpenseResponse>(ctx, 'PlanService', 'RemoveExpense',
          request, RemoveExpenseResponse());

  /// The expenses of a plan, newest first. Errors: PLAN_NOT_FOUND.
  $async.Future<ListExpensesResponse> listExpenses(
          $pb.ClientContext? ctx, ListExpensesRequest request) =>
      _client.invoke<ListExpensesResponse>(
          ctx, 'PlanService', 'ListExpenses', request, ListExpensesResponse());

  /// Where the split stands: per currency, everyone's balance and the fewest
  /// transfers that settle everyone ("AがBに1,200円"), plus the transfers
  /// marked as received and the ones taken back. Errors: PLAN_NOT_FOUND.
  $async.Future<GetSplitResponse> getSplit(
          $pb.ClientContext? ctx, GetSplitRequest request) =>
      _client.invoke<GetSplitResponse>(
          ctx, 'PlanService', 'GetSplit', request, GetSplitResponse());

  /// Marks a transfer as received: `from` handed `to` this amount outside
  /// the app. Only the person who received the money (`to`, the caller)
  /// records it — nobody can declare their own debt paid — and `from` is
  /// told. Only what is owed can be settled: `from` must owe at least the
  /// amount and `to` must be owed at least the amount, so the same transfer
  /// cannot be recorded twice and nobody outside the split can be part of one.
  /// Errors: PLAN_NOT_FOUND, NOT_ALLOWED (the caller is not `to`),
  /// AMOUNT_INVALID, CURRENCY_INVALID, USER_NOT_IN_PLAN, SAME_USER,
  /// AMOUNT_EXCEEDS_BALANCE, RATE_LIMITED.
  $async.Future<SettleTransferResponse> settleTransfer(
          $pb.ClientContext? ctx, SettleTransferRequest request) =>
      _client.invoke<SettleTransferResponse>(ctx, 'PlanService',
          'SettleTransfer', request, SettleTransferResponse());

  /// Takes back a transfer the caller marked as received. The record is kept
  /// (who took it back and when, see GetSplit) and `from` is told.
  /// Errors: SETTLEMENT_NOT_FOUND, NOT_ALLOWED, RATE_LIMITED.
  $async.Future<RemoveSettlementResponse> removeSettlement(
          $pb.ClientContext? ctx, RemoveSettlementRequest request) =>
      _client.invoke<RemoveSettlementResponse>(ctx, 'PlanService',
          'RemoveSettlement', request, RemoveSettlementResponse());
}

/// 日程調整: candidate dates, ○ △ × from everyone, and a plan at the end.
///
/// A poll is visible to its creator and its participants: the friends who were
/// invited and, when the poll is open to friends, any friend of the creator
/// who has its link (`short_id`).
class PollServiceApi {
  final $pb.RpcClient _client;

  PollServiceApi(this._client);

  /// Creates a poll with its candidate slots and invites friends to it.
  /// Errors: TITLE_REQUIRED, TITLE_TOO_LONG, DESCRIPTION_TOO_LONG, SLOT_INVALID,
  /// SLOT_DUPLICATE, DEADLINE_INVALID, TIME_ZONE_INVALID, NOT_FRIENDS,
  /// TOO_MANY_PARTICIPANTS, RATE_LIMITED.
  $async.Future<CreatePollResponse> createPoll(
          $pb.ClientContext? ctx, CreatePollRequest request) =>
      _client.invoke<CreatePollResponse>(
          ctx, 'PollService', 'CreatePoll', request, CreatePollResponse());

  /// A poll by ID or by its link. Opening an open poll through its link does
  /// not join it; answering does. Errors: POLL_NOT_FOUND.
  $async.Future<GetPollResponse> getPoll(
          $pb.ClientContext? ctx, GetPollRequest request) =>
      _client.invoke<GetPollResponse>(
          ctx, 'PollService', 'GetPoll', request, GetPollResponse());

  /// Changes the texts, the deadline, the link setting, or the slots (creator
  /// only, while the poll is open; the link can be switched off at any time).
  /// Answers to removed slots are dropped.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_NOT_OPEN, SLOT_NOT_FOUND,
  /// RATE_LIMITED, and the validation errors of CreatePoll.
  $async.Future<UpdatePollResponse> updatePoll(
          $pb.ClientContext? ctx, UpdatePollRequest request) =>
      _client.invoke<UpdatePollResponse>(
          ctx, 'PollService', 'UpdatePoll', request, UpdatePollResponse());

  /// Polls the caller created or takes part in, open ones first.
  $async.Future<ListPollsResponse> listPolls(
          $pb.ClientContext? ctx, ListPollsRequest request) =>
      _client.invoke<ListPollsResponse>(
          ctx, 'PollService', 'ListPolls', request, ListPollsResponse());

  /// Invites more friends (creator only). People already invited are skipped,
  /// and so is anyone who left the poll by their own choice.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_NOT_OPEN, NOT_FRIENDS,
  /// TOO_MANY_PARTICIPANTS, RATE_LIMITED.
  $async.Future<InviteToPollResponse> inviteToPoll(
          $pb.ClientContext? ctx, InviteToPollRequest request) =>
      _client.invoke<InviteToPollResponse>(
          ctx, 'PollService', 'InviteToPoll', request, InviteToPollResponse());

  /// Answers ○ △ × per slot, with a comment. Replaces the caller's previous
  /// answers; allowed until the poll is closed or its deadline has passed.
  /// The creator is told the first time someone answers.
  /// Errors: POLL_NOT_FOUND, POLL_NOT_OPEN, SLOT_NOT_FOUND, ANSWER_INVALID,
  /// SLOT_DUPLICATE, COMMENT_TOO_LONG, TOO_MANY_PARTICIPANTS, RATE_LIMITED.
  $async.Future<AnswerPollResponse> answerPoll(
          $pb.ClientContext? ctx, AnswerPollRequest request) =>
      _client.invoke<AnswerPollResponse>(
          ctx, 'PollService', 'AnswerPoll', request, AnswerPollResponse());

  /// Stops taking answers (creator only). Polls also close by themselves at
  /// their deadline.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_NOT_OPEN, RATE_LIMITED.
  $async.Future<ClosePollResponse> closePoll(
          $pb.ClientContext? ctx, ClosePollRequest request) =>
      _client.invoke<ClosePollResponse>(
          ctx, 'PollService', 'ClosePoll', request, ClosePollResponse());

  /// Takes answers again (creator only); a deadline in the past is dropped.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_NOT_CLOSED (open already,
  /// or finalized), RATE_LIMITED.
  $async.Future<ReopenPollResponse> reopenPoll(
          $pb.ClientContext? ctx, ReopenPollRequest request) =>
      _client.invoke<ReopenPollResponse>(
          ctx, 'PollService', 'ReopenPoll', request, ReopenPollResponse());

  /// Picks a slot (creator only) and turns the poll into a plan: the creator
  /// hosts it and everyone who answered ○ or △ for the slot is invited.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_FINALIZED, SLOT_NOT_FOUND,
  /// SLOT_REQUIRED (no slot given and nobody answered yet), PLACE_INVALID,
  /// EMOJI_INVALID, DESCRIPTION_TOO_LONG.
  $async.Future<FinalizePollResponse> finalizePoll(
          $pb.ClientContext? ctx, FinalizePollRequest request) =>
      _client.invoke<FinalizePollResponse>(
          ctx, 'PollService', 'FinalizePoll', request, FinalizePollResponse());

  /// Deletes a poll (creator only). A plan made from it stays.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR.
  $async.Future<DeletePollResponse> deletePoll(
          $pb.ClientContext? ctx, DeletePollRequest request) =>
      _client.invoke<DeletePollResponse>(
          ctx, 'PollService', 'DeletePoll', request, DeletePollResponse());

  /// Leaves a poll: the caller's answers go with them and the creator cannot
  /// invite them again. (Through the link of an open poll they can still come
  /// back by themselves.) Errors: POLL_NOT_FOUND, CREATOR_CANNOT_LEAVE.
  $async.Future<LeavePollResponse> leavePoll(
          $pb.ClientContext? ctx, LeavePollRequest request) =>
      _client.invoke<LeavePollResponse>(
          ctx, 'PollService', 'LeavePoll', request, LeavePollResponse());

  /// Takes someone out of a poll, with their answers (creator only). The poll
  /// is gone for them, even through its link, unless they are invited again.
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, PARTICIPANT_NOT_FOUND,
  /// CANNOT_REMOVE_CREATOR, RATE_LIMITED.
  $async.Future<RemovePollParticipantResponse> removePollParticipant(
          $pb.ClientContext? ctx, RemovePollParticipantRequest request) =>
      _client.invoke<RemovePollParticipantResponse>(ctx, 'PollService',
          'RemovePollParticipant', request, RemovePollParticipantResponse());

  /// Nudges the invited people who have not answered (creator only, limited
  /// per poll; the server also does it once by itself).
  /// Errors: POLL_NOT_FOUND, NOT_THE_CREATOR, POLL_NOT_OPEN, RATE_LIMITED.
  $async.Future<RemindPollParticipantsResponse> remindPollParticipants(
          $pb.ClientContext? ctx, RemindPollParticipantsRequest request) =>
      _client.invoke<RemindPollParticipantsResponse>(ctx, 'PollService',
          'RemindPollParticipants', request, RemindPollParticipantsResponse());
}

/// Countdowns to a day, "days since" counters for a friendship or a couple,
/// and friends' birthdays.
class AnniversaryServiceApi {
  final $pb.RpcClient _client;

  AnniversaryServiceApi(this._client);

  /// A countdown to a day: an exam, a festival, a concert, a trip.
  /// Errors: TITLE_REQUIRED, TITLE_TOO_LONG, EMOJI_INVALID, DATE_INVALID (not
  /// a date, or a one-off day that has passed), SHARED_WITH_REQUIRED,
  /// TOO_MANY_SHARED, NOT_FRIENDS, TOO_MANY_COUNTDOWNS, TOO_MANY_PINNED (more
  /// than 3 on the profile), RATE_LIMITED.
  $async.Future<CreateCountdownResponse> createCountdown(
          $pb.ClientContext? ctx, CreateCountdownRequest request) =>
      _client.invoke<CreateCountdownResponse>(ctx, 'AnniversaryService',
          'CreateCountdown', request, CreateCountdownResponse());

  /// Changes a countdown of the caller's; sharing is replaced together with
  /// `shared_with_ids`. Errors: COUNTDOWN_NOT_FOUND (also for someone else's),
  /// and the errors of CreateCountdown.
  $async.Future<UpdateCountdownResponse> updateCountdown(
          $pb.ClientContext? ctx, UpdateCountdownRequest request) =>
      _client.invoke<UpdateCountdownResponse>(ctx, 'AnniversaryService',
          'UpdateCountdown', request, UpdateCountdownResponse());

  /// Deletes a countdown of the caller's. Errors: COUNTDOWN_NOT_FOUND.
  $async.Future<DeleteCountdownResponse> deleteCountdown(
          $pb.ClientContext? ctx, DeleteCountdownRequest request) =>
      _client.invoke<DeleteCountdownResponse>(ctx, 'AnniversaryService',
          'DeleteCountdown', request, DeleteCountdownResponse());

  /// One countdown: the caller's own, one shared with them, or one a friend
  /// pinned to their profile. Errors: COUNTDOWN_NOT_FOUND.
  $async.Future<GetCountdownResponse> getCountdown(
          $pb.ClientContext? ctx, GetCountdownRequest request) =>
      _client.invoke<GetCountdownResponse>(ctx, 'AnniversaryService',
          'GetCountdown', request, GetCountdownResponse());

  /// The caller's countdowns and the ones friends shared with them, nearest
  /// day first; days that have passed come last.
  $async.Future<ListCountdownsResponse> listCountdowns(
          $pb.ClientContext? ctx, ListCountdownsRequest request) =>
      _client.invoke<ListCountdownsResponse>(ctx, 'AnniversaryService',
          'ListCountdowns', request, ListCountdownsResponse());

  /// Starts a "days since we became friends" counter with a friend. It belongs
  /// to both, and both see it. The start defaults to the day the friendship
  /// began. Errors: NOT_FRIENDS, ANNIVERSARY_EXISTS, DATE_INVALID, RATE_LIMITED.
  $async.Future<StartFriendshipCounterResponse> startFriendshipCounter(
          $pb.ClientContext? ctx, StartFriendshipCounterRequest request) =>
      _client.invoke<StartFriendshipCounterResponse>(ctx, 'AnniversaryService',
          'StartFriendshipCounter', request, StartFriendshipCounterResponse());

  /// Invites a friend to a couple counter. It only exists once they accept.
  /// Errors: NOT_FRIENDS, ANNIVERSARY_EXISTS (the two already have one, or an
  /// invitation between them is waiting), ALREADY_IN_COUPLE (the caller is),
  /// INVITE_PENDING (the caller already invited someone else), DATE_INVALID,
  /// RATE_LIMITED.
  $async.Future<InviteCoupleResponse> inviteCouple(
          $pb.ClientContext? ctx, InviteCoupleRequest request) =>
      _client.invoke<InviteCoupleResponse>(ctx, 'AnniversaryService',
          'InviteCouple', request, InviteCoupleResponse());

  /// Accepts or declines a couple invitation addressed to the caller.
  /// Declining removes it without telling the sender. Accepting withdraws the
  /// invitations either of the two still had out to other people.
  /// Errors: ANNIVERSARY_NOT_FOUND (also when the sender has paired up with
  /// someone else meanwhile: the invitation is gone, as if withdrawn),
  /// ALREADY_IN_COUPLE (the caller is).
  $async.Future<RespondCoupleInviteResponse> respondCoupleInvite(
          $pb.ClientContext? ctx, RespondCoupleInviteRequest request) =>
      _client.invoke<RespondCoupleInviteResponse>(ctx, 'AnniversaryService',
          'RespondCoupleInvite', request, RespondCoupleInviteResponse());

  /// Changes a counter; either of the two may. `show_on_profile` is the
  /// caller's own choice: a couple counter appears on both profiles only when
  /// both chose to show it. Errors: ANNIVERSARY_NOT_FOUND (also for an
  /// invitation: those are answered or withdrawn, not edited), DATE_INVALID,
  /// TITLE_TOO_LONG, EMOJI_INVALID, NOT_A_COUPLE (`show_on_profile` on a
  /// friendship counter), RATE_LIMITED.
  $async.Future<UpdateAnniversaryResponse> updateAnniversary(
          $pb.ClientContext? ctx, UpdateAnniversaryRequest request) =>
      _client.invoke<UpdateAnniversaryResponse>(ctx, 'AnniversaryService',
          'UpdateAnniversary', request, UpdateAnniversaryResponse());

  /// Ends a counter or withdraws an invitation; either of the two may.
  /// Errors: ANNIVERSARY_NOT_FOUND.
  $async.Future<EndAnniversaryResponse> endAnniversary(
          $pb.ClientContext? ctx, EndAnniversaryRequest request) =>
      _client.invoke<EndAnniversaryResponse>(ctx, 'AnniversaryService',
          'EndAnniversary', request, EndAnniversaryResponse());

  /// The caller's counters, and the couple invitations waiting for them.
  $async.Future<ListAnniversariesResponse> listAnniversaries(
          $pb.ClientContext? ctx, ListAnniversariesRequest request) =>
      _client.invoke<ListAnniversariesResponse>(ctx, 'AnniversaryService',
          'ListAnniversaries', request, ListAnniversariesResponse());

  /// Birthdays of the friends who share theirs, next one first. Read-only:
  /// birthdays come from the account. Only the month and the day are shared.
  $async.Future<ListBirthdaysResponse> listBirthdays(
          $pb.ClientContext? ctx, ListBirthdaysRequest request) =>
      _client.invoke<ListBirthdaysResponse>(ctx, 'AnniversaryService',
          'ListBirthdays', request, ListBirthdaysResponse());

  /// The caller's settings of this domain.
  $async.Future<GetPlansSettingsResponse> getPlansSettings(
          $pb.ClientContext? ctx, GetPlansSettingsRequest request) =>
      _client.invoke<GetPlansSettingsResponse>(ctx, 'AnniversaryService',
          'GetPlansSettings', request, GetPlansSettingsResponse());

  /// Changes the settings present in the request; the others keep their value.
  $async.Future<UpdatePlansSettingsResponse> updatePlansSettings(
          $pb.ClientContext? ctx, UpdatePlansSettingsRequest request) =>
      _client.invoke<UpdatePlansSettingsResponse>(ctx, 'AnniversaryService',
          'UpdatePlansSettings', request, UpdatePlansSettingsResponse());
}

/// One month of everything dated.
class CalendarServiceApi {
  final $pb.RpcClient _client;

  CalendarServiceApi(this._client);

  /// Everything dated for the caller in a month, in one list sorted by day and
  /// time: plans, poll deadlines, countdowns, anniversary milestones and
  /// birthdays. Errors: MONTH_INVALID, TIME_ZONE_INVALID.
  $async.Future<GetCalendarResponse> getCalendar(
          $pb.ClientContext? ctx, GetCalendarRequest request) =>
      _client.invoke<GetCalendarResponse>(ctx, 'CalendarService', 'GetCalendar',
          request, GetCalendarResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
