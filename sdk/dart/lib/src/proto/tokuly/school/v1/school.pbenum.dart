// This is a generated file - do not edit.
//
// Generated from tokuly/school/v1/school.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Who sees that the user is studying.
class StudyVisibility extends $pb.ProtobufEnum {
  static const StudyVisibility STUDY_VISIBILITY_UNSPECIFIED = StudyVisibility._(
      0, _omitEnumNames ? '' : 'STUDY_VISIBILITY_UNSPECIFIED');

  /// Friends see "勉強中" with the subject and the elapsed time (the default).
  static const StudyVisibility STUDY_VISIBILITY_FRIENDS =
      StudyVisibility._(1, _omitEnumNames ? '' : 'STUDY_VISIBILITY_FRIENDS');
  static const StudyVisibility STUDY_VISIBILITY_NOBODY =
      StudyVisibility._(2, _omitEnumNames ? '' : 'STUDY_VISIBILITY_NOBODY');

  static const $core.List<StudyVisibility> values = <StudyVisibility>[
    STUDY_VISIBILITY_UNSPECIFIED,
    STUDY_VISIBILITY_FRIENDS,
    STUDY_VISIBILITY_NOBODY,
  ];

  static final $core.List<StudyVisibility?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static StudyVisibility? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StudyVisibility._(super.value, super.name);
}

class Weekday extends $pb.ProtobufEnum {
  static const Weekday WEEKDAY_UNSPECIFIED =
      Weekday._(0, _omitEnumNames ? '' : 'WEEKDAY_UNSPECIFIED');
  static const Weekday WEEKDAY_MONDAY =
      Weekday._(1, _omitEnumNames ? '' : 'WEEKDAY_MONDAY');
  static const Weekday WEEKDAY_TUESDAY =
      Weekday._(2, _omitEnumNames ? '' : 'WEEKDAY_TUESDAY');
  static const Weekday WEEKDAY_WEDNESDAY =
      Weekday._(3, _omitEnumNames ? '' : 'WEEKDAY_WEDNESDAY');
  static const Weekday WEEKDAY_THURSDAY =
      Weekday._(4, _omitEnumNames ? '' : 'WEEKDAY_THURSDAY');
  static const Weekday WEEKDAY_FRIDAY =
      Weekday._(5, _omitEnumNames ? '' : 'WEEKDAY_FRIDAY');
  static const Weekday WEEKDAY_SATURDAY =
      Weekday._(6, _omitEnumNames ? '' : 'WEEKDAY_SATURDAY');
  static const Weekday WEEKDAY_SUNDAY =
      Weekday._(7, _omitEnumNames ? '' : 'WEEKDAY_SUNDAY');

  static const $core.List<Weekday> values = <Weekday>[
    WEEKDAY_UNSPECIFIED,
    WEEKDAY_MONDAY,
    WEEKDAY_TUESDAY,
    WEEKDAY_WEDNESDAY,
    WEEKDAY_THURSDAY,
    WEEKDAY_FRIDAY,
    WEEKDAY_SATURDAY,
    WEEKDAY_SUNDAY,
  ];

  static final $core.List<Weekday?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 7);
  static Weekday? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Weekday._(super.value, super.name);
}

/// In which weeks a class of the weekly grid takes place.
class WeekPattern extends $pb.ProtobufEnum {
  static const WeekPattern WEEK_PATTERN_UNSPECIFIED =
      WeekPattern._(0, _omitEnumNames ? '' : 'WEEK_PATTERN_UNSPECIFIED');
  static const WeekPattern WEEK_PATTERN_EVERY =
      WeekPattern._(1, _omitEnumNames ? '' : 'WEEK_PATTERN_EVERY');

  /// A週 only.
  static const WeekPattern WEEK_PATTERN_A =
      WeekPattern._(2, _omitEnumNames ? '' : 'WEEK_PATTERN_A');

  /// B週 only.
  static const WeekPattern WEEK_PATTERN_B =
      WeekPattern._(3, _omitEnumNames ? '' : 'WEEK_PATTERN_B');

  static const $core.List<WeekPattern> values = <WeekPattern>[
    WEEK_PATTERN_UNSPECIFIED,
    WEEK_PATTERN_EVERY,
    WEEK_PATTERN_A,
    WEEK_PATTERN_B,
  ];

  static final $core.List<WeekPattern?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static WeekPattern? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const WeekPattern._(super.value, super.name);
}

