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

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import 'quest.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'quest.pbenum.dart';

/// Where a player stands on the level curve.
///
/// Level L is reached at `25 × (L − 1) × (L + 2)` total XP: level 2 takes 100
/// XP and every further level 50 XP more than the one before.
class LevelProgress extends $pb.GeneratedMessage {
  factory LevelProgress({
    $core.int? level,
    $fixnum.Int64? totalXp,
    $fixnum.Int64? xpIntoLevel,
    $fixnum.Int64? xpForNextLevel,
  }) {
    final result = LevelProgress._();
    if (level != null) result.level = level;
    if (totalXp != null) result.totalXp = totalXp;
    if (xpIntoLevel != null) result.xpIntoLevel = xpIntoLevel;
    if (xpForNextLevel != null) result.xpForNextLevel = xpForNextLevel;
    return result;
  }

  LevelProgress._();

  factory LevelProgress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelProgress()..mergeFromBuffer(data, registry);
  factory LevelProgress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelProgress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LevelProgress',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: LevelProgress.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'level')
    ..aInt64(2, _omitFieldNames ? '' : 'totalXp')
    ..aInt64(3, _omitFieldNames ? '' : 'xpIntoLevel')
    ..aInt64(4, _omitFieldNames ? '' : 'xpForNextLevel')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelProgress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelProgress copyWith(void Function(LevelProgress) updates) =>
      super.copyWith((message) => updates(message as LevelProgress))
          as LevelProgress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LevelProgress() / LevelProgress.new instead')
  static LevelProgress create() => LevelProgress._();
  static $pb.GeneratedMessage $_createMessage() => LevelProgress._();
  @$core.override
  LevelProgress createEmptyInstance() => LevelProgress._();
  @$core.pragma('dart2js:noInline')
  static LevelProgress getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LevelProgress>(
          LevelProgress.$_createMessage);
  static LevelProgress? _defaultInstance;

