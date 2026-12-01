// This is a generated file - do not edit.
//
// Generated from tokuly/school/v1/school.proto.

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
import 'school.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'school.pbenum.dart';

class SchoolSettings extends $pb.GeneratedMessage {
  factory SchoolSettings({
    $core.int? classSoonMinutes,
    StudyVisibility? studyVisibility,
    $core.bool? shareStudyActivity,
    $core.bool? joinRanking,
    $core.bool? cheerNotifications,
    $core.int? dailyGoalMinutes,
    PomodoroConfig? pomodoro,
    $core.bool? assignmentReminders,
  }) {
    final result = SchoolSettings._();
    if (classSoonMinutes != null) result.classSoonMinutes = classSoonMinutes;
    if (studyVisibility != null) result.studyVisibility = studyVisibility;
    if (shareStudyActivity != null)
      result.shareStudyActivity = shareStudyActivity;
    if (joinRanking != null) result.joinRanking = joinRanking;
    if (cheerNotifications != null)
      result.cheerNotifications = cheerNotifications;
    if (dailyGoalMinutes != null) result.dailyGoalMinutes = dailyGoalMinutes;
    if (pomodoro != null) result.pomodoro = pomodoro;
    if (assignmentReminders != null)
      result.assignmentReminders = assignmentReminders;
    return result;
  }

  SchoolSettings._();

  factory SchoolSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SchoolSettings()..mergeFromBuffer(data, registry);
  factory SchoolSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SchoolSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SchoolSettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SchoolSettings.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'classSoonMinutes')
    ..aE<StudyVisibility>(2, _omitFieldNames ? '' : 'studyVisibility',
        enumValues: StudyVisibility.values)
    ..aOB(3, _omitFieldNames ? '' : 'shareStudyActivity')
    ..aOB(4, _omitFieldNames ? '' : 'joinRanking')
    ..aOB(5, _omitFieldNames ? '' : 'cheerNotifications')
    ..aI(6, _omitFieldNames ? '' : 'dailyGoalMinutes')
    ..aOM<PomodoroConfig>(7, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'assignmentReminders')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SchoolSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SchoolSettings copyWith(void Function(SchoolSettings) updates) =>
      super.copyWith((message) => updates(message as SchoolSettings))
          as SchoolSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SchoolSettings() / SchoolSettings.new instead')
  static SchoolSettings create() => SchoolSettings._();
  static $pb.GeneratedMessage $_createMessage() => SchoolSettings._();
  @$core.override
  SchoolSettings createEmptyInstance() => SchoolSettings._();
  @$core.pragma('dart2js:noInline')
  static SchoolSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SchoolSettings>(
          SchoolSettings.$_createMessage);
  static SchoolSettings? _defaultInstance;

  /// Minutes before the first class of the day at which the
  /// `school.class_soon` notification is sent (1-120). 0, the default, never
  /// sends it: timetable notifications are opt-in.
  @$pb.TagNumber(1)
  $core.int get classSoonMinutes => $_getIZ(0);
  @$pb.TagNumber(1)
  set classSoonMinutes($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClassSoonMinutes() => $_has(0);
  @$pb.TagNumber(1)
  void clearClassSoonMinutes() => $_clearField(1);

  /// Who sees the user studying: on their profile, in `ListStudyingFriends`,
  /// in the heatmap of `GetStudyHeatmap`. Default: friends.
  @$pb.TagNumber(2)
  StudyVisibility get studyVisibility => $_getN(1);
  @$pb.TagNumber(2)
  set studyVisibility(StudyVisibility value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStudyVisibility() => $_has(1);
  @$pb.TagNumber(2)
  void clearStudyVisibility() => $_clearField(2);

  /// Finished sessions appear in friends' activity feeds (default true; also
  /// needs `study_visibility` to be friends and the account-wide activity
  /// sharing of the identity settings).
  @$pb.TagNumber(3)
  $core.bool get shareStudyActivity => $_getBF(2);
  @$pb.TagNumber(3)
  set shareStudyActivity($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasShareStudyActivity() => $_has(2);
  @$pb.TagNumber(3)
  void clearShareStudyActivity() => $_clearField(3);

  /// Takes part in the weekly ranking among friends (default false). Only
  /// participants see the ranking.
  @$pb.TagNumber(4)
  $core.bool get joinRanking => $_getBF(3);
  @$pb.TagNumber(4)
  set joinRanking($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasJoinRanking() => $_has(3);
  @$pb.TagNumber(4)
  void clearJoinRanking() => $_clearField(4);

  /// Cheers also arrive as a notification (default false: a cheer is a quiet
  /// realtime event).
  @$pb.TagNumber(5)
  $core.bool get cheerNotifications => $_getBF(4);
  @$pb.TagNumber(5)
  set cheerNotifications($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCheerNotifications() => $_has(4);
  @$pb.TagNumber(5)
  void clearCheerNotifications() => $_clearField(5);

  /// Daily study goal in minutes (0 = no goal, up to 1440).
  @$pb.TagNumber(6)
  $core.int get dailyGoalMinutes => $_getIZ(5);
  @$pb.TagNumber(6)
  set dailyGoalMinutes($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDailyGoalMinutes() => $_has(5);
  @$pb.TagNumber(6)
  void clearDailyGoalMinutes() => $_clearField(6);

  /// Pomodoro lengths used when a session or room is started without any.
  @$pb.TagNumber(7)
  PomodoroConfig get pomodoro => $_getN(6);
  @$pb.TagNumber(7)
  set pomodoro(PomodoroConfig value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPomodoro() => $_has(6);
  @$pb.TagNumber(7)
  void clearPomodoro() => $_clearField(7);
  @$pb.TagNumber(7)
  PomodoroConfig ensurePomodoro() => $_ensure(6);

  /// Reminders for assignments (`school.assignment_due`), default true.
  @$pb.TagNumber(8)
  $core.bool get assignmentReminders => $_getBF(7);
  @$pb.TagNumber(8)
  set assignmentReminders($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAssignmentReminders() => $_has(7);
  @$pb.TagNumber(8)
  void clearAssignmentReminders() => $_clearField(8);
}

class GetSchoolSettingsRequest extends $pb.GeneratedMessage {
  factory GetSchoolSettingsRequest() => GetSchoolSettingsRequest._();

  GetSchoolSettingsRequest._();

  factory GetSchoolSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSchoolSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetSchoolSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSchoolSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSchoolSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetSchoolSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSchoolSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSchoolSettingsRequest copyWith(
          void Function(GetSchoolSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetSchoolSettingsRequest))
          as GetSchoolSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSchoolSettingsRequest() / GetSchoolSettingsRequest.new instead')
  static GetSchoolSettingsRequest create() => GetSchoolSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSchoolSettingsRequest._();
  @$core.override
  GetSchoolSettingsRequest createEmptyInstance() =>
      GetSchoolSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSchoolSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSchoolSettingsRequest>(
          GetSchoolSettingsRequest.$_createMessage);
  static GetSchoolSettingsRequest? _defaultInstance;
}

class GetSchoolSettingsResponse extends $pb.GeneratedMessage {
  factory GetSchoolSettingsResponse({
    SchoolSettings? settings,
  }) {
    final result = GetSchoolSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetSchoolSettingsResponse._();

  factory GetSchoolSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSchoolSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetSchoolSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSchoolSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSchoolSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetSchoolSettingsResponse.$_createMessage)
    ..aOM<SchoolSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: SchoolSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSchoolSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSchoolSettingsResponse copyWith(
          void Function(GetSchoolSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetSchoolSettingsResponse))
          as GetSchoolSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSchoolSettingsResponse() / GetSchoolSettingsResponse.new instead')
  static GetSchoolSettingsResponse create() => GetSchoolSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSchoolSettingsResponse._();
  @$core.override
  GetSchoolSettingsResponse createEmptyInstance() =>
      GetSchoolSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSchoolSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSchoolSettingsResponse>(
          GetSchoolSettingsResponse.$_createMessage);
  static GetSchoolSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SchoolSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(SchoolSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  SchoolSettings ensureSettings() => $_ensure(0);
}

class UpdateSchoolSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateSchoolSettingsRequest({
    $core.int? classSoonMinutes,
    StudyVisibility? studyVisibility,
    $core.bool? shareStudyActivity,
    $core.bool? joinRanking,
    $core.bool? cheerNotifications,
    $core.int? dailyGoalMinutes,
    PomodoroConfig? pomodoro,
    $core.bool? assignmentReminders,
  }) {
    final result = UpdateSchoolSettingsRequest._();
    if (classSoonMinutes != null) result.classSoonMinutes = classSoonMinutes;
    if (studyVisibility != null) result.studyVisibility = studyVisibility;
    if (shareStudyActivity != null)
      result.shareStudyActivity = shareStudyActivity;
    if (joinRanking != null) result.joinRanking = joinRanking;
    if (cheerNotifications != null)
      result.cheerNotifications = cheerNotifications;
    if (dailyGoalMinutes != null) result.dailyGoalMinutes = dailyGoalMinutes;
    if (pomodoro != null) result.pomodoro = pomodoro;
    if (assignmentReminders != null)
      result.assignmentReminders = assignmentReminders;
    return result;
  }

  UpdateSchoolSettingsRequest._();

  factory UpdateSchoolSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSchoolSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateSchoolSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSchoolSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSchoolSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateSchoolSettingsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'classSoonMinutes')
    ..aE<StudyVisibility>(2, _omitFieldNames ? '' : 'studyVisibility',
        enumValues: StudyVisibility.values)
    ..aOB(3, _omitFieldNames ? '' : 'shareStudyActivity')
    ..aOB(4, _omitFieldNames ? '' : 'joinRanking')
    ..aOB(5, _omitFieldNames ? '' : 'cheerNotifications')
    ..aI(6, _omitFieldNames ? '' : 'dailyGoalMinutes')
    ..aOM<PomodoroConfig>(7, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'assignmentReminders')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSchoolSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSchoolSettingsRequest copyWith(
          void Function(UpdateSchoolSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateSchoolSettingsRequest))
          as UpdateSchoolSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSchoolSettingsRequest() / UpdateSchoolSettingsRequest.new instead')
  static UpdateSchoolSettingsRequest create() =>
      UpdateSchoolSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateSchoolSettingsRequest._();
  @$core.override
  UpdateSchoolSettingsRequest createEmptyInstance() =>
      UpdateSchoolSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSchoolSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSchoolSettingsRequest>(
          UpdateSchoolSettingsRequest.$_createMessage);
  static UpdateSchoolSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get classSoonMinutes => $_getIZ(0);
  @$pb.TagNumber(1)
  set classSoonMinutes($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClassSoonMinutes() => $_has(0);
  @$pb.TagNumber(1)
  void clearClassSoonMinutes() => $_clearField(1);

  @$pb.TagNumber(2)
  StudyVisibility get studyVisibility => $_getN(1);
  @$pb.TagNumber(2)
  set studyVisibility(StudyVisibility value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStudyVisibility() => $_has(1);
  @$pb.TagNumber(2)
  void clearStudyVisibility() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get shareStudyActivity => $_getBF(2);
  @$pb.TagNumber(3)
  set shareStudyActivity($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasShareStudyActivity() => $_has(2);
  @$pb.TagNumber(3)
  void clearShareStudyActivity() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get joinRanking => $_getBF(3);
  @$pb.TagNumber(4)
  set joinRanking($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasJoinRanking() => $_has(3);
  @$pb.TagNumber(4)
  void clearJoinRanking() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get cheerNotifications => $_getBF(4);
  @$pb.TagNumber(5)
  set cheerNotifications($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCheerNotifications() => $_has(4);
  @$pb.TagNumber(5)
  void clearCheerNotifications() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get dailyGoalMinutes => $_getIZ(5);
  @$pb.TagNumber(6)
  set dailyGoalMinutes($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDailyGoalMinutes() => $_has(5);
  @$pb.TagNumber(6)
  void clearDailyGoalMinutes() => $_clearField(6);

  /// Replaces the default pomodoro lengths when set.
  @$pb.TagNumber(7)
  PomodoroConfig get pomodoro => $_getN(6);
  @$pb.TagNumber(7)
  set pomodoro(PomodoroConfig value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPomodoro() => $_has(6);
  @$pb.TagNumber(7)
  void clearPomodoro() => $_clearField(7);
  @$pb.TagNumber(7)
  PomodoroConfig ensurePomodoro() => $_ensure(6);

  @$pb.TagNumber(8)
  $core.bool get assignmentReminders => $_getBF(7);
  @$pb.TagNumber(8)
  set assignmentReminders($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAssignmentReminders() => $_has(7);
  @$pb.TagNumber(8)
  void clearAssignmentReminders() => $_clearField(8);
}

class UpdateSchoolSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateSchoolSettingsResponse({
    SchoolSettings? settings,
  }) {
    final result = UpdateSchoolSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateSchoolSettingsResponse._();

  factory UpdateSchoolSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSchoolSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateSchoolSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSchoolSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSchoolSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateSchoolSettingsResponse.$_createMessage)
    ..aOM<SchoolSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: SchoolSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSchoolSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSchoolSettingsResponse copyWith(
          void Function(UpdateSchoolSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateSchoolSettingsResponse))
          as UpdateSchoolSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSchoolSettingsResponse() / UpdateSchoolSettingsResponse.new instead')
  static UpdateSchoolSettingsResponse create() =>
      UpdateSchoolSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateSchoolSettingsResponse._();
  @$core.override
  UpdateSchoolSettingsResponse createEmptyInstance() =>
      UpdateSchoolSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSchoolSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSchoolSettingsResponse>(
          UpdateSchoolSettingsResponse.$_createMessage);
  static UpdateSchoolSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SchoolSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(SchoolSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  SchoolSettings ensureSettings() => $_ensure(0);
}

/// A subject of the caller's list, reused by every term, study session, exam
/// and assignment.
class Subject extends $pb.GeneratedMessage {
  factory Subject({
    $core.String? id,
    $core.String? name,
    $core.String? shortName,
    $core.String? color,
    $core.String? emoji,
    $core.String? teacher,
    $core.String? room,
    $core.bool? archived,
    $0.Timestamps? timestamps,
  }) {
    final result = Subject._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (shortName != null) result.shortName = shortName;
    if (color != null) result.color = color;
    if (emoji != null) result.emoji = emoji;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (archived != null) result.archived = archived;
    if (timestamps != null) result.timestamps = timestamps;
    return result;
  }

  Subject._();

  factory Subject.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subject()..mergeFromBuffer(data, registry);
  factory Subject.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subject()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Subject',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: Subject.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'shortName')
    ..aOS(4, _omitFieldNames ? '' : 'color')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aOS(6, _omitFieldNames ? '' : 'teacher')
    ..aOS(7, _omitFieldNames ? '' : 'room')
    ..aOB(8, _omitFieldNames ? '' : 'archived')
    ..aOM<$0.Timestamps>(9, _omitFieldNames ? '' : 'timestamps',
        subBuilder: $0.Timestamps.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subject clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subject copyWith(void Function(Subject) updates) =>
      super.copyWith((message) => updates(message as Subject)) as Subject;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Subject() / Subject.new instead')
  static Subject create() => Subject._();
  static $pb.GeneratedMessage $_createMessage() => Subject._();
  @$core.override
  Subject createEmptyInstance() => Subject._();
  @$core.pragma('dart2js:noInline')
  static Subject getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Subject>(Subject.$_createMessage);
  static Subject? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// "数学Ⅱ". Unique per account, ignoring case; 1-40 characters.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Short form for narrow grid cells ("数Ⅱ"), up to 8 characters; optional.
  @$pb.TagNumber(3)
  $core.String get shortName => $_getSZ(2);
  @$pb.TagNumber(3)
  set shortName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasShortName() => $_has(2);
  @$pb.TagNumber(3)
  void clearShortName() => $_clearField(3);

  /// `#rrggbb`.
  @$pb.TagNumber(4)
  $core.String get color => $_getSZ(3);
  @$pb.TagNumber(4)
  set color($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasColor() => $_has(3);
  @$pb.TagNumber(4)
  void clearColor() => $_clearField(4);

  /// One optional emoji.
  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  /// Usual teacher and room; a timetable entry may say otherwise.
  @$pb.TagNumber(6)
  $core.String get teacher => $_getSZ(5);
  @$pb.TagNumber(6)
  set teacher($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTeacher() => $_has(5);
  @$pb.TagNumber(6)
  void clearTeacher() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get room => $_getSZ(6);
  @$pb.TagNumber(7)
  set room($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRoom() => $_has(6);
  @$pb.TagNumber(7)
  void clearRoom() => $_clearField(7);

  /// Hidden from pickers; kept because sessions, exams or assignments use it.
  @$pb.TagNumber(8)
  $core.bool get archived => $_getBF(7);
  @$pb.TagNumber(8)
  set archived($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasArchived() => $_has(7);
  @$pb.TagNumber(8)
  void clearArchived() => $_clearField(8);

  @$pb.TagNumber(9)
  $0.Timestamps get timestamps => $_getN(8);
  @$pb.TagNumber(9)
  set timestamps($0.Timestamps value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasTimestamps() => $_has(8);
  @$pb.TagNumber(9)
  void clearTimestamps() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.Timestamps ensureTimestamps() => $_ensure(8);
}

/// What other people get to see of someone's subject.
class SubjectLabel extends $pb.GeneratedMessage {
  factory SubjectLabel({
    $core.String? name,
    $core.String? emoji,
    $core.String? color,
  }) {
    final result = SubjectLabel._();
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (color != null) result.color = color;
    return result;
  }

  SubjectLabel._();

  factory SubjectLabel.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectLabel()..mergeFromBuffer(data, registry);
  factory SubjectLabel.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectLabel()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubjectLabel',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SubjectLabel.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOS(3, _omitFieldNames ? '' : 'color')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectLabel clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectLabel copyWith(void Function(SubjectLabel) updates) =>
      super.copyWith((message) => updates(message as SubjectLabel))
          as SubjectLabel;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubjectLabel() / SubjectLabel.new instead')
  static SubjectLabel create() => SubjectLabel._();
  static $pb.GeneratedMessage $_createMessage() => SubjectLabel._();
  @$core.override
  SubjectLabel createEmptyInstance() => SubjectLabel._();
  @$core.pragma('dart2js:noInline')
  static SubjectLabel getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubjectLabel>(
          SubjectLabel.$_createMessage);
  static SubjectLabel? _defaultInstance;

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
  $core.String get color => $_getSZ(2);
  @$pb.TagNumber(3)
  set color($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);
}

/// One period (コマ) of a school day.
class Period extends $pb.GeneratedMessage {
  factory Period({
    $core.int? number,
    $core.int? startMinute,
    $core.int? endMinute,
    $core.String? label,
  }) {
    final result = Period._();
    if (number != null) result.number = number;
    if (startMinute != null) result.startMinute = startMinute;
    if (endMinute != null) result.endMinute = endMinute;
    if (label != null) result.label = label;
    return result;
  }

  Period._();

  factory Period.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Period()..mergeFromBuffer(data, registry);
  factory Period.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Period()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Period',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: Period.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'number')
    ..aI(2, _omitFieldNames ? '' : 'startMinute')
    ..aI(3, _omitFieldNames ? '' : 'endMinute')
    ..aOS(4, _omitFieldNames ? '' : 'label')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Period clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Period copyWith(void Function(Period) updates) =>
      super.copyWith((message) => updates(message as Period)) as Period;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Period() / Period.new instead')
  static Period create() => Period._();
  static $pb.GeneratedMessage $_createMessage() => Period._();
  @$core.override
  Period createEmptyInstance() => Period._();
  @$core.pragma('dart2js:noInline')
  static Period getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Period>(Period.$_createMessage);
  static Period? _defaultInstance;

  /// 1-based position in the day.
  @$pb.TagNumber(1)
  $core.int get number => $_getIZ(0);
  @$pb.TagNumber(1)
  set number($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNumber() => $_has(0);
  @$pb.TagNumber(1)
  void clearNumber() => $_clearField(1);

  /// Minutes after local midnight; the end is after the start and periods do
  /// not overlap.
  @$pb.TagNumber(2)
  $core.int get startMinute => $_getIZ(1);
  @$pb.TagNumber(2)
  set startMinute($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartMinute() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartMinute() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get endMinute => $_getIZ(2);
  @$pb.TagNumber(3)
  set endMinute($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndMinute() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndMinute() => $_clearField(3);

  /// Optional name ("1限", "LHR"); clients show the number when empty.
  @$pb.TagNumber(4)
  $core.String get label => $_getSZ(3);
  @$pb.TagNumber(4)
  set label($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLabel() => $_has(3);
  @$pb.TagNumber(4)
  void clearLabel() => $_clearField(4);
}

/// The shape of a school week: the periods of a day and the weekdays with classes.
class PeriodLayout extends $pb.GeneratedMessage {
  factory PeriodLayout({
    LayoutPreset? preset,
    $core.Iterable<Period>? periods,
    $core.Iterable<Weekday>? weekdays,
  }) {
    final result = PeriodLayout._();
    if (preset != null) result.preset = preset;
    if (periods != null) result.periods.addAll(periods);
    if (weekdays != null) result.weekdays.addAll(weekdays);
    return result;
  }

  PeriodLayout._();

  factory PeriodLayout.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PeriodLayout()..mergeFromBuffer(data, registry);
  factory PeriodLayout.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PeriodLayout()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PeriodLayout',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PeriodLayout.$_createMessage)
    ..aE<LayoutPreset>(1, _omitFieldNames ? '' : 'preset',
        enumValues: LayoutPreset.values)
    ..pPM<Period>(2, _omitFieldNames ? '' : 'periods',
        subBuilder: Period.$_createMessage)
    ..pc<Weekday>(3, _omitFieldNames ? '' : 'weekdays', $pb.PbFieldType.KE,
        valueOf: Weekday.valueOf,
        enumValues: Weekday.values,
        defaultEnumValue: Weekday.WEEKDAY_UNSPECIFIED)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PeriodLayout clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PeriodLayout copyWith(void Function(PeriodLayout) updates) =>
      super.copyWith((message) => updates(message as PeriodLayout))
          as PeriodLayout;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PeriodLayout() / PeriodLayout.new instead')
  static PeriodLayout create() => PeriodLayout._();
  static $pb.GeneratedMessage $_createMessage() => PeriodLayout._();
  @$core.override
  PeriodLayout createEmptyInstance() => PeriodLayout._();
  @$core.pragma('dart2js:noInline')
  static PeriodLayout getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PeriodLayout>(
          PeriodLayout.$_createMessage);
  static PeriodLayout? _defaultInstance;

  /// The preset this layout comes from. When creating or updating a term with
  /// a preset and no `periods`, the preset's periods are filled in.
  @$pb.TagNumber(1)
  LayoutPreset get preset => $_getN(0);
  @$pb.TagNumber(1)
  set preset(LayoutPreset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreset() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreset() => $_clearField(1);

  /// 1 to 12 periods, numbered 1..n in order of time.
  @$pb.TagNumber(2)
  $pb.PbList<Period> get periods => $_getList(1);

  /// Weekdays with classes; Monday to Friday when empty. Add Saturday for
  /// schools with Saturday classes.
  @$pb.TagNumber(3)
  $pb.PbList<Weekday> get weekdays => $_getList(2);
}

class LayoutPresetInfo extends $pb.GeneratedMessage {
  factory LayoutPresetInfo({
    LayoutPreset? preset,
    $0.LocalizedText? name,
    $0.LocalizedText? description,
    PeriodLayout? layout,
  }) {
    final result = LayoutPresetInfo._();
    if (preset != null) result.preset = preset;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (layout != null) result.layout = layout;
    return result;
  }

  LayoutPresetInfo._();

  factory LayoutPresetInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LayoutPresetInfo()..mergeFromBuffer(data, registry);
  factory LayoutPresetInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LayoutPresetInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LayoutPresetInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: LayoutPresetInfo.$_createMessage)
    ..aE<LayoutPreset>(1, _omitFieldNames ? '' : 'preset',
        enumValues: LayoutPreset.values)
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOM<$0.LocalizedText>(3, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOM<PeriodLayout>(4, _omitFieldNames ? '' : 'layout',
        subBuilder: PeriodLayout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LayoutPresetInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LayoutPresetInfo copyWith(void Function(LayoutPresetInfo) updates) =>
      super.copyWith((message) => updates(message as LayoutPresetInfo))
          as LayoutPresetInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LayoutPresetInfo() / LayoutPresetInfo.new instead')
  static LayoutPresetInfo create() => LayoutPresetInfo._();
  static $pb.GeneratedMessage $_createMessage() => LayoutPresetInfo._();
  @$core.override
  LayoutPresetInfo createEmptyInstance() => LayoutPresetInfo._();
  @$core.pragma('dart2js:noInline')
  static LayoutPresetInfo getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LayoutPresetInfo>(
          LayoutPresetInfo.$_createMessage);
  static LayoutPresetInfo? _defaultInstance;

  @$pb.TagNumber(1)
  LayoutPreset get preset => $_getN(0);
  @$pb.TagNumber(1)
  set preset(LayoutPreset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreset() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreset() => $_clearField(1);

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
  $0.LocalizedText get description => $_getN(2);
  @$pb.TagNumber(3)
  set description($0.LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LocalizedText ensureDescription() => $_ensure(2);

  @$pb.TagNumber(4)
  PeriodLayout get layout => $_getN(3);
  @$pb.TagNumber(4)
  set layout(PeriodLayout value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLayout() => $_has(3);
  @$pb.TagNumber(4)
  void clearLayout() => $_clearField(4);
  @$pb.TagNumber(4)
  PeriodLayout ensureLayout() => $_ensure(3);
}

/// A term (学期): 前期 / 後期, 1学期..3学期, a quarter.
class Term extends $pb.GeneratedMessage {
  factory Term({
    $core.String? id,
    $core.String? ownerId,
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    $core.bool? current,
    PeriodLayout? layout,
    $core.bool? alternatingWeeks,
    $core.String? weekADate,
    $core.bool? observePublicHolidays,
    TimetableAudience? audience,
    $core.Iterable<$0.UserSummary>? sharedWith,
    $0.UserSummary? copiedFrom,
    $core.int? entryCount,
    $0.Timestamps? timestamps,
  }) {
    final result = Term._();
    if (id != null) result.id = id;
    if (ownerId != null) result.ownerId = ownerId;
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (current != null) result.current = current;
    if (layout != null) result.layout = layout;
    if (alternatingWeeks != null) result.alternatingWeeks = alternatingWeeks;
    if (weekADate != null) result.weekADate = weekADate;
    if (observePublicHolidays != null)
      result.observePublicHolidays = observePublicHolidays;
    if (audience != null) result.audience = audience;
    if (sharedWith != null) result.sharedWith.addAll(sharedWith);
    if (copiedFrom != null) result.copiedFrom = copiedFrom;
    if (entryCount != null) result.entryCount = entryCount;
    if (timestamps != null) result.timestamps = timestamps;
    return result;
  }

  Term._();

  factory Term.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Term()..mergeFromBuffer(data, registry);
  factory Term.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Term()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Term',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: Term.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'ownerId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'startDate')
    ..aOS(5, _omitFieldNames ? '' : 'endDate')
    ..aOB(6, _omitFieldNames ? '' : 'current')
    ..aOM<PeriodLayout>(7, _omitFieldNames ? '' : 'layout',
        subBuilder: PeriodLayout.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'alternatingWeeks')
    ..aOS(9, _omitFieldNames ? '' : 'weekADate')
    ..aOB(10, _omitFieldNames ? '' : 'observePublicHolidays')
    ..aE<TimetableAudience>(11, _omitFieldNames ? '' : 'audience',
        enumValues: TimetableAudience.values)
    ..pPM<$0.UserSummary>(12, _omitFieldNames ? '' : 'sharedWith',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(13, _omitFieldNames ? '' : 'copiedFrom',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(14, _omitFieldNames ? '' : 'entryCount')
    ..aOM<$0.Timestamps>(15, _omitFieldNames ? '' : 'timestamps',
        subBuilder: $0.Timestamps.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Term clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Term copyWith(void Function(Term) updates) =>
      super.copyWith((message) => updates(message as Term)) as Term;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Term() / Term.new instead')
  static Term create() => Term._();
  static $pb.GeneratedMessage $_createMessage() => Term._();
  @$core.override
  Term createEmptyInstance() => Term._();
  @$core.pragma('dart2js:noInline')
  static Term getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Term>(Term.$_createMessage);
  static Term? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get ownerId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ownerId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnerId() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnerId() => $_clearField(2);

  /// "前期", "1学期". 1-40 characters.
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// First and last day, inclusive. Days outside every term have no classes;
  /// where terms overlap, the current one wins, then the one starting later.
  @$pb.TagNumber(4)
  $core.String get startDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set startDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStartDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartDate() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get endDate => $_getSZ(4);
  @$pb.TagNumber(5)
  set endDate($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEndDate() => $_has(4);
  @$pb.TagNumber(5)
  void clearEndDate() => $_clearField(5);

  /// The term the timetable screen opens with. At most one per account.
  @$pb.TagNumber(6)
  $core.bool get current => $_getBF(5);
  @$pb.TagNumber(6)
  set current($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCurrent() => $_has(5);
  @$pb.TagNumber(6)
  void clearCurrent() => $_clearField(6);

  @$pb.TagNumber(7)
  PeriodLayout get layout => $_getN(6);
  @$pb.TagNumber(7)
  set layout(PeriodLayout value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLayout() => $_has(6);
  @$pb.TagNumber(7)
  void clearLayout() => $_clearField(7);
  @$pb.TagNumber(7)
  PeriodLayout ensureLayout() => $_ensure(6);

  /// The timetable alternates between week A and week B.
  @$pb.TagNumber(8)
  $core.bool get alternatingWeeks => $_getBF(7);
  @$pb.TagNumber(8)
  set alternatingWeeks($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAlternatingWeeks() => $_has(7);
  @$pb.TagNumber(8)
  void clearAlternatingWeeks() => $_clearField(8);

  /// Any date inside a week that runs as week A; weeks alternate from there.
  /// Single weeks can be pinned with a day override.
  @$pb.TagNumber(9)
  $core.String get weekADate => $_getSZ(8);
  @$pb.TagNumber(9)
  set weekADate($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasWeekADate() => $_has(8);
  @$pb.TagNumber(9)
  void clearWeekADate() => $_clearField(9);

  /// Japanese public holidays (祝日, 振替休日) are days off unless a day
  /// override says otherwise. Default true.
  @$pb.TagNumber(10)
  $core.bool get observePublicHolidays => $_getBF(9);
  @$pb.TagNumber(10)
  set observePublicHolidays($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasObservePublicHolidays() => $_has(9);
  @$pb.TagNumber(10)
  void clearObservePublicHolidays() => $_clearField(10);

  @$pb.TagNumber(11)
  TimetableAudience get audience => $_getN(10);
  @$pb.TagNumber(11)
  set audience(TimetableAudience value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasAudience() => $_has(10);
  @$pb.TagNumber(11)
  void clearAudience() => $_clearField(11);

  /// The chosen friends of a CHOSEN audience. Owner only.
  @$pb.TagNumber(12)
  $pb.PbList<$0.UserSummary> get sharedWith => $_getList(11);

  /// The classmate this term was copied from, if any. Owner only.
  @$pb.TagNumber(13)
  $0.UserSummary get copiedFrom => $_getN(12);
  @$pb.TagNumber(13)
  set copiedFrom($0.UserSummary value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasCopiedFrom() => $_has(12);
  @$pb.TagNumber(13)
  void clearCopiedFrom() => $_clearField(13);
  @$pb.TagNumber(13)
  $0.UserSummary ensureCopiedFrom() => $_ensure(12);

  /// Classes in the weekly grid.
  @$pb.TagNumber(14)
  $core.int get entryCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set entryCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasEntryCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearEntryCount() => $_clearField(14);

  @$pb.TagNumber(15)
  $0.Timestamps get timestamps => $_getN(14);
  @$pb.TagNumber(15)
  set timestamps($0.Timestamps value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasTimestamps() => $_has(14);
  @$pb.TagNumber(15)
  void clearTimestamps() => $_clearField(15);
  @$pb.TagNumber(15)
  $0.Timestamps ensureTimestamps() => $_ensure(14);
}

/// A class in the weekly grid of a term.
class TimetableEntry extends $pb.GeneratedMessage {
  factory TimetableEntry({
    $core.String? id,
    $core.String? termId,
    Weekday? weekday,
    $core.int? period,
    WeekPattern? weekPattern,
    Subject? subject,
    $core.String? teacher,
    $core.String? room,
    $core.String? color,
    $core.String? memo,
  }) {
    final result = TimetableEntry._();
    if (id != null) result.id = id;
    if (termId != null) result.termId = termId;
    if (weekday != null) result.weekday = weekday;
    if (period != null) result.period = period;
    if (weekPattern != null) result.weekPattern = weekPattern;
    if (subject != null) result.subject = subject;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (color != null) result.color = color;
    if (memo != null) result.memo = memo;
    return result;
  }

  TimetableEntry._();

  factory TimetableEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableEntry()..mergeFromBuffer(data, registry);
  factory TimetableEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimetableEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: TimetableEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'termId')
    ..aE<Weekday>(3, _omitFieldNames ? '' : 'weekday',
        enumValues: Weekday.values)
    ..aI(4, _omitFieldNames ? '' : 'period')
    ..aE<WeekPattern>(5, _omitFieldNames ? '' : 'weekPattern',
        enumValues: WeekPattern.values)
    ..aOM<Subject>(6, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'teacher')
    ..aOS(8, _omitFieldNames ? '' : 'room')
    ..aOS(9, _omitFieldNames ? '' : 'color')
    ..aOS(10, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableEntry copyWith(void Function(TimetableEntry) updates) =>
      super.copyWith((message) => updates(message as TimetableEntry))
          as TimetableEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TimetableEntry() / TimetableEntry.new instead')
  static TimetableEntry create() => TimetableEntry._();
  static $pb.GeneratedMessage $_createMessage() => TimetableEntry._();
  @$core.override
  TimetableEntry createEmptyInstance() => TimetableEntry._();
  @$core.pragma('dart2js:noInline')
  static TimetableEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TimetableEntry>(
          TimetableEntry.$_createMessage);
  static TimetableEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get termId => $_getSZ(1);
  @$pb.TagNumber(2)
  set termId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTermId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTermId() => $_clearField(2);

  @$pb.TagNumber(3)
  Weekday get weekday => $_getN(2);
  @$pb.TagNumber(3)
  set weekday(Weekday value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasWeekday() => $_has(2);
  @$pb.TagNumber(3)
  void clearWeekday() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get period => $_getIZ(3);
  @$pb.TagNumber(4)
  set period($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPeriod() => $_has(3);
  @$pb.TagNumber(4)
  void clearPeriod() => $_clearField(4);

  @$pb.TagNumber(5)
  WeekPattern get weekPattern => $_getN(4);
  @$pb.TagNumber(5)
  set weekPattern(WeekPattern value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasWeekPattern() => $_has(4);
  @$pb.TagNumber(5)
  void clearWeekPattern() => $_clearField(5);

  @$pb.TagNumber(6)
  Subject get subject => $_getN(5);
  @$pb.TagNumber(6)
  set subject(Subject value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSubject() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubject() => $_clearField(6);
  @$pb.TagNumber(6)
  Subject ensureSubject() => $_ensure(5);

  /// Set when this class differs from the subject's usual teacher, room or
  /// colour; empty means "as the subject says".
  @$pb.TagNumber(7)
  $core.String get teacher => $_getSZ(6);
  @$pb.TagNumber(7)
  set teacher($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTeacher() => $_has(6);
  @$pb.TagNumber(7)
  void clearTeacher() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get room => $_getSZ(7);
  @$pb.TagNumber(8)
  set room($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRoom() => $_has(7);
  @$pb.TagNumber(8)
  void clearRoom() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get color => $_getSZ(8);
  @$pb.TagNumber(9)
  set color($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasColor() => $_has(8);
  @$pb.TagNumber(9)
  void clearColor() => $_clearField(9);

  /// Private note; never shown to friends.
  @$pb.TagNumber(10)
  $core.String get memo => $_getSZ(9);
  @$pb.TagNumber(10)
  set memo($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMemo() => $_has(9);
  @$pb.TagNumber(10)
  void clearMemo() => $_clearField(10);
}

/// A one-off change of the timetable on one date.
class TimetableChange extends $pb.GeneratedMessage {
  factory TimetableChange({
    $core.String? id,
    $core.String? termId,
    $core.String? date,
    $core.int? period,
    ChangeKind? kind,
    Subject? subject,
    $core.String? teacher,
    $core.String? room,
    $core.String? memo,
    $core.String? toDate,
    $core.int? toPeriod,
  }) {
    final result = TimetableChange._();
    if (id != null) result.id = id;
    if (termId != null) result.termId = termId;
    if (date != null) result.date = date;
    if (period != null) result.period = period;
    if (kind != null) result.kind = kind;
    if (subject != null) result.subject = subject;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (memo != null) result.memo = memo;
    if (toDate != null) result.toDate = toDate;
    if (toPeriod != null) result.toPeriod = toPeriod;
    return result;
  }

  TimetableChange._();

  factory TimetableChange.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableChange()..mergeFromBuffer(data, registry);
  factory TimetableChange.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableChange()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimetableChange',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: TimetableChange.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'termId')
    ..aOS(3, _omitFieldNames ? '' : 'date')
    ..aI(4, _omitFieldNames ? '' : 'period')
    ..aE<ChangeKind>(5, _omitFieldNames ? '' : 'kind',
        enumValues: ChangeKind.values)
    ..aOM<Subject>(6, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'teacher')
    ..aOS(8, _omitFieldNames ? '' : 'room')
    ..aOS(9, _omitFieldNames ? '' : 'memo')
    ..aOS(10, _omitFieldNames ? '' : 'toDate')
    ..aI(11, _omitFieldNames ? '' : 'toPeriod')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableChange clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableChange copyWith(void Function(TimetableChange) updates) =>
      super.copyWith((message) => updates(message as TimetableChange))
          as TimetableChange;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TimetableChange() / TimetableChange.new instead')
  static TimetableChange create() => TimetableChange._();
  static $pb.GeneratedMessage $_createMessage() => TimetableChange._();
  @$core.override
  TimetableChange createEmptyInstance() => TimetableChange._();
  @$core.pragma('dart2js:noInline')
  static TimetableChange getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TimetableChange>(
          TimetableChange.$_createMessage);
  static TimetableChange? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get termId => $_getSZ(1);
  @$pb.TagNumber(2)
  set termId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTermId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTermId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get date => $_getSZ(2);
  @$pb.TagNumber(3)
  set date($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get period => $_getIZ(3);
  @$pb.TagNumber(4)
  set period($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPeriod() => $_has(3);
  @$pb.TagNumber(4)
  void clearPeriod() => $_clearField(4);

  @$pb.TagNumber(5)
  ChangeKind get kind => $_getN(4);
  @$pb.TagNumber(5)
  set kind(ChangeKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearKind() => $_clearField(5);

  /// REPLACED / EXTRA: the subject taking place.
  @$pb.TagNumber(6)
  Subject get subject => $_getN(5);
  @$pb.TagNumber(6)
  set subject(Subject value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSubject() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubject() => $_clearField(6);
  @$pb.TagNumber(6)
  Subject ensureSubject() => $_ensure(5);

  /// REPLACED / EXTRA: teacher and room of that class, when not the subject's usual ones.
  @$pb.TagNumber(7)
  $core.String get teacher => $_getSZ(6);
  @$pb.TagNumber(7)
  set teacher($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTeacher() => $_has(6);
  @$pb.TagNumber(7)
  void clearTeacher() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get room => $_getSZ(7);
  @$pb.TagNumber(8)
  set room($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRoom() => $_has(7);
  @$pb.TagNumber(8)
  void clearRoom() => $_clearField(8);

  /// Private note.
  @$pb.TagNumber(9)
  $core.String get memo => $_getSZ(8);
  @$pb.TagNumber(9)
  set memo($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMemo() => $_has(8);
  @$pb.TagNumber(9)
  void clearMemo() => $_clearField(9);

  /// MOVED: where the class goes.
  @$pb.TagNumber(10)
  $core.String get toDate => $_getSZ(9);
  @$pb.TagNumber(10)
  set toDate($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasToDate() => $_has(9);
  @$pb.TagNumber(10)
  void clearToDate() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.int get toPeriod => $_getIZ(10);
  @$pb.TagNumber(11)
  set toPeriod($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasToPeriod() => $_has(10);
  @$pb.TagNumber(11)
  void clearToPeriod() => $_clearField(11);
}

/// A rule for a date or a range of dates of a term. Where several apply to
/// the same date, the shortest range wins, then the newest.
class DayOverride extends $pb.GeneratedMessage {
  factory DayOverride({
    $core.String? id,
    $core.String? termId,
    $core.String? startDate,
    $core.String? endDate,
    DayOverrideKind? kind,
    $core.String? name,
    Weekday? followsWeekday,
    WeekPattern? weekPattern,
  }) {
    final result = DayOverride._();
    if (id != null) result.id = id;
    if (termId != null) result.termId = termId;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (followsWeekday != null) result.followsWeekday = followsWeekday;
    if (weekPattern != null) result.weekPattern = weekPattern;
    return result;
  }

  DayOverride._();

  factory DayOverride.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayOverride()..mergeFromBuffer(data, registry);
  factory DayOverride.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayOverride()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DayOverride',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DayOverride.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'termId')
    ..aOS(3, _omitFieldNames ? '' : 'startDate')
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aE<DayOverrideKind>(5, _omitFieldNames ? '' : 'kind',
        enumValues: DayOverrideKind.values)
    ..aOS(6, _omitFieldNames ? '' : 'name')
    ..aE<Weekday>(7, _omitFieldNames ? '' : 'followsWeekday',
        enumValues: Weekday.values)
    ..aE<WeekPattern>(8, _omitFieldNames ? '' : 'weekPattern',
        enumValues: WeekPattern.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayOverride clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayOverride copyWith(void Function(DayOverride) updates) =>
      super.copyWith((message) => updates(message as DayOverride))
          as DayOverride;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DayOverride() / DayOverride.new instead')
  static DayOverride create() => DayOverride._();
  static $pb.GeneratedMessage $_createMessage() => DayOverride._();
  @$core.override
  DayOverride createEmptyInstance() => DayOverride._();
  @$core.pragma('dart2js:noInline')
  static DayOverride getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DayOverride>(
          DayOverride.$_createMessage);
  static DayOverride? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get termId => $_getSZ(1);
  @$pb.TagNumber(2)
  set termId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTermId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTermId() => $_clearField(2);

  /// First and last date, inclusive.
  @$pb.TagNumber(3)
  $core.String get startDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set startDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  @$pb.TagNumber(5)
  DayOverrideKind get kind => $_getN(4);
  @$pb.TagNumber(5)
  set kind(DayOverrideKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearKind() => $_clearField(5);

  /// "夏休み", "月曜授業"; optional, up to 40 characters.
  @$pb.TagNumber(6)
  $core.String get name => $_getSZ(5);
  @$pb.TagNumber(6)
  set name($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasName() => $_has(5);
  @$pb.TagNumber(6)
  void clearName() => $_clearField(6);

  /// CLASS_DAY: the weekday whose timetable is followed; unset = the date's own.
  @$pb.TagNumber(7)
  Weekday get followsWeekday => $_getN(6);
  @$pb.TagNumber(7)
  set followsWeekday(Weekday value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasFollowsWeekday() => $_has(6);
  @$pb.TagNumber(7)
  void clearFollowsWeekday() => $_clearField(7);

  /// WEEK_PATTERN: A or B. CLASS_DAY: optionally A or B.
  @$pb.TagNumber(8)
  WeekPattern get weekPattern => $_getN(7);
  @$pb.TagNumber(8)
  set weekPattern(WeekPattern value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasWeekPattern() => $_has(7);
  @$pb.TagNumber(8)
  void clearWeekPattern() => $_clearField(8);
}

/// A class on a concrete date.
class ScheduledClass extends $pb.GeneratedMessage {
  factory ScheduledClass({
    $core.String? date,
    $core.int? period,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    $core.int? startMinute,
    $core.int? endMinute,
    ClassStatus? status,
    Subject? subject,
    $core.String? teacher,
    $core.String? room,
    $core.String? color,
    $core.String? memo,
    $core.String? entryId,
    $core.String? changeId,
    $core.String? otherDate,
    $core.int? otherPeriod,
    Subject? originalSubject,
  }) {
    final result = ScheduledClass._();
    if (date != null) result.date = date;
    if (period != null) result.period = period;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (startMinute != null) result.startMinute = startMinute;
    if (endMinute != null) result.endMinute = endMinute;
    if (status != null) result.status = status;
    if (subject != null) result.subject = subject;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (color != null) result.color = color;
    if (memo != null) result.memo = memo;
    if (entryId != null) result.entryId = entryId;
    if (changeId != null) result.changeId = changeId;
    if (otherDate != null) result.otherDate = otherDate;
    if (otherPeriod != null) result.otherPeriod = otherPeriod;
    if (originalSubject != null) result.originalSubject = originalSubject;
    return result;
  }

  ScheduledClass._();

  factory ScheduledClass.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ScheduledClass()..mergeFromBuffer(data, registry);
  factory ScheduledClass.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ScheduledClass()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ScheduledClass',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ScheduledClass.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'period')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'startMinute')
    ..aI(6, _omitFieldNames ? '' : 'endMinute')
    ..aE<ClassStatus>(7, _omitFieldNames ? '' : 'status',
        enumValues: ClassStatus.values)
    ..aOM<Subject>(8, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOS(9, _omitFieldNames ? '' : 'teacher')
    ..aOS(10, _omitFieldNames ? '' : 'room')
    ..aOS(11, _omitFieldNames ? '' : 'color')
    ..aOS(12, _omitFieldNames ? '' : 'memo')
    ..aOS(13, _omitFieldNames ? '' : 'entryId')
    ..aOS(14, _omitFieldNames ? '' : 'changeId')
    ..aOS(15, _omitFieldNames ? '' : 'otherDate')
    ..aI(16, _omitFieldNames ? '' : 'otherPeriod')
    ..aOM<Subject>(17, _omitFieldNames ? '' : 'originalSubject',
        subBuilder: Subject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ScheduledClass clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ScheduledClass copyWith(void Function(ScheduledClass) updates) =>
      super.copyWith((message) => updates(message as ScheduledClass))
          as ScheduledClass;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ScheduledClass() / ScheduledClass.new instead')
  static ScheduledClass create() => ScheduledClass._();
  static $pb.GeneratedMessage $_createMessage() => ScheduledClass._();
  @$core.override
  ScheduledClass createEmptyInstance() => ScheduledClass._();
  @$core.pragma('dart2js:noInline')
  static ScheduledClass getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ScheduledClass>(
          ScheduledClass.$_createMessage);
  static ScheduledClass? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get period => $_getIZ(1);
  @$pb.TagNumber(2)
  set period($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPeriod() => $_has(1);
  @$pb.TagNumber(2)
  void clearPeriod() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get startsAt => $_getN(2);
  @$pb.TagNumber(3)
  set startsAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStartsAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartsAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureStartsAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get endsAt => $_getN(3);
  @$pb.TagNumber(4)
  set endsAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasEndsAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndsAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureEndsAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.int get startMinute => $_getIZ(4);
  @$pb.TagNumber(5)
  set startMinute($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStartMinute() => $_has(4);
  @$pb.TagNumber(5)
  void clearStartMinute() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get endMinute => $_getIZ(5);
  @$pb.TagNumber(6)
  set endMinute($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasEndMinute() => $_has(5);
  @$pb.TagNumber(6)
  void clearEndMinute() => $_clearField(6);

  /// CANCELLED and MOVED_AWAY classes are listed so the day shows what
  /// changed; they do not take place.
  @$pb.TagNumber(7)
  ClassStatus get status => $_getN(6);
  @$pb.TagNumber(7)
  set status(ClassStatus value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStatus() => $_has(6);
  @$pb.TagNumber(7)
  void clearStatus() => $_clearField(7);

  @$pb.TagNumber(8)
  Subject get subject => $_getN(7);
  @$pb.TagNumber(8)
  set subject(Subject value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasSubject() => $_has(7);
  @$pb.TagNumber(8)
  void clearSubject() => $_clearField(8);
  @$pb.TagNumber(8)
  Subject ensureSubject() => $_ensure(7);

  /// Teacher, room and colour that apply (the entry's or change's own, else
  /// the subject's).
  @$pb.TagNumber(9)
  $core.String get teacher => $_getSZ(8);
  @$pb.TagNumber(9)
  set teacher($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasTeacher() => $_has(8);
  @$pb.TagNumber(9)
  void clearTeacher() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.String get room => $_getSZ(9);
  @$pb.TagNumber(10)
  set room($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRoom() => $_has(9);
  @$pb.TagNumber(10)
  void clearRoom() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.String get color => $_getSZ(10);
  @$pb.TagNumber(11)
  set color($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasColor() => $_has(10);
  @$pb.TagNumber(11)
  void clearColor() => $_clearField(11);

  /// The owner's private note; empty for everyone else.
  @$pb.TagNumber(12)
  $core.String get memo => $_getSZ(11);
  @$pb.TagNumber(12)
  set memo($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasMemo() => $_has(11);
  @$pb.TagNumber(12)
  void clearMemo() => $_clearField(12);

  /// The grid entry and the change this class comes from, when any.
  @$pb.TagNumber(13)
  $core.String get entryId => $_getSZ(12);
  @$pb.TagNumber(13)
  set entryId($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasEntryId() => $_has(12);
  @$pb.TagNumber(13)
  void clearEntryId() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.String get changeId => $_getSZ(13);
  @$pb.TagNumber(14)
  set changeId($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasChangeId() => $_has(13);
  @$pb.TagNumber(14)
  void clearChangeId() => $_clearField(14);

  /// MOVED_AWAY: where the class went. MOVED_HERE: where it came from.
  @$pb.TagNumber(15)
  $core.String get otherDate => $_getSZ(14);
  @$pb.TagNumber(15)
  set otherDate($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasOtherDate() => $_has(14);
  @$pb.TagNumber(15)
  void clearOtherDate() => $_clearField(15);

  @$pb.TagNumber(16)
  $core.int get otherPeriod => $_getIZ(15);
  @$pb.TagNumber(16)
  set otherPeriod($core.int value) => $_setSignedInt32(15, value);
  @$pb.TagNumber(16)
  $core.bool hasOtherPeriod() => $_has(15);
  @$pb.TagNumber(16)
  void clearOtherPeriod() => $_clearField(16);

  /// REPLACED: the subject that would have taken place.
  @$pb.TagNumber(17)
  Subject get originalSubject => $_getN(16);
  @$pb.TagNumber(17)
  set originalSubject(Subject value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasOriginalSubject() => $_has(16);
  @$pb.TagNumber(17)
  void clearOriginalSubject() => $_clearField(17);
  @$pb.TagNumber(17)
  Subject ensureOriginalSubject() => $_ensure(16);
}

/// One day of someone's timetable, resolved.
class TimetableDay extends $pb.GeneratedMessage {
  factory TimetableDay({
    $core.String? date,
    Weekday? weekday,
    DayKind? kind,
    $core.String? termId,
    $core.String? termName,
    $core.String? label,
    WeekPattern? weekPattern,
    Weekday? followsWeekday,
    $core.Iterable<ScheduledClass>? classes,
    $core.Iterable<Period>? periods,
  }) {
    final result = TimetableDay._();
    if (date != null) result.date = date;
    if (weekday != null) result.weekday = weekday;
    if (kind != null) result.kind = kind;
    if (termId != null) result.termId = termId;
    if (termName != null) result.termName = termName;
    if (label != null) result.label = label;
    if (weekPattern != null) result.weekPattern = weekPattern;
    if (followsWeekday != null) result.followsWeekday = followsWeekday;
    if (classes != null) result.classes.addAll(classes);
    if (periods != null) result.periods.addAll(periods);
    return result;
  }

  TimetableDay._();

  factory TimetableDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableDay()..mergeFromBuffer(data, registry);
  factory TimetableDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimetableDay',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: TimetableDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aE<Weekday>(2, _omitFieldNames ? '' : 'weekday',
        enumValues: Weekday.values)
    ..aE<DayKind>(3, _omitFieldNames ? '' : 'kind', enumValues: DayKind.values)
    ..aOS(4, _omitFieldNames ? '' : 'termId')
    ..aOS(5, _omitFieldNames ? '' : 'termName')
    ..aOS(6, _omitFieldNames ? '' : 'label')
    ..aE<WeekPattern>(7, _omitFieldNames ? '' : 'weekPattern',
        enumValues: WeekPattern.values)
    ..aE<Weekday>(8, _omitFieldNames ? '' : 'followsWeekday',
        enumValues: Weekday.values)
    ..pPM<ScheduledClass>(9, _omitFieldNames ? '' : 'classes',
        subBuilder: ScheduledClass.$_createMessage)
    ..pPM<Period>(10, _omitFieldNames ? '' : 'periods',
        subBuilder: Period.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableDay copyWith(void Function(TimetableDay) updates) =>
      super.copyWith((message) => updates(message as TimetableDay))
          as TimetableDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TimetableDay() / TimetableDay.new instead')
  static TimetableDay create() => TimetableDay._();
  static $pb.GeneratedMessage $_createMessage() => TimetableDay._();
  @$core.override
  TimetableDay createEmptyInstance() => TimetableDay._();
  @$core.pragma('dart2js:noInline')
  static TimetableDay getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TimetableDay>(
          TimetableDay.$_createMessage);
  static TimetableDay? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  Weekday get weekday => $_getN(1);
  @$pb.TagNumber(2)
  set weekday(Weekday value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasWeekday() => $_has(1);
  @$pb.TagNumber(2)
  void clearWeekday() => $_clearField(2);

  @$pb.TagNumber(3)
  DayKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(DayKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// The term covering the date; empty when out of term.
  @$pb.TagNumber(4)
  $core.String get termId => $_getSZ(3);
  @$pb.TagNumber(4)
  set termId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTermId() => $_has(3);
  @$pb.TagNumber(4)
  void clearTermId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get termName => $_getSZ(4);
  @$pb.TagNumber(5)
  set termName($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTermName() => $_has(4);
  @$pb.TagNumber(5)
  void clearTermName() => $_clearField(5);

  /// Name of the holiday or day override in effect ("海の日", "月曜授業").
  @$pb.TagNumber(6)
  $core.String get label => $_getSZ(5);
  @$pb.TagNumber(6)
  set label($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLabel() => $_has(5);
  @$pb.TagNumber(6)
  void clearLabel() => $_clearField(6);

  /// A or B in a term with alternating weeks, EVERY otherwise.
  @$pb.TagNumber(7)
  WeekPattern get weekPattern => $_getN(6);
  @$pb.TagNumber(7)
  set weekPattern(WeekPattern value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasWeekPattern() => $_has(6);
  @$pb.TagNumber(7)
  void clearWeekPattern() => $_clearField(7);

  /// The weekday whose timetable the day follows.
  @$pb.TagNumber(8)
  Weekday get followsWeekday => $_getN(7);
  @$pb.TagNumber(8)
  set followsWeekday(Weekday value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasFollowsWeekday() => $_has(7);
  @$pb.TagNumber(8)
  void clearFollowsWeekday() => $_clearField(8);

  /// By period, then start time.
  @$pb.TagNumber(9)
  $pb.PbList<ScheduledClass> get classes => $_getList(8);

  /// The periods of the term, to draw the day with its free slots.
  @$pb.TagNumber(10)
  $pb.PbList<Period> get periods => $_getList(9);
}

class ListLayoutPresetsRequest extends $pb.GeneratedMessage {
  factory ListLayoutPresetsRequest() => ListLayoutPresetsRequest._();

  ListLayoutPresetsRequest._();

  factory ListLayoutPresetsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLayoutPresetsRequest()..mergeFromBuffer(data, registry);
  factory ListLayoutPresetsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLayoutPresetsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLayoutPresetsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListLayoutPresetsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLayoutPresetsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLayoutPresetsRequest copyWith(
          void Function(ListLayoutPresetsRequest) updates) =>
      super.copyWith((message) => updates(message as ListLayoutPresetsRequest))
          as ListLayoutPresetsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLayoutPresetsRequest() / ListLayoutPresetsRequest.new instead')
  static ListLayoutPresetsRequest create() => ListLayoutPresetsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLayoutPresetsRequest._();
  @$core.override
  ListLayoutPresetsRequest createEmptyInstance() =>
      ListLayoutPresetsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLayoutPresetsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLayoutPresetsRequest>(
          ListLayoutPresetsRequest.$_createMessage);
  static ListLayoutPresetsRequest? _defaultInstance;
}

class ListLayoutPresetsResponse extends $pb.GeneratedMessage {
  factory ListLayoutPresetsResponse({
    $core.Iterable<LayoutPresetInfo>? presets,
  }) {
    final result = ListLayoutPresetsResponse._();
    if (presets != null) result.presets.addAll(presets);
    return result;
  }

  ListLayoutPresetsResponse._();

  factory ListLayoutPresetsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLayoutPresetsResponse()..mergeFromBuffer(data, registry);
  factory ListLayoutPresetsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLayoutPresetsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLayoutPresetsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListLayoutPresetsResponse.$_createMessage)
    ..pPM<LayoutPresetInfo>(1, _omitFieldNames ? '' : 'presets',
        subBuilder: LayoutPresetInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLayoutPresetsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLayoutPresetsResponse copyWith(
          void Function(ListLayoutPresetsResponse) updates) =>
      super.copyWith((message) => updates(message as ListLayoutPresetsResponse))
          as ListLayoutPresetsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLayoutPresetsResponse() / ListLayoutPresetsResponse.new instead')
  static ListLayoutPresetsResponse create() => ListLayoutPresetsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListLayoutPresetsResponse._();
  @$core.override
  ListLayoutPresetsResponse createEmptyInstance() =>
      ListLayoutPresetsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLayoutPresetsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLayoutPresetsResponse>(
          ListLayoutPresetsResponse.$_createMessage);
  static ListLayoutPresetsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<LayoutPresetInfo> get presets => $_getList(0);
}

class ListSubjectsRequest extends $pb.GeneratedMessage {
  factory ListSubjectsRequest({
    $core.bool? includeArchived,
  }) {
    final result = ListSubjectsRequest._();
    if (includeArchived != null) result.includeArchived = includeArchived;
    return result;
  }

  ListSubjectsRequest._();

  factory ListSubjectsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubjectsRequest()..mergeFromBuffer(data, registry);
  factory ListSubjectsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubjectsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubjectsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListSubjectsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'includeArchived')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubjectsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubjectsRequest copyWith(void Function(ListSubjectsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSubjectsRequest))
          as ListSubjectsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListSubjectsRequest() / ListSubjectsRequest.new instead')
  static ListSubjectsRequest create() => ListSubjectsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSubjectsRequest._();
  @$core.override
  ListSubjectsRequest createEmptyInstance() => ListSubjectsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSubjectsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubjectsRequest>(
          ListSubjectsRequest.$_createMessage);
  static ListSubjectsRequest? _defaultInstance;

  /// Also return archived subjects.
  @$pb.TagNumber(1)
  $core.bool get includeArchived => $_getBF(0);
  @$pb.TagNumber(1)
  set includeArchived($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIncludeArchived() => $_has(0);
  @$pb.TagNumber(1)
  void clearIncludeArchived() => $_clearField(1);
}

class ListSubjectsResponse extends $pb.GeneratedMessage {
  factory ListSubjectsResponse({
    $core.Iterable<Subject>? subjects,
  }) {
    final result = ListSubjectsResponse._();
    if (subjects != null) result.subjects.addAll(subjects);
    return result;
  }

  ListSubjectsResponse._();

  factory ListSubjectsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubjectsResponse()..mergeFromBuffer(data, registry);
  factory ListSubjectsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubjectsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubjectsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListSubjectsResponse.$_createMessage)
    ..pPM<Subject>(1, _omitFieldNames ? '' : 'subjects',
        subBuilder: Subject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubjectsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubjectsResponse copyWith(void Function(ListSubjectsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSubjectsResponse))
          as ListSubjectsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubjectsResponse() / ListSubjectsResponse.new instead')
  static ListSubjectsResponse create() => ListSubjectsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSubjectsResponse._();
  @$core.override
  ListSubjectsResponse createEmptyInstance() => ListSubjectsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSubjectsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubjectsResponse>(
          ListSubjectsResponse.$_createMessage);
  static ListSubjectsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Subject> get subjects => $_getList(0);
}

class CreateSubjectRequest extends $pb.GeneratedMessage {
  factory CreateSubjectRequest({
    $core.String? name,
    $core.String? shortName,
    $core.String? color,
    $core.String? emoji,
    $core.String? teacher,
    $core.String? room,
  }) {
    final result = CreateSubjectRequest._();
    if (name != null) result.name = name;
    if (shortName != null) result.shortName = shortName;
    if (color != null) result.color = color;
    if (emoji != null) result.emoji = emoji;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    return result;
  }

  CreateSubjectRequest._();

  factory CreateSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSubjectRequest()..mergeFromBuffer(data, registry);
  factory CreateSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'shortName')
    ..aOS(3, _omitFieldNames ? '' : 'color')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aOS(5, _omitFieldNames ? '' : 'teacher')
    ..aOS(6, _omitFieldNames ? '' : 'room')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSubjectRequest copyWith(void Function(CreateSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as CreateSubjectRequest))
          as CreateSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateSubjectRequest() / CreateSubjectRequest.new instead')
  static CreateSubjectRequest create() => CreateSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateSubjectRequest._();
  @$core.override
  CreateSubjectRequest createEmptyInstance() => CreateSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateSubjectRequest>(
          CreateSubjectRequest.$_createMessage);
  static CreateSubjectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get shortName => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortName() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get color => $_getSZ(2);
  @$pb.TagNumber(3)
  set color($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get teacher => $_getSZ(4);
  @$pb.TagNumber(5)
  set teacher($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTeacher() => $_has(4);
  @$pb.TagNumber(5)
  void clearTeacher() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get room => $_getSZ(5);
  @$pb.TagNumber(6)
  set room($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRoom() => $_has(5);
  @$pb.TagNumber(6)
  void clearRoom() => $_clearField(6);
}

class CreateSubjectResponse extends $pb.GeneratedMessage {
  factory CreateSubjectResponse({
    Subject? subject,
  }) {
    final result = CreateSubjectResponse._();
    if (subject != null) result.subject = subject;
    return result;
  }

  CreateSubjectResponse._();

  factory CreateSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSubjectResponse()..mergeFromBuffer(data, registry);
  factory CreateSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateSubjectResponse.$_createMessage)
    ..aOM<Subject>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSubjectResponse copyWith(
          void Function(CreateSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as CreateSubjectResponse))
          as CreateSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateSubjectResponse() / CreateSubjectResponse.new instead')
  static CreateSubjectResponse create() => CreateSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateSubjectResponse._();
  @$core.override
  CreateSubjectResponse createEmptyInstance() => CreateSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateSubjectResponse>(
          CreateSubjectResponse.$_createMessage);
  static CreateSubjectResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Subject get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject(Subject value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  Subject ensureSubject() => $_ensure(0);
}

class UpdateSubjectRequest extends $pb.GeneratedMessage {
  factory UpdateSubjectRequest({
    $core.String? subjectId,
    $core.String? name,
    $core.String? shortName,
    $core.String? color,
    $core.String? emoji,
    $core.String? teacher,
    $core.String? room,
    $core.bool? archived,
  }) {
    final result = UpdateSubjectRequest._();
    if (subjectId != null) result.subjectId = subjectId;
    if (name != null) result.name = name;
    if (shortName != null) result.shortName = shortName;
    if (color != null) result.color = color;
    if (emoji != null) result.emoji = emoji;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (archived != null) result.archived = archived;
    return result;
  }

  UpdateSubjectRequest._();

  factory UpdateSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubjectRequest()..mergeFromBuffer(data, registry);
  factory UpdateSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'subjectId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'shortName')
    ..aOS(4, _omitFieldNames ? '' : 'color')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aOS(6, _omitFieldNames ? '' : 'teacher')
    ..aOS(7, _omitFieldNames ? '' : 'room')
    ..aOB(8, _omitFieldNames ? '' : 'archived')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubjectRequest copyWith(void Function(UpdateSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSubjectRequest))
          as UpdateSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubjectRequest() / UpdateSubjectRequest.new instead')
  static UpdateSubjectRequest create() => UpdateSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubjectRequest._();
  @$core.override
  UpdateSubjectRequest createEmptyInstance() => UpdateSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubjectRequest>(
          UpdateSubjectRequest.$_createMessage);
  static UpdateSubjectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get subjectId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subjectId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubjectId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubjectId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get shortName => $_getSZ(2);
  @$pb.TagNumber(3)
  set shortName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasShortName() => $_has(2);
  @$pb.TagNumber(3)
  void clearShortName() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get color => $_getSZ(3);
  @$pb.TagNumber(4)
  set color($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasColor() => $_has(3);
  @$pb.TagNumber(4)
  void clearColor() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get teacher => $_getSZ(5);
  @$pb.TagNumber(6)
  set teacher($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTeacher() => $_has(5);
  @$pb.TagNumber(6)
  void clearTeacher() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get room => $_getSZ(6);
  @$pb.TagNumber(7)
  set room($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRoom() => $_has(6);
  @$pb.TagNumber(7)
  void clearRoom() => $_clearField(7);

  /// Brings an archived subject back, or hides one from pickers.
  @$pb.TagNumber(8)
  $core.bool get archived => $_getBF(7);
  @$pb.TagNumber(8)
  set archived($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasArchived() => $_has(7);
  @$pb.TagNumber(8)
  void clearArchived() => $_clearField(8);
}

class UpdateSubjectResponse extends $pb.GeneratedMessage {
  factory UpdateSubjectResponse({
    Subject? subject,
  }) {
    final result = UpdateSubjectResponse._();
    if (subject != null) result.subject = subject;
    return result;
  }

  UpdateSubjectResponse._();

  factory UpdateSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubjectResponse()..mergeFromBuffer(data, registry);
  factory UpdateSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateSubjectResponse.$_createMessage)
    ..aOM<Subject>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubjectResponse copyWith(
          void Function(UpdateSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSubjectResponse))
          as UpdateSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubjectResponse() / UpdateSubjectResponse.new instead')
  static UpdateSubjectResponse create() => UpdateSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubjectResponse._();
  @$core.override
  UpdateSubjectResponse createEmptyInstance() => UpdateSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubjectResponse>(
          UpdateSubjectResponse.$_createMessage);
  static UpdateSubjectResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Subject get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject(Subject value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  Subject ensureSubject() => $_ensure(0);
}

class DeleteSubjectRequest extends $pb.GeneratedMessage {
  factory DeleteSubjectRequest({
    $core.String? subjectId,
  }) {
    final result = DeleteSubjectRequest._();
    if (subjectId != null) result.subjectId = subjectId;
    return result;
  }

  DeleteSubjectRequest._();

  factory DeleteSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubjectRequest()..mergeFromBuffer(data, registry);
  factory DeleteSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'subjectId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubjectRequest copyWith(void Function(DeleteSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteSubjectRequest))
          as DeleteSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSubjectRequest() / DeleteSubjectRequest.new instead')
  static DeleteSubjectRequest create() => DeleteSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSubjectRequest._();
  @$core.override
  DeleteSubjectRequest createEmptyInstance() => DeleteSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSubjectRequest>(
          DeleteSubjectRequest.$_createMessage);
  static DeleteSubjectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get subjectId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subjectId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubjectId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubjectId() => $_clearField(1);
}

class DeleteSubjectResponse extends $pb.GeneratedMessage {
  factory DeleteSubjectResponse({
    $core.bool? archived,
    $core.int? removedEntryCount,
  }) {
    final result = DeleteSubjectResponse._();
    if (archived != null) result.archived = archived;
    if (removedEntryCount != null) result.removedEntryCount = removedEntryCount;
    return result;
  }

  DeleteSubjectResponse._();

  factory DeleteSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubjectResponse()..mergeFromBuffer(data, registry);
  factory DeleteSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteSubjectResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'archived')
    ..aI(2, _omitFieldNames ? '' : 'removedEntryCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubjectResponse copyWith(
          void Function(DeleteSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteSubjectResponse))
          as DeleteSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSubjectResponse() / DeleteSubjectResponse.new instead')
  static DeleteSubjectResponse create() => DeleteSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSubjectResponse._();
  @$core.override
  DeleteSubjectResponse createEmptyInstance() => DeleteSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSubjectResponse>(
          DeleteSubjectResponse.$_createMessage);
  static DeleteSubjectResponse? _defaultInstance;

  /// True when the subject is still used by sessions, exams or assignments
  /// and was archived instead of erased.
  @$pb.TagNumber(1)
  $core.bool get archived => $_getBF(0);
  @$pb.TagNumber(1)
  set archived($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasArchived() => $_has(0);
  @$pb.TagNumber(1)
  void clearArchived() => $_clearField(1);

  /// Classes removed from weekly grids.
  @$pb.TagNumber(2)
  $core.int get removedEntryCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set removedEntryCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRemovedEntryCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearRemovedEntryCount() => $_clearField(2);
}

class ListTermsRequest extends $pb.GeneratedMessage {
  factory ListTermsRequest() => ListTermsRequest._();

  ListTermsRequest._();

  factory ListTermsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTermsRequest()..mergeFromBuffer(data, registry);
  factory ListTermsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTermsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTermsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListTermsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTermsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTermsRequest copyWith(void Function(ListTermsRequest) updates) =>
      super.copyWith((message) => updates(message as ListTermsRequest))
          as ListTermsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListTermsRequest() / ListTermsRequest.new instead')
  static ListTermsRequest create() => ListTermsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListTermsRequest._();
  @$core.override
  ListTermsRequest createEmptyInstance() => ListTermsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTermsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListTermsRequest>(
          ListTermsRequest.$_createMessage);
  static ListTermsRequest? _defaultInstance;
}

class ListTermsResponse extends $pb.GeneratedMessage {
  factory ListTermsResponse({
    $core.Iterable<Term>? terms,
  }) {
    final result = ListTermsResponse._();
    if (terms != null) result.terms.addAll(terms);
    return result;
  }

  ListTermsResponse._();

  factory ListTermsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTermsResponse()..mergeFromBuffer(data, registry);
  factory ListTermsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTermsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTermsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListTermsResponse.$_createMessage)
    ..pPM<Term>(1, _omitFieldNames ? '' : 'terms',
        subBuilder: Term.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTermsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTermsResponse copyWith(void Function(ListTermsResponse) updates) =>
      super.copyWith((message) => updates(message as ListTermsResponse))
          as ListTermsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListTermsResponse() / ListTermsResponse.new instead')
  static ListTermsResponse create() => ListTermsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListTermsResponse._();
  @$core.override
  ListTermsResponse createEmptyInstance() => ListTermsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTermsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListTermsResponse>(
          ListTermsResponse.$_createMessage);
  static ListTermsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Term> get terms => $_getList(0);
}

class GetTermRequest extends $pb.GeneratedMessage {
  factory GetTermRequest({
    $core.String? termId,
  }) {
    final result = GetTermRequest._();
    if (termId != null) result.termId = termId;
    return result;
  }

  GetTermRequest._();

  factory GetTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTermRequest()..mergeFromBuffer(data, registry);
  factory GetTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTermRequest copyWith(void Function(GetTermRequest) updates) =>
      super.copyWith((message) => updates(message as GetTermRequest))
          as GetTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTermRequest() / GetTermRequest.new instead')
  static GetTermRequest create() => GetTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetTermRequest._();
  @$core.override
  GetTermRequest createEmptyInstance() => GetTermRequest._();
  @$core.pragma('dart2js:noInline')
  static GetTermRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTermRequest>(
          GetTermRequest.$_createMessage);
  static GetTermRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);
}

class GetTermResponse extends $pb.GeneratedMessage {
  factory GetTermResponse({
    Term? term,
    $core.Iterable<TimetableEntry>? entries,
    $core.Iterable<TimetableChange>? changes,
    $core.Iterable<DayOverride>? dayOverrides,
  }) {
    final result = GetTermResponse._();
    if (term != null) result.term = term;
    if (entries != null) result.entries.addAll(entries);
    if (changes != null) result.changes.addAll(changes);
    if (dayOverrides != null) result.dayOverrides.addAll(dayOverrides);
    return result;
  }

  GetTermResponse._();

  factory GetTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTermResponse()..mergeFromBuffer(data, registry);
  factory GetTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetTermResponse.$_createMessage)
    ..aOM<Term>(1, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..pPM<TimetableEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: TimetableEntry.$_createMessage)
    ..pPM<TimetableChange>(3, _omitFieldNames ? '' : 'changes',
        subBuilder: TimetableChange.$_createMessage)
    ..pPM<DayOverride>(4, _omitFieldNames ? '' : 'dayOverrides',
        subBuilder: DayOverride.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTermResponse copyWith(void Function(GetTermResponse) updates) =>
      super.copyWith((message) => updates(message as GetTermResponse))
          as GetTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTermResponse() / GetTermResponse.new instead')
  static GetTermResponse create() => GetTermResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetTermResponse._();
  @$core.override
  GetTermResponse createEmptyInstance() => GetTermResponse._();
  @$core.pragma('dart2js:noInline')
  static GetTermResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTermResponse>(
          GetTermResponse.$_createMessage);
  static GetTermResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Term get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(Term value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  Term ensureTerm() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<TimetableEntry> get entries => $_getList(1);

  /// By date.
  @$pb.TagNumber(3)
  $pb.PbList<TimetableChange> get changes => $_getList(2);

  /// By start date.
  @$pb.TagNumber(4)
  $pb.PbList<DayOverride> get dayOverrides => $_getList(3);
}

class CreateTermRequest extends $pb.GeneratedMessage {
  factory CreateTermRequest({
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    PeriodLayout? layout,
    $core.bool? alternatingWeeks,
    $core.String? weekADate,
    $core.bool? observePublicHolidays,
    TimetableAudience? audience,
    $core.Iterable<$core.String>? sharedWithUserIds,
    $core.bool? current,
  }) {
    final result = CreateTermRequest._();
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (layout != null) result.layout = layout;
    if (alternatingWeeks != null) result.alternatingWeeks = alternatingWeeks;
    if (weekADate != null) result.weekADate = weekADate;
    if (observePublicHolidays != null)
      result.observePublicHolidays = observePublicHolidays;
    if (audience != null) result.audience = audience;
    if (sharedWithUserIds != null)
      result.sharedWithUserIds.addAll(sharedWithUserIds);
    if (current != null) result.current = current;
    return result;
  }

  CreateTermRequest._();

  factory CreateTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTermRequest()..mergeFromBuffer(data, registry);
  factory CreateTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOS(3, _omitFieldNames ? '' : 'endDate')
    ..aOM<PeriodLayout>(4, _omitFieldNames ? '' : 'layout',
        subBuilder: PeriodLayout.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'alternatingWeeks')
    ..aOS(6, _omitFieldNames ? '' : 'weekADate')
    ..aOB(7, _omitFieldNames ? '' : 'observePublicHolidays')
    ..aE<TimetableAudience>(8, _omitFieldNames ? '' : 'audience',
        enumValues: TimetableAudience.values)
    ..pPS(9, _omitFieldNames ? '' : 'sharedWithUserIds')
    ..aOB(10, _omitFieldNames ? '' : 'current')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTermRequest copyWith(void Function(CreateTermRequest) updates) =>
      super.copyWith((message) => updates(message as CreateTermRequest))
          as CreateTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateTermRequest() / CreateTermRequest.new instead')
  static CreateTermRequest create() => CreateTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateTermRequest._();
  @$core.override
  CreateTermRequest createEmptyInstance() => CreateTermRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateTermRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateTermRequest>(
          CreateTermRequest.$_createMessage);
  static CreateTermRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get endDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set endDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndDate() => $_clearField(3);

  /// A preset, custom periods, or nothing (HIGH_SCHOOL_6, Monday to Friday).
  @$pb.TagNumber(4)
  PeriodLayout get layout => $_getN(3);
  @$pb.TagNumber(4)
  set layout(PeriodLayout value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLayout() => $_has(3);
  @$pb.TagNumber(4)
  void clearLayout() => $_clearField(4);
  @$pb.TagNumber(4)
  PeriodLayout ensureLayout() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.bool get alternatingWeeks => $_getBF(4);
  @$pb.TagNumber(5)
  set alternatingWeeks($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAlternatingWeeks() => $_has(4);
  @$pb.TagNumber(5)
  void clearAlternatingWeeks() => $_clearField(5);

  /// Required with `alternating_weeks`.
  @$pb.TagNumber(6)
  $core.String get weekADate => $_getSZ(5);
  @$pb.TagNumber(6)
  set weekADate($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasWeekADate() => $_has(5);
  @$pb.TagNumber(6)
  void clearWeekADate() => $_clearField(6);

  /// Default true.
  @$pb.TagNumber(7)
  $core.bool get observePublicHolidays => $_getBF(6);
  @$pb.TagNumber(7)
  set observePublicHolidays($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasObservePublicHolidays() => $_has(6);
  @$pb.TagNumber(7)
  void clearObservePublicHolidays() => $_clearField(7);

  /// Default NOBODY.
  @$pb.TagNumber(8)
  TimetableAudience get audience => $_getN(7);
  @$pb.TagNumber(8)
  set audience(TimetableAudience value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasAudience() => $_has(7);
  @$pb.TagNumber(8)
  void clearAudience() => $_clearField(8);

  /// The chosen friends of a CHOSEN audience (up to 200).
  @$pb.TagNumber(9)
  $pb.PbList<$core.String> get sharedWithUserIds => $_getList(8);

  /// Make it the current term (always true for the first term).
  @$pb.TagNumber(10)
  $core.bool get current => $_getBF(9);
  @$pb.TagNumber(10)
  set current($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCurrent() => $_has(9);
  @$pb.TagNumber(10)
  void clearCurrent() => $_clearField(10);
}

class CreateTermResponse extends $pb.GeneratedMessage {
  factory CreateTermResponse({
    Term? term,
  }) {
    final result = CreateTermResponse._();
    if (term != null) result.term = term;
    return result;
  }

  CreateTermResponse._();

  factory CreateTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTermResponse()..mergeFromBuffer(data, registry);
  factory CreateTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateTermResponse.$_createMessage)
    ..aOM<Term>(1, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTermResponse copyWith(void Function(CreateTermResponse) updates) =>
      super.copyWith((message) => updates(message as CreateTermResponse))
          as CreateTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateTermResponse() / CreateTermResponse.new instead')
  static CreateTermResponse create() => CreateTermResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateTermResponse._();
  @$core.override
  CreateTermResponse createEmptyInstance() => CreateTermResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateTermResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateTermResponse>(
          CreateTermResponse.$_createMessage);
  static CreateTermResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Term get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(Term value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  Term ensureTerm() => $_ensure(0);
}

/// Wrapper so "replace the list" can be told from "leave it alone".
class UserIdList extends $pb.GeneratedMessage {
  factory UserIdList({
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = UserIdList._();
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  UserIdList._();

  factory UserIdList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserIdList()..mergeFromBuffer(data, registry);
  factory UserIdList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserIdList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UserIdList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UserIdList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserIdList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserIdList copyWith(void Function(UserIdList) updates) =>
      super.copyWith((message) => updates(message as UserIdList)) as UserIdList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UserIdList() / UserIdList.new instead')
  static UserIdList create() => UserIdList._();
  static $pb.GeneratedMessage $_createMessage() => UserIdList._();
  @$core.override
  UserIdList createEmptyInstance() => UserIdList._();
  @$core.pragma('dart2js:noInline')
  static UserIdList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UserIdList>(UserIdList.$_createMessage);
  static UserIdList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get userIds => $_getList(0);
}

class UpdateTermRequest extends $pb.GeneratedMessage {
  factory UpdateTermRequest({
    $core.String? termId,
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    PeriodLayout? layout,
    $core.bool? alternatingWeeks,
    $core.String? weekADate,
    $core.bool? observePublicHolidays,
    TimetableAudience? audience,
    UserIdList? sharedWith,
    $core.bool? current,
  }) {
    final result = UpdateTermRequest._();
    if (termId != null) result.termId = termId;
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (layout != null) result.layout = layout;
    if (alternatingWeeks != null) result.alternatingWeeks = alternatingWeeks;
    if (weekADate != null) result.weekADate = weekADate;
    if (observePublicHolidays != null)
      result.observePublicHolidays = observePublicHolidays;
    if (audience != null) result.audience = audience;
    if (sharedWith != null) result.sharedWith = sharedWith;
    if (current != null) result.current = current;
    return result;
  }

  UpdateTermRequest._();

  factory UpdateTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateTermRequest()..mergeFromBuffer(data, registry);
  factory UpdateTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'startDate')
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aOM<PeriodLayout>(5, _omitFieldNames ? '' : 'layout',
        subBuilder: PeriodLayout.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'alternatingWeeks')
    ..aOS(7, _omitFieldNames ? '' : 'weekADate')
    ..aOB(8, _omitFieldNames ? '' : 'observePublicHolidays')
    ..aE<TimetableAudience>(9, _omitFieldNames ? '' : 'audience',
        enumValues: TimetableAudience.values)
    ..aOM<UserIdList>(10, _omitFieldNames ? '' : 'sharedWith',
        subBuilder: UserIdList.$_createMessage)
    ..aOB(11, _omitFieldNames ? '' : 'current')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateTermRequest copyWith(void Function(UpdateTermRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateTermRequest))
          as UpdateTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateTermRequest() / UpdateTermRequest.new instead')
  static UpdateTermRequest create() => UpdateTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateTermRequest._();
  @$core.override
  UpdateTermRequest createEmptyInstance() => UpdateTermRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateTermRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateTermRequest>(
          UpdateTermRequest.$_createMessage);
  static UpdateTermRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get startDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set startDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  /// Replaces the layout when set.
  @$pb.TagNumber(5)
  PeriodLayout get layout => $_getN(4);
  @$pb.TagNumber(5)
  set layout(PeriodLayout value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLayout() => $_has(4);
  @$pb.TagNumber(5)
  void clearLayout() => $_clearField(5);
  @$pb.TagNumber(5)
  PeriodLayout ensureLayout() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.bool get alternatingWeeks => $_getBF(5);
  @$pb.TagNumber(6)
  set alternatingWeeks($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAlternatingWeeks() => $_has(5);
  @$pb.TagNumber(6)
  void clearAlternatingWeeks() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get weekADate => $_getSZ(6);
  @$pb.TagNumber(7)
  set weekADate($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWeekADate() => $_has(6);
  @$pb.TagNumber(7)
  void clearWeekADate() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get observePublicHolidays => $_getBF(7);
  @$pb.TagNumber(8)
  set observePublicHolidays($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasObservePublicHolidays() => $_has(7);
  @$pb.TagNumber(8)
  void clearObservePublicHolidays() => $_clearField(8);

  /// Unset (UNSPECIFIED) keeps the audience.
  @$pb.TagNumber(9)
  TimetableAudience get audience => $_getN(8);
  @$pb.TagNumber(9)
  set audience(TimetableAudience value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasAudience() => $_has(8);
  @$pb.TagNumber(9)
  void clearAudience() => $_clearField(9);

  /// Replaces the chosen friends when set.
  @$pb.TagNumber(10)
  UserIdList get sharedWith => $_getN(9);
  @$pb.TagNumber(10)
  set sharedWith(UserIdList value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasSharedWith() => $_has(9);
  @$pb.TagNumber(10)
  void clearSharedWith() => $_clearField(10);
  @$pb.TagNumber(10)
  UserIdList ensureSharedWith() => $_ensure(9);

  /// True makes this the current term. A term stops being current only when
  /// another one becomes current.
  @$pb.TagNumber(11)
  $core.bool get current => $_getBF(10);
  @$pb.TagNumber(11)
  set current($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasCurrent() => $_has(10);
  @$pb.TagNumber(11)
  void clearCurrent() => $_clearField(11);
}

class UpdateTermResponse extends $pb.GeneratedMessage {
  factory UpdateTermResponse({
    Term? term,
    $core.int? removedEntryCount,
  }) {
    final result = UpdateTermResponse._();
    if (term != null) result.term = term;
    if (removedEntryCount != null) result.removedEntryCount = removedEntryCount;
    return result;
  }

  UpdateTermResponse._();

  factory UpdateTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateTermResponse()..mergeFromBuffer(data, registry);
  factory UpdateTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateTermResponse.$_createMessage)
    ..aOM<Term>(1, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'removedEntryCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateTermResponse copyWith(void Function(UpdateTermResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateTermResponse))
          as UpdateTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateTermResponse() / UpdateTermResponse.new instead')
  static UpdateTermResponse create() => UpdateTermResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateTermResponse._();
  @$core.override
  UpdateTermResponse createEmptyInstance() => UpdateTermResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateTermResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateTermResponse>(
          UpdateTermResponse.$_createMessage);
  static UpdateTermResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Term get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(Term value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  Term ensureTerm() => $_ensure(0);

  /// Classes removed because the new layout has no slot for them.
  @$pb.TagNumber(2)
  $core.int get removedEntryCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set removedEntryCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRemovedEntryCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearRemovedEntryCount() => $_clearField(2);
}

class DeleteTermRequest extends $pb.GeneratedMessage {
  factory DeleteTermRequest({
    $core.String? termId,
  }) {
    final result = DeleteTermRequest._();
    if (termId != null) result.termId = termId;
    return result;
  }

  DeleteTermRequest._();

  factory DeleteTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTermRequest()..mergeFromBuffer(data, registry);
  factory DeleteTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTermRequest copyWith(void Function(DeleteTermRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteTermRequest))
          as DeleteTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteTermRequest() / DeleteTermRequest.new instead')
  static DeleteTermRequest create() => DeleteTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteTermRequest._();
  @$core.override
  DeleteTermRequest createEmptyInstance() => DeleteTermRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteTermRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteTermRequest>(
          DeleteTermRequest.$_createMessage);
  static DeleteTermRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);
}

class DeleteTermResponse extends $pb.GeneratedMessage {
  factory DeleteTermResponse() => DeleteTermResponse._();

  DeleteTermResponse._();

  factory DeleteTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTermResponse()..mergeFromBuffer(data, registry);
  factory DeleteTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTermResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTermResponse copyWith(void Function(DeleteTermResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteTermResponse))
          as DeleteTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteTermResponse() / DeleteTermResponse.new instead')
  static DeleteTermResponse create() => DeleteTermResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteTermResponse._();
  @$core.override
  DeleteTermResponse createEmptyInstance() => DeleteTermResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteTermResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteTermResponse>(
          DeleteTermResponse.$_createMessage);
  static DeleteTermResponse? _defaultInstance;
}

/// A class to put into a slot.
class TimetableEntryInput extends $pb.GeneratedMessage {
  factory TimetableEntryInput({
    Weekday? weekday,
    $core.int? period,
    WeekPattern? weekPattern,
    $core.String? subjectId,
    $core.String? teacher,
    $core.String? room,
    $core.String? color,
    $core.String? memo,
  }) {
    final result = TimetableEntryInput._();
    if (weekday != null) result.weekday = weekday;
    if (period != null) result.period = period;
    if (weekPattern != null) result.weekPattern = weekPattern;
    if (subjectId != null) result.subjectId = subjectId;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (color != null) result.color = color;
    if (memo != null) result.memo = memo;
    return result;
  }

  TimetableEntryInput._();

  factory TimetableEntryInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableEntryInput()..mergeFromBuffer(data, registry);
  factory TimetableEntryInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimetableEntryInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimetableEntryInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: TimetableEntryInput.$_createMessage)
    ..aE<Weekday>(1, _omitFieldNames ? '' : 'weekday',
        enumValues: Weekday.values)
    ..aI(2, _omitFieldNames ? '' : 'period')
    ..aE<WeekPattern>(3, _omitFieldNames ? '' : 'weekPattern',
        enumValues: WeekPattern.values)
    ..aOS(4, _omitFieldNames ? '' : 'subjectId')
    ..aOS(5, _omitFieldNames ? '' : 'teacher')
    ..aOS(6, _omitFieldNames ? '' : 'room')
    ..aOS(7, _omitFieldNames ? '' : 'color')
    ..aOS(8, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableEntryInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimetableEntryInput copyWith(void Function(TimetableEntryInput) updates) =>
      super.copyWith((message) => updates(message as TimetableEntryInput))
          as TimetableEntryInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use TimetableEntryInput() / TimetableEntryInput.new instead')
  static TimetableEntryInput create() => TimetableEntryInput._();
  static $pb.GeneratedMessage $_createMessage() => TimetableEntryInput._();
  @$core.override
  TimetableEntryInput createEmptyInstance() => TimetableEntryInput._();
  @$core.pragma('dart2js:noInline')
  static TimetableEntryInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TimetableEntryInput>(
          TimetableEntryInput.$_createMessage);
  static TimetableEntryInput? _defaultInstance;

  @$pb.TagNumber(1)
  Weekday get weekday => $_getN(0);
  @$pb.TagNumber(1)
  set weekday(Weekday value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWeekday() => $_has(0);
  @$pb.TagNumber(1)
  void clearWeekday() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get period => $_getIZ(1);
  @$pb.TagNumber(2)
  set period($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPeriod() => $_has(1);
  @$pb.TagNumber(2)
  void clearPeriod() => $_clearField(2);

  /// EVERY when unset.
  @$pb.TagNumber(3)
  WeekPattern get weekPattern => $_getN(2);
  @$pb.TagNumber(3)
  set weekPattern(WeekPattern value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasWeekPattern() => $_has(2);
  @$pb.TagNumber(3)
  void clearWeekPattern() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get subjectId => $_getSZ(3);
  @$pb.TagNumber(4)
  set subjectId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubjectId() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubjectId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get teacher => $_getSZ(4);
  @$pb.TagNumber(5)
  set teacher($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTeacher() => $_has(4);
  @$pb.TagNumber(5)
  void clearTeacher() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get room => $_getSZ(5);
  @$pb.TagNumber(6)
  set room($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRoom() => $_has(5);
  @$pb.TagNumber(6)
  void clearRoom() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get color => $_getSZ(6);
  @$pb.TagNumber(7)
  set color($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasColor() => $_has(6);
  @$pb.TagNumber(7)
  void clearColor() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get memo => $_getSZ(7);
  @$pb.TagNumber(8)
  set memo($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMemo() => $_has(7);
  @$pb.TagNumber(8)
  void clearMemo() => $_clearField(8);
}

class PutTimetableEntriesRequest extends $pb.GeneratedMessage {
  factory PutTimetableEntriesRequest({
    $core.String? termId,
    $core.Iterable<TimetableEntryInput>? entries,
  }) {
    final result = PutTimetableEntriesRequest._();
    if (termId != null) result.termId = termId;
    if (entries != null) result.entries.addAll(entries);
    return result;
  }

  PutTimetableEntriesRequest._();

  factory PutTimetableEntriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutTimetableEntriesRequest()..mergeFromBuffer(data, registry);
  factory PutTimetableEntriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutTimetableEntriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PutTimetableEntriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PutTimetableEntriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..pPM<TimetableEntryInput>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: TimetableEntryInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutTimetableEntriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutTimetableEntriesRequest copyWith(
          void Function(PutTimetableEntriesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as PutTimetableEntriesRequest))
          as PutTimetableEntriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PutTimetableEntriesRequest() / PutTimetableEntriesRequest.new instead')
  static PutTimetableEntriesRequest create() => PutTimetableEntriesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      PutTimetableEntriesRequest._();
  @$core.override
  PutTimetableEntriesRequest createEmptyInstance() =>
      PutTimetableEntriesRequest._();
  @$core.pragma('dart2js:noInline')
  static PutTimetableEntriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PutTimetableEntriesRequest>(
          PutTimetableEntriesRequest.$_createMessage);
  static PutTimetableEntriesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);

  /// No two classes for the same slot and week.
  @$pb.TagNumber(2)
  $pb.PbList<TimetableEntryInput> get entries => $_getList(1);
}

class PutTimetableEntriesResponse extends $pb.GeneratedMessage {
  factory PutTimetableEntriesResponse({
    $core.Iterable<TimetableEntry>? entries,
    $core.Iterable<$core.String>? replacedEntryIds,
  }) {
    final result = PutTimetableEntriesResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (replacedEntryIds != null)
      result.replacedEntryIds.addAll(replacedEntryIds);
    return result;
  }

  PutTimetableEntriesResponse._();

  factory PutTimetableEntriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutTimetableEntriesResponse()..mergeFromBuffer(data, registry);
  factory PutTimetableEntriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutTimetableEntriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PutTimetableEntriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PutTimetableEntriesResponse.$_createMessage)
    ..pPM<TimetableEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimetableEntry.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'replacedEntryIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutTimetableEntriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutTimetableEntriesResponse copyWith(
          void Function(PutTimetableEntriesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as PutTimetableEntriesResponse))
          as PutTimetableEntriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PutTimetableEntriesResponse() / PutTimetableEntriesResponse.new instead')
  static PutTimetableEntriesResponse create() =>
      PutTimetableEntriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      PutTimetableEntriesResponse._();
  @$core.override
  PutTimetableEntriesResponse createEmptyInstance() =>
      PutTimetableEntriesResponse._();
  @$core.pragma('dart2js:noInline')
  static PutTimetableEntriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PutTimetableEntriesResponse>(
          PutTimetableEntriesResponse.$_createMessage);
  static PutTimetableEntriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimetableEntry> get entries => $_getList(0);

  /// Entries that were in the way and are gone now.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get replacedEntryIds => $_getList(1);
}

class DeleteTimetableEntriesRequest extends $pb.GeneratedMessage {
  factory DeleteTimetableEntriesRequest({
    $core.String? termId,
    $core.Iterable<$core.String>? entryIds,
  }) {
    final result = DeleteTimetableEntriesRequest._();
    if (termId != null) result.termId = termId;
    if (entryIds != null) result.entryIds.addAll(entryIds);
    return result;
  }

  DeleteTimetableEntriesRequest._();

  factory DeleteTimetableEntriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableEntriesRequest()..mergeFromBuffer(data, registry);
  factory DeleteTimetableEntriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableEntriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTimetableEntriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTimetableEntriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..pPS(2, _omitFieldNames ? '' : 'entryIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableEntriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableEntriesRequest copyWith(
          void Function(DeleteTimetableEntriesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteTimetableEntriesRequest))
          as DeleteTimetableEntriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteTimetableEntriesRequest() / DeleteTimetableEntriesRequest.new instead')
  static DeleteTimetableEntriesRequest create() =>
      DeleteTimetableEntriesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteTimetableEntriesRequest._();
  @$core.override
  DeleteTimetableEntriesRequest createEmptyInstance() =>
      DeleteTimetableEntriesRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteTimetableEntriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteTimetableEntriesRequest>(
          DeleteTimetableEntriesRequest.$_createMessage);
  static DeleteTimetableEntriesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get entryIds => $_getList(1);
}

class DeleteTimetableEntriesResponse extends $pb.GeneratedMessage {
  factory DeleteTimetableEntriesResponse({
    $core.int? deletedCount,
  }) {
    final result = DeleteTimetableEntriesResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    return result;
  }

  DeleteTimetableEntriesResponse._();

  factory DeleteTimetableEntriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableEntriesResponse()..mergeFromBuffer(data, registry);
  factory DeleteTimetableEntriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableEntriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTimetableEntriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTimetableEntriesResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableEntriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableEntriesResponse copyWith(
          void Function(DeleteTimetableEntriesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteTimetableEntriesResponse))
          as DeleteTimetableEntriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteTimetableEntriesResponse() / DeleteTimetableEntriesResponse.new instead')
  static DeleteTimetableEntriesResponse create() =>
      DeleteTimetableEntriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteTimetableEntriesResponse._();
  @$core.override
  DeleteTimetableEntriesResponse createEmptyInstance() =>
      DeleteTimetableEntriesResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteTimetableEntriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteTimetableEntriesResponse>(
          DeleteTimetableEntriesResponse.$_createMessage);
  static DeleteTimetableEntriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);
}

class CreateTimetableChangeRequest extends $pb.GeneratedMessage {
  factory CreateTimetableChangeRequest({
    $core.String? termId,
    $core.String? date,
    $core.int? period,
    ChangeKind? kind,
    $core.String? subjectId,
    $core.String? teacher,
    $core.String? room,
    $core.String? memo,
    $core.String? toDate,
    $core.int? toPeriod,
  }) {
    final result = CreateTimetableChangeRequest._();
    if (termId != null) result.termId = termId;
    if (date != null) result.date = date;
    if (period != null) result.period = period;
    if (kind != null) result.kind = kind;
    if (subjectId != null) result.subjectId = subjectId;
    if (teacher != null) result.teacher = teacher;
    if (room != null) result.room = room;
    if (memo != null) result.memo = memo;
    if (toDate != null) result.toDate = toDate;
    if (toPeriod != null) result.toPeriod = toPeriod;
    return result;
  }

  CreateTimetableChangeRequest._();

  factory CreateTimetableChangeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTimetableChangeRequest()..mergeFromBuffer(data, registry);
  factory CreateTimetableChangeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTimetableChangeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTimetableChangeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateTimetableChangeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..aOS(2, _omitFieldNames ? '' : 'date')
    ..aI(3, _omitFieldNames ? '' : 'period')
    ..aE<ChangeKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: ChangeKind.values)
    ..aOS(5, _omitFieldNames ? '' : 'subjectId')
    ..aOS(6, _omitFieldNames ? '' : 'teacher')
    ..aOS(7, _omitFieldNames ? '' : 'room')
    ..aOS(8, _omitFieldNames ? '' : 'memo')
    ..aOS(9, _omitFieldNames ? '' : 'toDate')
    ..aI(10, _omitFieldNames ? '' : 'toPeriod')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTimetableChangeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTimetableChangeRequest copyWith(
          void Function(CreateTimetableChangeRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CreateTimetableChangeRequest))
          as CreateTimetableChangeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateTimetableChangeRequest() / CreateTimetableChangeRequest.new instead')
  static CreateTimetableChangeRequest create() =>
      CreateTimetableChangeRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreateTimetableChangeRequest._();
  @$core.override
  CreateTimetableChangeRequest createEmptyInstance() =>
      CreateTimetableChangeRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateTimetableChangeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateTimetableChangeRequest>(
          CreateTimetableChangeRequest.$_createMessage);
  static CreateTimetableChangeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get date => $_getSZ(1);
  @$pb.TagNumber(2)
  set date($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get period => $_getIZ(2);
  @$pb.TagNumber(3)
  set period($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPeriod() => $_has(2);
  @$pb.TagNumber(3)
  void clearPeriod() => $_clearField(3);

  @$pb.TagNumber(4)
  ChangeKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(ChangeKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  /// REPLACED (optional) / EXTRA (required).
  @$pb.TagNumber(5)
  $core.String get subjectId => $_getSZ(4);
  @$pb.TagNumber(5)
  set subjectId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSubjectId() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubjectId() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get teacher => $_getSZ(5);
  @$pb.TagNumber(6)
  set teacher($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTeacher() => $_has(5);
  @$pb.TagNumber(6)
  void clearTeacher() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get room => $_getSZ(6);
  @$pb.TagNumber(7)
  set room($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRoom() => $_has(6);
  @$pb.TagNumber(7)
  void clearRoom() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get memo => $_getSZ(7);
  @$pb.TagNumber(8)
  set memo($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMemo() => $_has(7);
  @$pb.TagNumber(8)
  void clearMemo() => $_clearField(8);

  /// MOVED: the new slot, inside the term.
  @$pb.TagNumber(9)
  $core.String get toDate => $_getSZ(8);
  @$pb.TagNumber(9)
  set toDate($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasToDate() => $_has(8);
  @$pb.TagNumber(9)
  void clearToDate() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get toPeriod => $_getIZ(9);
  @$pb.TagNumber(10)
  set toPeriod($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasToPeriod() => $_has(9);
  @$pb.TagNumber(10)
  void clearToPeriod() => $_clearField(10);
}

class CreateTimetableChangeResponse extends $pb.GeneratedMessage {
  factory CreateTimetableChangeResponse({
    TimetableChange? change,
  }) {
    final result = CreateTimetableChangeResponse._();
    if (change != null) result.change = change;
    return result;
  }

  CreateTimetableChangeResponse._();

  factory CreateTimetableChangeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTimetableChangeResponse()..mergeFromBuffer(data, registry);
  factory CreateTimetableChangeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTimetableChangeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTimetableChangeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateTimetableChangeResponse.$_createMessage)
    ..aOM<TimetableChange>(1, _omitFieldNames ? '' : 'change',
        subBuilder: TimetableChange.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTimetableChangeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTimetableChangeResponse copyWith(
          void Function(CreateTimetableChangeResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CreateTimetableChangeResponse))
          as CreateTimetableChangeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateTimetableChangeResponse() / CreateTimetableChangeResponse.new instead')
  static CreateTimetableChangeResponse create() =>
      CreateTimetableChangeResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreateTimetableChangeResponse._();
  @$core.override
  CreateTimetableChangeResponse createEmptyInstance() =>
      CreateTimetableChangeResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateTimetableChangeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateTimetableChangeResponse>(
          CreateTimetableChangeResponse.$_createMessage);
  static CreateTimetableChangeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  TimetableChange get change => $_getN(0);
  @$pb.TagNumber(1)
  set change(TimetableChange value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChange() => $_has(0);
  @$pb.TagNumber(1)
  void clearChange() => $_clearField(1);
  @$pb.TagNumber(1)
  TimetableChange ensureChange() => $_ensure(0);
}

class DeleteTimetableChangeRequest extends $pb.GeneratedMessage {
  factory DeleteTimetableChangeRequest({
    $core.String? changeId,
  }) {
    final result = DeleteTimetableChangeRequest._();
    if (changeId != null) result.changeId = changeId;
    return result;
  }

  DeleteTimetableChangeRequest._();

  factory DeleteTimetableChangeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableChangeRequest()..mergeFromBuffer(data, registry);
  factory DeleteTimetableChangeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableChangeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTimetableChangeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTimetableChangeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'changeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableChangeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableChangeRequest copyWith(
          void Function(DeleteTimetableChangeRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteTimetableChangeRequest))
          as DeleteTimetableChangeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteTimetableChangeRequest() / DeleteTimetableChangeRequest.new instead')
  static DeleteTimetableChangeRequest create() =>
      DeleteTimetableChangeRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteTimetableChangeRequest._();
  @$core.override
  DeleteTimetableChangeRequest createEmptyInstance() =>
      DeleteTimetableChangeRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteTimetableChangeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteTimetableChangeRequest>(
          DeleteTimetableChangeRequest.$_createMessage);
  static DeleteTimetableChangeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get changeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set changeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChangeId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChangeId() => $_clearField(1);
}

class DeleteTimetableChangeResponse extends $pb.GeneratedMessage {
  factory DeleteTimetableChangeResponse() => DeleteTimetableChangeResponse._();

  DeleteTimetableChangeResponse._();

  factory DeleteTimetableChangeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableChangeResponse()..mergeFromBuffer(data, registry);
  factory DeleteTimetableChangeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteTimetableChangeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteTimetableChangeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteTimetableChangeResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableChangeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteTimetableChangeResponse copyWith(
          void Function(DeleteTimetableChangeResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteTimetableChangeResponse))
          as DeleteTimetableChangeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteTimetableChangeResponse() / DeleteTimetableChangeResponse.new instead')
  static DeleteTimetableChangeResponse create() =>
      DeleteTimetableChangeResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteTimetableChangeResponse._();
  @$core.override
  DeleteTimetableChangeResponse createEmptyInstance() =>
      DeleteTimetableChangeResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteTimetableChangeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteTimetableChangeResponse>(
          DeleteTimetableChangeResponse.$_createMessage);
  static DeleteTimetableChangeResponse? _defaultInstance;
}

class CreateDayOverrideRequest extends $pb.GeneratedMessage {
  factory CreateDayOverrideRequest({
    $core.String? termId,
    $core.String? startDate,
    $core.String? endDate,
    DayOverrideKind? kind,
    $core.String? name,
    Weekday? followsWeekday,
    WeekPattern? weekPattern,
  }) {
    final result = CreateDayOverrideRequest._();
    if (termId != null) result.termId = termId;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (followsWeekday != null) result.followsWeekday = followsWeekday;
    if (weekPattern != null) result.weekPattern = weekPattern;
    return result;
  }

  CreateDayOverrideRequest._();

  factory CreateDayOverrideRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateDayOverrideRequest()..mergeFromBuffer(data, registry);
  factory CreateDayOverrideRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateDayOverrideRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateDayOverrideRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateDayOverrideRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'termId')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOS(3, _omitFieldNames ? '' : 'endDate')
    ..aE<DayOverrideKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: DayOverrideKind.values)
    ..aOS(5, _omitFieldNames ? '' : 'name')
    ..aE<Weekday>(6, _omitFieldNames ? '' : 'followsWeekday',
        enumValues: Weekday.values)
    ..aE<WeekPattern>(7, _omitFieldNames ? '' : 'weekPattern',
        enumValues: WeekPattern.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateDayOverrideRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateDayOverrideRequest copyWith(
          void Function(CreateDayOverrideRequest) updates) =>
      super.copyWith((message) => updates(message as CreateDayOverrideRequest))
          as CreateDayOverrideRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateDayOverrideRequest() / CreateDayOverrideRequest.new instead')
  static CreateDayOverrideRequest create() => CreateDayOverrideRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateDayOverrideRequest._();
  @$core.override
  CreateDayOverrideRequest createEmptyInstance() =>
      CreateDayOverrideRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateDayOverrideRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateDayOverrideRequest>(
          CreateDayOverrideRequest.$_createMessage);
  static CreateDayOverrideRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get termId => $_getSZ(0);
  @$pb.TagNumber(1)
  set termId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTermId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTermId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  /// The start date when empty.
  @$pb.TagNumber(3)
  $core.String get endDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set endDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndDate() => $_clearField(3);

  @$pb.TagNumber(4)
  DayOverrideKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(DayOverrideKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get name => $_getSZ(4);
  @$pb.TagNumber(5)
  set name($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasName() => $_has(4);
  @$pb.TagNumber(5)
  void clearName() => $_clearField(5);

  @$pb.TagNumber(6)
  Weekday get followsWeekday => $_getN(5);
  @$pb.TagNumber(6)
  set followsWeekday(Weekday value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasFollowsWeekday() => $_has(5);
  @$pb.TagNumber(6)
  void clearFollowsWeekday() => $_clearField(6);

  @$pb.TagNumber(7)
  WeekPattern get weekPattern => $_getN(6);
  @$pb.TagNumber(7)
  set weekPattern(WeekPattern value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasWeekPattern() => $_has(6);
  @$pb.TagNumber(7)
  void clearWeekPattern() => $_clearField(7);
}

class CreateDayOverrideResponse extends $pb.GeneratedMessage {
  factory CreateDayOverrideResponse({
    DayOverride? dayOverride,
  }) {
    final result = CreateDayOverrideResponse._();
    if (dayOverride != null) result.dayOverride = dayOverride;
    return result;
  }

  CreateDayOverrideResponse._();

  factory CreateDayOverrideResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateDayOverrideResponse()..mergeFromBuffer(data, registry);
  factory CreateDayOverrideResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateDayOverrideResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateDayOverrideResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateDayOverrideResponse.$_createMessage)
    ..aOM<DayOverride>(1, _omitFieldNames ? '' : 'dayOverride',
        subBuilder: DayOverride.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateDayOverrideResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateDayOverrideResponse copyWith(
          void Function(CreateDayOverrideResponse) updates) =>
      super.copyWith((message) => updates(message as CreateDayOverrideResponse))
          as CreateDayOverrideResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateDayOverrideResponse() / CreateDayOverrideResponse.new instead')
  static CreateDayOverrideResponse create() => CreateDayOverrideResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreateDayOverrideResponse._();
  @$core.override
  CreateDayOverrideResponse createEmptyInstance() =>
      CreateDayOverrideResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateDayOverrideResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateDayOverrideResponse>(
          CreateDayOverrideResponse.$_createMessage);
  static CreateDayOverrideResponse? _defaultInstance;

  @$pb.TagNumber(1)
  DayOverride get dayOverride => $_getN(0);
  @$pb.TagNumber(1)
  set dayOverride(DayOverride value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDayOverride() => $_has(0);
  @$pb.TagNumber(1)
  void clearDayOverride() => $_clearField(1);
  @$pb.TagNumber(1)
  DayOverride ensureDayOverride() => $_ensure(0);
}

class DeleteDayOverrideRequest extends $pb.GeneratedMessage {
  factory DeleteDayOverrideRequest({
    $core.String? dayOverrideId,
  }) {
    final result = DeleteDayOverrideRequest._();
    if (dayOverrideId != null) result.dayOverrideId = dayOverrideId;
    return result;
  }

  DeleteDayOverrideRequest._();

  factory DeleteDayOverrideRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDayOverrideRequest()..mergeFromBuffer(data, registry);
  factory DeleteDayOverrideRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDayOverrideRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDayOverrideRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteDayOverrideRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'dayOverrideId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDayOverrideRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDayOverrideRequest copyWith(
          void Function(DeleteDayOverrideRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteDayOverrideRequest))
          as DeleteDayOverrideRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteDayOverrideRequest() / DeleteDayOverrideRequest.new instead')
  static DeleteDayOverrideRequest create() => DeleteDayOverrideRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteDayOverrideRequest._();
  @$core.override
  DeleteDayOverrideRequest createEmptyInstance() =>
      DeleteDayOverrideRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteDayOverrideRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDayOverrideRequest>(
          DeleteDayOverrideRequest.$_createMessage);
  static DeleteDayOverrideRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get dayOverrideId => $_getSZ(0);
  @$pb.TagNumber(1)
  set dayOverrideId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDayOverrideId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDayOverrideId() => $_clearField(1);
}

class DeleteDayOverrideResponse extends $pb.GeneratedMessage {
  factory DeleteDayOverrideResponse() => DeleteDayOverrideResponse._();

  DeleteDayOverrideResponse._();

  factory DeleteDayOverrideResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDayOverrideResponse()..mergeFromBuffer(data, registry);
  factory DeleteDayOverrideResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDayOverrideResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDayOverrideResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteDayOverrideResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDayOverrideResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDayOverrideResponse copyWith(
          void Function(DeleteDayOverrideResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteDayOverrideResponse))
          as DeleteDayOverrideResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteDayOverrideResponse() / DeleteDayOverrideResponse.new instead')
  static DeleteDayOverrideResponse create() => DeleteDayOverrideResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteDayOverrideResponse._();
  @$core.override
  DeleteDayOverrideResponse createEmptyInstance() =>
      DeleteDayOverrideResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteDayOverrideResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDayOverrideResponse>(
          DeleteDayOverrideResponse.$_createMessage);
  static DeleteDayOverrideResponse? _defaultInstance;
}

class GetDayRequest extends $pb.GeneratedMessage {
  factory GetDayRequest({
    $core.String? date,
    $core.String? userId,
  }) {
    final result = GetDayRequest._();
    if (date != null) result.date = date;
    if (userId != null) result.userId = userId;
    return result;
  }

  GetDayRequest._();

  factory GetDayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayRequest()..mergeFromBuffer(data, registry);
  factory GetDayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDayRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetDayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayRequest copyWith(void Function(GetDayRequest) updates) =>
      super.copyWith((message) => updates(message as GetDayRequest))
          as GetDayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDayRequest() / GetDayRequest.new instead')
  static GetDayRequest create() => GetDayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDayRequest._();
  @$core.override
  GetDayRequest createEmptyInstance() => GetDayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDayRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDayRequest>(
          GetDayRequest.$_createMessage);
  static GetDayRequest? _defaultInstance;

  /// Today when empty.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  /// A friend; the caller when empty.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class GetDayResponse extends $pb.GeneratedMessage {
  factory GetDayResponse({
    TimetableDay? day,
  }) {
    final result = GetDayResponse._();
    if (day != null) result.day = day;
    return result;
  }

  GetDayResponse._();

  factory GetDayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayResponse()..mergeFromBuffer(data, registry);
  factory GetDayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDayResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetDayResponse.$_createMessage)
    ..aOM<TimetableDay>(1, _omitFieldNames ? '' : 'day',
        subBuilder: TimetableDay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayResponse copyWith(void Function(GetDayResponse) updates) =>
      super.copyWith((message) => updates(message as GetDayResponse))
          as GetDayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDayResponse() / GetDayResponse.new instead')
  static GetDayResponse create() => GetDayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDayResponse._();
  @$core.override
  GetDayResponse createEmptyInstance() => GetDayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDayResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDayResponse>(
          GetDayResponse.$_createMessage);
  static GetDayResponse? _defaultInstance;

  @$pb.TagNumber(1)
  TimetableDay get day => $_getN(0);
  @$pb.TagNumber(1)
  set day(TimetableDay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDay() => $_has(0);
  @$pb.TagNumber(1)
  void clearDay() => $_clearField(1);
  @$pb.TagNumber(1)
  TimetableDay ensureDay() => $_ensure(0);
}

class ListDaysRequest extends $pb.GeneratedMessage {
  factory ListDaysRequest({
    $core.String? startDate,
    $core.String? endDate,
    $core.String? userId,
  }) {
    final result = ListDaysRequest._();
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (userId != null) result.userId = userId;
    return result;
  }

  ListDaysRequest._();

  factory ListDaysRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDaysRequest()..mergeFromBuffer(data, registry);
  factory ListDaysRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDaysRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDaysRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListDaysRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..aOS(3, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDaysRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDaysRequest copyWith(void Function(ListDaysRequest) updates) =>
      super.copyWith((message) => updates(message as ListDaysRequest))
          as ListDaysRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListDaysRequest() / ListDaysRequest.new instead')
  static ListDaysRequest create() => ListDaysRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDaysRequest._();
  @$core.override
  ListDaysRequest createEmptyInstance() => ListDaysRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDaysRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListDaysRequest>(
          ListDaysRequest.$_createMessage);
  static ListDaysRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  /// Inclusive; at most 62 days after the start.
  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);

  /// A friend; the caller when empty.
  @$pb.TagNumber(3)
  $core.String get userId => $_getSZ(2);
  @$pb.TagNumber(3)
  set userId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearUserId() => $_clearField(3);
}

class ListDaysResponse extends $pb.GeneratedMessage {
  factory ListDaysResponse({
    $core.Iterable<TimetableDay>? days,
  }) {
    final result = ListDaysResponse._();
    if (days != null) result.days.addAll(days);
    return result;
  }

  ListDaysResponse._();

  factory ListDaysResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDaysResponse()..mergeFromBuffer(data, registry);
  factory ListDaysResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDaysResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDaysResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListDaysResponse.$_createMessage)
    ..pPM<TimetableDay>(1, _omitFieldNames ? '' : 'days',
        subBuilder: TimetableDay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDaysResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDaysResponse copyWith(void Function(ListDaysResponse) updates) =>
      super.copyWith((message) => updates(message as ListDaysResponse))
          as ListDaysResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListDaysResponse() / ListDaysResponse.new instead')
  static ListDaysResponse create() => ListDaysResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDaysResponse._();
  @$core.override
  ListDaysResponse createEmptyInstance() => ListDaysResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDaysResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListDaysResponse>(
          ListDaysResponse.$_createMessage);
  static ListDaysResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimetableDay> get days => $_getList(0);
}

class GetNowRequest extends $pb.GeneratedMessage {
  factory GetNowRequest({
    $core.String? userId,
  }) {
    final result = GetNowRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetNowRequest._();

  factory GetNowRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNowRequest()..mergeFromBuffer(data, registry);
  factory GetNowRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNowRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNowRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetNowRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNowRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNowRequest copyWith(void Function(GetNowRequest) updates) =>
      super.copyWith((message) => updates(message as GetNowRequest))
          as GetNowRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetNowRequest() / GetNowRequest.new instead')
  static GetNowRequest create() => GetNowRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNowRequest._();
  @$core.override
  GetNowRequest createEmptyInstance() => GetNowRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNowRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetNowRequest>(
          GetNowRequest.$_createMessage);
  static GetNowRequest? _defaultInstance;

  /// A friend; the caller when empty.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

/// The class in progress and the one after it.
class ClassNow extends $pb.GeneratedMessage {
  factory ClassNow({
    ScheduledClass? current,
    ScheduledClass? next,
    $1.Timestamp? serverTime,
  }) {
    final result = ClassNow._();
    if (current != null) result.current = current;
    if (next != null) result.next = next;
    if (serverTime != null) result.serverTime = serverTime;
    return result;
  }

  ClassNow._();

  factory ClassNow.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClassNow()..mergeFromBuffer(data, registry);
  factory ClassNow.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClassNow()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClassNow',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ClassNow.$_createMessage)
    ..aOM<ScheduledClass>(1, _omitFieldNames ? '' : 'current',
        subBuilder: ScheduledClass.$_createMessage)
    ..aOM<ScheduledClass>(2, _omitFieldNames ? '' : 'next',
        subBuilder: ScheduledClass.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClassNow clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClassNow copyWith(void Function(ClassNow) updates) =>
      super.copyWith((message) => updates(message as ClassNow)) as ClassNow;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClassNow() / ClassNow.new instead')
  static ClassNow create() => ClassNow._();
  static $pb.GeneratedMessage $_createMessage() => ClassNow._();
  @$core.override
  ClassNow createEmptyInstance() => ClassNow._();
  @$core.pragma('dart2js:noInline')
  static ClassNow getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClassNow>(ClassNow.$_createMessage);
  static ClassNow? _defaultInstance;

  /// Unset between and outside classes.
  @$pb.TagNumber(1)
  ScheduledClass get current => $_getN(0);
  @$pb.TagNumber(1)
  set current(ScheduledClass value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCurrent() => $_has(0);
  @$pb.TagNumber(1)
  void clearCurrent() => $_clearField(1);
  @$pb.TagNumber(1)
  ScheduledClass ensureCurrent() => $_ensure(0);

  /// The next class that takes place; unset when there is none within two weeks.
  @$pb.TagNumber(2)
  ScheduledClass get next => $_getN(1);
  @$pb.TagNumber(2)
  set next(ScheduledClass value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNext() => $_has(1);
  @$pb.TagNumber(2)
  void clearNext() => $_clearField(2);
  @$pb.TagNumber(2)
  ScheduledClass ensureNext() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get serverTime => $_getN(2);
  @$pb.TagNumber(3)
  set serverTime($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasServerTime() => $_has(2);
  @$pb.TagNumber(3)
  void clearServerTime() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureServerTime() => $_ensure(2);
}

class GetNowResponse extends $pb.GeneratedMessage {
  factory GetNowResponse({
    ClassNow? now,
  }) {
    final result = GetNowResponse._();
    if (now != null) result.now = now;
    return result;
  }

  GetNowResponse._();

  factory GetNowResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNowResponse()..mergeFromBuffer(data, registry);
  factory GetNowResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNowResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNowResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetNowResponse.$_createMessage)
    ..aOM<ClassNow>(1, _omitFieldNames ? '' : 'now',
        subBuilder: ClassNow.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNowResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNowResponse copyWith(void Function(GetNowResponse) updates) =>
      super.copyWith((message) => updates(message as GetNowResponse))
          as GetNowResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetNowResponse() / GetNowResponse.new instead')
  static GetNowResponse create() => GetNowResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNowResponse._();
  @$core.override
  GetNowResponse createEmptyInstance() => GetNowResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNowResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetNowResponse>(
          GetNowResponse.$_createMessage);
  static GetNowResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ClassNow get now => $_getN(0);
  @$pb.TagNumber(1)
  set now(ClassNow value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNow() => $_has(0);
  @$pb.TagNumber(1)
  void clearNow() => $_clearField(1);
  @$pb.TagNumber(1)
  ClassNow ensureNow() => $_ensure(0);
}

class ListFriendTimetablesRequest extends $pb.GeneratedMessage {
  factory ListFriendTimetablesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFriendTimetablesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFriendTimetablesRequest._();

  factory ListFriendTimetablesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendTimetablesRequest()..mergeFromBuffer(data, registry);
  factory ListFriendTimetablesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendTimetablesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendTimetablesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListFriendTimetablesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendTimetablesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendTimetablesRequest copyWith(
          void Function(ListFriendTimetablesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendTimetablesRequest))
          as ListFriendTimetablesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendTimetablesRequest() / ListFriendTimetablesRequest.new instead')
  static ListFriendTimetablesRequest create() =>
      ListFriendTimetablesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendTimetablesRequest._();
  @$core.override
  ListFriendTimetablesRequest createEmptyInstance() =>
      ListFriendTimetablesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendTimetablesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendTimetablesRequest>(
          ListFriendTimetablesRequest.$_createMessage);
  static ListFriendTimetablesRequest? _defaultInstance;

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

/// A friend who shares their current term with the caller.
class FriendTimetable extends $pb.GeneratedMessage {
  factory FriendTimetable({
    $0.UserSummary? user,
    Term? term,
    ClassNow? now,
  }) {
    final result = FriendTimetable._();
    if (user != null) result.user = user;
    if (term != null) result.term = term;
    if (now != null) result.now = now;
    return result;
  }

  FriendTimetable._();

  factory FriendTimetable.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendTimetable()..mergeFromBuffer(data, registry);
  factory FriendTimetable.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendTimetable()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendTimetable',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: FriendTimetable.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Term>(2, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..aOM<ClassNow>(3, _omitFieldNames ? '' : 'now',
        subBuilder: ClassNow.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendTimetable clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendTimetable copyWith(void Function(FriendTimetable) updates) =>
      super.copyWith((message) => updates(message as FriendTimetable))
          as FriendTimetable;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendTimetable() / FriendTimetable.new instead')
  static FriendTimetable create() => FriendTimetable._();
  static $pb.GeneratedMessage $_createMessage() => FriendTimetable._();
  @$core.override
  FriendTimetable createEmptyInstance() => FriendTimetable._();
  @$core.pragma('dart2js:noInline')
  static FriendTimetable getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendTimetable>(
          FriendTimetable.$_createMessage);
  static FriendTimetable? _defaultInstance;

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
  Term get term => $_getN(1);
  @$pb.TagNumber(2)
  set term(Term value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTerm() => $_has(1);
  @$pb.TagNumber(2)
  void clearTerm() => $_clearField(2);
  @$pb.TagNumber(2)
  Term ensureTerm() => $_ensure(1);

  @$pb.TagNumber(3)
  ClassNow get now => $_getN(2);
  @$pb.TagNumber(3)
  set now(ClassNow value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasNow() => $_has(2);
  @$pb.TagNumber(3)
  void clearNow() => $_clearField(3);
  @$pb.TagNumber(3)
  ClassNow ensureNow() => $_ensure(2);
}

class ListFriendTimetablesResponse extends $pb.GeneratedMessage {
  factory ListFriendTimetablesResponse({
    $core.Iterable<FriendTimetable>? timetables,
    $0.PageInfo? page,
  }) {
    final result = ListFriendTimetablesResponse._();
    if (timetables != null) result.timetables.addAll(timetables);
    if (page != null) result.page = page;
    return result;
  }

  ListFriendTimetablesResponse._();

  factory ListFriendTimetablesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendTimetablesResponse()..mergeFromBuffer(data, registry);
  factory ListFriendTimetablesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendTimetablesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendTimetablesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListFriendTimetablesResponse.$_createMessage)
    ..pPM<FriendTimetable>(1, _omitFieldNames ? '' : 'timetables',
        subBuilder: FriendTimetable.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendTimetablesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendTimetablesResponse copyWith(
          void Function(ListFriendTimetablesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendTimetablesResponse))
          as ListFriendTimetablesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendTimetablesResponse() / ListFriendTimetablesResponse.new instead')
  static ListFriendTimetablesResponse create() =>
      ListFriendTimetablesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendTimetablesResponse._();
  @$core.override
  ListFriendTimetablesResponse createEmptyInstance() =>
      ListFriendTimetablesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendTimetablesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendTimetablesResponse>(
          ListFriendTimetablesResponse.$_createMessage);
  static ListFriendTimetablesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FriendTimetable> get timetables => $_getList(0);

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

class GetFriendTimetableRequest extends $pb.GeneratedMessage {
  factory GetFriendTimetableRequest({
    $core.String? userId,
    $core.String? termId,
  }) {
    final result = GetFriendTimetableRequest._();
    if (userId != null) result.userId = userId;
    if (termId != null) result.termId = termId;
    return result;
  }

  GetFriendTimetableRequest._();

  factory GetFriendTimetableRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendTimetableRequest()..mergeFromBuffer(data, registry);
  factory GetFriendTimetableRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendTimetableRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendTimetableRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetFriendTimetableRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'termId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendTimetableRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendTimetableRequest copyWith(
          void Function(GetFriendTimetableRequest) updates) =>
      super.copyWith((message) => updates(message as GetFriendTimetableRequest))
          as GetFriendTimetableRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendTimetableRequest() / GetFriendTimetableRequest.new instead')
  static GetFriendTimetableRequest create() => GetFriendTimetableRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFriendTimetableRequest._();
  @$core.override
  GetFriendTimetableRequest createEmptyInstance() =>
      GetFriendTimetableRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFriendTimetableRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendTimetableRequest>(
          GetFriendTimetableRequest.$_createMessage);
  static GetFriendTimetableRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Their current term when empty.
  @$pb.TagNumber(2)
  $core.String get termId => $_getSZ(1);
  @$pb.TagNumber(2)
  set termId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTermId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTermId() => $_clearField(2);
}

class GetFriendTimetableResponse extends $pb.GeneratedMessage {
  factory GetFriendTimetableResponse({
    Term? term,
    $core.Iterable<TimetableEntry>? entries,
    $core.Iterable<Term>? otherTerms,
  }) {
    final result = GetFriendTimetableResponse._();
    if (term != null) result.term = term;
    if (entries != null) result.entries.addAll(entries);
    if (otherTerms != null) result.otherTerms.addAll(otherTerms);
    return result;
  }

  GetFriendTimetableResponse._();

  factory GetFriendTimetableResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendTimetableResponse()..mergeFromBuffer(data, registry);
  factory GetFriendTimetableResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendTimetableResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendTimetableResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetFriendTimetableResponse.$_createMessage)
    ..aOM<Term>(1, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..pPM<TimetableEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: TimetableEntry.$_createMessage)
    ..pPM<Term>(3, _omitFieldNames ? '' : 'otherTerms',
        subBuilder: Term.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendTimetableResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendTimetableResponse copyWith(
          void Function(GetFriendTimetableResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetFriendTimetableResponse))
          as GetFriendTimetableResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendTimetableResponse() / GetFriendTimetableResponse.new instead')
  static GetFriendTimetableResponse create() => GetFriendTimetableResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFriendTimetableResponse._();
  @$core.override
  GetFriendTimetableResponse createEmptyInstance() =>
      GetFriendTimetableResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFriendTimetableResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendTimetableResponse>(
          GetFriendTimetableResponse.$_createMessage);
  static GetFriendTimetableResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Term get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(Term value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  Term ensureTerm() => $_ensure(0);

  /// Without memos.
  @$pb.TagNumber(2)
  $pb.PbList<TimetableEntry> get entries => $_getList(1);

  /// The friend's other terms the caller may see, newest first.
  @$pb.TagNumber(3)
  $pb.PbList<Term> get otherTerms => $_getList(2);
}

class CopyFriendTimetableRequest extends $pb.GeneratedMessage {
  factory CopyFriendTimetableRequest({
    $core.String? userId,
    $core.String? termId,
    $core.String? targetTermId,
    $core.String? name,
    $core.bool? overwrite,
  }) {
    final result = CopyFriendTimetableRequest._();
    if (userId != null) result.userId = userId;
    if (termId != null) result.termId = termId;
    if (targetTermId != null) result.targetTermId = targetTermId;
    if (name != null) result.name = name;
    if (overwrite != null) result.overwrite = overwrite;
    return result;
  }

  CopyFriendTimetableRequest._();

  factory CopyFriendTimetableRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CopyFriendTimetableRequest()..mergeFromBuffer(data, registry);
  factory CopyFriendTimetableRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CopyFriendTimetableRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CopyFriendTimetableRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CopyFriendTimetableRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'termId')
    ..aOS(3, _omitFieldNames ? '' : 'targetTermId')
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..aOB(5, _omitFieldNames ? '' : 'overwrite')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CopyFriendTimetableRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CopyFriendTimetableRequest copyWith(
          void Function(CopyFriendTimetableRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CopyFriendTimetableRequest))
          as CopyFriendTimetableRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CopyFriendTimetableRequest() / CopyFriendTimetableRequest.new instead')
  static CopyFriendTimetableRequest create() => CopyFriendTimetableRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CopyFriendTimetableRequest._();
  @$core.override
  CopyFriendTimetableRequest createEmptyInstance() =>
      CopyFriendTimetableRequest._();
  @$core.pragma('dart2js:noInline')
  static CopyFriendTimetableRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CopyFriendTimetableRequest>(
          CopyFriendTimetableRequest.$_createMessage);
  static CopyFriendTimetableRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// The friend's term to copy; their current term when empty.
  @$pb.TagNumber(2)
  $core.String get termId => $_getSZ(1);
  @$pb.TagNumber(2)
  set termId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTermId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTermId() => $_clearField(2);

  /// Copy into this term of the caller's (its layout is kept and classes that
  /// do not fit are skipped); a new term is created when empty.
  @$pb.TagNumber(3)
  $core.String get targetTermId => $_getSZ(2);
  @$pb.TagNumber(3)
  set targetTermId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTargetTermId() => $_has(2);
  @$pb.TagNumber(3)
  void clearTargetTermId() => $_clearField(3);

  /// Name of the new term; the friend's name for it when empty.
  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);

  /// Copying into an existing term: also replace the slots the caller filled
  /// already. False keeps the caller's own classes.
  @$pb.TagNumber(5)
  $core.bool get overwrite => $_getBF(4);
  @$pb.TagNumber(5)
  set overwrite($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOverwrite() => $_has(4);
  @$pb.TagNumber(5)
  void clearOverwrite() => $_clearField(5);
}

class CopyFriendTimetableResponse extends $pb.GeneratedMessage {
  factory CopyFriendTimetableResponse({
    Term? term,
    $core.Iterable<TimetableEntry>? entries,
    $core.int? copiedEntryCount,
    $core.int? skippedEntryCount,
    $core.int? createdSubjectCount,
  }) {
    final result = CopyFriendTimetableResponse._();
    if (term != null) result.term = term;
    if (entries != null) result.entries.addAll(entries);
    if (copiedEntryCount != null) result.copiedEntryCount = copiedEntryCount;
    if (skippedEntryCount != null) result.skippedEntryCount = skippedEntryCount;
    if (createdSubjectCount != null)
      result.createdSubjectCount = createdSubjectCount;
    return result;
  }

  CopyFriendTimetableResponse._();

  factory CopyFriendTimetableResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CopyFriendTimetableResponse()..mergeFromBuffer(data, registry);
  factory CopyFriendTimetableResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CopyFriendTimetableResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CopyFriendTimetableResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CopyFriendTimetableResponse.$_createMessage)
    ..aOM<Term>(1, _omitFieldNames ? '' : 'term',
        subBuilder: Term.$_createMessage)
    ..pPM<TimetableEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: TimetableEntry.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'copiedEntryCount')
    ..aI(4, _omitFieldNames ? '' : 'skippedEntryCount')
    ..aI(5, _omitFieldNames ? '' : 'createdSubjectCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CopyFriendTimetableResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CopyFriendTimetableResponse copyWith(
          void Function(CopyFriendTimetableResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CopyFriendTimetableResponse))
          as CopyFriendTimetableResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CopyFriendTimetableResponse() / CopyFriendTimetableResponse.new instead')
  static CopyFriendTimetableResponse create() =>
      CopyFriendTimetableResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CopyFriendTimetableResponse._();
  @$core.override
  CopyFriendTimetableResponse createEmptyInstance() =>
      CopyFriendTimetableResponse._();
  @$core.pragma('dart2js:noInline')
  static CopyFriendTimetableResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CopyFriendTimetableResponse>(
          CopyFriendTimetableResponse.$_createMessage);
  static CopyFriendTimetableResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Term get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(Term value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  Term ensureTerm() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<TimetableEntry> get entries => $_getList(1);

  @$pb.TagNumber(3)
  $core.int get copiedEntryCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set copiedEntryCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCopiedEntryCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearCopiedEntryCount() => $_clearField(3);

  /// Classes left out because the caller's slot was taken or does not exist.
  @$pb.TagNumber(4)
  $core.int get skippedEntryCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set skippedEntryCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSkippedEntryCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearSkippedEntryCount() => $_clearField(4);

  /// Subjects added to the caller's list.
  @$pb.TagNumber(5)
  $core.int get createdSubjectCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set createdSubjectCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedSubjectCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedSubjectCount() => $_clearField(5);
}

class FindCommonFreePeriodsRequest extends $pb.GeneratedMessage {
  factory FindCommonFreePeriodsRequest({
    $core.String? startDate,
    $core.int? days,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = FindCommonFreePeriodsRequest._();
    if (startDate != null) result.startDate = startDate;
    if (days != null) result.days = days;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  FindCommonFreePeriodsRequest._();

  factory FindCommonFreePeriodsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FindCommonFreePeriodsRequest()..mergeFromBuffer(data, registry);
  factory FindCommonFreePeriodsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FindCommonFreePeriodsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FindCommonFreePeriodsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: FindCommonFreePeriodsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aI(2, _omitFieldNames ? '' : 'days')
    ..pPS(3, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FindCommonFreePeriodsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FindCommonFreePeriodsRequest copyWith(
          void Function(FindCommonFreePeriodsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as FindCommonFreePeriodsRequest))
          as FindCommonFreePeriodsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FindCommonFreePeriodsRequest() / FindCommonFreePeriodsRequest.new instead')
  static FindCommonFreePeriodsRequest create() =>
      FindCommonFreePeriodsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      FindCommonFreePeriodsRequest._();
  @$core.override
  FindCommonFreePeriodsRequest createEmptyInstance() =>
      FindCommonFreePeriodsRequest._();
  @$core.pragma('dart2js:noInline')
  static FindCommonFreePeriodsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FindCommonFreePeriodsRequest>(
          FindCommonFreePeriodsRequest.$_createMessage);
  static FindCommonFreePeriodsRequest? _defaultInstance;

  /// Today when empty.
  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  /// 1 to 7 days from the start date; 1 when zero.
  @$pb.TagNumber(2)
  $core.int get days => $_getIZ(1);
  @$pb.TagNumber(2)
  set days($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDays() => $_has(1);
  @$pb.TagNumber(2)
  void clearDays() => $_clearField(2);

  /// Friends to compare with; every friend sharing a timetable with the
  /// caller when empty.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get userIds => $_getList(2);
}

/// A period in which the caller has no class.
class FreePeriod extends $pb.GeneratedMessage {
  factory FreePeriod({
    $core.String? date,
    $core.int? period,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    $core.int? startMinute,
    $core.int? endMinute,
    $core.bool? betweenClasses,
    $core.Iterable<$0.UserSummary>? freeFriends,
  }) {
    final result = FreePeriod._();
    if (date != null) result.date = date;
    if (period != null) result.period = period;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (startMinute != null) result.startMinute = startMinute;
    if (endMinute != null) result.endMinute = endMinute;
    if (betweenClasses != null) result.betweenClasses = betweenClasses;
    if (freeFriends != null) result.freeFriends.addAll(freeFriends);
    return result;
  }

  FreePeriod._();

  factory FreePeriod.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreePeriod()..mergeFromBuffer(data, registry);
  factory FreePeriod.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FreePeriod()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FreePeriod',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: FreePeriod.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'period')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'startMinute')
    ..aI(6, _omitFieldNames ? '' : 'endMinute')
    ..aOB(7, _omitFieldNames ? '' : 'betweenClasses')
    ..pPM<$0.UserSummary>(8, _omitFieldNames ? '' : 'freeFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreePeriod clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FreePeriod copyWith(void Function(FreePeriod) updates) =>
      super.copyWith((message) => updates(message as FreePeriod)) as FreePeriod;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FreePeriod() / FreePeriod.new instead')
  static FreePeriod create() => FreePeriod._();
  static $pb.GeneratedMessage $_createMessage() => FreePeriod._();
  @$core.override
  FreePeriod createEmptyInstance() => FreePeriod._();
  @$core.pragma('dart2js:noInline')
  static FreePeriod getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FreePeriod>(FreePeriod.$_createMessage);
  static FreePeriod? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get period => $_getIZ(1);
  @$pb.TagNumber(2)
  set period($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPeriod() => $_has(1);
  @$pb.TagNumber(2)
  void clearPeriod() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get startsAt => $_getN(2);
  @$pb.TagNumber(3)
  set startsAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStartsAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartsAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureStartsAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get endsAt => $_getN(3);
  @$pb.TagNumber(4)
  set endsAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasEndsAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndsAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureEndsAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.int get startMinute => $_getIZ(4);
  @$pb.TagNumber(5)
  set startMinute($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStartMinute() => $_has(4);
  @$pb.TagNumber(5)
  void clearStartMinute() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get endMinute => $_getIZ(5);
  @$pb.TagNumber(6)
  set endMinute($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasEndMinute() => $_has(5);
  @$pb.TagNumber(6)
  void clearEndMinute() => $_clearField(6);

  /// The caller has classes both before and after it that day (a true 空きコマ).
  @$pb.TagNumber(7)
  $core.bool get betweenClasses => $_getBF(6);
  @$pb.TagNumber(7)
  set betweenClasses($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBetweenClasses() => $_has(6);
  @$pb.TagNumber(7)
  void clearBetweenClasses() => $_clearField(7);

  /// Friends with no class during this time on a day they have school or a day off.
  @$pb.TagNumber(8)
  $pb.PbList<$0.UserSummary> get freeFriends => $_getList(7);
}

class FindCommonFreePeriodsResponse extends $pb.GeneratedMessage {
  factory FindCommonFreePeriodsResponse({
    $core.Iterable<FreePeriod>? periods,
    $core.Iterable<$core.String>? notSharedUserIds,
  }) {
    final result = FindCommonFreePeriodsResponse._();
    if (periods != null) result.periods.addAll(periods);
    if (notSharedUserIds != null)
      result.notSharedUserIds.addAll(notSharedUserIds);
    return result;
  }

  FindCommonFreePeriodsResponse._();

  factory FindCommonFreePeriodsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FindCommonFreePeriodsResponse()..mergeFromBuffer(data, registry);
  factory FindCommonFreePeriodsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FindCommonFreePeriodsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FindCommonFreePeriodsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: FindCommonFreePeriodsResponse.$_createMessage)
    ..pPM<FreePeriod>(1, _omitFieldNames ? '' : 'periods',
        subBuilder: FreePeriod.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'notSharedUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FindCommonFreePeriodsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FindCommonFreePeriodsResponse copyWith(
          void Function(FindCommonFreePeriodsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as FindCommonFreePeriodsResponse))
          as FindCommonFreePeriodsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FindCommonFreePeriodsResponse() / FindCommonFreePeriodsResponse.new instead')
  static FindCommonFreePeriodsResponse create() =>
      FindCommonFreePeriodsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      FindCommonFreePeriodsResponse._();
  @$core.override
  FindCommonFreePeriodsResponse createEmptyInstance() =>
      FindCommonFreePeriodsResponse._();
  @$core.pragma('dart2js:noInline')
  static FindCommonFreePeriodsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FindCommonFreePeriodsResponse>(
          FindCommonFreePeriodsResponse.$_createMessage);
  static FindCommonFreePeriodsResponse? _defaultInstance;

  /// The caller's free periods on school days, by date and period.
  @$pb.TagNumber(1)
  $pb.PbList<FreePeriod> get periods => $_getList(0);

  /// Asked-for people who could not be compared: not friends, or their
  /// timetable is not shared with the caller.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get notSharedUserIds => $_getList(1);
}

/// Lengths of a pomodoro cycle.
class PomodoroConfig extends $pb.GeneratedMessage {
  factory PomodoroConfig({
    $core.int? workMinutes,
    $core.int? breakMinutes,
    $core.int? longBreakMinutes,
    $core.int? rounds,
  }) {
    final result = PomodoroConfig._();
    if (workMinutes != null) result.workMinutes = workMinutes;
    if (breakMinutes != null) result.breakMinutes = breakMinutes;
    if (longBreakMinutes != null) result.longBreakMinutes = longBreakMinutes;
    if (rounds != null) result.rounds = rounds;
    return result;
  }

  PomodoroConfig._();

  factory PomodoroConfig.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PomodoroConfig()..mergeFromBuffer(data, registry);
  factory PomodoroConfig.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PomodoroConfig()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PomodoroConfig',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PomodoroConfig.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'workMinutes')
    ..aI(2, _omitFieldNames ? '' : 'breakMinutes')
    ..aI(3, _omitFieldNames ? '' : 'longBreakMinutes')
    ..aI(4, _omitFieldNames ? '' : 'rounds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PomodoroConfig clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PomodoroConfig copyWith(void Function(PomodoroConfig) updates) =>
      super.copyWith((message) => updates(message as PomodoroConfig))
          as PomodoroConfig;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PomodoroConfig() / PomodoroConfig.new instead')
  static PomodoroConfig create() => PomodoroConfig._();
  static $pb.GeneratedMessage $_createMessage() => PomodoroConfig._();
  @$core.override
  PomodoroConfig createEmptyInstance() => PomodoroConfig._();
  @$core.pragma('dart2js:noInline')
  static PomodoroConfig getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PomodoroConfig>(
          PomodoroConfig.$_createMessage);
  static PomodoroConfig? _defaultInstance;

  /// 1-180; 25 when zero.
  @$pb.TagNumber(1)
  $core.int get workMinutes => $_getIZ(0);
  @$pb.TagNumber(1)
  set workMinutes($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWorkMinutes() => $_has(0);
  @$pb.TagNumber(1)
  void clearWorkMinutes() => $_clearField(1);

  /// 1-60; 5 when zero.
  @$pb.TagNumber(2)
  $core.int get breakMinutes => $_getIZ(1);
  @$pb.TagNumber(2)
  set breakMinutes($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBreakMinutes() => $_has(1);
  @$pb.TagNumber(2)
  void clearBreakMinutes() => $_clearField(2);

  /// The break after every `rounds` work phases, 1-120; 15 when zero.
  @$pb.TagNumber(3)
  $core.int get longBreakMinutes => $_getIZ(2);
  @$pb.TagNumber(3)
  set longBreakMinutes($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLongBreakMinutes() => $_has(2);
  @$pb.TagNumber(3)
  void clearLongBreakMinutes() => $_clearField(3);

  /// Work phases before the long break, 1-12; 4 when zero.
  @$pb.TagNumber(4)
  $core.int get rounds => $_getIZ(3);
  @$pb.TagNumber(4)
  set rounds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRounds() => $_has(3);
  @$pb.TagNumber(4)
  void clearRounds() => $_clearField(4);
}

/// A timer as the server sees it at `server_time`. Clients compute their
/// offset to the server clock from `server_time` and render the countdown
/// from `phase_ends_at`; while RUNNING the phases follow each other by
/// themselves according to `pomodoro`.
class TimerSnapshot extends $pb.GeneratedMessage {
  factory TimerSnapshot({
    StudyMode? mode,
    PomodoroConfig? pomodoro,
    TimerState? state,
    TimerPhase? phase,
    $core.int? round,
    $1.Timestamp? phaseStartedAt,
    $1.Timestamp? phaseEndsAt,
    $core.int? phaseRemainingSeconds,
    $core.int? elapsedSeconds,
    $1.Timestamp? serverTime,
  }) {
    final result = TimerSnapshot._();
    if (mode != null) result.mode = mode;
    if (pomodoro != null) result.pomodoro = pomodoro;
    if (state != null) result.state = state;
    if (phase != null) result.phase = phase;
    if (round != null) result.round = round;
    if (phaseStartedAt != null) result.phaseStartedAt = phaseStartedAt;
    if (phaseEndsAt != null) result.phaseEndsAt = phaseEndsAt;
    if (phaseRemainingSeconds != null)
      result.phaseRemainingSeconds = phaseRemainingSeconds;
    if (elapsedSeconds != null) result.elapsedSeconds = elapsedSeconds;
    if (serverTime != null) result.serverTime = serverTime;
    return result;
  }

  TimerSnapshot._();

  factory TimerSnapshot.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimerSnapshot()..mergeFromBuffer(data, registry);
  factory TimerSnapshot.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimerSnapshot()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimerSnapshot',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: TimerSnapshot.$_createMessage)
    ..aE<StudyMode>(1, _omitFieldNames ? '' : 'mode',
        enumValues: StudyMode.values)
    ..aOM<PomodoroConfig>(2, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..aE<TimerState>(3, _omitFieldNames ? '' : 'state',
        enumValues: TimerState.values)
    ..aE<TimerPhase>(4, _omitFieldNames ? '' : 'phase',
        enumValues: TimerPhase.values)
    ..aI(5, _omitFieldNames ? '' : 'round')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'phaseStartedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'phaseEndsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(8, _omitFieldNames ? '' : 'phaseRemainingSeconds')
    ..aI(9, _omitFieldNames ? '' : 'elapsedSeconds')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimerSnapshot clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimerSnapshot copyWith(void Function(TimerSnapshot) updates) =>
      super.copyWith((message) => updates(message as TimerSnapshot))
          as TimerSnapshot;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TimerSnapshot() / TimerSnapshot.new instead')
  static TimerSnapshot create() => TimerSnapshot._();
  static $pb.GeneratedMessage $_createMessage() => TimerSnapshot._();
  @$core.override
  TimerSnapshot createEmptyInstance() => TimerSnapshot._();
  @$core.pragma('dart2js:noInline')
  static TimerSnapshot getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TimerSnapshot>(
          TimerSnapshot.$_createMessage);
  static TimerSnapshot? _defaultInstance;

  @$pb.TagNumber(1)
  StudyMode get mode => $_getN(0);
  @$pb.TagNumber(1)
  set mode(StudyMode value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMode() => $_has(0);
  @$pb.TagNumber(1)
  void clearMode() => $_clearField(1);

  /// Set for pomodoro timers.
  @$pb.TagNumber(2)
  PomodoroConfig get pomodoro => $_getN(1);
  @$pb.TagNumber(2)
  set pomodoro(PomodoroConfig value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPomodoro() => $_has(1);
  @$pb.TagNumber(2)
  void clearPomodoro() => $_clearField(2);
  @$pb.TagNumber(2)
  PomodoroConfig ensurePomodoro() => $_ensure(1);

  @$pb.TagNumber(3)
  TimerState get state => $_getN(2);
  @$pb.TagNumber(3)
  set state(TimerState value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasState() => $_has(2);
  @$pb.TagNumber(3)
  void clearState() => $_clearField(3);

  @$pb.TagNumber(4)
  TimerPhase get phase => $_getN(3);
  @$pb.TagNumber(4)
  set phase(TimerPhase value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPhase() => $_has(3);
  @$pb.TagNumber(4)
  void clearPhase() => $_clearField(4);

  /// 1-based count of work phases, including the current or upcoming one.
  @$pb.TagNumber(5)
  $core.int get round => $_getIZ(4);
  @$pb.TagNumber(5)
  set round($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRound() => $_has(4);
  @$pb.TagNumber(5)
  void clearRound() => $_clearField(5);

  /// RUNNING pomodoro: when the current phase began (shifted by pauses) and ends.
  @$pb.TagNumber(6)
  $1.Timestamp get phaseStartedAt => $_getN(5);
  @$pb.TagNumber(6)
  set phaseStartedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPhaseStartedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearPhaseStartedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensurePhaseStartedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get phaseEndsAt => $_getN(6);
  @$pb.TagNumber(7)
  set phaseEndsAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPhaseEndsAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearPhaseEndsAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensurePhaseEndsAt() => $_ensure(6);

  /// Pomodoro: time left in the current phase.
  @$pb.TagNumber(8)
  $core.int get phaseRemainingSeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set phaseRemainingSeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPhaseRemainingSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearPhaseRemainingSeconds() => $_clearField(8);

  /// Position on the timer's timeline: the time it has been running, pauses
  /// excluded and breaks included (skipping a phase jumps ahead).
  @$pb.TagNumber(9)
  $core.int get elapsedSeconds => $_getIZ(8);
  @$pb.TagNumber(9)
  set elapsedSeconds($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasElapsedSeconds() => $_has(8);
  @$pb.TagNumber(9)
  void clearElapsedSeconds() => $_clearField(9);

  /// The server's clock when this snapshot was taken.
  @$pb.TagNumber(10)
  $1.Timestamp get serverTime => $_getN(9);
  @$pb.TagNumber(10)
  set serverTime($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasServerTime() => $_has(9);
  @$pb.TagNumber(10)
  void clearServerTime() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureServerTime() => $_ensure(9);
}

/// One stretch of studying.
class StudySession extends $pb.GeneratedMessage {
  factory StudySession({
    $core.String? id,
    SessionState? state,
    SessionSource? source,
    Subject? subject,
    $core.String? memo,
    $1.Timestamp? startedAt,
    $1.Timestamp? endedAt,
    $core.int? studiedSeconds,
    TimerSnapshot? timer,
    $core.String? roomId,
    $core.bool? autoStopped,
    $core.int? cheerCount,
  }) {
    final result = StudySession._();
    if (id != null) result.id = id;
    if (state != null) result.state = state;
    if (source != null) result.source = source;
    if (subject != null) result.subject = subject;
    if (memo != null) result.memo = memo;
    if (startedAt != null) result.startedAt = startedAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (studiedSeconds != null) result.studiedSeconds = studiedSeconds;
    if (timer != null) result.timer = timer;
    if (roomId != null) result.roomId = roomId;
    if (autoStopped != null) result.autoStopped = autoStopped;
    if (cheerCount != null) result.cheerCount = cheerCount;
    return result;
  }

  StudySession._();

  factory StudySession.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudySession()..mergeFromBuffer(data, registry);
  factory StudySession.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudySession()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StudySession',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StudySession.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<SessionState>(2, _omitFieldNames ? '' : 'state',
        enumValues: SessionState.values)
    ..aE<SessionSource>(3, _omitFieldNames ? '' : 'source',
        enumValues: SessionSource.values)
    ..aOM<Subject>(4, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'memo')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(8, _omitFieldNames ? '' : 'studiedSeconds')
    ..aOM<TimerSnapshot>(9, _omitFieldNames ? '' : 'timer',
        subBuilder: TimerSnapshot.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'roomId')
    ..aOB(11, _omitFieldNames ? '' : 'autoStopped')
    ..aI(12, _omitFieldNames ? '' : 'cheerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudySession clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudySession copyWith(void Function(StudySession) updates) =>
      super.copyWith((message) => updates(message as StudySession))
          as StudySession;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StudySession() / StudySession.new instead')
  static StudySession create() => StudySession._();
  static $pb.GeneratedMessage $_createMessage() => StudySession._();
  @$core.override
  StudySession createEmptyInstance() => StudySession._();
  @$core.pragma('dart2js:noInline')
  static StudySession getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StudySession>(
          StudySession.$_createMessage);
  static StudySession? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  SessionState get state => $_getN(1);
  @$pb.TagNumber(2)
  set state(SessionState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);

  @$pb.TagNumber(3)
  SessionSource get source => $_getN(2);
  @$pb.TagNumber(3)
  set source(SessionSource value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSource() => $_has(2);
  @$pb.TagNumber(3)
  void clearSource() => $_clearField(3);

  /// Unset for "no subject".
  @$pb.TagNumber(4)
  Subject get subject => $_getN(3);
  @$pb.TagNumber(4)
  set subject(Subject value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSubject() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubject() => $_clearField(4);
  @$pb.TagNumber(4)
  Subject ensureSubject() => $_ensure(3);

  /// Private note ("p.42-58").
  @$pb.TagNumber(5)
  $core.String get memo => $_getSZ(4);
  @$pb.TagNumber(5)
  set memo($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemo() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get startedAt => $_getN(5);
  @$pb.TagNumber(6)
  set startedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStartedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearStartedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureStartedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get endedAt => $_getN(6);
  @$pb.TagNumber(7)
  set endedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasEndedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearEndedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureEndedAt() => $_ensure(6);

  /// Study time counted so far: pauses and pomodoro breaks excluded. For an
  /// active session this is the value at `timer.server_time`.
  @$pb.TagNumber(8)
  $core.int get studiedSeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set studiedSeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasStudiedSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearStudiedSeconds() => $_clearField(8);

  /// Active sessions: the timer to render. A room session shows the room's timer.
  @$pb.TagNumber(9)
  TimerSnapshot get timer => $_getN(8);
  @$pb.TagNumber(9)
  set timer(TimerSnapshot value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasTimer() => $_has(8);
  @$pb.TagNumber(9)
  void clearTimer() => $_clearField(9);
  @$pb.TagNumber(9)
  TimerSnapshot ensureTimer() => $_ensure(8);

  /// The study room the session takes place in, if any.
  @$pb.TagNumber(10)
  $core.String get roomId => $_getSZ(9);
  @$pb.TagNumber(10)
  set roomId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRoomId() => $_has(9);
  @$pb.TagNumber(10)
  void clearRoomId() => $_clearField(10);

  /// The server ended the session because heartbeats stopped (or the pause
  /// or the session ran too long).
  @$pb.TagNumber(11)
  $core.bool get autoStopped => $_getBF(10);
  @$pb.TagNumber(11)
  set autoStopped($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasAutoStopped() => $_has(10);
  @$pb.TagNumber(11)
  void clearAutoStopped() => $_clearField(11);

  /// Cheers received during the session.
  @$pb.TagNumber(12)
  $core.int get cheerCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set cheerCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasCheerCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearCheerCount() => $_clearField(12);
}

class StartStudySessionRequest extends $pb.GeneratedMessage {
  factory StartStudySessionRequest({
    StudyMode? mode,
    PomodoroConfig? pomodoro,
    $core.String? subjectId,
    $core.String? memo,
  }) {
    final result = StartStudySessionRequest._();
    if (mode != null) result.mode = mode;
    if (pomodoro != null) result.pomodoro = pomodoro;
    if (subjectId != null) result.subjectId = subjectId;
    if (memo != null) result.memo = memo;
    return result;
  }

  StartStudySessionRequest._();

  factory StartStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStudySessionRequest()..mergeFromBuffer(data, registry);
  factory StartStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StartStudySessionRequest.$_createMessage)
    ..aE<StudyMode>(1, _omitFieldNames ? '' : 'mode',
        enumValues: StudyMode.values)
    ..aOM<PomodoroConfig>(2, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'subjectId')
    ..aOS(4, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStudySessionRequest copyWith(
          void Function(StartStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as StartStudySessionRequest))
          as StartStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartStudySessionRequest() / StartStudySessionRequest.new instead')
  static StartStudySessionRequest create() => StartStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartStudySessionRequest._();
  @$core.override
  StartStudySessionRequest createEmptyInstance() =>
      StartStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static StartStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartStudySessionRequest>(
          StartStudySessionRequest.$_createMessage);
  static StartStudySessionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  StudyMode get mode => $_getN(0);
  @$pb.TagNumber(1)
  set mode(StudyMode value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMode() => $_has(0);
  @$pb.TagNumber(1)
  void clearMode() => $_clearField(1);

  /// Pomodoro lengths; the caller's defaults when unset.
  @$pb.TagNumber(2)
  PomodoroConfig get pomodoro => $_getN(1);
  @$pb.TagNumber(2)
  set pomodoro(PomodoroConfig value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPomodoro() => $_has(1);
  @$pb.TagNumber(2)
  void clearPomodoro() => $_clearField(2);
  @$pb.TagNumber(2)
  PomodoroConfig ensurePomodoro() => $_ensure(1);

  /// Optional.
  @$pb.TagNumber(3)
  $core.String get subjectId => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get memo => $_getSZ(3);
  @$pb.TagNumber(4)
  set memo($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMemo() => $_has(3);
  @$pb.TagNumber(4)
  void clearMemo() => $_clearField(4);
}

class StartStudySessionResponse extends $pb.GeneratedMessage {
  factory StartStudySessionResponse({
    StudySession? session,
    $core.int? heartbeatIntervalSeconds,
    $core.int? idleTimeoutSeconds,
  }) {
    final result = StartStudySessionResponse._();
    if (session != null) result.session = session;
    if (heartbeatIntervalSeconds != null)
      result.heartbeatIntervalSeconds = heartbeatIntervalSeconds;
    if (idleTimeoutSeconds != null)
      result.idleTimeoutSeconds = idleTimeoutSeconds;
    return result;
  }

  StartStudySessionResponse._();

  factory StartStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStudySessionResponse()..mergeFromBuffer(data, registry);
  factory StartStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StartStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'heartbeatIntervalSeconds')
    ..aI(3, _omitFieldNames ? '' : 'idleTimeoutSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStudySessionResponse copyWith(
          void Function(StartStudySessionResponse) updates) =>
      super.copyWith((message) => updates(message as StartStudySessionResponse))
          as StartStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartStudySessionResponse() / StartStudySessionResponse.new instead')
  static StartStudySessionResponse create() => StartStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      StartStudySessionResponse._();
  @$core.override
  StartStudySessionResponse createEmptyInstance() =>
      StartStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static StartStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartStudySessionResponse>(
          StartStudySessionResponse.$_createMessage);
  static StartStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);

  /// Send a heartbeat at least this often.
  @$pb.TagNumber(2)
  $core.int get heartbeatIntervalSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set heartbeatIntervalSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHeartbeatIntervalSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearHeartbeatIntervalSeconds() => $_clearField(2);

  /// Silence after which the server stops the session; for a running
  /// pomodoro, counted from the end of the phase it was last heard in.
  @$pb.TagNumber(3)
  $core.int get idleTimeoutSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set idleTimeoutSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIdleTimeoutSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearIdleTimeoutSeconds() => $_clearField(3);
}

class PauseStudySessionRequest extends $pb.GeneratedMessage {
  factory PauseStudySessionRequest() => PauseStudySessionRequest._();

  PauseStudySessionRequest._();

  factory PauseStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PauseStudySessionRequest()..mergeFromBuffer(data, registry);
  factory PauseStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PauseStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PauseStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PauseStudySessionRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PauseStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PauseStudySessionRequest copyWith(
          void Function(PauseStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as PauseStudySessionRequest))
          as PauseStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PauseStudySessionRequest() / PauseStudySessionRequest.new instead')
  static PauseStudySessionRequest create() => PauseStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() => PauseStudySessionRequest._();
  @$core.override
  PauseStudySessionRequest createEmptyInstance() =>
      PauseStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static PauseStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PauseStudySessionRequest>(
          PauseStudySessionRequest.$_createMessage);
  static PauseStudySessionRequest? _defaultInstance;
}

class PauseStudySessionResponse extends $pb.GeneratedMessage {
  factory PauseStudySessionResponse({
    StudySession? session,
  }) {
    final result = PauseStudySessionResponse._();
    if (session != null) result.session = session;
    return result;
  }

  PauseStudySessionResponse._();

  factory PauseStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PauseStudySessionResponse()..mergeFromBuffer(data, registry);
  factory PauseStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PauseStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PauseStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PauseStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PauseStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PauseStudySessionResponse copyWith(
          void Function(PauseStudySessionResponse) updates) =>
      super.copyWith((message) => updates(message as PauseStudySessionResponse))
          as PauseStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PauseStudySessionResponse() / PauseStudySessionResponse.new instead')
  static PauseStudySessionResponse create() => PauseStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      PauseStudySessionResponse._();
  @$core.override
  PauseStudySessionResponse createEmptyInstance() =>
      PauseStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static PauseStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PauseStudySessionResponse>(
          PauseStudySessionResponse.$_createMessage);
  static PauseStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class ResumeStudySessionRequest extends $pb.GeneratedMessage {
  factory ResumeStudySessionRequest() => ResumeStudySessionRequest._();

  ResumeStudySessionRequest._();

  factory ResumeStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumeStudySessionRequest()..mergeFromBuffer(data, registry);
  factory ResumeStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumeStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResumeStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ResumeStudySessionRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumeStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumeStudySessionRequest copyWith(
          void Function(ResumeStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as ResumeStudySessionRequest))
          as ResumeStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResumeStudySessionRequest() / ResumeStudySessionRequest.new instead')
  static ResumeStudySessionRequest create() => ResumeStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ResumeStudySessionRequest._();
  @$core.override
  ResumeStudySessionRequest createEmptyInstance() =>
      ResumeStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static ResumeStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResumeStudySessionRequest>(
          ResumeStudySessionRequest.$_createMessage);
  static ResumeStudySessionRequest? _defaultInstance;
}

class ResumeStudySessionResponse extends $pb.GeneratedMessage {
  factory ResumeStudySessionResponse({
    StudySession? session,
  }) {
    final result = ResumeStudySessionResponse._();
    if (session != null) result.session = session;
    return result;
  }

  ResumeStudySessionResponse._();

  factory ResumeStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumeStudySessionResponse()..mergeFromBuffer(data, registry);
  factory ResumeStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumeStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResumeStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ResumeStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumeStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumeStudySessionResponse copyWith(
          void Function(ResumeStudySessionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ResumeStudySessionResponse))
          as ResumeStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResumeStudySessionResponse() / ResumeStudySessionResponse.new instead')
  static ResumeStudySessionResponse create() => ResumeStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ResumeStudySessionResponse._();
  @$core.override
  ResumeStudySessionResponse createEmptyInstance() =>
      ResumeStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static ResumeStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResumeStudySessionResponse>(
          ResumeStudySessionResponse.$_createMessage);
  static ResumeStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class StopStudySessionRequest extends $pb.GeneratedMessage {
  factory StopStudySessionRequest({
    $core.String? memo,
  }) {
    final result = StopStudySessionRequest._();
    if (memo != null) result.memo = memo;
    return result;
  }

  StopStudySessionRequest._();

  factory StopStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopStudySessionRequest()..mergeFromBuffer(data, registry);
  factory StopStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StopStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StopStudySessionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopStudySessionRequest copyWith(
          void Function(StopStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as StopStudySessionRequest))
          as StopStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StopStudySessionRequest() / StopStudySessionRequest.new instead')
  static StopStudySessionRequest create() => StopStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() => StopStudySessionRequest._();
  @$core.override
  StopStudySessionRequest createEmptyInstance() => StopStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static StopStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StopStudySessionRequest>(
          StopStudySessionRequest.$_createMessage);
  static StopStudySessionRequest? _defaultInstance;

  /// Replaces the memo when set.
  @$pb.TagNumber(1)
  $core.String get memo => $_getSZ(0);
  @$pb.TagNumber(1)
  set memo($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMemo() => $_has(0);
  @$pb.TagNumber(1)
  void clearMemo() => $_clearField(1);
}

class StopStudySessionResponse extends $pb.GeneratedMessage {
  factory StopStudySessionResponse({
    StudySession? session,
    StudyProgress? progress,
  }) {
    final result = StopStudySessionResponse._();
    if (session != null) result.session = session;
    if (progress != null) result.progress = progress;
    return result;
  }

  StopStudySessionResponse._();

  factory StopStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopStudySessionResponse()..mergeFromBuffer(data, registry);
  factory StopStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StopStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StopStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aOM<StudyProgress>(2, _omitFieldNames ? '' : 'progress',
        subBuilder: StudyProgress.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopStudySessionResponse copyWith(
          void Function(StopStudySessionResponse) updates) =>
      super.copyWith((message) => updates(message as StopStudySessionResponse))
          as StopStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StopStudySessionResponse() / StopStudySessionResponse.new instead')
  static StopStudySessionResponse create() => StopStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() => StopStudySessionResponse._();
  @$core.override
  StopStudySessionResponse createEmptyInstance() =>
      StopStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static StopStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StopStudySessionResponse>(
          StopStudySessionResponse.$_createMessage);
  static StopStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);

  /// The day's progress after this session.
  @$pb.TagNumber(2)
  StudyProgress get progress => $_getN(1);
  @$pb.TagNumber(2)
  set progress(StudyProgress value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasProgress() => $_has(1);
  @$pb.TagNumber(2)
  void clearProgress() => $_clearField(2);
  @$pb.TagNumber(2)
  StudyProgress ensureProgress() => $_ensure(1);
}

class HeartbeatStudySessionRequest extends $pb.GeneratedMessage {
  factory HeartbeatStudySessionRequest() => HeartbeatStudySessionRequest._();

  HeartbeatStudySessionRequest._();

  factory HeartbeatStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatStudySessionRequest()..mergeFromBuffer(data, registry);
  factory HeartbeatStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HeartbeatStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: HeartbeatStudySessionRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatStudySessionRequest copyWith(
          void Function(HeartbeatStudySessionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as HeartbeatStudySessionRequest))
          as HeartbeatStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HeartbeatStudySessionRequest() / HeartbeatStudySessionRequest.new instead')
  static HeartbeatStudySessionRequest create() =>
      HeartbeatStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      HeartbeatStudySessionRequest._();
  @$core.override
  HeartbeatStudySessionRequest createEmptyInstance() =>
      HeartbeatStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static HeartbeatStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HeartbeatStudySessionRequest>(
          HeartbeatStudySessionRequest.$_createMessage);
  static HeartbeatStudySessionRequest? _defaultInstance;
}

class HeartbeatStudySessionResponse extends $pb.GeneratedMessage {
  factory HeartbeatStudySessionResponse({
    StudySession? session,
    $core.int? heartbeatIntervalSeconds,
  }) {
    final result = HeartbeatStudySessionResponse._();
    if (session != null) result.session = session;
    if (heartbeatIntervalSeconds != null)
      result.heartbeatIntervalSeconds = heartbeatIntervalSeconds;
    return result;
  }

  HeartbeatStudySessionResponse._();

  factory HeartbeatStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatStudySessionResponse()..mergeFromBuffer(data, registry);
  factory HeartbeatStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HeartbeatStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: HeartbeatStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'heartbeatIntervalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatStudySessionResponse copyWith(
          void Function(HeartbeatStudySessionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as HeartbeatStudySessionResponse))
          as HeartbeatStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HeartbeatStudySessionResponse() / HeartbeatStudySessionResponse.new instead')
  static HeartbeatStudySessionResponse create() =>
      HeartbeatStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      HeartbeatStudySessionResponse._();
  @$core.override
  HeartbeatStudySessionResponse createEmptyInstance() =>
      HeartbeatStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static HeartbeatStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HeartbeatStudySessionResponse>(
          HeartbeatStudySessionResponse.$_createMessage);
  static HeartbeatStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get heartbeatIntervalSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set heartbeatIntervalSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHeartbeatIntervalSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearHeartbeatIntervalSeconds() => $_clearField(2);
}

class SkipStudyPhaseRequest extends $pb.GeneratedMessage {
  factory SkipStudyPhaseRequest() => SkipStudyPhaseRequest._();

  SkipStudyPhaseRequest._();

  factory SkipStudyPhaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipStudyPhaseRequest()..mergeFromBuffer(data, registry);
  factory SkipStudyPhaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipStudyPhaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SkipStudyPhaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SkipStudyPhaseRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipStudyPhaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipStudyPhaseRequest copyWith(
          void Function(SkipStudyPhaseRequest) updates) =>
      super.copyWith((message) => updates(message as SkipStudyPhaseRequest))
          as SkipStudyPhaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SkipStudyPhaseRequest() / SkipStudyPhaseRequest.new instead')
  static SkipStudyPhaseRequest create() => SkipStudyPhaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => SkipStudyPhaseRequest._();
  @$core.override
  SkipStudyPhaseRequest createEmptyInstance() => SkipStudyPhaseRequest._();
  @$core.pragma('dart2js:noInline')
  static SkipStudyPhaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SkipStudyPhaseRequest>(
          SkipStudyPhaseRequest.$_createMessage);
  static SkipStudyPhaseRequest? _defaultInstance;
}

class SkipStudyPhaseResponse extends $pb.GeneratedMessage {
  factory SkipStudyPhaseResponse({
    StudySession? session,
  }) {
    final result = SkipStudyPhaseResponse._();
    if (session != null) result.session = session;
    return result;
  }

  SkipStudyPhaseResponse._();

  factory SkipStudyPhaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipStudyPhaseResponse()..mergeFromBuffer(data, registry);
  factory SkipStudyPhaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipStudyPhaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SkipStudyPhaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SkipStudyPhaseResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipStudyPhaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipStudyPhaseResponse copyWith(
          void Function(SkipStudyPhaseResponse) updates) =>
      super.copyWith((message) => updates(message as SkipStudyPhaseResponse))
          as SkipStudyPhaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SkipStudyPhaseResponse() / SkipStudyPhaseResponse.new instead')
  static SkipStudyPhaseResponse create() => SkipStudyPhaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => SkipStudyPhaseResponse._();
  @$core.override
  SkipStudyPhaseResponse createEmptyInstance() => SkipStudyPhaseResponse._();
  @$core.pragma('dart2js:noInline')
  static SkipStudyPhaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SkipStudyPhaseResponse>(
          SkipStudyPhaseResponse.$_createMessage);
  static SkipStudyPhaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class GetCurrentStudySessionRequest extends $pb.GeneratedMessage {
  factory GetCurrentStudySessionRequest() => GetCurrentStudySessionRequest._();

  GetCurrentStudySessionRequest._();

  factory GetCurrentStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentStudySessionRequest()..mergeFromBuffer(data, registry);
  factory GetCurrentStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCurrentStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetCurrentStudySessionRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentStudySessionRequest copyWith(
          void Function(GetCurrentStudySessionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetCurrentStudySessionRequest))
          as GetCurrentStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCurrentStudySessionRequest() / GetCurrentStudySessionRequest.new instead')
  static GetCurrentStudySessionRequest create() =>
      GetCurrentStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetCurrentStudySessionRequest._();
  @$core.override
  GetCurrentStudySessionRequest createEmptyInstance() =>
      GetCurrentStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCurrentStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCurrentStudySessionRequest>(
          GetCurrentStudySessionRequest.$_createMessage);
  static GetCurrentStudySessionRequest? _defaultInstance;
}

class GetCurrentStudySessionResponse extends $pb.GeneratedMessage {
  factory GetCurrentStudySessionResponse({
    StudySession? session,
    $core.int? heartbeatIntervalSeconds,
    $core.int? idleTimeoutSeconds,
  }) {
    final result = GetCurrentStudySessionResponse._();
    if (session != null) result.session = session;
    if (heartbeatIntervalSeconds != null)
      result.heartbeatIntervalSeconds = heartbeatIntervalSeconds;
    if (idleTimeoutSeconds != null)
      result.idleTimeoutSeconds = idleTimeoutSeconds;
    return result;
  }

  GetCurrentStudySessionResponse._();

  factory GetCurrentStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentStudySessionResponse()..mergeFromBuffer(data, registry);
  factory GetCurrentStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCurrentStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetCurrentStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'heartbeatIntervalSeconds')
    ..aI(3, _omitFieldNames ? '' : 'idleTimeoutSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentStudySessionResponse copyWith(
          void Function(GetCurrentStudySessionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetCurrentStudySessionResponse))
          as GetCurrentStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCurrentStudySessionResponse() / GetCurrentStudySessionResponse.new instead')
  static GetCurrentStudySessionResponse create() =>
      GetCurrentStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetCurrentStudySessionResponse._();
  @$core.override
  GetCurrentStudySessionResponse createEmptyInstance() =>
      GetCurrentStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCurrentStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCurrentStudySessionResponse>(
          GetCurrentStudySessionResponse.$_createMessage);
  static GetCurrentStudySessionResponse? _defaultInstance;

  /// Unset when the caller is not studying.
  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get heartbeatIntervalSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set heartbeatIntervalSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHeartbeatIntervalSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearHeartbeatIntervalSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get idleTimeoutSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set idleTimeoutSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIdleTimeoutSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearIdleTimeoutSeconds() => $_clearField(3);
}

class LogStudySessionRequest extends $pb.GeneratedMessage {
  factory LogStudySessionRequest({
    $1.Timestamp? startedAt,
    $1.Timestamp? endedAt,
    $core.String? subjectId,
    $core.String? memo,
  }) {
    final result = LogStudySessionRequest._();
    if (startedAt != null) result.startedAt = startedAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (subjectId != null) result.subjectId = subjectId;
    if (memo != null) result.memo = memo;
    return result;
  }

  LogStudySessionRequest._();

  factory LogStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LogStudySessionRequest()..mergeFromBuffer(data, registry);
  factory LogStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LogStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LogStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: LogStudySessionRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'subjectId')
    ..aOS(4, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LogStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LogStudySessionRequest copyWith(
          void Function(LogStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as LogStudySessionRequest))
          as LogStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LogStudySessionRequest() / LogStudySessionRequest.new instead')
  static LogStudySessionRequest create() => LogStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() => LogStudySessionRequest._();
  @$core.override
  LogStudySessionRequest createEmptyInstance() => LogStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static LogStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LogStudySessionRequest>(
          LogStudySessionRequest.$_createMessage);
  static LogStudySessionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get startedAt => $_getN(0);
  @$pb.TagNumber(1)
  set startedAt($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStartedAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartedAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureStartedAt() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get endedAt => $_getN(1);
  @$pb.TagNumber(2)
  set endedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasEndedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureEndedAt() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get subjectId => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get memo => $_getSZ(3);
  @$pb.TagNumber(4)
  set memo($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMemo() => $_has(3);
  @$pb.TagNumber(4)
  void clearMemo() => $_clearField(4);
}

class LogStudySessionResponse extends $pb.GeneratedMessage {
  factory LogStudySessionResponse({
    StudySession? session,
  }) {
    final result = LogStudySessionResponse._();
    if (session != null) result.session = session;
    return result;
  }

  LogStudySessionResponse._();

  factory LogStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LogStudySessionResponse()..mergeFromBuffer(data, registry);
  factory LogStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LogStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LogStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: LogStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LogStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LogStudySessionResponse copyWith(
          void Function(LogStudySessionResponse) updates) =>
      super.copyWith((message) => updates(message as LogStudySessionResponse))
          as LogStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LogStudySessionResponse() / LogStudySessionResponse.new instead')
  static LogStudySessionResponse create() => LogStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() => LogStudySessionResponse._();
  @$core.override
  LogStudySessionResponse createEmptyInstance() => LogStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static LogStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LogStudySessionResponse>(
          LogStudySessionResponse.$_createMessage);
  static LogStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class UpdateStudySessionRequest extends $pb.GeneratedMessage {
  factory UpdateStudySessionRequest({
    $core.String? sessionId,
    $core.String? subjectId,
    $core.String? memo,
    $1.Timestamp? startedAt,
    $1.Timestamp? endedAt,
  }) {
    final result = UpdateStudySessionRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    if (subjectId != null) result.subjectId = subjectId;
    if (memo != null) result.memo = memo;
    if (startedAt != null) result.startedAt = startedAt;
    if (endedAt != null) result.endedAt = endedAt;
    return result;
  }

  UpdateStudySessionRequest._();

  factory UpdateStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudySessionRequest()..mergeFromBuffer(data, registry);
  factory UpdateStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateStudySessionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aOS(2, _omitFieldNames ? '' : 'subjectId')
    ..aOS(3, _omitFieldNames ? '' : 'memo')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudySessionRequest copyWith(
          void Function(UpdateStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateStudySessionRequest))
          as UpdateStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateStudySessionRequest() / UpdateStudySessionRequest.new instead')
  static UpdateStudySessionRequest create() => UpdateStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateStudySessionRequest._();
  @$core.override
  UpdateStudySessionRequest createEmptyInstance() =>
      UpdateStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStudySessionRequest>(
          UpdateStudySessionRequest.$_createMessage);
  static UpdateStudySessionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  /// An empty string clears the subject.
  @$pb.TagNumber(2)
  $core.String get subjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set subjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get memo => $_getSZ(2);
  @$pb.TagNumber(3)
  set memo($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMemo() => $_has(2);
  @$pb.TagNumber(3)
  void clearMemo() => $_clearField(3);

  /// Finished sessions only; both together. A session logged by hand then
  /// counts as one uninterrupted stretch between them. A session the server
  /// timed can only be shortened: the new start and end must lie within the
  /// time it counted (TIME_RANGE_INVALID otherwise), and pauses and breaks
  /// inside stay uncounted.
  @$pb.TagNumber(4)
  $1.Timestamp get startedAt => $_getN(3);
  @$pb.TagNumber(4)
  set startedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartedAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get endedAt => $_getN(4);
  @$pb.TagNumber(5)
  set endedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasEndedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearEndedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureEndedAt() => $_ensure(4);
}

class UpdateStudySessionResponse extends $pb.GeneratedMessage {
  factory UpdateStudySessionResponse({
    StudySession? session,
  }) {
    final result = UpdateStudySessionResponse._();
    if (session != null) result.session = session;
    return result;
  }

  UpdateStudySessionResponse._();

  factory UpdateStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudySessionResponse()..mergeFromBuffer(data, registry);
  factory UpdateStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateStudySessionResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudySessionResponse copyWith(
          void Function(UpdateStudySessionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateStudySessionResponse))
          as UpdateStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateStudySessionResponse() / UpdateStudySessionResponse.new instead')
  static UpdateStudySessionResponse create() => UpdateStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateStudySessionResponse._();
  @$core.override
  UpdateStudySessionResponse createEmptyInstance() =>
      UpdateStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStudySessionResponse>(
          UpdateStudySessionResponse.$_createMessage);
  static UpdateStudySessionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class DeleteStudySessionRequest extends $pb.GeneratedMessage {
  factory DeleteStudySessionRequest({
    $core.String? sessionId,
  }) {
    final result = DeleteStudySessionRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    return result;
  }

  DeleteStudySessionRequest._();

  factory DeleteStudySessionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStudySessionRequest()..mergeFromBuffer(data, registry);
  factory DeleteStudySessionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStudySessionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStudySessionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteStudySessionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStudySessionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStudySessionRequest copyWith(
          void Function(DeleteStudySessionRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteStudySessionRequest))
          as DeleteStudySessionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteStudySessionRequest() / DeleteStudySessionRequest.new instead')
  static DeleteStudySessionRequest create() => DeleteStudySessionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteStudySessionRequest._();
  @$core.override
  DeleteStudySessionRequest createEmptyInstance() =>
      DeleteStudySessionRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteStudySessionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStudySessionRequest>(
          DeleteStudySessionRequest.$_createMessage);
  static DeleteStudySessionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);
}

class DeleteStudySessionResponse extends $pb.GeneratedMessage {
  factory DeleteStudySessionResponse() => DeleteStudySessionResponse._();

  DeleteStudySessionResponse._();

  factory DeleteStudySessionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStudySessionResponse()..mergeFromBuffer(data, registry);
  factory DeleteStudySessionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStudySessionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStudySessionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteStudySessionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStudySessionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStudySessionResponse copyWith(
          void Function(DeleteStudySessionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteStudySessionResponse))
          as DeleteStudySessionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteStudySessionResponse() / DeleteStudySessionResponse.new instead')
  static DeleteStudySessionResponse create() => DeleteStudySessionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteStudySessionResponse._();
  @$core.override
  DeleteStudySessionResponse createEmptyInstance() =>
      DeleteStudySessionResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteStudySessionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStudySessionResponse>(
          DeleteStudySessionResponse.$_createMessage);
  static DeleteStudySessionResponse? _defaultInstance;
}

class ListStudySessionsRequest extends $pb.GeneratedMessage {
  factory ListStudySessionsRequest({
    $0.PageRequest? page,
    $core.String? subjectId,
    $core.String? fromDate,
    $core.String? toDate,
  }) {
    final result = ListStudySessionsRequest._();
    if (page != null) result.page = page;
    if (subjectId != null) result.subjectId = subjectId;
    if (fromDate != null) result.fromDate = fromDate;
    if (toDate != null) result.toDate = toDate;
    return result;
  }

  ListStudySessionsRequest._();

  factory ListStudySessionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudySessionsRequest()..mergeFromBuffer(data, registry);
  factory ListStudySessionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudySessionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudySessionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudySessionsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'subjectId')
    ..aOS(3, _omitFieldNames ? '' : 'fromDate')
    ..aOS(4, _omitFieldNames ? '' : 'toDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudySessionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudySessionsRequest copyWith(
          void Function(ListStudySessionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListStudySessionsRequest))
          as ListStudySessionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudySessionsRequest() / ListStudySessionsRequest.new instead')
  static ListStudySessionsRequest create() => ListStudySessionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStudySessionsRequest._();
  @$core.override
  ListStudySessionsRequest createEmptyInstance() =>
      ListStudySessionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStudySessionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudySessionsRequest>(
          ListStudySessionsRequest.$_createMessage);
  static ListStudySessionsRequest? _defaultInstance;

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

  /// Only sessions of this subject.
  @$pb.TagNumber(2)
  $core.String get subjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set subjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectId() => $_clearField(2);

  /// Only sessions started on or after / on or before these dates.
  @$pb.TagNumber(3)
  $core.String get fromDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set fromDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFromDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearFromDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get toDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set toDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasToDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearToDate() => $_clearField(4);
}

class ListStudySessionsResponse extends $pb.GeneratedMessage {
  factory ListStudySessionsResponse({
    $core.Iterable<StudySession>? sessions,
    $0.PageInfo? page,
  }) {
    final result = ListStudySessionsResponse._();
    if (sessions != null) result.sessions.addAll(sessions);
    if (page != null) result.page = page;
    return result;
  }

  ListStudySessionsResponse._();

  factory ListStudySessionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudySessionsResponse()..mergeFromBuffer(data, registry);
  factory ListStudySessionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudySessionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudySessionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudySessionsResponse.$_createMessage)
    ..pPM<StudySession>(1, _omitFieldNames ? '' : 'sessions',
        subBuilder: StudySession.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudySessionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudySessionsResponse copyWith(
          void Function(ListStudySessionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListStudySessionsResponse))
          as ListStudySessionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudySessionsResponse() / ListStudySessionsResponse.new instead')
  static ListStudySessionsResponse create() => ListStudySessionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListStudySessionsResponse._();
  @$core.override
  ListStudySessionsResponse createEmptyInstance() =>
      ListStudySessionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStudySessionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudySessionsResponse>(
          ListStudySessionsResponse.$_createMessage);
  static ListStudySessionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StudySession> get sessions => $_getList(0);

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

class DayTotal extends $pb.GeneratedMessage {
  factory DayTotal({
    $core.String? date,
    $core.int? seconds,
  }) {
    final result = DayTotal._();
    if (date != null) result.date = date;
    if (seconds != null) result.seconds = seconds;
    return result;
  }

  DayTotal._();

  factory DayTotal.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayTotal()..mergeFromBuffer(data, registry);
  factory DayTotal.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayTotal()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DayTotal',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DayTotal.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'seconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayTotal clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayTotal copyWith(void Function(DayTotal) updates) =>
      super.copyWith((message) => updates(message as DayTotal)) as DayTotal;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DayTotal() / DayTotal.new instead')
  static DayTotal create() => DayTotal._();
  static $pb.GeneratedMessage $_createMessage() => DayTotal._();
  @$core.override
  DayTotal createEmptyInstance() => DayTotal._();
  @$core.pragma('dart2js:noInline')
  static DayTotal getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DayTotal>(DayTotal.$_createMessage);
  static DayTotal? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get seconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set seconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeconds() => $_clearField(2);
}

class SubjectTotal extends $pb.GeneratedMessage {
  factory SubjectTotal({
    Subject? subject,
    $core.int? seconds,
  }) {
    final result = SubjectTotal._();
    if (subject != null) result.subject = subject;
    if (seconds != null) result.seconds = seconds;
    return result;
  }

  SubjectTotal._();

  factory SubjectTotal.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectTotal()..mergeFromBuffer(data, registry);
  factory SubjectTotal.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectTotal()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubjectTotal',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SubjectTotal.$_createMessage)
    ..aOM<Subject>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'seconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectTotal clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectTotal copyWith(void Function(SubjectTotal) updates) =>
      super.copyWith((message) => updates(message as SubjectTotal))
          as SubjectTotal;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubjectTotal() / SubjectTotal.new instead')
  static SubjectTotal create() => SubjectTotal._();
  static $pb.GeneratedMessage $_createMessage() => SubjectTotal._();
  @$core.override
  SubjectTotal createEmptyInstance() => SubjectTotal._();
  @$core.pragma('dart2js:noInline')
  static SubjectTotal getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubjectTotal>(
          SubjectTotal.$_createMessage);
  static SubjectTotal? _defaultInstance;

  /// Unset for time without a subject.
  @$pb.TagNumber(1)
  Subject get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject(Subject value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  Subject ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get seconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set seconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeconds() => $_clearField(2);
}

class GetStudySummaryRequest extends $pb.GeneratedMessage {
  factory GetStudySummaryRequest({
    StatsPeriod? period,
    $core.String? anchorDate,
  }) {
    final result = GetStudySummaryRequest._();
    if (period != null) result.period = period;
    if (anchorDate != null) result.anchorDate = anchorDate;
    return result;
  }

  GetStudySummaryRequest._();

  factory GetStudySummaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudySummaryRequest()..mergeFromBuffer(data, registry);
  factory GetStudySummaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudySummaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudySummaryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudySummaryRequest.$_createMessage)
    ..aE<StatsPeriod>(1, _omitFieldNames ? '' : 'period',
        enumValues: StatsPeriod.values)
    ..aOS(2, _omitFieldNames ? '' : 'anchorDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudySummaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudySummaryRequest copyWith(
          void Function(GetStudySummaryRequest) updates) =>
      super.copyWith((message) => updates(message as GetStudySummaryRequest))
          as GetStudySummaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudySummaryRequest() / GetStudySummaryRequest.new instead')
  static GetStudySummaryRequest create() => GetStudySummaryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStudySummaryRequest._();
  @$core.override
  GetStudySummaryRequest createEmptyInstance() => GetStudySummaryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStudySummaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudySummaryRequest>(
          GetStudySummaryRequest.$_createMessage);
  static GetStudySummaryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  StatsPeriod get period => $_getN(0);
  @$pb.TagNumber(1)
  set period(StatsPeriod value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPeriod() => $_has(0);
  @$pb.TagNumber(1)
  void clearPeriod() => $_clearField(1);

  /// Any date inside the period; today when empty.
  @$pb.TagNumber(2)
  $core.String get anchorDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set anchorDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAnchorDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnchorDate() => $_clearField(2);
}

class GetStudySummaryResponse extends $pb.GeneratedMessage {
  factory GetStudySummaryResponse({
    $core.String? startDate,
    $core.String? endDate,
    $core.int? totalSeconds,
    $core.int? previousTotalSeconds,
    $core.Iterable<DayTotal>? days,
    $core.Iterable<SubjectTotal>? subjects,
  }) {
    final result = GetStudySummaryResponse._();
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (totalSeconds != null) result.totalSeconds = totalSeconds;
    if (previousTotalSeconds != null)
      result.previousTotalSeconds = previousTotalSeconds;
    if (days != null) result.days.addAll(days);
    if (subjects != null) result.subjects.addAll(subjects);
    return result;
  }

  GetStudySummaryResponse._();

  factory GetStudySummaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudySummaryResponse()..mergeFromBuffer(data, registry);
  factory GetStudySummaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudySummaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudySummaryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudySummaryResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..aI(3, _omitFieldNames ? '' : 'totalSeconds')
    ..aI(4, _omitFieldNames ? '' : 'previousTotalSeconds')
    ..pPM<DayTotal>(5, _omitFieldNames ? '' : 'days',
        subBuilder: DayTotal.$_createMessage)
    ..pPM<SubjectTotal>(6, _omitFieldNames ? '' : 'subjects',
        subBuilder: SubjectTotal.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudySummaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudySummaryResponse copyWith(
          void Function(GetStudySummaryResponse) updates) =>
      super.copyWith((message) => updates(message as GetStudySummaryResponse))
          as GetStudySummaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudySummaryResponse() / GetStudySummaryResponse.new instead')
  static GetStudySummaryResponse create() => GetStudySummaryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStudySummaryResponse._();
  @$core.override
  GetStudySummaryResponse createEmptyInstance() => GetStudySummaryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStudySummaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudySummaryResponse>(
          GetStudySummaryResponse.$_createMessage);
  static GetStudySummaryResponse? _defaultInstance;

  /// First and last day of the period, inclusive.
  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get totalSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set totalSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotalSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotalSeconds() => $_clearField(3);

  /// The period before, for "先週より+2時間".
  @$pb.TagNumber(4)
  $core.int get previousTotalSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set previousTotalSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPreviousTotalSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearPreviousTotalSeconds() => $_clearField(4);

  /// Every day of the period, including days without study.
  @$pb.TagNumber(5)
  $pb.PbList<DayTotal> get days => $_getList(4);

  /// Most studied first.
  @$pb.TagNumber(6)
  $pb.PbList<SubjectTotal> get subjects => $_getList(5);
}

/// Today against the goal, and the streak.
class StudyProgress extends $pb.GeneratedMessage {
  factory StudyProgress({
    $core.String? date,
    $core.int? todaySeconds,
    $core.int? goalMinutes,
    $core.bool? goalReached,
    $core.int? streakDays,
    $core.int? longestStreakDays,
    $core.int? weekSeconds,
    $fixnum.Int64? totalSeconds,
  }) {
    final result = StudyProgress._();
    if (date != null) result.date = date;
    if (todaySeconds != null) result.todaySeconds = todaySeconds;
    if (goalMinutes != null) result.goalMinutes = goalMinutes;
    if (goalReached != null) result.goalReached = goalReached;
    if (streakDays != null) result.streakDays = streakDays;
    if (longestStreakDays != null) result.longestStreakDays = longestStreakDays;
    if (weekSeconds != null) result.weekSeconds = weekSeconds;
    if (totalSeconds != null) result.totalSeconds = totalSeconds;
    return result;
  }

  StudyProgress._();

  factory StudyProgress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyProgress()..mergeFromBuffer(data, registry);
  factory StudyProgress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyProgress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StudyProgress',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StudyProgress.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'todaySeconds')
    ..aI(3, _omitFieldNames ? '' : 'goalMinutes')
    ..aOB(4, _omitFieldNames ? '' : 'goalReached')
    ..aI(5, _omitFieldNames ? '' : 'streakDays')
    ..aI(6, _omitFieldNames ? '' : 'longestStreakDays')
    ..aI(7, _omitFieldNames ? '' : 'weekSeconds')
    ..aInt64(8, _omitFieldNames ? '' : 'totalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyProgress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyProgress copyWith(void Function(StudyProgress) updates) =>
      super.copyWith((message) => updates(message as StudyProgress))
          as StudyProgress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StudyProgress() / StudyProgress.new instead')
  static StudyProgress create() => StudyProgress._();
  static $pb.GeneratedMessage $_createMessage() => StudyProgress._();
  @$core.override
  StudyProgress createEmptyInstance() => StudyProgress._();
  @$core.pragma('dart2js:noInline')
  static StudyProgress getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StudyProgress>(
          StudyProgress.$_createMessage);
  static StudyProgress? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get todaySeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set todaySeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTodaySeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearTodaySeconds() => $_clearField(2);

  /// The daily goal (0 = none).
  @$pb.TagNumber(3)
  $core.int get goalMinutes => $_getIZ(2);
  @$pb.TagNumber(3)
  set goalMinutes($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasGoalMinutes() => $_has(2);
  @$pb.TagNumber(3)
  void clearGoalMinutes() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get goalReached => $_getBF(3);
  @$pb.TagNumber(4)
  set goalReached($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGoalReached() => $_has(3);
  @$pb.TagNumber(4)
  void clearGoalReached() => $_clearField(4);

  /// Consecutive days, ending today or yesterday, on which the goal was
  /// reached — or, without a goal, on which the user studied at all.
  @$pb.TagNumber(5)
  $core.int get streakDays => $_getIZ(4);
  @$pb.TagNumber(5)
  set streakDays($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStreakDays() => $_has(4);
  @$pb.TagNumber(5)
  void clearStreakDays() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get longestStreakDays => $_getIZ(5);
  @$pb.TagNumber(6)
  set longestStreakDays($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLongestStreakDays() => $_has(5);
  @$pb.TagNumber(6)
  void clearLongestStreakDays() => $_clearField(6);

  /// Monday until today.
  @$pb.TagNumber(7)
  $core.int get weekSeconds => $_getIZ(6);
  @$pb.TagNumber(7)
  set weekSeconds($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWeekSeconds() => $_has(6);
  @$pb.TagNumber(7)
  void clearWeekSeconds() => $_clearField(7);

  /// Everything ever logged.
  @$pb.TagNumber(8)
  $fixnum.Int64 get totalSeconds => $_getI64(7);
  @$pb.TagNumber(8)
  set totalSeconds($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTotalSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearTotalSeconds() => $_clearField(8);
}

class GetStudyProgressRequest extends $pb.GeneratedMessage {
  factory GetStudyProgressRequest() => GetStudyProgressRequest._();

  GetStudyProgressRequest._();

  factory GetStudyProgressRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyProgressRequest()..mergeFromBuffer(data, registry);
  factory GetStudyProgressRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyProgressRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyProgressRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyProgressRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyProgressRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyProgressRequest copyWith(
          void Function(GetStudyProgressRequest) updates) =>
      super.copyWith((message) => updates(message as GetStudyProgressRequest))
          as GetStudyProgressRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyProgressRequest() / GetStudyProgressRequest.new instead')
  static GetStudyProgressRequest create() => GetStudyProgressRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyProgressRequest._();
  @$core.override
  GetStudyProgressRequest createEmptyInstance() => GetStudyProgressRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStudyProgressRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyProgressRequest>(
          GetStudyProgressRequest.$_createMessage);
  static GetStudyProgressRequest? _defaultInstance;
}

class GetStudyProgressResponse extends $pb.GeneratedMessage {
  factory GetStudyProgressResponse({
    StudyProgress? progress,
  }) {
    final result = GetStudyProgressResponse._();
    if (progress != null) result.progress = progress;
    return result;
  }

  GetStudyProgressResponse._();

  factory GetStudyProgressResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyProgressResponse()..mergeFromBuffer(data, registry);
  factory GetStudyProgressResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyProgressResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyProgressResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyProgressResponse.$_createMessage)
    ..aOM<StudyProgress>(1, _omitFieldNames ? '' : 'progress',
        subBuilder: StudyProgress.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyProgressResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyProgressResponse copyWith(
          void Function(GetStudyProgressResponse) updates) =>
      super.copyWith((message) => updates(message as GetStudyProgressResponse))
          as GetStudyProgressResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyProgressResponse() / GetStudyProgressResponse.new instead')
  static GetStudyProgressResponse create() => GetStudyProgressResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyProgressResponse._();
  @$core.override
  GetStudyProgressResponse createEmptyInstance() =>
      GetStudyProgressResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStudyProgressResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyProgressResponse>(
          GetStudyProgressResponse.$_createMessage);
  static GetStudyProgressResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyProgress get progress => $_getN(0);
  @$pb.TagNumber(1)
  set progress(StudyProgress value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProgress() => $_has(0);
  @$pb.TagNumber(1)
  void clearProgress() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyProgress ensureProgress() => $_ensure(0);
}

class GetStudyHeatmapRequest extends $pb.GeneratedMessage {
  factory GetStudyHeatmapRequest({
    $core.String? userId,
    $core.String? endDate,
    $core.int? days,
  }) {
    final result = GetStudyHeatmapRequest._();
    if (userId != null) result.userId = userId;
    if (endDate != null) result.endDate = endDate;
    if (days != null) result.days = days;
    return result;
  }

  GetStudyHeatmapRequest._();

  factory GetStudyHeatmapRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyHeatmapRequest()..mergeFromBuffer(data, registry);
  factory GetStudyHeatmapRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyHeatmapRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyHeatmapRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyHeatmapRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..aI(3, _omitFieldNames ? '' : 'days')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyHeatmapRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyHeatmapRequest copyWith(
          void Function(GetStudyHeatmapRequest) updates) =>
      super.copyWith((message) => updates(message as GetStudyHeatmapRequest))
          as GetStudyHeatmapRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyHeatmapRequest() / GetStudyHeatmapRequest.new instead')
  static GetStudyHeatmapRequest create() => GetStudyHeatmapRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyHeatmapRequest._();
  @$core.override
  GetStudyHeatmapRequest createEmptyInstance() => GetStudyHeatmapRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStudyHeatmapRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyHeatmapRequest>(
          GetStudyHeatmapRequest.$_createMessage);
  static GetStudyHeatmapRequest? _defaultInstance;

  /// A friend; the caller when empty.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Last day of the calendar; today when empty.
  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);

  /// Days covered, ending at `end_date`: 1-371, 365 when zero.
  @$pb.TagNumber(3)
  $core.int get days => $_getIZ(2);
  @$pb.TagNumber(3)
  set days($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDays() => $_has(2);
  @$pb.TagNumber(3)
  void clearDays() => $_clearField(3);
}

class GetStudyHeatmapResponse extends $pb.GeneratedMessage {
  factory GetStudyHeatmapResponse({
    $core.String? startDate,
    $core.String? endDate,
    $core.Iterable<DayTotal>? days,
    $core.int? maxSeconds,
    $core.int? totalSeconds,
  }) {
    final result = GetStudyHeatmapResponse._();
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (days != null) result.days.addAll(days);
    if (maxSeconds != null) result.maxSeconds = maxSeconds;
    if (totalSeconds != null) result.totalSeconds = totalSeconds;
    return result;
  }

  GetStudyHeatmapResponse._();

  factory GetStudyHeatmapResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyHeatmapResponse()..mergeFromBuffer(data, registry);
  factory GetStudyHeatmapResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyHeatmapResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyHeatmapResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyHeatmapResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..pPM<DayTotal>(3, _omitFieldNames ? '' : 'days',
        subBuilder: DayTotal.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'maxSeconds')
    ..aI(5, _omitFieldNames ? '' : 'totalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyHeatmapResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyHeatmapResponse copyWith(
          void Function(GetStudyHeatmapResponse) updates) =>
      super.copyWith((message) => updates(message as GetStudyHeatmapResponse))
          as GetStudyHeatmapResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyHeatmapResponse() / GetStudyHeatmapResponse.new instead')
  static GetStudyHeatmapResponse create() => GetStudyHeatmapResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyHeatmapResponse._();
  @$core.override
  GetStudyHeatmapResponse createEmptyInstance() => GetStudyHeatmapResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStudyHeatmapResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyHeatmapResponse>(
          GetStudyHeatmapResponse.$_createMessage);
  static GetStudyHeatmapResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);

  /// Days with study time only.
  @$pb.TagNumber(3)
  $pb.PbList<DayTotal> get days => $_getList(2);

  /// The busiest day's time, to scale the colours.
  @$pb.TagNumber(4)
  $core.int get maxSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set maxSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMaxSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearMaxSeconds() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get totalSeconds => $_getIZ(4);
  @$pb.TagNumber(5)
  set totalSeconds($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTotalSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearTotalSeconds() => $_clearField(5);
}

/// A friend who is studying right now.
class StudyingFriend extends $pb.GeneratedMessage {
  factory StudyingFriend({
    $0.UserSummary? user,
    $core.String? sessionId,
    SessionState? state,
    SubjectLabel? subject,
    $1.Timestamp? startedAt,
    $core.int? studiedSeconds,
    TimerPhase? phase,
    $core.String? roomId,
    $core.String? roomTitle,
    $1.Timestamp? serverTime,
  }) {
    final result = StudyingFriend._();
    if (user != null) result.user = user;
    if (sessionId != null) result.sessionId = sessionId;
    if (state != null) result.state = state;
    if (subject != null) result.subject = subject;
    if (startedAt != null) result.startedAt = startedAt;
    if (studiedSeconds != null) result.studiedSeconds = studiedSeconds;
    if (phase != null) result.phase = phase;
    if (roomId != null) result.roomId = roomId;
    if (roomTitle != null) result.roomTitle = roomTitle;
    if (serverTime != null) result.serverTime = serverTime;
    return result;
  }

  StudyingFriend._();

  factory StudyingFriend.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyingFriend()..mergeFromBuffer(data, registry);
  factory StudyingFriend.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyingFriend()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StudyingFriend',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StudyingFriend.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'sessionId')
    ..aE<SessionState>(3, _omitFieldNames ? '' : 'state',
        enumValues: SessionState.values)
    ..aOM<SubjectLabel>(4, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectLabel.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'studiedSeconds')
    ..aE<TimerPhase>(7, _omitFieldNames ? '' : 'phase',
        enumValues: TimerPhase.values)
    ..aOS(8, _omitFieldNames ? '' : 'roomId')
    ..aOS(9, _omitFieldNames ? '' : 'roomTitle')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyingFriend clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyingFriend copyWith(void Function(StudyingFriend) updates) =>
      super.copyWith((message) => updates(message as StudyingFriend))
          as StudyingFriend;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StudyingFriend() / StudyingFriend.new instead')
  static StudyingFriend create() => StudyingFriend._();
  static $pb.GeneratedMessage $_createMessage() => StudyingFriend._();
  @$core.override
  StudyingFriend createEmptyInstance() => StudyingFriend._();
  @$core.pragma('dart2js:noInline')
  static StudyingFriend getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StudyingFriend>(
          StudyingFriend.$_createMessage);
  static StudyingFriend? _defaultInstance;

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
  $core.String get sessionId => $_getSZ(1);
  @$pb.TagNumber(2)
  set sessionId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSessionId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSessionId() => $_clearField(2);

  /// RUNNING or PAUSED.
  @$pb.TagNumber(3)
  SessionState get state => $_getN(2);
  @$pb.TagNumber(3)
  set state(SessionState value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasState() => $_has(2);
  @$pb.TagNumber(3)
  void clearState() => $_clearField(3);

  /// Unset when they study without a subject.
  @$pb.TagNumber(4)
  SubjectLabel get subject => $_getN(3);
  @$pb.TagNumber(4)
  set subject(SubjectLabel value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSubject() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubject() => $_clearField(4);
  @$pb.TagNumber(4)
  SubjectLabel ensureSubject() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get startedAt => $_getN(4);
  @$pb.TagNumber(5)
  set startedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStartedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearStartedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureStartedAt() => $_ensure(4);

  /// Study time of this session at `server_time`.
  @$pb.TagNumber(6)
  $core.int get studiedSeconds => $_getIZ(5);
  @$pb.TagNumber(6)
  set studiedSeconds($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasStudiedSeconds() => $_has(5);
  @$pb.TagNumber(6)
  void clearStudiedSeconds() => $_clearField(6);

  /// WORK, or a break of their pomodoro.
  @$pb.TagNumber(7)
  TimerPhase get phase => $_getN(6);
  @$pb.TagNumber(7)
  set phase(TimerPhase value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPhase() => $_has(6);
  @$pb.TagNumber(7)
  void clearPhase() => $_clearField(7);

  /// The study room they are in, when the caller may enter it.
  @$pb.TagNumber(8)
  $core.String get roomId => $_getSZ(7);
  @$pb.TagNumber(8)
  set roomId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRoomId() => $_has(7);
  @$pb.TagNumber(8)
  void clearRoomId() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get roomTitle => $_getSZ(8);
  @$pb.TagNumber(9)
  set roomTitle($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRoomTitle() => $_has(8);
  @$pb.TagNumber(9)
  void clearRoomTitle() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get serverTime => $_getN(9);
  @$pb.TagNumber(10)
  set serverTime($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasServerTime() => $_has(9);
  @$pb.TagNumber(10)
  void clearServerTime() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureServerTime() => $_ensure(9);
}

class ListStudyingFriendsRequest extends $pb.GeneratedMessage {
  factory ListStudyingFriendsRequest() => ListStudyingFriendsRequest._();

  ListStudyingFriendsRequest._();

  factory ListStudyingFriendsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyingFriendsRequest()..mergeFromBuffer(data, registry);
  factory ListStudyingFriendsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyingFriendsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyingFriendsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyingFriendsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyingFriendsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyingFriendsRequest copyWith(
          void Function(ListStudyingFriendsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListStudyingFriendsRequest))
          as ListStudyingFriendsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyingFriendsRequest() / ListStudyingFriendsRequest.new instead')
  static ListStudyingFriendsRequest create() => ListStudyingFriendsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListStudyingFriendsRequest._();
  @$core.override
  ListStudyingFriendsRequest createEmptyInstance() =>
      ListStudyingFriendsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStudyingFriendsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyingFriendsRequest>(
          ListStudyingFriendsRequest.$_createMessage);
  static ListStudyingFriendsRequest? _defaultInstance;
}

class ListStudyingFriendsResponse extends $pb.GeneratedMessage {
  factory ListStudyingFriendsResponse({
    $core.Iterable<StudyingFriend>? friends,
  }) {
    final result = ListStudyingFriendsResponse._();
    if (friends != null) result.friends.addAll(friends);
    return result;
  }

  ListStudyingFriendsResponse._();

  factory ListStudyingFriendsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyingFriendsResponse()..mergeFromBuffer(data, registry);
  factory ListStudyingFriendsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyingFriendsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyingFriendsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyingFriendsResponse.$_createMessage)
    ..pPM<StudyingFriend>(1, _omitFieldNames ? '' : 'friends',
        subBuilder: StudyingFriend.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyingFriendsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyingFriendsResponse copyWith(
          void Function(ListStudyingFriendsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListStudyingFriendsResponse))
          as ListStudyingFriendsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyingFriendsResponse() / ListStudyingFriendsResponse.new instead')
  static ListStudyingFriendsResponse create() =>
      ListStudyingFriendsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListStudyingFriendsResponse._();
  @$core.override
  ListStudyingFriendsResponse createEmptyInstance() =>
      ListStudyingFriendsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStudyingFriendsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyingFriendsResponse>(
          ListStudyingFriendsResponse.$_createMessage);
  static ListStudyingFriendsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StudyingFriend> get friends => $_getList(0);
}

class GetStudyRankingRequest extends $pb.GeneratedMessage {
  factory GetStudyRankingRequest({
    $core.String? anchorDate,
  }) {
    final result = GetStudyRankingRequest._();
    if (anchorDate != null) result.anchorDate = anchorDate;
    return result;
  }

  GetStudyRankingRequest._();

  factory GetStudyRankingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRankingRequest()..mergeFromBuffer(data, registry);
  factory GetStudyRankingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRankingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyRankingRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyRankingRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'anchorDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRankingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRankingRequest copyWith(
          void Function(GetStudyRankingRequest) updates) =>
      super.copyWith((message) => updates(message as GetStudyRankingRequest))
          as GetStudyRankingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyRankingRequest() / GetStudyRankingRequest.new instead')
  static GetStudyRankingRequest create() => GetStudyRankingRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyRankingRequest._();
  @$core.override
  GetStudyRankingRequest createEmptyInstance() => GetStudyRankingRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStudyRankingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyRankingRequest>(
          GetStudyRankingRequest.$_createMessage);
  static GetStudyRankingRequest? _defaultInstance;

  /// Any date inside the week; today when empty.
  @$pb.TagNumber(1)
  $core.String get anchorDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set anchorDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAnchorDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnchorDate() => $_clearField(1);
}

class RankingEntry extends $pb.GeneratedMessage {
  factory RankingEntry({
    $core.int? rank,
    $0.UserSummary? user,
    $core.int? seconds,
    $core.bool? me,
  }) {
    final result = RankingEntry._();
    if (rank != null) result.rank = rank;
    if (user != null) result.user = user;
    if (seconds != null) result.seconds = seconds;
    if (me != null) result.me = me;
    return result;
  }

  RankingEntry._();

  factory RankingEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RankingEntry()..mergeFromBuffer(data, registry);
  factory RankingEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RankingEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RankingEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RankingEntry.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'rank')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'seconds')
    ..aOB(4, _omitFieldNames ? '' : 'me')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RankingEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RankingEntry copyWith(void Function(RankingEntry) updates) =>
      super.copyWith((message) => updates(message as RankingEntry))
          as RankingEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RankingEntry() / RankingEntry.new instead')
  static RankingEntry create() => RankingEntry._();
  static $pb.GeneratedMessage $_createMessage() => RankingEntry._();
  @$core.override
  RankingEntry createEmptyInstance() => RankingEntry._();
  @$core.pragma('dart2js:noInline')
  static RankingEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RankingEntry>(
          RankingEntry.$_createMessage);
  static RankingEntry? _defaultInstance;

  /// 1-based; equal times share a rank.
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
  $core.int get seconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set seconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearSeconds() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get me => $_getBF(3);
  @$pb.TagNumber(4)
  set me($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMe() => $_has(3);
  @$pb.TagNumber(4)
  void clearMe() => $_clearField(4);
}

class GetStudyRankingResponse extends $pb.GeneratedMessage {
  factory GetStudyRankingResponse({
    $core.bool? joined,
    $core.String? startDate,
    $core.String? endDate,
    $core.Iterable<RankingEntry>? entries,
  }) {
    final result = GetStudyRankingResponse._();
    if (joined != null) result.joined = joined;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (entries != null) result.entries.addAll(entries);
    return result;
  }

  GetStudyRankingResponse._();

  factory GetStudyRankingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRankingResponse()..mergeFromBuffer(data, registry);
  factory GetStudyRankingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRankingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyRankingResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyRankingResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'joined')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOS(3, _omitFieldNames ? '' : 'endDate')
    ..pPM<RankingEntry>(4, _omitFieldNames ? '' : 'entries',
        subBuilder: RankingEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRankingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRankingResponse copyWith(
          void Function(GetStudyRankingResponse) updates) =>
      super.copyWith((message) => updates(message as GetStudyRankingResponse))
          as GetStudyRankingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyRankingResponse() / GetStudyRankingResponse.new instead')
  static GetStudyRankingResponse create() => GetStudyRankingResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyRankingResponse._();
  @$core.override
  GetStudyRankingResponse createEmptyInstance() => GetStudyRankingResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStudyRankingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyRankingResponse>(
          GetStudyRankingResponse.$_createMessage);
  static GetStudyRankingResponse? _defaultInstance;

  /// Whether the caller takes part. False: `entries` is empty.
  @$pb.TagNumber(1)
  $core.bool get joined => $_getBF(0);
  @$pb.TagNumber(1)
  set joined($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasJoined() => $_has(0);
  @$pb.TagNumber(1)
  void clearJoined() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get endDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set endDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndDate() => $_clearField(3);

  /// Most study time first; up to 100.
  @$pb.TagNumber(4)
  $pb.PbList<RankingEntry> get entries => $_getList(3);
}

class CheerStudyRequest extends $pb.GeneratedMessage {
  factory CheerStudyRequest({
    $core.String? userId,
  }) {
    final result = CheerStudyRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  CheerStudyRequest._();

  factory CheerStudyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheerStudyRequest()..mergeFromBuffer(data, registry);
  factory CheerStudyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheerStudyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheerStudyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CheerStudyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheerStudyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheerStudyRequest copyWith(void Function(CheerStudyRequest) updates) =>
      super.copyWith((message) => updates(message as CheerStudyRequest))
          as CheerStudyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheerStudyRequest() / CheerStudyRequest.new instead')
  static CheerStudyRequest create() => CheerStudyRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheerStudyRequest._();
  @$core.override
  CheerStudyRequest createEmptyInstance() => CheerStudyRequest._();
  @$core.pragma('dart2js:noInline')
  static CheerStudyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheerStudyRequest>(
          CheerStudyRequest.$_createMessage);
  static CheerStudyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

/// "がんばれ!" from a friend.
class StudyCheer extends $pb.GeneratedMessage {
  factory StudyCheer({
    $core.String? id,
    $0.UserSummary? from,
    $core.String? sessionId,
    $1.Timestamp? createdAt,
  }) {
    final result = StudyCheer._();
    if (id != null) result.id = id;
    if (from != null) result.from = from;
    if (sessionId != null) result.sessionId = sessionId;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  StudyCheer._();

  factory StudyCheer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyCheer()..mergeFromBuffer(data, registry);
  factory StudyCheer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyCheer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StudyCheer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StudyCheer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'sessionId')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyCheer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyCheer copyWith(void Function(StudyCheer) updates) =>
      super.copyWith((message) => updates(message as StudyCheer)) as StudyCheer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StudyCheer() / StudyCheer.new instead')
  static StudyCheer create() => StudyCheer._();
  static $pb.GeneratedMessage $_createMessage() => StudyCheer._();
  @$core.override
  StudyCheer createEmptyInstance() => StudyCheer._();
  @$core.pragma('dart2js:noInline')
  static StudyCheer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StudyCheer>(StudyCheer.$_createMessage);
  static StudyCheer? _defaultInstance;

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
  $core.String get sessionId => $_getSZ(2);
  @$pb.TagNumber(3)
  set sessionId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSessionId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSessionId() => $_clearField(3);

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
}

class CheerStudyResponse extends $pb.GeneratedMessage {
  factory CheerStudyResponse({
    StudyCheer? cheer,
  }) {
    final result = CheerStudyResponse._();
    if (cheer != null) result.cheer = cheer;
    return result;
  }

  CheerStudyResponse._();

  factory CheerStudyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheerStudyResponse()..mergeFromBuffer(data, registry);
  factory CheerStudyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheerStudyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheerStudyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CheerStudyResponse.$_createMessage)
    ..aOM<StudyCheer>(1, _omitFieldNames ? '' : 'cheer',
        subBuilder: StudyCheer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheerStudyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheerStudyResponse copyWith(void Function(CheerStudyResponse) updates) =>
      super.copyWith((message) => updates(message as CheerStudyResponse))
          as CheerStudyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheerStudyResponse() / CheerStudyResponse.new instead')
  static CheerStudyResponse create() => CheerStudyResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheerStudyResponse._();
  @$core.override
  CheerStudyResponse createEmptyInstance() => CheerStudyResponse._();
  @$core.pragma('dart2js:noInline')
  static CheerStudyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheerStudyResponse>(
          CheerStudyResponse.$_createMessage);
  static CheerStudyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyCheer get cheer => $_getN(0);
  @$pb.TagNumber(1)
  set cheer(StudyCheer value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCheer() => $_has(0);
  @$pb.TagNumber(1)
  void clearCheer() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyCheer ensureCheer() => $_ensure(0);
}

class ListStudyCheersRequest extends $pb.GeneratedMessage {
  factory ListStudyCheersRequest({
    $core.String? sessionId,
    $0.PageRequest? page,
  }) {
    final result = ListStudyCheersRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    if (page != null) result.page = page;
    return result;
  }

  ListStudyCheersRequest._();

  factory ListStudyCheersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyCheersRequest()..mergeFromBuffer(data, registry);
  factory ListStudyCheersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyCheersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyCheersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyCheersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyCheersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyCheersRequest copyWith(
          void Function(ListStudyCheersRequest) updates) =>
      super.copyWith((message) => updates(message as ListStudyCheersRequest))
          as ListStudyCheersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyCheersRequest() / ListStudyCheersRequest.new instead')
  static ListStudyCheersRequest create() => ListStudyCheersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStudyCheersRequest._();
  @$core.override
  ListStudyCheersRequest createEmptyInstance() => ListStudyCheersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStudyCheersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyCheersRequest>(
          ListStudyCheersRequest.$_createMessage);
  static ListStudyCheersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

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

class ListStudyCheersResponse extends $pb.GeneratedMessage {
  factory ListStudyCheersResponse({
    $core.Iterable<StudyCheer>? cheers,
    $0.PageInfo? page,
  }) {
    final result = ListStudyCheersResponse._();
    if (cheers != null) result.cheers.addAll(cheers);
    if (page != null) result.page = page;
    return result;
  }

  ListStudyCheersResponse._();

  factory ListStudyCheersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyCheersResponse()..mergeFromBuffer(data, registry);
  factory ListStudyCheersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyCheersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyCheersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyCheersResponse.$_createMessage)
    ..pPM<StudyCheer>(1, _omitFieldNames ? '' : 'cheers',
        subBuilder: StudyCheer.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyCheersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyCheersResponse copyWith(
          void Function(ListStudyCheersResponse) updates) =>
      super.copyWith((message) => updates(message as ListStudyCheersResponse))
          as ListStudyCheersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyCheersResponse() / ListStudyCheersResponse.new instead')
  static ListStudyCheersResponse create() => ListStudyCheersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStudyCheersResponse._();
  @$core.override
  ListStudyCheersResponse createEmptyInstance() => ListStudyCheersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStudyCheersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyCheersResponse>(
          ListStudyCheersResponse.$_createMessage);
  static ListStudyCheersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StudyCheer> get cheers => $_getList(0);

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

/// Someone present in a room.
class RoomMember extends $pb.GeneratedMessage {
  factory RoomMember({
    $0.UserSummary? user,
    SubjectLabel? subject,
    $1.Timestamp? joinedAt,
    $core.int? studiedSeconds,
    $core.bool? host,
  }) {
    final result = RoomMember._();
    if (user != null) result.user = user;
    if (subject != null) result.subject = subject;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (studiedSeconds != null) result.studiedSeconds = studiedSeconds;
    if (host != null) result.host = host;
    return result;
  }

  RoomMember._();

  factory RoomMember.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomMember()..mergeFromBuffer(data, registry);
  factory RoomMember.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomMember()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoomMember',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RoomMember.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<SubjectLabel>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectLabel.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'studiedSeconds')
    ..aOB(5, _omitFieldNames ? '' : 'host')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomMember clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomMember copyWith(void Function(RoomMember) updates) =>
      super.copyWith((message) => updates(message as RoomMember)) as RoomMember;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoomMember() / RoomMember.new instead')
  static RoomMember create() => RoomMember._();
  static $pb.GeneratedMessage $_createMessage() => RoomMember._();
  @$core.override
  RoomMember createEmptyInstance() => RoomMember._();
  @$core.pragma('dart2js:noInline')
  static RoomMember getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RoomMember>(RoomMember.$_createMessage);
  static RoomMember? _defaultInstance;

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

  /// What they are studying; unset when they did not say.
  @$pb.TagNumber(2)
  SubjectLabel get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject(SubjectLabel value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  SubjectLabel ensureSubject() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get joinedAt => $_getN(2);
  @$pb.TagNumber(3)
  set joinedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasJoinedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearJoinedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureJoinedAt() => $_ensure(2);

  /// Study time of their current session in this room, at the room timer's `server_time`.
  @$pb.TagNumber(4)
  $core.int get studiedSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set studiedSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStudiedSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearStudiedSeconds() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get host => $_getBF(4);
  @$pb.TagNumber(5)
  set host($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHost() => $_has(4);
  @$pb.TagNumber(5)
  void clearHost() => $_clearField(5);
}

class StudyRoom extends $pb.GeneratedMessage {
  factory StudyRoom({
    $core.String? id,
    $core.String? title,
    $0.UserSummary? host,
    RoomAudience? audience,
    TimerSnapshot? timer,
    $core.int? memberCount,
    $core.int? memberCap,
    $core.Iterable<RoomMember>? members,
    $core.bool? joined,
    $core.bool? hostPresent,
    $core.bool? invited,
    $core.Iterable<$0.UserSummary>? invitees,
    $core.String? topic,
    $1.Timestamp? createdAt,
    $1.Timestamp? closedAt,
  }) {
    final result = StudyRoom._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (host != null) result.host = host;
    if (audience != null) result.audience = audience;
    if (timer != null) result.timer = timer;
    if (memberCount != null) result.memberCount = memberCount;
    if (memberCap != null) result.memberCap = memberCap;
    if (members != null) result.members.addAll(members);
    if (joined != null) result.joined = joined;
    if (hostPresent != null) result.hostPresent = hostPresent;
    if (invited != null) result.invited = invited;
    if (invitees != null) result.invitees.addAll(invitees);
    if (topic != null) result.topic = topic;
    if (createdAt != null) result.createdAt = createdAt;
    if (closedAt != null) result.closedAt = closedAt;
    return result;
  }

  StudyRoom._();

  factory StudyRoom.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyRoom()..mergeFromBuffer(data, registry);
  factory StudyRoom.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StudyRoom()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StudyRoom',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: StudyRoom.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'host',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<RoomAudience>(4, _omitFieldNames ? '' : 'audience',
        enumValues: RoomAudience.values)
    ..aOM<TimerSnapshot>(5, _omitFieldNames ? '' : 'timer',
        subBuilder: TimerSnapshot.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'memberCount')
    ..aI(7, _omitFieldNames ? '' : 'memberCap')
    ..pPM<RoomMember>(8, _omitFieldNames ? '' : 'members',
        subBuilder: RoomMember.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'joined')
    ..aOB(10, _omitFieldNames ? '' : 'hostPresent')
    ..aOB(11, _omitFieldNames ? '' : 'invited')
    ..pPM<$0.UserSummary>(12, _omitFieldNames ? '' : 'invitees',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(13, _omitFieldNames ? '' : 'topic')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'closedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyRoom clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StudyRoom copyWith(void Function(StudyRoom) updates) =>
      super.copyWith((message) => updates(message as StudyRoom)) as StudyRoom;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StudyRoom() / StudyRoom.new instead')
  static StudyRoom create() => StudyRoom._();
  static $pb.GeneratedMessage $_createMessage() => StudyRoom._();
  @$core.override
  StudyRoom createEmptyInstance() => StudyRoom._();
  @$core.pragma('dart2js:noInline')
  static StudyRoom getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StudyRoom>(StudyRoom.$_createMessage);
  static StudyRoom? _defaultInstance;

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
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get host => $_getN(2);
  @$pb.TagNumber(3)
  set host($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasHost() => $_has(2);
  @$pb.TagNumber(3)
  void clearHost() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureHost() => $_ensure(2);

  @$pb.TagNumber(4)
  RoomAudience get audience => $_getN(3);
  @$pb.TagNumber(4)
  set audience(RoomAudience value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAudience() => $_has(3);
  @$pb.TagNumber(4)
  void clearAudience() => $_clearField(4);

  /// The shared timer every member's client follows.
  @$pb.TagNumber(5)
  TimerSnapshot get timer => $_getN(4);
  @$pb.TagNumber(5)
  set timer(TimerSnapshot value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTimer() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimer() => $_clearField(5);
  @$pb.TagNumber(5)
  TimerSnapshot ensureTimer() => $_ensure(4);

  /// People inside, as far as the caller may know of them (see `members`).
  @$pb.TagNumber(6)
  $core.int get memberCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set memberCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMemberCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearMemberCount() => $_clearField(6);

  /// 2-50.
  @$pb.TagNumber(7)
  $core.int get memberCap => $_getIZ(6);
  @$pb.TagNumber(7)
  set memberCap($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMemberCap() => $_has(6);
  @$pb.TagNumber(7)
  void clearMemberCap() => $_clearField(7);

  /// Everyone present (`GetStudyRoom`, join, create); the first few in lists.
  /// People in a block with the caller are left out.
  @$pb.TagNumber(8)
  $pb.PbList<RoomMember> get members => $_getList(7);

  /// The caller is in the room.
  @$pb.TagNumber(9)
  $core.bool get joined => $_getBF(8);
  @$pb.TagNumber(9)
  set joined($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasJoined() => $_has(8);
  @$pb.TagNumber(9)
  void clearJoined() => $_clearField(9);

  /// The host is in the room. While they are away the timer keeps running.
  @$pb.TagNumber(10)
  $core.bool get hostPresent => $_getBF(9);
  @$pb.TagNumber(10)
  set hostPresent($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasHostPresent() => $_has(9);
  @$pb.TagNumber(10)
  void clearHostPresent() => $_clearField(10);

  /// The caller holds an invitation.
  @$pb.TagNumber(11)
  $core.bool get invited => $_getBF(10);
  @$pb.TagNumber(11)
  set invited($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasInvited() => $_has(10);
  @$pb.TagNumber(11)
  void clearInvited() => $_clearField(11);

  /// Host only: everyone invited.
  @$pb.TagNumber(12)
  $pb.PbList<$0.UserSummary> get invitees => $_getList(11);

  /// Realtime topic of the room: `study:{id}`.
  @$pb.TagNumber(13)
  $core.String get topic => $_getSZ(12);
  @$pb.TagNumber(13)
  set topic($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasTopic() => $_has(12);
  @$pb.TagNumber(13)
  void clearTopic() => $_clearField(13);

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

  /// Set once the room is closed.
  @$pb.TagNumber(15)
  $1.Timestamp get closedAt => $_getN(14);
  @$pb.TagNumber(15)
  set closedAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasClosedAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearClosedAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureClosedAt() => $_ensure(14);
}

class CreateStudyRoomRequest extends $pb.GeneratedMessage {
  factory CreateStudyRoomRequest({
    $core.String? title,
    RoomAudience? audience,
    StudyMode? mode,
    PomodoroConfig? pomodoro,
    $core.int? memberCap,
    $core.String? subjectId,
    $core.Iterable<$core.String>? inviteUserIds,
  }) {
    final result = CreateStudyRoomRequest._();
    if (title != null) result.title = title;
    if (audience != null) result.audience = audience;
    if (mode != null) result.mode = mode;
    if (pomodoro != null) result.pomodoro = pomodoro;
    if (memberCap != null) result.memberCap = memberCap;
    if (subjectId != null) result.subjectId = subjectId;
    if (inviteUserIds != null) result.inviteUserIds.addAll(inviteUserIds);
    return result;
  }

  CreateStudyRoomRequest._();

  factory CreateStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory CreateStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aE<RoomAudience>(2, _omitFieldNames ? '' : 'audience',
        enumValues: RoomAudience.values)
    ..aE<StudyMode>(3, _omitFieldNames ? '' : 'mode',
        enumValues: StudyMode.values)
    ..aOM<PomodoroConfig>(4, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'memberCap')
    ..aOS(6, _omitFieldNames ? '' : 'subjectId')
    ..pPS(7, _omitFieldNames ? '' : 'inviteUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStudyRoomRequest copyWith(
          void Function(CreateStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as CreateStudyRoomRequest))
          as CreateStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateStudyRoomRequest() / CreateStudyRoomRequest.new instead')
  static CreateStudyRoomRequest create() => CreateStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateStudyRoomRequest._();
  @$core.override
  CreateStudyRoomRequest createEmptyInstance() => CreateStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStudyRoomRequest>(
          CreateStudyRoomRequest.$_createMessage);
  static CreateStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// FRIENDS when unset.
  @$pb.TagNumber(2)
  RoomAudience get audience => $_getN(1);
  @$pb.TagNumber(2)
  set audience(RoomAudience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAudience() => $_has(1);
  @$pb.TagNumber(2)
  void clearAudience() => $_clearField(2);

  /// POMODORO when unset. STOPWATCH is an open-ended timer.
  @$pb.TagNumber(3)
  StudyMode get mode => $_getN(2);
  @$pb.TagNumber(3)
  set mode(StudyMode value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasMode() => $_has(2);
  @$pb.TagNumber(3)
  void clearMode() => $_clearField(3);

  /// Pomodoro lengths; the host's defaults when unset.
  @$pb.TagNumber(4)
  PomodoroConfig get pomodoro => $_getN(3);
  @$pb.TagNumber(4)
  set pomodoro(PomodoroConfig value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPomodoro() => $_has(3);
  @$pb.TagNumber(4)
  void clearPomodoro() => $_clearField(4);
  @$pb.TagNumber(4)
  PomodoroConfig ensurePomodoro() => $_ensure(3);

  /// 2-50; the server's default when zero.
  @$pb.TagNumber(5)
  $core.int get memberCap => $_getIZ(4);
  @$pb.TagNumber(5)
  set memberCap($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemberCap() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemberCap() => $_clearField(5);

  /// What the host studies; optional.
  @$pb.TagNumber(6)
  $core.String get subjectId => $_getSZ(5);
  @$pb.TagNumber(6)
  set subjectId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSubjectId() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubjectId() => $_clearField(6);

  /// Friends to invite right away.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get inviteUserIds => $_getList(6);
}

class CreateStudyRoomResponse extends $pb.GeneratedMessage {
  factory CreateStudyRoomResponse({
    StudyRoom? room,
    StudySession? session,
    $core.int? heartbeatIntervalSeconds,
  }) {
    final result = CreateStudyRoomResponse._();
    if (room != null) result.room = room;
    if (session != null) result.session = session;
    if (heartbeatIntervalSeconds != null)
      result.heartbeatIntervalSeconds = heartbeatIntervalSeconds;
    return result;
  }

  CreateStudyRoomResponse._();

  factory CreateStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory CreateStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateStudyRoomResponse.$_createMessage)
    ..aOM<StudyRoom>(1, _omitFieldNames ? '' : 'room',
        subBuilder: StudyRoom.$_createMessage)
    ..aOM<StudySession>(2, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'heartbeatIntervalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStudyRoomResponse copyWith(
          void Function(CreateStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as CreateStudyRoomResponse))
          as CreateStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateStudyRoomResponse() / CreateStudyRoomResponse.new instead')
  static CreateStudyRoomResponse create() => CreateStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateStudyRoomResponse._();
  @$core.override
  CreateStudyRoomResponse createEmptyInstance() => CreateStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStudyRoomResponse>(
          CreateStudyRoomResponse.$_createMessage);
  static CreateStudyRoomResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyRoom get room => $_getN(0);
  @$pb.TagNumber(1)
  set room(StudyRoom value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRoom() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoom() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyRoom ensureRoom() => $_ensure(0);

  /// The host's session in the room.
  @$pb.TagNumber(2)
  StudySession get session => $_getN(1);
  @$pb.TagNumber(2)
  set session(StudySession value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSession() => $_has(1);
  @$pb.TagNumber(2)
  void clearSession() => $_clearField(2);
  @$pb.TagNumber(2)
  StudySession ensureSession() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get heartbeatIntervalSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set heartbeatIntervalSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHeartbeatIntervalSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearHeartbeatIntervalSeconds() => $_clearField(3);
}

class GetStudyRoomRequest extends $pb.GeneratedMessage {
  factory GetStudyRoomRequest({
    $core.String? roomId,
  }) {
    final result = GetStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    return result;
  }

  GetStudyRoomRequest._();

  factory GetStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory GetStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRoomRequest copyWith(void Function(GetStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as GetStudyRoomRequest))
          as GetStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetStudyRoomRequest() / GetStudyRoomRequest.new instead')
  static GetStudyRoomRequest create() => GetStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyRoomRequest._();
  @$core.override
  GetStudyRoomRequest createEmptyInstance() => GetStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyRoomRequest>(
          GetStudyRoomRequest.$_createMessage);
  static GetStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);
}

class GetStudyRoomResponse extends $pb.GeneratedMessage {
  factory GetStudyRoomResponse({
    StudyRoom? room,
  }) {
    final result = GetStudyRoomResponse._();
    if (room != null) result.room = room;
    return result;
  }

  GetStudyRoomResponse._();

  factory GetStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory GetStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetStudyRoomResponse.$_createMessage)
    ..aOM<StudyRoom>(1, _omitFieldNames ? '' : 'room',
        subBuilder: StudyRoom.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStudyRoomResponse copyWith(void Function(GetStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as GetStudyRoomResponse))
          as GetStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStudyRoomResponse() / GetStudyRoomResponse.new instead')
  static GetStudyRoomResponse create() => GetStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStudyRoomResponse._();
  @$core.override
  GetStudyRoomResponse createEmptyInstance() => GetStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStudyRoomResponse>(
          GetStudyRoomResponse.$_createMessage);
  static GetStudyRoomResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyRoom get room => $_getN(0);
  @$pb.TagNumber(1)
  set room(StudyRoom value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRoom() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoom() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyRoom ensureRoom() => $_ensure(0);
}

class UpdateStudyRoomRequest extends $pb.GeneratedMessage {
  factory UpdateStudyRoomRequest({
    $core.String? roomId,
    $core.String? title,
    RoomAudience? audience,
    $core.int? memberCap,
    StudyMode? mode,
    PomodoroConfig? pomodoro,
  }) {
    final result = UpdateStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    if (title != null) result.title = title;
    if (audience != null) result.audience = audience;
    if (memberCap != null) result.memberCap = memberCap;
    if (mode != null) result.mode = mode;
    if (pomodoro != null) result.pomodoro = pomodoro;
    return result;
  }

  UpdateStudyRoomRequest._();

  factory UpdateStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory UpdateStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aE<RoomAudience>(3, _omitFieldNames ? '' : 'audience',
        enumValues: RoomAudience.values)
    ..aI(4, _omitFieldNames ? '' : 'memberCap')
    ..aE<StudyMode>(5, _omitFieldNames ? '' : 'mode',
        enumValues: StudyMode.values)
    ..aOM<PomodoroConfig>(6, _omitFieldNames ? '' : 'pomodoro',
        subBuilder: PomodoroConfig.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudyRoomRequest copyWith(
          void Function(UpdateStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateStudyRoomRequest))
          as UpdateStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateStudyRoomRequest() / UpdateStudyRoomRequest.new instead')
  static UpdateStudyRoomRequest create() => UpdateStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStudyRoomRequest._();
  @$core.override
  UpdateStudyRoomRequest createEmptyInstance() => UpdateStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStudyRoomRequest>(
          UpdateStudyRoomRequest.$_createMessage);
  static UpdateStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// Unset (UNSPECIFIED) keeps the audience.
  @$pb.TagNumber(3)
  RoomAudience get audience => $_getN(2);
  @$pb.TagNumber(3)
  set audience(RoomAudience value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAudience() => $_has(2);
  @$pb.TagNumber(3)
  void clearAudience() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get memberCap => $_getIZ(3);
  @$pb.TagNumber(4)
  set memberCap($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMemberCap() => $_has(3);
  @$pb.TagNumber(4)
  void clearMemberCap() => $_clearField(4);

  /// Unset (UNSPECIFIED) keeps the mode.
  @$pb.TagNumber(5)
  StudyMode get mode => $_getN(4);
  @$pb.TagNumber(5)
  set mode(StudyMode value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasMode() => $_has(4);
  @$pb.TagNumber(5)
  void clearMode() => $_clearField(5);

  /// Replaces the pomodoro lengths when set.
  @$pb.TagNumber(6)
  PomodoroConfig get pomodoro => $_getN(5);
  @$pb.TagNumber(6)
  set pomodoro(PomodoroConfig value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPomodoro() => $_has(5);
  @$pb.TagNumber(6)
  void clearPomodoro() => $_clearField(6);
  @$pb.TagNumber(6)
  PomodoroConfig ensurePomodoro() => $_ensure(5);
}

class UpdateStudyRoomResponse extends $pb.GeneratedMessage {
  factory UpdateStudyRoomResponse({
    StudyRoom? room,
  }) {
    final result = UpdateStudyRoomResponse._();
    if (room != null) result.room = room;
    return result;
  }

  UpdateStudyRoomResponse._();

  factory UpdateStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory UpdateStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateStudyRoomResponse.$_createMessage)
    ..aOM<StudyRoom>(1, _omitFieldNames ? '' : 'room',
        subBuilder: StudyRoom.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStudyRoomResponse copyWith(
          void Function(UpdateStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateStudyRoomResponse))
          as UpdateStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateStudyRoomResponse() / UpdateStudyRoomResponse.new instead')
  static UpdateStudyRoomResponse create() => UpdateStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStudyRoomResponse._();
  @$core.override
  UpdateStudyRoomResponse createEmptyInstance() => UpdateStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStudyRoomResponse>(
          UpdateStudyRoomResponse.$_createMessage);
  static UpdateStudyRoomResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyRoom get room => $_getN(0);
  @$pb.TagNumber(1)
  set room(StudyRoom value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRoom() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoom() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyRoom ensureRoom() => $_ensure(0);
}

class CloseStudyRoomRequest extends $pb.GeneratedMessage {
  factory CloseStudyRoomRequest({
    $core.String? roomId,
  }) {
    final result = CloseStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    return result;
  }

  CloseStudyRoomRequest._();

  factory CloseStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CloseStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory CloseStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CloseStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CloseStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CloseStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CloseStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CloseStudyRoomRequest copyWith(
          void Function(CloseStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as CloseStudyRoomRequest))
          as CloseStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CloseStudyRoomRequest() / CloseStudyRoomRequest.new instead')
  static CloseStudyRoomRequest create() => CloseStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => CloseStudyRoomRequest._();
  @$core.override
  CloseStudyRoomRequest createEmptyInstance() => CloseStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static CloseStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CloseStudyRoomRequest>(
          CloseStudyRoomRequest.$_createMessage);
  static CloseStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);
}

class CloseStudyRoomResponse extends $pb.GeneratedMessage {
  factory CloseStudyRoomResponse() => CloseStudyRoomResponse._();

  CloseStudyRoomResponse._();

  factory CloseStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CloseStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory CloseStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CloseStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CloseStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CloseStudyRoomResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CloseStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CloseStudyRoomResponse copyWith(
          void Function(CloseStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as CloseStudyRoomResponse))
          as CloseStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CloseStudyRoomResponse() / CloseStudyRoomResponse.new instead')
  static CloseStudyRoomResponse create() => CloseStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => CloseStudyRoomResponse._();
  @$core.override
  CloseStudyRoomResponse createEmptyInstance() => CloseStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static CloseStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CloseStudyRoomResponse>(
          CloseStudyRoomResponse.$_createMessage);
  static CloseStudyRoomResponse? _defaultInstance;
}

class ListStudyRoomsRequest extends $pb.GeneratedMessage {
  factory ListStudyRoomsRequest({
    RoomScope? scope,
    $0.PageRequest? page,
  }) {
    final result = ListStudyRoomsRequest._();
    if (scope != null) result.scope = scope;
    if (page != null) result.page = page;
    return result;
  }

  ListStudyRoomsRequest._();

  factory ListStudyRoomsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyRoomsRequest()..mergeFromBuffer(data, registry);
  factory ListStudyRoomsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyRoomsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyRoomsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyRoomsRequest.$_createMessage)
    ..aE<RoomScope>(1, _omitFieldNames ? '' : 'scope',
        enumValues: RoomScope.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyRoomsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyRoomsRequest copyWith(
          void Function(ListStudyRoomsRequest) updates) =>
      super.copyWith((message) => updates(message as ListStudyRoomsRequest))
          as ListStudyRoomsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyRoomsRequest() / ListStudyRoomsRequest.new instead')
  static ListStudyRoomsRequest create() => ListStudyRoomsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStudyRoomsRequest._();
  @$core.override
  ListStudyRoomsRequest createEmptyInstance() => ListStudyRoomsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStudyRoomsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyRoomsRequest>(
          ListStudyRoomsRequest.$_createMessage);
  static ListStudyRoomsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RoomScope get scope => $_getN(0);
  @$pb.TagNumber(1)
  set scope(RoomScope value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasScope() => $_has(0);
  @$pb.TagNumber(1)
  void clearScope() => $_clearField(1);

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

class ListStudyRoomsResponse extends $pb.GeneratedMessage {
  factory ListStudyRoomsResponse({
    $core.Iterable<StudyRoom>? rooms,
    $0.PageInfo? page,
  }) {
    final result = ListStudyRoomsResponse._();
    if (rooms != null) result.rooms.addAll(rooms);
    if (page != null) result.page = page;
    return result;
  }

  ListStudyRoomsResponse._();

  factory ListStudyRoomsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyRoomsResponse()..mergeFromBuffer(data, registry);
  factory ListStudyRoomsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudyRoomsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudyRoomsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListStudyRoomsResponse.$_createMessage)
    ..pPM<StudyRoom>(1, _omitFieldNames ? '' : 'rooms',
        subBuilder: StudyRoom.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyRoomsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudyRoomsResponse copyWith(
          void Function(ListStudyRoomsResponse) updates) =>
      super.copyWith((message) => updates(message as ListStudyRoomsResponse))
          as ListStudyRoomsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudyRoomsResponse() / ListStudyRoomsResponse.new instead')
  static ListStudyRoomsResponse create() => ListStudyRoomsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStudyRoomsResponse._();
  @$core.override
  ListStudyRoomsResponse createEmptyInstance() => ListStudyRoomsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStudyRoomsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudyRoomsResponse>(
          ListStudyRoomsResponse.$_createMessage);
  static ListStudyRoomsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StudyRoom> get rooms => $_getList(0);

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

class JoinStudyRoomRequest extends $pb.GeneratedMessage {
  factory JoinStudyRoomRequest({
    $core.String? roomId,
    $core.String? subjectId,
  }) {
    final result = JoinStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    if (subjectId != null) result.subjectId = subjectId;
    return result;
  }

  JoinStudyRoomRequest._();

  factory JoinStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory JoinStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: JoinStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aOS(2, _omitFieldNames ? '' : 'subjectId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinStudyRoomRequest copyWith(void Function(JoinStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as JoinStudyRoomRequest))
          as JoinStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use JoinStudyRoomRequest() / JoinStudyRoomRequest.new instead')
  static JoinStudyRoomRequest create() => JoinStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinStudyRoomRequest._();
  @$core.override
  JoinStudyRoomRequest createEmptyInstance() => JoinStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinStudyRoomRequest>(
          JoinStudyRoomRequest.$_createMessage);
  static JoinStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  /// What the caller is going to study; optional.
  @$pb.TagNumber(2)
  $core.String get subjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set subjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectId() => $_clearField(2);
}

class JoinStudyRoomResponse extends $pb.GeneratedMessage {
  factory JoinStudyRoomResponse({
    StudyRoom? room,
    StudySession? session,
    $core.int? heartbeatIntervalSeconds,
  }) {
    final result = JoinStudyRoomResponse._();
    if (room != null) result.room = room;
    if (session != null) result.session = session;
    if (heartbeatIntervalSeconds != null)
      result.heartbeatIntervalSeconds = heartbeatIntervalSeconds;
    return result;
  }

  JoinStudyRoomResponse._();

  factory JoinStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory JoinStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: JoinStudyRoomResponse.$_createMessage)
    ..aOM<StudyRoom>(1, _omitFieldNames ? '' : 'room',
        subBuilder: StudyRoom.$_createMessage)
    ..aOM<StudySession>(2, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'heartbeatIntervalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinStudyRoomResponse copyWith(
          void Function(JoinStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as JoinStudyRoomResponse))
          as JoinStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use JoinStudyRoomResponse() / JoinStudyRoomResponse.new instead')
  static JoinStudyRoomResponse create() => JoinStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinStudyRoomResponse._();
  @$core.override
  JoinStudyRoomResponse createEmptyInstance() => JoinStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinStudyRoomResponse>(
          JoinStudyRoomResponse.$_createMessage);
  static JoinStudyRoomResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StudyRoom get room => $_getN(0);
  @$pb.TagNumber(1)
  set room(StudyRoom value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRoom() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoom() => $_clearField(1);
  @$pb.TagNumber(1)
  StudyRoom ensureRoom() => $_ensure(0);

  @$pb.TagNumber(2)
  StudySession get session => $_getN(1);
  @$pb.TagNumber(2)
  set session(StudySession value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSession() => $_has(1);
  @$pb.TagNumber(2)
  void clearSession() => $_clearField(2);
  @$pb.TagNumber(2)
  StudySession ensureSession() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get heartbeatIntervalSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set heartbeatIntervalSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHeartbeatIntervalSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearHeartbeatIntervalSeconds() => $_clearField(3);
}

class LeaveStudyRoomRequest extends $pb.GeneratedMessage {
  factory LeaveStudyRoomRequest() => LeaveStudyRoomRequest._();

  LeaveStudyRoomRequest._();

  factory LeaveStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory LeaveStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: LeaveStudyRoomRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveStudyRoomRequest copyWith(
          void Function(LeaveStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveStudyRoomRequest))
          as LeaveStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveStudyRoomRequest() / LeaveStudyRoomRequest.new instead')
  static LeaveStudyRoomRequest create() => LeaveStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveStudyRoomRequest._();
  @$core.override
  LeaveStudyRoomRequest createEmptyInstance() => LeaveStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveStudyRoomRequest>(
          LeaveStudyRoomRequest.$_createMessage);
  static LeaveStudyRoomRequest? _defaultInstance;
}

class LeaveStudyRoomResponse extends $pb.GeneratedMessage {
  factory LeaveStudyRoomResponse({
    StudySession? session,
  }) {
    final result = LeaveStudyRoomResponse._();
    if (session != null) result.session = session;
    return result;
  }

  LeaveStudyRoomResponse._();

  factory LeaveStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory LeaveStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: LeaveStudyRoomResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveStudyRoomResponse copyWith(
          void Function(LeaveStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveStudyRoomResponse))
          as LeaveStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveStudyRoomResponse() / LeaveStudyRoomResponse.new instead')
  static LeaveStudyRoomResponse create() => LeaveStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveStudyRoomResponse._();
  @$core.override
  LeaveStudyRoomResponse createEmptyInstance() => LeaveStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveStudyRoomResponse>(
          LeaveStudyRoomResponse.$_createMessage);
  static LeaveStudyRoomResponse? _defaultInstance;

  /// The finished session.
  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class SetStudyRoomSubjectRequest extends $pb.GeneratedMessage {
  factory SetStudyRoomSubjectRequest({
    $core.String? subjectId,
  }) {
    final result = SetStudyRoomSubjectRequest._();
    if (subjectId != null) result.subjectId = subjectId;
    return result;
  }

  SetStudyRoomSubjectRequest._();

  factory SetStudyRoomSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStudyRoomSubjectRequest()..mergeFromBuffer(data, registry);
  factory SetStudyRoomSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStudyRoomSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetStudyRoomSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SetStudyRoomSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'subjectId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStudyRoomSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStudyRoomSubjectRequest copyWith(
          void Function(SetStudyRoomSubjectRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetStudyRoomSubjectRequest))
          as SetStudyRoomSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetStudyRoomSubjectRequest() / SetStudyRoomSubjectRequest.new instead')
  static SetStudyRoomSubjectRequest create() => SetStudyRoomSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetStudyRoomSubjectRequest._();
  @$core.override
  SetStudyRoomSubjectRequest createEmptyInstance() =>
      SetStudyRoomSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static SetStudyRoomSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetStudyRoomSubjectRequest>(
          SetStudyRoomSubjectRequest.$_createMessage);
  static SetStudyRoomSubjectRequest? _defaultInstance;

  /// Empty: no subject.
  @$pb.TagNumber(1)
  $core.String get subjectId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subjectId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubjectId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubjectId() => $_clearField(1);
}

class SetStudyRoomSubjectResponse extends $pb.GeneratedMessage {
  factory SetStudyRoomSubjectResponse({
    StudySession? session,
  }) {
    final result = SetStudyRoomSubjectResponse._();
    if (session != null) result.session = session;
    return result;
  }

  SetStudyRoomSubjectResponse._();

  factory SetStudyRoomSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStudyRoomSubjectResponse()..mergeFromBuffer(data, registry);
  factory SetStudyRoomSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetStudyRoomSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetStudyRoomSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SetStudyRoomSubjectResponse.$_createMessage)
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStudyRoomSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetStudyRoomSubjectResponse copyWith(
          void Function(SetStudyRoomSubjectResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetStudyRoomSubjectResponse))
          as SetStudyRoomSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetStudyRoomSubjectResponse() / SetStudyRoomSubjectResponse.new instead')
  static SetStudyRoomSubjectResponse create() =>
      SetStudyRoomSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetStudyRoomSubjectResponse._();
  @$core.override
  SetStudyRoomSubjectResponse createEmptyInstance() =>
      SetStudyRoomSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static SetStudyRoomSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetStudyRoomSubjectResponse>(
          SetStudyRoomSubjectResponse.$_createMessage);
  static SetStudyRoomSubjectResponse? _defaultInstance;

  /// The new session under the new subject.
  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);
}

class ControlStudyRoomTimerRequest extends $pb.GeneratedMessage {
  factory ControlStudyRoomTimerRequest({
    $core.String? roomId,
    TimerAction? action,
  }) {
    final result = ControlStudyRoomTimerRequest._();
    if (roomId != null) result.roomId = roomId;
    if (action != null) result.action = action;
    return result;
  }

  ControlStudyRoomTimerRequest._();

  factory ControlStudyRoomTimerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ControlStudyRoomTimerRequest()..mergeFromBuffer(data, registry);
  factory ControlStudyRoomTimerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ControlStudyRoomTimerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ControlStudyRoomTimerRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ControlStudyRoomTimerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aE<TimerAction>(2, _omitFieldNames ? '' : 'action',
        enumValues: TimerAction.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ControlStudyRoomTimerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ControlStudyRoomTimerRequest copyWith(
          void Function(ControlStudyRoomTimerRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ControlStudyRoomTimerRequest))
          as ControlStudyRoomTimerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ControlStudyRoomTimerRequest() / ControlStudyRoomTimerRequest.new instead')
  static ControlStudyRoomTimerRequest create() =>
      ControlStudyRoomTimerRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ControlStudyRoomTimerRequest._();
  @$core.override
  ControlStudyRoomTimerRequest createEmptyInstance() =>
      ControlStudyRoomTimerRequest._();
  @$core.pragma('dart2js:noInline')
  static ControlStudyRoomTimerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ControlStudyRoomTimerRequest>(
          ControlStudyRoomTimerRequest.$_createMessage);
  static ControlStudyRoomTimerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  TimerAction get action => $_getN(1);
  @$pb.TagNumber(2)
  set action(TimerAction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAction() => $_has(1);
  @$pb.TagNumber(2)
  void clearAction() => $_clearField(2);
}

class ControlStudyRoomTimerResponse extends $pb.GeneratedMessage {
  factory ControlStudyRoomTimerResponse({
    TimerSnapshot? timer,
  }) {
    final result = ControlStudyRoomTimerResponse._();
    if (timer != null) result.timer = timer;
    return result;
  }

  ControlStudyRoomTimerResponse._();

  factory ControlStudyRoomTimerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ControlStudyRoomTimerResponse()..mergeFromBuffer(data, registry);
  factory ControlStudyRoomTimerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ControlStudyRoomTimerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ControlStudyRoomTimerResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ControlStudyRoomTimerResponse.$_createMessage)
    ..aOM<TimerSnapshot>(1, _omitFieldNames ? '' : 'timer',
        subBuilder: TimerSnapshot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ControlStudyRoomTimerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ControlStudyRoomTimerResponse copyWith(
          void Function(ControlStudyRoomTimerResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ControlStudyRoomTimerResponse))
          as ControlStudyRoomTimerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ControlStudyRoomTimerResponse() / ControlStudyRoomTimerResponse.new instead')
  static ControlStudyRoomTimerResponse create() =>
      ControlStudyRoomTimerResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ControlStudyRoomTimerResponse._();
  @$core.override
  ControlStudyRoomTimerResponse createEmptyInstance() =>
      ControlStudyRoomTimerResponse._();
  @$core.pragma('dart2js:noInline')
  static ControlStudyRoomTimerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ControlStudyRoomTimerResponse>(
          ControlStudyRoomTimerResponse.$_createMessage);
  static ControlStudyRoomTimerResponse? _defaultInstance;

  @$pb.TagNumber(1)
  TimerSnapshot get timer => $_getN(0);
  @$pb.TagNumber(1)
  set timer(TimerSnapshot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTimer() => $_has(0);
  @$pb.TagNumber(1)
  void clearTimer() => $_clearField(1);
  @$pb.TagNumber(1)
  TimerSnapshot ensureTimer() => $_ensure(0);
}

class SendStudyRoomReactionRequest extends $pb.GeneratedMessage {
  factory SendStudyRoomReactionRequest({
    RoomReaction? reaction,
    $core.String? toUserId,
  }) {
    final result = SendStudyRoomReactionRequest._();
    if (reaction != null) result.reaction = reaction;
    if (toUserId != null) result.toUserId = toUserId;
    return result;
  }

  SendStudyRoomReactionRequest._();

  factory SendStudyRoomReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendStudyRoomReactionRequest()..mergeFromBuffer(data, registry);
  factory SendStudyRoomReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendStudyRoomReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendStudyRoomReactionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SendStudyRoomReactionRequest.$_createMessage)
    ..aE<RoomReaction>(1, _omitFieldNames ? '' : 'reaction',
        enumValues: RoomReaction.values)
    ..aOS(2, _omitFieldNames ? '' : 'toUserId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendStudyRoomReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendStudyRoomReactionRequest copyWith(
          void Function(SendStudyRoomReactionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SendStudyRoomReactionRequest))
          as SendStudyRoomReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendStudyRoomReactionRequest() / SendStudyRoomReactionRequest.new instead')
  static SendStudyRoomReactionRequest create() =>
      SendStudyRoomReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SendStudyRoomReactionRequest._();
  @$core.override
  SendStudyRoomReactionRequest createEmptyInstance() =>
      SendStudyRoomReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static SendStudyRoomReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendStudyRoomReactionRequest>(
          SendStudyRoomReactionRequest.$_createMessage);
  static SendStudyRoomReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RoomReaction get reaction => $_getN(0);
  @$pb.TagNumber(1)
  set reaction(RoomReaction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReaction() => $_has(0);
  @$pb.TagNumber(1)
  void clearReaction() => $_clearField(1);

  /// A member to address; the whole room when empty.
  @$pb.TagNumber(2)
  $core.String get toUserId => $_getSZ(1);
  @$pb.TagNumber(2)
  set toUserId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasToUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearToUserId() => $_clearField(2);
}

class SendStudyRoomReactionResponse extends $pb.GeneratedMessage {
  factory SendStudyRoomReactionResponse() => SendStudyRoomReactionResponse._();

  SendStudyRoomReactionResponse._();

  factory SendStudyRoomReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendStudyRoomReactionResponse()..mergeFromBuffer(data, registry);
  factory SendStudyRoomReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendStudyRoomReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendStudyRoomReactionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SendStudyRoomReactionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendStudyRoomReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendStudyRoomReactionResponse copyWith(
          void Function(SendStudyRoomReactionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SendStudyRoomReactionResponse))
          as SendStudyRoomReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendStudyRoomReactionResponse() / SendStudyRoomReactionResponse.new instead')
  static SendStudyRoomReactionResponse create() =>
      SendStudyRoomReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SendStudyRoomReactionResponse._();
  @$core.override
  SendStudyRoomReactionResponse createEmptyInstance() =>
      SendStudyRoomReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static SendStudyRoomReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendStudyRoomReactionResponse>(
          SendStudyRoomReactionResponse.$_createMessage);
  static SendStudyRoomReactionResponse? _defaultInstance;
}

class InviteToStudyRoomRequest extends $pb.GeneratedMessage {
  factory InviteToStudyRoomRequest({
    $core.String? roomId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToStudyRoomRequest._();

  factory InviteToStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory InviteToStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: InviteToStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStudyRoomRequest copyWith(
          void Function(InviteToStudyRoomRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToStudyRoomRequest))
          as InviteToStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToStudyRoomRequest() / InviteToStudyRoomRequest.new instead')
  static InviteToStudyRoomRequest create() => InviteToStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToStudyRoomRequest._();
  @$core.override
  InviteToStudyRoomRequest createEmptyInstance() =>
      InviteToStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToStudyRoomRequest>(
          InviteToStudyRoomRequest.$_createMessage);
  static InviteToStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  /// Friends to invite.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToStudyRoomResponse extends $pb.GeneratedMessage {
  factory InviteToStudyRoomResponse({
    $core.Iterable<$0.UserSummary>? invitees,
  }) {
    final result = InviteToStudyRoomResponse._();
    if (invitees != null) result.invitees.addAll(invitees);
    return result;
  }

  InviteToStudyRoomResponse._();

  factory InviteToStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory InviteToStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: InviteToStudyRoomResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'invitees',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStudyRoomResponse copyWith(
          void Function(InviteToStudyRoomResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToStudyRoomResponse))
          as InviteToStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToStudyRoomResponse() / InviteToStudyRoomResponse.new instead')
  static InviteToStudyRoomResponse create() => InviteToStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      InviteToStudyRoomResponse._();
  @$core.override
  InviteToStudyRoomResponse createEmptyInstance() =>
      InviteToStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToStudyRoomResponse>(
          InviteToStudyRoomResponse.$_createMessage);
  static InviteToStudyRoomResponse? _defaultInstance;

  /// Everyone invited to the room now.
  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get invitees => $_getList(0);
}

class UninviteFromStudyRoomRequest extends $pb.GeneratedMessage {
  factory UninviteFromStudyRoomRequest({
    $core.String? roomId,
    $core.String? userId,
  }) {
    final result = UninviteFromStudyRoomRequest._();
    if (roomId != null) result.roomId = roomId;
    if (userId != null) result.userId = userId;
    return result;
  }

  UninviteFromStudyRoomRequest._();

  factory UninviteFromStudyRoomRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninviteFromStudyRoomRequest()..mergeFromBuffer(data, registry);
  factory UninviteFromStudyRoomRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninviteFromStudyRoomRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UninviteFromStudyRoomRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UninviteFromStudyRoomRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninviteFromStudyRoomRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninviteFromStudyRoomRequest copyWith(
          void Function(UninviteFromStudyRoomRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UninviteFromStudyRoomRequest))
          as UninviteFromStudyRoomRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UninviteFromStudyRoomRequest() / UninviteFromStudyRoomRequest.new instead')
  static UninviteFromStudyRoomRequest create() =>
      UninviteFromStudyRoomRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UninviteFromStudyRoomRequest._();
  @$core.override
  UninviteFromStudyRoomRequest createEmptyInstance() =>
      UninviteFromStudyRoomRequest._();
  @$core.pragma('dart2js:noInline')
  static UninviteFromStudyRoomRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UninviteFromStudyRoomRequest>(
          UninviteFromStudyRoomRequest.$_createMessage);
  static UninviteFromStudyRoomRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class UninviteFromStudyRoomResponse extends $pb.GeneratedMessage {
  factory UninviteFromStudyRoomResponse() => UninviteFromStudyRoomResponse._();

  UninviteFromStudyRoomResponse._();

  factory UninviteFromStudyRoomResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninviteFromStudyRoomResponse()..mergeFromBuffer(data, registry);
  factory UninviteFromStudyRoomResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninviteFromStudyRoomResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UninviteFromStudyRoomResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UninviteFromStudyRoomResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninviteFromStudyRoomResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninviteFromStudyRoomResponse copyWith(
          void Function(UninviteFromStudyRoomResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UninviteFromStudyRoomResponse))
          as UninviteFromStudyRoomResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UninviteFromStudyRoomResponse() / UninviteFromStudyRoomResponse.new instead')
  static UninviteFromStudyRoomResponse create() =>
      UninviteFromStudyRoomResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UninviteFromStudyRoomResponse._();
  @$core.override
  UninviteFromStudyRoomResponse createEmptyInstance() =>
      UninviteFromStudyRoomResponse._();
  @$core.pragma('dart2js:noInline')
  static UninviteFromStudyRoomResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UninviteFromStudyRoomResponse>(
          UninviteFromStudyRoomResponse.$_createMessage);
  static UninviteFromStudyRoomResponse? _defaultInstance;
}

class RemoveStudyRoomMemberRequest extends $pb.GeneratedMessage {
  factory RemoveStudyRoomMemberRequest({
    $core.String? roomId,
    $core.String? userId,
  }) {
    final result = RemoveStudyRoomMemberRequest._();
    if (roomId != null) result.roomId = roomId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveStudyRoomMemberRequest._();

  factory RemoveStudyRoomMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStudyRoomMemberRequest()..mergeFromBuffer(data, registry);
  factory RemoveStudyRoomMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStudyRoomMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStudyRoomMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RemoveStudyRoomMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStudyRoomMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStudyRoomMemberRequest copyWith(
          void Function(RemoveStudyRoomMemberRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveStudyRoomMemberRequest))
          as RemoveStudyRoomMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveStudyRoomMemberRequest() / RemoveStudyRoomMemberRequest.new instead')
  static RemoveStudyRoomMemberRequest create() =>
      RemoveStudyRoomMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveStudyRoomMemberRequest._();
  @$core.override
  RemoveStudyRoomMemberRequest createEmptyInstance() =>
      RemoveStudyRoomMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveStudyRoomMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStudyRoomMemberRequest>(
          RemoveStudyRoomMemberRequest.$_createMessage);
  static RemoveStudyRoomMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemoveStudyRoomMemberResponse extends $pb.GeneratedMessage {
  factory RemoveStudyRoomMemberResponse() => RemoveStudyRoomMemberResponse._();

  RemoveStudyRoomMemberResponse._();

  factory RemoveStudyRoomMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStudyRoomMemberResponse()..mergeFromBuffer(data, registry);
  factory RemoveStudyRoomMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStudyRoomMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStudyRoomMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RemoveStudyRoomMemberResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStudyRoomMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStudyRoomMemberResponse copyWith(
          void Function(RemoveStudyRoomMemberResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveStudyRoomMemberResponse))
          as RemoveStudyRoomMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveStudyRoomMemberResponse() / RemoveStudyRoomMemberResponse.new instead')
  static RemoveStudyRoomMemberResponse create() =>
      RemoveStudyRoomMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveStudyRoomMemberResponse._();
  @$core.override
  RemoveStudyRoomMemberResponse createEmptyInstance() =>
      RemoveStudyRoomMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveStudyRoomMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStudyRoomMemberResponse>(
          RemoveStudyRoomMemberResponse.$_createMessage);
  static RemoveStudyRoomMemberResponse? _defaultInstance;
}

/// The caller's private note of how a test went.
class ExamResult extends $pb.GeneratedMessage {
  factory ExamResult({
    $core.int? score,
    $core.int? maxScore,
    $core.double? average,
    $core.int? rank,
    $core.String? memo,
  }) {
    final result = ExamResult._();
    if (score != null) result.score = score;
    if (maxScore != null) result.maxScore = maxScore;
    if (average != null) result.average = average;
    if (rank != null) result.rank = rank;
    if (memo != null) result.memo = memo;
    return result;
  }

  ExamResult._();

  factory ExamResult.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExamResult()..mergeFromBuffer(data, registry);
  factory ExamResult.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExamResult()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExamResult',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ExamResult.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'score')
    ..aI(2, _omitFieldNames ? '' : 'maxScore')
    ..aD(3, _omitFieldNames ? '' : 'average')
    ..aI(4, _omitFieldNames ? '' : 'rank')
    ..aOS(5, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExamResult clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExamResult copyWith(void Function(ExamResult) updates) =>
      super.copyWith((message) => updates(message as ExamResult)) as ExamResult;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExamResult() / ExamResult.new instead')
  static ExamResult create() => ExamResult._();
  static $pb.GeneratedMessage $_createMessage() => ExamResult._();
  @$core.override
  ExamResult createEmptyInstance() => ExamResult._();
  @$core.pragma('dart2js:noInline')
  static ExamResult getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ExamResult>(ExamResult.$_createMessage);
  static ExamResult? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get score => $_getIZ(0);
  @$pb.TagNumber(1)
  set score($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasScore() => $_has(0);
  @$pb.TagNumber(1)
  void clearScore() => $_clearField(1);

  /// 100 when zero.
  @$pb.TagNumber(2)
  $core.int get maxScore => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxScore($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxScore() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxScore() => $_clearField(2);

  /// Class or year average, when known.
  @$pb.TagNumber(3)
  $core.double get average => $_getN(2);
  @$pb.TagNumber(3)
  set average($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAverage() => $_has(2);
  @$pb.TagNumber(3)
  void clearAverage() => $_clearField(3);

  /// Rank in the class or year, when known.
  @$pb.TagNumber(4)
  $core.int get rank => $_getIZ(3);
  @$pb.TagNumber(4)
  set rank($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRank() => $_has(3);
  @$pb.TagNumber(4)
  void clearRank() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get memo => $_getSZ(4);
  @$pb.TagNumber(5)
  set memo($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemo() => $_clearField(5);
}

/// One test of an exam period.
class ExamSubject extends $pb.GeneratedMessage {
  factory ExamSubject({
    $core.String? id,
    $core.String? examId,
    Subject? subject,
    $core.String? date,
    $core.int? period,
    $core.String? scope,
    ExamResult? result,
  }) {
    final result$ = ExamSubject._();
    if (id != null) result$.id = id;
    if (examId != null) result$.examId = examId;
    if (subject != null) result$.subject = subject;
    if (date != null) result$.date = date;
    if (period != null) result$.period = period;
    if (scope != null) result$.scope = scope;
    if (result != null) result$.result = result;
    return result$;
  }

  ExamSubject._();

  factory ExamSubject.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExamSubject()..mergeFromBuffer(data, registry);
  factory ExamSubject.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExamSubject()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExamSubject',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ExamSubject.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'examId')
    ..aOM<Subject>(3, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'date')
    ..aI(5, _omitFieldNames ? '' : 'period')
    ..aOS(6, _omitFieldNames ? '' : 'scope')
    ..aOM<ExamResult>(7, _omitFieldNames ? '' : 'result',
        subBuilder: ExamResult.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExamSubject clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExamSubject copyWith(void Function(ExamSubject) updates) =>
      super.copyWith((message) => updates(message as ExamSubject))
          as ExamSubject;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExamSubject() / ExamSubject.new instead')
  static ExamSubject create() => ExamSubject._();
  static $pb.GeneratedMessage $_createMessage() => ExamSubject._();
  @$core.override
  ExamSubject createEmptyInstance() => ExamSubject._();
  @$core.pragma('dart2js:noInline')
  static ExamSubject getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ExamSubject>(
          ExamSubject.$_createMessage);
  static ExamSubject? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get examId => $_getSZ(1);
  @$pb.TagNumber(2)
  set examId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasExamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearExamId() => $_clearField(2);

  @$pb.TagNumber(3)
  Subject get subject => $_getN(2);
  @$pb.TagNumber(3)
  set subject(Subject value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSubject() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField(3);
  @$pb.TagNumber(3)
  Subject ensureSubject() => $_ensure(2);

  /// The day of the test; empty until it is announced.
  @$pb.TagNumber(4)
  $core.String get date => $_getSZ(3);
  @$pb.TagNumber(4)
  set date($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearDate() => $_clearField(4);

  /// The period it takes place in (0 = not known).
  @$pb.TagNumber(5)
  $core.int get period => $_getIZ(4);
  @$pb.TagNumber(5)
  set period($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPeriod() => $_has(4);
  @$pb.TagNumber(5)
  void clearPeriod() => $_clearField(5);

  /// What it covers (テスト範囲).
  @$pb.TagNumber(6)
  $core.String get scope => $_getSZ(5);
  @$pb.TagNumber(6)
  set scope($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasScope() => $_has(5);
  @$pb.TagNumber(6)
  void clearScope() => $_clearField(6);

  /// Unset until a result is recorded.
  @$pb.TagNumber(7)
  ExamResult get result => $_getN(6);
  @$pb.TagNumber(7)
  set result(ExamResult value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasResult() => $_has(6);
  @$pb.TagNumber(7)
  void clearResult() => $_clearField(7);
  @$pb.TagNumber(7)
  ExamResult ensureResult() => $_ensure(6);
}

/// An exam period: 中間テスト, 期末テスト, 模試.
class Exam extends $pb.GeneratedMessage {
  factory Exam({
    $core.String? id,
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    ExamStatus? status,
    $core.int? daysUntilStart,
    $core.int? daysLeft,
    $core.bool? showOnProfile,
    $core.String? memo,
    $core.Iterable<ExamSubject>? subjects,
    $0.Timestamps? timestamps,
  }) {
    final result = Exam._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (status != null) result.status = status;
    if (daysUntilStart != null) result.daysUntilStart = daysUntilStart;
    if (daysLeft != null) result.daysLeft = daysLeft;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (memo != null) result.memo = memo;
    if (subjects != null) result.subjects.addAll(subjects);
    if (timestamps != null) result.timestamps = timestamps;
    return result;
  }

  Exam._();

  factory Exam.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Exam()..mergeFromBuffer(data, registry);
  factory Exam.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Exam()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Exam',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: Exam.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'startDate')
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aE<ExamStatus>(5, _omitFieldNames ? '' : 'status',
        enumValues: ExamStatus.values)
    ..aI(6, _omitFieldNames ? '' : 'daysUntilStart')
    ..aI(7, _omitFieldNames ? '' : 'daysLeft')
    ..aOB(8, _omitFieldNames ? '' : 'showOnProfile')
    ..aOS(9, _omitFieldNames ? '' : 'memo')
    ..pPM<ExamSubject>(10, _omitFieldNames ? '' : 'subjects',
        subBuilder: ExamSubject.$_createMessage)
    ..aOM<$0.Timestamps>(11, _omitFieldNames ? '' : 'timestamps',
        subBuilder: $0.Timestamps.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Exam clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Exam copyWith(void Function(Exam) updates) =>
      super.copyWith((message) => updates(message as Exam)) as Exam;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Exam() / Exam.new instead')
  static Exam create() => Exam._();
  static $pb.GeneratedMessage $_createMessage() => Exam._();
  @$core.override
  Exam createEmptyInstance() => Exam._();
  @$core.pragma('dart2js:noInline')
  static Exam getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Exam>(Exam.$_createMessage);
  static Exam? _defaultInstance;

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

  /// First and last day, inclusive.
  @$pb.TagNumber(3)
  $core.String get startDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set startDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  @$pb.TagNumber(5)
  ExamStatus get status => $_getN(4);
  @$pb.TagNumber(5)
  set status(ExamStatus value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);

  /// Days until the first day (0 once it has begun).
  @$pb.TagNumber(6)
  $core.int get daysUntilStart => $_getIZ(5);
  @$pb.TagNumber(6)
  set daysUntilStart($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDaysUntilStart() => $_has(5);
  @$pb.TagNumber(6)
  void clearDaysUntilStart() => $_clearField(6);

  /// Days until the last day is over, today included (0 once finished).
  @$pb.TagNumber(7)
  $core.int get daysLeft => $_getIZ(6);
  @$pb.TagNumber(7)
  set daysLeft($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDaysLeft() => $_has(6);
  @$pb.TagNumber(7)
  void clearDaysLeft() => $_clearField(7);

  /// Shows "テスト期間" with the countdown on the profile to friends, from
  /// two weeks before the first day until the last. Default false.
  @$pb.TagNumber(8)
  $core.bool get showOnProfile => $_getBF(7);
  @$pb.TagNumber(8)
  set showOnProfile($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasShowOnProfile() => $_has(7);
  @$pb.TagNumber(8)
  void clearShowOnProfile() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get memo => $_getSZ(8);
  @$pb.TagNumber(9)
  set memo($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMemo() => $_has(8);
  @$pb.TagNumber(9)
  void clearMemo() => $_clearField(9);

  /// By date, then period.
  @$pb.TagNumber(10)
  $pb.PbList<ExamSubject> get subjects => $_getList(9);

  @$pb.TagNumber(11)
  $0.Timestamps get timestamps => $_getN(10);
  @$pb.TagNumber(11)
  set timestamps($0.Timestamps value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasTimestamps() => $_has(10);
  @$pb.TagNumber(11)
  void clearTimestamps() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.Timestamps ensureTimestamps() => $_ensure(10);
}

class ListExamsRequest extends $pb.GeneratedMessage {
  factory ListExamsRequest() => ListExamsRequest._();

  ListExamsRequest._();

  factory ListExamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExamsRequest()..mergeFromBuffer(data, registry);
  factory ListExamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExamsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListExamsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExamsRequest copyWith(void Function(ListExamsRequest) updates) =>
      super.copyWith((message) => updates(message as ListExamsRequest))
          as ListExamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListExamsRequest() / ListExamsRequest.new instead')
  static ListExamsRequest create() => ListExamsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListExamsRequest._();
  @$core.override
  ListExamsRequest createEmptyInstance() => ListExamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListExamsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListExamsRequest>(
          ListExamsRequest.$_createMessage);
  static ListExamsRequest? _defaultInstance;
}

class ListExamsResponse extends $pb.GeneratedMessage {
  factory ListExamsResponse({
    $core.Iterable<Exam>? exams,
  }) {
    final result = ListExamsResponse._();
    if (exams != null) result.exams.addAll(exams);
    return result;
  }

  ListExamsResponse._();

  factory ListExamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExamsResponse()..mergeFromBuffer(data, registry);
  factory ListExamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExamsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListExamsResponse.$_createMessage)
    ..pPM<Exam>(1, _omitFieldNames ? '' : 'exams',
        subBuilder: Exam.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExamsResponse copyWith(void Function(ListExamsResponse) updates) =>
      super.copyWith((message) => updates(message as ListExamsResponse))
          as ListExamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListExamsResponse() / ListExamsResponse.new instead')
  static ListExamsResponse create() => ListExamsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListExamsResponse._();
  @$core.override
  ListExamsResponse createEmptyInstance() => ListExamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListExamsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListExamsResponse>(
          ListExamsResponse.$_createMessage);
  static ListExamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Exam> get exams => $_getList(0);
}

class GetExamRequest extends $pb.GeneratedMessage {
  factory GetExamRequest({
    $core.String? examId,
  }) {
    final result = GetExamRequest._();
    if (examId != null) result.examId = examId;
    return result;
  }

  GetExamRequest._();

  factory GetExamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExamRequest()..mergeFromBuffer(data, registry);
  factory GetExamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetExamRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetExamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExamRequest copyWith(void Function(GetExamRequest) updates) =>
      super.copyWith((message) => updates(message as GetExamRequest))
          as GetExamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetExamRequest() / GetExamRequest.new instead')
  static GetExamRequest create() => GetExamRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetExamRequest._();
  @$core.override
  GetExamRequest createEmptyInstance() => GetExamRequest._();
  @$core.pragma('dart2js:noInline')
  static GetExamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetExamRequest>(
          GetExamRequest.$_createMessage);
  static GetExamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamId() => $_clearField(1);
}

class GetExamResponse extends $pb.GeneratedMessage {
  factory GetExamResponse({
    Exam? exam,
  }) {
    final result = GetExamResponse._();
    if (exam != null) result.exam = exam;
    return result;
  }

  GetExamResponse._();

  factory GetExamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExamResponse()..mergeFromBuffer(data, registry);
  factory GetExamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetExamResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: GetExamResponse.$_createMessage)
    ..aOM<Exam>(1, _omitFieldNames ? '' : 'exam',
        subBuilder: Exam.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExamResponse copyWith(void Function(GetExamResponse) updates) =>
      super.copyWith((message) => updates(message as GetExamResponse))
          as GetExamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetExamResponse() / GetExamResponse.new instead')
  static GetExamResponse create() => GetExamResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetExamResponse._();
  @$core.override
  GetExamResponse createEmptyInstance() => GetExamResponse._();
  @$core.pragma('dart2js:noInline')
  static GetExamResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetExamResponse>(
          GetExamResponse.$_createMessage);
  static GetExamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Exam get exam => $_getN(0);
  @$pb.TagNumber(1)
  set exam(Exam value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExam() => $_has(0);
  @$pb.TagNumber(1)
  void clearExam() => $_clearField(1);
  @$pb.TagNumber(1)
  Exam ensureExam() => $_ensure(0);
}

class CreateExamRequest extends $pb.GeneratedMessage {
  factory CreateExamRequest({
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    $core.bool? showOnProfile,
    $core.String? memo,
  }) {
    final result = CreateExamRequest._();
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (memo != null) result.memo = memo;
    return result;
  }

  CreateExamRequest._();

  factory CreateExamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateExamRequest()..mergeFromBuffer(data, registry);
  factory CreateExamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateExamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateExamRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateExamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'startDate')
    ..aOS(3, _omitFieldNames ? '' : 'endDate')
    ..aOB(4, _omitFieldNames ? '' : 'showOnProfile')
    ..aOS(5, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateExamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateExamRequest copyWith(void Function(CreateExamRequest) updates) =>
      super.copyWith((message) => updates(message as CreateExamRequest))
          as CreateExamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateExamRequest() / CreateExamRequest.new instead')
  static CreateExamRequest create() => CreateExamRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateExamRequest._();
  @$core.override
  CreateExamRequest createEmptyInstance() => CreateExamRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateExamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateExamRequest>(
          CreateExamRequest.$_createMessage);
  static CreateExamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get startDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set startDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartDate() => $_clearField(2);

  /// The start date when empty.
  @$pb.TagNumber(3)
  $core.String get endDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set endDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get showOnProfile => $_getBF(3);
  @$pb.TagNumber(4)
  set showOnProfile($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasShowOnProfile() => $_has(3);
  @$pb.TagNumber(4)
  void clearShowOnProfile() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get memo => $_getSZ(4);
  @$pb.TagNumber(5)
  set memo($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemo() => $_clearField(5);
}

class CreateExamResponse extends $pb.GeneratedMessage {
  factory CreateExamResponse({
    Exam? exam,
  }) {
    final result = CreateExamResponse._();
    if (exam != null) result.exam = exam;
    return result;
  }

  CreateExamResponse._();

  factory CreateExamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateExamResponse()..mergeFromBuffer(data, registry);
  factory CreateExamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateExamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateExamResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateExamResponse.$_createMessage)
    ..aOM<Exam>(1, _omitFieldNames ? '' : 'exam',
        subBuilder: Exam.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateExamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateExamResponse copyWith(void Function(CreateExamResponse) updates) =>
      super.copyWith((message) => updates(message as CreateExamResponse))
          as CreateExamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateExamResponse() / CreateExamResponse.new instead')
  static CreateExamResponse create() => CreateExamResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateExamResponse._();
  @$core.override
  CreateExamResponse createEmptyInstance() => CreateExamResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateExamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateExamResponse>(
          CreateExamResponse.$_createMessage);
  static CreateExamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Exam get exam => $_getN(0);
  @$pb.TagNumber(1)
  set exam(Exam value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExam() => $_has(0);
  @$pb.TagNumber(1)
  void clearExam() => $_clearField(1);
  @$pb.TagNumber(1)
  Exam ensureExam() => $_ensure(0);
}

class UpdateExamRequest extends $pb.GeneratedMessage {
  factory UpdateExamRequest({
    $core.String? examId,
    $core.String? name,
    $core.String? startDate,
    $core.String? endDate,
    $core.bool? showOnProfile,
    $core.String? memo,
  }) {
    final result = UpdateExamRequest._();
    if (examId != null) result.examId = examId;
    if (name != null) result.name = name;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (memo != null) result.memo = memo;
    return result;
  }

  UpdateExamRequest._();

  factory UpdateExamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExamRequest()..mergeFromBuffer(data, registry);
  factory UpdateExamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateExamRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateExamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'startDate')
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aOB(5, _omitFieldNames ? '' : 'showOnProfile')
    ..aOS(6, _omitFieldNames ? '' : 'memo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExamRequest copyWith(void Function(UpdateExamRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateExamRequest))
          as UpdateExamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateExamRequest() / UpdateExamRequest.new instead')
  static UpdateExamRequest create() => UpdateExamRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateExamRequest._();
  @$core.override
  UpdateExamRequest createEmptyInstance() => UpdateExamRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateExamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateExamRequest>(
          UpdateExamRequest.$_createMessage);
  static UpdateExamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get startDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set startDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get showOnProfile => $_getBF(4);
  @$pb.TagNumber(5)
  set showOnProfile($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasShowOnProfile() => $_has(4);
  @$pb.TagNumber(5)
  void clearShowOnProfile() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get memo => $_getSZ(5);
  @$pb.TagNumber(6)
  set memo($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMemo() => $_has(5);
  @$pb.TagNumber(6)
  void clearMemo() => $_clearField(6);
}

class UpdateExamResponse extends $pb.GeneratedMessage {
  factory UpdateExamResponse({
    Exam? exam,
  }) {
    final result = UpdateExamResponse._();
    if (exam != null) result.exam = exam;
    return result;
  }

  UpdateExamResponse._();

  factory UpdateExamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExamResponse()..mergeFromBuffer(data, registry);
  factory UpdateExamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateExamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateExamResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateExamResponse.$_createMessage)
    ..aOM<Exam>(1, _omitFieldNames ? '' : 'exam',
        subBuilder: Exam.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateExamResponse copyWith(void Function(UpdateExamResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateExamResponse))
          as UpdateExamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateExamResponse() / UpdateExamResponse.new instead')
  static UpdateExamResponse create() => UpdateExamResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateExamResponse._();
  @$core.override
  UpdateExamResponse createEmptyInstance() => UpdateExamResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateExamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateExamResponse>(
          UpdateExamResponse.$_createMessage);
  static UpdateExamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Exam get exam => $_getN(0);
  @$pb.TagNumber(1)
  set exam(Exam value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExam() => $_has(0);
  @$pb.TagNumber(1)
  void clearExam() => $_clearField(1);
  @$pb.TagNumber(1)
  Exam ensureExam() => $_ensure(0);
}

class DeleteExamRequest extends $pb.GeneratedMessage {
  factory DeleteExamRequest({
    $core.String? examId,
  }) {
    final result = DeleteExamRequest._();
    if (examId != null) result.examId = examId;
    return result;
  }

  DeleteExamRequest._();

  factory DeleteExamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamRequest()..mergeFromBuffer(data, registry);
  factory DeleteExamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteExamRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteExamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamRequest copyWith(void Function(DeleteExamRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteExamRequest))
          as DeleteExamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteExamRequest() / DeleteExamRequest.new instead')
  static DeleteExamRequest create() => DeleteExamRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteExamRequest._();
  @$core.override
  DeleteExamRequest createEmptyInstance() => DeleteExamRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteExamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteExamRequest>(
          DeleteExamRequest.$_createMessage);
  static DeleteExamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamId() => $_clearField(1);
}

class DeleteExamResponse extends $pb.GeneratedMessage {
  factory DeleteExamResponse() => DeleteExamResponse._();

  DeleteExamResponse._();

  factory DeleteExamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamResponse()..mergeFromBuffer(data, registry);
  factory DeleteExamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteExamResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteExamResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamResponse copyWith(void Function(DeleteExamResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteExamResponse))
          as DeleteExamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteExamResponse() / DeleteExamResponse.new instead')
  static DeleteExamResponse create() => DeleteExamResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteExamResponse._();
  @$core.override
  DeleteExamResponse createEmptyInstance() => DeleteExamResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteExamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteExamResponse>(
          DeleteExamResponse.$_createMessage);
  static DeleteExamResponse? _defaultInstance;
}

class PutExamSubjectRequest extends $pb.GeneratedMessage {
  factory PutExamSubjectRequest({
    $core.String? examId,
    $core.String? examSubjectId,
    $core.String? subjectId,
    $core.String? date,
    $core.int? period,
    $core.String? scope,
  }) {
    final result = PutExamSubjectRequest._();
    if (examId != null) result.examId = examId;
    if (examSubjectId != null) result.examSubjectId = examSubjectId;
    if (subjectId != null) result.subjectId = subjectId;
    if (date != null) result.date = date;
    if (period != null) result.period = period;
    if (scope != null) result.scope = scope;
    return result;
  }

  PutExamSubjectRequest._();

  factory PutExamSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutExamSubjectRequest()..mergeFromBuffer(data, registry);
  factory PutExamSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutExamSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PutExamSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PutExamSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examId')
    ..aOS(2, _omitFieldNames ? '' : 'examSubjectId')
    ..aOS(3, _omitFieldNames ? '' : 'subjectId')
    ..aOS(4, _omitFieldNames ? '' : 'date')
    ..aI(5, _omitFieldNames ? '' : 'period')
    ..aOS(6, _omitFieldNames ? '' : 'scope')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutExamSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutExamSubjectRequest copyWith(
          void Function(PutExamSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as PutExamSubjectRequest))
          as PutExamSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PutExamSubjectRequest() / PutExamSubjectRequest.new instead')
  static PutExamSubjectRequest create() => PutExamSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => PutExamSubjectRequest._();
  @$core.override
  PutExamSubjectRequest createEmptyInstance() => PutExamSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static PutExamSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PutExamSubjectRequest>(
          PutExamSubjectRequest.$_createMessage);
  static PutExamSubjectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamId() => $_clearField(1);

  /// Change this exam subject; add a new one when empty.
  @$pb.TagNumber(2)
  $core.String get examSubjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set examSubjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasExamSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearExamSubjectId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get subjectId => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get date => $_getSZ(3);
  @$pb.TagNumber(4)
  set date($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearDate() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get period => $_getIZ(4);
  @$pb.TagNumber(5)
  set period($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPeriod() => $_has(4);
  @$pb.TagNumber(5)
  void clearPeriod() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get scope => $_getSZ(5);
  @$pb.TagNumber(6)
  set scope($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasScope() => $_has(5);
  @$pb.TagNumber(6)
  void clearScope() => $_clearField(6);
}

class PutExamSubjectResponse extends $pb.GeneratedMessage {
  factory PutExamSubjectResponse({
    ExamSubject? examSubject,
  }) {
    final result = PutExamSubjectResponse._();
    if (examSubject != null) result.examSubject = examSubject;
    return result;
  }

  PutExamSubjectResponse._();

  factory PutExamSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutExamSubjectResponse()..mergeFromBuffer(data, registry);
  factory PutExamSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PutExamSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PutExamSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: PutExamSubjectResponse.$_createMessage)
    ..aOM<ExamSubject>(1, _omitFieldNames ? '' : 'examSubject',
        subBuilder: ExamSubject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutExamSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PutExamSubjectResponse copyWith(
          void Function(PutExamSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as PutExamSubjectResponse))
          as PutExamSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PutExamSubjectResponse() / PutExamSubjectResponse.new instead')
  static PutExamSubjectResponse create() => PutExamSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() => PutExamSubjectResponse._();
  @$core.override
  PutExamSubjectResponse createEmptyInstance() => PutExamSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static PutExamSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PutExamSubjectResponse>(
          PutExamSubjectResponse.$_createMessage);
  static PutExamSubjectResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ExamSubject get examSubject => $_getN(0);
  @$pb.TagNumber(1)
  set examSubject(ExamSubject value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExamSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  ExamSubject ensureExamSubject() => $_ensure(0);
}

class DeleteExamSubjectRequest extends $pb.GeneratedMessage {
  factory DeleteExamSubjectRequest({
    $core.String? examSubjectId,
  }) {
    final result = DeleteExamSubjectRequest._();
    if (examSubjectId != null) result.examSubjectId = examSubjectId;
    return result;
  }

  DeleteExamSubjectRequest._();

  factory DeleteExamSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamSubjectRequest()..mergeFromBuffer(data, registry);
  factory DeleteExamSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteExamSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteExamSubjectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examSubjectId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamSubjectRequest copyWith(
          void Function(DeleteExamSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteExamSubjectRequest))
          as DeleteExamSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteExamSubjectRequest() / DeleteExamSubjectRequest.new instead')
  static DeleteExamSubjectRequest create() => DeleteExamSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteExamSubjectRequest._();
  @$core.override
  DeleteExamSubjectRequest createEmptyInstance() =>
      DeleteExamSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteExamSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteExamSubjectRequest>(
          DeleteExamSubjectRequest.$_createMessage);
  static DeleteExamSubjectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examSubjectId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examSubjectId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamSubjectId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamSubjectId() => $_clearField(1);
}

class DeleteExamSubjectResponse extends $pb.GeneratedMessage {
  factory DeleteExamSubjectResponse() => DeleteExamSubjectResponse._();

  DeleteExamSubjectResponse._();

  factory DeleteExamSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamSubjectResponse()..mergeFromBuffer(data, registry);
  factory DeleteExamSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteExamSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteExamSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteExamSubjectResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteExamSubjectResponse copyWith(
          void Function(DeleteExamSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteExamSubjectResponse))
          as DeleteExamSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteExamSubjectResponse() / DeleteExamSubjectResponse.new instead')
  static DeleteExamSubjectResponse create() => DeleteExamSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteExamSubjectResponse._();
  @$core.override
  DeleteExamSubjectResponse createEmptyInstance() =>
      DeleteExamSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteExamSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteExamSubjectResponse>(
          DeleteExamSubjectResponse.$_createMessage);
  static DeleteExamSubjectResponse? _defaultInstance;
}

class SetExamResultRequest extends $pb.GeneratedMessage {
  factory SetExamResultRequest({
    $core.String? examSubjectId,
    ExamResult? result,
  }) {
    final result$ = SetExamResultRequest._();
    if (examSubjectId != null) result$.examSubjectId = examSubjectId;
    if (result != null) result$.result = result;
    return result$;
  }

  SetExamResultRequest._();

  factory SetExamResultRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetExamResultRequest()..mergeFromBuffer(data, registry);
  factory SetExamResultRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetExamResultRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetExamResultRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SetExamResultRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'examSubjectId')
    ..aOM<ExamResult>(2, _omitFieldNames ? '' : 'result',
        subBuilder: ExamResult.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetExamResultRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetExamResultRequest copyWith(void Function(SetExamResultRequest) updates) =>
      super.copyWith((message) => updates(message as SetExamResultRequest))
          as SetExamResultRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetExamResultRequest() / SetExamResultRequest.new instead')
  static SetExamResultRequest create() => SetExamResultRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetExamResultRequest._();
  @$core.override
  SetExamResultRequest createEmptyInstance() => SetExamResultRequest._();
  @$core.pragma('dart2js:noInline')
  static SetExamResultRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetExamResultRequest>(
          SetExamResultRequest.$_createMessage);
  static SetExamResultRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get examSubjectId => $_getSZ(0);
  @$pb.TagNumber(1)
  set examSubjectId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExamSubjectId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamSubjectId() => $_clearField(1);

  /// Unset clears the result.
  @$pb.TagNumber(2)
  ExamResult get result => $_getN(1);
  @$pb.TagNumber(2)
  set result(ExamResult value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasResult() => $_has(1);
  @$pb.TagNumber(2)
  void clearResult() => $_clearField(2);
  @$pb.TagNumber(2)
  ExamResult ensureResult() => $_ensure(1);
}

class SetExamResultResponse extends $pb.GeneratedMessage {
  factory SetExamResultResponse({
    ExamSubject? examSubject,
  }) {
    final result = SetExamResultResponse._();
    if (examSubject != null) result.examSubject = examSubject;
    return result;
  }

  SetExamResultResponse._();

  factory SetExamResultResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetExamResultResponse()..mergeFromBuffer(data, registry);
  factory SetExamResultResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetExamResultResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetExamResultResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SetExamResultResponse.$_createMessage)
    ..aOM<ExamSubject>(1, _omitFieldNames ? '' : 'examSubject',
        subBuilder: ExamSubject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetExamResultResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetExamResultResponse copyWith(
          void Function(SetExamResultResponse) updates) =>
      super.copyWith((message) => updates(message as SetExamResultResponse))
          as SetExamResultResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetExamResultResponse() / SetExamResultResponse.new instead')
  static SetExamResultResponse create() => SetExamResultResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetExamResultResponse._();
  @$core.override
  SetExamResultResponse createEmptyInstance() => SetExamResultResponse._();
  @$core.pragma('dart2js:noInline')
  static SetExamResultResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetExamResultResponse>(
          SetExamResultResponse.$_createMessage);
  static SetExamResultResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ExamSubject get examSubject => $_getN(0);
  @$pb.TagNumber(1)
  set examSubject(ExamSubject value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExamSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearExamSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  ExamSubject ensureExamSubject() => $_ensure(0);
}

class Assignment extends $pb.GeneratedMessage {
  factory Assignment({
    $core.String? id,
    $core.String? title,
    Subject? subject,
    $1.Timestamp? dueAt,
    $core.bool? done,
    $1.Timestamp? doneAt,
    $core.String? memo,
    AssignmentUrgency? urgency,
    $core.bool? remind,
    $0.Timestamps? timestamps,
  }) {
    final result = Assignment._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (subject != null) result.subject = subject;
    if (dueAt != null) result.dueAt = dueAt;
    if (done != null) result.done = done;
    if (doneAt != null) result.doneAt = doneAt;
    if (memo != null) result.memo = memo;
    if (urgency != null) result.urgency = urgency;
    if (remind != null) result.remind = remind;
    if (timestamps != null) result.timestamps = timestamps;
    return result;
  }

  Assignment._();

  factory Assignment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Assignment()..mergeFromBuffer(data, registry);
  factory Assignment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Assignment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Assignment',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: Assignment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOM<Subject>(3, _omitFieldNames ? '' : 'subject',
        subBuilder: Subject.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'dueAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'done')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'doneAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'memo')
    ..aE<AssignmentUrgency>(8, _omitFieldNames ? '' : 'urgency',
        enumValues: AssignmentUrgency.values)
    ..aOB(9, _omitFieldNames ? '' : 'remind')
    ..aOM<$0.Timestamps>(10, _omitFieldNames ? '' : 'timestamps',
        subBuilder: $0.Timestamps.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Assignment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Assignment copyWith(void Function(Assignment) updates) =>
      super.copyWith((message) => updates(message as Assignment)) as Assignment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Assignment() / Assignment.new instead')
  static Assignment create() => Assignment._();
  static $pb.GeneratedMessage $_createMessage() => Assignment._();
  @$core.override
  Assignment createEmptyInstance() => Assignment._();
  @$core.pragma('dart2js:noInline')
  static Assignment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Assignment>(Assignment.$_createMessage);
  static Assignment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 1-80 characters.
  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// Optional.
  @$pb.TagNumber(3)
  Subject get subject => $_getN(2);
  @$pb.TagNumber(3)
  set subject(Subject value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSubject() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField(3);
  @$pb.TagNumber(3)
  Subject ensureSubject() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get dueAt => $_getN(3);
  @$pb.TagNumber(4)
  set dueAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasDueAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearDueAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureDueAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.bool get done => $_getBF(4);
  @$pb.TagNumber(5)
  set done($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDone() => $_has(4);
  @$pb.TagNumber(5)
  void clearDone() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get doneAt => $_getN(5);
  @$pb.TagNumber(6)
  set doneAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDoneAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearDoneAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDoneAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.String get memo => $_getSZ(6);
  @$pb.TagNumber(7)
  set memo($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMemo() => $_has(6);
  @$pb.TagNumber(7)
  void clearMemo() => $_clearField(7);

  @$pb.TagNumber(8)
  AssignmentUrgency get urgency => $_getN(7);
  @$pb.TagNumber(8)
  set urgency(AssignmentUrgency value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasUrgency() => $_has(7);
  @$pb.TagNumber(8)
  void clearUrgency() => $_clearField(8);

  /// Send reminders for this assignment (default true).
  @$pb.TagNumber(9)
  $core.bool get remind => $_getBF(8);
  @$pb.TagNumber(9)
  set remind($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRemind() => $_has(8);
  @$pb.TagNumber(9)
  void clearRemind() => $_clearField(9);

  @$pb.TagNumber(10)
  $0.Timestamps get timestamps => $_getN(9);
  @$pb.TagNumber(10)
  set timestamps($0.Timestamps value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasTimestamps() => $_has(9);
  @$pb.TagNumber(10)
  void clearTimestamps() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.Timestamps ensureTimestamps() => $_ensure(9);
}

class ListAssignmentsRequest extends $pb.GeneratedMessage {
  factory ListAssignmentsRequest({
    AssignmentFilter? filter,
    $core.String? subjectId,
    $0.PageRequest? page,
  }) {
    final result = ListAssignmentsRequest._();
    if (filter != null) result.filter = filter;
    if (subjectId != null) result.subjectId = subjectId;
    if (page != null) result.page = page;
    return result;
  }

  ListAssignmentsRequest._();

  factory ListAssignmentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsRequest()..mergeFromBuffer(data, registry);
  factory ListAssignmentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAssignmentsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListAssignmentsRequest.$_createMessage)
    ..aE<AssignmentFilter>(1, _omitFieldNames ? '' : 'filter',
        enumValues: AssignmentFilter.values)
    ..aOS(2, _omitFieldNames ? '' : 'subjectId')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsRequest copyWith(
          void Function(ListAssignmentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAssignmentsRequest))
          as ListAssignmentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAssignmentsRequest() / ListAssignmentsRequest.new instead')
  static ListAssignmentsRequest create() => ListAssignmentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAssignmentsRequest._();
  @$core.override
  ListAssignmentsRequest createEmptyInstance() => ListAssignmentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAssignmentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAssignmentsRequest>(
          ListAssignmentsRequest.$_createMessage);
  static ListAssignmentsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AssignmentFilter get filter => $_getN(0);
  @$pb.TagNumber(1)
  set filter(AssignmentFilter value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearFilter() => $_clearField(1);

  /// Only assignments of this subject.
  @$pb.TagNumber(2)
  $core.String get subjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set subjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectId() => $_clearField(2);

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

class ListAssignmentsResponse extends $pb.GeneratedMessage {
  factory ListAssignmentsResponse({
    $core.Iterable<Assignment>? assignments,
    $0.PageInfo? page,
    $core.int? openCount,
    $core.int? overdueCount,
  }) {
    final result = ListAssignmentsResponse._();
    if (assignments != null) result.assignments.addAll(assignments);
    if (page != null) result.page = page;
    if (openCount != null) result.openCount = openCount;
    if (overdueCount != null) result.overdueCount = overdueCount;
    return result;
  }

  ListAssignmentsResponse._();

  factory ListAssignmentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsResponse()..mergeFromBuffer(data, registry);
  factory ListAssignmentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAssignmentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAssignmentsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: ListAssignmentsResponse.$_createMessage)
    ..pPM<Assignment>(1, _omitFieldNames ? '' : 'assignments',
        subBuilder: Assignment.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'openCount')
    ..aI(4, _omitFieldNames ? '' : 'overdueCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAssignmentsResponse copyWith(
          void Function(ListAssignmentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAssignmentsResponse))
          as ListAssignmentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAssignmentsResponse() / ListAssignmentsResponse.new instead')
  static ListAssignmentsResponse create() => ListAssignmentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAssignmentsResponse._();
  @$core.override
  ListAssignmentsResponse createEmptyInstance() => ListAssignmentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAssignmentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAssignmentsResponse>(
          ListAssignmentsResponse.$_createMessage);
  static ListAssignmentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Assignment> get assignments => $_getList(0);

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

  /// Open assignments in total, and how many of them are overdue.
  @$pb.TagNumber(3)
  $core.int get openCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set openCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOpenCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearOpenCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get overdueCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set overdueCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasOverdueCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearOverdueCount() => $_clearField(4);
}

class CreateAssignmentRequest extends $pb.GeneratedMessage {
  factory CreateAssignmentRequest({
    $core.String? title,
    $core.String? subjectId,
    $1.Timestamp? dueAt,
    $core.String? memo,
    $core.bool? remind,
  }) {
    final result = CreateAssignmentRequest._();
    if (title != null) result.title = title;
    if (subjectId != null) result.subjectId = subjectId;
    if (dueAt != null) result.dueAt = dueAt;
    if (memo != null) result.memo = memo;
    if (remind != null) result.remind = remind;
    return result;
  }

  CreateAssignmentRequest._();

  factory CreateAssignmentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAssignmentRequest()..mergeFromBuffer(data, registry);
  factory CreateAssignmentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAssignmentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAssignmentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateAssignmentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'subjectId')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'dueAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'memo')
    ..aOB(5, _omitFieldNames ? '' : 'remind')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAssignmentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAssignmentRequest copyWith(
          void Function(CreateAssignmentRequest) updates) =>
      super.copyWith((message) => updates(message as CreateAssignmentRequest))
          as CreateAssignmentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAssignmentRequest() / CreateAssignmentRequest.new instead')
  static CreateAssignmentRequest create() => CreateAssignmentRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateAssignmentRequest._();
  @$core.override
  CreateAssignmentRequest createEmptyInstance() => CreateAssignmentRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateAssignmentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAssignmentRequest>(
          CreateAssignmentRequest.$_createMessage);
  static CreateAssignmentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get subjectId => $_getSZ(1);
  @$pb.TagNumber(2)
  set subjectId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectId() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get dueAt => $_getN(2);
  @$pb.TagNumber(3)
  set dueAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDueAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearDueAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureDueAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get memo => $_getSZ(3);
  @$pb.TagNumber(4)
  set memo($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMemo() => $_has(3);
  @$pb.TagNumber(4)
  void clearMemo() => $_clearField(4);

  /// Default true.
  @$pb.TagNumber(5)
  $core.bool get remind => $_getBF(4);
  @$pb.TagNumber(5)
  set remind($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRemind() => $_has(4);
  @$pb.TagNumber(5)
  void clearRemind() => $_clearField(5);
}

class CreateAssignmentResponse extends $pb.GeneratedMessage {
  factory CreateAssignmentResponse({
    Assignment? assignment,
  }) {
    final result = CreateAssignmentResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  CreateAssignmentResponse._();

  factory CreateAssignmentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAssignmentResponse()..mergeFromBuffer(data, registry);
  factory CreateAssignmentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAssignmentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAssignmentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: CreateAssignmentResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAssignmentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAssignmentResponse copyWith(
          void Function(CreateAssignmentResponse) updates) =>
      super.copyWith((message) => updates(message as CreateAssignmentResponse))
          as CreateAssignmentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAssignmentResponse() / CreateAssignmentResponse.new instead')
  static CreateAssignmentResponse create() => CreateAssignmentResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateAssignmentResponse._();
  @$core.override
  CreateAssignmentResponse createEmptyInstance() =>
      CreateAssignmentResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateAssignmentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAssignmentResponse>(
          CreateAssignmentResponse.$_createMessage);
  static CreateAssignmentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class UpdateAssignmentRequest extends $pb.GeneratedMessage {
  factory UpdateAssignmentRequest({
    $core.String? assignmentId,
    $core.String? title,
    $core.String? subjectId,
    $1.Timestamp? dueAt,
    $core.String? memo,
    $core.bool? done,
    $core.bool? remind,
  }) {
    final result = UpdateAssignmentRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    if (title != null) result.title = title;
    if (subjectId != null) result.subjectId = subjectId;
    if (dueAt != null) result.dueAt = dueAt;
    if (memo != null) result.memo = memo;
    if (done != null) result.done = done;
    if (remind != null) result.remind = remind;
    return result;
  }

  UpdateAssignmentRequest._();

  factory UpdateAssignmentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssignmentRequest()..mergeFromBuffer(data, registry);
  factory UpdateAssignmentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssignmentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAssignmentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateAssignmentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'subjectId')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'dueAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'memo')
    ..aOB(6, _omitFieldNames ? '' : 'done')
    ..aOB(7, _omitFieldNames ? '' : 'remind')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssignmentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssignmentRequest copyWith(
          void Function(UpdateAssignmentRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAssignmentRequest))
          as UpdateAssignmentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAssignmentRequest() / UpdateAssignmentRequest.new instead')
  static UpdateAssignmentRequest create() => UpdateAssignmentRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAssignmentRequest._();
  @$core.override
  UpdateAssignmentRequest createEmptyInstance() => UpdateAssignmentRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAssignmentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAssignmentRequest>(
          UpdateAssignmentRequest.$_createMessage);
  static UpdateAssignmentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// An empty string clears the subject.
  @$pb.TagNumber(3)
  $core.String get subjectId => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectId() => $_clearField(3);

  /// Replaces the due time when set.
  @$pb.TagNumber(4)
  $1.Timestamp get dueAt => $_getN(3);
  @$pb.TagNumber(4)
  set dueAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasDueAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearDueAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureDueAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.String get memo => $_getSZ(4);
  @$pb.TagNumber(5)
  set memo($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemo() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get done => $_getBF(5);
  @$pb.TagNumber(6)
  set done($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDone() => $_has(5);
  @$pb.TagNumber(6)
  void clearDone() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get remind => $_getBF(6);
  @$pb.TagNumber(7)
  set remind($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRemind() => $_has(6);
  @$pb.TagNumber(7)
  void clearRemind() => $_clearField(7);
}

class UpdateAssignmentResponse extends $pb.GeneratedMessage {
  factory UpdateAssignmentResponse({
    Assignment? assignment,
  }) {
    final result = UpdateAssignmentResponse._();
    if (assignment != null) result.assignment = assignment;
    return result;
  }

  UpdateAssignmentResponse._();

  factory UpdateAssignmentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssignmentResponse()..mergeFromBuffer(data, registry);
  factory UpdateAssignmentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssignmentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAssignmentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: UpdateAssignmentResponse.$_createMessage)
    ..aOM<Assignment>(1, _omitFieldNames ? '' : 'assignment',
        subBuilder: Assignment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssignmentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssignmentResponse copyWith(
          void Function(UpdateAssignmentResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAssignmentResponse))
          as UpdateAssignmentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAssignmentResponse() / UpdateAssignmentResponse.new instead')
  static UpdateAssignmentResponse create() => UpdateAssignmentResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAssignmentResponse._();
  @$core.override
  UpdateAssignmentResponse createEmptyInstance() =>
      UpdateAssignmentResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAssignmentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAssignmentResponse>(
          UpdateAssignmentResponse.$_createMessage);
  static UpdateAssignmentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Assignment get assignment => $_getN(0);
  @$pb.TagNumber(1)
  set assignment(Assignment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignment() => $_clearField(1);
  @$pb.TagNumber(1)
  Assignment ensureAssignment() => $_ensure(0);
}

class DeleteAssignmentRequest extends $pb.GeneratedMessage {
  factory DeleteAssignmentRequest({
    $core.String? assignmentId,
  }) {
    final result = DeleteAssignmentRequest._();
    if (assignmentId != null) result.assignmentId = assignmentId;
    return result;
  }

  DeleteAssignmentRequest._();

  factory DeleteAssignmentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssignmentRequest()..mergeFromBuffer(data, registry);
  factory DeleteAssignmentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssignmentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAssignmentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteAssignmentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assignmentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssignmentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssignmentRequest copyWith(
          void Function(DeleteAssignmentRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAssignmentRequest))
          as DeleteAssignmentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAssignmentRequest() / DeleteAssignmentRequest.new instead')
  static DeleteAssignmentRequest create() => DeleteAssignmentRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAssignmentRequest._();
  @$core.override
  DeleteAssignmentRequest createEmptyInstance() => DeleteAssignmentRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAssignmentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAssignmentRequest>(
          DeleteAssignmentRequest.$_createMessage);
  static DeleteAssignmentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assignmentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assignmentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssignmentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssignmentId() => $_clearField(1);
}

class DeleteAssignmentResponse extends $pb.GeneratedMessage {
  factory DeleteAssignmentResponse() => DeleteAssignmentResponse._();

  DeleteAssignmentResponse._();

  factory DeleteAssignmentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssignmentResponse()..mergeFromBuffer(data, registry);
  factory DeleteAssignmentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssignmentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAssignmentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: DeleteAssignmentResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssignmentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssignmentResponse copyWith(
          void Function(DeleteAssignmentResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAssignmentResponse))
          as DeleteAssignmentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAssignmentResponse() / DeleteAssignmentResponse.new instead')
  static DeleteAssignmentResponse create() => DeleteAssignmentResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAssignmentResponse._();
  @$core.override
  DeleteAssignmentResponse createEmptyInstance() =>
      DeleteAssignmentResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAssignmentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAssignmentResponse>(
          DeleteAssignmentResponse.$_createMessage);
  static DeleteAssignmentResponse? _defaultInstance;
}

enum SchoolEvent_Event {
  session,
  friendStudying,
  cheer,
  roomInvitation,
  roomLeft,
  roomTimer,
  roomMemberJoined,
  roomMemberLeft,
  roomMemberUpdated,
  roomReaction,
  roomUpdated,
  roomClosed,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// User-scoped (every device of the user): `session`, `friend_studying`,
/// `cheer`, `room_invitation`, `room_left`.
/// Topic `study:{room_id}`: `room_timer`, `room_member_joined`,
/// `room_member_left`, `room_member_updated`, `room_reaction`, `room_updated`,
/// `room_closed`.
class SchoolEvent extends $pb.GeneratedMessage {
  factory SchoolEvent({
    StudySession? session,
    FriendStudying? friendStudying,
    StudyCheer? cheer,
    StudyRoom? roomInvitation,
    RoomLeft? roomLeft,
    TimerSnapshot? roomTimer,
    RoomMember? roomMemberJoined,
    RoomMemberLeft? roomMemberLeft,
    RoomMember? roomMemberUpdated,
    RoomReactionSent? roomReaction,
    StudyRoom? roomUpdated,
    RoomClosed? roomClosed,
  }) {
    final result = SchoolEvent._();
    if (session != null) result.session = session;
    if (friendStudying != null) result.friendStudying = friendStudying;
    if (cheer != null) result.cheer = cheer;
    if (roomInvitation != null) result.roomInvitation = roomInvitation;
    if (roomLeft != null) result.roomLeft = roomLeft;
    if (roomTimer != null) result.roomTimer = roomTimer;
    if (roomMemberJoined != null) result.roomMemberJoined = roomMemberJoined;
    if (roomMemberLeft != null) result.roomMemberLeft = roomMemberLeft;
    if (roomMemberUpdated != null) result.roomMemberUpdated = roomMemberUpdated;
    if (roomReaction != null) result.roomReaction = roomReaction;
    if (roomUpdated != null) result.roomUpdated = roomUpdated;
    if (roomClosed != null) result.roomClosed = roomClosed;
    return result;
  }

  SchoolEvent._();

  factory SchoolEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SchoolEvent()..mergeFromBuffer(data, registry);
  factory SchoolEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SchoolEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, SchoolEvent_Event> _SchoolEvent_EventByTag =
      {
    1: SchoolEvent_Event.session,
    2: SchoolEvent_Event.friendStudying,
    3: SchoolEvent_Event.cheer,
    4: SchoolEvent_Event.roomInvitation,
    5: SchoolEvent_Event.roomLeft,
    10: SchoolEvent_Event.roomTimer,
    11: SchoolEvent_Event.roomMemberJoined,
    12: SchoolEvent_Event.roomMemberLeft,
    13: SchoolEvent_Event.roomMemberUpdated,
    14: SchoolEvent_Event.roomReaction,
    15: SchoolEvent_Event.roomUpdated,
    16: SchoolEvent_Event.roomClosed,
    0: SchoolEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SchoolEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: SchoolEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15, 16])
    ..aOM<StudySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..aOM<FriendStudying>(2, _omitFieldNames ? '' : 'friendStudying',
        subBuilder: FriendStudying.$_createMessage)
    ..aOM<StudyCheer>(3, _omitFieldNames ? '' : 'cheer',
        subBuilder: StudyCheer.$_createMessage)
    ..aOM<StudyRoom>(4, _omitFieldNames ? '' : 'roomInvitation',
        subBuilder: StudyRoom.$_createMessage)
    ..aOM<RoomLeft>(5, _omitFieldNames ? '' : 'roomLeft',
        subBuilder: RoomLeft.$_createMessage)
    ..aOM<TimerSnapshot>(10, _omitFieldNames ? '' : 'roomTimer',
        subBuilder: TimerSnapshot.$_createMessage)
    ..aOM<RoomMember>(11, _omitFieldNames ? '' : 'roomMemberJoined',
        subBuilder: RoomMember.$_createMessage)
    ..aOM<RoomMemberLeft>(12, _omitFieldNames ? '' : 'roomMemberLeft',
        subBuilder: RoomMemberLeft.$_createMessage)
    ..aOM<RoomMember>(13, _omitFieldNames ? '' : 'roomMemberUpdated',
        subBuilder: RoomMember.$_createMessage)
    ..aOM<RoomReactionSent>(14, _omitFieldNames ? '' : 'roomReaction',
        subBuilder: RoomReactionSent.$_createMessage)
    ..aOM<StudyRoom>(15, _omitFieldNames ? '' : 'roomUpdated',
        subBuilder: StudyRoom.$_createMessage)
    ..aOM<RoomClosed>(16, _omitFieldNames ? '' : 'roomClosed',
        subBuilder: RoomClosed.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SchoolEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SchoolEvent copyWith(void Function(SchoolEvent) updates) =>
      super.copyWith((message) => updates(message as SchoolEvent))
          as SchoolEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SchoolEvent() / SchoolEvent.new instead')
  static SchoolEvent create() => SchoolEvent._();
  static $pb.GeneratedMessage $_createMessage() => SchoolEvent._();
  @$core.override
  SchoolEvent createEmptyInstance() => SchoolEvent._();
  @$core.pragma('dart2js:noInline')
  static SchoolEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SchoolEvent>(
          SchoolEvent.$_createMessage);
  static SchoolEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  @$pb.TagNumber(16)
  SchoolEvent_Event whichEvent() => _SchoolEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  @$pb.TagNumber(16)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// The user's own session changed: started, paused, resumed, a phase was
  /// skipped, stopped (possibly by the server), or re-labelled.
  @$pb.TagNumber(1)
  StudySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(StudySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  StudySession ensureSession() => $_ensure(0);

  /// A friend started or stopped studying, or paused or resumed.
  @$pb.TagNumber(2)
  FriendStudying get friendStudying => $_getN(1);
  @$pb.TagNumber(2)
  set friendStudying(FriendStudying value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFriendStudying() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriendStudying() => $_clearField(2);
  @$pb.TagNumber(2)
  FriendStudying ensureFriendStudying() => $_ensure(1);

  /// A friend cheered the user on.
  @$pb.TagNumber(3)
  StudyCheer get cheer => $_getN(2);
  @$pb.TagNumber(3)
  set cheer(StudyCheer value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCheer() => $_has(2);
  @$pb.TagNumber(3)
  void clearCheer() => $_clearField(3);
  @$pb.TagNumber(3)
  StudyCheer ensureCheer() => $_ensure(2);

  /// The user was invited to a study room.
  @$pb.TagNumber(4)
  StudyRoom get roomInvitation => $_getN(3);
  @$pb.TagNumber(4)
  set roomInvitation(StudyRoom value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasRoomInvitation() => $_has(3);
  @$pb.TagNumber(4)
  void clearRoomInvitation() => $_clearField(4);
  @$pb.TagNumber(4)
  StudyRoom ensureRoomInvitation() => $_ensure(3);

  /// The user is out of a room without having left it themselves.
  @$pb.TagNumber(5)
  RoomLeft get roomLeft => $_getN(4);
  @$pb.TagNumber(5)
  set roomLeft(RoomLeft value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasRoomLeft() => $_has(4);
  @$pb.TagNumber(5)
  void clearRoomLeft() => $_clearField(5);
  @$pb.TagNumber(5)
  RoomLeft ensureRoomLeft() => $_ensure(4);

  /// The shared timer changed: the host acted, or a phase ended.
  @$pb.TagNumber(10)
  TimerSnapshot get roomTimer => $_getN(5);
  @$pb.TagNumber(10)
  set roomTimer(TimerSnapshot value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasRoomTimer() => $_has(5);
  @$pb.TagNumber(10)
  void clearRoomTimer() => $_clearField(10);
  @$pb.TagNumber(10)
  TimerSnapshot ensureRoomTimer() => $_ensure(5);

  @$pb.TagNumber(11)
  RoomMember get roomMemberJoined => $_getN(6);
  @$pb.TagNumber(11)
  set roomMemberJoined(RoomMember value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasRoomMemberJoined() => $_has(6);
  @$pb.TagNumber(11)
  void clearRoomMemberJoined() => $_clearField(11);
  @$pb.TagNumber(11)
  RoomMember ensureRoomMemberJoined() => $_ensure(6);

  @$pb.TagNumber(12)
  RoomMemberLeft get roomMemberLeft => $_getN(7);
  @$pb.TagNumber(12)
  set roomMemberLeft(RoomMemberLeft value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasRoomMemberLeft() => $_has(7);
  @$pb.TagNumber(12)
  void clearRoomMemberLeft() => $_clearField(12);
  @$pb.TagNumber(12)
  RoomMemberLeft ensureRoomMemberLeft() => $_ensure(7);

  /// A member changed what they study.
  @$pb.TagNumber(13)
  RoomMember get roomMemberUpdated => $_getN(8);
  @$pb.TagNumber(13)
  set roomMemberUpdated(RoomMember value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasRoomMemberUpdated() => $_has(8);
  @$pb.TagNumber(13)
  void clearRoomMemberUpdated() => $_clearField(13);
  @$pb.TagNumber(13)
  RoomMember ensureRoomMemberUpdated() => $_ensure(8);

  @$pb.TagNumber(14)
  RoomReactionSent get roomReaction => $_getN(9);
  @$pb.TagNumber(14)
  set roomReaction(RoomReactionSent value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasRoomReaction() => $_has(9);
  @$pb.TagNumber(14)
  void clearRoomReaction() => $_clearField(14);
  @$pb.TagNumber(14)
  RoomReactionSent ensureRoomReaction() => $_ensure(9);

  /// Title, audience or member cap changed (`members` is not filled).
  @$pb.TagNumber(15)
  StudyRoom get roomUpdated => $_getN(10);
  @$pb.TagNumber(15)
  set roomUpdated(StudyRoom value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasRoomUpdated() => $_has(10);
  @$pb.TagNumber(15)
  void clearRoomUpdated() => $_clearField(15);
  @$pb.TagNumber(15)
  StudyRoom ensureRoomUpdated() => $_ensure(10);

  @$pb.TagNumber(16)
  RoomClosed get roomClosed => $_getN(11);
  @$pb.TagNumber(16)
  set roomClosed(RoomClosed value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasRoomClosed() => $_has(11);
  @$pb.TagNumber(16)
  void clearRoomClosed() => $_clearField(16);
  @$pb.TagNumber(16)
  RoomClosed ensureRoomClosed() => $_ensure(11);
}

class FriendStudying extends $pb.GeneratedMessage {
  factory FriendStudying({
    $core.String? userId,
    $core.bool? studying,
    StudyingFriend? friend,
  }) {
    final result = FriendStudying._();
    if (userId != null) result.userId = userId;
    if (studying != null) result.studying = studying;
    if (friend != null) result.friend = friend;
    return result;
  }

  FriendStudying._();

  factory FriendStudying.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendStudying()..mergeFromBuffer(data, registry);
  factory FriendStudying.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendStudying()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendStudying',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: FriendStudying.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'studying')
    ..aOM<StudyingFriend>(3, _omitFieldNames ? '' : 'friend',
        subBuilder: StudyingFriend.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendStudying clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendStudying copyWith(void Function(FriendStudying) updates) =>
      super.copyWith((message) => updates(message as FriendStudying))
          as FriendStudying;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendStudying() / FriendStudying.new instead')
  static FriendStudying create() => FriendStudying._();
  static $pb.GeneratedMessage $_createMessage() => FriendStudying._();
  @$core.override
  FriendStudying createEmptyInstance() => FriendStudying._();
  @$core.pragma('dart2js:noInline')
  static FriendStudying getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendStudying>(
          FriendStudying.$_createMessage);
  static FriendStudying? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// False: they stopped; `friend` is unset.
  @$pb.TagNumber(2)
  $core.bool get studying => $_getBF(1);
  @$pb.TagNumber(2)
  set studying($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStudying() => $_has(1);
  @$pb.TagNumber(2)
  void clearStudying() => $_clearField(2);

  @$pb.TagNumber(3)
  StudyingFriend get friend => $_getN(2);
  @$pb.TagNumber(3)
  set friend(StudyingFriend value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasFriend() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriend() => $_clearField(3);
  @$pb.TagNumber(3)
  StudyingFriend ensureFriend() => $_ensure(2);
}

class RoomLeft extends $pb.GeneratedMessage {
  factory RoomLeft({
    $core.String? roomId,
    RoomLeaveReason? reason,
    StudySession? session,
  }) {
    final result = RoomLeft._();
    if (roomId != null) result.roomId = roomId;
    if (reason != null) result.reason = reason;
    if (session != null) result.session = session;
    return result;
  }

  RoomLeft._();

  factory RoomLeft.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomLeft()..mergeFromBuffer(data, registry);
  factory RoomLeft.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomLeft()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoomLeft',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RoomLeft.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aE<RoomLeaveReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: RoomLeaveReason.values)
    ..aOM<StudySession>(3, _omitFieldNames ? '' : 'session',
        subBuilder: StudySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomLeft clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomLeft copyWith(void Function(RoomLeft) updates) =>
      super.copyWith((message) => updates(message as RoomLeft)) as RoomLeft;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoomLeft() / RoomLeft.new instead')
  static RoomLeft create() => RoomLeft._();
  static $pb.GeneratedMessage $_createMessage() => RoomLeft._();
  @$core.override
  RoomLeft createEmptyInstance() => RoomLeft._();
  @$core.pragma('dart2js:noInline')
  static RoomLeft getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RoomLeft>(RoomLeft.$_createMessage);
  static RoomLeft? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  RoomLeaveReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(RoomLeaveReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// The session that ended with it.
  @$pb.TagNumber(3)
  StudySession get session => $_getN(2);
  @$pb.TagNumber(3)
  set session(StudySession value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSession() => $_has(2);
  @$pb.TagNumber(3)
  void clearSession() => $_clearField(3);
  @$pb.TagNumber(3)
  StudySession ensureSession() => $_ensure(2);
}

class RoomMemberLeft extends $pb.GeneratedMessage {
  factory RoomMemberLeft({
    $core.String? userId,
    RoomLeaveReason? reason,
    $core.int? memberCount,
  }) {
    final result = RoomMemberLeft._();
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
    if (memberCount != null) result.memberCount = memberCount;
    return result;
  }

  RoomMemberLeft._();

  factory RoomMemberLeft.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomMemberLeft()..mergeFromBuffer(data, registry);
  factory RoomMemberLeft.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomMemberLeft()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoomMemberLeft',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RoomMemberLeft.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<RoomLeaveReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: RoomLeaveReason.values)
    ..aI(3, _omitFieldNames ? '' : 'memberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomMemberLeft clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomMemberLeft copyWith(void Function(RoomMemberLeft) updates) =>
      super.copyWith((message) => updates(message as RoomMemberLeft))
          as RoomMemberLeft;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoomMemberLeft() / RoomMemberLeft.new instead')
  static RoomMemberLeft create() => RoomMemberLeft._();
  static $pb.GeneratedMessage $_createMessage() => RoomMemberLeft._();
  @$core.override
  RoomMemberLeft createEmptyInstance() => RoomMemberLeft._();
  @$core.pragma('dart2js:noInline')
  static RoomMemberLeft getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RoomMemberLeft>(
          RoomMemberLeft.$_createMessage);
  static RoomMemberLeft? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  RoomLeaveReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(RoomLeaveReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get memberCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set memberCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMemberCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMemberCount() => $_clearField(3);
}

class RoomReactionSent extends $pb.GeneratedMessage {
  factory RoomReactionSent({
    $0.UserSummary? from,
    RoomReaction? reaction,
    $core.String? toUserId,
  }) {
    final result = RoomReactionSent._();
    if (from != null) result.from = from;
    if (reaction != null) result.reaction = reaction;
    if (toUserId != null) result.toUserId = toUserId;
    return result;
  }

  RoomReactionSent._();

  factory RoomReactionSent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomReactionSent()..mergeFromBuffer(data, registry);
  factory RoomReactionSent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomReactionSent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoomReactionSent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RoomReactionSent.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<RoomReaction>(2, _omitFieldNames ? '' : 'reaction',
        enumValues: RoomReaction.values)
    ..aOS(3, _omitFieldNames ? '' : 'toUserId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomReactionSent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomReactionSent copyWith(void Function(RoomReactionSent) updates) =>
      super.copyWith((message) => updates(message as RoomReactionSent))
          as RoomReactionSent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoomReactionSent() / RoomReactionSent.new instead')
  static RoomReactionSent create() => RoomReactionSent._();
  static $pb.GeneratedMessage $_createMessage() => RoomReactionSent._();
  @$core.override
  RoomReactionSent createEmptyInstance() => RoomReactionSent._();
  @$core.pragma('dart2js:noInline')
  static RoomReactionSent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RoomReactionSent>(
          RoomReactionSent.$_createMessage);
  static RoomReactionSent? _defaultInstance;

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
  RoomReaction get reaction => $_getN(1);
  @$pb.TagNumber(2)
  set reaction(RoomReaction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReaction() => $_has(1);
  @$pb.TagNumber(2)
  void clearReaction() => $_clearField(2);

  /// The member it is addressed to; empty for the whole room.
  @$pb.TagNumber(3)
  $core.String get toUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set toUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasToUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearToUserId() => $_clearField(3);
}

class RoomClosed extends $pb.GeneratedMessage {
  factory RoomClosed({
    $core.String? roomId,
    RoomCloseReason? reason,
  }) {
    final result = RoomClosed._();
    if (roomId != null) result.roomId = roomId;
    if (reason != null) result.reason = reason;
    return result;
  }

  RoomClosed._();

  factory RoomClosed.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomClosed()..mergeFromBuffer(data, registry);
  factory RoomClosed.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoomClosed()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoomClosed',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.school.v1'),
      createEmptyInstance: RoomClosed.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'roomId')
    ..aE<RoomCloseReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: RoomCloseReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomClosed clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoomClosed copyWith(void Function(RoomClosed) updates) =>
      super.copyWith((message) => updates(message as RoomClosed)) as RoomClosed;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoomClosed() / RoomClosed.new instead')
  static RoomClosed create() => RoomClosed._();
  static $pb.GeneratedMessage $_createMessage() => RoomClosed._();
  @$core.override
  RoomClosed createEmptyInstance() => RoomClosed._();
  @$core.pragma('dart2js:noInline')
  static RoomClosed getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RoomClosed>(RoomClosed.$_createMessage);
  static RoomClosed? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get roomId => $_getSZ(0);
  @$pb.TagNumber(1)
  set roomId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRoomId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRoomId() => $_clearField(1);

  @$pb.TagNumber(2)
  RoomCloseReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(RoomCloseReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

/// Per-account settings of the school features.
class SchoolServiceApi {
  final $pb.RpcClient _client;

  SchoolServiceApi(this._client);

  /// The caller's settings (the defaults until they are changed).
  $async.Future<GetSchoolSettingsResponse> getSchoolSettings(
          $pb.ClientContext? ctx, GetSchoolSettingsRequest request) =>
      _client.invoke<GetSchoolSettingsResponse>(ctx, 'SchoolService',
          'GetSchoolSettings', request, GetSchoolSettingsResponse());

  /// Changes the settings present in the request; the others keep their value.
  /// Errors: SETTINGS_INVALID.
  $async.Future<UpdateSchoolSettingsResponse> updateSchoolSettings(
          $pb.ClientContext? ctx, UpdateSchoolSettingsRequest request) =>
      _client.invoke<UpdateSchoolSettingsResponse>(ctx, 'SchoolService',
          'UpdateSchoolSettings', request, UpdateSchoolSettingsResponse());
}

/// Timetables: subjects, terms with their period layout and weekly grid,
/// one-off changes, days off, what actually happens on a day, and sharing
/// with friends.
///
/// A user's own data is private. A term is visible to other people only
/// through its audience (`Term.audience`); to everyone else it does not exist
/// (TERM_NOT_FOUND / TIMETABLE_NOT_SHARED). Memos are never shown to anyone
/// but the owner.
class TimetableServiceApi {
  final $pb.RpcClient _client;

  TimetableServiceApi(this._client);

  /// The ready-made period layouts (high school 50-minute periods, university
  /// 90 / 100 / 105-minute コマ...) to start a term from.
  $async.Future<ListLayoutPresetsResponse> listLayoutPresets(
          $pb.ClientContext? ctx, ListLayoutPresetsRequest request) =>
      _client.invoke<ListLayoutPresetsResponse>(ctx, 'TimetableService',
          'ListLayoutPresets', request, ListLayoutPresetsResponse());

  /// The caller's subjects, by name.
  $async.Future<ListSubjectsResponse> listSubjects(
          $pb.ClientContext? ctx, ListSubjectsRequest request) =>
      _client.invoke<ListSubjectsResponse>(ctx, 'TimetableService',
          'ListSubjects', request, ListSubjectsResponse());

  /// Adds a subject to the caller's list. Without a colour one is picked from
  /// the palette. Errors: SUBJECT_NAME_INVALID, SUBJECT_NAME_TAKEN,
  /// COLOR_INVALID, TEXT_TOO_LONG, SUBJECT_LIMIT_REACHED.
  $async.Future<CreateSubjectResponse> createSubject(
          $pb.ClientContext? ctx, CreateSubjectRequest request) =>
      _client.invoke<CreateSubjectResponse>(ctx, 'TimetableService',
          'CreateSubject', request, CreateSubjectResponse());

  /// Changes a subject everywhere it is used. Errors: SUBJECT_NOT_FOUND,
  /// SUBJECT_NAME_INVALID, SUBJECT_NAME_TAKEN, COLOR_INVALID, TEXT_TOO_LONG.
  $async.Future<UpdateSubjectResponse> updateSubject(
          $pb.ClientContext? ctx, UpdateSubjectRequest request) =>
      _client.invoke<UpdateSubjectResponse>(ctx, 'TimetableService',
          'UpdateSubject', request, UpdateSubjectResponse());

  /// Removes a subject from the caller's list and from every timetable. Study
  /// sessions, exams and assignments keep their subject: when any of them use
  /// it, the subject is archived (hidden from pickers) instead of erased.
  /// Errors: SUBJECT_NOT_FOUND.
  $async.Future<DeleteSubjectResponse> deleteSubject(
          $pb.ClientContext? ctx, DeleteSubjectRequest request) =>
      _client.invoke<DeleteSubjectResponse>(ctx, 'TimetableService',
          'DeleteSubject', request, DeleteSubjectResponse());

  /// The caller's terms, newest first.
  $async.Future<ListTermsResponse> listTerms(
          $pb.ClientContext? ctx, ListTermsRequest request) =>
      _client.invoke<ListTermsResponse>(
          ctx, 'TimetableService', 'ListTerms', request, ListTermsResponse());

  /// One term with its weekly grid, changes and day overrides.
  /// Errors: TERM_NOT_FOUND.
  $async.Future<GetTermResponse> getTerm(
          $pb.ClientContext? ctx, GetTermRequest request) =>
      _client.invoke<GetTermResponse>(
          ctx, 'TimetableService', 'GetTerm', request, GetTermResponse());

  /// Creates a term. The first term of an account becomes the current one.
  /// Errors: TERM_NAME_INVALID, DATE_RANGE_INVALID (end before start, or
  /// longer than 400 days), LAYOUT_INVALID, WEEK_A_DATE_REQUIRED,
  /// AUDIENCE_INVALID, NOT_FRIENDS (a chosen person is not a friend),
  /// TOO_MANY_SHARES, TERM_LIMIT_REACHED.
  $async.Future<CreateTermResponse> createTerm(
          $pb.ClientContext? ctx, CreateTermRequest request) =>
      _client.invoke<CreateTermResponse>(
          ctx, 'TimetableService', 'CreateTerm', request, CreateTermResponse());

  /// Changes a term: name, dates, layout, A/B weeks, public holidays, the
  /// audience, or which term is current. Shrinking the layout removes the
  /// classes without a slot in the new layout. Errors: TERM_NOT_FOUND and
  /// those of CreateTerm.
  $async.Future<UpdateTermResponse> updateTerm(
          $pb.ClientContext? ctx, UpdateTermRequest request) =>
      _client.invoke<UpdateTermResponse>(
          ctx, 'TimetableService', 'UpdateTerm', request, UpdateTermResponse());

  /// Deletes a term with its grid, changes and day overrides. When it was the
  /// current one, the newest remaining term becomes current.
  /// Errors: TERM_NOT_FOUND.
  $async.Future<DeleteTermResponse> deleteTerm(
          $pb.ClientContext? ctx, DeleteTermRequest request) =>
      _client.invoke<DeleteTermResponse>(
          ctx, 'TimetableService', 'DeleteTerm', request, DeleteTermResponse());

  /// Puts classes into slots of the weekly grid. A slot holds either one class
  /// every week or one for week A and/or one for week B: whatever a new class
  /// collides with is replaced. All or nothing.
  /// Errors: TERM_NOT_FOUND, SLOT_INVALID (weekday or period outside the term's
  /// layout), WEEK_PATTERN_INVALID (A/B in a term without alternating weeks),
  /// SUBJECT_NOT_FOUND, COLOR_INVALID, TEXT_TOO_LONG.
  $async.Future<PutTimetableEntriesResponse> putTimetableEntries(
          $pb.ClientContext? ctx, PutTimetableEntriesRequest request) =>
      _client.invoke<PutTimetableEntriesResponse>(ctx, 'TimetableService',
          'PutTimetableEntries', request, PutTimetableEntriesResponse());

  /// Empties slots of the weekly grid. Unknown IDs are ignored.
  /// Errors: TERM_NOT_FOUND.
  $async.Future<DeleteTimetableEntriesResponse> deleteTimetableEntries(
          $pb.ClientContext? ctx, DeleteTimetableEntriesRequest request) =>
      _client.invoke<DeleteTimetableEntriesResponse>(ctx, 'TimetableService',
          'DeleteTimetableEntries', request, DeleteTimetableEntriesResponse());

  /// Records a one-off change for a date: a class is cancelled (休講), moved to
  /// another slot, replaced, or an extra class takes place (補講). A slot has
  /// at most one change per date: a new one replaces the old.
  /// Errors: TERM_NOT_FOUND, CHANGE_KIND_REQUIRED, DATE_OUTSIDE_TERM,
  /// SLOT_INVALID, NO_CLASS_IN_SLOT (cancelling, moving or replacing where
  /// nothing is scheduled), SUBJECT_REQUIRED (an extra class), MOVE_TARGET_REQUIRED,
  /// SUBJECT_NOT_FOUND, TEXT_TOO_LONG, CHANGE_LIMIT_REACHED.
  $async.Future<CreateTimetableChangeResponse> createTimetableChange(
          $pb.ClientContext? ctx, CreateTimetableChangeRequest request) =>
      _client.invoke<CreateTimetableChangeResponse>(ctx, 'TimetableService',
          'CreateTimetableChange', request, CreateTimetableChangeResponse());

  /// Withdraws a one-off change. Errors: CHANGE_NOT_FOUND.
  $async.Future<DeleteTimetableChangeResponse> deleteTimetableChange(
          $pb.ClientContext? ctx, DeleteTimetableChangeRequest request) =>
      _client.invoke<DeleteTimetableChangeResponse>(ctx, 'TimetableService',
          'DeleteTimetableChange', request, DeleteTimetableChangeResponse());

  /// Marks dates as a holiday, as a class day (despite a public holiday or a
  /// weekday without classes, optionally following another weekday's
  /// timetable: 「月曜授業」), or pins them to week A or B.
  /// Errors: TERM_NOT_FOUND, OVERRIDE_KIND_REQUIRED, DATE_RANGE_INVALID,
  /// DATE_OUTSIDE_TERM, WEEK_PATTERN_INVALID, TEXT_TOO_LONG, OVERRIDE_LIMIT_REACHED.
  $async.Future<CreateDayOverrideResponse> createDayOverride(
          $pb.ClientContext? ctx, CreateDayOverrideRequest request) =>
      _client.invoke<CreateDayOverrideResponse>(ctx, 'TimetableService',
          'CreateDayOverride', request, CreateDayOverrideResponse());

  /// Removes a day override. Errors: OVERRIDE_NOT_FOUND.
  $async.Future<DeleteDayOverrideResponse> deleteDayOverride(
          $pb.ClientContext? ctx, DeleteDayOverrideRequest request) =>
      _client.invoke<DeleteDayOverrideResponse>(ctx, 'TimetableService',
          'DeleteDayOverride', request, DeleteDayOverrideResponse());

  /// What actually happens on one day: the weekly grid with A/B weeks,
  /// holidays and one-off changes applied. The caller's own day, or a friend's
  /// when their term for that date is shared with the caller.
  /// Errors: TIMETABLE_NOT_SHARED.
  $async.Future<GetDayResponse> getDay(
          $pb.ClientContext? ctx, GetDayRequest request) =>
      _client.invoke<GetDayResponse>(
          ctx, 'TimetableService', 'GetDay', request, GetDayResponse());

  /// `GetDay` for a range of up to 62 days (a week view, a month calendar).
  /// Errors: DATE_RANGE_INVALID, TIMETABLE_NOT_SHARED.
  $async.Future<ListDaysResponse> listDays(
          $pb.ClientContext? ctx, ListDaysRequest request) =>
      _client.invoke<ListDaysResponse>(
          ctx, 'TimetableService', 'ListDays', request, ListDaysResponse());

  /// The class taking place right now and the next one (today, or on the
  /// next day with classes within two weeks). The caller's, or a friend's.
  /// Errors: TIMETABLE_NOT_SHARED.
  $async.Future<GetNowResponse> getNow(
          $pb.ClientContext? ctx, GetNowRequest request) =>
      _client.invoke<GetNowResponse>(
          ctx, 'TimetableService', 'GetNow', request, GetNowResponse());

  /// Friends whose current term is shared with the caller, with what they
  /// are in right now.
  $async.Future<ListFriendTimetablesResponse> listFriendTimetables(
          $pb.ClientContext? ctx, ListFriendTimetablesRequest request) =>
      _client.invoke<ListFriendTimetablesResponse>(ctx, 'TimetableService',
          'ListFriendTimetables', request, ListFriendTimetablesResponse());

  /// A friend's term as shared with the caller: their current term unless
  /// another one is asked for. Errors: TIMETABLE_NOT_SHARED.
  $async.Future<GetFriendTimetableResponse> getFriendTimetable(
          $pb.ClientContext? ctx, GetFriendTimetableRequest request) =>
      _client.invoke<GetFriendTimetableResponse>(ctx, 'TimetableService',
          'GetFriendTimetable', request, GetFriendTimetableResponse());

  /// Copies a friend's shared term into the caller's account as a starting
  /// point (classmates): a new term, or the empty slots of an existing one.
  /// Subjects are matched to the caller's by name and created when missing;
  /// memos and one-off changes are not copied; a new term also gets the
  /// friend's day overrides (the school's holidays and class days). The copy
  /// is the caller's own from then on.
  /// Errors: TIMETABLE_NOT_SHARED, TERM_NOT_FOUND (the target),
  /// TERM_NAME_INVALID, TERM_LIMIT_REACHED, SUBJECT_LIMIT_REACHED.
  $async.Future<CopyFriendTimetableResponse> copyFriendTimetable(
          $pb.ClientContext? ctx, CopyFriendTimetableRequest request) =>
      _client.invoke<CopyFriendTimetableResponse>(ctx, 'TimetableService',
          'CopyFriendTimetable', request, CopyFriendTimetableResponse());

  /// 空きコマ: the caller's free periods on up to seven days, each with the
  /// friends who are free at the same time. Only friends whose timetable is
  /// shared with the caller can be compared.
  /// Errors: DATE_RANGE_INVALID.
  $async.Future<FindCommonFreePeriodsResponse> findCommonFreePeriods(
          $pb.ClientContext? ctx, FindCommonFreePeriodsRequest request) =>
      _client.invoke<FindCommonFreePeriodsResponse>(ctx, 'TimetableService',
          'FindCommonFreePeriods', request, FindCommonFreePeriodsResponse());
}

/// The focus timer and the study log.
///
/// A user has at most one active session. While it is active the client sends
/// `HeartbeatStudySession` at least every `heartbeat_interval_seconds`; the
/// server counts study time up to the last heartbeat only — or, when a
/// pomodoro phase was running then, up to that phase's end (a locked phone
/// sends nothing). A session that stays silent for the idle limit after that
/// is stopped by the server and keeps the time counted until then.
class StudyServiceApi {
  final $pb.RpcClient _client;

  StudyServiceApi(this._client);

  /// Starts the timer: a stopwatch or a pomodoro. Joining a study room starts
  /// a session too (`StudyRoomService.JoinStudyRoom`).
  /// Errors: SESSION_ALREADY_ACTIVE, STUDY_MODE_REQUIRED, POMODORO_INVALID,
  /// SUBJECT_NOT_FOUND, TEXT_TOO_LONG.
  $async.Future<StartStudySessionResponse> startStudySession(
          $pb.ClientContext? ctx, StartStudySessionRequest request) =>
      _client.invoke<StartStudySessionResponse>(ctx, 'StudyService',
          'StartStudySession', request, StartStudySessionResponse());

  /// Pauses the caller's timer. Errors: NO_ACTIVE_SESSION, SESSION_NOT_RUNNING,
  /// ROOM_SESSION (the room's host controls a room's timer).
  $async.Future<PauseStudySessionResponse> pauseStudySession(
          $pb.ClientContext? ctx, PauseStudySessionRequest request) =>
      _client.invoke<PauseStudySessionResponse>(ctx, 'StudyService',
          'PauseStudySession', request, PauseStudySessionResponse());

  /// Continues a paused timer. Errors: NO_ACTIVE_SESSION, SESSION_NOT_PAUSED,
  /// ROOM_SESSION.
  $async.Future<ResumeStudySessionResponse> resumeStudySession(
          $pb.ClientContext? ctx, ResumeStudySessionRequest request) =>
      _client.invoke<ResumeStudySessionResponse>(ctx, 'StudyService',
          'ResumeStudySession', request, ResumeStudySessionResponse());

  /// Ends the caller's session and logs it. A session in a study room ends by
  /// leaving the room, which this does too. Errors: NO_ACTIVE_SESSION.
  $async.Future<StopStudySessionResponse> stopStudySession(
          $pb.ClientContext? ctx, StopStudySessionRequest request) =>
      _client.invoke<StopStudySessionResponse>(ctx, 'StudyService',
          'StopStudySession', request, StopStudySessionResponse());

  /// "Still here": counts the time since the last heartbeat. Returns the
  /// session; `state` is ENDED with `auto_stopped` when the server gave up on
  /// it in the meantime. Errors: NO_ACTIVE_SESSION.
  $async.Future<HeartbeatStudySessionResponse> heartbeatStudySession(
          $pb.ClientContext? ctx, HeartbeatStudySessionRequest request) =>
      _client.invoke<HeartbeatStudySessionResponse>(ctx, 'StudyService',
          'HeartbeatStudySession', request, HeartbeatStudySessionResponse());

  /// Pomodoro: ends the current work or break phase now.
  /// Errors: NO_ACTIVE_SESSION, NOT_POMODORO, SESSION_NOT_RUNNING, ROOM_SESSION.
  $async.Future<SkipStudyPhaseResponse> skipStudyPhase(
          $pb.ClientContext? ctx, SkipStudyPhaseRequest request) =>
      _client.invoke<SkipStudyPhaseResponse>(ctx, 'StudyService',
          'SkipStudyPhase', request, SkipStudyPhaseResponse());

  /// The caller's active session, if any (to restore the timer on another
  /// device). Not a heartbeat.
  $async.Future<GetCurrentStudySessionResponse> getCurrentStudySession(
          $pb.ClientContext? ctx, GetCurrentStudySessionRequest request) =>
      _client.invoke<GetCurrentStudySessionResponse>(ctx, 'StudyService',
          'GetCurrentStudySession', request, GetCurrentStudySessionResponse());

  /// Logs study time after the fact. Errors: TIME_RANGE_INVALID (not in the
  /// past, end before start, longer than 24 hours, older than 2 years),
  /// SESSION_OVERLAPS (study time is already logged in that window),
  /// SUBJECT_NOT_FOUND, TEXT_TOO_LONG.
  $async.Future<LogStudySessionResponse> logStudySession(
          $pb.ClientContext? ctx, LogStudySessionRequest request) =>
      _client.invoke<LogStudySessionResponse>(ctx, 'StudyService',
          'LogStudySession', request, LogStudySessionResponse());

  /// Changes the subject or memo of a session, or the start and end of a
  /// finished one. Errors: SESSION_NOT_FOUND, SESSION_ACTIVE (times of a
  /// session that is still running), ROOM_SESSION (the subject of a stay in a
  /// study room changes with `SetStudyRoomSubject`), TIME_RANGE_INVALID,
  /// SESSION_OVERLAPS, SUBJECT_NOT_FOUND, TEXT_TOO_LONG.
  $async.Future<UpdateStudySessionResponse> updateStudySession(
          $pb.ClientContext? ctx, UpdateStudySessionRequest request) =>
      _client.invoke<UpdateStudySessionResponse>(ctx, 'StudyService',
          'UpdateStudySession', request, UpdateStudySessionResponse());

  /// Deletes a finished session from the log. Errors: SESSION_NOT_FOUND,
  /// SESSION_ACTIVE.
  $async.Future<DeleteStudySessionResponse> deleteStudySession(
          $pb.ClientContext? ctx, DeleteStudySessionRequest request) =>
      _client.invoke<DeleteStudySessionResponse>(ctx, 'StudyService',
          'DeleteStudySession', request, DeleteStudySessionResponse());

  /// The caller's study log, newest first.
  $async.Future<ListStudySessionsResponse> listStudySessions(
          $pb.ClientContext? ctx, ListStudySessionsRequest request) =>
      _client.invoke<ListStudySessionsResponse>(ctx, 'StudyService',
          'ListStudySessions', request, ListStudySessionsResponse());

  /// Study time of a day, week or month: the total, each day and each
  /// subject. A session across midnight counts towards both days.
  /// Errors: STATS_PERIOD_REQUIRED.
  $async.Future<GetStudySummaryResponse> getStudySummary(
          $pb.ClientContext? ctx, GetStudySummaryRequest request) =>
      _client.invoke<GetStudySummaryResponse>(ctx, 'StudyService',
          'GetStudySummary', request, GetStudySummaryResponse());

  /// Today against the daily goal, and the streak.
  $async.Future<GetStudyProgressResponse> getStudyProgress(
          $pb.ClientContext? ctx, GetStudyProgressRequest request) =>
      _client.invoke<GetStudyProgressResponse>(ctx, 'StudyService',
          'GetStudyProgress', request, GetStudyProgressResponse());

  /// Study time per day for a year, for a contribution-graph calendar. The
  /// caller's, or a friend's who shows their studying to friends.
  /// Errors: STUDY_NOT_SHARED.
  $async.Future<GetStudyHeatmapResponse> getStudyHeatmap(
          $pb.ClientContext? ctx, GetStudyHeatmapRequest request) =>
      _client.invoke<GetStudyHeatmapResponse>(ctx, 'StudyService',
          'GetStudyHeatmap', request, GetStudyHeatmapResponse());

  /// Friends who are studying right now and show it, longest session first.
  $async.Future<ListStudyingFriendsResponse> listStudyingFriends(
          $pb.ClientContext? ctx, ListStudyingFriendsRequest request) =>
      _client.invoke<ListStudyingFriendsResponse>(ctx, 'StudyService',
          'ListStudyingFriends', request, ListStudyingFriendsResponse());

  /// This week's (or another week's) study time among the caller and the
  /// friends who joined the ranking. Only time the server timed counts (the
  /// timer and study rooms): sessions logged by hand (`SessionSource.MANUAL`)
  /// show in one's own totals and are left out here. Empty with
  /// `joined = false` until the caller joins (`SchoolSettings.join_ranking`).
  $async.Future<GetStudyRankingResponse> getStudyRanking(
          $pb.ClientContext? ctx, GetStudyRankingRequest request) =>
      _client.invoke<GetStudyRankingResponse>(ctx, 'StudyService',
          'GetStudyRanking', request, GetStudyRankingResponse());

  /// Sends "がんばれ!" to a friend who is studying. Quiet: a realtime event,
  /// and a notification only if the friend asked for those.
  /// Errors: NOT_STUDYING (not a friend, not studying, or not showing it),
  /// CANNOT_CHEER_SELF, CHEER_TOO_SOON (one cheer per friend every few
  /// minutes: the last one still counts), RATE_LIMITED (the caller's own limit
  /// of cheers per minute: nothing was sent).
  $async.Future<CheerStudyResponse> cheerStudy(
          $pb.ClientContext? ctx, CheerStudyRequest request) =>
      _client.invoke<CheerStudyResponse>(
          ctx, 'StudyService', 'CheerStudy', request, CheerStudyResponse());

  /// Cheers received during one of the caller's sessions, newest first.
  /// Errors: SESSION_NOT_FOUND.
  $async.Future<ListStudyCheersResponse> listStudyCheers(
          $pb.ClientContext? ctx, ListStudyCheersRequest request) =>
      _client.invoke<ListStudyCheersResponse>(ctx, 'StudyService',
          'ListStudyCheers', request, ListStudyCheersResponse());
}

/// もくもく部屋: rooms for studying side by side. Everyone in a room follows
/// one shared timer, sees who is there and what they study, and can send a
/// few fixed reactions — there is no chat, on purpose.
///
/// Being in a room is a study session (`SessionSource.ROOM`): members send
/// `StudyService.HeartbeatStudySession` like for any session, are removed
/// when they fall silent, and the time the room's timer spends in a work
/// phase while they are present counts as their study time. A user is in at
/// most one room.
///
/// A room that the caller may not enter does not exist for them
/// (ROOM_NOT_FOUND). Live updates arrive as `SchoolEvent` on the realtime
/// topic `study:{room_id}`, which the same people may subscribe to.
///
/// Rooms can be reported (`SUBJECT_TYPE_STUDY_ROOM`) by anyone who may enter
/// them, and by anyone they were put in front of — invited, inside, removed
/// — also after the invitation was withdrawn or the room closed.
class StudyRoomServiceApi {
  final $pb.RpcClient _client;

  StudyRoomServiceApi(this._client);

  /// Opens a room and puts the caller in it as its host. The timer waits for
  /// the host to start it. An active session of the caller's ends first (it
  /// is logged), and a room of theirs that stands empty closes.
  /// Errors: ROOM_TITLE_INVALID, AUDIENCE_INVALID, MEMBER_CAP_INVALID,
  /// POMODORO_INVALID, STUDY_MODE_REQUIRED, SUBJECT_NOT_FOUND, NOT_FRIENDS
  /// (an invitee), ALREADY_HOSTING (one open room per host), RATE_LIMITED.
  $async.Future<CreateStudyRoomResponse> createStudyRoom(
          $pb.ClientContext? ctx, CreateStudyRoomRequest request) =>
      _client.invoke<CreateStudyRoomResponse>(ctx, 'StudyRoomService',
          'CreateStudyRoom', request, CreateStudyRoomResponse());

  /// A room with its members. Errors: ROOM_NOT_FOUND.
  $async.Future<GetStudyRoomResponse> getStudyRoom(
          $pb.ClientContext? ctx, GetStudyRoomRequest request) =>
      _client.invoke<GetStudyRoomResponse>(ctx, 'StudyRoomService',
          'GetStudyRoom', request, GetStudyRoomResponse());

  /// Host: changes the title, the audience, the member cap or the timer's
  /// lengths (which restarts the cycle). Narrowing the audience removes
  /// nobody who is already inside.
  /// Errors: ROOM_NOT_FOUND, NOT_HOST, ROOM_CLOSED and those of CreateStudyRoom.
  $async.Future<UpdateStudyRoomResponse> updateStudyRoom(
          $pb.ClientContext? ctx, UpdateStudyRoomRequest request) =>
      _client.invoke<UpdateStudyRoomResponse>(ctx, 'StudyRoomService',
          'UpdateStudyRoom', request, UpdateStudyRoomResponse());

  /// Host: closes the room for everyone; their sessions end and are logged.
  /// Errors: ROOM_NOT_FOUND, NOT_HOST.
  $async.Future<CloseStudyRoomResponse> closeStudyRoom(
          $pb.ClientContext? ctx, CloseStudyRoomRequest request) =>
      _client.invoke<CloseStudyRoomResponse>(ctx, 'StudyRoomService',
          'CloseStudyRoom', request, CloseStudyRoomResponse());

  /// Open rooms: public ones, the ones of friends and invitations, or the
  /// one the caller is in or hosts. Fullest first.
  /// Errors: ROOM_SCOPE_REQUIRED.
  $async.Future<ListStudyRoomsResponse> listStudyRooms(
          $pb.ClientContext? ctx, ListStudyRoomsRequest request) =>
      _client.invoke<ListStudyRoomsResponse>(ctx, 'StudyRoomService',
          'ListStudyRooms', request, ListStudyRoomsResponse());

  /// Enters a room. An active session of the caller's ends first (it is
  /// logged), as does their stay in another room. Entering the room one is
  /// in already changes nothing.
  /// Errors: ROOM_NOT_FOUND, ROOM_CLOSED, ROOM_FULL, SUBJECT_NOT_FOUND,
  /// SESSION_ALREADY_ACTIVE (another request of the caller's started a session
  /// at the same moment; try again).
  $async.Future<JoinStudyRoomResponse> joinStudyRoom(
          $pb.ClientContext? ctx, JoinStudyRoomRequest request) =>
      _client.invoke<JoinStudyRoomResponse>(ctx, 'StudyRoomService',
          'JoinStudyRoom', request, JoinStudyRoomResponse());

  /// Leaves the room; the session ends and is logged. The room stays open
  /// for the others, and closes by itself after being empty for a while.
  /// Errors: NOT_IN_ROOM.
  $async.Future<LeaveStudyRoomResponse> leaveStudyRoom(
          $pb.ClientContext? ctx, LeaveStudyRoomRequest request) =>
      _client.invoke<LeaveStudyRoomResponse>(ctx, 'StudyRoomService',
          'LeaveStudyRoom', request, LeaveStudyRoomResponse());

  /// Says what the caller studies now. The time so far is logged under the
  /// previous subject. Errors: NOT_IN_ROOM, SUBJECT_NOT_FOUND.
  $async.Future<SetStudyRoomSubjectResponse> setStudyRoomSubject(
          $pb.ClientContext? ctx, SetStudyRoomSubjectRequest request) =>
      _client.invoke<SetStudyRoomSubjectResponse>(ctx, 'StudyRoomService',
          'SetStudyRoomSubject', request, SetStudyRoomSubjectResponse());

  /// Host: starts, pauses, resumes or resets the shared timer, or skips to
  /// the next phase. Errors: ROOM_NOT_FOUND, NOT_HOST, ROOM_CLOSED,
  /// TIMER_ACTION_INVALID (pausing a timer that is not running, skipping in a
  /// room without phases...).
  $async.Future<ControlStudyRoomTimerResponse> controlStudyRoomTimer(
          $pb.ClientContext? ctx, ControlStudyRoomTimerRequest request) =>
      _client.invoke<ControlStudyRoomTimerResponse>(ctx, 'StudyRoomService',
          'ControlStudyRoomTimer', request, ControlStudyRoomTimerResponse());

  /// Sends one of the fixed reactions to the room, or to one member.
  /// Errors: NOT_IN_ROOM, USER_NOT_IN_ROOM, RATE_LIMITED.
  $async.Future<SendStudyRoomReactionResponse> sendStudyRoomReaction(
          $pb.ClientContext? ctx, SendStudyRoomReactionRequest request) =>
      _client.invoke<SendStudyRoomReactionResponse>(ctx, 'StudyRoomService',
          'SendStudyRoomReaction', request, SendStudyRoomReactionResponse());

  /// Host: invites friends. They are notified and may enter whatever the
  /// audience is. Errors: ROOM_NOT_FOUND, NOT_HOST, ROOM_CLOSED, NOT_FRIENDS,
  /// RATE_LIMITED.
  $async.Future<InviteToStudyRoomResponse> inviteToStudyRoom(
          $pb.ClientContext? ctx, InviteToStudyRoomRequest request) =>
      _client.invoke<InviteToStudyRoomResponse>(ctx, 'StudyRoomService',
          'InviteToStudyRoom', request, InviteToStudyRoomResponse());

  /// Host: withdraws an invitation. Someone already inside stays. (The
  /// invitee can still report the room they were invited to.)
  /// Errors: ROOM_NOT_FOUND, NOT_HOST.
  $async.Future<UninviteFromStudyRoomResponse> uninviteFromStudyRoom(
          $pb.ClientContext? ctx, UninviteFromStudyRoomRequest request) =>
      _client.invoke<UninviteFromStudyRoomResponse>(ctx, 'StudyRoomService',
          'UninviteFromStudyRoom', request, UninviteFromStudyRoomResponse());

  /// Host: removes someone who is in the room, or was in it earlier; they
  /// cannot come (back) in. Errors: ROOM_NOT_FOUND, NOT_HOST, USER_NOT_IN_ROOM
  /// (never was), CANNOT_REMOVE_SELF.
  $async.Future<RemoveStudyRoomMemberResponse> removeStudyRoomMember(
          $pb.ClientContext? ctx, RemoveStudyRoomMemberRequest request) =>
      _client.invoke<RemoveStudyRoomMemberResponse>(ctx, 'StudyRoomService',
          'RemoveStudyRoomMember', request, RemoveStudyRoomMemberResponse());
}

/// Exam periods (定期テスト) with their subjects, countdowns and private
/// results. Everything here is private to the caller except the optional
/// "テスト期間" marker on the profile (`Exam.show_on_profile`), which friends see.
class ExamServiceApi {
  final $pb.RpcClient _client;

  ExamServiceApi(this._client);

  /// The caller's exams: upcoming and ongoing ones first (soonest first),
  /// then finished ones (latest first).
  $async.Future<ListExamsResponse> listExams(
          $pb.ClientContext? ctx, ListExamsRequest request) =>
      _client.invoke<ListExamsResponse>(
          ctx, 'ExamService', 'ListExams', request, ListExamsResponse());

  /// One exam with its subjects. Errors: EXAM_NOT_FOUND.
  $async.Future<GetExamResponse> getExam(
          $pb.ClientContext? ctx, GetExamRequest request) =>
      _client.invoke<GetExamResponse>(
          ctx, 'ExamService', 'GetExam', request, GetExamResponse());

  /// Creates an exam period. Errors: EXAM_NAME_INVALID, DATE_RANGE_INVALID
  /// (end before start, or longer than 60 days), TEXT_TOO_LONG, EXAM_LIMIT_REACHED.
  $async.Future<CreateExamResponse> createExam(
          $pb.ClientContext? ctx, CreateExamRequest request) =>
      _client.invoke<CreateExamResponse>(
          ctx, 'ExamService', 'CreateExam', request, CreateExamResponse());

  /// Changes the name, the dates, the profile marker or the memo of an exam.
  /// Errors: EXAM_NOT_FOUND and those of CreateExam.
  $async.Future<UpdateExamResponse> updateExam(
          $pb.ClientContext? ctx, UpdateExamRequest request) =>
      _client.invoke<UpdateExamResponse>(
          ctx, 'ExamService', 'UpdateExam', request, UpdateExamResponse());

  /// Deletes an exam with its subjects and results. Errors: EXAM_NOT_FOUND.
  $async.Future<DeleteExamResponse> deleteExam(
          $pb.ClientContext? ctx, DeleteExamRequest request) =>
      _client.invoke<DeleteExamResponse>(
          ctx, 'ExamService', 'DeleteExam', request, DeleteExamResponse());

  /// Adds a subject to an exam, or changes one (date, period, what is covered).
  /// An exam has each subject once.
  /// Errors: EXAM_NOT_FOUND, EXAM_SUBJECT_NOT_FOUND, SUBJECT_NOT_FOUND,
  /// EXAM_SUBJECT_EXISTS, DATE_OUTSIDE_EXAM, PERIOD_INVALID, TEXT_TOO_LONG,
  /// EXAM_SUBJECT_LIMIT_REACHED.
  $async.Future<PutExamSubjectResponse> putExamSubject(
          $pb.ClientContext? ctx, PutExamSubjectRequest request) =>
      _client.invoke<PutExamSubjectResponse>(ctx, 'ExamService',
          'PutExamSubject', request, PutExamSubjectResponse());

  /// Removes a subject and its result from an exam.
  /// Errors: EXAM_SUBJECT_NOT_FOUND.
  $async.Future<DeleteExamSubjectResponse> deleteExamSubject(
          $pb.ClientContext? ctx, DeleteExamSubjectRequest request) =>
      _client.invoke<DeleteExamSubjectResponse>(ctx, 'ExamService',
          'DeleteExamSubject', request, DeleteExamSubjectResponse());

  /// Records (or clears) the private result of one subject.
  /// Errors: EXAM_SUBJECT_NOT_FOUND, RESULT_INVALID, TEXT_TOO_LONG.
  $async.Future<SetExamResultResponse> setExamResult(
          $pb.ClientContext? ctx, SetExamResultRequest request) =>
      _client.invoke<SetExamResultResponse>(ctx, 'ExamService', 'SetExamResult',
          request, SetExamResultResponse());
}

/// Homework and reports with due times. Private to the caller. Unless
/// switched off (`SchoolSettings.assignment_reminders`, `Assignment.remind`),
/// `school.assignment_due` reminds on the evening before and one hour before
/// an assignment is due.
class AssignmentServiceApi {
  final $pb.RpcClient _client;

  AssignmentServiceApi(this._client);

  /// The caller's assignments by urgency: open ones first, soonest (and
  /// overdue) first; finished ones after them, most recently finished first.
  $async.Future<ListAssignmentsResponse> listAssignments(
          $pb.ClientContext? ctx, ListAssignmentsRequest request) =>
      _client.invoke<ListAssignmentsResponse>(ctx, 'AssignmentService',
          'ListAssignments', request, ListAssignmentsResponse());

  /// Adds an assignment. Errors: ASSIGNMENT_TITLE_INVALID, DUE_REQUIRED, DUE_INVALID (more than
  /// two years away), SUBJECT_NOT_FOUND, TEXT_TOO_LONG, ASSIGNMENT_LIMIT_REACHED.
  $async.Future<CreateAssignmentResponse> createAssignment(
          $pb.ClientContext? ctx, CreateAssignmentRequest request) =>
      _client.invoke<CreateAssignmentResponse>(ctx, 'AssignmentService',
          'CreateAssignment', request, CreateAssignmentResponse());

  /// Changes an assignment or ticks it off. Errors: ASSIGNMENT_NOT_FOUND and
  /// those of CreateAssignment.
  $async.Future<UpdateAssignmentResponse> updateAssignment(
          $pb.ClientContext? ctx, UpdateAssignmentRequest request) =>
      _client.invoke<UpdateAssignmentResponse>(ctx, 'AssignmentService',
          'UpdateAssignment', request, UpdateAssignmentResponse());

  /// Deletes an assignment. Errors: ASSIGNMENT_NOT_FOUND.
  $async.Future<DeleteAssignmentResponse> deleteAssignment(
          $pb.ClientContext? ctx, DeleteAssignmentRequest request) =>
      _client.invoke<DeleteAssignmentResponse>(ctx, 'AssignmentService',
          'DeleteAssignment', request, DeleteAssignmentResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