/// Who may see a term.
class TimetableAudience extends $pb.ProtobufEnum {
  static const TimetableAudience TIMETABLE_AUDIENCE_UNSPECIFIED =
      TimetableAudience._(
          0, _omitEnumNames ? '' : 'TIMETABLE_AUDIENCE_UNSPECIFIED');

  /// Only the owner (the default).
  static const TimetableAudience TIMETABLE_AUDIENCE_NOBODY =
      TimetableAudience._(1, _omitEnumNames ? '' : 'TIMETABLE_AUDIENCE_NOBODY');

  /// The friends listed in `Term.shared_with`.
  static const TimetableAudience TIMETABLE_AUDIENCE_CHOSEN =
      TimetableAudience._(2, _omitEnumNames ? '' : 'TIMETABLE_AUDIENCE_CHOSEN');

  /// Every friend.
  static const TimetableAudience TIMETABLE_AUDIENCE_FRIENDS =
      TimetableAudience._(
          3, _omitEnumNames ? '' : 'TIMETABLE_AUDIENCE_FRIENDS');

  static const $core.List<TimetableAudience> values = <TimetableAudience>[
    TIMETABLE_AUDIENCE_UNSPECIFIED,
    TIMETABLE_AUDIENCE_NOBODY,
    TIMETABLE_AUDIENCE_CHOSEN,
    TIMETABLE_AUDIENCE_FRIENDS,
  ];

  static final $core.List<TimetableAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static TimetableAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TimetableAudience._(super.value, super.name);
}

/// Ready-made period layouts.
class LayoutPreset extends $pb.ProtobufEnum {
  static const LayoutPreset LAYOUT_PRESET_UNSPECIFIED =
      LayoutPreset._(0, _omitEnumNames ? '' : 'LAYOUT_PRESET_UNSPECIFIED');

  /// The periods were entered by hand.
  static const LayoutPreset LAYOUT_PRESET_CUSTOM =
      LayoutPreset._(1, _omitEnumNames ? '' : 'LAYOUT_PRESET_CUSTOM');

  /// High school: six 50-minute periods from 8:50, lunch after the fourth.
  static const LayoutPreset LAYOUT_PRESET_HIGH_SCHOOL_6 =
      LayoutPreset._(2, _omitEnumNames ? '' : 'LAYOUT_PRESET_HIGH_SCHOOL_6');

  /// High school: seven 50-minute periods.
  static const LayoutPreset LAYOUT_PRESET_HIGH_SCHOOL_7 =
      LayoutPreset._(3, _omitEnumNames ? '' : 'LAYOUT_PRESET_HIGH_SCHOOL_7');

  /// High school: seven 45-minute periods.
  static const LayoutPreset LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT = LayoutPreset._(
      4, _omitEnumNames ? '' : 'LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT');

  /// University: five 90-minute コマ from 9:00.
  static const LayoutPreset LAYOUT_PRESET_UNIVERSITY_90 =
      LayoutPreset._(5, _omitEnumNames ? '' : 'LAYOUT_PRESET_UNIVERSITY_90');

  /// University: five 100-minute コマ from 9:00.
  static const LayoutPreset LAYOUT_PRESET_UNIVERSITY_100 =
      LayoutPreset._(6, _omitEnumNames ? '' : 'LAYOUT_PRESET_UNIVERSITY_100');

  /// University: five 105-minute コマ from 8:30.
  static const LayoutPreset LAYOUT_PRESET_UNIVERSITY_105 =
      LayoutPreset._(7, _omitEnumNames ? '' : 'LAYOUT_PRESET_UNIVERSITY_105');

  static const $core.List<LayoutPreset> values = <LayoutPreset>[
    LAYOUT_PRESET_UNSPECIFIED,
    LAYOUT_PRESET_CUSTOM,
    LAYOUT_PRESET_HIGH_SCHOOL_6,
    LAYOUT_PRESET_HIGH_SCHOOL_7,
    LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT,
    LAYOUT_PRESET_UNIVERSITY_90,
    LAYOUT_PRESET_UNIVERSITY_100,
    LAYOUT_PRESET_UNIVERSITY_105,
  ];

  static final $core.List<LayoutPreset?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 7);
  static LayoutPreset? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LayoutPreset._(super.value, super.name);
}

class ChangeKind extends $pb.ProtobufEnum {
  static const ChangeKind CHANGE_KIND_UNSPECIFIED =
      ChangeKind._(0, _omitEnumNames ? '' : 'CHANGE_KIND_UNSPECIFIED');

  /// 休講: the class in this slot does not take place.
  static const ChangeKind CHANGE_KIND_CANCELLED =
      ChangeKind._(1, _omitEnumNames ? '' : 'CHANGE_KIND_CANCELLED');