  /// Starts at 1.
  @$pb.TagNumber(1)
  $core.int get level => $_getIZ(0);
  @$pb.TagNumber(1)
  set level($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLevel() => $_has(0);
  @$pb.TagNumber(1)
  void clearLevel() => $_clearField(1);

  /// Everything ever earned. XP is never taken away.
  @$pb.TagNumber(2)
  $fixnum.Int64 get totalXp => $_getI64(1);
  @$pb.TagNumber(2)
  set totalXp($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTotalXp() => $_has(1);
  @$pb.TagNumber(2)
  void clearTotalXp() => $_clearField(2);

  /// XP earned since reaching `level`.
  @$pb.TagNumber(3)
  $fixnum.Int64 get xpIntoLevel => $_getI64(2);
  @$pb.TagNumber(3)
  set xpIntoLevel($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasXpIntoLevel() => $_has(2);
  @$pb.TagNumber(3)
  void clearXpIntoLevel() => $_clearField(3);

  /// XP between `level` and the next one.
  @$pb.TagNumber(4)
  $fixnum.Int64 get xpForNextLevel => $_getI64(3);
  @$pb.TagNumber(4)
  set xpForNextLevel($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasXpForNextLevel() => $_has(3);
  @$pb.TagNumber(4)
  void clearXpForNextLevel() => $_clearField(4);
}

/// A group of rules sharing one daily cap, e.g. everything done in chat.
class XpSource extends $pb.GeneratedMessage {
  factory XpSource({
    $core.String? key,
    $0.LocalizedText? name,
    $core.String? emoji,
    $core.int? dailyCap,
  }) {
    final result = XpSource._();
    if (key != null) result.key = key;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (dailyCap != null) result.dailyCap = dailyCap;
    return result;
  }

  XpSource._();

  factory XpSource.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpSource()..mergeFromBuffer(data, registry);
  factory XpSource.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpSource()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'XpSource',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: XpSource.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aI(4, _omitFieldNames ? '' : 'dailyCap')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpSource clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpSource copyWith(void Function(XpSource) updates) =>
      super.copyWith((message) => updates(message as XpSource)) as XpSource;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use XpSource() / XpSource.new instead')
  static XpSource create() => XpSource._();
  static $pb.GeneratedMessage $_createMessage() => XpSource._();
  @$core.override
  XpSource createEmptyInstance() => XpSource._();
  @$core.pragma('dart2js:noInline')
  static XpSource getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<XpSource>(XpSource.$_createMessage);
  static XpSource? _defaultInstance;

  /// Stable key: `chat`, `friends`, `map`, `study`, `missions`, ...
  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get name => $_getN(1);
  @$pb.TagNumber(2)
  set name($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureName() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// Most XP the source gives per local day; 0 = no cap (rewards that are
  /// limited by themselves, such as mission claims).
  @$pb.TagNumber(4)
  $core.int get dailyCap => $_getIZ(3);
  @$pb.TagNumber(4)
  set dailyCap($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDailyCap() => $_has(3);
  @$pb.TagNumber(4)
  void clearDailyCap() => $_clearField(4);
}

/// Today's earnings from one source.
class SourceProgress extends $pb.GeneratedMessage {
  factory SourceProgress({
    XpSource? source,
    $core.int? xpToday,
    $core.bool? capped,
  }) {
    final result = SourceProgress._();
    if (source != null) result.source = source;
    if (xpToday != null) result.xpToday = xpToday;
    if (capped != null) result.capped = capped;
    return result;
  }

  SourceProgress._();

  factory SourceProgress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SourceProgress()..mergeFromBuffer(data, registry);
  factory SourceProgress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SourceProgress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SourceProgress',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: SourceProgress.$_createMessage)
    ..aOM<XpSource>(1, _omitFieldNames ? '' : 'source',
        subBuilder: XpSource.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'xpToday')
    ..aOB(3, _omitFieldNames ? '' : 'capped')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SourceProgress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SourceProgress copyWith(void Function(SourceProgress) updates) =>
      super.copyWith((message) => updates(message as SourceProgress))
          as SourceProgress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SourceProgress() / SourceProgress.new instead')
  static SourceProgress create() => SourceProgress._();
  static $pb.GeneratedMessage $_createMessage() => SourceProgress._();
  @$core.override
  SourceProgress createEmptyInstance() => SourceProgress._();
  @$core.pragma('dart2js:noInline')
  static SourceProgress getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SourceProgress>(
          SourceProgress.$_createMessage);
  static SourceProgress? _defaultInstance;

  @$pb.TagNumber(1)
  XpSource get source => $_getN(0);
  @$pb.TagNumber(1)
  set source(XpSource value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);
  @$pb.TagNumber(1)
  XpSource ensureSource() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get xpToday => $_getIZ(1);
  @$pb.TagNumber(2)
  set xpToday($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasXpToday() => $_has(1);
  @$pb.TagNumber(2)
  void clearXpToday() => $_clearField(2);

  /// The cap is reached: more of the same earns nothing until tomorrow.
  @$pb.TagNumber(3)
  $core.bool get capped => $_getBF(2);
  @$pb.TagNumber(3)
  set capped($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCapped() => $_has(2);
  @$pb.TagNumber(3)
  void clearCapped() => $_clearField(3);
}

class Progress extends $pb.GeneratedMessage {
  factory Progress({
    LevelProgress? level,
    $core.int? xpToday,
    $core.Iterable<SourceProgress>? sources,
    $core.String? today,
    $core.String? timeZone,
    $1.Timestamp? dayResetsAt,
    Title? title,
    $core.int? badgeCount,
    $core.int? activeDays,
  }) {
    final result = Progress._();
    if (level != null) result.level = level;
    if (xpToday != null) result.xpToday = xpToday;
    if (sources != null) result.sources.addAll(sources);
    if (today != null) result.today = today;
    if (timeZone != null) result.timeZone = timeZone;
    if (dayResetsAt != null) result.dayResetsAt = dayResetsAt;
    if (title != null) result.title = title;
    if (badgeCount != null) result.badgeCount = badgeCount;
    if (activeDays != null) result.activeDays = activeDays;
    return result;
  }

  Progress._();

  factory Progress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Progress()..mergeFromBuffer(data, registry);
  factory Progress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Progress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Progress',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Progress.$_createMessage)
    ..aOM<LevelProgress>(1, _omitFieldNames ? '' : 'level',
        subBuilder: LevelProgress.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'xpToday')
    ..pPM<SourceProgress>(3, _omitFieldNames ? '' : 'sources',
        subBuilder: SourceProgress.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'today')
    ..aOS(5, _omitFieldNames ? '' : 'timeZone')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'dayResetsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<Title>(7, _omitFieldNames ? '' : 'title',
        subBuilder: Title.$_createMessage)
    ..aI(8, _omitFieldNames ? '' : 'badgeCount')
    ..aI(9, _omitFieldNames ? '' : 'activeDays')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Progress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Progress copyWith(void Function(Progress) updates) =>
      super.copyWith((message) => updates(message as Progress)) as Progress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Progress() / Progress.new instead')
  static Progress create() => Progress._();
  static $pb.GeneratedMessage $_createMessage() => Progress._();
  @$core.override
  Progress createEmptyInstance() => Progress._();
  @$core.pragma('dart2js:noInline')
  static Progress getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Progress>(Progress.$_createMessage);
  static Progress? _defaultInstance;

  @$pb.TagNumber(1)
  LevelProgress get level => $_getN(0);
  @$pb.TagNumber(1)
  set level(LevelProgress value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLevel() => $_has(0);
  @$pb.TagNumber(1)
  void clearLevel() => $_clearField(1);
  @$pb.TagNumber(1)
  LevelProgress ensureLevel() => $_ensure(0);

  /// XP earned today from all sources.
  @$pb.TagNumber(2)
  $core.int get xpToday => $_getIZ(1);
  @$pb.TagNumber(2)
  set xpToday($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasXpToday() => $_has(1);
  @$pb.TagNumber(2)
  void clearXpToday() => $_clearField(2);

  /// Every source, including those that earned nothing today.
  @$pb.TagNumber(3)
  $pb.PbList<SourceProgress> get sources => $_getList(2);

  /// The caller's current local date and the zone it was computed in.
  @$pb.TagNumber(4)
  $core.String get today => $_getSZ(3);
  @$pb.TagNumber(4)
  set today($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasToday() => $_has(3);
  @$pb.TagNumber(4)
  void clearToday() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get timeZone => $_getSZ(4);
  @$pb.TagNumber(5)
  set timeZone($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTimeZone() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimeZone() => $_clearField(5);

  /// Local midnight: when `xp_today`, the caps and the daily missions reset.
  @$pb.TagNumber(6)
  $1.Timestamp get dayResetsAt => $_getN(5);
  @$pb.TagNumber(6)
  set dayResetsAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDayResetsAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearDayResetsAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDayResetsAt() => $_ensure(5);

  /// The title shown next to the name; unset when none is selected.
  @$pb.TagNumber(7)
  Title get title => $_getN(6);
  @$pb.TagNumber(7)
  set title(Title value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasTitle() => $_has(6);
  @$pb.TagNumber(7)
  void clearTitle() => $_clearField(7);
  @$pb.TagNumber(7)
  Title ensureTitle() => $_ensure(6);

  /// Badges earned so far.
  @$pb.TagNumber(8)
  $core.int get badgeCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set badgeCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBadgeCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearBadgeCount() => $_clearField(8);

  /// Days on which the caller earned any XP. Counted, not consecutive: a
  /// day off costs nothing.
  @$pb.TagNumber(9)
  $core.int get activeDays => $_getIZ(8);
  @$pb.TagNumber(9)
  set activeDays($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasActiveDays() => $_has(8);
  @$pb.TagNumber(9)
  void clearActiveDays() => $_clearField(9);
}

class GetProgressRequest extends $pb.GeneratedMessage {
  factory GetProgressRequest() => GetProgressRequest._();

  GetProgressRequest._();

  factory GetProgressRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProgressRequest()..mergeFromBuffer(data, registry);
  factory GetProgressRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProgressRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProgressRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetProgressRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProgressRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProgressRequest copyWith(void Function(GetProgressRequest) updates) =>
      super.copyWith((message) => updates(message as GetProgressRequest))
          as GetProgressRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetProgressRequest() / GetProgressRequest.new instead')
  static GetProgressRequest create() => GetProgressRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetProgressRequest._();
  @$core.override
  GetProgressRequest createEmptyInstance() => GetProgressRequest._();
  @$core.pragma('dart2js:noInline')
  static GetProgressRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetProgressRequest>(
          GetProgressRequest.$_createMessage);
  static GetProgressRequest? _defaultInstance;
}

class GetProgressResponse extends $pb.GeneratedMessage {
  factory GetProgressResponse({
    Progress? progress,
  }) {
    final result = GetProgressResponse._();
    if (progress != null) result.progress = progress;
    return result;
  }

  GetProgressResponse._();

  factory GetProgressResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProgressResponse()..mergeFromBuffer(data, registry);
  factory GetProgressResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProgressResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProgressResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetProgressResponse.$_createMessage)
    ..aOM<Progress>(1, _omitFieldNames ? '' : 'progress',
        subBuilder: Progress.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProgressResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetProgressResponse copyWith(void Function(GetProgressResponse) updates) =>
      super.copyWith((message) => updates(message as GetProgressResponse))
          as GetProgressResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetProgressResponse() / GetProgressResponse.new instead')
  static GetProgressResponse create() => GetProgressResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetProgressResponse._();
  @$core.override
  GetProgressResponse createEmptyInstance() => GetProgressResponse._();
  @$core.pragma('dart2js:noInline')
  static GetProgressResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetProgressResponse>(
          GetProgressResponse.$_createMessage);
  static GetProgressResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Progress get progress => $_getN(0);
  @$pb.TagNumber(1)
  set progress(Progress value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProgress() => $_has(0);
  @$pb.TagNumber(1)
  void clearProgress() => $_clearField(1);
  @$pb.TagNumber(1)
  Progress ensureProgress() => $_ensure(0);
}

/// XP of one local day.
class XpDay extends $pb.GeneratedMessage {
  factory XpDay({
    $core.String? date,
    $core.int? xp,
    $core.Iterable<XpDaySource>? sources,
  }) {
    final result = XpDay._();
    if (date != null) result.date = date;
    if (xp != null) result.xp = xp;
    if (sources != null) result.sources.addAll(sources);
    return result;
  }

  XpDay._();

  factory XpDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpDay()..mergeFromBuffer(data, registry);
  factory XpDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'XpDay',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: XpDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'xp')
    ..pPM<XpDaySource>(3, _omitFieldNames ? '' : 'sources',
        subBuilder: XpDaySource.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpDay copyWith(void Function(XpDay) updates) =>
      super.copyWith((message) => updates(message as XpDay)) as XpDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use XpDay() / XpDay.new instead')
  static XpDay create() => XpDay._();
  static $pb.GeneratedMessage $_createMessage() => XpDay._();
  @$core.override
  XpDay createEmptyInstance() => XpDay._();
  @$core.pragma('dart2js:noInline')
  static XpDay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<XpDay>(XpDay.$_createMessage);
  static XpDay? _defaultInstance;

  /// `YYYY-MM-DD`.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get xp => $_getIZ(1);
  @$pb.TagNumber(2)
  set xp($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasXp() => $_has(1);
  @$pb.TagNumber(2)
  void clearXp() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<XpDaySource> get sources => $_getList(2);
}

class XpDaySource extends $pb.GeneratedMessage {
  factory XpDaySource({
    $core.String? source,
    $core.int? xp,
  }) {
    final result = XpDaySource._();
    if (source != null) result.source = source;
    if (xp != null) result.xp = xp;
    return result;
  }

  XpDaySource._();

  factory XpDaySource.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpDaySource()..mergeFromBuffer(data, registry);
  factory XpDaySource.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpDaySource()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'XpDaySource',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: XpDaySource.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'source')
    ..aI(2, _omitFieldNames ? '' : 'xp')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpDaySource clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpDaySource copyWith(void Function(XpDaySource) updates) =>
      super.copyWith((message) => updates(message as XpDaySource))
          as XpDaySource;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use XpDaySource() / XpDaySource.new instead')
  static XpDaySource create() => XpDaySource._();
  static $pb.GeneratedMessage $_createMessage() => XpDaySource._();
  @$core.override
  XpDaySource createEmptyInstance() => XpDaySource._();
  @$core.pragma('dart2js:noInline')
  static XpDaySource getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<XpDaySource>(
          XpDaySource.$_createMessage);
  static XpDaySource? _defaultInstance;

  /// `XpSource.key`.
  @$pb.TagNumber(1)
  $core.String get source => $_getSZ(0);
  @$pb.TagNumber(1)
  set source($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get xp => $_getIZ(1);
  @$pb.TagNumber(2)
  set xp($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasXp() => $_has(1);
  @$pb.TagNumber(2)
  void clearXp() => $_clearField(2);
}

class ListXpHistoryRequest extends $pb.GeneratedMessage {
  factory ListXpHistoryRequest({
    $0.PageRequest? page,
  }) {
    final result = ListXpHistoryRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListXpHistoryRequest._();

  factory ListXpHistoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListXpHistoryRequest()..mergeFromBuffer(data, registry);
  factory ListXpHistoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListXpHistoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListXpHistoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListXpHistoryRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListXpHistoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListXpHistoryRequest copyWith(void Function(ListXpHistoryRequest) updates) =>
      super.copyWith((message) => updates(message as ListXpHistoryRequest))
          as ListXpHistoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListXpHistoryRequest() / ListXpHistoryRequest.new instead')
  static ListXpHistoryRequest create() => ListXpHistoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListXpHistoryRequest._();
  @$core.override
  ListXpHistoryRequest createEmptyInstance() => ListXpHistoryRequest._();
  @$core.pragma('dart2js:noInline')
  static ListXpHistoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListXpHistoryRequest>(
          ListXpHistoryRequest.$_createMessage);
  static ListXpHistoryRequest? _defaultInstance;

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

class ListXpHistoryResponse extends $pb.GeneratedMessage {
  factory ListXpHistoryResponse({
    $core.Iterable<XpDay>? days,
    $0.PageInfo? page,
  }) {
    final result = ListXpHistoryResponse._();
    if (days != null) result.days.addAll(days);
    if (page != null) result.page = page;
    return result;
  }

  ListXpHistoryResponse._();

  factory ListXpHistoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListXpHistoryResponse()..mergeFromBuffer(data, registry);
  factory ListXpHistoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListXpHistoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListXpHistoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListXpHistoryResponse.$_createMessage)
    ..pPM<XpDay>(1, _omitFieldNames ? '' : 'days',
        subBuilder: XpDay.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListXpHistoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListXpHistoryResponse copyWith(
          void Function(ListXpHistoryResponse) updates) =>
      super.copyWith((message) => updates(message as ListXpHistoryResponse))
          as ListXpHistoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListXpHistoryResponse() / ListXpHistoryResponse.new instead')
  static ListXpHistoryResponse create() => ListXpHistoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListXpHistoryResponse._();
  @$core.override
  ListXpHistoryResponse createEmptyInstance() => ListXpHistoryResponse._();
  @$core.pragma('dart2js:noInline')
  static ListXpHistoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListXpHistoryResponse>(
          ListXpHistoryResponse.$_createMessage);
  static ListXpHistoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<XpDay> get days => $_getList(0);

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

/// One row of the rule table: something that earns XP.
class EarningRule extends $pb.GeneratedMessage {
  factory EarningRule({
    $core.String? key,
    $core.String? source,
    $0.LocalizedText? text,
    $core.int? xp,
    $0.LocalizedText? perUnit,
    $core.bool? countsForStreak,
    $core.bool? live,
  }) {
    final result = EarningRule._();
    if (key != null) result.key = key;
    if (source != null) result.source = source;
    if (text != null) result.text = text;
    if (xp != null) result.xp = xp;
    if (perUnit != null) result.perUnit = perUnit;
    if (countsForStreak != null) result.countsForStreak = countsForStreak;
    if (live != null) result.live = live;
    return result;
  }

  EarningRule._();

  factory EarningRule.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningRule()..mergeFromBuffer(data, registry);
  factory EarningRule.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningRule()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EarningRule',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: EarningRule.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..aOS(2, _omitFieldNames ? '' : 'source')
    ..aOM<$0.LocalizedText>(3, _omitFieldNames ? '' : 'text',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'xp')
    ..aOM<$0.LocalizedText>(5, _omitFieldNames ? '' : 'perUnit',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'countsForStreak')
    ..aOB(7, _omitFieldNames ? '' : 'live')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningRule clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningRule copyWith(void Function(EarningRule) updates) =>
      super.copyWith((message) => updates(message as EarningRule))
          as EarningRule;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EarningRule() / EarningRule.new instead')
  static EarningRule create() => EarningRule._();
  static $pb.GeneratedMessage $_createMessage() => EarningRule._();
  @$core.override
  EarningRule createEmptyInstance() => EarningRule._();
  @$core.pragma('dart2js:noInline')
  static EarningRule getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EarningRule>(
          EarningRule.$_createMessage);
  static EarningRule? _defaultInstance;

  /// Stable key, e.g. `chat.message`.
  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);

  /// `XpSource.key` of the cap it counts against.
  @$pb.TagNumber(2)
  $core.String get source => $_getSZ(1);
  @$pb.TagNumber(2)
  set source($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  /// What to do, e.g. 「メッセージを送る」.
  @$pb.TagNumber(3)
  $0.LocalizedText get text => $_getN(2);
  @$pb.TagNumber(3)
  set text($0.LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LocalizedText ensureText() => $_ensure(2);

  /// XP per action, or per unit when `per_unit` is set.
  @$pb.TagNumber(4)
  $core.int get xp => $_getIZ(3);
  @$pb.TagNumber(4)
  set xp($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasXp() => $_has(3);
  @$pb.TagNumber(4)
  void clearXp() => $_clearField(4);

  /// What one unit is when XP scales with an amount (「1分」 for study time);
  /// unset for rules that pay per action.
  @$pb.TagNumber(5)
  $0.LocalizedText get perUnit => $_getN(4);
  @$pb.TagNumber(5)
  set perUnit($0.LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPerUnit() => $_has(4);
  @$pb.TagNumber(5)
  void clearPerUnit() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LocalizedText ensurePerUnit() => $_ensure(4);

  /// Doing this towards a friend counts for the streak with them.
  @$pb.TagNumber(6)
  $core.bool get countsForStreak => $_getBF(5);
  @$pb.TagNumber(6)
  set countsForStreak($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCountsForStreak() => $_has(5);
  @$pb.TagNumber(6)
  void clearCountsForStreak() => $_clearField(6);

  /// Something has triggered the rule recently on this server. Rules of
  /// features that are not in use yet are listed but not live; missions are
  /// only drawn from live rules.
  @$pb.TagNumber(7)
  $core.bool get live => $_getBF(6);
  @$pb.TagNumber(7)
  set live($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLive() => $_has(6);
  @$pb.TagNumber(7)
  void clearLive() => $_clearField(7);
}

/// Parameters of the level curve, for clients that draw it.
class LevelCurve extends $pb.GeneratedMessage {
  factory LevelCurve({
    $core.int? firstLevelXp,
    $core.int? stepXp,
    $core.Iterable<$fixnum.Int64>? thresholds,
    $core.int? levelUpCoins,
    $core.int? milestoneLevelCoins,
  }) {
    final result = LevelCurve._();
    if (firstLevelXp != null) result.firstLevelXp = firstLevelXp;
    if (stepXp != null) result.stepXp = stepXp;
    if (thresholds != null) result.thresholds.addAll(thresholds);
    if (levelUpCoins != null) result.levelUpCoins = levelUpCoins;
    if (milestoneLevelCoins != null)
      result.milestoneLevelCoins = milestoneLevelCoins;
    return result;
  }

  LevelCurve._();

  factory LevelCurve.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelCurve()..mergeFromBuffer(data, registry);
  factory LevelCurve.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelCurve()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LevelCurve',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: LevelCurve.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'firstLevelXp')
    ..aI(2, _omitFieldNames ? '' : 'stepXp')
    ..p<$fixnum.Int64>(
        3, _omitFieldNames ? '' : 'thresholds', $pb.PbFieldType.K6)
    ..aI(4, _omitFieldNames ? '' : 'levelUpCoins')
    ..aI(5, _omitFieldNames ? '' : 'milestoneLevelCoins')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelCurve clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelCurve copyWith(void Function(LevelCurve) updates) =>
      super.copyWith((message) => updates(message as LevelCurve)) as LevelCurve;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LevelCurve() / LevelCurve.new instead')
  static LevelCurve create() => LevelCurve._();
  static $pb.GeneratedMessage $_createMessage() => LevelCurve._();
  @$core.override
  LevelCurve createEmptyInstance() => LevelCurve._();
  @$core.pragma('dart2js:noInline')
  static LevelCurve getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LevelCurve>(LevelCurve.$_createMessage);
  static LevelCurve? _defaultInstance;

  /// XP from level 1 to level 2.
  @$pb.TagNumber(1)
  $core.int get firstLevelXp => $_getIZ(0);
  @$pb.TagNumber(1)
  set firstLevelXp($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFirstLevelXp() => $_has(0);
  @$pb.TagNumber(1)
  void clearFirstLevelXp() => $_clearField(1);

  /// How much more XP each level takes than the one before.
  @$pb.TagNumber(2)
  $core.int get stepXp => $_getIZ(1);
  @$pb.TagNumber(2)
  set stepXp($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStepXp() => $_has(1);
  @$pb.TagNumber(2)
  void clearStepXp() => $_clearField(2);

  /// Total XP at which levels 2, 3, ... are reached (the first 50).
  @$pb.TagNumber(3)
  $pb.PbList<$fixnum.Int64> get thresholds => $_getList(2);

  /// Coins granted on every level-up, and on every tenth level instead.
  @$pb.TagNumber(4)
  $core.int get levelUpCoins => $_getIZ(3);
  @$pb.TagNumber(4)
  set levelUpCoins($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLevelUpCoins() => $_has(3);
  @$pb.TagNumber(4)
  void clearLevelUpCoins() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get milestoneLevelCoins => $_getIZ(4);
  @$pb.TagNumber(5)
  set milestoneLevelCoins($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMilestoneLevelCoins() => $_has(4);
  @$pb.TagNumber(5)
  void clearMilestoneLevelCoins() => $_clearField(5);
}

class ListEarningRulesRequest extends $pb.GeneratedMessage {
  factory ListEarningRulesRequest() => ListEarningRulesRequest._();

  ListEarningRulesRequest._();

  factory ListEarningRulesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEarningRulesRequest()..mergeFromBuffer(data, registry);
  factory ListEarningRulesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEarningRulesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEarningRulesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListEarningRulesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEarningRulesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEarningRulesRequest copyWith(
          void Function(ListEarningRulesRequest) updates) =>
      super.copyWith((message) => updates(message as ListEarningRulesRequest))
          as ListEarningRulesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEarningRulesRequest() / ListEarningRulesRequest.new instead')
  static ListEarningRulesRequest create() => ListEarningRulesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListEarningRulesRequest._();
  @$core.override
  ListEarningRulesRequest createEmptyInstance() => ListEarningRulesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListEarningRulesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEarningRulesRequest>(
          ListEarningRulesRequest.$_createMessage);
  static ListEarningRulesRequest? _defaultInstance;
}

class ListEarningRulesResponse extends $pb.GeneratedMessage {
  factory ListEarningRulesResponse({
    $core.Iterable<XpSource>? sources,
    $core.Iterable<EarningRule>? rules,
    LevelCurve? curve,
  }) {
    final result = ListEarningRulesResponse._();
    if (sources != null) result.sources.addAll(sources);
    if (rules != null) result.rules.addAll(rules);
    if (curve != null) result.curve = curve;
    return result;
  }

  ListEarningRulesResponse._();

  factory ListEarningRulesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEarningRulesResponse()..mergeFromBuffer(data, registry);
  factory ListEarningRulesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEarningRulesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEarningRulesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListEarningRulesResponse.$_createMessage)
    ..pPM<XpSource>(1, _omitFieldNames ? '' : 'sources',
        subBuilder: XpSource.$_createMessage)
    ..pPM<EarningRule>(2, _omitFieldNames ? '' : 'rules',
        subBuilder: EarningRule.$_createMessage)
    ..aOM<LevelCurve>(3, _omitFieldNames ? '' : 'curve',
        subBuilder: LevelCurve.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEarningRulesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEarningRulesResponse copyWith(
          void Function(ListEarningRulesResponse) updates) =>
      super.copyWith((message) => updates(message as ListEarningRulesResponse))
          as ListEarningRulesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEarningRulesResponse() / ListEarningRulesResponse.new instead')
  static ListEarningRulesResponse create() => ListEarningRulesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListEarningRulesResponse._();
  @$core.override
  ListEarningRulesResponse createEmptyInstance() =>
      ListEarningRulesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListEarningRulesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEarningRulesResponse>(
          ListEarningRulesResponse.$_createMessage);
  static ListEarningRulesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<XpSource> get sources => $_getList(0);

  @$pb.TagNumber(2)
  $pb.PbList<EarningRule> get rules => $_getList(1);

  @$pb.TagNumber(3)
  LevelCurve get curve => $_getN(2);
  @$pb.TagNumber(3)
  set curve(LevelCurve value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCurve() => $_has(2);
  @$pb.TagNumber(3)
  void clearCurve() => $_clearField(3);
  @$pb.TagNumber(3)
  LevelCurve ensureCurve() => $_ensure(2);
}

/// A title (称号) shown next to a player's name. Titles come with badges.
class Title extends $pb.GeneratedMessage {
  factory Title({
    $core.String? badgeKey,
    $0.LocalizedText? text,
  }) {
    final result = Title._();
    if (badgeKey != null) result.badgeKey = badgeKey;
    if (text != null) result.text = text;
    return result;
  }

  Title._();

  factory Title.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Title()..mergeFromBuffer(data, registry);
  factory Title.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Title()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Title',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Title.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'badgeKey')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'text',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Title clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Title copyWith(void Function(Title) updates) =>
      super.copyWith((message) => updates(message as Title)) as Title;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Title() / Title.new instead')
  static Title create() => Title._();
  static $pb.GeneratedMessage $_createMessage() => Title._();
  @$core.override
  Title createEmptyInstance() => Title._();
  @$core.pragma('dart2js:noInline')
  static Title getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Title>(Title.$_createMessage);
  static Title? _defaultInstance;

  /// The badge that grants it.
  @$pb.TagNumber(1)
  $core.String get badgeKey => $_getSZ(0);
  @$pb.TagNumber(1)
  set badgeKey($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBadgeKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearBadgeKey() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get text => $_getN(1);
  @$pb.TagNumber(2)
  set text($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureText() => $_ensure(1);
}

/// What a player shows of their quest progress.
class QuestProfile extends $pb.GeneratedMessage {
  factory QuestProfile({
    $0.UserSummary? user,
    $core.int? level,
    Title? title,
    $core.Iterable<Badge>? showcase,
    $core.int? badgeCount,
    Streak? streak,
    $core.bool? hidden,
  }) {
    final result = QuestProfile._();
    if (user != null) result.user = user;
    if (level != null) result.level = level;
    if (title != null) result.title = title;
    if (showcase != null) result.showcase.addAll(showcase);
    if (badgeCount != null) result.badgeCount = badgeCount;
    if (streak != null) result.streak = streak;
    if (hidden != null) result.hidden = hidden;
    return result;
  }

  QuestProfile._();

  factory QuestProfile.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestProfile()..mergeFromBuffer(data, registry);
  factory QuestProfile.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestProfile()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestProfile',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: QuestProfile.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'level')
    ..aOM<Title>(3, _omitFieldNames ? '' : 'title',
        subBuilder: Title.$_createMessage)
    ..pPM<Badge>(4, _omitFieldNames ? '' : 'showcase',
        subBuilder: Badge.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'badgeCount')
    ..aOM<Streak>(6, _omitFieldNames ? '' : 'streak',
        subBuilder: Streak.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'hidden')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestProfile clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestProfile copyWith(void Function(QuestProfile) updates) =>
      super.copyWith((message) => updates(message as QuestProfile))
          as QuestProfile;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestProfile() / QuestProfile.new instead')
  static QuestProfile create() => QuestProfile._();
  static $pb.GeneratedMessage $_createMessage() => QuestProfile._();
  @$core.override
  QuestProfile createEmptyInstance() => QuestProfile._();
  @$core.pragma('dart2js:noInline')
  static QuestProfile getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuestProfile>(
          QuestProfile.$_createMessage);
  static QuestProfile? _defaultInstance;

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
  $core.int get level => $_getIZ(1);
  @$pb.TagNumber(2)
  set level($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLevel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLevel() => $_clearField(2);

  @$pb.TagNumber(3)
  Title get title => $_getN(2);
  @$pb.TagNumber(3)
  set title(Title value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);
  @$pb.TagNumber(3)
  Title ensureTitle() => $_ensure(2);

  /// The badges the player chose to show, in their order.
  @$pb.TagNumber(4)
  $pb.PbList<Badge> get showcase => $_getList(3);

  @$pb.TagNumber(5)
  $core.int get badgeCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set badgeCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBadgeCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearBadgeCount() => $_clearField(5);

  /// The streak between the caller and this player; set only for friends.
  @$pb.TagNumber(6)
  Streak get streak => $_getN(5);
  @$pb.TagNumber(6)
  set streak(Streak value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStreak() => $_has(5);
  @$pb.TagNumber(6)
  void clearStreak() => $_clearField(6);
  @$pb.TagNumber(6)
  Streak ensureStreak() => $_ensure(5);

  /// The player keeps their quest progress off their profile: only `user`
  /// is set (and `streak`, which belongs to both friends).
  @$pb.TagNumber(7)
  $core.bool get hidden => $_getBF(6);
  @$pb.TagNumber(7)
  set hidden($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasHidden() => $_has(6);
  @$pb.TagNumber(7)
  void clearHidden() => $_clearField(7);
}

class GetProfileRequest extends $pb.GeneratedMessage {
  factory GetProfileRequest({
    $core.String? userId,
  }) {
    final result = GetProfileRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetProfileRequest._();

  factory GetProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileRequest()..mergeFromBuffer(data, registry);
  factory GetProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetProfileRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetProfileRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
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
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetProfileResponse extends $pb.GeneratedMessage {
  factory GetProfileResponse({
    QuestProfile? profile,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetProfileResponse.$_createMessage)
    ..aOM<QuestProfile>(1, _omitFieldNames ? '' : 'profile',
        subBuilder: QuestProfile.$_createMessage)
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
  QuestProfile get profile => $_getN(0);
  @$pb.TagNumber(1)
  set profile(QuestProfile value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProfile() => $_has(0);
  @$pb.TagNumber(1)
  void clearProfile() => $_clearField(1);
  @$pb.TagNumber(1)
  QuestProfile ensureProfile() => $_ensure(0);
}

/// A player's quest settings.
class Preferences extends $pb.GeneratedMessage {
  factory Preferences({
    $core.bool? showOnLeaderboards,
    $core.bool? showOnProfile,
    $core.bool? streakReminders,
  }) {
    final result = Preferences._();
    if (showOnLeaderboards != null)
      result.showOnLeaderboards = showOnLeaderboards;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (streakReminders != null) result.streakReminders = streakReminders;
    return result;
  }

  Preferences._();

  factory Preferences.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Preferences()..mergeFromBuffer(data, registry);
  factory Preferences.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Preferences()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Preferences',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Preferences.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'showOnLeaderboards')
    ..aOB(2, _omitFieldNames ? '' : 'showOnProfile')
    ..aOB(3, _omitFieldNames ? '' : 'streakReminders')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Preferences clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Preferences copyWith(void Function(Preferences) updates) =>
      super.copyWith((message) => updates(message as Preferences))
          as Preferences;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Preferences() / Preferences.new instead')
  static Preferences create() => Preferences._();
  static $pb.GeneratedMessage $_createMessage() => Preferences._();
  @$core.override
  Preferences createEmptyInstance() => Preferences._();
  @$core.pragma('dart2js:noInline')
  static Preferences getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Preferences>(
          Preferences.$_createMessage);
  static Preferences? _defaultInstance;

  /// Appear on friends' leaderboards and in season rankings. Default true.
  @$pb.TagNumber(1)
  $core.bool get showOnLeaderboards => $_getBF(0);
  @$pb.TagNumber(1)
  set showOnLeaderboards($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShowOnLeaderboards() => $_has(0);
  @$pb.TagNumber(1)
  void clearShowOnLeaderboards() => $_clearField(1);

  /// Show level, title and showcase on the profile. Default true.
  @$pb.TagNumber(2)
  $core.bool get showOnProfile => $_getBF(1);
  @$pb.TagNumber(2)
  set showOnProfile($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShowOnProfile() => $_has(1);
  @$pb.TagNumber(2)
  void clearShowOnProfile() => $_clearField(2);

  /// Be reminded when a streak is about to expire. Default true.
  @$pb.TagNumber(3)
  $core.bool get streakReminders => $_getBF(2);
  @$pb.TagNumber(3)
  set streakReminders($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStreakReminders() => $_has(2);
  @$pb.TagNumber(3)
  void clearStreakReminders() => $_clearField(3);
}

class GetPreferencesRequest extends $pb.GeneratedMessage {
  factory GetPreferencesRequest() => GetPreferencesRequest._();

  GetPreferencesRequest._();

  factory GetPreferencesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesRequest()..mergeFromBuffer(data, registry);
  factory GetPreferencesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPreferencesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetPreferencesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesRequest copyWith(
          void Function(GetPreferencesRequest) updates) =>
      super.copyWith((message) => updates(message as GetPreferencesRequest))
          as GetPreferencesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPreferencesRequest() / GetPreferencesRequest.new instead')
  static GetPreferencesRequest create() => GetPreferencesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPreferencesRequest._();
  @$core.override
  GetPreferencesRequest createEmptyInstance() => GetPreferencesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPreferencesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPreferencesRequest>(
          GetPreferencesRequest.$_createMessage);
  static GetPreferencesRequest? _defaultInstance;
}

class GetPreferencesResponse extends $pb.GeneratedMessage {
  factory GetPreferencesResponse({
    Preferences? preferences,
  }) {
    final result = GetPreferencesResponse._();
    if (preferences != null) result.preferences = preferences;
    return result;
  }

  GetPreferencesResponse._();

  factory GetPreferencesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesResponse()..mergeFromBuffer(data, registry);
  factory GetPreferencesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPreferencesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetPreferencesResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesResponse copyWith(
          void Function(GetPreferencesResponse) updates) =>
      super.copyWith((message) => updates(message as GetPreferencesResponse))
          as GetPreferencesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPreferencesResponse() / GetPreferencesResponse.new instead')
  static GetPreferencesResponse create() => GetPreferencesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPreferencesResponse._();
  @$core.override
  GetPreferencesResponse createEmptyInstance() => GetPreferencesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPreferencesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPreferencesResponse>(
          GetPreferencesResponse.$_createMessage);
  static GetPreferencesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

class UpdatePreferencesRequest extends $pb.GeneratedMessage {
  factory UpdatePreferencesRequest({
    $core.bool? showOnLeaderboards,
    $core.bool? showOnProfile,
    $core.bool? streakReminders,
  }) {
    final result = UpdatePreferencesRequest._();
    if (showOnLeaderboards != null)
      result.showOnLeaderboards = showOnLeaderboards;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (streakReminders != null) result.streakReminders = streakReminders;
    return result;
  }

  UpdatePreferencesRequest._();

  factory UpdatePreferencesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesRequest()..mergeFromBuffer(data, registry);
  factory UpdatePreferencesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePreferencesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: UpdatePreferencesRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'showOnLeaderboards')
    ..aOB(2, _omitFieldNames ? '' : 'showOnProfile')
    ..aOB(3, _omitFieldNames ? '' : 'streakReminders')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesRequest copyWith(
          void Function(UpdatePreferencesRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePreferencesRequest))
          as UpdatePreferencesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePreferencesRequest() / UpdatePreferencesRequest.new instead')
  static UpdatePreferencesRequest create() => UpdatePreferencesRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePreferencesRequest._();
  @$core.override
  UpdatePreferencesRequest createEmptyInstance() =>
      UpdatePreferencesRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePreferencesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePreferencesRequest>(
          UpdatePreferencesRequest.$_createMessage);
  static UpdatePreferencesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get showOnLeaderboards => $_getBF(0);
  @$pb.TagNumber(1)
  set showOnLeaderboards($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShowOnLeaderboards() => $_has(0);
  @$pb.TagNumber(1)
  void clearShowOnLeaderboards() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get showOnProfile => $_getBF(1);
  @$pb.TagNumber(2)
  set showOnProfile($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShowOnProfile() => $_has(1);
  @$pb.TagNumber(2)
  void clearShowOnProfile() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get streakReminders => $_getBF(2);
  @$pb.TagNumber(3)
  set streakReminders($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStreakReminders() => $_has(2);
  @$pb.TagNumber(3)
  void clearStreakReminders() => $_clearField(3);
}

class UpdatePreferencesResponse extends $pb.GeneratedMessage {
  factory UpdatePreferencesResponse({
    Preferences? preferences,
  }) {
    final result = UpdatePreferencesResponse._();
    if (preferences != null) result.preferences = preferences;
    return result;
  }

  UpdatePreferencesResponse._();

  factory UpdatePreferencesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesResponse()..mergeFromBuffer(data, registry);
  factory UpdatePreferencesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePreferencesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: UpdatePreferencesResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesResponse copyWith(
          void Function(UpdatePreferencesResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePreferencesResponse))
          as UpdatePreferencesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePreferencesResponse() / UpdatePreferencesResponse.new instead')
  static UpdatePreferencesResponse create() => UpdatePreferencesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePreferencesResponse._();
  @$core.override
  UpdatePreferencesResponse createEmptyInstance() =>
      UpdatePreferencesResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePreferencesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePreferencesResponse>(
          UpdatePreferencesResponse.$_createMessage);
  static UpdatePreferencesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

/// What claiming something gives.
class Reward extends $pb.GeneratedMessage {
  factory Reward({
    $core.int? coins,
    $core.int? xp,
    Badge? badge,
  }) {
    final result = Reward._();
    if (coins != null) result.coins = coins;
    if (xp != null) result.xp = xp;
    if (badge != null) result.badge = badge;
    return result;
  }

  Reward._();

  factory Reward.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reward()..mergeFromBuffer(data, registry);
  factory Reward.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reward()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Reward',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Reward.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'coins')
    ..aI(2, _omitFieldNames ? '' : 'xp')
    ..aOM<Badge>(3, _omitFieldNames ? '' : 'badge',
        subBuilder: Badge.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reward clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reward copyWith(void Function(Reward) updates) =>
      super.copyWith((message) => updates(message as Reward)) as Reward;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Reward() / Reward.new instead')
  static Reward create() => Reward._();
  static $pb.GeneratedMessage $_createMessage() => Reward._();
  @$core.override
  Reward createEmptyInstance() => Reward._();
  @$core.pragma('dart2js:noInline')
  static Reward getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Reward>(Reward.$_createMessage);
  static Reward? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get coins => $_getIZ(0);
  @$pb.TagNumber(1)
  set coins($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearCoins() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get xp => $_getIZ(1);
  @$pb.TagNumber(2)
  set xp($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasXp() => $_has(1);
  @$pb.TagNumber(2)
  void clearXp() => $_clearField(2);

  /// Set for the few missions that also unlock a badge.
  @$pb.TagNumber(3)
  Badge get badge => $_getN(2);
  @$pb.TagNumber(3)
  set badge(Badge value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBadge() => $_has(2);
  @$pb.TagNumber(3)
  void clearBadge() => $_clearField(3);
  @$pb.TagNumber(3)
  Badge ensureBadge() => $_ensure(2);
}

class Mission extends $pb.GeneratedMessage {
  factory Mission({
    $core.String? id,
    $core.String? key,
    MissionPeriod? period,
    MissionDifficulty? difficulty,
    $0.LocalizedText? title,
    $0.LocalizedText? description,
    $core.String? emoji,
    $fixnum.Int64? progress,
    $fixnum.Int64? target,
    MissionState? state,
    Reward? reward,
    $core.String? periodStart,
    $1.Timestamp? endsAt,
    $1.Timestamp? completedAt,
    $1.Timestamp? claimedAt,
    $core.bool? rerolled,
    $core.String? path,
  }) {
    final result = Mission._();
    if (id != null) result.id = id;
    if (key != null) result.key = key;
    if (period != null) result.period = period;
    if (difficulty != null) result.difficulty = difficulty;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (emoji != null) result.emoji = emoji;
    if (progress != null) result.progress = progress;
    if (target != null) result.target = target;
    if (state != null) result.state = state;
    if (reward != null) result.reward = reward;
    if (periodStart != null) result.periodStart = periodStart;
    if (endsAt != null) result.endsAt = endsAt;
    if (completedAt != null) result.completedAt = completedAt;
    if (claimedAt != null) result.claimedAt = claimedAt;
    if (rerolled != null) result.rerolled = rerolled;
    if (path != null) result.path = path;
    return result;
  }

  Mission._();

  factory Mission.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Mission()..mergeFromBuffer(data, registry);
  factory Mission.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Mission()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Mission',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Mission.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'key')
    ..aE<MissionPeriod>(3, _omitFieldNames ? '' : 'period',
        enumValues: MissionPeriod.values)
    ..aE<MissionDifficulty>(4, _omitFieldNames ? '' : 'difficulty',
        enumValues: MissionDifficulty.values)
    ..aOM<$0.LocalizedText>(5, _omitFieldNames ? '' : 'title',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOM<$0.LocalizedText>(6, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'emoji')
    ..aInt64(8, _omitFieldNames ? '' : 'progress')
    ..aInt64(9, _omitFieldNames ? '' : 'target')
    ..aE<MissionState>(10, _omitFieldNames ? '' : 'state',
        enumValues: MissionState.values)
    ..aOM<Reward>(11, _omitFieldNames ? '' : 'reward',
        subBuilder: Reward.$_createMessage)
    ..aOS(12, _omitFieldNames ? '' : 'periodStart')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'completedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'claimedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(16, _omitFieldNames ? '' : 'rerolled')
    ..aOS(17, _omitFieldNames ? '' : 'path')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Mission clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Mission copyWith(void Function(Mission) updates) =>
      super.copyWith((message) => updates(message as Mission)) as Mission;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Mission() / Mission.new instead')
  static Mission create() => Mission._();
  static $pb.GeneratedMessage $_createMessage() => Mission._();
  @$core.override
  Mission createEmptyInstance() => Mission._();
  @$core.pragma('dart2js:noInline')
  static Mission getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Mission>(Mission.$_createMessage);
  static Mission? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Key of the mission in the pool, e.g. `stamps_5`.
  @$pb.TagNumber(2)
  $core.String get key => $_getSZ(1);
  @$pb.TagNumber(2)
  set key($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearKey() => $_clearField(2);

  @$pb.TagNumber(3)
  MissionPeriod get period => $_getN(2);
  @$pb.TagNumber(3)
  set period(MissionPeriod value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPeriod() => $_has(2);
  @$pb.TagNumber(3)
  void clearPeriod() => $_clearField(3);

  @$pb.TagNumber(4)
  MissionDifficulty get difficulty => $_getN(3);
  @$pb.TagNumber(4)
  set difficulty(MissionDifficulty value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasDifficulty() => $_has(3);
  @$pb.TagNumber(4)
  void clearDifficulty() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.LocalizedText get title => $_getN(4);
  @$pb.TagNumber(5)
  set title($0.LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTitle() => $_has(4);
  @$pb.TagNumber(5)
  void clearTitle() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LocalizedText ensureTitle() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.LocalizedText get description => $_getN(5);
  @$pb.TagNumber(6)
  set description($0.LocalizedText value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDescription() => $_has(5);
  @$pb.TagNumber(6)
  void clearDescription() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.LocalizedText ensureDescription() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.String get emoji => $_getSZ(6);
  @$pb.TagNumber(7)
  set emoji($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEmoji() => $_has(6);
  @$pb.TagNumber(7)
  void clearEmoji() => $_clearField(7);

  /// `progress` never exceeds `target`.
  @$pb.TagNumber(8)
  $fixnum.Int64 get progress => $_getI64(7);
  @$pb.TagNumber(8)
  set progress($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasProgress() => $_has(7);
  @$pb.TagNumber(8)
  void clearProgress() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get target => $_getI64(8);
  @$pb.TagNumber(9)
  set target($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasTarget() => $_has(8);
  @$pb.TagNumber(9)
  void clearTarget() => $_clearField(9);

  @$pb.TagNumber(10)
  MissionState get state => $_getN(9);
  @$pb.TagNumber(10)
  set state(MissionState value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasState() => $_has(9);
  @$pb.TagNumber(10)
  void clearState() => $_clearField(10);

  @$pb.TagNumber(11)
  Reward get reward => $_getN(10);
  @$pb.TagNumber(11)
  set reward(Reward value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasReward() => $_has(10);
  @$pb.TagNumber(11)
  void clearReward() => $_clearField(11);
  @$pb.TagNumber(11)
  Reward ensureReward() => $_ensure(10);

  /// First local day of the period (`YYYY-MM-DD`).
  @$pb.TagNumber(12)
  $core.String get periodStart => $_getSZ(11);
  @$pb.TagNumber(12)
  set periodStart($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasPeriodStart() => $_has(11);
  @$pb.TagNumber(12)
  void clearPeriodStart() => $_clearField(12);

  /// When the period ends (local midnight); progress stops counting then.
  @$pb.TagNumber(13)
  $1.Timestamp get endsAt => $_getN(12);
  @$pb.TagNumber(13)
  set endsAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasEndsAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearEndsAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureEndsAt() => $_ensure(12);

  @$pb.TagNumber(14)
  $1.Timestamp get completedAt => $_getN(13);
  @$pb.TagNumber(14)
  set completedAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCompletedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearCompletedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureCompletedAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $1.Timestamp get claimedAt => $_getN(14);
  @$pb.TagNumber(15)
  set claimedAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasClaimedAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearClaimedAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureClaimedAt() => $_ensure(14);

  /// The mission replaced another one through a reroll.
  @$pb.TagNumber(16)
  $core.bool get rerolled => $_getBF(15);
  @$pb.TagNumber(16)
  set rerolled($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasRerolled() => $_has(15);
  @$pb.TagNumber(16)
  void clearRerolled() => $_clearField(16);

  /// Where in the app the mission is done, e.g. `/chat`; empty if anywhere.
  @$pb.TagNumber(17)
  $core.String get path => $_getSZ(16);
  @$pb.TagNumber(17)
  set path($core.String value) => $_setString(16, value);
  @$pb.TagNumber(17)
  $core.bool hasPath() => $_has(16);
  @$pb.TagNumber(17)
  void clearPath() => $_clearField(17);
}

/// The reward for finishing the whole day.
class DailyBonus extends $pb.GeneratedMessage {
  factory DailyBonus({
    Reward? reward,
    $core.int? claimed,
    $core.int? required,
    $core.bool? granted,
  }) {
    final result = DailyBonus._();
    if (reward != null) result.reward = reward;
    if (claimed != null) result.claimed = claimed;
    if (required != null) result.required = required;
    if (granted != null) result.granted = granted;
    return result;
  }

  DailyBonus._();

  factory DailyBonus.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyBonus()..mergeFromBuffer(data, registry);
  factory DailyBonus.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyBonus()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DailyBonus',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: DailyBonus.$_createMessage)
    ..aOM<Reward>(1, _omitFieldNames ? '' : 'reward',
        subBuilder: Reward.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'claimed')
    ..aI(3, _omitFieldNames ? '' : 'required')
    ..aOB(4, _omitFieldNames ? '' : 'granted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyBonus clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyBonus copyWith(void Function(DailyBonus) updates) =>
      super.copyWith((message) => updates(message as DailyBonus)) as DailyBonus;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DailyBonus() / DailyBonus.new instead')
  static DailyBonus create() => DailyBonus._();
  static $pb.GeneratedMessage $_createMessage() => DailyBonus._();
  @$core.override
  DailyBonus createEmptyInstance() => DailyBonus._();
  @$core.pragma('dart2js:noInline')
  static DailyBonus getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DailyBonus>(DailyBonus.$_createMessage);
  static DailyBonus? _defaultInstance;

  @$pb.TagNumber(1)
  Reward get reward => $_getN(0);
  @$pb.TagNumber(1)
  set reward(Reward value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReward() => $_has(0);
  @$pb.TagNumber(1)
  void clearReward() => $_clearField(1);
  @$pb.TagNumber(1)
  Reward ensureReward() => $_ensure(0);

  /// Daily missions claimed today, out of `required`.
  @$pb.TagNumber(2)
  $core.int get claimed => $_getIZ(1);
  @$pb.TagNumber(2)
  set claimed($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClaimed() => $_has(1);
  @$pb.TagNumber(2)
  void clearClaimed() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get required => $_getIZ(2);
  @$pb.TagNumber(3)
  set required($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRequired() => $_has(2);
  @$pb.TagNumber(3)
  void clearRequired() => $_clearField(3);

  /// The bonus was granted (with the last claim).
  @$pb.TagNumber(4)
  $core.bool get granted => $_getBF(3);
  @$pb.TagNumber(4)
  set granted($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGranted() => $_has(3);
  @$pb.TagNumber(4)
  void clearGranted() => $_clearField(4);
}

class ListMissionsRequest extends $pb.GeneratedMessage {
  factory ListMissionsRequest() => ListMissionsRequest._();

  ListMissionsRequest._();

  factory ListMissionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMissionsRequest()..mergeFromBuffer(data, registry);
  factory ListMissionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMissionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMissionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListMissionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMissionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMissionsRequest copyWith(void Function(ListMissionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMissionsRequest))
          as ListMissionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMissionsRequest() / ListMissionsRequest.new instead')
  static ListMissionsRequest create() => ListMissionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMissionsRequest._();
  @$core.override
  ListMissionsRequest createEmptyInstance() => ListMissionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMissionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMissionsRequest>(
          ListMissionsRequest.$_createMessage);
  static ListMissionsRequest? _defaultInstance;
}

class ListMissionsResponse extends $pb.GeneratedMessage {
  factory ListMissionsResponse({
    $core.Iterable<Mission>? daily,
    Mission? weekly,
    DailyBonus? dailyBonus,
    $core.int? rerollsLeft,
    $core.Iterable<Mission>? unclaimed,
    $1.Timestamp? dailyResetsAt,
    $1.Timestamp? weeklyResetsAt,
  }) {
    final result = ListMissionsResponse._();
    if (daily != null) result.daily.addAll(daily);
    if (weekly != null) result.weekly = weekly;
    if (dailyBonus != null) result.dailyBonus = dailyBonus;
    if (rerollsLeft != null) result.rerollsLeft = rerollsLeft;
    if (unclaimed != null) result.unclaimed.addAll(unclaimed);
    if (dailyResetsAt != null) result.dailyResetsAt = dailyResetsAt;
    if (weeklyResetsAt != null) result.weeklyResetsAt = weeklyResetsAt;
    return result;
  }

  ListMissionsResponse._();

  factory ListMissionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMissionsResponse()..mergeFromBuffer(data, registry);
  factory ListMissionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMissionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMissionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListMissionsResponse.$_createMessage)
    ..pPM<Mission>(1, _omitFieldNames ? '' : 'daily',
        subBuilder: Mission.$_createMessage)
    ..aOM<Mission>(2, _omitFieldNames ? '' : 'weekly',
        subBuilder: Mission.$_createMessage)
    ..aOM<DailyBonus>(3, _omitFieldNames ? '' : 'dailyBonus',
        subBuilder: DailyBonus.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'rerollsLeft')
    ..pPM<Mission>(5, _omitFieldNames ? '' : 'unclaimed',
        subBuilder: Mission.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'dailyResetsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'weeklyResetsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMissionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMissionsResponse copyWith(void Function(ListMissionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMissionsResponse))
          as ListMissionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMissionsResponse() / ListMissionsResponse.new instead')
  static ListMissionsResponse create() => ListMissionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMissionsResponse._();
  @$core.override
  ListMissionsResponse createEmptyInstance() => ListMissionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMissionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMissionsResponse>(
          ListMissionsResponse.$_createMessage);
  static ListMissionsResponse? _defaultInstance;

  /// Today's missions, in slot order.
  @$pb.TagNumber(1)
  $pb.PbList<Mission> get daily => $_getList(0);

  /// This week's mission. Unset only when nothing in the pool suits the caller.
  @$pb.TagNumber(2)
  Mission get weekly => $_getN(1);
  @$pb.TagNumber(2)
  set weekly(Mission value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasWeekly() => $_has(1);
  @$pb.TagNumber(2)
  void clearWeekly() => $_clearField(2);
  @$pb.TagNumber(2)
  Mission ensureWeekly() => $_ensure(1);

  @$pb.TagNumber(3)
  DailyBonus get dailyBonus => $_getN(2);
  @$pb.TagNumber(3)
  set dailyBonus(DailyBonus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDailyBonus() => $_has(2);
  @$pb.TagNumber(3)
  void clearDailyBonus() => $_clearField(3);
  @$pb.TagNumber(3)
  DailyBonus ensureDailyBonus() => $_ensure(2);

  /// Rerolls the caller may still use today (0 or 1).
  @$pb.TagNumber(4)
  $core.int get rerollsLeft => $_getIZ(3);
  @$pb.TagNumber(4)
  set rerollsLeft($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRerollsLeft() => $_has(3);
  @$pb.TagNumber(4)
  void clearRerollsLeft() => $_clearField(4);

  /// Completed missions of earlier days and weeks whose reward was never
  /// collected. They can still be claimed for a week.
  @$pb.TagNumber(5)
  $pb.PbList<Mission> get unclaimed => $_getList(4);

  @$pb.TagNumber(6)
  $1.Timestamp get dailyResetsAt => $_getN(5);
  @$pb.TagNumber(6)
  set dailyResetsAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDailyResetsAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearDailyResetsAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDailyResetsAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get weeklyResetsAt => $_getN(6);
  @$pb.TagNumber(7)
  set weeklyResetsAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasWeeklyResetsAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearWeeklyResetsAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureWeeklyResetsAt() => $_ensure(6);
}

class ClaimMissionRequest extends $pb.GeneratedMessage {
  factory ClaimMissionRequest({
    $core.String? missionId,
  }) {
    final result = ClaimMissionRequest._();
    if (missionId != null) result.missionId = missionId;
    return result;
  }

  ClaimMissionRequest._();

  factory ClaimMissionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimMissionRequest()..mergeFromBuffer(data, registry);
  factory ClaimMissionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimMissionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClaimMissionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ClaimMissionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'missionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimMissionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimMissionRequest copyWith(void Function(ClaimMissionRequest) updates) =>
      super.copyWith((message) => updates(message as ClaimMissionRequest))
          as ClaimMissionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ClaimMissionRequest() / ClaimMissionRequest.new instead')
  static ClaimMissionRequest create() => ClaimMissionRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClaimMissionRequest._();
  @$core.override
  ClaimMissionRequest createEmptyInstance() => ClaimMissionRequest._();
  @$core.pragma('dart2js:noInline')
  static ClaimMissionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClaimMissionRequest>(
          ClaimMissionRequest.$_createMessage);
  static ClaimMissionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get missionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set missionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMissionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMissionId() => $_clearField(1);
}

class ClaimMissionResponse extends $pb.GeneratedMessage {
  factory ClaimMissionResponse({
    Mission? mission,
    Reward? reward,
    Reward? bonus,
    $core.bool? granted,
    Progress? progress,
    DailyBonus? dailyBonus,
  }) {
    final result = ClaimMissionResponse._();
    if (mission != null) result.mission = mission;
    if (reward != null) result.reward = reward;
    if (bonus != null) result.bonus = bonus;
    if (granted != null) result.granted = granted;
    if (progress != null) result.progress = progress;
    if (dailyBonus != null) result.dailyBonus = dailyBonus;
    return result;
  }

  ClaimMissionResponse._();

  factory ClaimMissionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimMissionResponse()..mergeFromBuffer(data, registry);
  factory ClaimMissionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimMissionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClaimMissionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ClaimMissionResponse.$_createMessage)
    ..aOM<Mission>(1, _omitFieldNames ? '' : 'mission',
        subBuilder: Mission.$_createMessage)
    ..aOM<Reward>(2, _omitFieldNames ? '' : 'reward',
        subBuilder: Reward.$_createMessage)
    ..aOM<Reward>(3, _omitFieldNames ? '' : 'bonus',
        subBuilder: Reward.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'granted')
    ..aOM<Progress>(5, _omitFieldNames ? '' : 'progress',
        subBuilder: Progress.$_createMessage)
    ..aOM<DailyBonus>(6, _omitFieldNames ? '' : 'dailyBonus',
        subBuilder: DailyBonus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimMissionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimMissionResponse copyWith(void Function(ClaimMissionResponse) updates) =>
      super.copyWith((message) => updates(message as ClaimMissionResponse))
          as ClaimMissionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClaimMissionResponse() / ClaimMissionResponse.new instead')
  static ClaimMissionResponse create() => ClaimMissionResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClaimMissionResponse._();
  @$core.override
  ClaimMissionResponse createEmptyInstance() => ClaimMissionResponse._();
  @$core.pragma('dart2js:noInline')
  static ClaimMissionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClaimMissionResponse>(
          ClaimMissionResponse.$_createMessage);
  static ClaimMissionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Mission get mission => $_getN(0);
  @$pb.TagNumber(1)
  set mission(Mission value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMission() => $_has(0);
  @$pb.TagNumber(1)
  void clearMission() => $_clearField(1);
  @$pb.TagNumber(1)
  Mission ensureMission() => $_ensure(0);

  /// The mission's reward.
  @$pb.TagNumber(2)
  Reward get reward => $_getN(1);
  @$pb.TagNumber(2)
  set reward(Reward value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReward() => $_has(1);
  @$pb.TagNumber(2)
  void clearReward() => $_clearField(2);
  @$pb.TagNumber(2)
  Reward ensureReward() => $_ensure(1);

  /// Set when this claim completed the day: the daily bonus granted with it.
  @$pb.TagNumber(3)
  Reward get bonus => $_getN(2);
  @$pb.TagNumber(3)
  set bonus(Reward value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBonus() => $_has(2);
  @$pb.TagNumber(3)
  void clearBonus() => $_clearField(3);
  @$pb.TagNumber(3)
  Reward ensureBonus() => $_ensure(2);

  /// False when the mission had been claimed before (nothing was granted now).
  @$pb.TagNumber(4)
  $core.bool get granted => $_getBF(3);
  @$pb.TagNumber(4)
  set granted($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGranted() => $_has(3);
  @$pb.TagNumber(4)
  void clearGranted() => $_clearField(4);

  /// Level and XP after the claim.
  @$pb.TagNumber(5)
  Progress get progress => $_getN(4);
  @$pb.TagNumber(5)
  set progress(Progress value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasProgress() => $_has(4);
  @$pb.TagNumber(5)
  void clearProgress() => $_clearField(5);
  @$pb.TagNumber(5)
  Progress ensureProgress() => $_ensure(4);

  @$pb.TagNumber(6)
  DailyBonus get dailyBonus => $_getN(5);
  @$pb.TagNumber(6)
  set dailyBonus(DailyBonus value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDailyBonus() => $_has(5);
  @$pb.TagNumber(6)
  void clearDailyBonus() => $_clearField(6);
  @$pb.TagNumber(6)
  DailyBonus ensureDailyBonus() => $_ensure(5);
}

class RerollMissionRequest extends $pb.GeneratedMessage {
  factory RerollMissionRequest({
    $core.String? missionId,
  }) {
    final result = RerollMissionRequest._();
    if (missionId != null) result.missionId = missionId;
    return result;
  }

  RerollMissionRequest._();

  factory RerollMissionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RerollMissionRequest()..mergeFromBuffer(data, registry);
  factory RerollMissionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RerollMissionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RerollMissionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RerollMissionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'missionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RerollMissionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RerollMissionRequest copyWith(void Function(RerollMissionRequest) updates) =>
      super.copyWith((message) => updates(message as RerollMissionRequest))
          as RerollMissionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RerollMissionRequest() / RerollMissionRequest.new instead')
  static RerollMissionRequest create() => RerollMissionRequest._();
  static $pb.GeneratedMessage $_createMessage() => RerollMissionRequest._();
  @$core.override
  RerollMissionRequest createEmptyInstance() => RerollMissionRequest._();
  @$core.pragma('dart2js:noInline')
  static RerollMissionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RerollMissionRequest>(
          RerollMissionRequest.$_createMessage);
  static RerollMissionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get missionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set missionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMissionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMissionId() => $_clearField(1);
}

class RerollMissionResponse extends $pb.GeneratedMessage {
  factory RerollMissionResponse({
    Mission? mission,
    $core.int? rerollsLeft,
  }) {
    final result = RerollMissionResponse._();
    if (mission != null) result.mission = mission;
    if (rerollsLeft != null) result.rerollsLeft = rerollsLeft;
    return result;
  }

  RerollMissionResponse._();

  factory RerollMissionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RerollMissionResponse()..mergeFromBuffer(data, registry);
  factory RerollMissionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RerollMissionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RerollMissionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RerollMissionResponse.$_createMessage)
    ..aOM<Mission>(1, _omitFieldNames ? '' : 'mission',
        subBuilder: Mission.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'rerollsLeft')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RerollMissionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RerollMissionResponse copyWith(
          void Function(RerollMissionResponse) updates) =>
      super.copyWith((message) => updates(message as RerollMissionResponse))
          as RerollMissionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RerollMissionResponse() / RerollMissionResponse.new instead')
  static RerollMissionResponse create() => RerollMissionResponse._();
  static $pb.GeneratedMessage $_createMessage() => RerollMissionResponse._();
  @$core.override
  RerollMissionResponse createEmptyInstance() => RerollMissionResponse._();
  @$core.pragma('dart2js:noInline')
  static RerollMissionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RerollMissionResponse>(
          RerollMissionResponse.$_createMessage);
  static RerollMissionResponse? _defaultInstance;

  /// The mission that took the slot (same `id`).
  @$pb.TagNumber(1)
  Mission get mission => $_getN(0);
  @$pb.TagNumber(1)
  set mission(Mission value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMission() => $_has(0);
  @$pb.TagNumber(1)
  void clearMission() => $_clearField(1);
  @$pb.TagNumber(1)
  Mission ensureMission() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get rerollsLeft => $_getIZ(1);
  @$pb.TagNumber(2)
  set rerollsLeft($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRerollsLeft() => $_has(1);
  @$pb.TagNumber(2)
  void clearRerollsLeft() => $_clearField(2);
}

class Badge extends $pb.GeneratedMessage {
  factory Badge({
    $core.String? key,
    $core.String? family,
    $core.String? line,
    BadgeTier? tier,
    $0.LocalizedText? name,
    $0.LocalizedText? description,
    $core.String? emoji,
    $core.bool? secret,
    $0.LocalizedText? title,
    BadgeRarity? rarity,
    $core.double? ownerShare,
    $core.bool? owned,
    $1.Timestamp? earnedAt,
    $fixnum.Int64? progress,
    $fixnum.Int64? target,
    $core.int? times,
  }) {
    final result = Badge._();
    if (key != null) result.key = key;
    if (family != null) result.family = family;
    if (line != null) result.line = line;
    if (tier != null) result.tier = tier;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (emoji != null) result.emoji = emoji;
    if (secret != null) result.secret = secret;
    if (title != null) result.title = title;
    if (rarity != null) result.rarity = rarity;
    if (ownerShare != null) result.ownerShare = ownerShare;
    if (owned != null) result.owned = owned;
    if (earnedAt != null) result.earnedAt = earnedAt;
    if (progress != null) result.progress = progress;
    if (target != null) result.target = target;
    if (times != null) result.times = times;
    return result;
  }

  Badge._();

  factory Badge.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Badge()..mergeFromBuffer(data, registry);
  factory Badge.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Badge()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Badge',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Badge.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..aOS(2, _omitFieldNames ? '' : 'family')
    ..aOS(3, _omitFieldNames ? '' : 'line')
    ..aE<BadgeTier>(4, _omitFieldNames ? '' : 'tier',
        enumValues: BadgeTier.values)
    ..aOM<$0.LocalizedText>(5, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOM<$0.LocalizedText>(6, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'emoji')
    ..aOB(8, _omitFieldNames ? '' : 'secret')
    ..aOM<$0.LocalizedText>(9, _omitFieldNames ? '' : 'title',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aE<BadgeRarity>(10, _omitFieldNames ? '' : 'rarity',
        enumValues: BadgeRarity.values)
    ..aD(11, _omitFieldNames ? '' : 'ownerShare')
    ..aOB(12, _omitFieldNames ? '' : 'owned')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'earnedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(14, _omitFieldNames ? '' : 'progress')
    ..aInt64(15, _omitFieldNames ? '' : 'target')
    ..aI(16, _omitFieldNames ? '' : 'times')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Badge clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Badge copyWith(void Function(Badge) updates) =>
      super.copyWith((message) => updates(message as Badge)) as Badge;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Badge() / Badge.new instead')
  static Badge create() => Badge._();
  static $pb.GeneratedMessage $_createMessage() => Badge._();
  @$core.override
  Badge createEmptyInstance() => Badge._();
  @$core.pragma('dart2js:noInline')
  static Badge getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Badge>(Badge.$_createMessage);
  static Badge? _defaultInstance;

  /// Stable key, e.g. `chatter_gold`. A secret badge the viewer does not own
  /// carries an opaque stand-in (`secret_…`) instead, which `GetBadge` accepts.
  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);

  /// `BadgeFamily.key`.
  @$pb.TagNumber(2)
  $core.String get family => $_getSZ(1);
  @$pb.TagNumber(2)
  set family($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFamily() => $_has(1);
  @$pb.TagNumber(2)
  void clearFamily() => $_clearField(2);

  /// Badges sharing a line are tiers of the same achievement
  /// (`chatter_bronze` / `_silver` / `_gold` → line `chatter`).
  @$pb.TagNumber(3)
  $core.String get line => $_getSZ(2);
  @$pb.TagNumber(3)
  set line($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLine() => $_has(2);
  @$pb.TagNumber(3)
  void clearLine() => $_clearField(3);

  @$pb.TagNumber(4)
  BadgeTier get tier => $_getN(3);
  @$pb.TagNumber(4)
  set tier(BadgeTier value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTier() => $_has(3);
  @$pb.TagNumber(4)
  void clearTier() => $_clearField(4);

  /// Unset for a secret badge the viewer does not own.
  @$pb.TagNumber(5)
  $0.LocalizedText get name => $_getN(4);
  @$pb.TagNumber(5)
  set name($0.LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasName() => $_has(4);
  @$pb.TagNumber(5)
  void clearName() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LocalizedText ensureName() => $_ensure(4);

  /// How it is earned. Unset for a secret badge the viewer does not own.
  @$pb.TagNumber(6)
  $0.LocalizedText get description => $_getN(5);
  @$pb.TagNumber(6)
  set description($0.LocalizedText value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDescription() => $_has(5);
  @$pb.TagNumber(6)
  void clearDescription() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.LocalizedText ensureDescription() => $_ensure(5);

  /// Empty for a secret badge the viewer does not own.
  @$pb.TagNumber(7)
  $core.String get emoji => $_getSZ(6);
  @$pb.TagNumber(7)
  set emoji($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEmoji() => $_has(6);
  @$pb.TagNumber(7)
  void clearEmoji() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get secret => $_getBF(7);
  @$pb.TagNumber(8)
  set secret($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSecret() => $_has(7);
  @$pb.TagNumber(8)
  void clearSecret() => $_clearField(8);

  /// The title (称号) owning this badge unlocks; unset when it has none.
  @$pb.TagNumber(9)
  $0.LocalizedText get title => $_getN(8);
  @$pb.TagNumber(9)
  set title($0.LocalizedText value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasTitle() => $_has(8);
  @$pb.TagNumber(9)
  void clearTitle() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.LocalizedText ensureTitle() => $_ensure(8);

  @$pb.TagNumber(10)
  BadgeRarity get rarity => $_getN(9);
  @$pb.TagNumber(10)
  set rarity(BadgeRarity value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasRarity() => $_has(9);
  @$pb.TagNumber(10)
  void clearRarity() => $_clearField(10);

  /// Share of active players owning it, 0–1 (0 while `rarity` is unknown).
  @$pb.TagNumber(11)
  $core.double get ownerShare => $_getN(10);
  @$pb.TagNumber(11)
  set ownerShare($core.double value) => $_setDouble(10, value);
  @$pb.TagNumber(11)
  $core.bool hasOwnerShare() => $_has(10);
  @$pb.TagNumber(11)
  void clearOwnerShare() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.bool get owned => $_getBF(11);
  @$pb.TagNumber(12)
  set owned($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasOwned() => $_has(11);
  @$pb.TagNumber(12)
  void clearOwned() => $_clearField(12);

  @$pb.TagNumber(13)
  $1.Timestamp get earnedAt => $_getN(12);
  @$pb.TagNumber(13)
  set earnedAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasEarnedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearEarnedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureEarnedAt() => $_ensure(12);

  /// For badges earned by counting: how far the player is. `target` is 0
  /// for badges that are not counted; `progress` never exceeds `target`.
  @$pb.TagNumber(14)
  $fixnum.Int64 get progress => $_getI64(13);
  @$pb.TagNumber(14)
  set progress($fixnum.Int64 value) => $_setInt64(13, value);
  @$pb.TagNumber(14)
  $core.bool hasProgress() => $_has(13);
  @$pb.TagNumber(14)
  void clearProgress() => $_clearField(14);

  @$pb.TagNumber(15)
  $fixnum.Int64 get target => $_getI64(14);
  @$pb.TagNumber(15)
  set target($fixnum.Int64 value) => $_setInt64(14, value);
  @$pb.TagNumber(15)
  $core.bool hasTarget() => $_has(14);
  @$pb.TagNumber(15)
  void clearTarget() => $_clearField(15);

  /// How often it was earned (season badges can be won again).
  @$pb.TagNumber(16)
  $core.int get times => $_getIZ(15);
  @$pb.TagNumber(16)
  set times($core.int value) => $_setSignedInt32(15, value);
  @$pb.TagNumber(16)
  $core.bool hasTimes() => $_has(15);
  @$pb.TagNumber(16)
  void clearTimes() => $_clearField(16);
}

class BadgeFamily extends $pb.GeneratedMessage {
  factory BadgeFamily({
    $core.String? key,
    $0.LocalizedText? name,
    $core.String? emoji,
    $core.Iterable<Badge>? badges,
    $core.int? ownedCount,
  }) {
    final result = BadgeFamily._();
    if (key != null) result.key = key;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (badges != null) result.badges.addAll(badges);
    if (ownedCount != null) result.ownedCount = ownedCount;
    return result;
  }

  BadgeFamily._();

  factory BadgeFamily.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BadgeFamily()..mergeFromBuffer(data, registry);
  factory BadgeFamily.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BadgeFamily()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BadgeFamily',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: BadgeFamily.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..pPM<Badge>(4, _omitFieldNames ? '' : 'badges',
        subBuilder: Badge.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'ownedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BadgeFamily clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BadgeFamily copyWith(void Function(BadgeFamily) updates) =>
      super.copyWith((message) => updates(message as BadgeFamily))
          as BadgeFamily;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BadgeFamily() / BadgeFamily.new instead')
  static BadgeFamily create() => BadgeFamily._();
  static $pb.GeneratedMessage $_createMessage() => BadgeFamily._();
  @$core.override
  BadgeFamily createEmptyInstance() => BadgeFamily._();
  @$core.pragma('dart2js:noInline')
  static BadgeFamily getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BadgeFamily>(
          BadgeFamily.$_createMessage);
  static BadgeFamily? _defaultInstance;

  /// `friends`, `explore`, `chat`, `stamps`, `creators`, `study`, `streaks`,
  /// `seasons`, `journey`, `missions`, `together`, `secret`, `special`.
  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get name => $_getN(1);
  @$pb.TagNumber(2)
  set name($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureName() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<Badge> get badges => $_getList(3);

  /// How many of them the caller owns.
  @$pb.TagNumber(5)
  $core.int get ownedCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set ownedCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOwnedCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearOwnedCount() => $_clearField(5);
}

class ListBadgeCatalogRequest extends $pb.GeneratedMessage {
  factory ListBadgeCatalogRequest() => ListBadgeCatalogRequest._();

  ListBadgeCatalogRequest._();

  factory ListBadgeCatalogRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeCatalogRequest()..mergeFromBuffer(data, registry);
  factory ListBadgeCatalogRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeCatalogRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBadgeCatalogRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListBadgeCatalogRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeCatalogRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeCatalogRequest copyWith(
          void Function(ListBadgeCatalogRequest) updates) =>
      super.copyWith((message) => updates(message as ListBadgeCatalogRequest))
          as ListBadgeCatalogRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBadgeCatalogRequest() / ListBadgeCatalogRequest.new instead')
  static ListBadgeCatalogRequest create() => ListBadgeCatalogRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBadgeCatalogRequest._();
  @$core.override
  ListBadgeCatalogRequest createEmptyInstance() => ListBadgeCatalogRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBadgeCatalogRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBadgeCatalogRequest>(
          ListBadgeCatalogRequest.$_createMessage);
  static ListBadgeCatalogRequest? _defaultInstance;
}

class ListBadgeCatalogResponse extends $pb.GeneratedMessage {
  factory ListBadgeCatalogResponse({
    $core.Iterable<BadgeFamily>? families,
    $core.int? ownedCount,
    $core.int? totalCount,
  }) {
    final result = ListBadgeCatalogResponse._();
    if (families != null) result.families.addAll(families);
    if (ownedCount != null) result.ownedCount = ownedCount;
    if (totalCount != null) result.totalCount = totalCount;
    return result;
  }

  ListBadgeCatalogResponse._();

  factory ListBadgeCatalogResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeCatalogResponse()..mergeFromBuffer(data, registry);
  factory ListBadgeCatalogResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeCatalogResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBadgeCatalogResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListBadgeCatalogResponse.$_createMessage)
    ..pPM<BadgeFamily>(1, _omitFieldNames ? '' : 'families',
        subBuilder: BadgeFamily.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'ownedCount')
    ..aI(3, _omitFieldNames ? '' : 'totalCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeCatalogResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeCatalogResponse copyWith(
          void Function(ListBadgeCatalogResponse) updates) =>
      super.copyWith((message) => updates(message as ListBadgeCatalogResponse))
          as ListBadgeCatalogResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBadgeCatalogResponse() / ListBadgeCatalogResponse.new instead')
  static ListBadgeCatalogResponse create() => ListBadgeCatalogResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBadgeCatalogResponse._();
  @$core.override
  ListBadgeCatalogResponse createEmptyInstance() =>
      ListBadgeCatalogResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBadgeCatalogResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBadgeCatalogResponse>(
          ListBadgeCatalogResponse.$_createMessage);
  static ListBadgeCatalogResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<BadgeFamily> get families => $_getList(0);

  @$pb.TagNumber(2)
  $core.int get ownedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set ownedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnedCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get totalCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set totalCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotalCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotalCount() => $_clearField(3);
}

class GetBadgeRequest extends $pb.GeneratedMessage {
  factory GetBadgeRequest({
    $core.String? key,
  }) {
    final result = GetBadgeRequest._();
    if (key != null) result.key = key;
    return result;
  }

  GetBadgeRequest._();

  factory GetBadgeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBadgeRequest()..mergeFromBuffer(data, registry);
  factory GetBadgeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBadgeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBadgeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetBadgeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBadgeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBadgeRequest copyWith(void Function(GetBadgeRequest) updates) =>
      super.copyWith((message) => updates(message as GetBadgeRequest))
          as GetBadgeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBadgeRequest() / GetBadgeRequest.new instead')
  static GetBadgeRequest create() => GetBadgeRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetBadgeRequest._();
  @$core.override
  GetBadgeRequest createEmptyInstance() => GetBadgeRequest._();
  @$core.pragma('dart2js:noInline')
  static GetBadgeRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBadgeRequest>(
          GetBadgeRequest.$_createMessage);
  static GetBadgeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);
}

class GetBadgeResponse extends $pb.GeneratedMessage {
  factory GetBadgeResponse({
    Badge? badge,
    $core.Iterable<$0.UserSummary>? friendOwners,
    $core.int? friendOwnerCount,
  }) {
    final result = GetBadgeResponse._();
    if (badge != null) result.badge = badge;
    if (friendOwners != null) result.friendOwners.addAll(friendOwners);
    if (friendOwnerCount != null) result.friendOwnerCount = friendOwnerCount;
    return result;
  }

  GetBadgeResponse._();

  factory GetBadgeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBadgeResponse()..mergeFromBuffer(data, registry);
  factory GetBadgeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBadgeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBadgeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetBadgeResponse.$_createMessage)
    ..aOM<Badge>(1, _omitFieldNames ? '' : 'badge',
        subBuilder: Badge.$_createMessage)
    ..pPM<$0.UserSummary>(2, _omitFieldNames ? '' : 'friendOwners',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'friendOwnerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBadgeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBadgeResponse copyWith(void Function(GetBadgeResponse) updates) =>
      super.copyWith((message) => updates(message as GetBadgeResponse))
          as GetBadgeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBadgeResponse() / GetBadgeResponse.new instead')
  static GetBadgeResponse create() => GetBadgeResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetBadgeResponse._();
  @$core.override
  GetBadgeResponse createEmptyInstance() => GetBadgeResponse._();
  @$core.pragma('dart2js:noInline')
  static GetBadgeResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBadgeResponse>(
          GetBadgeResponse.$_createMessage);
  static GetBadgeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Badge get badge => $_getN(0);
  @$pb.TagNumber(1)
  set badge(Badge value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBadge() => $_has(0);
  @$pb.TagNumber(1)
  void clearBadge() => $_clearField(1);
  @$pb.TagNumber(1)
  Badge ensureBadge() => $_ensure(0);

  /// Friends of the caller who own it (up to 10), and how many do.
  @$pb.TagNumber(2)
  $pb.PbList<$0.UserSummary> get friendOwners => $_getList(1);

  @$pb.TagNumber(3)
  $core.int get friendOwnerCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set friendOwnerCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFriendOwnerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriendOwnerCount() => $_clearField(3);
}

class ListUserBadgesRequest extends $pb.GeneratedMessage {
  factory ListUserBadgesRequest({
    $core.String? userId,
  }) {
    final result = ListUserBadgesRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListUserBadgesRequest._();

  factory ListUserBadgesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserBadgesRequest()..mergeFromBuffer(data, registry);
  factory ListUserBadgesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserBadgesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserBadgesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListUserBadgesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserBadgesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserBadgesRequest copyWith(
          void Function(ListUserBadgesRequest) updates) =>
      super.copyWith((message) => updates(message as ListUserBadgesRequest))
          as ListUserBadgesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserBadgesRequest() / ListUserBadgesRequest.new instead')
  static ListUserBadgesRequest create() => ListUserBadgesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListUserBadgesRequest._();
  @$core.override
  ListUserBadgesRequest createEmptyInstance() => ListUserBadgesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserBadgesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserBadgesRequest>(
          ListUserBadgesRequest.$_createMessage);
  static ListUserBadgesRequest? _defaultInstance;

  /// Empty = the caller.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListUserBadgesResponse extends $pb.GeneratedMessage {
  factory ListUserBadgesResponse({
    $core.Iterable<Badge>? badges,
    $core.Iterable<Badge>? showcase,
    Title? title,
    $core.bool? hidden,
  }) {
    final result = ListUserBadgesResponse._();
    if (badges != null) result.badges.addAll(badges);
    if (showcase != null) result.showcase.addAll(showcase);
    if (title != null) result.title = title;
    if (hidden != null) result.hidden = hidden;
    return result;
  }

  ListUserBadgesResponse._();

  factory ListUserBadgesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserBadgesResponse()..mergeFromBuffer(data, registry);
  factory ListUserBadgesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserBadgesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserBadgesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListUserBadgesResponse.$_createMessage)
    ..pPM<Badge>(1, _omitFieldNames ? '' : 'badges',
        subBuilder: Badge.$_createMessage)
    ..pPM<Badge>(2, _omitFieldNames ? '' : 'showcase',
        subBuilder: Badge.$_createMessage)
    ..aOM<Title>(3, _omitFieldNames ? '' : 'title',
        subBuilder: Title.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'hidden')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserBadgesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserBadgesResponse copyWith(
          void Function(ListUserBadgesResponse) updates) =>
      super.copyWith((message) => updates(message as ListUserBadgesResponse))
          as ListUserBadgesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserBadgesResponse() / ListUserBadgesResponse.new instead')
  static ListUserBadgesResponse create() => ListUserBadgesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListUserBadgesResponse._();
  @$core.override
  ListUserBadgesResponse createEmptyInstance() => ListUserBadgesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserBadgesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserBadgesResponse>(
          ListUserBadgesResponse.$_createMessage);
  static ListUserBadgesResponse? _defaultInstance;

  /// Everything the player earned, for themselves and their friends; the
  /// showcase for anybody else.
  @$pb.TagNumber(1)
  $pb.PbList<Badge> get badges => $_getList(0);

  @$pb.TagNumber(2)
  $pb.PbList<Badge> get showcase => $_getList(1);

  @$pb.TagNumber(3)
  Title get title => $_getN(2);
  @$pb.TagNumber(3)
  set title(Title value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);
  @$pb.TagNumber(3)
  Title ensureTitle() => $_ensure(2);

  /// The player keeps their badges off their profile; the lists are empty.
  @$pb.TagNumber(4)
  $core.bool get hidden => $_getBF(3);
  @$pb.TagNumber(4)
  set hidden($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHidden() => $_has(3);
  @$pb.TagNumber(4)
  void clearHidden() => $_clearField(4);
}

class SetShowcaseRequest extends $pb.GeneratedMessage {
  factory SetShowcaseRequest({
    $core.Iterable<$core.String>? badgeKeys,
  }) {
    final result = SetShowcaseRequest._();
    if (badgeKeys != null) result.badgeKeys.addAll(badgeKeys);
    return result;
  }

  SetShowcaseRequest._();

  factory SetShowcaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetShowcaseRequest()..mergeFromBuffer(data, registry);
  factory SetShowcaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetShowcaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetShowcaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: SetShowcaseRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'badgeKeys')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetShowcaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetShowcaseRequest copyWith(void Function(SetShowcaseRequest) updates) =>
      super.copyWith((message) => updates(message as SetShowcaseRequest))
          as SetShowcaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetShowcaseRequest() / SetShowcaseRequest.new instead')
  static SetShowcaseRequest create() => SetShowcaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetShowcaseRequest._();
  @$core.override
  SetShowcaseRequest createEmptyInstance() => SetShowcaseRequest._();
  @$core.pragma('dart2js:noInline')
  static SetShowcaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetShowcaseRequest>(
          SetShowcaseRequest.$_createMessage);
  static SetShowcaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get badgeKeys => $_getList(0);
}

class SetShowcaseResponse extends $pb.GeneratedMessage {
  factory SetShowcaseResponse({
    $core.Iterable<Badge>? showcase,
  }) {
    final result = SetShowcaseResponse._();
    if (showcase != null) result.showcase.addAll(showcase);
    return result;
  }

  SetShowcaseResponse._();

  factory SetShowcaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetShowcaseResponse()..mergeFromBuffer(data, registry);
  factory SetShowcaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetShowcaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetShowcaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: SetShowcaseResponse.$_createMessage)
    ..pPM<Badge>(1, _omitFieldNames ? '' : 'showcase',
        subBuilder: Badge.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetShowcaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetShowcaseResponse copyWith(void Function(SetShowcaseResponse) updates) =>
      super.copyWith((message) => updates(message as SetShowcaseResponse))
          as SetShowcaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetShowcaseResponse() / SetShowcaseResponse.new instead')
  static SetShowcaseResponse create() => SetShowcaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetShowcaseResponse._();
  @$core.override
  SetShowcaseResponse createEmptyInstance() => SetShowcaseResponse._();
  @$core.pragma('dart2js:noInline')
  static SetShowcaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetShowcaseResponse>(
          SetShowcaseResponse.$_createMessage);
  static SetShowcaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Badge> get showcase => $_getList(0);
}

class SetTitleRequest extends $pb.GeneratedMessage {
  factory SetTitleRequest({
    $core.String? badgeKey,
  }) {
    final result = SetTitleRequest._();
    if (badgeKey != null) result.badgeKey = badgeKey;
    return result;
  }

  SetTitleRequest._();

  factory SetTitleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetTitleRequest()..mergeFromBuffer(data, registry);
  factory SetTitleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetTitleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetTitleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: SetTitleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'badgeKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetTitleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetTitleRequest copyWith(void Function(SetTitleRequest) updates) =>
      super.copyWith((message) => updates(message as SetTitleRequest))
          as SetTitleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetTitleRequest() / SetTitleRequest.new instead')
  static SetTitleRequest create() => SetTitleRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetTitleRequest._();
  @$core.override
  SetTitleRequest createEmptyInstance() => SetTitleRequest._();
  @$core.pragma('dart2js:noInline')
  static SetTitleRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetTitleRequest>(
          SetTitleRequest.$_createMessage);
  static SetTitleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get badgeKey => $_getSZ(0);
  @$pb.TagNumber(1)
  set badgeKey($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBadgeKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearBadgeKey() => $_clearField(1);
}

class SetTitleResponse extends $pb.GeneratedMessage {
  factory SetTitleResponse({
    Title? title,
  }) {
    final result = SetTitleResponse._();
    if (title != null) result.title = title;
    return result;
  }

  SetTitleResponse._();

  factory SetTitleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetTitleResponse()..mergeFromBuffer(data, registry);
  factory SetTitleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetTitleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetTitleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: SetTitleResponse.$_createMessage)
    ..aOM<Title>(1, _omitFieldNames ? '' : 'title',
        subBuilder: Title.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetTitleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetTitleResponse copyWith(void Function(SetTitleResponse) updates) =>
      super.copyWith((message) => updates(message as SetTitleResponse))
          as SetTitleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetTitleResponse() / SetTitleResponse.new instead')
  static SetTitleResponse create() => SetTitleResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetTitleResponse._();
  @$core.override
  SetTitleResponse createEmptyInstance() => SetTitleResponse._();
  @$core.pragma('dart2js:noInline')
  static SetTitleResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetTitleResponse>(
          SetTitleResponse.$_createMessage);
  static SetTitleResponse? _defaultInstance;

  /// Unset when the title was removed.
  @$pb.TagNumber(1)
  Title get title => $_getN(0);
  @$pb.TagNumber(1)
  set title(Title value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);
  @$pb.TagNumber(1)
  Title ensureTitle() => $_ensure(0);
}

class Streak extends $pb.GeneratedMessage {
  factory Streak({
    $0.UserSummary? friend,
    $core.int? days,
    $core.int? bestDays,
    StreakState? state,
    StreakTurn? waitingOn,
    $1.Timestamp? expiresAt,
    $core.int? nextMilestone,
    $core.String? startedOn,
    $core.int? lostDays,
    $1.Timestamp? lostAt,
    $1.Timestamp? restorableUntil,
  }) {
    final result = Streak._();
    if (friend != null) result.friend = friend;
    if (days != null) result.days = days;
    if (bestDays != null) result.bestDays = bestDays;
    if (state != null) result.state = state;
    if (waitingOn != null) result.waitingOn = waitingOn;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (nextMilestone != null) result.nextMilestone = nextMilestone;
    if (startedOn != null) result.startedOn = startedOn;
    if (lostDays != null) result.lostDays = lostDays;
    if (lostAt != null) result.lostAt = lostAt;
    if (restorableUntil != null) result.restorableUntil = restorableUntil;
    return result;
  }

  Streak._();

  factory Streak.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Streak()..mergeFromBuffer(data, registry);
  factory Streak.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Streak()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Streak',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Streak.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'friend',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'days')
    ..aI(3, _omitFieldNames ? '' : 'bestDays')
    ..aE<StreakState>(4, _omitFieldNames ? '' : 'state',
        enumValues: StreakState.values)
    ..aE<StreakTurn>(5, _omitFieldNames ? '' : 'waitingOn',
        enumValues: StreakTurn.values)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'nextMilestone')
    ..aOS(8, _omitFieldNames ? '' : 'startedOn')
    ..aI(9, _omitFieldNames ? '' : 'lostDays')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'lostAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'restorableUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Streak clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Streak copyWith(void Function(Streak) updates) =>
      super.copyWith((message) => updates(message as Streak)) as Streak;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Streak() / Streak.new instead')
  static Streak create() => Streak._();
  static $pb.GeneratedMessage $_createMessage() => Streak._();
  @$core.override
  Streak createEmptyInstance() => Streak._();
  @$core.pragma('dart2js:noInline')
  static Streak getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Streak>(Streak.$_createMessage);
  static Streak? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get friend => $_getN(0);
  @$pb.TagNumber(1)
  set friend($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFriend() => $_has(0);
  @$pb.TagNumber(1)
  void clearFriend() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureFriend() => $_ensure(0);

  /// Consecutive days. 0 when no streak is running.
  @$pb.TagNumber(2)
  $core.int get days => $_getIZ(1);
  @$pb.TagNumber(2)
  set days($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDays() => $_has(1);
  @$pb.TagNumber(2)
  void clearDays() => $_clearField(2);

  /// The longest the two ever reached.
  @$pb.TagNumber(3)
  $core.int get bestDays => $_getIZ(2);
  @$pb.TagNumber(3)
  set bestDays($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBestDays() => $_has(2);
  @$pb.TagNumber(3)
  void clearBestDays() => $_clearField(3);

  @$pb.TagNumber(4)
  StreakState get state => $_getN(3);
  @$pb.TagNumber(4)
  set state(StreakState value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasState() => $_has(3);
  @$pb.TagNumber(4)
  void clearState() => $_clearField(4);

  @$pb.TagNumber(5)
  StreakTurn get waitingOn => $_getN(4);
  @$pb.TagNumber(5)
  set waitingOn(StreakTurn value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasWaitingOn() => $_has(4);
  @$pb.TagNumber(5)
  void clearWaitingOn() => $_clearField(5);

  /// When the streak ends unless whoever `waiting_on` names acts first: the
  /// local midnight of the first of them to run out of day. Unset when no
  /// streak is running.
  @$pb.TagNumber(6)
  $1.Timestamp get expiresAt => $_getN(5);
  @$pb.TagNumber(6)
  set expiresAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasExpiresAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearExpiresAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureExpiresAt() => $_ensure(5);

  /// The next milestone (3, 7, 30, 100, 365, 500, 1000); 0 past the last.
  @$pb.TagNumber(7)
  $core.int get nextMilestone => $_getIZ(6);
  @$pb.TagNumber(7)
  set nextMilestone($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasNextMilestone() => $_has(6);
  @$pb.TagNumber(7)
  void clearNextMilestone() => $_clearField(7);

  /// The date of the streak's first day.
  @$pb.TagNumber(8)
  $core.String get startedOn => $_getSZ(7);
  @$pb.TagNumber(8)
  set startedOn($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasStartedOn() => $_has(7);
  @$pb.TagNumber(8)
  void clearStartedOn() => $_clearField(8);

  /// How long the streak was when it ended.
  @$pb.TagNumber(9)
  $core.int get lostDays => $_getIZ(8);
  @$pb.TagNumber(9)
  set lostDays($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasLostDays() => $_has(8);
  @$pb.TagNumber(9)
  void clearLostDays() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get lostAt => $_getN(9);
  @$pb.TagNumber(10)
  set lostAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLostAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearLostAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureLostAt() => $_ensure(9);

  /// Until when it can be restored.
  @$pb.TagNumber(11)
  $1.Timestamp get restorableUntil => $_getN(10);
  @$pb.TagNumber(11)
  set restorableUntil($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasRestorableUntil() => $_has(10);
  @$pb.TagNumber(11)
  void clearRestorableUntil() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureRestorableUntil() => $_ensure(10);
}

/// What restoring a streak costs the caller, and whether they may.
class RestoreOffer extends $pb.GeneratedMessage {
  factory RestoreOffer({
    $core.int? costCoins,
    $core.bool? available,
    $core.String? availableAgainOn,
  }) {
    final result = RestoreOffer._();
    if (costCoins != null) result.costCoins = costCoins;
    if (available != null) result.available = available;
    if (availableAgainOn != null) result.availableAgainOn = availableAgainOn;
    return result;
  }

  RestoreOffer._();

  factory RestoreOffer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreOffer()..mergeFromBuffer(data, registry);
  factory RestoreOffer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreOffer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RestoreOffer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RestoreOffer.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'costCoins')
    ..aOB(2, _omitFieldNames ? '' : 'available')
    ..aOS(3, _omitFieldNames ? '' : 'availableAgainOn')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreOffer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreOffer copyWith(void Function(RestoreOffer) updates) =>
      super.copyWith((message) => updates(message as RestoreOffer))
          as RestoreOffer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RestoreOffer() / RestoreOffer.new instead')
  static RestoreOffer create() => RestoreOffer._();
  static $pb.GeneratedMessage $_createMessage() => RestoreOffer._();
  @$core.override
  RestoreOffer createEmptyInstance() => RestoreOffer._();
  @$core.pragma('dart2js:noInline')
  static RestoreOffer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RestoreOffer>(
          RestoreOffer.$_createMessage);
  static RestoreOffer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get costCoins => $_getIZ(0);
  @$pb.TagNumber(1)
  set costCoins($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCostCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearCostCoins() => $_clearField(1);

  /// False when the caller already restored a streak this calendar month.
  @$pb.TagNumber(2)
  $core.bool get available => $_getBF(1);
  @$pb.TagNumber(2)
  set available($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAvailable() => $_has(1);
  @$pb.TagNumber(2)
  void clearAvailable() => $_clearField(2);

  /// First day of the month in which the next restore becomes available;
  /// empty while `available`.
  @$pb.TagNumber(3)
  $core.String get availableAgainOn => $_getSZ(2);
  @$pb.TagNumber(3)
  set availableAgainOn($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAvailableAgainOn() => $_has(2);
  @$pb.TagNumber(3)
  void clearAvailableAgainOn() => $_clearField(3);
}

class ListStreaksRequest extends $pb.GeneratedMessage {
  factory ListStreaksRequest({
    $0.PageRequest? page,
  }) {
    final result = ListStreaksRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListStreaksRequest._();

  factory ListStreaksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreaksRequest()..mergeFromBuffer(data, registry);
  factory ListStreaksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreaksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStreaksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListStreaksRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreaksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreaksRequest copyWith(void Function(ListStreaksRequest) updates) =>
      super.copyWith((message) => updates(message as ListStreaksRequest))
          as ListStreaksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListStreaksRequest() / ListStreaksRequest.new instead')
  static ListStreaksRequest create() => ListStreaksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStreaksRequest._();
  @$core.override
  ListStreaksRequest createEmptyInstance() => ListStreaksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStreaksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStreaksRequest>(
          ListStreaksRequest.$_createMessage);
  static ListStreaksRequest? _defaultInstance;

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

class ListStreaksResponse extends $pb.GeneratedMessage {
  factory ListStreaksResponse({
    $core.Iterable<Streak>? streaks,
    $0.PageInfo? page,
    RestoreOffer? restore,
  }) {
    final result = ListStreaksResponse._();
    if (streaks != null) result.streaks.addAll(streaks);
    if (page != null) result.page = page;
    if (restore != null) result.restore = restore;
    return result;
  }

  ListStreaksResponse._();

  factory ListStreaksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreaksResponse()..mergeFromBuffer(data, registry);
  factory ListStreaksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreaksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStreaksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListStreaksResponse.$_createMessage)
    ..pPM<Streak>(1, _omitFieldNames ? '' : 'streaks',
        subBuilder: Streak.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOM<RestoreOffer>(3, _omitFieldNames ? '' : 'restore',
        subBuilder: RestoreOffer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreaksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreaksResponse copyWith(void Function(ListStreaksResponse) updates) =>
      super.copyWith((message) => updates(message as ListStreaksResponse))
          as ListStreaksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListStreaksResponse() / ListStreaksResponse.new instead')
  static ListStreaksResponse create() => ListStreaksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStreaksResponse._();
  @$core.override
  ListStreaksResponse createEmptyInstance() => ListStreaksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStreaksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStreaksResponse>(
          ListStreaksResponse.$_createMessage);
  static ListStreaksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Streak> get streaks => $_getList(0);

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
  RestoreOffer get restore => $_getN(2);
  @$pb.TagNumber(3)
  set restore(RestoreOffer value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRestore() => $_has(2);
  @$pb.TagNumber(3)
  void clearRestore() => $_clearField(3);
  @$pb.TagNumber(3)
  RestoreOffer ensureRestore() => $_ensure(2);
}

class GetStreakRequest extends $pb.GeneratedMessage {
  factory GetStreakRequest({
    $core.String? userId,
  }) {
    final result = GetStreakRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetStreakRequest._();

  factory GetStreakRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreakRequest()..mergeFromBuffer(data, registry);
  factory GetStreakRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreakRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreakRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetStreakRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreakRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreakRequest copyWith(void Function(GetStreakRequest) updates) =>
      super.copyWith((message) => updates(message as GetStreakRequest))
          as GetStreakRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStreakRequest() / GetStreakRequest.new instead')
  static GetStreakRequest create() => GetStreakRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStreakRequest._();
  @$core.override
  GetStreakRequest createEmptyInstance() => GetStreakRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStreakRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStreakRequest>(
          GetStreakRequest.$_createMessage);
  static GetStreakRequest? _defaultInstance;

  /// The friend.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetStreakResponse extends $pb.GeneratedMessage {
  factory GetStreakResponse({
    Streak? streak,
    RestoreOffer? restore,
  }) {
    final result = GetStreakResponse._();
    if (streak != null) result.streak = streak;
    if (restore != null) result.restore = restore;
    return result;
  }

  GetStreakResponse._();

  factory GetStreakResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreakResponse()..mergeFromBuffer(data, registry);
  factory GetStreakResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreakResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreakResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetStreakResponse.$_createMessage)
    ..aOM<Streak>(1, _omitFieldNames ? '' : 'streak',
        subBuilder: Streak.$_createMessage)
    ..aOM<RestoreOffer>(2, _omitFieldNames ? '' : 'restore',
        subBuilder: RestoreOffer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreakResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreakResponse copyWith(void Function(GetStreakResponse) updates) =>
      super.copyWith((message) => updates(message as GetStreakResponse))
          as GetStreakResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStreakResponse() / GetStreakResponse.new instead')
  static GetStreakResponse create() => GetStreakResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStreakResponse._();
  @$core.override
  GetStreakResponse createEmptyInstance() => GetStreakResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStreakResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStreakResponse>(
          GetStreakResponse.$_createMessage);
  static GetStreakResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Streak get streak => $_getN(0);
  @$pb.TagNumber(1)
  set streak(Streak value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStreak() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreak() => $_clearField(1);
  @$pb.TagNumber(1)
  Streak ensureStreak() => $_ensure(0);

  @$pb.TagNumber(2)
  RestoreOffer get restore => $_getN(1);
  @$pb.TagNumber(2)
  set restore(RestoreOffer value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRestore() => $_has(1);
  @$pb.TagNumber(2)
  void clearRestore() => $_clearField(2);
  @$pb.TagNumber(2)
  RestoreOffer ensureRestore() => $_ensure(1);
}

class RestoreStreakRequest extends $pb.GeneratedMessage {
  factory RestoreStreakRequest({
    $core.String? userId,
  }) {
    final result = RestoreStreakRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  RestoreStreakRequest._();

  factory RestoreStreakRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreStreakRequest()..mergeFromBuffer(data, registry);
  factory RestoreStreakRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreStreakRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RestoreStreakRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RestoreStreakRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreStreakRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreStreakRequest copyWith(void Function(RestoreStreakRequest) updates) =>
      super.copyWith((message) => updates(message as RestoreStreakRequest))
          as RestoreStreakRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RestoreStreakRequest() / RestoreStreakRequest.new instead')
  static RestoreStreakRequest create() => RestoreStreakRequest._();
  static $pb.GeneratedMessage $_createMessage() => RestoreStreakRequest._();
  @$core.override
  RestoreStreakRequest createEmptyInstance() => RestoreStreakRequest._();
  @$core.pragma('dart2js:noInline')
  static RestoreStreakRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RestoreStreakRequest>(
          RestoreStreakRequest.$_createMessage);
  static RestoreStreakRequest? _defaultInstance;

  /// The friend.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class RestoreStreakResponse extends $pb.GeneratedMessage {
  factory RestoreStreakResponse({
    Streak? streak,
    $core.int? coinsSpent,
  }) {
    final result = RestoreStreakResponse._();
    if (streak != null) result.streak = streak;
    if (coinsSpent != null) result.coinsSpent = coinsSpent;
    return result;
  }

  RestoreStreakResponse._();

  factory RestoreStreakResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreStreakResponse()..mergeFromBuffer(data, registry);
  factory RestoreStreakResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestoreStreakResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RestoreStreakResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RestoreStreakResponse.$_createMessage)
    ..aOM<Streak>(1, _omitFieldNames ? '' : 'streak',
        subBuilder: Streak.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'coinsSpent')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreStreakResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestoreStreakResponse copyWith(
          void Function(RestoreStreakResponse) updates) =>
      super.copyWith((message) => updates(message as RestoreStreakResponse))
          as RestoreStreakResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RestoreStreakResponse() / RestoreStreakResponse.new instead')
  static RestoreStreakResponse create() => RestoreStreakResponse._();
  static $pb.GeneratedMessage $_createMessage() => RestoreStreakResponse._();
  @$core.override
  RestoreStreakResponse createEmptyInstance() => RestoreStreakResponse._();
  @$core.pragma('dart2js:noInline')
  static RestoreStreakResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RestoreStreakResponse>(
          RestoreStreakResponse.$_createMessage);
  static RestoreStreakResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Streak get streak => $_getN(0);
  @$pb.TagNumber(1)
  set streak(Streak value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStreak() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreak() => $_clearField(1);
  @$pb.TagNumber(1)
  Streak ensureStreak() => $_ensure(0);

  /// Coins taken by this call (0 when it repeated an earlier restore).
  @$pb.TagNumber(2)
  $core.int get coinsSpent => $_getIZ(1);
  @$pb.TagNumber(2)
  set coinsSpent($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCoinsSpent() => $_has(1);
  @$pb.TagNumber(2)
  void clearCoinsSpent() => $_clearField(2);
}

/// A board that can be requested.
class Leaderboard extends $pb.GeneratedMessage {
  factory Leaderboard({
    $core.String? key,
    $0.LocalizedText? name,
    $core.String? emoji,
    $0.LocalizedText? unit,
    $core.Iterable<LeaderboardPeriod>? periods,
  }) {
    final result = Leaderboard._();
    if (key != null) result.key = key;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (unit != null) result.unit = unit;
    if (periods != null) result.periods.addAll(periods);
    return result;
  }

  Leaderboard._();

  factory Leaderboard.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Leaderboard()..mergeFromBuffer(data, registry);
  factory Leaderboard.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Leaderboard()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Leaderboard',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Leaderboard.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'key')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<$0.LocalizedText>(4, _omitFieldNames ? '' : 'unit',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..pc<LeaderboardPeriod>(
        5, _omitFieldNames ? '' : 'periods', $pb.PbFieldType.KE,
        valueOf: LeaderboardPeriod.valueOf,
        enumValues: LeaderboardPeriod.values,
        defaultEnumValue: LeaderboardPeriod.LEADERBOARD_PERIOD_UNSPECIFIED)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Leaderboard clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Leaderboard copyWith(void Function(Leaderboard) updates) =>
      super.copyWith((message) => updates(message as Leaderboard))
          as Leaderboard;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Leaderboard() / Leaderboard.new instead')
  static Leaderboard create() => Leaderboard._();
  static $pb.GeneratedMessage $_createMessage() => Leaderboard._();
  @$core.override
  Leaderboard createEmptyInstance() => Leaderboard._();
  @$core.pragma('dart2js:noInline')
  static Leaderboard getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Leaderboard>(
          Leaderboard.$_createMessage);
  static Leaderboard? _defaultInstance;

  /// `xp` or `streak`.
  @$pb.TagNumber(1)
  $core.String get key => $_getSZ(0);
  @$pb.TagNumber(1)
  set key($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearKey() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get name => $_getN(1);
  @$pb.TagNumber(2)
  set name($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureName() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// What `LeaderboardEntry.value` counts, e.g. 「分」/ "min".
  @$pb.TagNumber(4)
  $0.LocalizedText get unit => $_getN(3);
  @$pb.TagNumber(4)
  set unit($0.LocalizedText value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasUnit() => $_has(3);
  @$pb.TagNumber(4)
  void clearUnit() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LocalizedText ensureUnit() => $_ensure(3);

  @$pb.TagNumber(5)
  $pb.PbList<LeaderboardPeriod> get periods => $_getList(4);
}

class LeaderboardEntry extends $pb.GeneratedMessage {
  factory LeaderboardEntry({
    $core.int? rank,
    $0.UserSummary? user,
    $fixnum.Int64? value,
    $core.bool? me,
    $core.int? level,
    Title? title,
  }) {
    final result = LeaderboardEntry._();
    if (rank != null) result.rank = rank;
    if (user != null) result.user = user;
    if (value != null) result.value = value;
    if (me != null) result.me = me;
    if (level != null) result.level = level;
    if (title != null) result.title = title;
    return result;
  }

  LeaderboardEntry._();

  factory LeaderboardEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaderboardEntry()..mergeFromBuffer(data, registry);
  factory LeaderboardEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaderboardEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaderboardEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: LeaderboardEntry.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'rank')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'value')
    ..aOB(4, _omitFieldNames ? '' : 'me')
    ..aI(5, _omitFieldNames ? '' : 'level')
    ..aOM<Title>(6, _omitFieldNames ? '' : 'title',
        subBuilder: Title.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaderboardEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaderboardEntry copyWith(void Function(LeaderboardEntry) updates) =>
      super.copyWith((message) => updates(message as LeaderboardEntry))
          as LeaderboardEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaderboardEntry() / LeaderboardEntry.new instead')
  static LeaderboardEntry create() => LeaderboardEntry._();
  static $pb.GeneratedMessage $_createMessage() => LeaderboardEntry._();
  @$core.override
  LeaderboardEntry createEmptyInstance() => LeaderboardEntry._();
  @$core.pragma('dart2js:noInline')
  static LeaderboardEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaderboardEntry>(
          LeaderboardEntry.$_createMessage);
  static LeaderboardEntry? _defaultInstance;

  /// 1-based; players with the same value share a rank.
  @$pb.TagNumber(1)
  $core.int get rank => $_getIZ(0);
  @$pb.TagNumber(1)
  set rank($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRank() => $_has(0);
  @$pb.TagNumber(1)
  void clearRank() => $_clearField(1);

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
  $fixnum.Int64 get value => $_getI64(2);
  @$pb.TagNumber(3)
  set value($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasValue() => $_has(2);
  @$pb.TagNumber(3)
  void clearValue() => $_clearField(3);

  /// This row is the caller.
  @$pb.TagNumber(4)
  $core.bool get me => $_getBF(3);
  @$pb.TagNumber(4)
  set me($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMe() => $_has(3);
  @$pb.TagNumber(4)
  void clearMe() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get level => $_getIZ(4);
  @$pb.TagNumber(5)
  set level($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLevel() => $_has(4);
  @$pb.TagNumber(5)
  void clearLevel() => $_clearField(5);

  @$pb.TagNumber(6)
  Title get title => $_getN(5);
  @$pb.TagNumber(6)
  set title(Title value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasTitle() => $_has(5);
  @$pb.TagNumber(6)
  void clearTitle() => $_clearField(6);
  @$pb.TagNumber(6)
  Title ensureTitle() => $_ensure(5);
}

class ListLeaderboardsRequest extends $pb.GeneratedMessage {
  factory ListLeaderboardsRequest() => ListLeaderboardsRequest._();

  ListLeaderboardsRequest._();

  factory ListLeaderboardsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLeaderboardsRequest()..mergeFromBuffer(data, registry);
  factory ListLeaderboardsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLeaderboardsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLeaderboardsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListLeaderboardsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLeaderboardsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLeaderboardsRequest copyWith(
          void Function(ListLeaderboardsRequest) updates) =>
      super.copyWith((message) => updates(message as ListLeaderboardsRequest))
          as ListLeaderboardsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLeaderboardsRequest() / ListLeaderboardsRequest.new instead')
  static ListLeaderboardsRequest create() => ListLeaderboardsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLeaderboardsRequest._();
  @$core.override
  ListLeaderboardsRequest createEmptyInstance() => ListLeaderboardsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLeaderboardsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLeaderboardsRequest>(
          ListLeaderboardsRequest.$_createMessage);
  static ListLeaderboardsRequest? _defaultInstance;
}

class ListLeaderboardsResponse extends $pb.GeneratedMessage {
  factory ListLeaderboardsResponse({
    $core.Iterable<Leaderboard>? boards,
  }) {
    final result = ListLeaderboardsResponse._();
    if (boards != null) result.boards.addAll(boards);
    return result;
  }

  ListLeaderboardsResponse._();

  factory ListLeaderboardsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLeaderboardsResponse()..mergeFromBuffer(data, registry);
  factory ListLeaderboardsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLeaderboardsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLeaderboardsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListLeaderboardsResponse.$_createMessage)
    ..pPM<Leaderboard>(1, _omitFieldNames ? '' : 'boards',
        subBuilder: Leaderboard.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLeaderboardsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLeaderboardsResponse copyWith(
          void Function(ListLeaderboardsResponse) updates) =>
      super.copyWith((message) => updates(message as ListLeaderboardsResponse))
          as ListLeaderboardsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLeaderboardsResponse() / ListLeaderboardsResponse.new instead')
  static ListLeaderboardsResponse create() => ListLeaderboardsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListLeaderboardsResponse._();
  @$core.override
  ListLeaderboardsResponse createEmptyInstance() =>
      ListLeaderboardsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLeaderboardsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLeaderboardsResponse>(
          ListLeaderboardsResponse.$_createMessage);
  static ListLeaderboardsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Leaderboard> get boards => $_getList(0);
}

class GetLeaderboardRequest extends $pb.GeneratedMessage {
  factory GetLeaderboardRequest({
    $core.String? board,
    LeaderboardPeriod? period,
    $core.int? limit,
  }) {
    final result = GetLeaderboardRequest._();
    if (board != null) result.board = board;
    if (period != null) result.period = period;
    if (limit != null) result.limit = limit;
    return result;
  }

  GetLeaderboardRequest._();

  factory GetLeaderboardRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardRequest()..mergeFromBuffer(data, registry);
  factory GetLeaderboardRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLeaderboardRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetLeaderboardRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'board')
    ..aE<LeaderboardPeriod>(2, _omitFieldNames ? '' : 'period',
        enumValues: LeaderboardPeriod.values)
    ..aI(3, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardRequest copyWith(
          void Function(GetLeaderboardRequest) updates) =>
      super.copyWith((message) => updates(message as GetLeaderboardRequest))
          as GetLeaderboardRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLeaderboardRequest() / GetLeaderboardRequest.new instead')
  static GetLeaderboardRequest create() => GetLeaderboardRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetLeaderboardRequest._();
  @$core.override
  GetLeaderboardRequest createEmptyInstance() => GetLeaderboardRequest._();
  @$core.pragma('dart2js:noInline')
  static GetLeaderboardRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLeaderboardRequest>(
          GetLeaderboardRequest.$_createMessage);
  static GetLeaderboardRequest? _defaultInstance;

  /// `Leaderboard.key`.
  @$pb.TagNumber(1)
  $core.String get board => $_getSZ(0);
  @$pb.TagNumber(1)
  set board($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBoard() => $_has(0);
  @$pb.TagNumber(1)
  void clearBoard() => $_clearField(1);

  @$pb.TagNumber(2)
  LeaderboardPeriod get period => $_getN(1);
  @$pb.TagNumber(2)
  set period(LeaderboardPeriod value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPeriod() => $_has(1);
  @$pb.TagNumber(2)
  void clearPeriod() => $_clearField(2);

  /// Rows to return from the top (default 50, at most 200).
  @$pb.TagNumber(3)
  $core.int get limit => $_getIZ(2);
  @$pb.TagNumber(3)
  set limit($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLimit() => $_has(2);
  @$pb.TagNumber(3)
  void clearLimit() => $_clearField(3);
}

class GetLeaderboardResponse extends $pb.GeneratedMessage {
  factory GetLeaderboardResponse({
    Leaderboard? board,
    LeaderboardPeriod? period,
    $core.String? periodStart,
    $core.String? periodEnd,
    $core.Iterable<LeaderboardEntry>? entries,
    LeaderboardEntry? me,
    $core.int? rankedCount,
  }) {
    final result = GetLeaderboardResponse._();
    if (board != null) result.board = board;
    if (period != null) result.period = period;
    if (periodStart != null) result.periodStart = periodStart;
    if (periodEnd != null) result.periodEnd = periodEnd;
    if (entries != null) result.entries.addAll(entries);
    if (me != null) result.me = me;
    if (rankedCount != null) result.rankedCount = rankedCount;
    return result;
  }

  GetLeaderboardResponse._();

  factory GetLeaderboardResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardResponse()..mergeFromBuffer(data, registry);
  factory GetLeaderboardResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLeaderboardResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetLeaderboardResponse.$_createMessage)
    ..aOM<Leaderboard>(1, _omitFieldNames ? '' : 'board',
        subBuilder: Leaderboard.$_createMessage)
    ..aE<LeaderboardPeriod>(2, _omitFieldNames ? '' : 'period',
        enumValues: LeaderboardPeriod.values)
    ..aOS(3, _omitFieldNames ? '' : 'periodStart')
    ..aOS(4, _omitFieldNames ? '' : 'periodEnd')
    ..pPM<LeaderboardEntry>(5, _omitFieldNames ? '' : 'entries',
        subBuilder: LeaderboardEntry.$_createMessage)
    ..aOM<LeaderboardEntry>(6, _omitFieldNames ? '' : 'me',
        subBuilder: LeaderboardEntry.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'rankedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardResponse copyWith(
          void Function(GetLeaderboardResponse) updates) =>
      super.copyWith((message) => updates(message as GetLeaderboardResponse))
          as GetLeaderboardResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLeaderboardResponse() / GetLeaderboardResponse.new instead')
  static GetLeaderboardResponse create() => GetLeaderboardResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetLeaderboardResponse._();
  @$core.override
  GetLeaderboardResponse createEmptyInstance() => GetLeaderboardResponse._();
  @$core.pragma('dart2js:noInline')
  static GetLeaderboardResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLeaderboardResponse>(
          GetLeaderboardResponse.$_createMessage);
  static GetLeaderboardResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Leaderboard get board => $_getN(0);
  @$pb.TagNumber(1)
  set board(Leaderboard value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBoard() => $_has(0);
  @$pb.TagNumber(1)
  void clearBoard() => $_clearField(1);
  @$pb.TagNumber(1)
  Leaderboard ensureBoard() => $_ensure(0);

  @$pb.TagNumber(2)
  LeaderboardPeriod get period => $_getN(1);
  @$pb.TagNumber(2)
  set period(LeaderboardPeriod value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPeriod() => $_has(1);
  @$pb.TagNumber(2)
  void clearPeriod() => $_clearField(2);

  /// First and last local date of the period; empty for ALL_TIME.
  @$pb.TagNumber(3)
  $core.String get periodStart => $_getSZ(2);
  @$pb.TagNumber(3)
  set periodStart($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPeriodStart() => $_has(2);
  @$pb.TagNumber(3)
  void clearPeriodStart() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get periodEnd => $_getSZ(3);
  @$pb.TagNumber(4)
  set periodEnd($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPeriodEnd() => $_has(3);
  @$pb.TagNumber(4)
  void clearPeriodEnd() => $_clearField(4);

  /// The top of the board. Players without a value are not ranked.
  @$pb.TagNumber(5)
  $pb.PbList<LeaderboardEntry> get entries => $_getList(4);

  /// The caller's row, also when it is below the returned top or has no
  /// value yet (`rank` 0).
  @$pb.TagNumber(6)
  LeaderboardEntry get me => $_getN(5);
  @$pb.TagNumber(6)
  set me(LeaderboardEntry value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasMe() => $_has(5);
  @$pb.TagNumber(6)
  void clearMe() => $_clearField(6);
  @$pb.TagNumber(6)
  LeaderboardEntry ensureMe() => $_ensure(5);

  /// Players ranked (with a value), the caller included.
  @$pb.TagNumber(7)
  $core.int get rankedCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set rankedCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRankedCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearRankedCount() => $_clearField(7);
}

/// A season: one calendar month of XP among friends.
class Season extends $pb.GeneratedMessage {
  factory Season({
    $core.String? id,
    $0.LocalizedText? name,
    $core.String? startsOn,
    $core.String? endsOn,
    $fixnum.Int64? xp,
    $core.int? rank,
    $core.int? groupSize,
    $core.int? badgeRank,
    Badge? badge,
    $core.bool? final_10,
    $core.bool? badgeWon,
    $1.Timestamp? endsAt,
  }) {
    final result = Season._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (startsOn != null) result.startsOn = startsOn;
    if (endsOn != null) result.endsOn = endsOn;
    if (xp != null) result.xp = xp;
    if (rank != null) result.rank = rank;
    if (groupSize != null) result.groupSize = groupSize;
    if (badgeRank != null) result.badgeRank = badgeRank;
    if (badge != null) result.badge = badge;
    if (final_10 != null) result.final_10 = final_10;
    if (badgeWon != null) result.badgeWon = badgeWon;
    if (endsAt != null) result.endsAt = endsAt;
    return result;
  }

  Season._();

  factory Season.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Season()..mergeFromBuffer(data, registry);
  factory Season.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Season()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Season',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: Season.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'startsOn')
    ..aOS(4, _omitFieldNames ? '' : 'endsOn')
    ..aInt64(5, _omitFieldNames ? '' : 'xp')
    ..aI(6, _omitFieldNames ? '' : 'rank')
    ..aI(7, _omitFieldNames ? '' : 'groupSize')
    ..aI(8, _omitFieldNames ? '' : 'badgeRank')
    ..aOM<Badge>(9, _omitFieldNames ? '' : 'badge',
        subBuilder: Badge.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'final')
    ..aOB(11, _omitFieldNames ? '' : 'badgeWon')
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Season clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Season copyWith(void Function(Season) updates) =>
      super.copyWith((message) => updates(message as Season)) as Season;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Season() / Season.new instead')
  static Season create() => Season._();
  static $pb.GeneratedMessage $_createMessage() => Season._();
  @$core.override
  Season createEmptyInstance() => Season._();
  @$core.pragma('dart2js:noInline')
  static Season getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Season>(Season.$_createMessage);
  static Season? _defaultInstance;

  /// `YYYY-MM`.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get name => $_getN(1);
  @$pb.TagNumber(2)
  set name($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureName() => $_ensure(1);

  /// First and last local date.
  @$pb.TagNumber(3)
  $core.String get startsOn => $_getSZ(2);
  @$pb.TagNumber(3)
  set startsOn($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartsOn() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartsOn() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endsOn => $_getSZ(3);
  @$pb.TagNumber(4)
  set endsOn($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndsOn() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndsOn() => $_clearField(4);

  /// The caller's XP in the season.
  @$pb.TagNumber(5)
  $fixnum.Int64 get xp => $_getI64(4);
  @$pb.TagNumber(5)
  set xp($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasXp() => $_has(4);
  @$pb.TagNumber(5)
  void clearXp() => $_clearField(5);

  /// The caller's rank among themselves and their friends (0 without XP).
  @$pb.TagNumber(6)
  $core.int get rank => $_getIZ(5);
  @$pb.TagNumber(6)
  set rank($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRank() => $_has(5);
  @$pb.TagNumber(6)
  void clearRank() => $_clearField(6);

  /// How many of that group earned XP in the season.
  @$pb.TagNumber(7)
  $core.int get groupSize => $_getIZ(6);
  @$pb.TagNumber(7)
  set groupSize($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGroupSize() => $_has(6);
  @$pb.TagNumber(7)
  void clearGroupSize() => $_clearField(7);

  /// Ranks up to this one win the season badge: the top third, rounded up.
  /// 0 while fewer than two of the group took part.
  @$pb.TagNumber(8)
  $core.int get badgeRank => $_getIZ(7);
  @$pb.TagNumber(8)
  set badgeRank($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBadgeRank() => $_has(7);
  @$pb.TagNumber(8)
  void clearBadgeRank() => $_clearField(8);

  /// The badge of this season's month.
  @$pb.TagNumber(9)
  Badge get badge => $_getN(8);
  @$pb.TagNumber(9)
  set badge(Badge value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasBadge() => $_has(8);
  @$pb.TagNumber(9)
  void clearBadge() => $_clearField(9);
  @$pb.TagNumber(9)
  Badge ensureBadge() => $_ensure(8);

  /// The season is over and `rank` is final.
  @$pb.TagNumber(10)
  $core.bool get final_10 => $_getBF(9);
  @$pb.TagNumber(10)
  set final_10($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasFinal_10() => $_has(9);
  @$pb.TagNumber(10)
  void clearFinal_10() => $_clearField(10);

  /// The caller won the badge (only set once `final`).
  @$pb.TagNumber(11)
  $core.bool get badgeWon => $_getBF(10);
  @$pb.TagNumber(11)
  set badgeWon($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasBadgeWon() => $_has(10);
  @$pb.TagNumber(11)
  void clearBadgeWon() => $_clearField(11);

  /// When the season ends for the caller (local midnight after `ends_on`).
  @$pb.TagNumber(12)
  $1.Timestamp get endsAt => $_getN(11);
  @$pb.TagNumber(12)
  set endsAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasEndsAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearEndsAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureEndsAt() => $_ensure(11);
}

class GetSeasonRequest extends $pb.GeneratedMessage {
  factory GetSeasonRequest() => GetSeasonRequest._();

  GetSeasonRequest._();

  factory GetSeasonRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSeasonRequest()..mergeFromBuffer(data, registry);
  factory GetSeasonRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSeasonRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSeasonRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetSeasonRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSeasonRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSeasonRequest copyWith(void Function(GetSeasonRequest) updates) =>
      super.copyWith((message) => updates(message as GetSeasonRequest))
          as GetSeasonRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSeasonRequest() / GetSeasonRequest.new instead')
  static GetSeasonRequest create() => GetSeasonRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSeasonRequest._();
  @$core.override
  GetSeasonRequest createEmptyInstance() => GetSeasonRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSeasonRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSeasonRequest>(
          GetSeasonRequest.$_createMessage);
  static GetSeasonRequest? _defaultInstance;
}

class GetSeasonResponse extends $pb.GeneratedMessage {
  factory GetSeasonResponse({
    Season? season,
  }) {
    final result = GetSeasonResponse._();
    if (season != null) result.season = season;
    return result;
  }

  GetSeasonResponse._();

  factory GetSeasonResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSeasonResponse()..mergeFromBuffer(data, registry);
  factory GetSeasonResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSeasonResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSeasonResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: GetSeasonResponse.$_createMessage)
    ..aOM<Season>(1, _omitFieldNames ? '' : 'season',
        subBuilder: Season.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSeasonResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSeasonResponse copyWith(void Function(GetSeasonResponse) updates) =>
      super.copyWith((message) => updates(message as GetSeasonResponse))
          as GetSeasonResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSeasonResponse() / GetSeasonResponse.new instead')
  static GetSeasonResponse create() => GetSeasonResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSeasonResponse._();
  @$core.override
  GetSeasonResponse createEmptyInstance() => GetSeasonResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSeasonResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSeasonResponse>(
          GetSeasonResponse.$_createMessage);
  static GetSeasonResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Season get season => $_getN(0);
  @$pb.TagNumber(1)
  set season(Season value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSeason() => $_has(0);
  @$pb.TagNumber(1)
  void clearSeason() => $_clearField(1);
  @$pb.TagNumber(1)
  Season ensureSeason() => $_ensure(0);
}

class ListSeasonResultsRequest extends $pb.GeneratedMessage {
  factory ListSeasonResultsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSeasonResultsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSeasonResultsRequest._();

  factory ListSeasonResultsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSeasonResultsRequest()..mergeFromBuffer(data, registry);
  factory ListSeasonResultsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSeasonResultsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSeasonResultsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListSeasonResultsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSeasonResultsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSeasonResultsRequest copyWith(
          void Function(ListSeasonResultsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSeasonResultsRequest))
          as ListSeasonResultsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSeasonResultsRequest() / ListSeasonResultsRequest.new instead')
  static ListSeasonResultsRequest create() => ListSeasonResultsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSeasonResultsRequest._();
  @$core.override
  ListSeasonResultsRequest createEmptyInstance() =>
      ListSeasonResultsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSeasonResultsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSeasonResultsRequest>(
          ListSeasonResultsRequest.$_createMessage);
  static ListSeasonResultsRequest? _defaultInstance;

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

class ListSeasonResultsResponse extends $pb.GeneratedMessage {
  factory ListSeasonResultsResponse({
    $core.Iterable<Season>? seasons,
    $0.PageInfo? page,
  }) {
    final result = ListSeasonResultsResponse._();
    if (seasons != null) result.seasons.addAll(seasons);
    if (page != null) result.page = page;
    return result;
  }

  ListSeasonResultsResponse._();

  factory ListSeasonResultsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSeasonResultsResponse()..mergeFromBuffer(data, registry);
  factory ListSeasonResultsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSeasonResultsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSeasonResultsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListSeasonResultsResponse.$_createMessage)
    ..pPM<Season>(1, _omitFieldNames ? '' : 'seasons',
        subBuilder: Season.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSeasonResultsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSeasonResultsResponse copyWith(
          void Function(ListSeasonResultsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSeasonResultsResponse))
          as ListSeasonResultsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSeasonResultsResponse() / ListSeasonResultsResponse.new instead')
  static ListSeasonResultsResponse create() => ListSeasonResultsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSeasonResultsResponse._();
  @$core.override
  ListSeasonResultsResponse createEmptyInstance() =>
      ListSeasonResultsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSeasonResultsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSeasonResultsResponse>(
          ListSeasonResultsResponse.$_createMessage);
  static ListSeasonResultsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Season> get seasons => $_getList(0);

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

class AwardBadgeRequest extends $pb.GeneratedMessage {
  factory AwardBadgeRequest({
    $core.String? userId,
    $core.String? badgeKey,
    $core.String? reason,
  }) {
    final result = AwardBadgeRequest._();
    if (userId != null) result.userId = userId;
    if (badgeKey != null) result.badgeKey = badgeKey;
    if (reason != null) result.reason = reason;
    return result;
  }

  AwardBadgeRequest._();

  factory AwardBadgeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AwardBadgeRequest()..mergeFromBuffer(data, registry);
  factory AwardBadgeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AwardBadgeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AwardBadgeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: AwardBadgeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'badgeKey')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AwardBadgeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AwardBadgeRequest copyWith(void Function(AwardBadgeRequest) updates) =>
      super.copyWith((message) => updates(message as AwardBadgeRequest))
          as AwardBadgeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AwardBadgeRequest() / AwardBadgeRequest.new instead')
  static AwardBadgeRequest create() => AwardBadgeRequest._();
  static $pb.GeneratedMessage $_createMessage() => AwardBadgeRequest._();
  @$core.override
  AwardBadgeRequest createEmptyInstance() => AwardBadgeRequest._();
  @$core.pragma('dart2js:noInline')
  static AwardBadgeRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AwardBadgeRequest>(
          AwardBadgeRequest.$_createMessage);
  static AwardBadgeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get badgeKey => $_getSZ(1);
  @$pb.TagNumber(2)
  set badgeKey($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBadgeKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearBadgeKey() => $_clearField(2);

  /// Why (the event it was a prize of, the ticket). Required, at most 500
  /// characters; kept with the record, never shown to the player.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class AwardBadgeResponse extends $pb.GeneratedMessage {
  factory AwardBadgeResponse({
    $core.bool? awarded,
    Badge? badge,
  }) {
    final result = AwardBadgeResponse._();
    if (awarded != null) result.awarded = awarded;
    if (badge != null) result.badge = badge;
    return result;
  }

  AwardBadgeResponse._();

  factory AwardBadgeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AwardBadgeResponse()..mergeFromBuffer(data, registry);
  factory AwardBadgeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AwardBadgeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AwardBadgeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: AwardBadgeResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'awarded')
    ..aOM<Badge>(2, _omitFieldNames ? '' : 'badge',
        subBuilder: Badge.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AwardBadgeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AwardBadgeResponse copyWith(void Function(AwardBadgeResponse) updates) =>
      super.copyWith((message) => updates(message as AwardBadgeResponse))
          as AwardBadgeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AwardBadgeResponse() / AwardBadgeResponse.new instead')
  static AwardBadgeResponse create() => AwardBadgeResponse._();
  static $pb.GeneratedMessage $_createMessage() => AwardBadgeResponse._();
  @$core.override
  AwardBadgeResponse createEmptyInstance() => AwardBadgeResponse._();
  @$core.pragma('dart2js:noInline')
  static AwardBadgeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AwardBadgeResponse>(
          AwardBadgeResponse.$_createMessage);
  static AwardBadgeResponse? _defaultInstance;

  /// False when the player already had it.
  @$pb.TagNumber(1)
  $core.bool get awarded => $_getBF(0);
  @$pb.TagNumber(1)
  set awarded($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAwarded() => $_has(0);
  @$pb.TagNumber(1)
  void clearAwarded() => $_clearField(1);

  @$pb.TagNumber(2)
  Badge get badge => $_getN(1);
  @$pb.TagNumber(2)
  set badge(Badge value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBadge() => $_has(1);
  @$pb.TagNumber(2)
  void clearBadge() => $_clearField(2);
  @$pb.TagNumber(2)
  Badge ensureBadge() => $_ensure(1);
}

class RevokeBadgeRequest extends $pb.GeneratedMessage {
  factory RevokeBadgeRequest({
    $core.String? userId,
    $core.String? badgeKey,
    $core.String? reason,
  }) {
    final result = RevokeBadgeRequest._();
    if (userId != null) result.userId = userId;
    if (badgeKey != null) result.badgeKey = badgeKey;
    if (reason != null) result.reason = reason;
    return result;
  }

  RevokeBadgeRequest._();

  factory RevokeBadgeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBadgeRequest()..mergeFromBuffer(data, registry);
  factory RevokeBadgeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBadgeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeBadgeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RevokeBadgeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'badgeKey')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBadgeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBadgeRequest copyWith(void Function(RevokeBadgeRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeBadgeRequest))
          as RevokeBadgeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RevokeBadgeRequest() / RevokeBadgeRequest.new instead')
  static RevokeBadgeRequest create() => RevokeBadgeRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeBadgeRequest._();
  @$core.override
  RevokeBadgeRequest createEmptyInstance() => RevokeBadgeRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeBadgeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeBadgeRequest>(
          RevokeBadgeRequest.$_createMessage);
  static RevokeBadgeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get badgeKey => $_getSZ(1);
  @$pb.TagNumber(2)
  set badgeKey($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBadgeKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearBadgeKey() => $_clearField(2);

  /// Why. Required, at most 500 characters; never shown to the player.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class RevokeBadgeResponse extends $pb.GeneratedMessage {
  factory RevokeBadgeResponse({
    $core.bool? revoked,
  }) {
    final result = RevokeBadgeResponse._();
    if (revoked != null) result.revoked = revoked;
    return result;
  }

  RevokeBadgeResponse._();

  factory RevokeBadgeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBadgeResponse()..mergeFromBuffer(data, registry);
  factory RevokeBadgeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBadgeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeBadgeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: RevokeBadgeResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'revoked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBadgeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBadgeResponse copyWith(void Function(RevokeBadgeResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeBadgeResponse))
          as RevokeBadgeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RevokeBadgeResponse() / RevokeBadgeResponse.new instead')
  static RevokeBadgeResponse create() => RevokeBadgeResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeBadgeResponse._();
  @$core.override
  RevokeBadgeResponse createEmptyInstance() => RevokeBadgeResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeBadgeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeBadgeResponse>(
          RevokeBadgeResponse.$_createMessage);
  static RevokeBadgeResponse? _defaultInstance;

  /// False when the player did not have it.
  @$pb.TagNumber(1)
  $core.bool get revoked => $_getBF(0);
  @$pb.TagNumber(1)
  set revoked($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRevoked() => $_has(0);
  @$pb.TagNumber(1)
  void clearRevoked() => $_clearField(1);
}

/// One award or revocation by staff.
class BadgeAction extends $pb.GeneratedMessage {
  factory BadgeAction({
    $core.String? id,
    $core.String? staffId,
    $core.String? userId,
    $core.String? badgeKey,
    BadgeActionKind? kind,
    $core.String? reason,
    $core.bool? changed,
    $1.Timestamp? createdAt,
  }) {
    final result = BadgeAction._();
    if (id != null) result.id = id;
    if (staffId != null) result.staffId = staffId;
    if (userId != null) result.userId = userId;
    if (badgeKey != null) result.badgeKey = badgeKey;
    if (kind != null) result.kind = kind;
    if (reason != null) result.reason = reason;
    if (changed != null) result.changed = changed;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  BadgeAction._();

  factory BadgeAction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BadgeAction()..mergeFromBuffer(data, registry);
  factory BadgeAction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BadgeAction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BadgeAction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: BadgeAction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'staffId')
    ..aOS(3, _omitFieldNames ? '' : 'userId')
    ..aOS(4, _omitFieldNames ? '' : 'badgeKey')
    ..aE<BadgeActionKind>(5, _omitFieldNames ? '' : 'kind',
        enumValues: BadgeActionKind.values)
    ..aOS(6, _omitFieldNames ? '' : 'reason')
    ..aOB(7, _omitFieldNames ? '' : 'changed')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BadgeAction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BadgeAction copyWith(void Function(BadgeAction) updates) =>
      super.copyWith((message) => updates(message as BadgeAction))
          as BadgeAction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BadgeAction() / BadgeAction.new instead')
  static BadgeAction create() => BadgeAction._();
  static $pb.GeneratedMessage $_createMessage() => BadgeAction._();
  @$core.override
  BadgeAction createEmptyInstance() => BadgeAction._();
  @$core.pragma('dart2js:noInline')
  static BadgeAction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BadgeAction>(
          BadgeAction.$_createMessage);
  static BadgeAction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Empty once the staff member's account was deleted.
  @$pb.TagNumber(2)
  $core.String get staffId => $_getSZ(1);
  @$pb.TagNumber(2)
  set staffId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStaffId() => $_has(1);
  @$pb.TagNumber(2)
  void clearStaffId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get userId => $_getSZ(2);
  @$pb.TagNumber(3)
  set userId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearUserId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get badgeKey => $_getSZ(3);
  @$pb.TagNumber(4)
  set badgeKey($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBadgeKey() => $_has(3);
  @$pb.TagNumber(4)
  void clearBadgeKey() => $_clearField(4);

  @$pb.TagNumber(5)
  BadgeActionKind get kind => $_getN(4);
  @$pb.TagNumber(5)
  set kind(BadgeActionKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearKind() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get reason => $_getSZ(5);
  @$pb.TagNumber(6)
  set reason($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasReason() => $_has(5);
  @$pb.TagNumber(6)
  void clearReason() => $_clearField(6);

  /// Whether the player's badges changed: false when they already had the
  /// badge (award) or did not have it (revoke).
  @$pb.TagNumber(7)
  $core.bool get changed => $_getBF(6);
  @$pb.TagNumber(7)
  set changed($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasChanged() => $_has(6);
  @$pb.TagNumber(7)
  void clearChanged() => $_clearField(7);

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

class ListBadgeActionsRequest extends $pb.GeneratedMessage {
  factory ListBadgeActionsRequest({
    $core.String? userId,
    $core.int? limit,
  }) {
    final result = ListBadgeActionsRequest._();
    if (userId != null) result.userId = userId;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListBadgeActionsRequest._();

  factory ListBadgeActionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeActionsRequest()..mergeFromBuffer(data, registry);
  factory ListBadgeActionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeActionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBadgeActionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListBadgeActionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeActionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeActionsRequest copyWith(
          void Function(ListBadgeActionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListBadgeActionsRequest))
          as ListBadgeActionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBadgeActionsRequest() / ListBadgeActionsRequest.new instead')
  static ListBadgeActionsRequest create() => ListBadgeActionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBadgeActionsRequest._();
  @$core.override
  ListBadgeActionsRequest createEmptyInstance() => ListBadgeActionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBadgeActionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBadgeActionsRequest>(
          ListBadgeActionsRequest.$_createMessage);
  static ListBadgeActionsRequest? _defaultInstance;

  /// Only actions on this player; empty = everyone.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Default 50, at most 200.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListBadgeActionsResponse extends $pb.GeneratedMessage {
  factory ListBadgeActionsResponse({
    $core.Iterable<BadgeAction>? actions,
  }) {
    final result = ListBadgeActionsResponse._();
    if (actions != null) result.actions.addAll(actions);
    return result;
  }

  ListBadgeActionsResponse._();

  factory ListBadgeActionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeActionsResponse()..mergeFromBuffer(data, registry);
  factory ListBadgeActionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBadgeActionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBadgeActionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: ListBadgeActionsResponse.$_createMessage)
    ..pPM<BadgeAction>(1, _omitFieldNames ? '' : 'actions',
        subBuilder: BadgeAction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeActionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBadgeActionsResponse copyWith(
          void Function(ListBadgeActionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListBadgeActionsResponse))
          as ListBadgeActionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBadgeActionsResponse() / ListBadgeActionsResponse.new instead')
  static ListBadgeActionsResponse create() => ListBadgeActionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBadgeActionsResponse._();
  @$core.override
  ListBadgeActionsResponse createEmptyInstance() =>
      ListBadgeActionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBadgeActionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBadgeActionsResponse>(
          ListBadgeActionsResponse.$_createMessage);
  static ListBadgeActionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<BadgeAction> get actions => $_getList(0);
}

enum QuestEvent_Event {
  xpGained,
  levelUp,
  badgeUnlocked,
  missionCompleted,
  streakChanged,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event),
/// always to the player concerned.
class QuestEvent extends $pb.GeneratedMessage {
  factory QuestEvent({
    XpGained? xpGained,
    LevelUp? levelUp,
    Badge? badgeUnlocked,
    Mission? missionCompleted,
    StreakChanged? streakChanged,
  }) {
    final result = QuestEvent._();
    if (xpGained != null) result.xpGained = xpGained;
    if (levelUp != null) result.levelUp = levelUp;
    if (badgeUnlocked != null) result.badgeUnlocked = badgeUnlocked;
    if (missionCompleted != null) result.missionCompleted = missionCompleted;
    if (streakChanged != null) result.streakChanged = streakChanged;
    return result;
  }

  QuestEvent._();

  factory QuestEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestEvent()..mergeFromBuffer(data, registry);
  factory QuestEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, QuestEvent_Event> _QuestEvent_EventByTag = {
    1: QuestEvent_Event.xpGained,
    2: QuestEvent_Event.levelUp,
    3: QuestEvent_Event.badgeUnlocked,
    4: QuestEvent_Event.missionCompleted,
    5: QuestEvent_Event.streakChanged,
    0: QuestEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: QuestEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5])
    ..aOM<XpGained>(1, _omitFieldNames ? '' : 'xpGained',
        subBuilder: XpGained.$_createMessage)
    ..aOM<LevelUp>(2, _omitFieldNames ? '' : 'levelUp',
        subBuilder: LevelUp.$_createMessage)
    ..aOM<Badge>(3, _omitFieldNames ? '' : 'badgeUnlocked',
        subBuilder: Badge.$_createMessage)
    ..aOM<Mission>(4, _omitFieldNames ? '' : 'missionCompleted',
        subBuilder: Mission.$_createMessage)
    ..aOM<StreakChanged>(5, _omitFieldNames ? '' : 'streakChanged',
        subBuilder: StreakChanged.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestEvent copyWith(void Function(QuestEvent) updates) =>
      super.copyWith((message) => updates(message as QuestEvent)) as QuestEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestEvent() / QuestEvent.new instead')
  static QuestEvent create() => QuestEvent._();
  static $pb.GeneratedMessage $_createMessage() => QuestEvent._();
  @$core.override
  QuestEvent createEmptyInstance() => QuestEvent._();
  @$core.pragma('dart2js:noInline')
  static QuestEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QuestEvent>(QuestEvent.$_createMessage);
  static QuestEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  QuestEvent_Event whichEvent() => _QuestEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// XP arrived. Coalesced: at most one push every few seconds per player,
  /// carrying everything earned since the last one.
  @$pb.TagNumber(1)
  XpGained get xpGained => $_getN(0);
  @$pb.TagNumber(1)
  set xpGained(XpGained value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasXpGained() => $_has(0);
  @$pb.TagNumber(1)
  void clearXpGained() => $_clearField(1);
  @$pb.TagNumber(1)
  XpGained ensureXpGained() => $_ensure(0);

  /// XP crossed one or more level thresholds.
  @$pb.TagNumber(2)
  LevelUp get levelUp => $_getN(1);
  @$pb.TagNumber(2)
  set levelUp(LevelUp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLevelUp() => $_has(1);
  @$pb.TagNumber(2)
  void clearLevelUp() => $_clearField(2);
  @$pb.TagNumber(2)
  LevelUp ensureLevelUp() => $_ensure(1);

  /// The player earned this badge.
  @$pb.TagNumber(3)
  Badge get badgeUnlocked => $_getN(2);
  @$pb.TagNumber(3)
  set badgeUnlocked(Badge value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBadgeUnlocked() => $_has(2);
  @$pb.TagNumber(3)
  void clearBadgeUnlocked() => $_clearField(3);
  @$pb.TagNumber(3)
  Badge ensureBadgeUnlocked() => $_ensure(2);

  /// The mission reached its target; the reward can be claimed.
  @$pb.TagNumber(4)
  Mission get missionCompleted => $_getN(3);
  @$pb.TagNumber(4)
  set missionCompleted(Mission value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasMissionCompleted() => $_has(3);
  @$pb.TagNumber(4)
  void clearMissionCompleted() => $_clearField(4);
  @$pb.TagNumber(4)
  Mission ensureMissionCompleted() => $_ensure(3);

  /// A streak of the player started, grew, is about to end, ended, or was
  /// restored (see `StreakChange`).
  @$pb.TagNumber(5)
  StreakChanged get streakChanged => $_getN(4);
  @$pb.TagNumber(5)
  set streakChanged(StreakChanged value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStreakChanged() => $_has(4);
  @$pb.TagNumber(5)
  void clearStreakChanged() => $_clearField(5);
  @$pb.TagNumber(5)
  StreakChanged ensureStreakChanged() => $_ensure(4);
}

class XpGained extends $pb.GeneratedMessage {
  factory XpGained({
    $core.int? xp,
    $core.Iterable<XpDaySource>? sources,
    LevelProgress? level,
    $core.int? xpToday,
  }) {
    final result = XpGained._();
    if (xp != null) result.xp = xp;
    if (sources != null) result.sources.addAll(sources);
    if (level != null) result.level = level;
    if (xpToday != null) result.xpToday = xpToday;
    return result;
  }

  XpGained._();

  factory XpGained.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpGained()..mergeFromBuffer(data, registry);
  factory XpGained.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      XpGained()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'XpGained',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: XpGained.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'xp')
    ..pPM<XpDaySource>(2, _omitFieldNames ? '' : 'sources',
        subBuilder: XpDaySource.$_createMessage)
    ..aOM<LevelProgress>(3, _omitFieldNames ? '' : 'level',
        subBuilder: LevelProgress.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'xpToday')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpGained clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  XpGained copyWith(void Function(XpGained) updates) =>
      super.copyWith((message) => updates(message as XpGained)) as XpGained;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use XpGained() / XpGained.new instead')
  static XpGained create() => XpGained._();
  static $pb.GeneratedMessage $_createMessage() => XpGained._();
  @$core.override
  XpGained createEmptyInstance() => XpGained._();
  @$core.pragma('dart2js:noInline')
  static XpGained getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<XpGained>(XpGained.$_createMessage);
  static XpGained? _defaultInstance;

  /// XP earned since the last push.
  @$pb.TagNumber(1)
  $core.int get xp => $_getIZ(0);
  @$pb.TagNumber(1)
  set xp($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasXp() => $_has(0);
  @$pb.TagNumber(1)
  void clearXp() => $_clearField(1);

  /// The same, per source.
  @$pb.TagNumber(2)
  $pb.PbList<XpDaySource> get sources => $_getList(1);

  /// Where the player stands now.
  @$pb.TagNumber(3)
  LevelProgress get level => $_getN(2);
  @$pb.TagNumber(3)
  set level(LevelProgress value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLevel() => $_has(2);
  @$pb.TagNumber(3)
  void clearLevel() => $_clearField(3);
  @$pb.TagNumber(3)
  LevelProgress ensureLevel() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.int get xpToday => $_getIZ(3);
  @$pb.TagNumber(4)
  set xpToday($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasXpToday() => $_has(3);
  @$pb.TagNumber(4)
  void clearXpToday() => $_clearField(4);
}

class LevelUp extends $pb.GeneratedMessage {
  factory LevelUp({
    $core.int? level,
    $core.int? coins,
    LevelProgress? progress,
  }) {
    final result = LevelUp._();
    if (level != null) result.level = level;
    if (coins != null) result.coins = coins;
    if (progress != null) result.progress = progress;
    return result;
  }

  LevelUp._();

  factory LevelUp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelUp()..mergeFromBuffer(data, registry);
  factory LevelUp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LevelUp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LevelUp',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: LevelUp.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'level')
    ..aI(2, _omitFieldNames ? '' : 'coins')
    ..aOM<LevelProgress>(3, _omitFieldNames ? '' : 'progress',
        subBuilder: LevelProgress.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelUp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LevelUp copyWith(void Function(LevelUp) updates) =>
      super.copyWith((message) => updates(message as LevelUp)) as LevelUp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LevelUp() / LevelUp.new instead')
  static LevelUp create() => LevelUp._();
  static $pb.GeneratedMessage $_createMessage() => LevelUp._();
  @$core.override
  LevelUp createEmptyInstance() => LevelUp._();
  @$core.pragma('dart2js:noInline')
  static LevelUp getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LevelUp>(LevelUp.$_createMessage);
  static LevelUp? _defaultInstance;

  /// The level reached (the highest one, if several were crossed at once).
  @$pb.TagNumber(1)
  $core.int get level => $_getIZ(0);
  @$pb.TagNumber(1)
  set level($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLevel() => $_has(0);
  @$pb.TagNumber(1)
  void clearLevel() => $_clearField(1);

  /// Coins granted for the level(s).
  @$pb.TagNumber(2)
  $core.int get coins => $_getIZ(1);
  @$pb.TagNumber(2)
  set coins($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearCoins() => $_clearField(2);

  @$pb.TagNumber(3)
  LevelProgress get progress => $_getN(2);
  @$pb.TagNumber(3)
  set progress(LevelProgress value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasProgress() => $_has(2);
  @$pb.TagNumber(3)
  void clearProgress() => $_clearField(3);
  @$pb.TagNumber(3)
  LevelProgress ensureProgress() => $_ensure(2);
}

class StreakChanged extends $pb.GeneratedMessage {
  factory StreakChanged({
    Streak? streak,
    StreakChange? change,
  }) {
    final result = StreakChanged._();
    if (streak != null) result.streak = streak;
    if (change != null) result.change = change;
    return result;
  }

  StreakChanged._();

  factory StreakChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreakChanged()..mergeFromBuffer(data, registry);
  factory StreakChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreakChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreakChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.quest.v1'),
      createEmptyInstance: StreakChanged.$_createMessage)
    ..aOM<Streak>(1, _omitFieldNames ? '' : 'streak',
        subBuilder: Streak.$_createMessage)
    ..aE<StreakChange>(2, _omitFieldNames ? '' : 'change',
        enumValues: StreakChange.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreakChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreakChanged copyWith(void Function(StreakChanged) updates) =>
      super.copyWith((message) => updates(message as StreakChanged))
          as StreakChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreakChanged() / StreakChanged.new instead')
  static StreakChanged create() => StreakChanged._();
  static $pb.GeneratedMessage $_createMessage() => StreakChanged._();
  @$core.override
  StreakChanged createEmptyInstance() => StreakChanged._();
  @$core.pragma('dart2js:noInline')
  static StreakChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreakChanged>(
          StreakChanged.$_createMessage);
  static StreakChanged? _defaultInstance;

  /// The streak as the receiving player sees it.
  @$pb.TagNumber(1)
  Streak get streak => $_getN(0);
  @$pb.TagNumber(1)
  set streak(Streak value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStreak() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreak() => $_clearField(1);
  @$pb.TagNumber(1)
  Streak ensureStreak() => $_ensure(0);

  @$pb.TagNumber(2)
  StreakChange get change => $_getN(1);
  @$pb.TagNumber(2)
  set change(StreakChange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChange() => $_has(1);
  @$pb.TagNumber(2)
  void clearChange() => $_clearField(2);
}

/// XP, levels, the rules that earn XP, and what others see of a player.
class QuestServiceApi {
  final $pb.RpcClient _client;

  QuestServiceApi(this._client);

  /// The caller's level, total XP and what they earned today per source,
  /// with each source's daily cap.
  $async.Future<GetProgressResponse> getProgress(
          $pb.ClientContext? ctx, GetProgressRequest request) =>
      _client.invoke<GetProgressResponse>(
          ctx, 'QuestService', 'GetProgress', request, GetProgressResponse());

  /// XP earned per day and source, newest day first.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListXpHistoryResponse> listXpHistory(
          $pb.ClientContext? ctx, ListXpHistoryRequest request) =>
      _client.invoke<ListXpHistoryResponse>(ctx, 'QuestService',
          'ListXpHistory', request, ListXpHistoryResponse());

  /// "How to earn XP": every source with its daily cap, every rule with what
  /// it is worth, and the level curve. Public.
  $async.Future<ListEarningRulesResponse> listEarningRules(
          $pb.ClientContext? ctx, ListEarningRulesRequest request) =>
      _client.invoke<ListEarningRulesResponse>(ctx, 'QuestService',
          'ListEarningRules', request, ListEarningRulesResponse());

  /// What a player shows of their quest progress: level, title, showcased
  /// badges, and (for friends) the streak with the caller. Public, but a
  /// signed-in caller is needed for the streak.
  /// Errors: USER_NOT_FOUND (also when either side blocked the other).
  $async.Future<GetProfileResponse> getProfile(
          $pb.ClientContext? ctx, GetProfileRequest request) =>
      _client.invoke<GetProfileResponse>(
          ctx, 'QuestService', 'GetProfile', request, GetProfileResponse());

  /// The caller's quest settings.
  $async.Future<GetPreferencesResponse> getPreferences(
          $pb.ClientContext? ctx, GetPreferencesRequest request) =>
      _client.invoke<GetPreferencesResponse>(ctx, 'QuestService',
          'GetPreferences', request, GetPreferencesResponse());

  /// Changes the caller's quest settings; unset fields keep their value.
  $async.Future<UpdatePreferencesResponse> updatePreferences(
          $pb.ClientContext? ctx, UpdatePreferencesRequest request) =>
      _client.invoke<UpdatePreferencesResponse>(ctx, 'QuestService',
          'UpdatePreferences', request, UpdatePreferencesResponse());
}

/// Daily and weekly missions.
///
/// Every player gets 3 daily missions (reset at local midnight) and 1 weekly
/// mission (reset on Monday), drawn from a pool so that they suit what the
/// player can do. Progress counts what the player did during the period.
/// Finished missions stay claimable for a week; claiming all three dailies
/// of a day adds a bonus.
class MissionServiceApi {
  final $pb.RpcClient _client;

  MissionServiceApi(this._client);

  /// The caller's missions for today and this week, drawing them if needed.
  $async.Future<ListMissionsResponse> listMissions(
          $pb.ClientContext? ctx, ListMissionsRequest request) =>
      _client.invoke<ListMissionsResponse>(ctx, 'MissionService',
          'ListMissions', request, ListMissionsResponse());

  /// Collects the reward of a completed mission. Repeating the call returns
  /// the same result without granting twice. Claiming the last of a day's
  /// three daily missions also grants that day's bonus.
  /// Errors: MISSION_NOT_FOUND, MISSION_NOT_COMPLETED, RATE_LIMITED.
  $async.Future<ClaimMissionResponse> claimMission(
          $pb.ClientContext? ctx, ClaimMissionRequest request) =>
      _client.invoke<ClaimMissionResponse>(ctx, 'MissionService',
          'ClaimMission', request, ClaimMissionResponse());

  /// Swaps a mission of the current day or week that is not completed yet
  /// for another one, which starts from zero. One reroll per local day.
  /// Errors: MISSION_NOT_FOUND, MISSION_NOT_ACTIVE (completed, claimed or of
  /// a past period), NO_REROLL_LEFT, NO_OTHER_MISSION (nothing else suits the
  /// caller right now), RATE_LIMITED.
  $async.Future<RerollMissionResponse> rerollMission(
          $pb.ClientContext? ctx, RerollMissionRequest request) =>
      _client.invoke<RerollMissionResponse>(ctx, 'MissionService',
          'RerollMission', request, RerollMissionResponse());
}

/// The badge catalogue, a player's badges, the showcase and the title.
class BadgeServiceApi {
  final $pb.RpcClient _client;

  BadgeServiceApi(this._client);

  /// Every badge, grouped by family, with rarity and (for a signed-in
  /// caller) what they own and how far they are. Secret badges the caller
  /// does not own are listed without name, description or their real key.
  /// Public. Errors: RATE_LIMITED.
  $async.Future<ListBadgeCatalogResponse> listBadgeCatalog(
          $pb.ClientContext? ctx, ListBadgeCatalogRequest request) =>
      _client.invoke<ListBadgeCatalogResponse>(ctx, 'BadgeService',
          'ListBadgeCatalog', request, ListBadgeCatalogResponse());

  /// One badge with the caller's friends who own it. Public.
  /// Errors: BADGE_NOT_FOUND (also for the real key of a secret badge the
  /// caller does not own), RATE_LIMITED.
  $async.Future<GetBadgeResponse> getBadge(
          $pb.ClientContext? ctx, GetBadgeRequest request) =>
      _client.invoke<GetBadgeResponse>(
          ctx, 'BadgeService', 'GetBadge', request, GetBadgeResponse());

  /// A player's badges, newest first, with their showcase and title.
  /// Everyone sees the showcase and the title (the player chose to show
  /// them); the full list is for the player and their friends, and `badges`
  /// holds only the showcase for anybody else. Public.
  /// Errors: SIGN_IN_REQUIRED (no `user_id` and no signed-in caller),
  /// USER_NOT_FOUND (also when either side blocked the other), RATE_LIMITED.
  $async.Future<ListUserBadgesResponse> listUserBadges(
          $pb.ClientContext? ctx, ListUserBadgesRequest request) =>
      _client.invoke<ListUserBadgesResponse>(ctx, 'BadgeService',
          'ListUserBadges', request, ListUserBadgesResponse());

  /// Chooses owned badges to show on the profile, in order. An empty list
  /// clears the showcase. Errors: BADGE_NOT_OWNED, RATE_LIMITED.
  $async.Future<SetShowcaseResponse> setShowcase(
          $pb.ClientContext? ctx, SetShowcaseRequest request) =>
      _client.invoke<SetShowcaseResponse>(
          ctx, 'BadgeService', 'SetShowcase', request, SetShowcaseResponse());

  /// Selects the title of an owned badge to show next to the name; an empty
  /// key removes the title.
  /// Errors: BADGE_NOT_OWNED, BADGE_HAS_NO_TITLE, RATE_LIMITED.
  $async.Future<SetTitleResponse> setTitle(
          $pb.ClientContext? ctx, SetTitleRequest request) =>
      _client.invoke<SetTitleResponse>(
          ctx, 'BadgeService', 'SetTitle', request, SetTitleResponse());
}

/// Friend streaks.
///
/// Two friends keep a streak for every consecutive day on which each of them
/// did something towards the other (a message, a stamp, a map reaction, a
/// bump, a call...). A day is a calendar date, and each friend's part counts
/// on the date of their own time zone: the day is complete once both have
/// done their part on that date, and the streak ends when one of them lets
/// their own midnight pass without it. Unfriending or blocking ends a streak
/// for good.
class StreakServiceApi {
  final $pb.RpcClient _client;

  StreakServiceApi(this._client);

  /// The caller's streaks, longest first, followed by streaks lost within
  /// the last 24 hours (which can still be restored).
  /// Errors: INVALID_CURSOR.
  $async.Future<ListStreaksResponse> listStreaks(
          $pb.ClientContext? ctx, ListStreaksRequest request) =>
      _client.invoke<ListStreaksResponse>(
          ctx, 'StreakService', 'ListStreaks', request, ListStreaksResponse());

  /// The streak between the caller and a friend (`days` 0 when there is none).
  /// Errors: NOT_FRIENDS.
  $async.Future<GetStreakResponse> getStreak(
          $pb.ClientContext? ctx, GetStreakRequest request) =>
      _client.invoke<GetStreakResponse>(
          ctx, 'StreakService', 'GetStreak', request, GetStreakResponse());

  /// Brings back a streak lost within the last 24 hours, for coins. One
  /// restore per calendar month. Repeating the call for the same streak
  /// charges nothing; when the friend restored it first, nothing is charged
  /// either.
  /// Errors: NOT_FRIENDS, STREAK_NOT_LOST, RESTORE_WINDOW_OVER,
  /// RESTORE_ALREADY_USED, INSUFFICIENT_COINS, RATE_LIMITED.
  $async.Future<RestoreStreakResponse> restoreStreak(
          $pb.ClientContext? ctx, RestoreStreakRequest request) =>
      _client.invoke<RestoreStreakResponse>(ctx, 'StreakService',
          'RestoreStreak', request, RestoreStreakResponse());
}

/// Rankings among friends, and monthly seasons.
///
/// A leaderboard ranks the caller and their friends; nobody else is ever
/// listed. Players who switched `show_on_leaderboards` off are left out
/// (the caller always sees their own row).
class LeaderboardServiceApi {
  final $pb.RpcClient _client;

  LeaderboardServiceApi(this._client);

  /// The boards that have data on this server.
  $async.Future<ListLeaderboardsResponse> listLeaderboards(
          $pb.ClientContext? ctx, ListLeaderboardsRequest request) =>
      _client.invoke<ListLeaderboardsResponse>(ctx, 'LeaderboardService',
          'ListLeaderboards', request, ListLeaderboardsResponse());

  /// One board for one period.
  /// Errors: BOARD_NOT_FOUND, PERIOD_NOT_SUPPORTED, RATE_LIMITED.
  $async.Future<GetLeaderboardResponse> getLeaderboard(
          $pb.ClientContext? ctx, GetLeaderboardRequest request) =>
      _client.invoke<GetLeaderboardResponse>(ctx, 'LeaderboardService',
          'GetLeaderboard', request, GetLeaderboardResponse());

  /// The running season: the caller's XP this month and their rank among
  /// friends. The top third of a friend group wins the season badge.
  /// Errors: RATE_LIMITED.
  $async.Future<GetSeasonResponse> getSeason(
          $pb.ClientContext? ctx, GetSeasonRequest request) =>
      _client.invoke<GetSeasonResponse>(
          ctx, 'LeaderboardService', 'GetSeason', request, GetSeasonResponse());

  /// The caller's results in finished seasons, newest first.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListSeasonResultsResponse> listSeasonResults(
          $pb.ClientContext? ctx, ListSeasonResultsRequest request) =>
      _client.invoke<ListSeasonResultsResponse>(ctx, 'LeaderboardService',
          'ListSeasonResults', request, ListSeasonResultsResponse());
}

/// Badge administration. Requires the `admin` role. Every call is recorded
/// with the staff member and their reason, whether or not it changed
/// anything.
class QuestAdminServiceApi {
  final $pb.RpcClient _client;

  QuestAdminServiceApi(this._client);

  /// Gives a player a badge by hand (event prizes, the `special` family).
  /// Staff cannot award themselves.
  /// Errors: FORBIDDEN, SELF_AWARD, REASON_REQUIRED, REASON_TOO_LONG,
  /// USER_NOT_FOUND, BADGE_NOT_FOUND.
  $async.Future<AwardBadgeResponse> awardBadge(
          $pb.ClientContext? ctx, AwardBadgeRequest request) =>
      _client.invoke<AwardBadgeResponse>(ctx, 'QuestAdminService', 'AwardBadge',
          request, AwardBadgeResponse());

  /// Takes a badge away (awarded by mistake, or won by cheating). It also
  /// leaves the showcase and stops being the title.
  /// Errors: FORBIDDEN, SELF_AWARD, REASON_REQUIRED, REASON_TOO_LONG,
  /// USER_NOT_FOUND, BADGE_NOT_FOUND.
  $async.Future<RevokeBadgeResponse> revokeBadge(
          $pb.ClientContext? ctx, RevokeBadgeRequest request) =>
      _client.invoke<RevokeBadgeResponse>(ctx, 'QuestAdminService',
          'RevokeBadge', request, RevokeBadgeResponse());

  /// The record of badges given and taken by hand, newest first.
  /// Errors: FORBIDDEN.
  $async.Future<ListBadgeActionsResponse> listBadgeActions(
          $pb.ClientContext? ctx, ListBadgeActionsRequest request) =>
      _client.invoke<ListBadgeActionsResponse>(ctx, 'QuestAdminService',
          'ListBadgeActions', request, ListBadgeActionsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