  /// The class in this slot takes place at `to_date` / `to_period` instead.
  static const ChangeKind CHANGE_KIND_MOVED =
      ChangeKind._(2, _omitEnumNames ? '' : 'CHANGE_KIND_MOVED');

  /// Another subject takes the slot; or, without a subject, the same class
  /// with a different teacher or room (教室変更).
  static const ChangeKind CHANGE_KIND_REPLACED =
      ChangeKind._(3, _omitEnumNames ? '' : 'CHANGE_KIND_REPLACED');

  /// 補講: an additional class in a slot that may be empty otherwise.
  static const ChangeKind CHANGE_KIND_EXTRA =
      ChangeKind._(4, _omitEnumNames ? '' : 'CHANGE_KIND_EXTRA');

  static const $core.List<ChangeKind> values = <ChangeKind>[
    CHANGE_KIND_UNSPECIFIED,
    CHANGE_KIND_CANCELLED,
    CHANGE_KIND_MOVED,
    CHANGE_KIND_REPLACED,
    CHANGE_KIND_EXTRA,
  ];

  static final $core.List<ChangeKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ChangeKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChangeKind._(super.value, super.name);
}

class DayOverrideKind extends $pb.ProtobufEnum {
  static const DayOverrideKind DAY_OVERRIDE_KIND_UNSPECIFIED =
      DayOverrideKind._(
          0, _omitEnumNames ? '' : 'DAY_OVERRIDE_KIND_UNSPECIFIED');

  /// No regular classes: 夏休み, 文化祭, 創立記念日.
  static const DayOverrideKind DAY_OVERRIDE_KIND_HOLIDAY =
      DayOverrideKind._(1, _omitEnumNames ? '' : 'DAY_OVERRIDE_KIND_HOLIDAY');

  /// Classes are held even on a public holiday or a weekday without classes
  /// (登校日), optionally with another weekday's timetable (振替授業).
  static const DayOverrideKind DAY_OVERRIDE_KIND_CLASS_DAY =
      DayOverrideKind._(2, _omitEnumNames ? '' : 'DAY_OVERRIDE_KIND_CLASS_DAY');

  /// The dates run as week A or B whatever the alternation says.
  static const DayOverrideKind DAY_OVERRIDE_KIND_WEEK_PATTERN =
      DayOverrideKind._(
          3, _omitEnumNames ? '' : 'DAY_OVERRIDE_KIND_WEEK_PATTERN');

  static const $core.List<DayOverrideKind> values = <DayOverrideKind>[
    DAY_OVERRIDE_KIND_UNSPECIFIED,
    DAY_OVERRIDE_KIND_HOLIDAY,
    DAY_OVERRIDE_KIND_CLASS_DAY,
    DAY_OVERRIDE_KIND_WEEK_PATTERN,
  ];

  static final $core.List<DayOverrideKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static DayOverrideKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const DayOverrideKind._(super.value, super.name);
}

class DayKind extends $pb.ProtobufEnum {
  static const DayKind DAY_KIND_UNSPECIFIED =
      DayKind._(0, _omitEnumNames ? '' : 'DAY_KIND_UNSPECIFIED');

  /// Classes take place as the timetable says.
  static const DayKind DAY_KIND_SCHOOL_DAY =
      DayKind._(1, _omitEnumNames ? '' : 'DAY_KIND_SCHOOL_DAY');

  /// A weekday without classes in this term (usually the weekend).
  static const DayKind DAY_KIND_DAY_OFF =
      DayKind._(2, _omitEnumNames ? '' : 'DAY_KIND_DAY_OFF');

  /// A public holiday or a holiday set with a day override.
  static const DayKind DAY_KIND_HOLIDAY =
      DayKind._(3, _omitEnumNames ? '' : 'DAY_KIND_HOLIDAY');

  /// No term covers the date.
  static const DayKind DAY_KIND_OUT_OF_TERM =
      DayKind._(4, _omitEnumNames ? '' : 'DAY_KIND_OUT_OF_TERM');

  static const $core.List<DayKind> values = <DayKind>[
    DAY_KIND_UNSPECIFIED,
    DAY_KIND_SCHOOL_DAY,
    DAY_KIND_DAY_OFF,
    DAY_KIND_HOLIDAY,
    DAY_KIND_OUT_OF_TERM,
  ];

  static final $core.List<DayKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static DayKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const DayKind._(super.value, super.name);
}

class ClassStatus extends $pb.ProtobufEnum {
  static const ClassStatus CLASS_STATUS_UNSPECIFIED =
      ClassStatus._(0, _omitEnumNames ? '' : 'CLASS_STATUS_UNSPECIFIED');

  /// Takes place as in the weekly grid.
  static const ClassStatus CLASS_STATUS_SCHEDULED =
      ClassStatus._(1, _omitEnumNames ? '' : 'CLASS_STATUS_SCHEDULED');

  /// Does not take place (休講).
  static const ClassStatus CLASS_STATUS_CANCELLED =
      ClassStatus._(2, _omitEnumNames ? '' : 'CLASS_STATUS_CANCELLED');

  /// Takes place with another subject, teacher or room than usual.
  static const ClassStatus CLASS_STATUS_REPLACED =
      ClassStatus._(3, _omitEnumNames ? '' : 'CLASS_STATUS_REPLACED');

  /// An extra class (補講).
  static const ClassStatus CLASS_STATUS_EXTRA =
      ClassStatus._(4, _omitEnumNames ? '' : 'CLASS_STATUS_EXTRA');

  /// Does not take place here: moved to `other_date` / `other_period`.
  static const ClassStatus CLASS_STATUS_MOVED_AWAY =
      ClassStatus._(5, _omitEnumNames ? '' : 'CLASS_STATUS_MOVED_AWAY');

  /// Takes place here instead of `other_date` / `other_period`.
  static const ClassStatus CLASS_STATUS_MOVED_HERE =
      ClassStatus._(6, _omitEnumNames ? '' : 'CLASS_STATUS_MOVED_HERE');

  static const $core.List<ClassStatus> values = <ClassStatus>[
    CLASS_STATUS_UNSPECIFIED,
    CLASS_STATUS_SCHEDULED,
    CLASS_STATUS_CANCELLED,
    CLASS_STATUS_REPLACED,
    CLASS_STATUS_EXTRA,
    CLASS_STATUS_MOVED_AWAY,
    CLASS_STATUS_MOVED_HERE,
  ];

  static final $core.List<ClassStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static ClassStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ClassStatus._(super.value, super.name);
}

class StudyMode extends $pb.ProtobufEnum {
  static const StudyMode STUDY_MODE_UNSPECIFIED =
      StudyMode._(0, _omitEnumNames ? '' : 'STUDY_MODE_UNSPECIFIED');

  /// Counts up until stopped.
  static const StudyMode STUDY_MODE_STOPWATCH =
      StudyMode._(1, _omitEnumNames ? '' : 'STUDY_MODE_STOPWATCH');

  /// Work phases separated by breaks; only the work counts as study time.
  static const StudyMode STUDY_MODE_POMODORO =
      StudyMode._(2, _omitEnumNames ? '' : 'STUDY_MODE_POMODORO');

  static const $core.List<StudyMode> values = <StudyMode>[
    STUDY_MODE_UNSPECIFIED,
    STUDY_MODE_STOPWATCH,
    STUDY_MODE_POMODORO,
  ];

  static final $core.List<StudyMode?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static StudyMode? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StudyMode._(super.value, super.name);
}

class TimerState extends $pb.ProtobufEnum {
  static const TimerState TIMER_STATE_UNSPECIFIED =
      TimerState._(0, _omitEnumNames ? '' : 'TIMER_STATE_UNSPECIFIED');

  /// Not started yet (study rooms only).
  static const TimerState TIMER_STATE_IDLE =
      TimerState._(1, _omitEnumNames ? '' : 'TIMER_STATE_IDLE');
  static const TimerState TIMER_STATE_RUNNING =
      TimerState._(2, _omitEnumNames ? '' : 'TIMER_STATE_RUNNING');
  static const TimerState TIMER_STATE_PAUSED =
      TimerState._(3, _omitEnumNames ? '' : 'TIMER_STATE_PAUSED');

  static const $core.List<TimerState> values = <TimerState>[
    TIMER_STATE_UNSPECIFIED,
    TIMER_STATE_IDLE,
    TIMER_STATE_RUNNING,
    TIMER_STATE_PAUSED,
  ];

  static final $core.List<TimerState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static TimerState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TimerState._(super.value, super.name);
}

class TimerPhase extends $pb.ProtobufEnum {
  static const TimerPhase TIMER_PHASE_UNSPECIFIED =
      TimerPhase._(0, _omitEnumNames ? '' : 'TIMER_PHASE_UNSPECIFIED');

  /// Study time. A stopwatch is always in this phase.
  static const TimerPhase TIMER_PHASE_WORK =
      TimerPhase._(1, _omitEnumNames ? '' : 'TIMER_PHASE_WORK');
  static const TimerPhase TIMER_PHASE_BREAK =
      TimerPhase._(2, _omitEnumNames ? '' : 'TIMER_PHASE_BREAK');
  static const TimerPhase TIMER_PHASE_LONG_BREAK =
      TimerPhase._(3, _omitEnumNames ? '' : 'TIMER_PHASE_LONG_BREAK');

  static const $core.List<TimerPhase> values = <TimerPhase>[
    TIMER_PHASE_UNSPECIFIED,
    TIMER_PHASE_WORK,
    TIMER_PHASE_BREAK,
    TIMER_PHASE_LONG_BREAK,
  ];

  static final $core.List<TimerPhase?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static TimerPhase? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TimerPhase._(super.value, super.name);
}

class SessionState extends $pb.ProtobufEnum {
  static const SessionState SESSION_STATE_UNSPECIFIED =
      SessionState._(0, _omitEnumNames ? '' : 'SESSION_STATE_UNSPECIFIED');
  static const SessionState SESSION_STATE_RUNNING =
      SessionState._(1, _omitEnumNames ? '' : 'SESSION_STATE_RUNNING');
  static const SessionState SESSION_STATE_PAUSED =
      SessionState._(2, _omitEnumNames ? '' : 'SESSION_STATE_PAUSED');
  static const SessionState SESSION_STATE_ENDED =
      SessionState._(3, _omitEnumNames ? '' : 'SESSION_STATE_ENDED');

  static const $core.List<SessionState> values = <SessionState>[
    SESSION_STATE_UNSPECIFIED,
    SESSION_STATE_RUNNING,
    SESSION_STATE_PAUSED,
    SESSION_STATE_ENDED,
  ];

  static final $core.List<SessionState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SessionState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SessionState._(super.value, super.name);
}

class SessionSource extends $pb.ProtobufEnum {
  static const SessionSource SESSION_SOURCE_UNSPECIFIED =
      SessionSource._(0, _omitEnumNames ? '' : 'SESSION_SOURCE_UNSPECIFIED');

  /// The caller's own timer.
  static const SessionSource SESSION_SOURCE_TIMER =
      SessionSource._(1, _omitEnumNames ? '' : 'SESSION_SOURCE_TIMER');

  /// Time spent in a study room, following the room's timer.
  static const SessionSource SESSION_SOURCE_ROOM =
      SessionSource._(2, _omitEnumNames ? '' : 'SESSION_SOURCE_ROOM');

  /// Logged afterwards by hand.
  static const SessionSource SESSION_SOURCE_MANUAL =
      SessionSource._(3, _omitEnumNames ? '' : 'SESSION_SOURCE_MANUAL');

  static const $core.List<SessionSource> values = <SessionSource>[
    SESSION_SOURCE_UNSPECIFIED,
    SESSION_SOURCE_TIMER,
    SESSION_SOURCE_ROOM,
    SESSION_SOURCE_MANUAL,
  ];

  static final $core.List<SessionSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SessionSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SessionSource._(super.value, super.name);
}

class StatsPeriod extends $pb.ProtobufEnum {
  static const StatsPeriod STATS_PERIOD_UNSPECIFIED =
      StatsPeriod._(0, _omitEnumNames ? '' : 'STATS_PERIOD_UNSPECIFIED');
  static const StatsPeriod STATS_PERIOD_DAY =
      StatsPeriod._(1, _omitEnumNames ? '' : 'STATS_PERIOD_DAY');

  /// Monday to Sunday.
  static const StatsPeriod STATS_PERIOD_WEEK =
      StatsPeriod._(2, _omitEnumNames ? '' : 'STATS_PERIOD_WEEK');
  static const StatsPeriod STATS_PERIOD_MONTH =
      StatsPeriod._(3, _omitEnumNames ? '' : 'STATS_PERIOD_MONTH');

  static const $core.List<StatsPeriod> values = <StatsPeriod>[
    STATS_PERIOD_UNSPECIFIED,
    STATS_PERIOD_DAY,
    STATS_PERIOD_WEEK,
    STATS_PERIOD_MONTH,
  ];

  static final $core.List<StatsPeriod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static StatsPeriod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StatsPeriod._(super.value, super.name);
}

/// Who may find and enter a room.
class RoomAudience extends $pb.ProtobufEnum {
  static const RoomAudience ROOM_AUDIENCE_UNSPECIFIED =
      RoomAudience._(0, _omitEnumNames ? '' : 'ROOM_AUDIENCE_UNSPECIFIED');

  /// Anyone signed in; listed publicly.
  static const RoomAudience ROOM_AUDIENCE_PUBLIC =
      RoomAudience._(1, _omitEnumNames ? '' : 'ROOM_AUDIENCE_PUBLIC');

  /// Friends of the host, and people the host invited.
  static const RoomAudience ROOM_AUDIENCE_FRIENDS =
      RoomAudience._(2, _omitEnumNames ? '' : 'ROOM_AUDIENCE_FRIENDS');

  /// Only people the host invited.
  static const RoomAudience ROOM_AUDIENCE_INVITED =
      RoomAudience._(3, _omitEnumNames ? '' : 'ROOM_AUDIENCE_INVITED');

  static const $core.List<RoomAudience> values = <RoomAudience>[
    ROOM_AUDIENCE_UNSPECIFIED,
    ROOM_AUDIENCE_PUBLIC,
    ROOM_AUDIENCE_FRIENDS,
    ROOM_AUDIENCE_INVITED,
  ];

  static final $core.List<RoomAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RoomAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoomAudience._(super.value, super.name);
}

/// The reactions a room allows instead of chat.
class RoomReaction extends $pb.ProtobufEnum {
  static const RoomReaction ROOM_REACTION_UNSPECIFIED =
      RoomReaction._(0, _omitEnumNames ? '' : 'ROOM_REACTION_UNSPECIFIED');

  /// がんばれ!
  static const RoomReaction ROOM_REACTION_CHEER =
      RoomReaction._(1, _omitEnumNames ? '' : 'ROOM_REACTION_CHEER');

  /// おつかれ!
  static const RoomReaction ROOM_REACTION_CLAP =
      RoomReaction._(2, _omitEnumNames ? '' : 'ROOM_REACTION_CLAP');

  /// 集中!
  static const RoomReaction ROOM_REACTION_FIRE =
      RoomReaction._(3, _omitEnumNames ? '' : 'ROOM_REACTION_FIRE');

  /// 休憩しよ
  static const RoomReaction ROOM_REACTION_COFFEE =
      RoomReaction._(4, _omitEnumNames ? '' : 'ROOM_REACTION_COFFEE');

  /// やっほー / またね
  static const RoomReaction ROOM_REACTION_WAVE =
      RoomReaction._(5, _omitEnumNames ? '' : 'ROOM_REACTION_WAVE');

  static const $core.List<RoomReaction> values = <RoomReaction>[
    ROOM_REACTION_UNSPECIFIED,
    ROOM_REACTION_CHEER,
    ROOM_REACTION_CLAP,
    ROOM_REACTION_FIRE,
    ROOM_REACTION_COFFEE,
    ROOM_REACTION_WAVE,
  ];

  static final $core.List<RoomReaction?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static RoomReaction? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoomReaction._(super.value, super.name);
}

class RoomScope extends $pb.ProtobufEnum {
  static const RoomScope ROOM_SCOPE_UNSPECIFIED =
      RoomScope._(0, _omitEnumNames ? '' : 'ROOM_SCOPE_UNSPECIFIED');

  /// Public rooms.
  static const RoomScope ROOM_SCOPE_PUBLIC =
      RoomScope._(1, _omitEnumNames ? '' : 'ROOM_SCOPE_PUBLIC');

  /// Rooms hosted by friends that the caller may enter, and rooms the caller is invited to.
  static const RoomScope ROOM_SCOPE_FRIENDS =
      RoomScope._(2, _omitEnumNames ? '' : 'ROOM_SCOPE_FRIENDS');

  /// The room the caller is in and the one they host.
  static const RoomScope ROOM_SCOPE_MINE =
      RoomScope._(3, _omitEnumNames ? '' : 'ROOM_SCOPE_MINE');

  static const $core.List<RoomScope> values = <RoomScope>[
    ROOM_SCOPE_UNSPECIFIED,
    ROOM_SCOPE_PUBLIC,
    ROOM_SCOPE_FRIENDS,
    ROOM_SCOPE_MINE,
  ];

  static final $core.List<RoomScope?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RoomScope? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoomScope._(super.value, super.name);
}

class TimerAction extends $pb.ProtobufEnum {
  static const TimerAction TIMER_ACTION_UNSPECIFIED =
      TimerAction._(0, _omitEnumNames ? '' : 'TIMER_ACTION_UNSPECIFIED');

  /// Starts an idle timer.
  static const TimerAction TIMER_ACTION_START =
      TimerAction._(1, _omitEnumNames ? '' : 'TIMER_ACTION_START');
  static const TimerAction TIMER_ACTION_PAUSE =
      TimerAction._(2, _omitEnumNames ? '' : 'TIMER_ACTION_PAUSE');
  static const TimerAction TIMER_ACTION_RESUME =
      TimerAction._(3, _omitEnumNames ? '' : 'TIMER_ACTION_RESUME');

  /// Pomodoro: ends the current phase now.
  static const TimerAction TIMER_ACTION_SKIP =
      TimerAction._(4, _omitEnumNames ? '' : 'TIMER_ACTION_SKIP');

  /// Back to the first work phase, idle.
  static const TimerAction TIMER_ACTION_RESET =
      TimerAction._(5, _omitEnumNames ? '' : 'TIMER_ACTION_RESET');

  static const $core.List<TimerAction> values = <TimerAction>[
    TIMER_ACTION_UNSPECIFIED,
    TIMER_ACTION_START,
    TIMER_ACTION_PAUSE,
    TIMER_ACTION_RESUME,
    TIMER_ACTION_SKIP,
    TIMER_ACTION_RESET,
  ];

  static final $core.List<TimerAction?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static TimerAction? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TimerAction._(super.value, super.name);
}

class ExamStatus extends $pb.ProtobufEnum {
  static const ExamStatus EXAM_STATUS_UNSPECIFIED =
      ExamStatus._(0, _omitEnumNames ? '' : 'EXAM_STATUS_UNSPECIFIED');
  static const ExamStatus EXAM_STATUS_UPCOMING =
      ExamStatus._(1, _omitEnumNames ? '' : 'EXAM_STATUS_UPCOMING');
  static const ExamStatus EXAM_STATUS_ONGOING =
      ExamStatus._(2, _omitEnumNames ? '' : 'EXAM_STATUS_ONGOING');
  static const ExamStatus EXAM_STATUS_FINISHED =
      ExamStatus._(3, _omitEnumNames ? '' : 'EXAM_STATUS_FINISHED');

  static const $core.List<ExamStatus> values = <ExamStatus>[
    EXAM_STATUS_UNSPECIFIED,
    EXAM_STATUS_UPCOMING,
    EXAM_STATUS_ONGOING,
    EXAM_STATUS_FINISHED,
  ];

  static final $core.List<ExamStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ExamStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ExamStatus._(super.value, super.name);
}

/// How pressing an assignment is, by the caller's calendar.
class AssignmentUrgency extends $pb.ProtobufEnum {
  static const AssignmentUrgency ASSIGNMENT_URGENCY_UNSPECIFIED =
      AssignmentUrgency._(
          0, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_UNSPECIFIED');

  /// Past due and not done.
  static const AssignmentUrgency ASSIGNMENT_URGENCY_OVERDUE =
      AssignmentUrgency._(
          1, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_OVERDUE');
  static const AssignmentUrgency ASSIGNMENT_URGENCY_TODAY =
      AssignmentUrgency._(2, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_TODAY');
  static const AssignmentUrgency ASSIGNMENT_URGENCY_TOMORROW =
      AssignmentUrgency._(
          3, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_TOMORROW');

  /// Due within seven days.
  static const AssignmentUrgency ASSIGNMENT_URGENCY_THIS_WEEK =
      AssignmentUrgency._(
          4, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_THIS_WEEK');
  static const AssignmentUrgency ASSIGNMENT_URGENCY_LATER =
      AssignmentUrgency._(5, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_LATER');
  static const AssignmentUrgency ASSIGNMENT_URGENCY_DONE =
      AssignmentUrgency._(6, _omitEnumNames ? '' : 'ASSIGNMENT_URGENCY_DONE');

  static const $core.List<AssignmentUrgency> values = <AssignmentUrgency>[
    ASSIGNMENT_URGENCY_UNSPECIFIED,
    ASSIGNMENT_URGENCY_OVERDUE,
    ASSIGNMENT_URGENCY_TODAY,
    ASSIGNMENT_URGENCY_TOMORROW,
    ASSIGNMENT_URGENCY_THIS_WEEK,
    ASSIGNMENT_URGENCY_LATER,
    ASSIGNMENT_URGENCY_DONE,
  ];

  static final $core.List<AssignmentUrgency?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static AssignmentUrgency? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssignmentUrgency._(super.value, super.name);
}

class AssignmentFilter extends $pb.ProtobufEnum {
  /// Same as OPEN.
  static const AssignmentFilter ASSIGNMENT_FILTER_UNSPECIFIED =
      AssignmentFilter._(
          0, _omitEnumNames ? '' : 'ASSIGNMENT_FILTER_UNSPECIFIED');
  static const AssignmentFilter ASSIGNMENT_FILTER_OPEN =
      AssignmentFilter._(1, _omitEnumNames ? '' : 'ASSIGNMENT_FILTER_OPEN');
  static const AssignmentFilter ASSIGNMENT_FILTER_DONE =
      AssignmentFilter._(2, _omitEnumNames ? '' : 'ASSIGNMENT_FILTER_DONE');
  static const AssignmentFilter ASSIGNMENT_FILTER_ALL =
      AssignmentFilter._(3, _omitEnumNames ? '' : 'ASSIGNMENT_FILTER_ALL');

  static const $core.List<AssignmentFilter> values = <AssignmentFilter>[
    ASSIGNMENT_FILTER_UNSPECIFIED,
    ASSIGNMENT_FILTER_OPEN,
    ASSIGNMENT_FILTER_DONE,
    ASSIGNMENT_FILTER_ALL,
  ];

  static final $core.List<AssignmentFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AssignmentFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssignmentFilter._(super.value, super.name);
}

class RoomLeaveReason extends $pb.ProtobufEnum {
  static const RoomLeaveReason ROOM_LEAVE_REASON_UNSPECIFIED =
      RoomLeaveReason._(
          0, _omitEnumNames ? '' : 'ROOM_LEAVE_REASON_UNSPECIFIED');

  /// They left.
  static const RoomLeaveReason ROOM_LEAVE_REASON_LEFT =
      RoomLeaveReason._(1, _omitEnumNames ? '' : 'ROOM_LEAVE_REASON_LEFT');

  /// Their client stopped sending heartbeats.
  static const RoomLeaveReason ROOM_LEAVE_REASON_IDLE =
      RoomLeaveReason._(2, _omitEnumNames ? '' : 'ROOM_LEAVE_REASON_IDLE');

  /// The host removed them (or a block or unfriending made them leave).
  static const RoomLeaveReason ROOM_LEAVE_REASON_REMOVED =
      RoomLeaveReason._(3, _omitEnumNames ? '' : 'ROOM_LEAVE_REASON_REMOVED');

  /// The room closed.
  static const RoomLeaveReason ROOM_LEAVE_REASON_CLOSED =
      RoomLeaveReason._(4, _omitEnumNames ? '' : 'ROOM_LEAVE_REASON_CLOSED');

  static const $core.List<RoomLeaveReason> values = <RoomLeaveReason>[
    ROOM_LEAVE_REASON_UNSPECIFIED,
    ROOM_LEAVE_REASON_LEFT,
    ROOM_LEAVE_REASON_IDLE,
    ROOM_LEAVE_REASON_REMOVED,
    ROOM_LEAVE_REASON_CLOSED,
  ];

  static final $core.List<RoomLeaveReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static RoomLeaveReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoomLeaveReason._(super.value, super.name);
}

class RoomCloseReason extends $pb.ProtobufEnum {
  static const RoomCloseReason ROOM_CLOSE_REASON_UNSPECIFIED =
      RoomCloseReason._(
          0, _omitEnumNames ? '' : 'ROOM_CLOSE_REASON_UNSPECIFIED');

  /// The host closed it.
  static const RoomCloseReason ROOM_CLOSE_REASON_HOST =
      RoomCloseReason._(1, _omitEnumNames ? '' : 'ROOM_CLOSE_REASON_HOST');

  /// Nobody was in it for a while.
  static const RoomCloseReason ROOM_CLOSE_REASON_EMPTY =
      RoomCloseReason._(2, _omitEnumNames ? '' : 'ROOM_CLOSE_REASON_EMPTY');

  /// Taken down by moderation, or the host's account is gone.
  static const RoomCloseReason ROOM_CLOSE_REASON_REMOVED =
      RoomCloseReason._(3, _omitEnumNames ? '' : 'ROOM_CLOSE_REASON_REMOVED');

  static const $core.List<RoomCloseReason> values = <RoomCloseReason>[
    ROOM_CLOSE_REASON_UNSPECIFIED,
    ROOM_CLOSE_REASON_HOST,
    ROOM_CLOSE_REASON_EMPTY,
    ROOM_CLOSE_REASON_REMOVED,
  ];

  static final $core.List<RoomCloseReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RoomCloseReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoomCloseReason._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
