// This is a generated file - do not edit.
//
// Generated from tokuly/school/v1/school.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports
// ignore_for_file: unused_import

import 'dart:convert' as $convert;
import 'dart:core' as $core;
import 'dart:typed_data' as $typed_data;

import 'package:protobuf/well_known_types/google/protobuf/timestamp.pbjson.dart'
    as $1;

import '../../common/v1/common.pbjson.dart' as $0;

@$core.Deprecated('Use studyVisibilityDescriptor instead')
const StudyVisibility$json = {
  '1': 'StudyVisibility',
  '2': [
    {'1': 'STUDY_VISIBILITY_UNSPECIFIED', '2': 0},
    {'1': 'STUDY_VISIBILITY_FRIENDS', '2': 1},
    {'1': 'STUDY_VISIBILITY_NOBODY', '2': 2},
  ],
};

/// Descriptor for `StudyVisibility`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List studyVisibilityDescriptor = $convert.base64Decode(
    'Cg9TdHVkeVZpc2liaWxpdHkSIAocU1RVRFlfVklTSUJJTElUWV9VTlNQRUNJRklFRBAAEhwKGF'
    'NUVURZX1ZJU0lCSUxJVFlfRlJJRU5EUxABEhsKF1NUVURZX1ZJU0lCSUxJVFlfTk9CT0RZEAI=');

@$core.Deprecated('Use weekdayDescriptor instead')
const Weekday$json = {
  '1': 'Weekday',
  '2': [
    {'1': 'WEEKDAY_UNSPECIFIED', '2': 0},
    {'1': 'WEEKDAY_MONDAY', '2': 1},
    {'1': 'WEEKDAY_TUESDAY', '2': 2},
    {'1': 'WEEKDAY_WEDNESDAY', '2': 3},
    {'1': 'WEEKDAY_THURSDAY', '2': 4},
    {'1': 'WEEKDAY_FRIDAY', '2': 5},
    {'1': 'WEEKDAY_SATURDAY', '2': 6},
    {'1': 'WEEKDAY_SUNDAY', '2': 7},
  ],
};

/// Descriptor for `Weekday`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List weekdayDescriptor = $convert.base64Decode(
    'CgdXZWVrZGF5EhcKE1dFRUtEQVlfVU5TUEVDSUZJRUQQABISCg5XRUVLREFZX01PTkRBWRABEh'
    'MKD1dFRUtEQVlfVFVFU0RBWRACEhUKEVdFRUtEQVlfV0VETkVTREFZEAMSFAoQV0VFS0RBWV9U'
    'SFVSU0RBWRAEEhIKDldFRUtEQVlfRlJJREFZEAUSFAoQV0VFS0RBWV9TQVRVUkRBWRAGEhIKDl'
    'dFRUtEQVlfU1VOREFZEAc=');

@$core.Deprecated('Use weekPatternDescriptor instead')
const WeekPattern$json = {
  '1': 'WeekPattern',
  '2': [
    {'1': 'WEEK_PATTERN_UNSPECIFIED', '2': 0},
    {'1': 'WEEK_PATTERN_EVERY', '2': 1},
    {'1': 'WEEK_PATTERN_A', '2': 2},
    {'1': 'WEEK_PATTERN_B', '2': 3},
  ],
};

/// Descriptor for `WeekPattern`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List weekPatternDescriptor = $convert.base64Decode(
    'CgtXZWVrUGF0dGVybhIcChhXRUVLX1BBVFRFUk5fVU5TUEVDSUZJRUQQABIWChJXRUVLX1BBVF'
    'RFUk5fRVZFUlkQARISCg5XRUVLX1BBVFRFUk5fQRACEhIKDldFRUtfUEFUVEVSTl9CEAM=');

@$core.Deprecated('Use timetableAudienceDescriptor instead')
const TimetableAudience$json = {
  '1': 'TimetableAudience',
  '2': [
    {'1': 'TIMETABLE_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'TIMETABLE_AUDIENCE_NOBODY', '2': 1},
    {'1': 'TIMETABLE_AUDIENCE_CHOSEN', '2': 2},
    {'1': 'TIMETABLE_AUDIENCE_FRIENDS', '2': 3},
  ],
};

/// Descriptor for `TimetableAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List timetableAudienceDescriptor = $convert.base64Decode(
    'ChFUaW1ldGFibGVBdWRpZW5jZRIiCh5USU1FVEFCTEVfQVVESUVOQ0VfVU5TUEVDSUZJRUQQAB'
    'IdChlUSU1FVEFCTEVfQVVESUVOQ0VfTk9CT0RZEAESHQoZVElNRVRBQkxFX0FVRElFTkNFX0NI'
    'T1NFThACEh4KGlRJTUVUQUJMRV9BVURJRU5DRV9GUklFTkRTEAM=');

@$core.Deprecated('Use layoutPresetDescriptor instead')
const LayoutPreset$json = {
  '1': 'LayoutPreset',
  '2': [
    {'1': 'LAYOUT_PRESET_UNSPECIFIED', '2': 0},
    {'1': 'LAYOUT_PRESET_CUSTOM', '2': 1},
    {'1': 'LAYOUT_PRESET_HIGH_SCHOOL_6', '2': 2},
    {'1': 'LAYOUT_PRESET_HIGH_SCHOOL_7', '2': 3},
    {'1': 'LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT', '2': 4},
    {'1': 'LAYOUT_PRESET_UNIVERSITY_90', '2': 5},
    {'1': 'LAYOUT_PRESET_UNIVERSITY_100', '2': 6},
    {'1': 'LAYOUT_PRESET_UNIVERSITY_105', '2': 7},
  ],
};

/// Descriptor for `LayoutPreset`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List layoutPresetDescriptor = $convert.base64Decode(
    'CgxMYXlvdXRQcmVzZXQSHQoZTEFZT1VUX1BSRVNFVF9VTlNQRUNJRklFRBAAEhgKFExBWU9VVF'
    '9QUkVTRVRfQ1VTVE9NEAESHwobTEFZT1VUX1BSRVNFVF9ISUdIX1NDSE9PTF82EAISHwobTEFZ'
    'T1VUX1BSRVNFVF9ISUdIX1NDSE9PTF83EAMSJQohTEFZT1VUX1BSRVNFVF9ISUdIX1NDSE9PTF'
    '83X1NIT1JUEAQSHwobTEFZT1VUX1BSRVNFVF9VTklWRVJTSVRZXzkwEAUSIAocTEFZT1VUX1BS'
    'RVNFVF9VTklWRVJTSVRZXzEwMBAGEiAKHExBWU9VVF9QUkVTRVRfVU5JVkVSU0lUWV8xMDUQBw'
    '==');

@$core.Deprecated('Use changeKindDescriptor instead')
const ChangeKind$json = {
  '1': 'ChangeKind',
  '2': [
    {'1': 'CHANGE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CHANGE_KIND_CANCELLED', '2': 1},
    {'1': 'CHANGE_KIND_MOVED', '2': 2},
    {'1': 'CHANGE_KIND_REPLACED', '2': 3},
    {'1': 'CHANGE_KIND_EXTRA', '2': 4},
  ],
};

/// Descriptor for `ChangeKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List changeKindDescriptor = $convert.base64Decode(
    'CgpDaGFuZ2VLaW5kEhsKF0NIQU5HRV9LSU5EX1VOU1BFQ0lGSUVEEAASGQoVQ0hBTkdFX0tJTk'
    'RfQ0FOQ0VMTEVEEAESFQoRQ0hBTkdFX0tJTkRfTU9WRUQQAhIYChRDSEFOR0VfS0lORF9SRVBM'
    'QUNFRBADEhUKEUNIQU5HRV9LSU5EX0VYVFJBEAQ=');

@$core.Deprecated('Use dayOverrideKindDescriptor instead')
const DayOverrideKind$json = {
  '1': 'DayOverrideKind',
  '2': [
    {'1': 'DAY_OVERRIDE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'DAY_OVERRIDE_KIND_HOLIDAY', '2': 1},
    {'1': 'DAY_OVERRIDE_KIND_CLASS_DAY', '2': 2},
    {'1': 'DAY_OVERRIDE_KIND_WEEK_PATTERN', '2': 3},
  ],
};

/// Descriptor for `DayOverrideKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List dayOverrideKindDescriptor = $convert.base64Decode(
    'Cg9EYXlPdmVycmlkZUtpbmQSIQodREFZX09WRVJSSURFX0tJTkRfVU5TUEVDSUZJRUQQABIdCh'
    'lEQVlfT1ZFUlJJREVfS0lORF9IT0xJREFZEAESHwobREFZX09WRVJSSURFX0tJTkRfQ0xBU1Nf'
    'REFZEAISIgoeREFZX09WRVJSSURFX0tJTkRfV0VFS19QQVRURVJOEAM=');

@$core.Deprecated('Use dayKindDescriptor instead')
const DayKind$json = {
  '1': 'DayKind',
  '2': [
    {'1': 'DAY_KIND_UNSPECIFIED', '2': 0},
    {'1': 'DAY_KIND_SCHOOL_DAY', '2': 1},
    {'1': 'DAY_KIND_DAY_OFF', '2': 2},
    {'1': 'DAY_KIND_HOLIDAY', '2': 3},
    {'1': 'DAY_KIND_OUT_OF_TERM', '2': 4},
  ],
};

/// Descriptor for `DayKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List dayKindDescriptor = $convert.base64Decode(
    'CgdEYXlLaW5kEhgKFERBWV9LSU5EX1VOU1BFQ0lGSUVEEAASFwoTREFZX0tJTkRfU0NIT09MX0'
    'RBWRABEhQKEERBWV9LSU5EX0RBWV9PRkYQAhIUChBEQVlfS0lORF9IT0xJREFZEAMSGAoUREFZ'
    'X0tJTkRfT1VUX09GX1RFUk0QBA==');

@$core.Deprecated('Use classStatusDescriptor instead')
const ClassStatus$json = {
  '1': 'ClassStatus',
  '2': [
    {'1': 'CLASS_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'CLASS_STATUS_SCHEDULED', '2': 1},
    {'1': 'CLASS_STATUS_CANCELLED', '2': 2},
    {'1': 'CLASS_STATUS_REPLACED', '2': 3},
    {'1': 'CLASS_STATUS_EXTRA', '2': 4},
    {'1': 'CLASS_STATUS_MOVED_AWAY', '2': 5},
    {'1': 'CLASS_STATUS_MOVED_HERE', '2': 6},
  ],
};

/// Descriptor for `ClassStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List classStatusDescriptor = $convert.base64Decode(
    'CgtDbGFzc1N0YXR1cxIcChhDTEFTU19TVEFUVVNfVU5TUEVDSUZJRUQQABIaChZDTEFTU19TVE'
    'FUVVNfU0NIRURVTEVEEAESGgoWQ0xBU1NfU1RBVFVTX0NBTkNFTExFRBACEhkKFUNMQVNTX1NU'
    'QVRVU19SRVBMQUNFRBADEhYKEkNMQVNTX1NUQVRVU19FWFRSQRAEEhsKF0NMQVNTX1NUQVRVU1'
    '9NT1ZFRF9BV0FZEAUSGwoXQ0xBU1NfU1RBVFVTX01PVkVEX0hFUkUQBg==');

@$core.Deprecated('Use studyModeDescriptor instead')
const StudyMode$json = {
  '1': 'StudyMode',
  '2': [
    {'1': 'STUDY_MODE_UNSPECIFIED', '2': 0},
    {'1': 'STUDY_MODE_STOPWATCH', '2': 1},
    {'1': 'STUDY_MODE_POMODORO', '2': 2},
  ],
};

/// Descriptor for `StudyMode`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List studyModeDescriptor = $convert.base64Decode(
    'CglTdHVkeU1vZGUSGgoWU1RVRFlfTU9ERV9VTlNQRUNJRklFRBAAEhgKFFNUVURZX01PREVfU1'
    'RPUFdBVENIEAESFwoTU1RVRFlfTU9ERV9QT01PRE9STxAC');

@$core.Deprecated('Use timerStateDescriptor instead')
const TimerState$json = {
  '1': 'TimerState',
  '2': [
    {'1': 'TIMER_STATE_UNSPECIFIED', '2': 0},
    {'1': 'TIMER_STATE_IDLE', '2': 1},
    {'1': 'TIMER_STATE_RUNNING', '2': 2},
    {'1': 'TIMER_STATE_PAUSED', '2': 3},
  ],
};

/// Descriptor for `TimerState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List timerStateDescriptor = $convert.base64Decode(
    'CgpUaW1lclN0YXRlEhsKF1RJTUVSX1NUQVRFX1VOU1BFQ0lGSUVEEAASFAoQVElNRVJfU1RBVE'
    'VfSURMRRABEhcKE1RJTUVSX1NUQVRFX1JVTk5JTkcQAhIWChJUSU1FUl9TVEFURV9QQVVTRUQQ'
    'Aw==');

@$core.Deprecated('Use timerPhaseDescriptor instead')
const TimerPhase$json = {
  '1': 'TimerPhase',
  '2': [
    {'1': 'TIMER_PHASE_UNSPECIFIED', '2': 0},
    {'1': 'TIMER_PHASE_WORK', '2': 1},
    {'1': 'TIMER_PHASE_BREAK', '2': 2},
    {'1': 'TIMER_PHASE_LONG_BREAK', '2': 3},
  ],
};

/// Descriptor for `TimerPhase`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List timerPhaseDescriptor = $convert.base64Decode(
    'CgpUaW1lclBoYXNlEhsKF1RJTUVSX1BIQVNFX1VOU1BFQ0lGSUVEEAASFAoQVElNRVJfUEhBU0'
    'VfV09SSxABEhUKEVRJTUVSX1BIQVNFX0JSRUFLEAISGgoWVElNRVJfUEhBU0VfTE9OR19CUkVB'
    'SxAD');

@$core.Deprecated('Use sessionStateDescriptor instead')
const SessionState$json = {
  '1': 'SessionState',
  '2': [
    {'1': 'SESSION_STATE_UNSPECIFIED', '2': 0},
    {'1': 'SESSION_STATE_RUNNING', '2': 1},
    {'1': 'SESSION_STATE_PAUSED', '2': 2},
    {'1': 'SESSION_STATE_ENDED', '2': 3},
  ],
};

/// Descriptor for `SessionState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List sessionStateDescriptor = $convert.base64Decode(
    'CgxTZXNzaW9uU3RhdGUSHQoZU0VTU0lPTl9TVEFURV9VTlNQRUNJRklFRBAAEhkKFVNFU1NJT0'
    '5fU1RBVEVfUlVOTklORxABEhgKFFNFU1NJT05fU1RBVEVfUEFVU0VEEAISFwoTU0VTU0lPTl9T'
    'VEFURV9FTkRFRBAD');

@$core.Deprecated('Use sessionSourceDescriptor instead')
const SessionSource$json = {
  '1': 'SessionSource',
  '2': [
    {'1': 'SESSION_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'SESSION_SOURCE_TIMER', '2': 1},
    {'1': 'SESSION_SOURCE_ROOM', '2': 2},
    {'1': 'SESSION_SOURCE_MANUAL', '2': 3},
  ],
};

/// Descriptor for `SessionSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List sessionSourceDescriptor = $convert.base64Decode(
    'Cg1TZXNzaW9uU291cmNlEh4KGlNFU1NJT05fU09VUkNFX1VOU1BFQ0lGSUVEEAASGAoUU0VTU0'
    'lPTl9TT1VSQ0VfVElNRVIQARIXChNTRVNTSU9OX1NPVVJDRV9ST09NEAISGQoVU0VTU0lPTl9T'
    'T1VSQ0VfTUFOVUFMEAM=');

@$core.Deprecated('Use statsPeriodDescriptor instead')
const StatsPeriod$json = {
  '1': 'StatsPeriod',
  '2': [
    {'1': 'STATS_PERIOD_UNSPECIFIED', '2': 0},
    {'1': 'STATS_PERIOD_DAY', '2': 1},
    {'1': 'STATS_PERIOD_WEEK', '2': 2},
    {'1': 'STATS_PERIOD_MONTH', '2': 3},
  ],
};

/// Descriptor for `StatsPeriod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List statsPeriodDescriptor = $convert.base64Decode(
    'CgtTdGF0c1BlcmlvZBIcChhTVEFUU19QRVJJT0RfVU5TUEVDSUZJRUQQABIUChBTVEFUU19QRV'
    'JJT0RfREFZEAESFQoRU1RBVFNfUEVSSU9EX1dFRUsQAhIWChJTVEFUU19QRVJJT0RfTU9OVEgQ'
    'Aw==');

@$core.Deprecated('Use roomAudienceDescriptor instead')
const RoomAudience$json = {
  '1': 'RoomAudience',
  '2': [
    {'1': 'ROOM_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'ROOM_AUDIENCE_PUBLIC', '2': 1},
    {'1': 'ROOM_AUDIENCE_FRIENDS', '2': 2},
    {'1': 'ROOM_AUDIENCE_INVITED', '2': 3},
  ],
};

/// Descriptor for `RoomAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roomAudienceDescriptor = $convert.base64Decode(
    'CgxSb29tQXVkaWVuY2USHQoZUk9PTV9BVURJRU5DRV9VTlNQRUNJRklFRBAAEhgKFFJPT01fQV'
    'VESUVOQ0VfUFVCTElDEAESGQoVUk9PTV9BVURJRU5DRV9GUklFTkRTEAISGQoVUk9PTV9BVURJ'
    'RU5DRV9JTlZJVEVEEAM=');

@$core.Deprecated('Use roomReactionDescriptor instead')
const RoomReaction$json = {
  '1': 'RoomReaction',
  '2': [
    {'1': 'ROOM_REACTION_UNSPECIFIED', '2': 0},
    {'1': 'ROOM_REACTION_CHEER', '2': 1},
    {'1': 'ROOM_REACTION_CLAP', '2': 2},
    {'1': 'ROOM_REACTION_FIRE', '2': 3},
    {'1': 'ROOM_REACTION_COFFEE', '2': 4},
    {'1': 'ROOM_REACTION_WAVE', '2': 5},
  ],
};

/// Descriptor for `RoomReaction`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roomReactionDescriptor = $convert.base64Decode(
    'CgxSb29tUmVhY3Rpb24SHQoZUk9PTV9SRUFDVElPTl9VTlNQRUNJRklFRBAAEhcKE1JPT01fUk'
    'VBQ1RJT05fQ0hFRVIQARIWChJST09NX1JFQUNUSU9OX0NMQVAQAhIWChJST09NX1JFQUNUSU9O'
    'X0ZJUkUQAxIYChRST09NX1JFQUNUSU9OX0NPRkZFRRAEEhYKElJPT01fUkVBQ1RJT05fV0FWRR'
    'AF');

@$core.Deprecated('Use roomScopeDescriptor instead')
const RoomScope$json = {
  '1': 'RoomScope',
  '2': [
    {'1': 'ROOM_SCOPE_UNSPECIFIED', '2': 0},
    {'1': 'ROOM_SCOPE_PUBLIC', '2': 1},
    {'1': 'ROOM_SCOPE_FRIENDS', '2': 2},
    {'1': 'ROOM_SCOPE_MINE', '2': 3},
  ],
};

/// Descriptor for `RoomScope`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roomScopeDescriptor = $convert.base64Decode(
    'CglSb29tU2NvcGUSGgoWUk9PTV9TQ09QRV9VTlNQRUNJRklFRBAAEhUKEVJPT01fU0NPUEVfUF'
    'VCTElDEAESFgoSUk9PTV9TQ09QRV9GUklFTkRTEAISEwoPUk9PTV9TQ09QRV9NSU5FEAM=');

@$core.Deprecated('Use timerActionDescriptor instead')
const TimerAction$json = {
  '1': 'TimerAction',
  '2': [
    {'1': 'TIMER_ACTION_UNSPECIFIED', '2': 0},
    {'1': 'TIMER_ACTION_START', '2': 1},
    {'1': 'TIMER_ACTION_PAUSE', '2': 2},
    {'1': 'TIMER_ACTION_RESUME', '2': 3},
    {'1': 'TIMER_ACTION_SKIP', '2': 4},
    {'1': 'TIMER_ACTION_RESET', '2': 5},
  ],
};

/// Descriptor for `TimerAction`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List timerActionDescriptor = $convert.base64Decode(
    'CgtUaW1lckFjdGlvbhIcChhUSU1FUl9BQ1RJT05fVU5TUEVDSUZJRUQQABIWChJUSU1FUl9BQ1'
    'RJT05fU1RBUlQQARIWChJUSU1FUl9BQ1RJT05fUEFVU0UQAhIXChNUSU1FUl9BQ1RJT05fUkVT'
    'VU1FEAMSFQoRVElNRVJfQUNUSU9OX1NLSVAQBBIWChJUSU1FUl9BQ1RJT05fUkVTRVQQBQ==');

@$core.Deprecated('Use examStatusDescriptor instead')
const ExamStatus$json = {
  '1': 'ExamStatus',
  '2': [
    {'1': 'EXAM_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'EXAM_STATUS_UPCOMING', '2': 1},
    {'1': 'EXAM_STATUS_ONGOING', '2': 2},
    {'1': 'EXAM_STATUS_FINISHED', '2': 3},
  ],
};

/// Descriptor for `ExamStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List examStatusDescriptor = $convert.base64Decode(
    'CgpFeGFtU3RhdHVzEhsKF0VYQU1fU1RBVFVTX1VOU1BFQ0lGSUVEEAASGAoURVhBTV9TVEFUVV'
    'NfVVBDT01JTkcQARIXChNFWEFNX1NUQVRVU19PTkdPSU5HEAISGAoURVhBTV9TVEFUVVNfRklO'
    'SVNIRUQQAw==');

@$core.Deprecated('Use assignmentUrgencyDescriptor instead')
const AssignmentUrgency$json = {
  '1': 'AssignmentUrgency',
  '2': [
    {'1': 'ASSIGNMENT_URGENCY_UNSPECIFIED', '2': 0},
    {'1': 'ASSIGNMENT_URGENCY_OVERDUE', '2': 1},
    {'1': 'ASSIGNMENT_URGENCY_TODAY', '2': 2},
    {'1': 'ASSIGNMENT_URGENCY_TOMORROW', '2': 3},
    {'1': 'ASSIGNMENT_URGENCY_THIS_WEEK', '2': 4},
    {'1': 'ASSIGNMENT_URGENCY_LATER', '2': 5},
    {'1': 'ASSIGNMENT_URGENCY_DONE', '2': 6},
  ],
};

/// Descriptor for `AssignmentUrgency`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assignmentUrgencyDescriptor = $convert.base64Decode(
    'ChFBc3NpZ25tZW50VXJnZW5jeRIiCh5BU1NJR05NRU5UX1VSR0VOQ1lfVU5TUEVDSUZJRUQQAB'
    'IeChpBU1NJR05NRU5UX1VSR0VOQ1lfT1ZFUkRVRRABEhwKGEFTU0lHTk1FTlRfVVJHRU5DWV9U'
    'T0RBWRACEh8KG0FTU0lHTk1FTlRfVVJHRU5DWV9UT01PUlJPVxADEiAKHEFTU0lHTk1FTlRfVV'
    'JHRU5DWV9USElTX1dFRUsQBBIcChhBU1NJR05NRU5UX1VSR0VOQ1lfTEFURVIQBRIbChdBU1NJ'
    'R05NRU5UX1VSR0VOQ1lfRE9ORRAG');

@$core.Deprecated('Use assignmentFilterDescriptor instead')
const AssignmentFilter$json = {
  '1': 'AssignmentFilter',
  '2': [
    {'1': 'ASSIGNMENT_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'ASSIGNMENT_FILTER_OPEN', '2': 1},
    {'1': 'ASSIGNMENT_FILTER_DONE', '2': 2},
    {'1': 'ASSIGNMENT_FILTER_ALL', '2': 3},
  ],
};

/// Descriptor for `AssignmentFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assignmentFilterDescriptor = $convert.base64Decode(
    'ChBBc3NpZ25tZW50RmlsdGVyEiEKHUFTU0lHTk1FTlRfRklMVEVSX1VOU1BFQ0lGSUVEEAASGg'
    'oWQVNTSUdOTUVOVF9GSUxURVJfT1BFThABEhoKFkFTU0lHTk1FTlRfRklMVEVSX0RPTkUQAhIZ'
    'ChVBU1NJR05NRU5UX0ZJTFRFUl9BTEwQAw==');

@$core.Deprecated('Use roomLeaveReasonDescriptor instead')
const RoomLeaveReason$json = {
  '1': 'RoomLeaveReason',
  '2': [
    {'1': 'ROOM_LEAVE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'ROOM_LEAVE_REASON_LEFT', '2': 1},
    {'1': 'ROOM_LEAVE_REASON_IDLE', '2': 2},
    {'1': 'ROOM_LEAVE_REASON_REMOVED', '2': 3},
    {'1': 'ROOM_LEAVE_REASON_CLOSED', '2': 4},
  ],
};

/// Descriptor for `RoomLeaveReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roomLeaveReasonDescriptor = $convert.base64Decode(
    'Cg9Sb29tTGVhdmVSZWFzb24SIQodUk9PTV9MRUFWRV9SRUFTT05fVU5TUEVDSUZJRUQQABIaCh'
    'ZST09NX0xFQVZFX1JFQVNPTl9MRUZUEAESGgoWUk9PTV9MRUFWRV9SRUFTT05fSURMRRACEh0K'
    'GVJPT01fTEVBVkVfUkVBU09OX1JFTU9WRUQQAxIcChhST09NX0xFQVZFX1JFQVNPTl9DTE9TRU'
    'QQBA==');

@$core.Deprecated('Use roomCloseReasonDescriptor instead')
const RoomCloseReason$json = {
  '1': 'RoomCloseReason',
  '2': [
    {'1': 'ROOM_CLOSE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'ROOM_CLOSE_REASON_HOST', '2': 1},
    {'1': 'ROOM_CLOSE_REASON_EMPTY', '2': 2},
    {'1': 'ROOM_CLOSE_REASON_REMOVED', '2': 3},
  ],
};

/// Descriptor for `RoomCloseReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roomCloseReasonDescriptor = $convert.base64Decode(
    'Cg9Sb29tQ2xvc2VSZWFzb24SIQodUk9PTV9DTE9TRV9SRUFTT05fVU5TUEVDSUZJRUQQABIaCh'
    'ZST09NX0NMT1NFX1JFQVNPTl9IT1NUEAESGwoXUk9PTV9DTE9TRV9SRUFTT05fRU1QVFkQAhId'
    'ChlST09NX0NMT1NFX1JFQVNPTl9SRU1PVkVEEAM=');

@$core.Deprecated('Use schoolSettingsDescriptor instead')
const SchoolSettings$json = {
  '1': 'SchoolSettings',
  '2': [
    {
      '1': 'class_soon_minutes',
      '3': 1,
      '4': 1,
      '5': 5,
      '10': 'classSoonMinutes'
    },
    {
      '1': 'study_visibility',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyVisibility',
      '10': 'studyVisibility'
    },
    {
      '1': 'share_study_activity',
      '3': 3,
      '4': 1,
      '5': 8,
      '10': 'shareStudyActivity'
    },
    {'1': 'join_ranking', '3': 4, '4': 1, '5': 8, '10': 'joinRanking'},
    {
      '1': 'cheer_notifications',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'cheerNotifications'
    },
    {
      '1': 'daily_goal_minutes',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'dailyGoalMinutes'
    },
    {
      '1': 'pomodoro',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
    {
      '1': 'assignment_reminders',
      '3': 8,
      '4': 1,
      '5': 8,
      '10': 'assignmentReminders'
    },
  ],
};

/// Descriptor for `SchoolSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List schoolSettingsDescriptor = $convert.base64Decode(
    'Cg5TY2hvb2xTZXR0aW5ncxIsChJjbGFzc19zb29uX21pbnV0ZXMYASABKAVSEGNsYXNzU29vbk'
    '1pbnV0ZXMSTAoQc3R1ZHlfdmlzaWJpbGl0eRgCIAEoDjIhLnRva3VseS5zY2hvb2wudjEuU3R1'
    'ZHlWaXNpYmlsaXR5Ug9zdHVkeVZpc2liaWxpdHkSMAoUc2hhcmVfc3R1ZHlfYWN0aXZpdHkYAy'
    'ABKAhSEnNoYXJlU3R1ZHlBY3Rpdml0eRIhCgxqb2luX3JhbmtpbmcYBCABKAhSC2pvaW5SYW5r'
    'aW5nEi8KE2NoZWVyX25vdGlmaWNhdGlvbnMYBSABKAhSEmNoZWVyTm90aWZpY2F0aW9ucxIsCh'
    'JkYWlseV9nb2FsX21pbnV0ZXMYBiABKAVSEGRhaWx5R29hbE1pbnV0ZXMSPAoIcG9tb2Rvcm8Y'
    'ByABKAsyIC50b2t1bHkuc2Nob29sLnYxLlBvbW9kb3JvQ29uZmlnUghwb21vZG9ybxIxChRhc3'
    'NpZ25tZW50X3JlbWluZGVycxgIIAEoCFITYXNzaWdubWVudFJlbWluZGVycw==');

@$core.Deprecated('Use getSchoolSettingsRequestDescriptor instead')
const GetSchoolSettingsRequest$json = {
  '1': 'GetSchoolSettingsRequest',
};

/// Descriptor for `GetSchoolSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSchoolSettingsRequestDescriptor =
    $convert.base64Decode('ChhHZXRTY2hvb2xTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getSchoolSettingsResponseDescriptor instead')
const GetSchoolSettingsResponse$json = {
  '1': 'GetSchoolSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.SchoolSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetSchoolSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSchoolSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRTY2hvb2xTZXR0aW5nc1Jlc3BvbnNlEjwKCHNldHRpbmdzGAEgASgLMiAudG9rdWx5Ln'
        'NjaG9vbC52MS5TY2hvb2xTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use updateSchoolSettingsRequestDescriptor instead')
const UpdateSchoolSettingsRequest$json = {
  '1': 'UpdateSchoolSettingsRequest',
  '2': [
    {
      '1': 'class_soon_minutes',
      '3': 1,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'classSoonMinutes',
      '17': true
    },
    {
      '1': 'study_visibility',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyVisibility',
      '9': 1,
      '10': 'studyVisibility',
      '17': true
    },
    {
      '1': 'share_study_activity',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'shareStudyActivity',
      '17': true
    },
    {
      '1': 'join_ranking',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'joinRanking',
      '17': true
    },
    {
      '1': 'cheer_notifications',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'cheerNotifications',
      '17': true
    },
    {
      '1': 'daily_goal_minutes',
      '3': 6,
      '4': 1,
      '5': 5,
      '9': 5,
      '10': 'dailyGoalMinutes',
      '17': true
    },
    {
      '1': 'pomodoro',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
    {
      '1': 'assignment_reminders',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'assignmentReminders',
      '17': true
    },
  ],
  '8': [
    {'1': '_class_soon_minutes'},
    {'1': '_study_visibility'},
    {'1': '_share_study_activity'},
    {'1': '_join_ranking'},
    {'1': '_cheer_notifications'},
    {'1': '_daily_goal_minutes'},
    {'1': '_assignment_reminders'},
  ],
};

/// Descriptor for `UpdateSchoolSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSchoolSettingsRequestDescriptor = $convert.base64Decode(
    'ChtVcGRhdGVTY2hvb2xTZXR0aW5nc1JlcXVlc3QSMQoSY2xhc3Nfc29vbl9taW51dGVzGAEgAS'
    'gFSABSEGNsYXNzU29vbk1pbnV0ZXOIAQESUQoQc3R1ZHlfdmlzaWJpbGl0eRgCIAEoDjIhLnRv'
    'a3VseS5zY2hvb2wudjEuU3R1ZHlWaXNpYmlsaXR5SAFSD3N0dWR5VmlzaWJpbGl0eYgBARI1Ch'
    'RzaGFyZV9zdHVkeV9hY3Rpdml0eRgDIAEoCEgCUhJzaGFyZVN0dWR5QWN0aXZpdHmIAQESJgoM'
    'am9pbl9yYW5raW5nGAQgASgISANSC2pvaW5SYW5raW5niAEBEjQKE2NoZWVyX25vdGlmaWNhdG'
    'lvbnMYBSABKAhIBFISY2hlZXJOb3RpZmljYXRpb25ziAEBEjEKEmRhaWx5X2dvYWxfbWludXRl'
    'cxgGIAEoBUgFUhBkYWlseUdvYWxNaW51dGVziAEBEjwKCHBvbW9kb3JvGAcgASgLMiAudG9rdW'
    'x5LnNjaG9vbC52MS5Qb21vZG9yb0NvbmZpZ1IIcG9tb2Rvcm8SNgoUYXNzaWdubWVudF9yZW1p'
    'bmRlcnMYCCABKAhIBlITYXNzaWdubWVudFJlbWluZGVyc4gBAUIVChNfY2xhc3Nfc29vbl9taW'
    '51dGVzQhMKEV9zdHVkeV92aXNpYmlsaXR5QhcKFV9zaGFyZV9zdHVkeV9hY3Rpdml0eUIPCg1f'
    'am9pbl9yYW5raW5nQhYKFF9jaGVlcl9ub3RpZmljYXRpb25zQhUKE19kYWlseV9nb2FsX21pbn'
    'V0ZXNCFwoVX2Fzc2lnbm1lbnRfcmVtaW5kZXJz');

@$core.Deprecated('Use updateSchoolSettingsResponseDescriptor instead')
const UpdateSchoolSettingsResponse$json = {
  '1': 'UpdateSchoolSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.SchoolSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateSchoolSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSchoolSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVTY2hvb2xTZXR0aW5nc1Jlc3BvbnNlEjwKCHNldHRpbmdzGAEgASgLMiAudG9rdW'
        'x5LnNjaG9vbC52MS5TY2hvb2xTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use subjectDescriptor instead')
const Subject$json = {
  '1': 'Subject',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'short_name', '3': 3, '4': 1, '5': 9, '10': 'shortName'},
    {'1': 'color', '3': 4, '4': 1, '5': 9, '10': 'color'},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'teacher', '3': 6, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 7, '4': 1, '5': 9, '10': 'room'},
    {'1': 'archived', '3': 8, '4': 1, '5': 8, '10': 'archived'},
    {
      '1': 'timestamps',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Timestamps',
      '10': 'timestamps'
    },
  ],
};

/// Descriptor for `Subject`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectDescriptor = $convert.base64Decode(
    'CgdTdWJqZWN0Eg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEh0KCnNob3J0X2'
    '5hbWUYAyABKAlSCXNob3J0TmFtZRIUCgVjb2xvchgEIAEoCVIFY29sb3ISFAoFZW1vamkYBSAB'
    'KAlSBWVtb2ppEhgKB3RlYWNoZXIYBiABKAlSB3RlYWNoZXISEgoEcm9vbRgHIAEoCVIEcm9vbR'
    'IaCghhcmNoaXZlZBgIIAEoCFIIYXJjaGl2ZWQSPAoKdGltZXN0YW1wcxgJIAEoCzIcLnRva3Vs'
    'eS5jb21tb24udjEuVGltZXN0YW1wc1IKdGltZXN0YW1wcw==');

@$core.Deprecated('Use subjectLabelDescriptor instead')
const SubjectLabel$json = {
  '1': 'SubjectLabel',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'color', '3': 3, '4': 1, '5': 9, '10': 'color'},
  ],
};

/// Descriptor for `SubjectLabel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectLabelDescriptor = $convert.base64Decode(
    'CgxTdWJqZWN0TGFiZWwSEgoEbmFtZRgBIAEoCVIEbmFtZRIUCgVlbW9qaRgCIAEoCVIFZW1vam'
    'kSFAoFY29sb3IYAyABKAlSBWNvbG9y');

@$core.Deprecated('Use periodDescriptor instead')
const Period$json = {
  '1': 'Period',
  '2': [
    {'1': 'number', '3': 1, '4': 1, '5': 5, '10': 'number'},
    {'1': 'start_minute', '3': 2, '4': 1, '5': 5, '10': 'startMinute'},
    {'1': 'end_minute', '3': 3, '4': 1, '5': 5, '10': 'endMinute'},
    {'1': 'label', '3': 4, '4': 1, '5': 9, '10': 'label'},
  ],
};

/// Descriptor for `Period`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List periodDescriptor = $convert.base64Decode(
    'CgZQZXJpb2QSFgoGbnVtYmVyGAEgASgFUgZudW1iZXISIQoMc3RhcnRfbWludXRlGAIgASgFUg'
    'tzdGFydE1pbnV0ZRIdCgplbmRfbWludXRlGAMgASgFUgllbmRNaW51dGUSFAoFbGFiZWwYBCAB'
    'KAlSBWxhYmVs');

@$core.Deprecated('Use periodLayoutDescriptor instead')
const PeriodLayout$json = {
  '1': 'PeriodLayout',
  '2': [
    {
      '1': 'preset',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.LayoutPreset',
      '10': 'preset'
    },
    {
      '1': 'periods',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Period',
      '10': 'periods'
    },
    {
      '1': 'weekdays',
      '3': 3,
      '4': 3,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'weekdays'
    },
  ],
};

/// Descriptor for `PeriodLayout`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List periodLayoutDescriptor = $convert.base64Decode(
    'CgxQZXJpb2RMYXlvdXQSNgoGcHJlc2V0GAEgASgOMh4udG9rdWx5LnNjaG9vbC52MS5MYXlvdX'
    'RQcmVzZXRSBnByZXNldBIyCgdwZXJpb2RzGAIgAygLMhgudG9rdWx5LnNjaG9vbC52MS5QZXJp'
    'b2RSB3BlcmlvZHMSNQoId2Vla2RheXMYAyADKA4yGS50b2t1bHkuc2Nob29sLnYxLldlZWtkYX'
    'lSCHdlZWtkYXlz');

@$core.Deprecated('Use layoutPresetInfoDescriptor instead')
const LayoutPresetInfo$json = {
  '1': 'LayoutPresetInfo',
  '2': [
    {
      '1': 'preset',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.LayoutPreset',
      '10': 'preset'
    },
    {
      '1': 'name',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {
      '1': 'description',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
    {
      '1': 'layout',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PeriodLayout',
      '10': 'layout'
    },
  ],
};

/// Descriptor for `LayoutPresetInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List layoutPresetInfoDescriptor = $convert.base64Decode(
    'ChBMYXlvdXRQcmVzZXRJbmZvEjYKBnByZXNldBgBIAEoDjIeLnRva3VseS5zY2hvb2wudjEuTG'
    'F5b3V0UHJlc2V0UgZwcmVzZXQSMwoEbmFtZRgCIAEoCzIfLnRva3VseS5jb21tb24udjEuTG9j'
    'YWxpemVkVGV4dFIEbmFtZRJBCgtkZXNjcmlwdGlvbhgDIAEoCzIfLnRva3VseS5jb21tb24udj'
    'EuTG9jYWxpemVkVGV4dFILZGVzY3JpcHRpb24SNgoGbGF5b3V0GAQgASgLMh4udG9rdWx5LnNj'
    'aG9vbC52MS5QZXJpb2RMYXlvdXRSBmxheW91dA==');

@$core.Deprecated('Use termDescriptor instead')
const Term$json = {
  '1': 'Term',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'owner_id', '3': 2, '4': 1, '5': 9, '10': 'ownerId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'start_date', '3': 4, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 5, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'current', '3': 6, '4': 1, '5': 8, '10': 'current'},
    {
      '1': 'layout',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PeriodLayout',
      '10': 'layout'
    },
    {
      '1': 'alternating_weeks',
      '3': 8,
      '4': 1,
      '5': 8,
      '10': 'alternatingWeeks'
    },
    {'1': 'week_a_date', '3': 9, '4': 1, '5': 9, '10': 'weekADate'},
    {
      '1': 'observe_public_holidays',
      '3': 10,
      '4': 1,
      '5': 8,
      '10': 'observePublicHolidays'
    },
    {
      '1': 'audience',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimetableAudience',
      '10': 'audience'
    },
    {
      '1': 'shared_with',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sharedWith'
    },
    {
      '1': 'copied_from',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'copiedFrom'
    },
    {'1': 'entry_count', '3': 14, '4': 1, '5': 5, '10': 'entryCount'},
    {
      '1': 'timestamps',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Timestamps',
      '10': 'timestamps'
    },
  ],
};

/// Descriptor for `Term`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List termDescriptor = $convert.base64Decode(
    'CgRUZXJtEg4KAmlkGAEgASgJUgJpZBIZCghvd25lcl9pZBgCIAEoCVIHb3duZXJJZBISCgRuYW'
    '1lGAMgASgJUgRuYW1lEh0KCnN0YXJ0X2RhdGUYBCABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0'
    'ZRgFIAEoCVIHZW5kRGF0ZRIYCgdjdXJyZW50GAYgASgIUgdjdXJyZW50EjYKBmxheW91dBgHIA'
    'EoCzIeLnRva3VseS5zY2hvb2wudjEuUGVyaW9kTGF5b3V0UgZsYXlvdXQSKwoRYWx0ZXJuYXRp'
    'bmdfd2Vla3MYCCABKAhSEGFsdGVybmF0aW5nV2Vla3MSHgoLd2Vla19hX2RhdGUYCSABKAlSCX'
    'dlZWtBRGF0ZRI2ChdvYnNlcnZlX3B1YmxpY19ob2xpZGF5cxgKIAEoCFIVb2JzZXJ2ZVB1Ymxp'
    'Y0hvbGlkYXlzEj8KCGF1ZGllbmNlGAsgASgOMiMudG9rdWx5LnNjaG9vbC52MS5UaW1ldGFibG'
    'VBdWRpZW5jZVIIYXVkaWVuY2USPgoLc2hhcmVkX3dpdGgYDCADKAsyHS50b2t1bHkuY29tbW9u'
    'LnYxLlVzZXJTdW1tYXJ5UgpzaGFyZWRXaXRoEj4KC2NvcGllZF9mcm9tGA0gASgLMh0udG9rdW'
    'x5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIKY29waWVkRnJvbRIfCgtlbnRyeV9jb3VudBgOIAEo'
    'BVIKZW50cnlDb3VudBI8Cgp0aW1lc3RhbXBzGA8gASgLMhwudG9rdWx5LmNvbW1vbi52MS5UaW'
    '1lc3RhbXBzUgp0aW1lc3RhbXBz');

@$core.Deprecated('Use timetableEntryDescriptor instead')
const TimetableEntry$json = {
  '1': 'TimetableEntry',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'term_id', '3': 2, '4': 1, '5': 9, '10': 'termId'},
    {
      '1': 'weekday',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'weekday'
    },
    {'1': 'period', '3': 4, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'week_pattern',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.WeekPattern',
      '10': 'weekPattern'
    },
    {
      '1': 'subject',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'teacher', '3': 7, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 8, '4': 1, '5': 9, '10': 'room'},
    {'1': 'color', '3': 9, '4': 1, '5': 9, '10': 'color'},
    {'1': 'memo', '3': 10, '4': 1, '5': 9, '10': 'memo'},
  ],
};

/// Descriptor for `TimetableEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timetableEntryDescriptor = $convert.base64Decode(
    'Cg5UaW1ldGFibGVFbnRyeRIOCgJpZBgBIAEoCVICaWQSFwoHdGVybV9pZBgCIAEoCVIGdGVybU'
    'lkEjMKB3dlZWtkYXkYAyABKA4yGS50b2t1bHkuc2Nob29sLnYxLldlZWtkYXlSB3dlZWtkYXkS'
    'FgoGcGVyaW9kGAQgASgFUgZwZXJpb2QSQAoMd2Vla19wYXR0ZXJuGAUgASgOMh0udG9rdWx5Ln'
    'NjaG9vbC52MS5XZWVrUGF0dGVyblILd2Vla1BhdHRlcm4SMwoHc3ViamVjdBgGIAEoCzIZLnRv'
    'a3VseS5zY2hvb2wudjEuU3ViamVjdFIHc3ViamVjdBIYCgd0ZWFjaGVyGAcgASgJUgd0ZWFjaG'
    'VyEhIKBHJvb20YCCABKAlSBHJvb20SFAoFY29sb3IYCSABKAlSBWNvbG9yEhIKBG1lbW8YCiAB'
    'KAlSBG1lbW8=');

@$core.Deprecated('Use timetableChangeDescriptor instead')
const TimetableChange$json = {
  '1': 'TimetableChange',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'term_id', '3': 2, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'date', '3': 3, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 4, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.ChangeKind',
      '10': 'kind'
    },
    {
      '1': 'subject',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'teacher', '3': 7, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 8, '4': 1, '5': 9, '10': 'room'},
    {'1': 'memo', '3': 9, '4': 1, '5': 9, '10': 'memo'},
    {'1': 'to_date', '3': 10, '4': 1, '5': 9, '10': 'toDate'},
    {'1': 'to_period', '3': 11, '4': 1, '5': 5, '10': 'toPeriod'},
  ],
};

/// Descriptor for `TimetableChange`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timetableChangeDescriptor = $convert.base64Decode(
    'Cg9UaW1ldGFibGVDaGFuZ2USDgoCaWQYASABKAlSAmlkEhcKB3Rlcm1faWQYAiABKAlSBnRlcm'
    '1JZBISCgRkYXRlGAMgASgJUgRkYXRlEhYKBnBlcmlvZBgEIAEoBVIGcGVyaW9kEjAKBGtpbmQY'
    'BSABKA4yHC50b2t1bHkuc2Nob29sLnYxLkNoYW5nZUtpbmRSBGtpbmQSMwoHc3ViamVjdBgGIA'
    'EoCzIZLnRva3VseS5zY2hvb2wudjEuU3ViamVjdFIHc3ViamVjdBIYCgd0ZWFjaGVyGAcgASgJ'
    'Ugd0ZWFjaGVyEhIKBHJvb20YCCABKAlSBHJvb20SEgoEbWVtbxgJIAEoCVIEbWVtbxIXCgd0b1'
    '9kYXRlGAogASgJUgZ0b0RhdGUSGwoJdG9fcGVyaW9kGAsgASgFUgh0b1BlcmlvZA==');

@$core.Deprecated('Use dayOverrideDescriptor instead')
const DayOverride$json = {
  '1': 'DayOverride',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'term_id', '3': 2, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'start_date', '3': 3, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 4, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.DayOverrideKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 6, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'follows_weekday',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'followsWeekday'
    },
    {
      '1': 'week_pattern',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.WeekPattern',
      '10': 'weekPattern'
    },
  ],
};

/// Descriptor for `DayOverride`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dayOverrideDescriptor = $convert.base64Decode(
    'CgtEYXlPdmVycmlkZRIOCgJpZBgBIAEoCVICaWQSFwoHdGVybV9pZBgCIAEoCVIGdGVybUlkEh'
    '0KCnN0YXJ0X2RhdGUYAyABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0ZRgEIAEoCVIHZW5kRGF0'
    'ZRI1CgRraW5kGAUgASgOMiEudG9rdWx5LnNjaG9vbC52MS5EYXlPdmVycmlkZUtpbmRSBGtpbm'
    'QSEgoEbmFtZRgGIAEoCVIEbmFtZRJCCg9mb2xsb3dzX3dlZWtkYXkYByABKA4yGS50b2t1bHku'
    'c2Nob29sLnYxLldlZWtkYXlSDmZvbGxvd3NXZWVrZGF5EkAKDHdlZWtfcGF0dGVybhgIIAEoDj'
    'IdLnRva3VseS5zY2hvb2wudjEuV2Vla1BhdHRlcm5SC3dlZWtQYXR0ZXJu');

@$core.Deprecated('Use scheduledClassDescriptor instead')
const ScheduledClass$json = {
  '1': 'ScheduledClass',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 2, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'starts_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startsAt'
    },
    {
      '1': 'ends_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {'1': 'start_minute', '3': 5, '4': 1, '5': 5, '10': 'startMinute'},
    {'1': 'end_minute', '3': 6, '4': 1, '5': 5, '10': 'endMinute'},
    {
      '1': 'status',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.ClassStatus',
      '10': 'status'
    },
    {
      '1': 'subject',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'teacher', '3': 9, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 10, '4': 1, '5': 9, '10': 'room'},
    {'1': 'color', '3': 11, '4': 1, '5': 9, '10': 'color'},
    {'1': 'memo', '3': 12, '4': 1, '5': 9, '10': 'memo'},
    {'1': 'entry_id', '3': 13, '4': 1, '5': 9, '10': 'entryId'},
    {'1': 'change_id', '3': 14, '4': 1, '5': 9, '10': 'changeId'},
    {'1': 'other_date', '3': 15, '4': 1, '5': 9, '10': 'otherDate'},
    {'1': 'other_period', '3': 16, '4': 1, '5': 5, '10': 'otherPeriod'},
    {
      '1': 'original_subject',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'originalSubject'
    },
  ],
};

/// Descriptor for `ScheduledClass`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List scheduledClassDescriptor = $convert.base64Decode(
    'Cg5TY2hlZHVsZWRDbGFzcxISCgRkYXRlGAEgASgJUgRkYXRlEhYKBnBlcmlvZBgCIAEoBVIGcG'
    'VyaW9kEjcKCXN0YXJ0c19hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCHN0'
    'YXJ0c0F0EjMKB2VuZHNfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgZlbm'
    'RzQXQSIQoMc3RhcnRfbWludXRlGAUgASgFUgtzdGFydE1pbnV0ZRIdCgplbmRfbWludXRlGAYg'
    'ASgFUgllbmRNaW51dGUSNQoGc3RhdHVzGAcgASgOMh0udG9rdWx5LnNjaG9vbC52MS5DbGFzc1'
    'N0YXR1c1IGc3RhdHVzEjMKB3N1YmplY3QYCCABKAsyGS50b2t1bHkuc2Nob29sLnYxLlN1Ympl'
    'Y3RSB3N1YmplY3QSGAoHdGVhY2hlchgJIAEoCVIHdGVhY2hlchISCgRyb29tGAogASgJUgRyb2'
    '9tEhQKBWNvbG9yGAsgASgJUgVjb2xvchISCgRtZW1vGAwgASgJUgRtZW1vEhkKCGVudHJ5X2lk'
    'GA0gASgJUgdlbnRyeUlkEhsKCWNoYW5nZV9pZBgOIAEoCVIIY2hhbmdlSWQSHQoKb3RoZXJfZG'
    'F0ZRgPIAEoCVIJb3RoZXJEYXRlEiEKDG90aGVyX3BlcmlvZBgQIAEoBVILb3RoZXJQZXJpb2QS'
    'RAoQb3JpZ2luYWxfc3ViamVjdBgRIAEoCzIZLnRva3VseS5zY2hvb2wudjEuU3ViamVjdFIPb3'
    'JpZ2luYWxTdWJqZWN0');

@$core.Deprecated('Use timetableDayDescriptor instead')
const TimetableDay$json = {
  '1': 'TimetableDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {
      '1': 'weekday',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'weekday'
    },
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.DayKind',
      '10': 'kind'
    },
    {'1': 'term_id', '3': 4, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'term_name', '3': 5, '4': 1, '5': 9, '10': 'termName'},
    {'1': 'label', '3': 6, '4': 1, '5': 9, '10': 'label'},
    {
      '1': 'week_pattern',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.WeekPattern',
      '10': 'weekPattern'
    },
    {
      '1': 'follows_weekday',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'followsWeekday'
    },
    {
      '1': 'classes',
      '3': 9,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.ScheduledClass',
      '10': 'classes'
    },
    {
      '1': 'periods',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Period',
      '10': 'periods'
    },
  ],
};

/// Descriptor for `TimetableDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timetableDayDescriptor = $convert.base64Decode(
    'CgxUaW1ldGFibGVEYXkSEgoEZGF0ZRgBIAEoCVIEZGF0ZRIzCgd3ZWVrZGF5GAIgASgOMhkudG'
    '9rdWx5LnNjaG9vbC52MS5XZWVrZGF5Ugd3ZWVrZGF5Ei0KBGtpbmQYAyABKA4yGS50b2t1bHku'
    'c2Nob29sLnYxLkRheUtpbmRSBGtpbmQSFwoHdGVybV9pZBgEIAEoCVIGdGVybUlkEhsKCXRlcm'
    '1fbmFtZRgFIAEoCVIIdGVybU5hbWUSFAoFbGFiZWwYBiABKAlSBWxhYmVsEkAKDHdlZWtfcGF0'
    'dGVybhgHIAEoDjIdLnRva3VseS5zY2hvb2wudjEuV2Vla1BhdHRlcm5SC3dlZWtQYXR0ZXJuEk'
    'IKD2ZvbGxvd3Nfd2Vla2RheRgIIAEoDjIZLnRva3VseS5zY2hvb2wudjEuV2Vla2RheVIOZm9s'
    'bG93c1dlZWtkYXkSOgoHY2xhc3NlcxgJIAMoCzIgLnRva3VseS5zY2hvb2wudjEuU2NoZWR1bG'
    'VkQ2xhc3NSB2NsYXNzZXMSMgoHcGVyaW9kcxgKIAMoCzIYLnRva3VseS5zY2hvb2wudjEuUGVy'
    'aW9kUgdwZXJpb2Rz');

@$core.Deprecated('Use listLayoutPresetsRequestDescriptor instead')
const ListLayoutPresetsRequest$json = {
  '1': 'ListLayoutPresetsRequest',
};

/// Descriptor for `ListLayoutPresetsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLayoutPresetsRequestDescriptor =
    $convert.base64Decode('ChhMaXN0TGF5b3V0UHJlc2V0c1JlcXVlc3Q=');

@$core.Deprecated('Use listLayoutPresetsResponseDescriptor instead')
const ListLayoutPresetsResponse$json = {
  '1': 'ListLayoutPresetsResponse',
  '2': [
    {
      '1': 'presets',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.LayoutPresetInfo',
      '10': 'presets'
    },
  ],
};

/// Descriptor for `ListLayoutPresetsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLayoutPresetsResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0TGF5b3V0UHJlc2V0c1Jlc3BvbnNlEjwKB3ByZXNldHMYASADKAsyIi50b2t1bHkuc2'
        'Nob29sLnYxLkxheW91dFByZXNldEluZm9SB3ByZXNldHM=');

@$core.Deprecated('Use listSubjectsRequestDescriptor instead')
const ListSubjectsRequest$json = {
  '1': 'ListSubjectsRequest',
  '2': [
    {'1': 'include_archived', '3': 1, '4': 1, '5': 8, '10': 'includeArchived'},
  ],
};

/// Descriptor for `ListSubjectsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubjectsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0U3ViamVjdHNSZXF1ZXN0EikKEGluY2x1ZGVfYXJjaGl2ZWQYASABKAhSD2luY2x1ZG'
    'VBcmNoaXZlZA==');

@$core.Deprecated('Use listSubjectsResponseDescriptor instead')
const ListSubjectsResponse$json = {
  '1': 'ListSubjectsResponse',
  '2': [
    {
      '1': 'subjects',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subjects'
    },
  ],
};

/// Descriptor for `ListSubjectsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubjectsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0U3ViamVjdHNSZXNwb25zZRI1CghzdWJqZWN0cxgBIAMoCzIZLnRva3VseS5zY2hvb2'
    'wudjEuU3ViamVjdFIIc3ViamVjdHM=');

@$core.Deprecated('Use createSubjectRequestDescriptor instead')
const CreateSubjectRequest$json = {
  '1': 'CreateSubjectRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'short_name', '3': 2, '4': 1, '5': 9, '10': 'shortName'},
    {'1': 'color', '3': 3, '4': 1, '5': 9, '10': 'color'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'teacher', '3': 5, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 6, '4': 1, '5': 9, '10': 'room'},
  ],
};

/// Descriptor for `CreateSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createSubjectRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVTdWJqZWN0UmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEh0KCnNob3J0X25hbW'
    'UYAiABKAlSCXNob3J0TmFtZRIUCgVjb2xvchgDIAEoCVIFY29sb3ISFAoFZW1vamkYBCABKAlS'
    'BWVtb2ppEhgKB3RlYWNoZXIYBSABKAlSB3RlYWNoZXISEgoEcm9vbRgGIAEoCVIEcm9vbQ==');

@$core.Deprecated('Use createSubjectResponseDescriptor instead')
const CreateSubjectResponse$json = {
  '1': 'CreateSubjectResponse',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `CreateSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createSubjectResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVTdWJqZWN0UmVzcG9uc2USMwoHc3ViamVjdBgBIAEoCzIZLnRva3VseS5zY2hvb2'
    'wudjEuU3ViamVjdFIHc3ViamVjdA==');

@$core.Deprecated('Use updateSubjectRequestDescriptor instead')
const UpdateSubjectRequest$json = {
  '1': 'UpdateSubjectRequest',
  '2': [
    {'1': 'subject_id', '3': 1, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'short_name',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'shortName',
      '17': true
    },
    {'1': 'color', '3': 4, '4': 1, '5': 9, '9': 2, '10': 'color', '17': true},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '9': 3, '10': 'emoji', '17': true},
    {
      '1': 'teacher',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'teacher',
      '17': true
    },
    {'1': 'room', '3': 7, '4': 1, '5': 9, '9': 5, '10': 'room', '17': true},
    {
      '1': 'archived',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'archived',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_short_name'},
    {'1': '_color'},
    {'1': '_emoji'},
    {'1': '_teacher'},
    {'1': '_room'},
    {'1': '_archived'},
  ],
};

/// Descriptor for `UpdateSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubjectRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVTdWJqZWN0UmVxdWVzdBIdCgpzdWJqZWN0X2lkGAEgASgJUglzdWJqZWN0SWQSFw'
    'oEbmFtZRgCIAEoCUgAUgRuYW1liAEBEiIKCnNob3J0X25hbWUYAyABKAlIAVIJc2hvcnROYW1l'
    'iAEBEhkKBWNvbG9yGAQgASgJSAJSBWNvbG9yiAEBEhkKBWVtb2ppGAUgASgJSANSBWVtb2ppiA'
    'EBEh0KB3RlYWNoZXIYBiABKAlIBFIHdGVhY2hlcogBARIXCgRyb29tGAcgASgJSAVSBHJvb22I'
    'AQESHwoIYXJjaGl2ZWQYCCABKAhIBlIIYXJjaGl2ZWSIAQFCBwoFX25hbWVCDQoLX3Nob3J0X2'
    '5hbWVCCAoGX2NvbG9yQggKBl9lbW9qaUIKCghfdGVhY2hlckIHCgVfcm9vbUILCglfYXJjaGl2'
    'ZWQ=');

@$core.Deprecated('Use updateSubjectResponseDescriptor instead')
const UpdateSubjectResponse$json = {
  '1': 'UpdateSubjectResponse',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `UpdateSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubjectResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVTdWJqZWN0UmVzcG9uc2USMwoHc3ViamVjdBgBIAEoCzIZLnRva3VseS5zY2hvb2'
    'wudjEuU3ViamVjdFIHc3ViamVjdA==');

@$core.Deprecated('Use deleteSubjectRequestDescriptor instead')
const DeleteSubjectRequest$json = {
  '1': 'DeleteSubjectRequest',
  '2': [
    {'1': 'subject_id', '3': 1, '4': 1, '5': 9, '10': 'subjectId'},
  ],
};

/// Descriptor for `DeleteSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSubjectRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVTdWJqZWN0UmVxdWVzdBIdCgpzdWJqZWN0X2lkGAEgASgJUglzdWJqZWN0SWQ=');

@$core.Deprecated('Use deleteSubjectResponseDescriptor instead')
const DeleteSubjectResponse$json = {
  '1': 'DeleteSubjectResponse',
  '2': [
    {'1': 'archived', '3': 1, '4': 1, '5': 8, '10': 'archived'},
    {
      '1': 'removed_entry_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'removedEntryCount'
    },
  ],
};

/// Descriptor for `DeleteSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSubjectResponseDescriptor = $convert.base64Decode(
    'ChVEZWxldGVTdWJqZWN0UmVzcG9uc2USGgoIYXJjaGl2ZWQYASABKAhSCGFyY2hpdmVkEi4KE3'
    'JlbW92ZWRfZW50cnlfY291bnQYAiABKAVSEXJlbW92ZWRFbnRyeUNvdW50');

@$core.Deprecated('Use listTermsRequestDescriptor instead')
const ListTermsRequest$json = {
  '1': 'ListTermsRequest',
};

/// Descriptor for `ListTermsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTermsRequestDescriptor =
    $convert.base64Decode('ChBMaXN0VGVybXNSZXF1ZXN0');

@$core.Deprecated('Use listTermsResponseDescriptor instead')
const ListTermsResponse$json = {
  '1': 'ListTermsResponse',
  '2': [
    {
      '1': 'terms',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'terms'
    },
  ],
};

/// Descriptor for `ListTermsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTermsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0VGVybXNSZXNwb25zZRIsCgV0ZXJtcxgBIAMoCzIWLnRva3VseS5zY2hvb2wudjEuVG'
    'VybVIFdGVybXM=');

@$core.Deprecated('Use getTermRequestDescriptor instead')
const GetTermRequest$json = {
  '1': 'GetTermRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
  ],
};

/// Descriptor for `GetTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTermRequestDescriptor = $convert
    .base64Decode('Cg5HZXRUZXJtUmVxdWVzdBIXCgd0ZXJtX2lkGAEgASgJUgZ0ZXJtSWQ=');

@$core.Deprecated('Use getTermResponseDescriptor instead')
const GetTermResponse$json = {
  '1': 'GetTermResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableEntry',
      '10': 'entries'
    },
    {
      '1': 'changes',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableChange',
      '10': 'changes'
    },
    {
      '1': 'day_overrides',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.DayOverride',
      '10': 'dayOverrides'
    },
  ],
};

/// Descriptor for `GetTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTermResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRUZXJtUmVzcG9uc2USKgoEdGVybRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuVGVybV'
    'IEdGVybRI6CgdlbnRyaWVzGAIgAygLMiAudG9rdWx5LnNjaG9vbC52MS5UaW1ldGFibGVFbnRy'
    'eVIHZW50cmllcxI7CgdjaGFuZ2VzGAMgAygLMiEudG9rdWx5LnNjaG9vbC52MS5UaW1ldGFibG'
    'VDaGFuZ2VSB2NoYW5nZXMSQgoNZGF5X292ZXJyaWRlcxgEIAMoCzIdLnRva3VseS5zY2hvb2wu'
    'djEuRGF5T3ZlcnJpZGVSDGRheU92ZXJyaWRlcw==');

@$core.Deprecated('Use createTermRequestDescriptor instead')
const CreateTermRequest$json = {
  '1': 'CreateTermRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 3, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'layout',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PeriodLayout',
      '10': 'layout'
    },
    {
      '1': 'alternating_weeks',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'alternatingWeeks'
    },
    {'1': 'week_a_date', '3': 6, '4': 1, '5': 9, '10': 'weekADate'},
    {
      '1': 'observe_public_holidays',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'observePublicHolidays',
      '17': true
    },
    {
      '1': 'audience',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimetableAudience',
      '10': 'audience'
    },
    {
      '1': 'shared_with_user_ids',
      '3': 9,
      '4': 3,
      '5': 9,
      '10': 'sharedWithUserIds'
    },
    {'1': 'current', '3': 10, '4': 1, '5': 8, '10': 'current'},
  ],
  '8': [
    {'1': '_observe_public_holidays'},
  ],
};

/// Descriptor for `CreateTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTermRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVUZXJtUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEh0KCnN0YXJ0X2RhdGUYAi'
    'ABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0ZRgDIAEoCVIHZW5kRGF0ZRI2CgZsYXlvdXQYBCAB'
    'KAsyHi50b2t1bHkuc2Nob29sLnYxLlBlcmlvZExheW91dFIGbGF5b3V0EisKEWFsdGVybmF0aW'
    '5nX3dlZWtzGAUgASgIUhBhbHRlcm5hdGluZ1dlZWtzEh4KC3dlZWtfYV9kYXRlGAYgASgJUgl3'
    'ZWVrQURhdGUSOwoXb2JzZXJ2ZV9wdWJsaWNfaG9saWRheXMYByABKAhIAFIVb2JzZXJ2ZVB1Ym'
    'xpY0hvbGlkYXlziAEBEj8KCGF1ZGllbmNlGAggASgOMiMudG9rdWx5LnNjaG9vbC52MS5UaW1l'
    'dGFibGVBdWRpZW5jZVIIYXVkaWVuY2USLwoUc2hhcmVkX3dpdGhfdXNlcl9pZHMYCSADKAlSEX'
    'NoYXJlZFdpdGhVc2VySWRzEhgKB2N1cnJlbnQYCiABKAhSB2N1cnJlbnRCGgoYX29ic2VydmVf'
    'cHVibGljX2hvbGlkYXlz');

@$core.Deprecated('Use createTermResponseDescriptor instead')
const CreateTermResponse$json = {
  '1': 'CreateTermResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
  ],
};

/// Descriptor for `CreateTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTermResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVUZXJtUmVzcG9uc2USKgoEdGVybRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuVG'
    'VybVIEdGVybQ==');

@$core.Deprecated('Use userIdListDescriptor instead')
const UserIdList$json = {
  '1': 'UserIdList',
  '2': [
    {'1': 'user_ids', '3': 1, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `UserIdList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userIdListDescriptor = $convert
    .base64Decode('CgpVc2VySWRMaXN0EhkKCHVzZXJfaWRzGAEgAygJUgd1c2VySWRz');

@$core.Deprecated('Use updateTermRequestDescriptor instead')
const UpdateTermRequest$json = {
  '1': 'UpdateTermRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'start_date',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'startDate',
      '17': true
    },
    {
      '1': 'end_date',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'endDate',
      '17': true
    },
    {
      '1': 'layout',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PeriodLayout',
      '10': 'layout'
    },
    {
      '1': 'alternating_weeks',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'alternatingWeeks',
      '17': true
    },
    {
      '1': 'week_a_date',
      '3': 7,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'weekADate',
      '17': true
    },
    {
      '1': 'observe_public_holidays',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 5,
      '10': 'observePublicHolidays',
      '17': true
    },
    {
      '1': 'audience',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimetableAudience',
      '10': 'audience'
    },
    {
      '1': 'shared_with',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.UserIdList',
      '10': 'sharedWith'
    },
    {
      '1': 'current',
      '3': 11,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'current',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_start_date'},
    {'1': '_end_date'},
    {'1': '_alternating_weeks'},
    {'1': '_week_a_date'},
    {'1': '_observe_public_holidays'},
    {'1': '_current'},
  ],
};

/// Descriptor for `UpdateTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateTermRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVUZXJtUmVxdWVzdBIXCgd0ZXJtX2lkGAEgASgJUgZ0ZXJtSWQSFwoEbmFtZRgCIA'
    'EoCUgAUgRuYW1liAEBEiIKCnN0YXJ0X2RhdGUYAyABKAlIAVIJc3RhcnREYXRliAEBEh4KCGVu'
    'ZF9kYXRlGAQgASgJSAJSB2VuZERhdGWIAQESNgoGbGF5b3V0GAUgASgLMh4udG9rdWx5LnNjaG'
    '9vbC52MS5QZXJpb2RMYXlvdXRSBmxheW91dBIwChFhbHRlcm5hdGluZ193ZWVrcxgGIAEoCEgD'
    'UhBhbHRlcm5hdGluZ1dlZWtziAEBEiMKC3dlZWtfYV9kYXRlGAcgASgJSARSCXdlZWtBRGF0ZY'
    'gBARI7ChdvYnNlcnZlX3B1YmxpY19ob2xpZGF5cxgIIAEoCEgFUhVvYnNlcnZlUHVibGljSG9s'
    'aWRheXOIAQESPwoIYXVkaWVuY2UYCSABKA4yIy50b2t1bHkuc2Nob29sLnYxLlRpbWV0YWJsZU'
    'F1ZGllbmNlUghhdWRpZW5jZRI9CgtzaGFyZWRfd2l0aBgKIAEoCzIcLnRva3VseS5zY2hvb2wu'
    'djEuVXNlcklkTGlzdFIKc2hhcmVkV2l0aBIdCgdjdXJyZW50GAsgASgISAZSB2N1cnJlbnSIAQ'
    'FCBwoFX25hbWVCDQoLX3N0YXJ0X2RhdGVCCwoJX2VuZF9kYXRlQhQKEl9hbHRlcm5hdGluZ193'
    'ZWVrc0IOCgxfd2Vla19hX2RhdGVCGgoYX29ic2VydmVfcHVibGljX2hvbGlkYXlzQgoKCF9jdX'
    'JyZW50');

@$core.Deprecated('Use updateTermResponseDescriptor instead')
const UpdateTermResponse$json = {
  '1': 'UpdateTermResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
    {
      '1': 'removed_entry_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'removedEntryCount'
    },
  ],
};

/// Descriptor for `UpdateTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateTermResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVUZXJtUmVzcG9uc2USKgoEdGVybRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuVG'
    'VybVIEdGVybRIuChNyZW1vdmVkX2VudHJ5X2NvdW50GAIgASgFUhFyZW1vdmVkRW50cnlDb3Vu'
    'dA==');

@$core.Deprecated('Use deleteTermRequestDescriptor instead')
const DeleteTermRequest$json = {
  '1': 'DeleteTermRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
  ],
};

/// Descriptor for `DeleteTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTermRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVUZXJtUmVxdWVzdBIXCgd0ZXJtX2lkGAEgASgJUgZ0ZXJtSWQ=');

@$core.Deprecated('Use deleteTermResponseDescriptor instead')
const DeleteTermResponse$json = {
  '1': 'DeleteTermResponse',
};

/// Descriptor for `DeleteTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTermResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVUZXJtUmVzcG9uc2U=');

@$core.Deprecated('Use timetableEntryInputDescriptor instead')
const TimetableEntryInput$json = {
  '1': 'TimetableEntryInput',
  '2': [
    {
      '1': 'weekday',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'weekday'
    },
    {'1': 'period', '3': 2, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'week_pattern',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.WeekPattern',
      '10': 'weekPattern'
    },
    {'1': 'subject_id', '3': 4, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'teacher', '3': 5, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 6, '4': 1, '5': 9, '10': 'room'},
    {'1': 'color', '3': 7, '4': 1, '5': 9, '10': 'color'},
    {'1': 'memo', '3': 8, '4': 1, '5': 9, '10': 'memo'},
  ],
};

/// Descriptor for `TimetableEntryInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timetableEntryInputDescriptor = $convert.base64Decode(
    'ChNUaW1ldGFibGVFbnRyeUlucHV0EjMKB3dlZWtkYXkYASABKA4yGS50b2t1bHkuc2Nob29sLn'
    'YxLldlZWtkYXlSB3dlZWtkYXkSFgoGcGVyaW9kGAIgASgFUgZwZXJpb2QSQAoMd2Vla19wYXR0'
    'ZXJuGAMgASgOMh0udG9rdWx5LnNjaG9vbC52MS5XZWVrUGF0dGVyblILd2Vla1BhdHRlcm4SHQ'
    'oKc3ViamVjdF9pZBgEIAEoCVIJc3ViamVjdElkEhgKB3RlYWNoZXIYBSABKAlSB3RlYWNoZXIS'
    'EgoEcm9vbRgGIAEoCVIEcm9vbRIUCgVjb2xvchgHIAEoCVIFY29sb3ISEgoEbWVtbxgIIAEoCV'
    'IEbWVtbw==');

@$core.Deprecated('Use putTimetableEntriesRequestDescriptor instead')
const PutTimetableEntriesRequest$json = {
  '1': 'PutTimetableEntriesRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableEntryInput',
      '8': {},
      '10': 'entries'
    },
  ],
};

/// Descriptor for `PutTimetableEntriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List putTimetableEntriesRequestDescriptor = $convert.base64Decode(
    'ChpQdXRUaW1ldGFibGVFbnRyaWVzUmVxdWVzdBIXCgd0ZXJtX2lkGAEgASgJUgZ0ZXJtSWQSgw'
    'EKB2VudHJpZXMYAiADKAsyJS50b2t1bHkuc2Nob29sLnYxLlRpbWV0YWJsZUVudHJ5SW5wdXRC'
    'QrpIB5IBBAgBEGSCtRgKTk9fRU5UUklFU4q1GCYKEnJlcGVhdGVkLm1heF9pdGVtcxIQVE9PX0'
    '1BTllfRU5UUklFU1IHZW50cmllcw==');

@$core.Deprecated('Use putTimetableEntriesResponseDescriptor instead')
const PutTimetableEntriesResponse$json = {
  '1': 'PutTimetableEntriesResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableEntry',
      '10': 'entries'
    },
    {
      '1': 'replaced_entry_ids',
      '3': 2,
      '4': 3,
      '5': 9,
      '10': 'replacedEntryIds'
    },
  ],
};

/// Descriptor for `PutTimetableEntriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List putTimetableEntriesResponseDescriptor =
    $convert.base64Decode(
        'ChtQdXRUaW1ldGFibGVFbnRyaWVzUmVzcG9uc2USOgoHZW50cmllcxgBIAMoCzIgLnRva3VseS'
        '5zY2hvb2wudjEuVGltZXRhYmxlRW50cnlSB2VudHJpZXMSLAoScmVwbGFjZWRfZW50cnlfaWRz'
        'GAIgAygJUhByZXBsYWNlZEVudHJ5SWRz');

@$core.Deprecated('Use deleteTimetableEntriesRequestDescriptor instead')
const DeleteTimetableEntriesRequest$json = {
  '1': 'DeleteTimetableEntriesRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'entry_ids', '3': 2, '4': 3, '5': 9, '10': 'entryIds'},
  ],
};

/// Descriptor for `DeleteTimetableEntriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTimetableEntriesRequestDescriptor =
    $convert.base64Decode(
        'Ch1EZWxldGVUaW1ldGFibGVFbnRyaWVzUmVxdWVzdBIXCgd0ZXJtX2lkGAEgASgJUgZ0ZXJtSW'
        'QSGwoJZW50cnlfaWRzGAIgAygJUghlbnRyeUlkcw==');

@$core.Deprecated('Use deleteTimetableEntriesResponseDescriptor instead')
const DeleteTimetableEntriesResponse$json = {
  '1': 'DeleteTimetableEntriesResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
  ],
};

/// Descriptor for `DeleteTimetableEntriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTimetableEntriesResponseDescriptor =
    $convert.base64Decode(
        'Ch5EZWxldGVUaW1ldGFibGVFbnRyaWVzUmVzcG9uc2USIwoNZGVsZXRlZF9jb3VudBgBIAEoBV'
        'IMZGVsZXRlZENvdW50');

@$core.Deprecated('Use createTimetableChangeRequestDescriptor instead')
const CreateTimetableChangeRequest$json = {
  '1': 'CreateTimetableChangeRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'date', '3': 2, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 3, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.ChangeKind',
      '10': 'kind'
    },
    {'1': 'subject_id', '3': 5, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'teacher', '3': 6, '4': 1, '5': 9, '10': 'teacher'},
    {'1': 'room', '3': 7, '4': 1, '5': 9, '10': 'room'},
    {'1': 'memo', '3': 8, '4': 1, '5': 9, '10': 'memo'},
    {'1': 'to_date', '3': 9, '4': 1, '5': 9, '10': 'toDate'},
    {'1': 'to_period', '3': 10, '4': 1, '5': 5, '10': 'toPeriod'},
  ],
};

/// Descriptor for `CreateTimetableChangeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTimetableChangeRequestDescriptor = $convert.base64Decode(
    'ChxDcmVhdGVUaW1ldGFibGVDaGFuZ2VSZXF1ZXN0EhcKB3Rlcm1faWQYASABKAlSBnRlcm1JZB'
    'ISCgRkYXRlGAIgASgJUgRkYXRlEhYKBnBlcmlvZBgDIAEoBVIGcGVyaW9kEjAKBGtpbmQYBCAB'
    'KA4yHC50b2t1bHkuc2Nob29sLnYxLkNoYW5nZUtpbmRSBGtpbmQSHQoKc3ViamVjdF9pZBgFIA'
    'EoCVIJc3ViamVjdElkEhgKB3RlYWNoZXIYBiABKAlSB3RlYWNoZXISEgoEcm9vbRgHIAEoCVIE'
    'cm9vbRISCgRtZW1vGAggASgJUgRtZW1vEhcKB3RvX2RhdGUYCSABKAlSBnRvRGF0ZRIbCgl0b1'
    '9wZXJpb2QYCiABKAVSCHRvUGVyaW9k');

@$core.Deprecated('Use createTimetableChangeResponseDescriptor instead')
const CreateTimetableChangeResponse$json = {
  '1': 'CreateTimetableChangeResponse',
  '2': [
    {
      '1': 'change',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableChange',
      '10': 'change'
    },
  ],
};

/// Descriptor for `CreateTimetableChangeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTimetableChangeResponseDescriptor =
    $convert.base64Decode(
        'Ch1DcmVhdGVUaW1ldGFibGVDaGFuZ2VSZXNwb25zZRI5CgZjaGFuZ2UYASABKAsyIS50b2t1bH'
        'kuc2Nob29sLnYxLlRpbWV0YWJsZUNoYW5nZVIGY2hhbmdl');

@$core.Deprecated('Use deleteTimetableChangeRequestDescriptor instead')
const DeleteTimetableChangeRequest$json = {
  '1': 'DeleteTimetableChangeRequest',
  '2': [
    {'1': 'change_id', '3': 1, '4': 1, '5': 9, '10': 'changeId'},
  ],
};

/// Descriptor for `DeleteTimetableChangeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTimetableChangeRequestDescriptor =
    $convert.base64Decode(
        'ChxEZWxldGVUaW1ldGFibGVDaGFuZ2VSZXF1ZXN0EhsKCWNoYW5nZV9pZBgBIAEoCVIIY2hhbm'
        'dlSWQ=');

@$core.Deprecated('Use deleteTimetableChangeResponseDescriptor instead')
const DeleteTimetableChangeResponse$json = {
  '1': 'DeleteTimetableChangeResponse',
};

/// Descriptor for `DeleteTimetableChangeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteTimetableChangeResponseDescriptor =
    $convert.base64Decode('Ch1EZWxldGVUaW1ldGFibGVDaGFuZ2VSZXNwb25zZQ==');

@$core.Deprecated('Use createDayOverrideRequestDescriptor instead')
const CreateDayOverrideRequest$json = {
  '1': 'CreateDayOverrideRequest',
  '2': [
    {'1': 'term_id', '3': 1, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 3, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.DayOverrideKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 5, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'follows_weekday',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.Weekday',
      '10': 'followsWeekday'
    },
    {
      '1': 'week_pattern',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.WeekPattern',
      '10': 'weekPattern'
    },
  ],
};

/// Descriptor for `CreateDayOverrideRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createDayOverrideRequestDescriptor = $convert.base64Decode(
    'ChhDcmVhdGVEYXlPdmVycmlkZVJlcXVlc3QSFwoHdGVybV9pZBgBIAEoCVIGdGVybUlkEh0KCn'
    'N0YXJ0X2RhdGUYAiABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0ZRgDIAEoCVIHZW5kRGF0ZRI1'
    'CgRraW5kGAQgASgOMiEudG9rdWx5LnNjaG9vbC52MS5EYXlPdmVycmlkZUtpbmRSBGtpbmQSEg'
    'oEbmFtZRgFIAEoCVIEbmFtZRJCCg9mb2xsb3dzX3dlZWtkYXkYBiABKA4yGS50b2t1bHkuc2No'
    'b29sLnYxLldlZWtkYXlSDmZvbGxvd3NXZWVrZGF5EkAKDHdlZWtfcGF0dGVybhgHIAEoDjIdLn'
    'Rva3VseS5zY2hvb2wudjEuV2Vla1BhdHRlcm5SC3dlZWtQYXR0ZXJu');

@$core.Deprecated('Use createDayOverrideResponseDescriptor instead')
const CreateDayOverrideResponse$json = {
  '1': 'CreateDayOverrideResponse',
  '2': [
    {
      '1': 'day_override',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.DayOverride',
      '10': 'dayOverride'
    },
  ],
};

/// Descriptor for `CreateDayOverrideResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createDayOverrideResponseDescriptor =
    $convert.base64Decode(
        'ChlDcmVhdGVEYXlPdmVycmlkZVJlc3BvbnNlEkAKDGRheV9vdmVycmlkZRgBIAEoCzIdLnRva3'
        'VseS5zY2hvb2wudjEuRGF5T3ZlcnJpZGVSC2RheU92ZXJyaWRl');

@$core.Deprecated('Use deleteDayOverrideRequestDescriptor instead')
const DeleteDayOverrideRequest$json = {
  '1': 'DeleteDayOverrideRequest',
  '2': [
    {'1': 'day_override_id', '3': 1, '4': 1, '5': 9, '10': 'dayOverrideId'},
  ],
};

/// Descriptor for `DeleteDayOverrideRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDayOverrideRequestDescriptor =
    $convert.base64Decode(
        'ChhEZWxldGVEYXlPdmVycmlkZVJlcXVlc3QSJgoPZGF5X292ZXJyaWRlX2lkGAEgASgJUg1kYX'
        'lPdmVycmlkZUlk');

@$core.Deprecated('Use deleteDayOverrideResponseDescriptor instead')
const DeleteDayOverrideResponse$json = {
  '1': 'DeleteDayOverrideResponse',
};

/// Descriptor for `DeleteDayOverrideResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDayOverrideResponseDescriptor =
    $convert.base64Decode('ChlEZWxldGVEYXlPdmVycmlkZVJlc3BvbnNl');

@$core.Deprecated('Use getDayRequestDescriptor instead')
const GetDayRequest$json = {
  '1': 'GetDayRequest',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetDayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDayRequestDescriptor = $convert.base64Decode(
    'Cg1HZXREYXlSZXF1ZXN0EhIKBGRhdGUYASABKAlSBGRhdGUSFwoHdXNlcl9pZBgCIAEoCVIGdX'
    'Nlcklk');

@$core.Deprecated('Use getDayResponseDescriptor instead')
const GetDayResponse$json = {
  '1': 'GetDayResponse',
  '2': [
    {
      '1': 'day',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableDay',
      '10': 'day'
    },
  ],
};

/// Descriptor for `GetDayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDayResponseDescriptor = $convert.base64Decode(
    'Cg5HZXREYXlSZXNwb25zZRIwCgNkYXkYASABKAsyHi50b2t1bHkuc2Nob29sLnYxLlRpbWV0YW'
    'JsZURheVIDZGF5');

@$core.Deprecated('Use listDaysRequestDescriptor instead')
const ListDaysRequest$json = {
  '1': 'ListDaysRequest',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'user_id', '3': 3, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListDaysRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDaysRequestDescriptor = $convert.base64Decode(
    'Cg9MaXN0RGF5c1JlcXVlc3QSHQoKc3RhcnRfZGF0ZRgBIAEoCVIJc3RhcnREYXRlEhkKCGVuZF'
    '9kYXRlGAIgASgJUgdlbmREYXRlEhcKB3VzZXJfaWQYAyABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use listDaysResponseDescriptor instead')
const ListDaysResponse$json = {
  '1': 'ListDaysResponse',
  '2': [
    {
      '1': 'days',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableDay',
      '10': 'days'
    },
  ],
};

/// Descriptor for `ListDaysResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDaysResponseDescriptor = $convert.base64Decode(
    'ChBMaXN0RGF5c1Jlc3BvbnNlEjIKBGRheXMYASADKAsyHi50b2t1bHkuc2Nob29sLnYxLlRpbW'
    'V0YWJsZURheVIEZGF5cw==');

@$core.Deprecated('Use getNowRequestDescriptor instead')
const GetNowRequest$json = {
  '1': 'GetNowRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetNowRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNowRequestDescriptor = $convert
    .base64Decode('Cg1HZXROb3dSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use classNowDescriptor instead')
const ClassNow$json = {
  '1': 'ClassNow',
  '2': [
    {
      '1': 'current',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ScheduledClass',
      '10': 'current'
    },
    {
      '1': 'next',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ScheduledClass',
      '10': 'next'
    },
    {
      '1': 'server_time',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
  ],
};

/// Descriptor for `ClassNow`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List classNowDescriptor = $convert.base64Decode(
    'CghDbGFzc05vdxI6CgdjdXJyZW50GAEgASgLMiAudG9rdWx5LnNjaG9vbC52MS5TY2hlZHVsZW'
    'RDbGFzc1IHY3VycmVudBI0CgRuZXh0GAIgASgLMiAudG9rdWx5LnNjaG9vbC52MS5TY2hlZHVs'
    'ZWRDbGFzc1IEbmV4dBI7CgtzZXJ2ZXJfdGltZRgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW'
    '1lc3RhbXBSCnNlcnZlclRpbWU=');

@$core.Deprecated('Use getNowResponseDescriptor instead')
const GetNowResponse$json = {
  '1': 'GetNowResponse',
  '2': [
    {
      '1': 'now',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ClassNow',
      '10': 'now'
    },
  ],
};

/// Descriptor for `GetNowResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNowResponseDescriptor = $convert.base64Decode(
    'Cg5HZXROb3dSZXNwb25zZRIsCgNub3cYASABKAsyGi50b2t1bHkuc2Nob29sLnYxLkNsYXNzTm'
    '93UgNub3c=');

@$core.Deprecated('Use listFriendTimetablesRequestDescriptor instead')
const ListFriendTimetablesRequest$json = {
  '1': 'ListFriendTimetablesRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListFriendTimetablesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendTimetablesRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0RnJpZW5kVGltZXRhYmxlc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb2'
        '1tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use friendTimetableDescriptor instead')
const FriendTimetable$json = {
  '1': 'FriendTimetable',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'term',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
    {
      '1': 'now',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ClassNow',
      '10': 'now'
    },
  ],
};

/// Descriptor for `FriendTimetable`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendTimetableDescriptor = $convert.base64Decode(
    'Cg9GcmllbmRUaW1ldGFibGUSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISKgoEdGVybRgCIAEoCzIWLnRva3VseS5zY2hvb2wudjEuVGVybVIEdGVy'
    'bRIsCgNub3cYAyABKAsyGi50b2t1bHkuc2Nob29sLnYxLkNsYXNzTm93UgNub3c=');

@$core.Deprecated('Use listFriendTimetablesResponseDescriptor instead')
const ListFriendTimetablesResponse$json = {
  '1': 'ListFriendTimetablesResponse',
  '2': [
    {
      '1': 'timetables',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.FriendTimetable',
      '10': 'timetables'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListFriendTimetablesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendTimetablesResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0RnJpZW5kVGltZXRhYmxlc1Jlc3BvbnNlEkEKCnRpbWV0YWJsZXMYASADKAsyIS50b2'
        't1bHkuc2Nob29sLnYxLkZyaWVuZFRpbWV0YWJsZVIKdGltZXRhYmxlcxIuCgRwYWdlGAIgASgL'
        'MhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getFriendTimetableRequestDescriptor instead')
const GetFriendTimetableRequest$json = {
  '1': 'GetFriendTimetableRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'term_id', '3': 2, '4': 1, '5': 9, '10': 'termId'},
  ],
};

/// Descriptor for `GetFriendTimetableRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendTimetableRequestDescriptor =
    $convert.base64Decode(
        'ChlHZXRGcmllbmRUaW1ldGFibGVSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIXCg'
        'd0ZXJtX2lkGAIgASgJUgZ0ZXJtSWQ=');

@$core.Deprecated('Use getFriendTimetableResponseDescriptor instead')
const GetFriendTimetableResponse$json = {
  '1': 'GetFriendTimetableResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableEntry',
      '10': 'entries'
    },
    {
      '1': 'other_terms',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'otherTerms'
    },
  ],
};

/// Descriptor for `GetFriendTimetableResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendTimetableResponseDescriptor = $convert.base64Decode(
    'ChpHZXRGcmllbmRUaW1ldGFibGVSZXNwb25zZRIqCgR0ZXJtGAEgASgLMhYudG9rdWx5LnNjaG'
    '9vbC52MS5UZXJtUgR0ZXJtEjoKB2VudHJpZXMYAiADKAsyIC50b2t1bHkuc2Nob29sLnYxLlRp'
    'bWV0YWJsZUVudHJ5UgdlbnRyaWVzEjcKC290aGVyX3Rlcm1zGAMgAygLMhYudG9rdWx5LnNjaG'
    '9vbC52MS5UZXJtUgpvdGhlclRlcm1z');

@$core.Deprecated('Use copyFriendTimetableRequestDescriptor instead')
const CopyFriendTimetableRequest$json = {
  '1': 'CopyFriendTimetableRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'term_id', '3': 2, '4': 1, '5': 9, '10': 'termId'},
    {'1': 'target_term_id', '3': 3, '4': 1, '5': 9, '10': 'targetTermId'},
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
    {'1': 'overwrite', '3': 5, '4': 1, '5': 8, '10': 'overwrite'},
  ],
};

/// Descriptor for `CopyFriendTimetableRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List copyFriendTimetableRequestDescriptor = $convert.base64Decode(
    'ChpDb3B5RnJpZW5kVGltZXRhYmxlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSFw'
    'oHdGVybV9pZBgCIAEoCVIGdGVybUlkEiQKDnRhcmdldF90ZXJtX2lkGAMgASgJUgx0YXJnZXRU'
    'ZXJtSWQSEgoEbmFtZRgEIAEoCVIEbmFtZRIcCglvdmVyd3JpdGUYBSABKAhSCW92ZXJ3cml0ZQ'
    '==');

@$core.Deprecated('Use copyFriendTimetableResponseDescriptor instead')
const CopyFriendTimetableResponse$json = {
  '1': 'CopyFriendTimetableResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Term',
      '10': 'term'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.TimetableEntry',
      '10': 'entries'
    },
    {
      '1': 'copied_entry_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'copiedEntryCount'
    },
    {
      '1': 'skipped_entry_count',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'skippedEntryCount'
    },
    {
      '1': 'created_subject_count',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'createdSubjectCount'
    },
  ],
};

/// Descriptor for `CopyFriendTimetableResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List copyFriendTimetableResponseDescriptor = $convert.base64Decode(
    'ChtDb3B5RnJpZW5kVGltZXRhYmxlUmVzcG9uc2USKgoEdGVybRgBIAEoCzIWLnRva3VseS5zY2'
    'hvb2wudjEuVGVybVIEdGVybRI6CgdlbnRyaWVzGAIgAygLMiAudG9rdWx5LnNjaG9vbC52MS5U'
    'aW1ldGFibGVFbnRyeVIHZW50cmllcxIsChJjb3BpZWRfZW50cnlfY291bnQYAyABKAVSEGNvcG'
    'llZEVudHJ5Q291bnQSLgoTc2tpcHBlZF9lbnRyeV9jb3VudBgEIAEoBVIRc2tpcHBlZEVudHJ5'
    'Q291bnQSMgoVY3JlYXRlZF9zdWJqZWN0X2NvdW50GAUgASgFUhNjcmVhdGVkU3ViamVjdENvdW'
    '50');

@$core.Deprecated('Use findCommonFreePeriodsRequestDescriptor instead')
const FindCommonFreePeriodsRequest$json = {
  '1': 'FindCommonFreePeriodsRequest',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'days', '3': 2, '4': 1, '5': 5, '10': 'days'},
    {'1': 'user_ids', '3': 3, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `FindCommonFreePeriodsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List findCommonFreePeriodsRequestDescriptor =
    $convert.base64Decode(
        'ChxGaW5kQ29tbW9uRnJlZVBlcmlvZHNSZXF1ZXN0Eh0KCnN0YXJ0X2RhdGUYASABKAlSCXN0YX'
        'J0RGF0ZRISCgRkYXlzGAIgASgFUgRkYXlzEjUKCHVzZXJfaWRzGAMgAygJQhq6SAWSAQIQMoK1'
        'GA5UT09fTUFOWV9VU0VSU1IHdXNlcklkcw==');

@$core.Deprecated('Use freePeriodDescriptor instead')
const FreePeriod$json = {
  '1': 'FreePeriod',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 2, '4': 1, '5': 5, '10': 'period'},
    {
      '1': 'starts_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startsAt'
    },
    {
      '1': 'ends_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {'1': 'start_minute', '3': 5, '4': 1, '5': 5, '10': 'startMinute'},
    {'1': 'end_minute', '3': 6, '4': 1, '5': 5, '10': 'endMinute'},
    {'1': 'between_classes', '3': 7, '4': 1, '5': 8, '10': 'betweenClasses'},
    {
      '1': 'free_friends',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'freeFriends'
    },
  ],
};

/// Descriptor for `FreePeriod`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List freePeriodDescriptor = $convert.base64Decode(
    'CgpGcmVlUGVyaW9kEhIKBGRhdGUYASABKAlSBGRhdGUSFgoGcGVyaW9kGAIgASgFUgZwZXJpb2'
    'QSNwoJc3RhcnRzX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIc3RhcnRz'
    'QXQSMwoHZW5kc19hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmVuZHNBdB'
    'IhCgxzdGFydF9taW51dGUYBSABKAVSC3N0YXJ0TWludXRlEh0KCmVuZF9taW51dGUYBiABKAVS'
    'CWVuZE1pbnV0ZRInCg9iZXR3ZWVuX2NsYXNzZXMYByABKAhSDmJldHdlZW5DbGFzc2VzEkAKDG'
    'ZyZWVfZnJpZW5kcxgIIAMoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSC2ZyZWVG'
    'cmllbmRz');

@$core.Deprecated('Use findCommonFreePeriodsResponseDescriptor instead')
const FindCommonFreePeriodsResponse$json = {
  '1': 'FindCommonFreePeriodsResponse',
  '2': [
    {
      '1': 'periods',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.FreePeriod',
      '10': 'periods'
    },
    {
      '1': 'not_shared_user_ids',
      '3': 2,
      '4': 3,
      '5': 9,
      '10': 'notSharedUserIds'
    },
  ],
};

/// Descriptor for `FindCommonFreePeriodsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List findCommonFreePeriodsResponseDescriptor =
    $convert.base64Decode(
        'Ch1GaW5kQ29tbW9uRnJlZVBlcmlvZHNSZXNwb25zZRI2CgdwZXJpb2RzGAEgAygLMhwudG9rdW'
        'x5LnNjaG9vbC52MS5GcmVlUGVyaW9kUgdwZXJpb2RzEi0KE25vdF9zaGFyZWRfdXNlcl9pZHMY'
        'AiADKAlSEG5vdFNoYXJlZFVzZXJJZHM=');

@$core.Deprecated('Use pomodoroConfigDescriptor instead')
const PomodoroConfig$json = {
  '1': 'PomodoroConfig',
  '2': [
    {'1': 'work_minutes', '3': 1, '4': 1, '5': 5, '10': 'workMinutes'},
    {'1': 'break_minutes', '3': 2, '4': 1, '5': 5, '10': 'breakMinutes'},
    {
      '1': 'long_break_minutes',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'longBreakMinutes'
    },
    {'1': 'rounds', '3': 4, '4': 1, '5': 5, '10': 'rounds'},
  ],
};

/// Descriptor for `PomodoroConfig`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pomodoroConfigDescriptor = $convert.base64Decode(
    'Cg5Qb21vZG9yb0NvbmZpZxIhCgx3b3JrX21pbnV0ZXMYASABKAVSC3dvcmtNaW51dGVzEiMKDW'
    'JyZWFrX21pbnV0ZXMYAiABKAVSDGJyZWFrTWludXRlcxIsChJsb25nX2JyZWFrX21pbnV0ZXMY'
    'AyABKAVSEGxvbmdCcmVha01pbnV0ZXMSFgoGcm91bmRzGAQgASgFUgZyb3VuZHM=');

@$core.Deprecated('Use timerSnapshotDescriptor instead')
const TimerSnapshot$json = {
  '1': 'TimerSnapshot',
  '2': [
    {
      '1': 'mode',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyMode',
      '10': 'mode'
    },
    {
      '1': 'pomodoro',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
    {
      '1': 'state',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimerState',
      '10': 'state'
    },
    {
      '1': 'phase',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimerPhase',
      '10': 'phase'
    },
    {'1': 'round', '3': 5, '4': 1, '5': 5, '10': 'round'},
    {
      '1': 'phase_started_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'phaseStartedAt'
    },
    {
      '1': 'phase_ends_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'phaseEndsAt'
    },
    {
      '1': 'phase_remaining_seconds',
      '3': 8,
      '4': 1,
      '5': 5,
      '10': 'phaseRemainingSeconds'
    },
    {'1': 'elapsed_seconds', '3': 9, '4': 1, '5': 5, '10': 'elapsedSeconds'},
    {
      '1': 'server_time',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
  ],
};

/// Descriptor for `TimerSnapshot`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timerSnapshotDescriptor = $convert.base64Decode(
    'Cg1UaW1lclNuYXBzaG90Ei8KBG1vZGUYASABKA4yGy50b2t1bHkuc2Nob29sLnYxLlN0dWR5TW'
    '9kZVIEbW9kZRI8Cghwb21vZG9ybxgCIAEoCzIgLnRva3VseS5zY2hvb2wudjEuUG9tb2Rvcm9D'
    'b25maWdSCHBvbW9kb3JvEjIKBXN0YXRlGAMgASgOMhwudG9rdWx5LnNjaG9vbC52MS5UaW1lcl'
    'N0YXRlUgVzdGF0ZRIyCgVwaGFzZRgEIAEoDjIcLnRva3VseS5zY2hvb2wudjEuVGltZXJQaGFz'
    'ZVIFcGhhc2USFAoFcm91bmQYBSABKAVSBXJvdW5kEkQKEHBoYXNlX3N0YXJ0ZWRfYXQYBiABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg5waGFzZVN0YXJ0ZWRBdBI+Cg1waGFzZV9l'
    'bmRzX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILcGhhc2VFbmRzQXQSNg'
    'oXcGhhc2VfcmVtYWluaW5nX3NlY29uZHMYCCABKAVSFXBoYXNlUmVtYWluaW5nU2Vjb25kcxIn'
    'Cg9lbGFwc2VkX3NlY29uZHMYCSABKAVSDmVsYXBzZWRTZWNvbmRzEjsKC3NlcnZlcl90aW1lGA'
    'ogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKc2VydmVyVGltZQ==');

@$core.Deprecated('Use studySessionDescriptor instead')
const StudySession$json = {
  '1': 'StudySession',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'state',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.SessionState',
      '10': 'state'
    },
    {
      '1': 'source',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.SessionSource',
      '10': 'source'
    },
    {
      '1': 'subject',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'memo', '3': 5, '4': 1, '5': 9, '10': 'memo'},
    {
      '1': 'started_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ended_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {'1': 'studied_seconds', '3': 8, '4': 1, '5': 5, '10': 'studiedSeconds'},
    {
      '1': 'timer',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimerSnapshot',
      '10': 'timer'
    },
    {'1': 'room_id', '3': 10, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'auto_stopped', '3': 11, '4': 1, '5': 8, '10': 'autoStopped'},
    {'1': 'cheer_count', '3': 12, '4': 1, '5': 5, '10': 'cheerCount'},
  ],
};

/// Descriptor for `StudySession`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List studySessionDescriptor = $convert.base64Decode(
    'CgxTdHVkeVNlc3Npb24SDgoCaWQYASABKAlSAmlkEjQKBXN0YXRlGAIgASgOMh4udG9rdWx5Ln'
    'NjaG9vbC52MS5TZXNzaW9uU3RhdGVSBXN0YXRlEjcKBnNvdXJjZRgDIAEoDjIfLnRva3VseS5z'
    'Y2hvb2wudjEuU2Vzc2lvblNvdXJjZVIGc291cmNlEjMKB3N1YmplY3QYBCABKAsyGS50b2t1bH'
    'kuc2Nob29sLnYxLlN1YmplY3RSB3N1YmplY3QSEgoEbWVtbxgFIAEoCVIEbWVtbxI5CgpzdGFy'
    'dGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJc3RhcnRlZEF0EjUKCG'
    'VuZGVkX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIHZW5kZWRBdBInCg9z'
    'dHVkaWVkX3NlY29uZHMYCCABKAVSDnN0dWRpZWRTZWNvbmRzEjUKBXRpbWVyGAkgASgLMh8udG'
    '9rdWx5LnNjaG9vbC52MS5UaW1lclNuYXBzaG90UgV0aW1lchIXCgdyb29tX2lkGAogASgJUgZy'
    'b29tSWQSIQoMYXV0b19zdG9wcGVkGAsgASgIUgthdXRvU3RvcHBlZBIfCgtjaGVlcl9jb3VudB'
    'gMIAEoBVIKY2hlZXJDb3VudA==');

@$core.Deprecated('Use startStudySessionRequestDescriptor instead')
const StartStudySessionRequest$json = {
  '1': 'StartStudySessionRequest',
  '2': [
    {
      '1': 'mode',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyMode',
      '10': 'mode'
    },
    {
      '1': 'pomodoro',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
    {'1': 'subject_id', '3': 3, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'memo', '3': 4, '4': 1, '5': 9, '10': 'memo'},
  ],
};

/// Descriptor for `StartStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startStudySessionRequestDescriptor = $convert.base64Decode(
    'ChhTdGFydFN0dWR5U2Vzc2lvblJlcXVlc3QSLwoEbW9kZRgBIAEoDjIbLnRva3VseS5zY2hvb2'
    'wudjEuU3R1ZHlNb2RlUgRtb2RlEjwKCHBvbW9kb3JvGAIgASgLMiAudG9rdWx5LnNjaG9vbC52'
    'MS5Qb21vZG9yb0NvbmZpZ1IIcG9tb2Rvcm8SHQoKc3ViamVjdF9pZBgDIAEoCVIJc3ViamVjdE'
    'lkEhIKBG1lbW8YBCABKAlSBG1lbW8=');

@$core.Deprecated('Use startStudySessionResponseDescriptor instead')
const StartStudySessionResponse$json = {
  '1': 'StartStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'heartbeat_interval_seconds',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'heartbeatIntervalSeconds'
    },
    {
      '1': 'idle_timeout_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'idleTimeoutSeconds'
    },
  ],
};

/// Descriptor for `StartStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startStudySessionResponseDescriptor = $convert.base64Decode(
    'ChlTdGFydFN0dWR5U2Vzc2lvblJlc3BvbnNlEjgKB3Nlc3Npb24YASABKAsyHi50b2t1bHkuc2'
    'Nob29sLnYxLlN0dWR5U2Vzc2lvblIHc2Vzc2lvbhI8ChpoZWFydGJlYXRfaW50ZXJ2YWxfc2Vj'
    'b25kcxgCIAEoBVIYaGVhcnRiZWF0SW50ZXJ2YWxTZWNvbmRzEjAKFGlkbGVfdGltZW91dF9zZW'
    'NvbmRzGAMgASgFUhJpZGxlVGltZW91dFNlY29uZHM=');

@$core.Deprecated('Use pauseStudySessionRequestDescriptor instead')
const PauseStudySessionRequest$json = {
  '1': 'PauseStudySessionRequest',
};

/// Descriptor for `PauseStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pauseStudySessionRequestDescriptor =
    $convert.base64Decode('ChhQYXVzZVN0dWR5U2Vzc2lvblJlcXVlc3Q=');

@$core.Deprecated('Use pauseStudySessionResponseDescriptor instead')
const PauseStudySessionResponse$json = {
  '1': 'PauseStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `PauseStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pauseStudySessionResponseDescriptor =
    $convert.base64Decode(
        'ChlQYXVzZVN0dWR5U2Vzc2lvblJlc3BvbnNlEjgKB3Nlc3Npb24YASABKAsyHi50b2t1bHkuc2'
        'Nob29sLnYxLlN0dWR5U2Vzc2lvblIHc2Vzc2lvbg==');

@$core.Deprecated('Use resumeStudySessionRequestDescriptor instead')
const ResumeStudySessionRequest$json = {
  '1': 'ResumeStudySessionRequest',
};

/// Descriptor for `ResumeStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resumeStudySessionRequestDescriptor =
    $convert.base64Decode('ChlSZXN1bWVTdHVkeVNlc3Npb25SZXF1ZXN0');

@$core.Deprecated('Use resumeStudySessionResponseDescriptor instead')
const ResumeStudySessionResponse$json = {
  '1': 'ResumeStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `ResumeStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resumeStudySessionResponseDescriptor =
    $convert.base64Decode(
        'ChpSZXN1bWVTdHVkeVNlc3Npb25SZXNwb25zZRI4CgdzZXNzaW9uGAEgASgLMh4udG9rdWx5Ln'
        'NjaG9vbC52MS5TdHVkeVNlc3Npb25SB3Nlc3Npb24=');

@$core.Deprecated('Use stopStudySessionRequestDescriptor instead')
const StopStudySessionRequest$json = {
  '1': 'StopStudySessionRequest',
  '2': [
    {'1': 'memo', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'memo', '17': true},
  ],
  '8': [
    {'1': '_memo'},
  ],
};

/// Descriptor for `StopStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stopStudySessionRequestDescriptor =
    $convert.base64Decode(
        'ChdTdG9wU3R1ZHlTZXNzaW9uUmVxdWVzdBIXCgRtZW1vGAEgASgJSABSBG1lbW+IAQFCBwoFX2'
        '1lbW8=');

@$core.Deprecated('Use stopStudySessionResponseDescriptor instead')
const StopStudySessionResponse$json = {
  '1': 'StopStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'progress',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyProgress',
      '10': 'progress'
    },
  ],
};

/// Descriptor for `StopStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stopStudySessionResponseDescriptor = $convert.base64Decode(
    'ChhTdG9wU3R1ZHlTZXNzaW9uUmVzcG9uc2USOAoHc2Vzc2lvbhgBIAEoCzIeLnRva3VseS5zY2'
    'hvb2wudjEuU3R1ZHlTZXNzaW9uUgdzZXNzaW9uEjsKCHByb2dyZXNzGAIgASgLMh8udG9rdWx5'
    'LnNjaG9vbC52MS5TdHVkeVByb2dyZXNzUghwcm9ncmVzcw==');

@$core.Deprecated('Use heartbeatStudySessionRequestDescriptor instead')
const HeartbeatStudySessionRequest$json = {
  '1': 'HeartbeatStudySessionRequest',
};

/// Descriptor for `HeartbeatStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List heartbeatStudySessionRequestDescriptor =
    $convert.base64Decode('ChxIZWFydGJlYXRTdHVkeVNlc3Npb25SZXF1ZXN0');

@$core.Deprecated('Use heartbeatStudySessionResponseDescriptor instead')
const HeartbeatStudySessionResponse$json = {
  '1': 'HeartbeatStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'heartbeat_interval_seconds',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'heartbeatIntervalSeconds'
    },
  ],
};

/// Descriptor for `HeartbeatStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List heartbeatStudySessionResponseDescriptor =
    $convert.base64Decode(
        'Ch1IZWFydGJlYXRTdHVkeVNlc3Npb25SZXNwb25zZRI4CgdzZXNzaW9uGAEgASgLMh4udG9rdW'
        'x5LnNjaG9vbC52MS5TdHVkeVNlc3Npb25SB3Nlc3Npb24SPAoaaGVhcnRiZWF0X2ludGVydmFs'
        'X3NlY29uZHMYAiABKAVSGGhlYXJ0YmVhdEludGVydmFsU2Vjb25kcw==');

@$core.Deprecated('Use skipStudyPhaseRequestDescriptor instead')
const SkipStudyPhaseRequest$json = {
  '1': 'SkipStudyPhaseRequest',
};

/// Descriptor for `SkipStudyPhaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List skipStudyPhaseRequestDescriptor =
    $convert.base64Decode('ChVTa2lwU3R1ZHlQaGFzZVJlcXVlc3Q=');

@$core.Deprecated('Use skipStudyPhaseResponseDescriptor instead')
const SkipStudyPhaseResponse$json = {
  '1': 'SkipStudyPhaseResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `SkipStudyPhaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List skipStudyPhaseResponseDescriptor =
    $convert.base64Decode(
        'ChZTa2lwU3R1ZHlQaGFzZVJlc3BvbnNlEjgKB3Nlc3Npb24YASABKAsyHi50b2t1bHkuc2Nob2'
        '9sLnYxLlN0dWR5U2Vzc2lvblIHc2Vzc2lvbg==');

@$core.Deprecated('Use getCurrentStudySessionRequestDescriptor instead')
const GetCurrentStudySessionRequest$json = {
  '1': 'GetCurrentStudySessionRequest',
};

/// Descriptor for `GetCurrentStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCurrentStudySessionRequestDescriptor =
    $convert.base64Decode('Ch1HZXRDdXJyZW50U3R1ZHlTZXNzaW9uUmVxdWVzdA==');

@$core.Deprecated('Use getCurrentStudySessionResponseDescriptor instead')
const GetCurrentStudySessionResponse$json = {
  '1': 'GetCurrentStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'heartbeat_interval_seconds',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'heartbeatIntervalSeconds'
    },
    {
      '1': 'idle_timeout_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'idleTimeoutSeconds'
    },
  ],
};

/// Descriptor for `GetCurrentStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCurrentStudySessionResponseDescriptor =
    $convert.base64Decode(
        'Ch5HZXRDdXJyZW50U3R1ZHlTZXNzaW9uUmVzcG9uc2USOAoHc2Vzc2lvbhgBIAEoCzIeLnRva3'
        'VseS5zY2hvb2wudjEuU3R1ZHlTZXNzaW9uUgdzZXNzaW9uEjwKGmhlYXJ0YmVhdF9pbnRlcnZh'
        'bF9zZWNvbmRzGAIgASgFUhhoZWFydGJlYXRJbnRlcnZhbFNlY29uZHMSMAoUaWRsZV90aW1lb3'
        'V0X3NlY29uZHMYAyABKAVSEmlkbGVUaW1lb3V0U2Vjb25kcw==');

@$core.Deprecated('Use logStudySessionRequestDescriptor instead')
const LogStudySessionRequest$json = {
  '1': 'LogStudySessionRequest',
  '2': [
    {
      '1': 'started_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ended_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {'1': 'subject_id', '3': 3, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'memo', '3': 4, '4': 1, '5': 9, '10': 'memo'},
  ],
};

/// Descriptor for `LogStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List logStudySessionRequestDescriptor = $convert.base64Decode(
    'ChZMb2dTdHVkeVNlc3Npb25SZXF1ZXN0EjkKCnN0YXJ0ZWRfYXQYASABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wUglzdGFydGVkQXQSNQoIZW5kZWRfYXQYAiABKAsyGi5nb29nbGUu'
    'cHJvdG9idWYuVGltZXN0YW1wUgdlbmRlZEF0Eh0KCnN1YmplY3RfaWQYAyABKAlSCXN1YmplY3'
    'RJZBISCgRtZW1vGAQgASgJUgRtZW1v');

@$core.Deprecated('Use logStudySessionResponseDescriptor instead')
const LogStudySessionResponse$json = {
  '1': 'LogStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `LogStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List logStudySessionResponseDescriptor =
    $convert.base64Decode(
        'ChdMb2dTdHVkeVNlc3Npb25SZXNwb25zZRI4CgdzZXNzaW9uGAEgASgLMh4udG9rdWx5LnNjaG'
        '9vbC52MS5TdHVkeVNlc3Npb25SB3Nlc3Npb24=');

@$core.Deprecated('Use updateStudySessionRequestDescriptor instead')
const UpdateStudySessionRequest$json = {
  '1': 'UpdateStudySessionRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'subject_id',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'subjectId',
      '17': true
    },
    {'1': 'memo', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'memo', '17': true},
    {
      '1': 'started_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ended_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
  ],
  '8': [
    {'1': '_subject_id'},
    {'1': '_memo'},
  ],
};

/// Descriptor for `UpdateStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStudySessionRequestDescriptor = $convert.base64Decode(
    'ChlVcGRhdGVTdHVkeVNlc3Npb25SZXF1ZXN0Eh0KCnNlc3Npb25faWQYASABKAlSCXNlc3Npb2'
    '5JZBIiCgpzdWJqZWN0X2lkGAIgASgJSABSCXN1YmplY3RJZIgBARIXCgRtZW1vGAMgASgJSAFS'
    'BG1lbW+IAQESOQoKc3RhcnRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BSCXN0YXJ0ZWRBdBI1CghlbmRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSB2VuZGVkQXRCDQoLX3N1YmplY3RfaWRCBwoFX21lbW8=');

@$core.Deprecated('Use updateStudySessionResponseDescriptor instead')
const UpdateStudySessionResponse$json = {
  '1': 'UpdateStudySessionResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `UpdateStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStudySessionResponseDescriptor =
    $convert.base64Decode(
        'ChpVcGRhdGVTdHVkeVNlc3Npb25SZXNwb25zZRI4CgdzZXNzaW9uGAEgASgLMh4udG9rdWx5Ln'
        'NjaG9vbC52MS5TdHVkeVNlc3Npb25SB3Nlc3Npb24=');

@$core.Deprecated('Use deleteStudySessionRequestDescriptor instead')
const DeleteStudySessionRequest$json = {
  '1': 'DeleteStudySessionRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
  ],
};

/// Descriptor for `DeleteStudySessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStudySessionRequestDescriptor =
    $convert.base64Decode(
        'ChlEZWxldGVTdHVkeVNlc3Npb25SZXF1ZXN0Eh0KCnNlc3Npb25faWQYASABKAlSCXNlc3Npb2'
        '5JZA==');

@$core.Deprecated('Use deleteStudySessionResponseDescriptor instead')
const DeleteStudySessionResponse$json = {
  '1': 'DeleteStudySessionResponse',
};

/// Descriptor for `DeleteStudySessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStudySessionResponseDescriptor =
    $convert.base64Decode('ChpEZWxldGVTdHVkeVNlc3Npb25SZXNwb25zZQ==');

@$core.Deprecated('Use listStudySessionsRequestDescriptor instead')
const ListStudySessionsRequest$json = {
  '1': 'ListStudySessionsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'subject_id', '3': 2, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'from_date', '3': 3, '4': 1, '5': 9, '10': 'fromDate'},
    {'1': 'to_date', '3': 4, '4': 1, '5': 9, '10': 'toDate'},
  ],
};

/// Descriptor for `ListStudySessionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudySessionsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0U3R1ZHlTZXNzaW9uc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuUGFnZVJlcXVlc3RSBHBhZ2USHQoKc3ViamVjdF9pZBgCIAEoCVIJc3ViamVjdElkEhsK'
    'CWZyb21fZGF0ZRgDIAEoCVIIZnJvbURhdGUSFwoHdG9fZGF0ZRgEIAEoCVIGdG9EYXRl');

@$core.Deprecated('Use listStudySessionsResponseDescriptor instead')
const ListStudySessionsResponse$json = {
  '1': 'ListStudySessionsResponse',
  '2': [
    {
      '1': 'sessions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'sessions'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStudySessionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudySessionsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0U3R1ZHlTZXNzaW9uc1Jlc3BvbnNlEjoKCHNlc3Npb25zGAEgAygLMh4udG9rdWx5Ln'
    'NjaG9vbC52MS5TdHVkeVNlc3Npb25SCHNlc3Npb25zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHku'
    'Y29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use dayTotalDescriptor instead')
const DayTotal$json = {
  '1': 'DayTotal',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'seconds', '3': 2, '4': 1, '5': 5, '10': 'seconds'},
  ],
};

/// Descriptor for `DayTotal`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dayTotalDescriptor = $convert.base64Decode(
    'CghEYXlUb3RhbBISCgRkYXRlGAEgASgJUgRkYXRlEhgKB3NlY29uZHMYAiABKAVSB3NlY29uZH'
    'M=');

@$core.Deprecated('Use subjectTotalDescriptor instead')
const SubjectTotal$json = {
  '1': 'SubjectTotal',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'seconds', '3': 2, '4': 1, '5': 5, '10': 'seconds'},
  ],
};

/// Descriptor for `SubjectTotal`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectTotalDescriptor = $convert.base64Decode(
    'CgxTdWJqZWN0VG90YWwSMwoHc3ViamVjdBgBIAEoCzIZLnRva3VseS5zY2hvb2wudjEuU3Viam'
    'VjdFIHc3ViamVjdBIYCgdzZWNvbmRzGAIgASgFUgdzZWNvbmRz');

@$core.Deprecated('Use getStudySummaryRequestDescriptor instead')
const GetStudySummaryRequest$json = {
  '1': 'GetStudySummaryRequest',
  '2': [
    {
      '1': 'period',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StatsPeriod',
      '10': 'period'
    },
    {'1': 'anchor_date', '3': 2, '4': 1, '5': 9, '10': 'anchorDate'},
  ],
};

/// Descriptor for `GetStudySummaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudySummaryRequestDescriptor = $convert.base64Decode(
    'ChZHZXRTdHVkeVN1bW1hcnlSZXF1ZXN0EjUKBnBlcmlvZBgBIAEoDjIdLnRva3VseS5zY2hvb2'
    'wudjEuU3RhdHNQZXJpb2RSBnBlcmlvZBIfCgthbmNob3JfZGF0ZRgCIAEoCVIKYW5jaG9yRGF0'
    'ZQ==');

@$core.Deprecated('Use getStudySummaryResponseDescriptor instead')
const GetStudySummaryResponse$json = {
  '1': 'GetStudySummaryResponse',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'total_seconds', '3': 3, '4': 1, '5': 5, '10': 'totalSeconds'},
    {
      '1': 'previous_total_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'previousTotalSeconds'
    },
    {
      '1': 'days',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.DayTotal',
      '10': 'days'
    },
    {
      '1': 'subjects',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.SubjectTotal',
      '10': 'subjects'
    },
  ],
};

/// Descriptor for `GetStudySummaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudySummaryResponseDescriptor = $convert.base64Decode(
    'ChdHZXRTdHVkeVN1bW1hcnlSZXNwb25zZRIdCgpzdGFydF9kYXRlGAEgASgJUglzdGFydERhdG'
    'USGQoIZW5kX2RhdGUYAiABKAlSB2VuZERhdGUSIwoNdG90YWxfc2Vjb25kcxgDIAEoBVIMdG90'
    'YWxTZWNvbmRzEjQKFnByZXZpb3VzX3RvdGFsX3NlY29uZHMYBCABKAVSFHByZXZpb3VzVG90YW'
    'xTZWNvbmRzEi4KBGRheXMYBSADKAsyGi50b2t1bHkuc2Nob29sLnYxLkRheVRvdGFsUgRkYXlz'
    'EjoKCHN1YmplY3RzGAYgAygLMh4udG9rdWx5LnNjaG9vbC52MS5TdWJqZWN0VG90YWxSCHN1Ym'
    'plY3Rz');

@$core.Deprecated('Use studyProgressDescriptor instead')
const StudyProgress$json = {
  '1': 'StudyProgress',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'today_seconds', '3': 2, '4': 1, '5': 5, '10': 'todaySeconds'},
    {'1': 'goal_minutes', '3': 3, '4': 1, '5': 5, '10': 'goalMinutes'},
    {'1': 'goal_reached', '3': 4, '4': 1, '5': 8, '10': 'goalReached'},
    {'1': 'streak_days', '3': 5, '4': 1, '5': 5, '10': 'streakDays'},
    {
      '1': 'longest_streak_days',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'longestStreakDays'
    },
    {'1': 'week_seconds', '3': 7, '4': 1, '5': 5, '10': 'weekSeconds'},
    {'1': 'total_seconds', '3': 8, '4': 1, '5': 3, '10': 'totalSeconds'},
  ],
};

/// Descriptor for `StudyProgress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List studyProgressDescriptor = $convert.base64Decode(
    'Cg1TdHVkeVByb2dyZXNzEhIKBGRhdGUYASABKAlSBGRhdGUSIwoNdG9kYXlfc2Vjb25kcxgCIA'
    'EoBVIMdG9kYXlTZWNvbmRzEiEKDGdvYWxfbWludXRlcxgDIAEoBVILZ29hbE1pbnV0ZXMSIQoM'
    'Z29hbF9yZWFjaGVkGAQgASgIUgtnb2FsUmVhY2hlZBIfCgtzdHJlYWtfZGF5cxgFIAEoBVIKc3'
    'RyZWFrRGF5cxIuChNsb25nZXN0X3N0cmVha19kYXlzGAYgASgFUhFsb25nZXN0U3RyZWFrRGF5'
    'cxIhCgx3ZWVrX3NlY29uZHMYByABKAVSC3dlZWtTZWNvbmRzEiMKDXRvdGFsX3NlY29uZHMYCC'
    'ABKANSDHRvdGFsU2Vjb25kcw==');

@$core.Deprecated('Use getStudyProgressRequestDescriptor instead')
const GetStudyProgressRequest$json = {
  '1': 'GetStudyProgressRequest',
};

/// Descriptor for `GetStudyProgressRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyProgressRequestDescriptor =
    $convert.base64Decode('ChdHZXRTdHVkeVByb2dyZXNzUmVxdWVzdA==');

@$core.Deprecated('Use getStudyProgressResponseDescriptor instead')
const GetStudyProgressResponse$json = {
  '1': 'GetStudyProgressResponse',
  '2': [
    {
      '1': 'progress',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyProgress',
      '10': 'progress'
    },
  ],
};

/// Descriptor for `GetStudyProgressResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyProgressResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRTdHVkeVByb2dyZXNzUmVzcG9uc2USOwoIcHJvZ3Jlc3MYASABKAsyHy50b2t1bHkuc2'
        'Nob29sLnYxLlN0dWR5UHJvZ3Jlc3NSCHByb2dyZXNz');

@$core.Deprecated('Use getStudyHeatmapRequestDescriptor instead')
const GetStudyHeatmapRequest$json = {
  '1': 'GetStudyHeatmapRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'days', '3': 3, '4': 1, '5': 5, '10': 'days'},
  ],
};

/// Descriptor for `GetStudyHeatmapRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyHeatmapRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRTdHVkeUhlYXRtYXBSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIZCghlbm'
        'RfZGF0ZRgCIAEoCVIHZW5kRGF0ZRISCgRkYXlzGAMgASgFUgRkYXlz');

@$core.Deprecated('Use getStudyHeatmapResponseDescriptor instead')
const GetStudyHeatmapResponse$json = {
  '1': 'GetStudyHeatmapResponse',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'days',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.DayTotal',
      '10': 'days'
    },
    {'1': 'max_seconds', '3': 4, '4': 1, '5': 5, '10': 'maxSeconds'},
    {'1': 'total_seconds', '3': 5, '4': 1, '5': 5, '10': 'totalSeconds'},
  ],
};

/// Descriptor for `GetStudyHeatmapResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyHeatmapResponseDescriptor = $convert.base64Decode(
    'ChdHZXRTdHVkeUhlYXRtYXBSZXNwb25zZRIdCgpzdGFydF9kYXRlGAEgASgJUglzdGFydERhdG'
    'USGQoIZW5kX2RhdGUYAiABKAlSB2VuZERhdGUSLgoEZGF5cxgDIAMoCzIaLnRva3VseS5zY2hv'
    'b2wudjEuRGF5VG90YWxSBGRheXMSHwoLbWF4X3NlY29uZHMYBCABKAVSCm1heFNlY29uZHMSIw'
    'oNdG90YWxfc2Vjb25kcxgFIAEoBVIMdG90YWxTZWNvbmRz');

@$core.Deprecated('Use studyingFriendDescriptor instead')
const StudyingFriend$json = {
  '1': 'StudyingFriend',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'session_id', '3': 2, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'state',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.SessionState',
      '10': 'state'
    },
    {
      '1': 'subject',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.SubjectLabel',
      '10': 'subject'
    },
    {
      '1': 'started_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {'1': 'studied_seconds', '3': 6, '4': 1, '5': 5, '10': 'studiedSeconds'},
    {
      '1': 'phase',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimerPhase',
      '10': 'phase'
    },
    {'1': 'room_id', '3': 8, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'room_title', '3': 9, '4': 1, '5': 9, '10': 'roomTitle'},
    {
      '1': 'server_time',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
  ],
};

/// Descriptor for `StudyingFriend`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List studyingFriendDescriptor = $convert.base64Decode(
    'Cg5TdHVkeWluZ0ZyaWVuZBIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3'
    'VtbWFyeVIEdXNlchIdCgpzZXNzaW9uX2lkGAIgASgJUglzZXNzaW9uSWQSNAoFc3RhdGUYAyAB'
    'KA4yHi50b2t1bHkuc2Nob29sLnYxLlNlc3Npb25TdGF0ZVIFc3RhdGUSOAoHc3ViamVjdBgEIA'
    'EoCzIeLnRva3VseS5zY2hvb2wudjEuU3ViamVjdExhYmVsUgdzdWJqZWN0EjkKCnN0YXJ0ZWRf'
    'YXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglzdGFydGVkQXQSJwoPc3R1ZG'
    'llZF9zZWNvbmRzGAYgASgFUg5zdHVkaWVkU2Vjb25kcxIyCgVwaGFzZRgHIAEoDjIcLnRva3Vs'
    'eS5zY2hvb2wudjEuVGltZXJQaGFzZVIFcGhhc2USFwoHcm9vbV9pZBgIIAEoCVIGcm9vbUlkEh'
    '0KCnJvb21fdGl0bGUYCSABKAlSCXJvb21UaXRsZRI7CgtzZXJ2ZXJfdGltZRgKIAEoCzIaLmdv'
    'b2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnNlcnZlclRpbWU=');

@$core.Deprecated('Use listStudyingFriendsRequestDescriptor instead')
const ListStudyingFriendsRequest$json = {
  '1': 'ListStudyingFriendsRequest',
};

/// Descriptor for `ListStudyingFriendsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyingFriendsRequestDescriptor =
    $convert.base64Decode('ChpMaXN0U3R1ZHlpbmdGcmllbmRzUmVxdWVzdA==');

@$core.Deprecated('Use listStudyingFriendsResponseDescriptor instead')
const ListStudyingFriendsResponse$json = {
  '1': 'ListStudyingFriendsResponse',
  '2': [
    {
      '1': 'friends',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.StudyingFriend',
      '10': 'friends'
    },
  ],
};

/// Descriptor for `ListStudyingFriendsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyingFriendsResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0U3R1ZHlpbmdGcmllbmRzUmVzcG9uc2USOgoHZnJpZW5kcxgBIAMoCzIgLnRva3VseS'
        '5zY2hvb2wudjEuU3R1ZHlpbmdGcmllbmRSB2ZyaWVuZHM=');

@$core.Deprecated('Use getStudyRankingRequestDescriptor instead')
const GetStudyRankingRequest$json = {
  '1': 'GetStudyRankingRequest',
  '2': [
    {'1': 'anchor_date', '3': 1, '4': 1, '5': 9, '10': 'anchorDate'},
  ],
};

/// Descriptor for `GetStudyRankingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyRankingRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRTdHVkeVJhbmtpbmdSZXF1ZXN0Eh8KC2FuY2hvcl9kYXRlGAEgASgJUgphbmNob3JEYX'
        'Rl');

@$core.Deprecated('Use rankingEntryDescriptor instead')
const RankingEntry$json = {
  '1': 'RankingEntry',
  '2': [
    {'1': 'rank', '3': 1, '4': 1, '5': 5, '10': 'rank'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'seconds', '3': 3, '4': 1, '5': 5, '10': 'seconds'},
    {'1': 'me', '3': 4, '4': 1, '5': 8, '10': 'me'},
  ],
};

/// Descriptor for `RankingEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rankingEntryDescriptor = $convert.base64Decode(
    'CgxSYW5raW5nRW50cnkSEgoEcmFuaxgBIAEoBVIEcmFuaxIxCgR1c2VyGAIgASgLMh0udG9rdW'
    'x5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchIYCgdzZWNvbmRzGAMgASgFUgdzZWNvbmRz'
    'Eg4KAm1lGAQgASgIUgJtZQ==');

@$core.Deprecated('Use getStudyRankingResponseDescriptor instead')
const GetStudyRankingResponse$json = {
  '1': 'GetStudyRankingResponse',
  '2': [
    {'1': 'joined', '3': 1, '4': 1, '5': 8, '10': 'joined'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 3, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'entries',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.RankingEntry',
      '10': 'entries'
    },
  ],
};

/// Descriptor for `GetStudyRankingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyRankingResponseDescriptor = $convert.base64Decode(
    'ChdHZXRTdHVkeVJhbmtpbmdSZXNwb25zZRIWCgZqb2luZWQYASABKAhSBmpvaW5lZBIdCgpzdG'
    'FydF9kYXRlGAIgASgJUglzdGFydERhdGUSGQoIZW5kX2RhdGUYAyABKAlSB2VuZERhdGUSOAoH'
    'ZW50cmllcxgEIAMoCzIeLnRva3VseS5zY2hvb2wudjEuUmFua2luZ0VudHJ5UgdlbnRyaWVz');

@$core.Deprecated('Use cheerStudyRequestDescriptor instead')
const CheerStudyRequest$json = {
  '1': 'CheerStudyRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `CheerStudyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cheerStudyRequestDescriptor = $convert.base64Decode(
    'ChFDaGVlclN0dWR5UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use studyCheerDescriptor instead')
const StudyCheer$json = {
  '1': 'StudyCheer',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'from',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {'1': 'session_id', '3': 3, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `StudyCheer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List studyCheerDescriptor = $convert.base64Decode(
    'CgpTdHVkeUNoZWVyEg4KAmlkGAEgASgJUgJpZBIxCgRmcm9tGAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIEZnJvbRIdCgpzZXNzaW9uX2lkGAMgASgJUglzZXNzaW9uSWQS'
    'OQoKY3JlYXRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZW'
    'RBdA==');

@$core.Deprecated('Use cheerStudyResponseDescriptor instead')
const CheerStudyResponse$json = {
  '1': 'CheerStudyResponse',
  '2': [
    {
      '1': 'cheer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyCheer',
      '10': 'cheer'
    },
  ],
};

/// Descriptor for `CheerStudyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cheerStudyResponseDescriptor = $convert.base64Decode(
    'ChJDaGVlclN0dWR5UmVzcG9uc2USMgoFY2hlZXIYASABKAsyHC50b2t1bHkuc2Nob29sLnYxLl'
    'N0dWR5Q2hlZXJSBWNoZWVy');

@$core.Deprecated('Use listStudyCheersRequestDescriptor instead')
const ListStudyCheersRequest$json = {
  '1': 'ListStudyCheersRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStudyCheersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyCheersRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0U3R1ZHlDaGVlcnNSZXF1ZXN0Eh0KCnNlc3Npb25faWQYASABKAlSCXNlc3Npb25JZB'
    'IxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listStudyCheersResponseDescriptor instead')
const ListStudyCheersResponse$json = {
  '1': 'ListStudyCheersResponse',
  '2': [
    {
      '1': 'cheers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.StudyCheer',
      '10': 'cheers'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStudyCheersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyCheersResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U3R1ZHlDaGVlcnNSZXNwb25zZRI0CgZjaGVlcnMYASADKAsyHC50b2t1bHkuc2Nob2'
    '9sLnYxLlN0dWR5Q2hlZXJSBmNoZWVycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use roomMemberDescriptor instead')
const RoomMember$json = {
  '1': 'RoomMember',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.SubjectLabel',
      '10': 'subject'
    },
    {
      '1': 'joined_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {'1': 'studied_seconds', '3': 4, '4': 1, '5': 5, '10': 'studiedSeconds'},
    {'1': 'host', '3': 5, '4': 1, '5': 8, '10': 'host'},
  ],
};

/// Descriptor for `RoomMember`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roomMemberDescriptor = $convert.base64Decode(
    'CgpSb29tTWVtYmVyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEjgKB3N1YmplY3QYAiABKAsyHi50b2t1bHkuc2Nob29sLnYxLlN1YmplY3RMYWJl'
    'bFIHc3ViamVjdBI3Cglqb2luZWRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW'
    '1wUghqb2luZWRBdBInCg9zdHVkaWVkX3NlY29uZHMYBCABKAVSDnN0dWRpZWRTZWNvbmRzEhIK'
    'BGhvc3QYBSABKAhSBGhvc3Q=');

@$core.Deprecated('Use studyRoomDescriptor instead')
const StudyRoom$json = {
  '1': 'StudyRoom',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'host',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'host'
    },
    {
      '1': 'audience',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomAudience',
      '10': 'audience'
    },
    {
      '1': 'timer',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimerSnapshot',
      '10': 'timer'
    },
    {'1': 'member_count', '3': 6, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'member_cap', '3': 7, '4': 1, '5': 5, '10': 'memberCap'},
    {
      '1': 'members',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.RoomMember',
      '10': 'members'
    },
    {'1': 'joined', '3': 9, '4': 1, '5': 8, '10': 'joined'},
    {'1': 'host_present', '3': 10, '4': 1, '5': 8, '10': 'hostPresent'},
    {'1': 'invited', '3': 11, '4': 1, '5': 8, '10': 'invited'},
    {
      '1': 'invitees',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'invitees'
    },
    {'1': 'topic', '3': 13, '4': 1, '5': 9, '10': 'topic'},
    {
      '1': 'created_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'closed_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'closedAt'
    },
  ],
};

/// Descriptor for `StudyRoom`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List studyRoomDescriptor = $convert.base64Decode(
    'CglTdHVkeVJvb20SDgoCaWQYASABKAlSAmlkEhQKBXRpdGxlGAIgASgJUgV0aXRsZRIxCgRob3'
    'N0GAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEaG9zdBI6CghhdWRpZW5j'
    'ZRgEIAEoDjIeLnRva3VseS5zY2hvb2wudjEuUm9vbUF1ZGllbmNlUghhdWRpZW5jZRI1CgV0aW'
    '1lchgFIAEoCzIfLnRva3VseS5zY2hvb2wudjEuVGltZXJTbmFwc2hvdFIFdGltZXISIQoMbWVt'
    'YmVyX2NvdW50GAYgASgFUgttZW1iZXJDb3VudBIdCgptZW1iZXJfY2FwGAcgASgFUgltZW1iZX'
    'JDYXASNgoHbWVtYmVycxgIIAMoCzIcLnRva3VseS5zY2hvb2wudjEuUm9vbU1lbWJlclIHbWVt'
    'YmVycxIWCgZqb2luZWQYCSABKAhSBmpvaW5lZBIhCgxob3N0X3ByZXNlbnQYCiABKAhSC2hvc3'
    'RQcmVzZW50EhgKB2ludml0ZWQYCyABKAhSB2ludml0ZWQSOQoIaW52aXRlZXMYDCADKAsyHS50'
    'b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UghpbnZpdGVlcxIUCgV0b3BpYxgNIAEoCVIFdG'
    '9waWMSOQoKY3JlYXRlZF9hdBgOIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNy'
    'ZWF0ZWRBdBI3CgljbG9zZWRfYXQYDyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg'
    'hjbG9zZWRBdA==');

@$core.Deprecated('Use createStudyRoomRequestDescriptor instead')
const CreateStudyRoomRequest$json = {
  '1': 'CreateStudyRoomRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'audience',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomAudience',
      '10': 'audience'
    },
    {
      '1': 'mode',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyMode',
      '10': 'mode'
    },
    {
      '1': 'pomodoro',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
    {'1': 'member_cap', '3': 5, '4': 1, '5': 5, '10': 'memberCap'},
    {'1': 'subject_id', '3': 6, '4': 1, '5': 9, '10': 'subjectId'},
    {
      '1': 'invite_user_ids',
      '3': 7,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'inviteUserIds'
    },
  ],
};

/// Descriptor for `CreateStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStudyRoomRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVTdHVkeVJvb21SZXF1ZXN0EhQKBXRpdGxlGAEgASgJUgV0aXRsZRI6CghhdWRpZW'
    '5jZRgCIAEoDjIeLnRva3VseS5zY2hvb2wudjEuUm9vbUF1ZGllbmNlUghhdWRpZW5jZRIvCgRt'
    'b2RlGAMgASgOMhsudG9rdWx5LnNjaG9vbC52MS5TdHVkeU1vZGVSBG1vZGUSPAoIcG9tb2Rvcm'
    '8YBCABKAsyIC50b2t1bHkuc2Nob29sLnYxLlBvbW9kb3JvQ29uZmlnUghwb21vZG9ybxIdCgpt'
    'ZW1iZXJfY2FwGAUgASgFUgltZW1iZXJDYXASHQoKc3ViamVjdF9pZBgGIAEoCVIJc3ViamVjdE'
    'lkEkIKD2ludml0ZV91c2VyX2lkcxgHIAMoCUIaukgFkgECEDKCtRgOVE9PX01BTllfVVNFUlNS'
    'DWludml0ZVVzZXJJZHM=');

@$core.Deprecated('Use createStudyRoomResponseDescriptor instead')
const CreateStudyRoomResponse$json = {
  '1': 'CreateStudyRoomResponse',
  '2': [
    {
      '1': 'room',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '10': 'room'
    },
    {
      '1': 'session',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'heartbeat_interval_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'heartbeatIntervalSeconds'
    },
  ],
};

/// Descriptor for `CreateStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStudyRoomResponseDescriptor = $convert.base64Decode(
    'ChdDcmVhdGVTdHVkeVJvb21SZXNwb25zZRIvCgRyb29tGAEgASgLMhsudG9rdWx5LnNjaG9vbC'
    '52MS5TdHVkeVJvb21SBHJvb20SOAoHc2Vzc2lvbhgCIAEoCzIeLnRva3VseS5zY2hvb2wudjEu'
    'U3R1ZHlTZXNzaW9uUgdzZXNzaW9uEjwKGmhlYXJ0YmVhdF9pbnRlcnZhbF9zZWNvbmRzGAMgAS'
    'gFUhhoZWFydGJlYXRJbnRlcnZhbFNlY29uZHM=');

@$core.Deprecated('Use getStudyRoomRequestDescriptor instead')
const GetStudyRoomRequest$json = {
  '1': 'GetStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
  ],
};

/// Descriptor for `GetStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyRoomRequestDescriptor =
    $convert.base64Decode(
        'ChNHZXRTdHVkeVJvb21SZXF1ZXN0EhcKB3Jvb21faWQYASABKAlSBnJvb21JZA==');

@$core.Deprecated('Use getStudyRoomResponseDescriptor instead')
const GetStudyRoomResponse$json = {
  '1': 'GetStudyRoomResponse',
  '2': [
    {
      '1': 'room',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '10': 'room'
    },
  ],
};

/// Descriptor for `GetStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStudyRoomResponseDescriptor = $convert.base64Decode(
    'ChRHZXRTdHVkeVJvb21SZXNwb25zZRIvCgRyb29tGAEgASgLMhsudG9rdWx5LnNjaG9vbC52MS'
    '5TdHVkeVJvb21SBHJvb20=');

@$core.Deprecated('Use updateStudyRoomRequestDescriptor instead')
const UpdateStudyRoomRequest$json = {
  '1': 'UpdateStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {
      '1': 'audience',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomAudience',
      '10': 'audience'
    },
    {
      '1': 'member_cap',
      '3': 4,
      '4': 1,
      '5': 5,
      '9': 1,
      '10': 'memberCap',
      '17': true
    },
    {
      '1': 'mode',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.StudyMode',
      '10': 'mode'
    },
    {
      '1': 'pomodoro',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.PomodoroConfig',
      '10': 'pomodoro'
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_member_cap'},
  ],
};

/// Descriptor for `UpdateStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStudyRoomRequestDescriptor = $convert.base64Decode(
    'ChZVcGRhdGVTdHVkeVJvb21SZXF1ZXN0EhcKB3Jvb21faWQYASABKAlSBnJvb21JZBIZCgV0aX'
    'RsZRgCIAEoCUgAUgV0aXRsZYgBARI6CghhdWRpZW5jZRgDIAEoDjIeLnRva3VseS5zY2hvb2wu'
    'djEuUm9vbUF1ZGllbmNlUghhdWRpZW5jZRIiCgptZW1iZXJfY2FwGAQgASgFSAFSCW1lbWJlck'
    'NhcIgBARIvCgRtb2RlGAUgASgOMhsudG9rdWx5LnNjaG9vbC52MS5TdHVkeU1vZGVSBG1vZGUS'
    'PAoIcG9tb2Rvcm8YBiABKAsyIC50b2t1bHkuc2Nob29sLnYxLlBvbW9kb3JvQ29uZmlnUghwb2'
    '1vZG9yb0IICgZfdGl0bGVCDQoLX21lbWJlcl9jYXA=');

@$core.Deprecated('Use updateStudyRoomResponseDescriptor instead')
const UpdateStudyRoomResponse$json = {
  '1': 'UpdateStudyRoomResponse',
  '2': [
    {
      '1': 'room',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '10': 'room'
    },
  ],
};

/// Descriptor for `UpdateStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStudyRoomResponseDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVTdHVkeVJvb21SZXNwb25zZRIvCgRyb29tGAEgASgLMhsudG9rdWx5LnNjaG9vbC'
        '52MS5TdHVkeVJvb21SBHJvb20=');

@$core.Deprecated('Use closeStudyRoomRequestDescriptor instead')
const CloseStudyRoomRequest$json = {
  '1': 'CloseStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
  ],
};

/// Descriptor for `CloseStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closeStudyRoomRequestDescriptor =
    $convert.base64Decode(
        'ChVDbG9zZVN0dWR5Um9vbVJlcXVlc3QSFwoHcm9vbV9pZBgBIAEoCVIGcm9vbUlk');

@$core.Deprecated('Use closeStudyRoomResponseDescriptor instead')
const CloseStudyRoomResponse$json = {
  '1': 'CloseStudyRoomResponse',
};

/// Descriptor for `CloseStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closeStudyRoomResponseDescriptor =
    $convert.base64Decode('ChZDbG9zZVN0dWR5Um9vbVJlc3BvbnNl');

@$core.Deprecated('Use listStudyRoomsRequestDescriptor instead')
const ListStudyRoomsRequest$json = {
  '1': 'ListStudyRoomsRequest',
  '2': [
    {
      '1': 'scope',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomScope',
      '10': 'scope'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStudyRoomsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyRoomsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0U3R1ZHlSb29tc1JlcXVlc3QSMQoFc2NvcGUYASABKA4yGy50b2t1bHkuc2Nob29sLn'
    'YxLlJvb21TY29wZVIFc2NvcGUSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFn'
    'ZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listStudyRoomsResponseDescriptor instead')
const ListStudyRoomsResponse$json = {
  '1': 'ListStudyRoomsResponse',
  '2': [
    {
      '1': 'rooms',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '10': 'rooms'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStudyRoomsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudyRoomsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0U3R1ZHlSb29tc1Jlc3BvbnNlEjEKBXJvb21zGAEgAygLMhsudG9rdWx5LnNjaG9vbC'
    '52MS5TdHVkeVJvb21SBXJvb21zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VJbmZvUgRwYWdl');

@$core.Deprecated('Use joinStudyRoomRequestDescriptor instead')
const JoinStudyRoomRequest$json = {
  '1': 'JoinStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'subject_id', '3': 2, '4': 1, '5': 9, '10': 'subjectId'},
  ],
};

/// Descriptor for `JoinStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinStudyRoomRequestDescriptor = $convert.base64Decode(
    'ChRKb2luU3R1ZHlSb29tUmVxdWVzdBIXCgdyb29tX2lkGAEgASgJUgZyb29tSWQSHQoKc3Viam'
    'VjdF9pZBgCIAEoCVIJc3ViamVjdElk');

@$core.Deprecated('Use joinStudyRoomResponseDescriptor instead')
const JoinStudyRoomResponse$json = {
  '1': 'JoinStudyRoomResponse',
  '2': [
    {
      '1': 'room',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '10': 'room'
    },
    {
      '1': 'session',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
    {
      '1': 'heartbeat_interval_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'heartbeatIntervalSeconds'
    },
  ],
};

/// Descriptor for `JoinStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinStudyRoomResponseDescriptor = $convert.base64Decode(
    'ChVKb2luU3R1ZHlSb29tUmVzcG9uc2USLwoEcm9vbRgBIAEoCzIbLnRva3VseS5zY2hvb2wudj'
    'EuU3R1ZHlSb29tUgRyb29tEjgKB3Nlc3Npb24YAiABKAsyHi50b2t1bHkuc2Nob29sLnYxLlN0'
    'dWR5U2Vzc2lvblIHc2Vzc2lvbhI8ChpoZWFydGJlYXRfaW50ZXJ2YWxfc2Vjb25kcxgDIAEoBV'
    'IYaGVhcnRiZWF0SW50ZXJ2YWxTZWNvbmRz');

@$core.Deprecated('Use leaveStudyRoomRequestDescriptor instead')
const LeaveStudyRoomRequest$json = {
  '1': 'LeaveStudyRoomRequest',
};

/// Descriptor for `LeaveStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveStudyRoomRequestDescriptor =
    $convert.base64Decode('ChVMZWF2ZVN0dWR5Um9vbVJlcXVlc3Q=');

@$core.Deprecated('Use leaveStudyRoomResponseDescriptor instead')
const LeaveStudyRoomResponse$json = {
  '1': 'LeaveStudyRoomResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `LeaveStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveStudyRoomResponseDescriptor =
    $convert.base64Decode(
        'ChZMZWF2ZVN0dWR5Um9vbVJlc3BvbnNlEjgKB3Nlc3Npb24YASABKAsyHi50b2t1bHkuc2Nob2'
        '9sLnYxLlN0dWR5U2Vzc2lvblIHc2Vzc2lvbg==');

@$core.Deprecated('Use setStudyRoomSubjectRequestDescriptor instead')
const SetStudyRoomSubjectRequest$json = {
  '1': 'SetStudyRoomSubjectRequest',
  '2': [
    {'1': 'subject_id', '3': 1, '4': 1, '5': 9, '10': 'subjectId'},
  ],
};

/// Descriptor for `SetStudyRoomSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setStudyRoomSubjectRequestDescriptor =
    $convert.base64Decode(
        'ChpTZXRTdHVkeVJvb21TdWJqZWN0UmVxdWVzdBIdCgpzdWJqZWN0X2lkGAEgASgJUglzdWJqZW'
        'N0SWQ=');

@$core.Deprecated('Use setStudyRoomSubjectResponseDescriptor instead')
const SetStudyRoomSubjectResponse$json = {
  '1': 'SetStudyRoomSubjectResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `SetStudyRoomSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setStudyRoomSubjectResponseDescriptor =
    $convert.base64Decode(
        'ChtTZXRTdHVkeVJvb21TdWJqZWN0UmVzcG9uc2USOAoHc2Vzc2lvbhgBIAEoCzIeLnRva3VseS'
        '5zY2hvb2wudjEuU3R1ZHlTZXNzaW9uUgdzZXNzaW9u');

@$core.Deprecated('Use controlStudyRoomTimerRequestDescriptor instead')
const ControlStudyRoomTimerRequest$json = {
  '1': 'ControlStudyRoomTimerRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {
      '1': 'action',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.TimerAction',
      '8': {},
      '10': 'action'
    },
  ],
};

/// Descriptor for `ControlStudyRoomTimerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List controlStudyRoomTimerRequestDescriptor =
    $convert.base64Decode(
        'ChxDb250cm9sU3R1ZHlSb29tVGltZXJSZXF1ZXN0EhcKB3Jvb21faWQYASABKAlSBnJvb21JZB'
        'JaCgZhY3Rpb24YAiABKA4yHS50b2t1bHkuc2Nob29sLnYxLlRpbWVyQWN0aW9uQiO6SAeCAQQQ'
        'ASAAgrUYFVRJTUVSX0FDVElPTl9SRVFVSVJFRFIGYWN0aW9u');

@$core.Deprecated('Use controlStudyRoomTimerResponseDescriptor instead')
const ControlStudyRoomTimerResponse$json = {
  '1': 'ControlStudyRoomTimerResponse',
  '2': [
    {
      '1': 'timer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimerSnapshot',
      '10': 'timer'
    },
  ],
};

/// Descriptor for `ControlStudyRoomTimerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List controlStudyRoomTimerResponseDescriptor =
    $convert.base64Decode(
        'Ch1Db250cm9sU3R1ZHlSb29tVGltZXJSZXNwb25zZRI1CgV0aW1lchgBIAEoCzIfLnRva3VseS'
        '5zY2hvb2wudjEuVGltZXJTbmFwc2hvdFIFdGltZXI=');

@$core.Deprecated('Use sendStudyRoomReactionRequestDescriptor instead')
const SendStudyRoomReactionRequest$json = {
  '1': 'SendStudyRoomReactionRequest',
  '2': [
    {
      '1': 'reaction',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomReaction',
      '8': {},
      '10': 'reaction'
    },
    {'1': 'to_user_id', '3': 2, '4': 1, '5': 9, '10': 'toUserId'},
  ],
};

/// Descriptor for `SendStudyRoomReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendStudyRoomReactionRequestDescriptor =
    $convert.base64Decode(
        'ChxTZW5kU3R1ZHlSb29tUmVhY3Rpb25SZXF1ZXN0ElsKCHJlYWN0aW9uGAEgASgOMh4udG9rdW'
        'x5LnNjaG9vbC52MS5Sb29tUmVhY3Rpb25CH7pIB4IBBBABIACCtRgRUkVBQ1RJT05fUkVRVUlS'
        'RURSCHJlYWN0aW9uEhwKCnRvX3VzZXJfaWQYAiABKAlSCHRvVXNlcklk');

@$core.Deprecated('Use sendStudyRoomReactionResponseDescriptor instead')
const SendStudyRoomReactionResponse$json = {
  '1': 'SendStudyRoomReactionResponse',
};

/// Descriptor for `SendStudyRoomReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendStudyRoomReactionResponseDescriptor =
    $convert.base64Decode('Ch1TZW5kU3R1ZHlSb29tUmVhY3Rpb25SZXNwb25zZQ==');

@$core.Deprecated('Use inviteToStudyRoomRequestDescriptor instead')
const InviteToStudyRoomRequest$json = {
  '1': 'InviteToStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToStudyRoomRequestDescriptor = $convert.base64Decode(
    'ChhJbnZpdGVUb1N0dWR5Um9vbVJlcXVlc3QSFwoHcm9vbV9pZBgBIAEoCVIGcm9vbUlkElkKCH'
    'VzZXJfaWRzGAIgAygJQj66SAeSAQQIARAygrUYCE5PX1VTRVJTirUYJAoScmVwZWF0ZWQubWF4'
    'X2l0ZW1zEg5UT09fTUFOWV9VU0VSU1IHdXNlcklkcw==');

@$core.Deprecated('Use inviteToStudyRoomResponseDescriptor instead')
const InviteToStudyRoomResponse$json = {
  '1': 'InviteToStudyRoomResponse',
  '2': [
    {
      '1': 'invitees',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'invitees'
    },
  ],
};

/// Descriptor for `InviteToStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToStudyRoomResponseDescriptor =
    $convert.base64Decode(
        'ChlJbnZpdGVUb1N0dWR5Um9vbVJlc3BvbnNlEjkKCGludml0ZWVzGAEgAygLMh0udG9rdWx5Lm'
        'NvbW1vbi52MS5Vc2VyU3VtbWFyeVIIaW52aXRlZXM=');

@$core.Deprecated('Use uninviteFromStudyRoomRequestDescriptor instead')
const UninviteFromStudyRoomRequest$json = {
  '1': 'UninviteFromStudyRoomRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UninviteFromStudyRoomRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List uninviteFromStudyRoomRequestDescriptor =
    $convert.base64Decode(
        'ChxVbmludml0ZUZyb21TdHVkeVJvb21SZXF1ZXN0EhcKB3Jvb21faWQYASABKAlSBnJvb21JZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use uninviteFromStudyRoomResponseDescriptor instead')
const UninviteFromStudyRoomResponse$json = {
  '1': 'UninviteFromStudyRoomResponse',
};

/// Descriptor for `UninviteFromStudyRoomResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List uninviteFromStudyRoomResponseDescriptor =
    $convert.base64Decode('Ch1Vbmludml0ZUZyb21TdHVkeVJvb21SZXNwb25zZQ==');

@$core.Deprecated('Use removeStudyRoomMemberRequestDescriptor instead')
const RemoveStudyRoomMemberRequest$json = {
  '1': 'RemoveStudyRoomMemberRequest',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveStudyRoomMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStudyRoomMemberRequestDescriptor =
    $convert.base64Decode(
        'ChxSZW1vdmVTdHVkeVJvb21NZW1iZXJSZXF1ZXN0EhcKB3Jvb21faWQYASABKAlSBnJvb21JZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use removeStudyRoomMemberResponseDescriptor instead')
const RemoveStudyRoomMemberResponse$json = {
  '1': 'RemoveStudyRoomMemberResponse',
};

/// Descriptor for `RemoveStudyRoomMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStudyRoomMemberResponseDescriptor =
    $convert.base64Decode('Ch1SZW1vdmVTdHVkeVJvb21NZW1iZXJSZXNwb25zZQ==');

@$core.Deprecated('Use examResultDescriptor instead')
const ExamResult$json = {
  '1': 'ExamResult',
  '2': [
    {'1': 'score', '3': 1, '4': 1, '5': 5, '9': 0, '10': 'score', '17': true},
    {'1': 'max_score', '3': 2, '4': 1, '5': 5, '10': 'maxScore'},
    {
      '1': 'average',
      '3': 3,
      '4': 1,
      '5': 1,
      '9': 1,
      '10': 'average',
      '17': true
    },
    {'1': 'rank', '3': 4, '4': 1, '5': 5, '9': 2, '10': 'rank', '17': true},
    {'1': 'memo', '3': 5, '4': 1, '5': 9, '10': 'memo'},
  ],
  '8': [
    {'1': '_score'},
    {'1': '_average'},
    {'1': '_rank'},
  ],
};

/// Descriptor for `ExamResult`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List examResultDescriptor = $convert.base64Decode(
    'CgpFeGFtUmVzdWx0EhkKBXNjb3JlGAEgASgFSABSBXNjb3JliAEBEhsKCW1heF9zY29yZRgCIA'
    'EoBVIIbWF4U2NvcmUSHQoHYXZlcmFnZRgDIAEoAUgBUgdhdmVyYWdliAEBEhcKBHJhbmsYBCAB'
    'KAVIAlIEcmFua4gBARISCgRtZW1vGAUgASgJUgRtZW1vQggKBl9zY29yZUIKCghfYXZlcmFnZU'
    'IHCgVfcmFuaw==');

@$core.Deprecated('Use examSubjectDescriptor instead')
const ExamSubject$json = {
  '1': 'ExamSubject',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'exam_id', '3': 2, '4': 1, '5': 9, '10': 'examId'},
    {
      '1': 'subject',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {'1': 'date', '3': 4, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 5, '4': 1, '5': 5, '10': 'period'},
    {'1': 'scope', '3': 6, '4': 1, '5': 9, '10': 'scope'},
    {
      '1': 'result',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ExamResult',
      '10': 'result'
    },
  ],
};

/// Descriptor for `ExamSubject`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List examSubjectDescriptor = $convert.base64Decode(
    'CgtFeGFtU3ViamVjdBIOCgJpZBgBIAEoCVICaWQSFwoHZXhhbV9pZBgCIAEoCVIGZXhhbUlkEj'
    'MKB3N1YmplY3QYAyABKAsyGS50b2t1bHkuc2Nob29sLnYxLlN1YmplY3RSB3N1YmplY3QSEgoE'
    'ZGF0ZRgEIAEoCVIEZGF0ZRIWCgZwZXJpb2QYBSABKAVSBnBlcmlvZBIUCgVzY29wZRgGIAEoCV'
    'IFc2NvcGUSNAoGcmVzdWx0GAcgASgLMhwudG9rdWx5LnNjaG9vbC52MS5FeGFtUmVzdWx0UgZy'
    'ZXN1bHQ=');

@$core.Deprecated('Use examDescriptor instead')
const Exam$json = {
  '1': 'Exam',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'start_date', '3': 3, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 4, '4': 1, '5': 9, '10': 'endDate'},
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.ExamStatus',
      '10': 'status'
    },
    {'1': 'days_until_start', '3': 6, '4': 1, '5': 5, '10': 'daysUntilStart'},
    {'1': 'days_left', '3': 7, '4': 1, '5': 5, '10': 'daysLeft'},
    {'1': 'show_on_profile', '3': 8, '4': 1, '5': 8, '10': 'showOnProfile'},
    {'1': 'memo', '3': 9, '4': 1, '5': 9, '10': 'memo'},
    {
      '1': 'subjects',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.ExamSubject',
      '10': 'subjects'
    },
    {
      '1': 'timestamps',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Timestamps',
      '10': 'timestamps'
    },
  ],
};

/// Descriptor for `Exam`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List examDescriptor = $convert.base64Decode(
    'CgRFeGFtEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEh0KCnN0YXJ0X2RhdG'
    'UYAyABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0ZRgEIAEoCVIHZW5kRGF0ZRI0CgZzdGF0dXMY'
    'BSABKA4yHC50b2t1bHkuc2Nob29sLnYxLkV4YW1TdGF0dXNSBnN0YXR1cxIoChBkYXlzX3VudG'
    'lsX3N0YXJ0GAYgASgFUg5kYXlzVW50aWxTdGFydBIbCglkYXlzX2xlZnQYByABKAVSCGRheXNM'
    'ZWZ0EiYKD3Nob3dfb25fcHJvZmlsZRgIIAEoCFINc2hvd09uUHJvZmlsZRISCgRtZW1vGAkgAS'
    'gJUgRtZW1vEjkKCHN1YmplY3RzGAogAygLMh0udG9rdWx5LnNjaG9vbC52MS5FeGFtU3ViamVj'
    'dFIIc3ViamVjdHMSPAoKdGltZXN0YW1wcxgLIAEoCzIcLnRva3VseS5jb21tb24udjEuVGltZX'
    'N0YW1wc1IKdGltZXN0YW1wcw==');

@$core.Deprecated('Use listExamsRequestDescriptor instead')
const ListExamsRequest$json = {
  '1': 'ListExamsRequest',
};

/// Descriptor for `ListExamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExamsRequestDescriptor =
    $convert.base64Decode('ChBMaXN0RXhhbXNSZXF1ZXN0');

@$core.Deprecated('Use listExamsResponseDescriptor instead')
const ListExamsResponse$json = {
  '1': 'ListExamsResponse',
  '2': [
    {
      '1': 'exams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Exam',
      '10': 'exams'
    },
  ],
};

/// Descriptor for `ListExamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExamsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0RXhhbXNSZXNwb25zZRIsCgVleGFtcxgBIAMoCzIWLnRva3VseS5zY2hvb2wudjEuRX'
    'hhbVIFZXhhbXM=');

@$core.Deprecated('Use getExamRequestDescriptor instead')
const GetExamRequest$json = {
  '1': 'GetExamRequest',
  '2': [
    {'1': 'exam_id', '3': 1, '4': 1, '5': 9, '10': 'examId'},
  ],
};

/// Descriptor for `GetExamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getExamRequestDescriptor = $convert
    .base64Decode('Cg5HZXRFeGFtUmVxdWVzdBIXCgdleGFtX2lkGAEgASgJUgZleGFtSWQ=');

@$core.Deprecated('Use getExamResponseDescriptor instead')
const GetExamResponse$json = {
  '1': 'GetExamResponse',
  '2': [
    {
      '1': 'exam',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Exam',
      '10': 'exam'
    },
  ],
};

/// Descriptor for `GetExamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getExamResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRFeGFtUmVzcG9uc2USKgoEZXhhbRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuRXhhbV'
    'IEZXhhbQ==');

@$core.Deprecated('Use createExamRequestDescriptor instead')
const CreateExamRequest$json = {
  '1': 'CreateExamRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 3, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'show_on_profile', '3': 4, '4': 1, '5': 8, '10': 'showOnProfile'},
    {'1': 'memo', '3': 5, '4': 1, '5': 9, '10': 'memo'},
  ],
};

/// Descriptor for `CreateExamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createExamRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVFeGFtUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEh0KCnN0YXJ0X2RhdGUYAi'
    'ABKAlSCXN0YXJ0RGF0ZRIZCghlbmRfZGF0ZRgDIAEoCVIHZW5kRGF0ZRImCg9zaG93X29uX3By'
    'b2ZpbGUYBCABKAhSDXNob3dPblByb2ZpbGUSEgoEbWVtbxgFIAEoCVIEbWVtbw==');

@$core.Deprecated('Use createExamResponseDescriptor instead')
const CreateExamResponse$json = {
  '1': 'CreateExamResponse',
  '2': [
    {
      '1': 'exam',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Exam',
      '10': 'exam'
    },
  ],
};

/// Descriptor for `CreateExamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createExamResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVFeGFtUmVzcG9uc2USKgoEZXhhbRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuRX'
    'hhbVIEZXhhbQ==');

@$core.Deprecated('Use updateExamRequestDescriptor instead')
const UpdateExamRequest$json = {
  '1': 'UpdateExamRequest',
  '2': [
    {'1': 'exam_id', '3': 1, '4': 1, '5': 9, '10': 'examId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'start_date',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'startDate',
      '17': true
    },
    {
      '1': 'end_date',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'endDate',
      '17': true
    },
    {
      '1': 'show_on_profile',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'showOnProfile',
      '17': true
    },
    {'1': 'memo', '3': 6, '4': 1, '5': 9, '9': 4, '10': 'memo', '17': true},
  ],
  '8': [
    {'1': '_name'},
    {'1': '_start_date'},
    {'1': '_end_date'},
    {'1': '_show_on_profile'},
    {'1': '_memo'},
  ],
};

/// Descriptor for `UpdateExamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateExamRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVFeGFtUmVxdWVzdBIXCgdleGFtX2lkGAEgASgJUgZleGFtSWQSFwoEbmFtZRgCIA'
    'EoCUgAUgRuYW1liAEBEiIKCnN0YXJ0X2RhdGUYAyABKAlIAVIJc3RhcnREYXRliAEBEh4KCGVu'
    'ZF9kYXRlGAQgASgJSAJSB2VuZERhdGWIAQESKwoPc2hvd19vbl9wcm9maWxlGAUgASgISANSDX'
    'Nob3dPblByb2ZpbGWIAQESFwoEbWVtbxgGIAEoCUgEUgRtZW1viAEBQgcKBV9uYW1lQg0KC19z'
    'dGFydF9kYXRlQgsKCV9lbmRfZGF0ZUISChBfc2hvd19vbl9wcm9maWxlQgcKBV9tZW1v');

@$core.Deprecated('Use updateExamResponseDescriptor instead')
const UpdateExamResponse$json = {
  '1': 'UpdateExamResponse',
  '2': [
    {
      '1': 'exam',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Exam',
      '10': 'exam'
    },
  ],
};

/// Descriptor for `UpdateExamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateExamResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVFeGFtUmVzcG9uc2USKgoEZXhhbRgBIAEoCzIWLnRva3VseS5zY2hvb2wudjEuRX'
    'hhbVIEZXhhbQ==');

@$core.Deprecated('Use deleteExamRequestDescriptor instead')
const DeleteExamRequest$json = {
  '1': 'DeleteExamRequest',
  '2': [
    {'1': 'exam_id', '3': 1, '4': 1, '5': 9, '10': 'examId'},
  ],
};

/// Descriptor for `DeleteExamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteExamRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVFeGFtUmVxdWVzdBIXCgdleGFtX2lkGAEgASgJUgZleGFtSWQ=');

@$core.Deprecated('Use deleteExamResponseDescriptor instead')
const DeleteExamResponse$json = {
  '1': 'DeleteExamResponse',
};

/// Descriptor for `DeleteExamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteExamResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVFeGFtUmVzcG9uc2U=');

@$core.Deprecated('Use putExamSubjectRequestDescriptor instead')
const PutExamSubjectRequest$json = {
  '1': 'PutExamSubjectRequest',
  '2': [
    {'1': 'exam_id', '3': 1, '4': 1, '5': 9, '10': 'examId'},
    {'1': 'exam_subject_id', '3': 2, '4': 1, '5': 9, '10': 'examSubjectId'},
    {'1': 'subject_id', '3': 3, '4': 1, '5': 9, '10': 'subjectId'},
    {'1': 'date', '3': 4, '4': 1, '5': 9, '10': 'date'},
    {'1': 'period', '3': 5, '4': 1, '5': 5, '10': 'period'},
    {'1': 'scope', '3': 6, '4': 1, '5': 9, '10': 'scope'},
  ],
};

/// Descriptor for `PutExamSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List putExamSubjectRequestDescriptor = $convert.base64Decode(
    'ChVQdXRFeGFtU3ViamVjdFJlcXVlc3QSFwoHZXhhbV9pZBgBIAEoCVIGZXhhbUlkEiYKD2V4YW'
    '1fc3ViamVjdF9pZBgCIAEoCVINZXhhbVN1YmplY3RJZBIdCgpzdWJqZWN0X2lkGAMgASgJUglz'
    'dWJqZWN0SWQSEgoEZGF0ZRgEIAEoCVIEZGF0ZRIWCgZwZXJpb2QYBSABKAVSBnBlcmlvZBIUCg'
    'VzY29wZRgGIAEoCVIFc2NvcGU=');

@$core.Deprecated('Use putExamSubjectResponseDescriptor instead')
const PutExamSubjectResponse$json = {
  '1': 'PutExamSubjectResponse',
  '2': [
    {
      '1': 'exam_subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ExamSubject',
      '10': 'examSubject'
    },
  ],
};

/// Descriptor for `PutExamSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List putExamSubjectResponseDescriptor =
    $convert.base64Decode(
        'ChZQdXRFeGFtU3ViamVjdFJlc3BvbnNlEkAKDGV4YW1fc3ViamVjdBgBIAEoCzIdLnRva3VseS'
        '5zY2hvb2wudjEuRXhhbVN1YmplY3RSC2V4YW1TdWJqZWN0');

@$core.Deprecated('Use deleteExamSubjectRequestDescriptor instead')
const DeleteExamSubjectRequest$json = {
  '1': 'DeleteExamSubjectRequest',
  '2': [
    {'1': 'exam_subject_id', '3': 1, '4': 1, '5': 9, '10': 'examSubjectId'},
  ],
};

/// Descriptor for `DeleteExamSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteExamSubjectRequestDescriptor =
    $convert.base64Decode(
        'ChhEZWxldGVFeGFtU3ViamVjdFJlcXVlc3QSJgoPZXhhbV9zdWJqZWN0X2lkGAEgASgJUg1leG'
        'FtU3ViamVjdElk');

@$core.Deprecated('Use deleteExamSubjectResponseDescriptor instead')
const DeleteExamSubjectResponse$json = {
  '1': 'DeleteExamSubjectResponse',
};

/// Descriptor for `DeleteExamSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteExamSubjectResponseDescriptor =
    $convert.base64Decode('ChlEZWxldGVFeGFtU3ViamVjdFJlc3BvbnNl');

@$core.Deprecated('Use setExamResultRequestDescriptor instead')
const SetExamResultRequest$json = {
  '1': 'SetExamResultRequest',
  '2': [
    {'1': 'exam_subject_id', '3': 1, '4': 1, '5': 9, '10': 'examSubjectId'},
    {
      '1': 'result',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ExamResult',
      '10': 'result'
    },
  ],
};

/// Descriptor for `SetExamResultRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setExamResultRequestDescriptor = $convert.base64Decode(
    'ChRTZXRFeGFtUmVzdWx0UmVxdWVzdBImCg9leGFtX3N1YmplY3RfaWQYASABKAlSDWV4YW1TdW'
    'JqZWN0SWQSNAoGcmVzdWx0GAIgASgLMhwudG9rdWx5LnNjaG9vbC52MS5FeGFtUmVzdWx0UgZy'
    'ZXN1bHQ=');

@$core.Deprecated('Use setExamResultResponseDescriptor instead')
const SetExamResultResponse$json = {
  '1': 'SetExamResultResponse',
  '2': [
    {
      '1': 'exam_subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.ExamSubject',
      '10': 'examSubject'
    },
  ],
};

/// Descriptor for `SetExamResultResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setExamResultResponseDescriptor = $convert.base64Decode(
    'ChVTZXRFeGFtUmVzdWx0UmVzcG9uc2USQAoMZXhhbV9zdWJqZWN0GAEgASgLMh0udG9rdWx5Ln'
    'NjaG9vbC52MS5FeGFtU3ViamVjdFILZXhhbVN1YmplY3Q=');

@$core.Deprecated('Use assignmentDescriptor instead')
const Assignment$json = {
  '1': 'Assignment',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'subject',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Subject',
      '10': 'subject'
    },
    {
      '1': 'due_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'dueAt'
    },
    {'1': 'done', '3': 5, '4': 1, '5': 8, '10': 'done'},
    {
      '1': 'done_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'doneAt'
    },
    {'1': 'memo', '3': 7, '4': 1, '5': 9, '10': 'memo'},
    {
      '1': 'urgency',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.AssignmentUrgency',
      '10': 'urgency'
    },
    {'1': 'remind', '3': 9, '4': 1, '5': 8, '10': 'remind'},
    {
      '1': 'timestamps',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Timestamps',
      '10': 'timestamps'
    },
  ],
};

/// Descriptor for `Assignment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignmentDescriptor = $convert.base64Decode(
    'CgpBc3NpZ25tZW50Eg4KAmlkGAEgASgJUgJpZBIUCgV0aXRsZRgCIAEoCVIFdGl0bGUSMwoHc3'
    'ViamVjdBgDIAEoCzIZLnRva3VseS5zY2hvb2wudjEuU3ViamVjdFIHc3ViamVjdBIxCgZkdWVf'
    'YXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgVkdWVBdBISCgRkb25lGAUgAS'
    'gIUgRkb25lEjMKB2RvbmVfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgZk'
    'b25lQXQSEgoEbWVtbxgHIAEoCVIEbWVtbxI9Cgd1cmdlbmN5GAggASgOMiMudG9rdWx5LnNjaG'
    '9vbC52MS5Bc3NpZ25tZW50VXJnZW5jeVIHdXJnZW5jeRIWCgZyZW1pbmQYCSABKAhSBnJlbWlu'
    'ZBI8Cgp0aW1lc3RhbXBzGAogASgLMhwudG9rdWx5LmNvbW1vbi52MS5UaW1lc3RhbXBzUgp0aW'
    '1lc3RhbXBz');

@$core.Deprecated('Use listAssignmentsRequestDescriptor instead')
const ListAssignmentsRequest$json = {
  '1': 'ListAssignmentsRequest',
  '2': [
    {
      '1': 'filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.AssignmentFilter',
      '10': 'filter'
    },
    {'1': 'subject_id', '3': 2, '4': 1, '5': 9, '10': 'subjectId'},
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListAssignmentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAssignmentsRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0QXNzaWdubWVudHNSZXF1ZXN0EjoKBmZpbHRlchgBIAEoDjIiLnRva3VseS5zY2hvb2'
    'wudjEuQXNzaWdubWVudEZpbHRlclIGZmlsdGVyEh0KCnN1YmplY3RfaWQYAiABKAlSCXN1Ympl'
    'Y3RJZBIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ'
    '==');

@$core.Deprecated('Use listAssignmentsResponseDescriptor instead')
const ListAssignmentsResponse$json = {
  '1': 'ListAssignmentsResponse',
  '2': [
    {
      '1': 'assignments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.school.v1.Assignment',
      '10': 'assignments'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'open_count', '3': 3, '4': 1, '5': 5, '10': 'openCount'},
    {'1': 'overdue_count', '3': 4, '4': 1, '5': 5, '10': 'overdueCount'},
  ],
};

/// Descriptor for `ListAssignmentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAssignmentsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0QXNzaWdubWVudHNSZXNwb25zZRI+Cgthc3NpZ25tZW50cxgBIAMoCzIcLnRva3VseS'
    '5zY2hvb2wudjEuQXNzaWdubWVudFILYXNzaWdubWVudHMSLgoEcGFnZRgCIAEoCzIaLnRva3Vs'
    'eS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USHQoKb3Blbl9jb3VudBgDIAEoBVIJb3BlbkNvdW'
    '50EiMKDW92ZXJkdWVfY291bnQYBCABKAVSDG92ZXJkdWVDb3VudA==');

@$core.Deprecated('Use createAssignmentRequestDescriptor instead')
const CreateAssignmentRequest$json = {
  '1': 'CreateAssignmentRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'subject_id', '3': 2, '4': 1, '5': 9, '10': 'subjectId'},
    {
      '1': 'due_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'dueAt'
    },
    {'1': 'memo', '3': 4, '4': 1, '5': 9, '10': 'memo'},
    {'1': 'remind', '3': 5, '4': 1, '5': 8, '9': 0, '10': 'remind', '17': true},
  ],
  '8': [
    {'1': '_remind'},
  ],
};

/// Descriptor for `CreateAssignmentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAssignmentRequestDescriptor = $convert.base64Decode(
    'ChdDcmVhdGVBc3NpZ25tZW50UmVxdWVzdBIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSHQoKc3Viam'
    'VjdF9pZBgCIAEoCVIJc3ViamVjdElkEjEKBmR1ZV9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1'
    'Zi5UaW1lc3RhbXBSBWR1ZUF0EhIKBG1lbW8YBCABKAlSBG1lbW8SGwoGcmVtaW5kGAUgASgISA'
    'BSBnJlbWluZIgBAUIJCgdfcmVtaW5k');

@$core.Deprecated('Use createAssignmentResponseDescriptor instead')
const CreateAssignmentResponse$json = {
  '1': 'CreateAssignmentResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `CreateAssignmentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAssignmentResponseDescriptor =
    $convert.base64Decode(
        'ChhDcmVhdGVBc3NpZ25tZW50UmVzcG9uc2USPAoKYXNzaWdubWVudBgBIAEoCzIcLnRva3VseS'
        '5zY2hvb2wudjEuQXNzaWdubWVudFIKYXNzaWdubWVudA==');

@$core.Deprecated('Use updateAssignmentRequestDescriptor instead')
const UpdateAssignmentRequest$json = {
  '1': 'UpdateAssignmentRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {
      '1': 'subject_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'subjectId',
      '17': true
    },
    {
      '1': 'due_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'dueAt'
    },
    {'1': 'memo', '3': 5, '4': 1, '5': 9, '9': 2, '10': 'memo', '17': true},
    {'1': 'done', '3': 6, '4': 1, '5': 8, '9': 3, '10': 'done', '17': true},
    {'1': 'remind', '3': 7, '4': 1, '5': 8, '9': 4, '10': 'remind', '17': true},
  ],
  '8': [
    {'1': '_title'},
    {'1': '_subject_id'},
    {'1': '_memo'},
    {'1': '_done'},
    {'1': '_remind'},
  ],
};

/// Descriptor for `UpdateAssignmentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAssignmentRequestDescriptor = $convert.base64Decode(
    'ChdVcGRhdGVBc3NpZ25tZW50UmVxdWVzdBIjCg1hc3NpZ25tZW50X2lkGAEgASgJUgxhc3NpZ2'
    '5tZW50SWQSGQoFdGl0bGUYAiABKAlIAFIFdGl0bGWIAQESIgoKc3ViamVjdF9pZBgDIAEoCUgB'
    'UglzdWJqZWN0SWSIAQESMQoGZHVlX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdG'
    'FtcFIFZHVlQXQSFwoEbWVtbxgFIAEoCUgCUgRtZW1viAEBEhcKBGRvbmUYBiABKAhIA1IEZG9u'
    'ZYgBARIbCgZyZW1pbmQYByABKAhIBFIGcmVtaW5kiAEBQggKBl90aXRsZUINCgtfc3ViamVjdF'
    '9pZEIHCgVfbWVtb0IHCgVfZG9uZUIJCgdfcmVtaW5k');

@$core.Deprecated('Use updateAssignmentResponseDescriptor instead')
const UpdateAssignmentResponse$json = {
  '1': 'UpdateAssignmentResponse',
  '2': [
    {
      '1': 'assignment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.Assignment',
      '10': 'assignment'
    },
  ],
};

/// Descriptor for `UpdateAssignmentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAssignmentResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVBc3NpZ25tZW50UmVzcG9uc2USPAoKYXNzaWdubWVudBgBIAEoCzIcLnRva3VseS'
        '5zY2hvb2wudjEuQXNzaWdubWVudFIKYXNzaWdubWVudA==');

@$core.Deprecated('Use deleteAssignmentRequestDescriptor instead')
const DeleteAssignmentRequest$json = {
  '1': 'DeleteAssignmentRequest',
  '2': [
    {'1': 'assignment_id', '3': 1, '4': 1, '5': 9, '10': 'assignmentId'},
  ],
};

/// Descriptor for `DeleteAssignmentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAssignmentRequestDescriptor =
    $convert.base64Decode(
        'ChdEZWxldGVBc3NpZ25tZW50UmVxdWVzdBIjCg1hc3NpZ25tZW50X2lkGAEgASgJUgxhc3NpZ2'
        '5tZW50SWQ=');

@$core.Deprecated('Use deleteAssignmentResponseDescriptor instead')
const DeleteAssignmentResponse$json = {
  '1': 'DeleteAssignmentResponse',
};

/// Descriptor for `DeleteAssignmentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAssignmentResponseDescriptor =
    $convert.base64Decode('ChhEZWxldGVBc3NpZ25tZW50UmVzcG9uc2U=');

@$core.Deprecated('Use schoolEventDescriptor instead')
const SchoolEvent$json = {
  '1': 'SchoolEvent',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '9': 0,
      '10': 'session'
    },
    {
      '1': 'friend_studying',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.FriendStudying',
      '9': 0,
      '10': 'friendStudying'
    },
    {
      '1': 'cheer',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyCheer',
      '9': 0,
      '10': 'cheer'
    },
    {
      '1': 'room_invitation',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '9': 0,
      '10': 'roomInvitation'
    },
    {
      '1': 'room_left',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomLeft',
      '9': 0,
      '10': 'roomLeft'
    },
    {
      '1': 'room_timer',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.TimerSnapshot',
      '9': 0,
      '10': 'roomTimer'
    },
    {
      '1': 'room_member_joined',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomMember',
      '9': 0,
      '10': 'roomMemberJoined'
    },
    {
      '1': 'room_member_left',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomMemberLeft',
      '9': 0,
      '10': 'roomMemberLeft'
    },
    {
      '1': 'room_member_updated',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomMember',
      '9': 0,
      '10': 'roomMemberUpdated'
    },
    {
      '1': 'room_reaction',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomReactionSent',
      '9': 0,
      '10': 'roomReaction'
    },
    {
      '1': 'room_updated',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyRoom',
      '9': 0,
      '10': 'roomUpdated'
    },
    {
      '1': 'room_closed',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.RoomClosed',
      '9': 0,
      '10': 'roomClosed'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `SchoolEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List schoolEventDescriptor = $convert.base64Decode(
    'CgtTY2hvb2xFdmVudBI6CgdzZXNzaW9uGAEgASgLMh4udG9rdWx5LnNjaG9vbC52MS5TdHVkeV'
    'Nlc3Npb25IAFIHc2Vzc2lvbhJLCg9mcmllbmRfc3R1ZHlpbmcYAiABKAsyIC50b2t1bHkuc2No'
    'b29sLnYxLkZyaWVuZFN0dWR5aW5nSABSDmZyaWVuZFN0dWR5aW5nEjQKBWNoZWVyGAMgASgLMh'
    'wudG9rdWx5LnNjaG9vbC52MS5TdHVkeUNoZWVySABSBWNoZWVyEkYKD3Jvb21faW52aXRhdGlv'
    'bhgEIAEoCzIbLnRva3VseS5zY2hvb2wudjEuU3R1ZHlSb29tSABSDnJvb21JbnZpdGF0aW9uEj'
    'kKCXJvb21fbGVmdBgFIAEoCzIaLnRva3VseS5zY2hvb2wudjEuUm9vbUxlZnRIAFIIcm9vbUxl'
    'ZnQSQAoKcm9vbV90aW1lchgKIAEoCzIfLnRva3VseS5zY2hvb2wudjEuVGltZXJTbmFwc2hvdE'
    'gAUglyb29tVGltZXISTAoScm9vbV9tZW1iZXJfam9pbmVkGAsgASgLMhwudG9rdWx5LnNjaG9v'
    'bC52MS5Sb29tTWVtYmVySABSEHJvb21NZW1iZXJKb2luZWQSTAoQcm9vbV9tZW1iZXJfbGVmdB'
    'gMIAEoCzIgLnRva3VseS5zY2hvb2wudjEuUm9vbU1lbWJlckxlZnRIAFIOcm9vbU1lbWJlckxl'
    'ZnQSTgoTcm9vbV9tZW1iZXJfdXBkYXRlZBgNIAEoCzIcLnRva3VseS5zY2hvb2wudjEuUm9vbU'
    '1lbWJlckgAUhFyb29tTWVtYmVyVXBkYXRlZBJJCg1yb29tX3JlYWN0aW9uGA4gASgLMiIudG9r'
    'dWx5LnNjaG9vbC52MS5Sb29tUmVhY3Rpb25TZW50SABSDHJvb21SZWFjdGlvbhJACgxyb29tX3'
    'VwZGF0ZWQYDyABKAsyGy50b2t1bHkuc2Nob29sLnYxLlN0dWR5Um9vbUgAUgtyb29tVXBkYXRl'
    'ZBI/Cgtyb29tX2Nsb3NlZBgQIAEoCzIcLnRva3VseS5zY2hvb2wudjEuUm9vbUNsb3NlZEgAUg'
    'pyb29tQ2xvc2VkQgcKBWV2ZW50');

@$core.Deprecated('Use friendStudyingDescriptor instead')
const FriendStudying$json = {
  '1': 'FriendStudying',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'studying', '3': 2, '4': 1, '5': 8, '10': 'studying'},
    {
      '1': 'friend',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudyingFriend',
      '10': 'friend'
    },
  ],
};

/// Descriptor for `FriendStudying`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendStudyingDescriptor = $convert.base64Decode(
    'Cg5GcmllbmRTdHVkeWluZxIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSGgoIc3R1ZHlpbmcYAi'
    'ABKAhSCHN0dWR5aW5nEjgKBmZyaWVuZBgDIAEoCzIgLnRva3VseS5zY2hvb2wudjEuU3R1ZHlp'
    'bmdGcmllbmRSBmZyaWVuZA==');

@$core.Deprecated('Use roomLeftDescriptor instead')
const RoomLeft$json = {
  '1': 'RoomLeft',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomLeaveReason',
      '10': 'reason'
    },
    {
      '1': 'session',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.school.v1.StudySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `RoomLeft`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roomLeftDescriptor = $convert.base64Decode(
    'CghSb29tTGVmdBIXCgdyb29tX2lkGAEgASgJUgZyb29tSWQSOQoGcmVhc29uGAIgASgOMiEudG'
    '9rdWx5LnNjaG9vbC52MS5Sb29tTGVhdmVSZWFzb25SBnJlYXNvbhI4CgdzZXNzaW9uGAMgASgL'
    'Mh4udG9rdWx5LnNjaG9vbC52MS5TdHVkeVNlc3Npb25SB3Nlc3Npb24=');

@$core.Deprecated('Use roomMemberLeftDescriptor instead')
const RoomMemberLeft$json = {
  '1': 'RoomMemberLeft',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomLeaveReason',
      '10': 'reason'
    },
    {'1': 'member_count', '3': 3, '4': 1, '5': 5, '10': 'memberCount'},
  ],
};

/// Descriptor for `RoomMemberLeft`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roomMemberLeftDescriptor = $convert.base64Decode(
    'Cg5Sb29tTWVtYmVyTGVmdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSOQoGcmVhc29uGAIgAS'
    'gOMiEudG9rdWx5LnNjaG9vbC52MS5Sb29tTGVhdmVSZWFzb25SBnJlYXNvbhIhCgxtZW1iZXJf'
    'Y291bnQYAyABKAVSC21lbWJlckNvdW50');

@$core.Deprecated('Use roomReactionSentDescriptor instead')
const RoomReactionSent$json = {
  '1': 'RoomReactionSent',
  '2': [
    {
      '1': 'from',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {
      '1': 'reaction',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomReaction',
      '10': 'reaction'
    },
    {'1': 'to_user_id', '3': 3, '4': 1, '5': 9, '10': 'toUserId'},
  ],
};

/// Descriptor for `RoomReactionSent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roomReactionSentDescriptor = $convert.base64Decode(
    'ChBSb29tUmVhY3Rpb25TZW50EjEKBGZyb20YASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZX'
    'JTdW1tYXJ5UgRmcm9tEjoKCHJlYWN0aW9uGAIgASgOMh4udG9rdWx5LnNjaG9vbC52MS5Sb29t'
    'UmVhY3Rpb25SCHJlYWN0aW9uEhwKCnRvX3VzZXJfaWQYAyABKAlSCHRvVXNlcklk');

@$core.Deprecated('Use roomClosedDescriptor instead')
const RoomClosed$json = {
  '1': 'RoomClosed',
  '2': [
    {'1': 'room_id', '3': 1, '4': 1, '5': 9, '10': 'roomId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.school.v1.RoomCloseReason',
      '10': 'reason'
    },
  ],
};

/// Descriptor for `RoomClosed`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roomClosedDescriptor = $convert.base64Decode(
    'CgpSb29tQ2xvc2VkEhcKB3Jvb21faWQYASABKAlSBnJvb21JZBI5CgZyZWFzb24YAiABKA4yIS'
    '50b2t1bHkuc2Nob29sLnYxLlJvb21DbG9zZVJlYXNvblIGcmVhc29u');

const $core.Map<$core.String, $core.dynamic> SchoolServiceBase$json = {
  '1': 'SchoolService',
  '2': [
    {
      '1': 'GetSchoolSettings',
      '2': '.tokuly.school.v1.GetSchoolSettingsRequest',
      '3': '.tokuly.school.v1.GetSchoolSettingsResponse'
    },
    {
      '1': 'UpdateSchoolSettings',
      '2': '.tokuly.school.v1.UpdateSchoolSettingsRequest',
      '3': '.tokuly.school.v1.UpdateSchoolSettingsResponse'
    },
  ],
};

@$core.Deprecated('Use schoolServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SchoolServiceBase$messageJson = {
  '.tokuly.school.v1.GetSchoolSettingsRequest': GetSchoolSettingsRequest$json,
  '.tokuly.school.v1.GetSchoolSettingsResponse': GetSchoolSettingsResponse$json,
  '.tokuly.school.v1.SchoolSettings': SchoolSettings$json,
  '.tokuly.school.v1.PomodoroConfig': PomodoroConfig$json,
  '.tokuly.school.v1.UpdateSchoolSettingsRequest':
      UpdateSchoolSettingsRequest$json,
  '.tokuly.school.v1.UpdateSchoolSettingsResponse':
      UpdateSchoolSettingsResponse$json,
};

/// Descriptor for `SchoolService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List schoolServiceDescriptor = $convert.base64Decode(
    'Cg1TY2hvb2xTZXJ2aWNlEmwKEUdldFNjaG9vbFNldHRpbmdzEioudG9rdWx5LnNjaG9vbC52MS'
    '5HZXRTY2hvb2xTZXR0aW5nc1JlcXVlc3QaKy50b2t1bHkuc2Nob29sLnYxLkdldFNjaG9vbFNl'
    'dHRpbmdzUmVzcG9uc2USdQoUVXBkYXRlU2Nob29sU2V0dGluZ3MSLS50b2t1bHkuc2Nob29sLn'
    'YxLlVwZGF0ZVNjaG9vbFNldHRpbmdzUmVxdWVzdBouLnRva3VseS5zY2hvb2wudjEuVXBkYXRl'
    'U2Nob29sU2V0dGluZ3NSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> TimetableServiceBase$json = {
  '1': 'TimetableService',
  '2': [
    {
      '1': 'ListLayoutPresets',
      '2': '.tokuly.school.v1.ListLayoutPresetsRequest',
      '3': '.tokuly.school.v1.ListLayoutPresetsResponse'
    },
    {
      '1': 'ListSubjects',
      '2': '.tokuly.school.v1.ListSubjectsRequest',
      '3': '.tokuly.school.v1.ListSubjectsResponse'
    },
    {
      '1': 'CreateSubject',
      '2': '.tokuly.school.v1.CreateSubjectRequest',
      '3': '.tokuly.school.v1.CreateSubjectResponse'
    },
    {
      '1': 'UpdateSubject',
      '2': '.tokuly.school.v1.UpdateSubjectRequest',
      '3': '.tokuly.school.v1.UpdateSubjectResponse'
    },
    {
      '1': 'DeleteSubject',
      '2': '.tokuly.school.v1.DeleteSubjectRequest',
      '3': '.tokuly.school.v1.DeleteSubjectResponse'
    },
    {
      '1': 'ListTerms',
      '2': '.tokuly.school.v1.ListTermsRequest',
      '3': '.tokuly.school.v1.ListTermsResponse'
    },
    {
      '1': 'GetTerm',
      '2': '.tokuly.school.v1.GetTermRequest',
      '3': '.tokuly.school.v1.GetTermResponse'
    },
    {
      '1': 'CreateTerm',
      '2': '.tokuly.school.v1.CreateTermRequest',
      '3': '.tokuly.school.v1.CreateTermResponse'
    },
    {
      '1': 'UpdateTerm',
      '2': '.tokuly.school.v1.UpdateTermRequest',
      '3': '.tokuly.school.v1.UpdateTermResponse'
    },
    {
      '1': 'DeleteTerm',
      '2': '.tokuly.school.v1.DeleteTermRequest',
      '3': '.tokuly.school.v1.DeleteTermResponse'
    },
    {
      '1': 'PutTimetableEntries',
      '2': '.tokuly.school.v1.PutTimetableEntriesRequest',
      '3': '.tokuly.school.v1.PutTimetableEntriesResponse'
    },
    {
      '1': 'DeleteTimetableEntries',
      '2': '.tokuly.school.v1.DeleteTimetableEntriesRequest',
      '3': '.tokuly.school.v1.DeleteTimetableEntriesResponse'
    },
    {
      '1': 'CreateTimetableChange',
      '2': '.tokuly.school.v1.CreateTimetableChangeRequest',
      '3': '.tokuly.school.v1.CreateTimetableChangeResponse'
    },
    {
      '1': 'DeleteTimetableChange',
      '2': '.tokuly.school.v1.DeleteTimetableChangeRequest',
      '3': '.tokuly.school.v1.DeleteTimetableChangeResponse'
    },
    {
      '1': 'CreateDayOverride',
      '2': '.tokuly.school.v1.CreateDayOverrideRequest',
      '3': '.tokuly.school.v1.CreateDayOverrideResponse'
    },
    {
      '1': 'DeleteDayOverride',
      '2': '.tokuly.school.v1.DeleteDayOverrideRequest',
      '3': '.tokuly.school.v1.DeleteDayOverrideResponse'
    },
    {
      '1': 'GetDay',
      '2': '.tokuly.school.v1.GetDayRequest',
      '3': '.tokuly.school.v1.GetDayResponse'
    },
    {
      '1': 'ListDays',
      '2': '.tokuly.school.v1.ListDaysRequest',
      '3': '.tokuly.school.v1.ListDaysResponse'
    },
    {
      '1': 'GetNow',
      '2': '.tokuly.school.v1.GetNowRequest',
      '3': '.tokuly.school.v1.GetNowResponse'
    },
    {
      '1': 'ListFriendTimetables',
      '2': '.tokuly.school.v1.ListFriendTimetablesRequest',
      '3': '.tokuly.school.v1.ListFriendTimetablesResponse'
    },
    {
      '1': 'GetFriendTimetable',
      '2': '.tokuly.school.v1.GetFriendTimetableRequest',
      '3': '.tokuly.school.v1.GetFriendTimetableResponse'
    },
    {
      '1': 'CopyFriendTimetable',
      '2': '.tokuly.school.v1.CopyFriendTimetableRequest',
      '3': '.tokuly.school.v1.CopyFriendTimetableResponse'
    },
    {
      '1': 'FindCommonFreePeriods',
      '2': '.tokuly.school.v1.FindCommonFreePeriodsRequest',
      '3': '.tokuly.school.v1.FindCommonFreePeriodsResponse'
    },
  ],
};

@$core.Deprecated('Use timetableServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    TimetableServiceBase$messageJson = {
  '.tokuly.school.v1.ListLayoutPresetsRequest': ListLayoutPresetsRequest$json,
  '.tokuly.school.v1.ListLayoutPresetsResponse': ListLayoutPresetsResponse$json,
  '.tokuly.school.v1.LayoutPresetInfo': LayoutPresetInfo$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.school.v1.PeriodLayout': PeriodLayout$json,
  '.tokuly.school.v1.Period': Period$json,
  '.tokuly.school.v1.ListSubjectsRequest': ListSubjectsRequest$json,
  '.tokuly.school.v1.ListSubjectsResponse': ListSubjectsResponse$json,
  '.tokuly.school.v1.Subject': Subject$json,
  '.tokuly.common.v1.Timestamps': $0.Timestamps$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.school.v1.CreateSubjectRequest': CreateSubjectRequest$json,
  '.tokuly.school.v1.CreateSubjectResponse': CreateSubjectResponse$json,
  '.tokuly.school.v1.UpdateSubjectRequest': UpdateSubjectRequest$json,
  '.tokuly.school.v1.UpdateSubjectResponse': UpdateSubjectResponse$json,
  '.tokuly.school.v1.DeleteSubjectRequest': DeleteSubjectRequest$json,
  '.tokuly.school.v1.DeleteSubjectResponse': DeleteSubjectResponse$json,
  '.tokuly.school.v1.ListTermsRequest': ListTermsRequest$json,
  '.tokuly.school.v1.ListTermsResponse': ListTermsResponse$json,
  '.tokuly.school.v1.Term': Term$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.school.v1.GetTermRequest': GetTermRequest$json,
  '.tokuly.school.v1.GetTermResponse': GetTermResponse$json,
  '.tokuly.school.v1.TimetableEntry': TimetableEntry$json,
  '.tokuly.school.v1.TimetableChange': TimetableChange$json,
  '.tokuly.school.v1.DayOverride': DayOverride$json,
  '.tokuly.school.v1.CreateTermRequest': CreateTermRequest$json,
  '.tokuly.school.v1.CreateTermResponse': CreateTermResponse$json,
  '.tokuly.school.v1.UpdateTermRequest': UpdateTermRequest$json,
  '.tokuly.school.v1.UserIdList': UserIdList$json,
  '.tokuly.school.v1.UpdateTermResponse': UpdateTermResponse$json,
  '.tokuly.school.v1.DeleteTermRequest': DeleteTermRequest$json,
  '.tokuly.school.v1.DeleteTermResponse': DeleteTermResponse$json,
  '.tokuly.school.v1.PutTimetableEntriesRequest':
      PutTimetableEntriesRequest$json,
  '.tokuly.school.v1.TimetableEntryInput': TimetableEntryInput$json,
  '.tokuly.school.v1.PutTimetableEntriesResponse':
      PutTimetableEntriesResponse$json,
  '.tokuly.school.v1.DeleteTimetableEntriesRequest':
      DeleteTimetableEntriesRequest$json,
  '.tokuly.school.v1.DeleteTimetableEntriesResponse':
      DeleteTimetableEntriesResponse$json,
  '.tokuly.school.v1.CreateTimetableChangeRequest':
      CreateTimetableChangeRequest$json,
  '.tokuly.school.v1.CreateTimetableChangeResponse':
      CreateTimetableChangeResponse$json,
  '.tokuly.school.v1.DeleteTimetableChangeRequest':
      DeleteTimetableChangeRequest$json,
  '.tokuly.school.v1.DeleteTimetableChangeResponse':
      DeleteTimetableChangeResponse$json,
  '.tokuly.school.v1.CreateDayOverrideRequest': CreateDayOverrideRequest$json,
  '.tokuly.school.v1.CreateDayOverrideResponse': CreateDayOverrideResponse$json,
  '.tokuly.school.v1.DeleteDayOverrideRequest': DeleteDayOverrideRequest$json,
  '.tokuly.school.v1.DeleteDayOverrideResponse': DeleteDayOverrideResponse$json,
  '.tokuly.school.v1.GetDayRequest': GetDayRequest$json,
  '.tokuly.school.v1.GetDayResponse': GetDayResponse$json,
  '.tokuly.school.v1.TimetableDay': TimetableDay$json,
  '.tokuly.school.v1.ScheduledClass': ScheduledClass$json,
  '.tokuly.school.v1.ListDaysRequest': ListDaysRequest$json,
  '.tokuly.school.v1.ListDaysResponse': ListDaysResponse$json,
  '.tokuly.school.v1.GetNowRequest': GetNowRequest$json,
  '.tokuly.school.v1.GetNowResponse': GetNowResponse$json,
  '.tokuly.school.v1.ClassNow': ClassNow$json,
  '.tokuly.school.v1.ListFriendTimetablesRequest':
      ListFriendTimetablesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.school.v1.ListFriendTimetablesResponse':
      ListFriendTimetablesResponse$json,
  '.tokuly.school.v1.FriendTimetable': FriendTimetable$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.school.v1.GetFriendTimetableRequest': GetFriendTimetableRequest$json,
  '.tokuly.school.v1.GetFriendTimetableResponse':
      GetFriendTimetableResponse$json,
  '.tokuly.school.v1.CopyFriendTimetableRequest':
      CopyFriendTimetableRequest$json,
  '.tokuly.school.v1.CopyFriendTimetableResponse':
      CopyFriendTimetableResponse$json,
  '.tokuly.school.v1.FindCommonFreePeriodsRequest':
      FindCommonFreePeriodsRequest$json,
  '.tokuly.school.v1.FindCommonFreePeriodsResponse':
      FindCommonFreePeriodsResponse$json,
  '.tokuly.school.v1.FreePeriod': FreePeriod$json,
};

/// Descriptor for `TimetableService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List timetableServiceDescriptor = $convert.base64Decode(
    'ChBUaW1ldGFibGVTZXJ2aWNlEmwKEUxpc3RMYXlvdXRQcmVzZXRzEioudG9rdWx5LnNjaG9vbC'
    '52MS5MaXN0TGF5b3V0UHJlc2V0c1JlcXVlc3QaKy50b2t1bHkuc2Nob29sLnYxLkxpc3RMYXlv'
    'dXRQcmVzZXRzUmVzcG9uc2USXQoMTGlzdFN1YmplY3RzEiUudG9rdWx5LnNjaG9vbC52MS5MaX'
    'N0U3ViamVjdHNSZXF1ZXN0GiYudG9rdWx5LnNjaG9vbC52MS5MaXN0U3ViamVjdHNSZXNwb25z'
    'ZRJgCg1DcmVhdGVTdWJqZWN0EiYudG9rdWx5LnNjaG9vbC52MS5DcmVhdGVTdWJqZWN0UmVxdW'
    'VzdBonLnRva3VseS5zY2hvb2wudjEuQ3JlYXRlU3ViamVjdFJlc3BvbnNlEmAKDVVwZGF0ZVN1'
    'YmplY3QSJi50b2t1bHkuc2Nob29sLnYxLlVwZGF0ZVN1YmplY3RSZXF1ZXN0GicudG9rdWx5Ln'
    'NjaG9vbC52MS5VcGRhdGVTdWJqZWN0UmVzcG9uc2USYAoNRGVsZXRlU3ViamVjdBImLnRva3Vs'
    'eS5zY2hvb2wudjEuRGVsZXRlU3ViamVjdFJlcXVlc3QaJy50b2t1bHkuc2Nob29sLnYxLkRlbG'
    'V0ZVN1YmplY3RSZXNwb25zZRJUCglMaXN0VGVybXMSIi50b2t1bHkuc2Nob29sLnYxLkxpc3RU'
    'ZXJtc1JlcXVlc3QaIy50b2t1bHkuc2Nob29sLnYxLkxpc3RUZXJtc1Jlc3BvbnNlEk4KB0dldF'
    'Rlcm0SIC50b2t1bHkuc2Nob29sLnYxLkdldFRlcm1SZXF1ZXN0GiEudG9rdWx5LnNjaG9vbC52'
    'MS5HZXRUZXJtUmVzcG9uc2USVwoKQ3JlYXRlVGVybRIjLnRva3VseS5zY2hvb2wudjEuQ3JlYX'
    'RlVGVybVJlcXVlc3QaJC50b2t1bHkuc2Nob29sLnYxLkNyZWF0ZVRlcm1SZXNwb25zZRJXCgpV'
    'cGRhdGVUZXJtEiMudG9rdWx5LnNjaG9vbC52MS5VcGRhdGVUZXJtUmVxdWVzdBokLnRva3VseS'
    '5zY2hvb2wudjEuVXBkYXRlVGVybVJlc3BvbnNlElcKCkRlbGV0ZVRlcm0SIy50b2t1bHkuc2No'
    'b29sLnYxLkRlbGV0ZVRlcm1SZXF1ZXN0GiQudG9rdWx5LnNjaG9vbC52MS5EZWxldGVUZXJtUm'
    'VzcG9uc2UScgoTUHV0VGltZXRhYmxlRW50cmllcxIsLnRva3VseS5zY2hvb2wudjEuUHV0VGlt'
    'ZXRhYmxlRW50cmllc1JlcXVlc3QaLS50b2t1bHkuc2Nob29sLnYxLlB1dFRpbWV0YWJsZUVudH'
    'JpZXNSZXNwb25zZRJ7ChZEZWxldGVUaW1ldGFibGVFbnRyaWVzEi8udG9rdWx5LnNjaG9vbC52'
    'MS5EZWxldGVUaW1ldGFibGVFbnRyaWVzUmVxdWVzdBowLnRva3VseS5zY2hvb2wudjEuRGVsZX'
    'RlVGltZXRhYmxlRW50cmllc1Jlc3BvbnNlEngKFUNyZWF0ZVRpbWV0YWJsZUNoYW5nZRIuLnRv'
    'a3VseS5zY2hvb2wudjEuQ3JlYXRlVGltZXRhYmxlQ2hhbmdlUmVxdWVzdBovLnRva3VseS5zY2'
    'hvb2wudjEuQ3JlYXRlVGltZXRhYmxlQ2hhbmdlUmVzcG9uc2USeAoVRGVsZXRlVGltZXRhYmxl'
    'Q2hhbmdlEi4udG9rdWx5LnNjaG9vbC52MS5EZWxldGVUaW1ldGFibGVDaGFuZ2VSZXF1ZXN0Gi'
    '8udG9rdWx5LnNjaG9vbC52MS5EZWxldGVUaW1ldGFibGVDaGFuZ2VSZXNwb25zZRJsChFDcmVh'
    'dGVEYXlPdmVycmlkZRIqLnRva3VseS5zY2hvb2wudjEuQ3JlYXRlRGF5T3ZlcnJpZGVSZXF1ZX'
    'N0GisudG9rdWx5LnNjaG9vbC52MS5DcmVhdGVEYXlPdmVycmlkZVJlc3BvbnNlEmwKEURlbGV0'
    'ZURheU92ZXJyaWRlEioudG9rdWx5LnNjaG9vbC52MS5EZWxldGVEYXlPdmVycmlkZVJlcXVlc3'
    'QaKy50b2t1bHkuc2Nob29sLnYxLkRlbGV0ZURheU92ZXJyaWRlUmVzcG9uc2USSwoGR2V0RGF5'
    'Eh8udG9rdWx5LnNjaG9vbC52MS5HZXREYXlSZXF1ZXN0GiAudG9rdWx5LnNjaG9vbC52MS5HZX'
    'REYXlSZXNwb25zZRJRCghMaXN0RGF5cxIhLnRva3VseS5zY2hvb2wudjEuTGlzdERheXNSZXF1'
    'ZXN0GiIudG9rdWx5LnNjaG9vbC52MS5MaXN0RGF5c1Jlc3BvbnNlEksKBkdldE5vdxIfLnRva3'
    'VseS5zY2hvb2wudjEuR2V0Tm93UmVxdWVzdBogLnRva3VseS5zY2hvb2wudjEuR2V0Tm93UmVz'
    'cG9uc2USdQoUTGlzdEZyaWVuZFRpbWV0YWJsZXMSLS50b2t1bHkuc2Nob29sLnYxLkxpc3RGcm'
    'llbmRUaW1ldGFibGVzUmVxdWVzdBouLnRva3VseS5zY2hvb2wudjEuTGlzdEZyaWVuZFRpbWV0'
    'YWJsZXNSZXNwb25zZRJvChJHZXRGcmllbmRUaW1ldGFibGUSKy50b2t1bHkuc2Nob29sLnYxLk'
    'dldEZyaWVuZFRpbWV0YWJsZVJlcXVlc3QaLC50b2t1bHkuc2Nob29sLnYxLkdldEZyaWVuZFRp'
    'bWV0YWJsZVJlc3BvbnNlEnIKE0NvcHlGcmllbmRUaW1ldGFibGUSLC50b2t1bHkuc2Nob29sLn'
    'YxLkNvcHlGcmllbmRUaW1ldGFibGVSZXF1ZXN0Gi0udG9rdWx5LnNjaG9vbC52MS5Db3B5RnJp'
    'ZW5kVGltZXRhYmxlUmVzcG9uc2USeAoVRmluZENvbW1vbkZyZWVQZXJpb2RzEi4udG9rdWx5Ln'
    'NjaG9vbC52MS5GaW5kQ29tbW9uRnJlZVBlcmlvZHNSZXF1ZXN0Gi8udG9rdWx5LnNjaG9vbC52'
    'MS5GaW5kQ29tbW9uRnJlZVBlcmlvZHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> StudyServiceBase$json = {
  '1': 'StudyService',
  '2': [
    {
      '1': 'StartStudySession',
      '2': '.tokuly.school.v1.StartStudySessionRequest',
      '3': '.tokuly.school.v1.StartStudySessionResponse'
    },
    {
      '1': 'PauseStudySession',
      '2': '.tokuly.school.v1.PauseStudySessionRequest',
      '3': '.tokuly.school.v1.PauseStudySessionResponse'
    },
    {
      '1': 'ResumeStudySession',
      '2': '.tokuly.school.v1.ResumeStudySessionRequest',
      '3': '.tokuly.school.v1.ResumeStudySessionResponse'
    },
    {
      '1': 'StopStudySession',
      '2': '.tokuly.school.v1.StopStudySessionRequest',
      '3': '.tokuly.school.v1.StopStudySessionResponse'
    },
    {
      '1': 'HeartbeatStudySession',
      '2': '.tokuly.school.v1.HeartbeatStudySessionRequest',
      '3': '.tokuly.school.v1.HeartbeatStudySessionResponse'
    },
    {
      '1': 'SkipStudyPhase',
      '2': '.tokuly.school.v1.SkipStudyPhaseRequest',
      '3': '.tokuly.school.v1.SkipStudyPhaseResponse'
    },
    {
      '1': 'GetCurrentStudySession',
      '2': '.tokuly.school.v1.GetCurrentStudySessionRequest',
      '3': '.tokuly.school.v1.GetCurrentStudySessionResponse'
    },
    {
      '1': 'LogStudySession',
      '2': '.tokuly.school.v1.LogStudySessionRequest',
      '3': '.tokuly.school.v1.LogStudySessionResponse'
    },
    {
      '1': 'UpdateStudySession',
      '2': '.tokuly.school.v1.UpdateStudySessionRequest',
      '3': '.tokuly.school.v1.UpdateStudySessionResponse'
    },
    {
      '1': 'DeleteStudySession',
      '2': '.tokuly.school.v1.DeleteStudySessionRequest',
      '3': '.tokuly.school.v1.DeleteStudySessionResponse'
    },
    {
      '1': 'ListStudySessions',
      '2': '.tokuly.school.v1.ListStudySessionsRequest',
      '3': '.tokuly.school.v1.ListStudySessionsResponse'
    },
    {
      '1': 'GetStudySummary',
      '2': '.tokuly.school.v1.GetStudySummaryRequest',
      '3': '.tokuly.school.v1.GetStudySummaryResponse'
    },
    {
      '1': 'GetStudyProgress',
      '2': '.tokuly.school.v1.GetStudyProgressRequest',
      '3': '.tokuly.school.v1.GetStudyProgressResponse'
    },
    {
      '1': 'GetStudyHeatmap',
      '2': '.tokuly.school.v1.GetStudyHeatmapRequest',
      '3': '.tokuly.school.v1.GetStudyHeatmapResponse'
    },
    {
      '1': 'ListStudyingFriends',
      '2': '.tokuly.school.v1.ListStudyingFriendsRequest',
      '3': '.tokuly.school.v1.ListStudyingFriendsResponse'
    },
    {
      '1': 'GetStudyRanking',
      '2': '.tokuly.school.v1.GetStudyRankingRequest',
      '3': '.tokuly.school.v1.GetStudyRankingResponse'
    },
    {
      '1': 'CheerStudy',
      '2': '.tokuly.school.v1.CheerStudyRequest',
      '3': '.tokuly.school.v1.CheerStudyResponse'
    },
    {
      '1': 'ListStudyCheers',
      '2': '.tokuly.school.v1.ListStudyCheersRequest',
      '3': '.tokuly.school.v1.ListStudyCheersResponse'
    },
  ],
};

@$core.Deprecated('Use studyServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StudyServiceBase$messageJson = {
  '.tokuly.school.v1.StartStudySessionRequest': StartStudySessionRequest$json,
  '.tokuly.school.v1.PomodoroConfig': PomodoroConfig$json,
  '.tokuly.school.v1.StartStudySessionResponse': StartStudySessionResponse$json,
  '.tokuly.school.v1.StudySession': StudySession$json,
  '.tokuly.school.v1.Subject': Subject$json,
  '.tokuly.common.v1.Timestamps': $0.Timestamps$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.school.v1.TimerSnapshot': TimerSnapshot$json,
  '.tokuly.school.v1.PauseStudySessionRequest': PauseStudySessionRequest$json,
  '.tokuly.school.v1.PauseStudySessionResponse': PauseStudySessionResponse$json,
  '.tokuly.school.v1.ResumeStudySessionRequest': ResumeStudySessionRequest$json,
  '.tokuly.school.v1.ResumeStudySessionResponse':
      ResumeStudySessionResponse$json,
  '.tokuly.school.v1.StopStudySessionRequest': StopStudySessionRequest$json,
  '.tokuly.school.v1.StopStudySessionResponse': StopStudySessionResponse$json,
  '.tokuly.school.v1.StudyProgress': StudyProgress$json,
  '.tokuly.school.v1.HeartbeatStudySessionRequest':
      HeartbeatStudySessionRequest$json,
  '.tokuly.school.v1.HeartbeatStudySessionResponse':
      HeartbeatStudySessionResponse$json,
  '.tokuly.school.v1.SkipStudyPhaseRequest': SkipStudyPhaseRequest$json,
  '.tokuly.school.v1.SkipStudyPhaseResponse': SkipStudyPhaseResponse$json,
  '.tokuly.school.v1.GetCurrentStudySessionRequest':
      GetCurrentStudySessionRequest$json,
  '.tokuly.school.v1.GetCurrentStudySessionResponse':
      GetCurrentStudySessionResponse$json,
  '.tokuly.school.v1.LogStudySessionRequest': LogStudySessionRequest$json,
  '.tokuly.school.v1.LogStudySessionResponse': LogStudySessionResponse$json,
  '.tokuly.school.v1.UpdateStudySessionRequest': UpdateStudySessionRequest$json,
  '.tokuly.school.v1.UpdateStudySessionResponse':
      UpdateStudySessionResponse$json,
  '.tokuly.school.v1.DeleteStudySessionRequest': DeleteStudySessionRequest$json,
  '.tokuly.school.v1.DeleteStudySessionResponse':
      DeleteStudySessionResponse$json,
  '.tokuly.school.v1.ListStudySessionsRequest': ListStudySessionsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.school.v1.ListStudySessionsResponse': ListStudySessionsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.school.v1.GetStudySummaryRequest': GetStudySummaryRequest$json,
  '.tokuly.school.v1.GetStudySummaryResponse': GetStudySummaryResponse$json,
  '.tokuly.school.v1.DayTotal': DayTotal$json,
  '.tokuly.school.v1.SubjectTotal': SubjectTotal$json,
  '.tokuly.school.v1.GetStudyProgressRequest': GetStudyProgressRequest$json,
  '.tokuly.school.v1.GetStudyProgressResponse': GetStudyProgressResponse$json,
  '.tokuly.school.v1.GetStudyHeatmapRequest': GetStudyHeatmapRequest$json,
  '.tokuly.school.v1.GetStudyHeatmapResponse': GetStudyHeatmapResponse$json,
  '.tokuly.school.v1.ListStudyingFriendsRequest':
      ListStudyingFriendsRequest$json,
  '.tokuly.school.v1.ListStudyingFriendsResponse':
      ListStudyingFriendsResponse$json,
  '.tokuly.school.v1.StudyingFriend': StudyingFriend$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.school.v1.SubjectLabel': SubjectLabel$json,
  '.tokuly.school.v1.GetStudyRankingRequest': GetStudyRankingRequest$json,
  '.tokuly.school.v1.GetStudyRankingResponse': GetStudyRankingResponse$json,
  '.tokuly.school.v1.RankingEntry': RankingEntry$json,
  '.tokuly.school.v1.CheerStudyRequest': CheerStudyRequest$json,
  '.tokuly.school.v1.CheerStudyResponse': CheerStudyResponse$json,
  '.tokuly.school.v1.StudyCheer': StudyCheer$json,
  '.tokuly.school.v1.ListStudyCheersRequest': ListStudyCheersRequest$json,
  '.tokuly.school.v1.ListStudyCheersResponse': ListStudyCheersResponse$json,
};

/// Descriptor for `StudyService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List studyServiceDescriptor = $convert.base64Decode(
    'CgxTdHVkeVNlcnZpY2USbAoRU3RhcnRTdHVkeVNlc3Npb24SKi50b2t1bHkuc2Nob29sLnYxLl'
    'N0YXJ0U3R1ZHlTZXNzaW9uUmVxdWVzdBorLnRva3VseS5zY2hvb2wudjEuU3RhcnRTdHVkeVNl'
    'c3Npb25SZXNwb25zZRJsChFQYXVzZVN0dWR5U2Vzc2lvbhIqLnRva3VseS5zY2hvb2wudjEuUG'
    'F1c2VTdHVkeVNlc3Npb25SZXF1ZXN0GisudG9rdWx5LnNjaG9vbC52MS5QYXVzZVN0dWR5U2Vz'
    'c2lvblJlc3BvbnNlEm8KElJlc3VtZVN0dWR5U2Vzc2lvbhIrLnRva3VseS5zY2hvb2wudjEuUm'
    'VzdW1lU3R1ZHlTZXNzaW9uUmVxdWVzdBosLnRva3VseS5zY2hvb2wudjEuUmVzdW1lU3R1ZHlT'
    'ZXNzaW9uUmVzcG9uc2USaQoQU3RvcFN0dWR5U2Vzc2lvbhIpLnRva3VseS5zY2hvb2wudjEuU3'
    'RvcFN0dWR5U2Vzc2lvblJlcXVlc3QaKi50b2t1bHkuc2Nob29sLnYxLlN0b3BTdHVkeVNlc3Np'
    'b25SZXNwb25zZRJ4ChVIZWFydGJlYXRTdHVkeVNlc3Npb24SLi50b2t1bHkuc2Nob29sLnYxLk'
    'hlYXJ0YmVhdFN0dWR5U2Vzc2lvblJlcXVlc3QaLy50b2t1bHkuc2Nob29sLnYxLkhlYXJ0YmVh'
    'dFN0dWR5U2Vzc2lvblJlc3BvbnNlEmMKDlNraXBTdHVkeVBoYXNlEicudG9rdWx5LnNjaG9vbC'
    '52MS5Ta2lwU3R1ZHlQaGFzZVJlcXVlc3QaKC50b2t1bHkuc2Nob29sLnYxLlNraXBTdHVkeVBo'
    'YXNlUmVzcG9uc2USewoWR2V0Q3VycmVudFN0dWR5U2Vzc2lvbhIvLnRva3VseS5zY2hvb2wudj'
    'EuR2V0Q3VycmVudFN0dWR5U2Vzc2lvblJlcXVlc3QaMC50b2t1bHkuc2Nob29sLnYxLkdldEN1'
    'cnJlbnRTdHVkeVNlc3Npb25SZXNwb25zZRJmCg9Mb2dTdHVkeVNlc3Npb24SKC50b2t1bHkuc2'
    'Nob29sLnYxLkxvZ1N0dWR5U2Vzc2lvblJlcXVlc3QaKS50b2t1bHkuc2Nob29sLnYxLkxvZ1N0'
    'dWR5U2Vzc2lvblJlc3BvbnNlEm8KElVwZGF0ZVN0dWR5U2Vzc2lvbhIrLnRva3VseS5zY2hvb2'
    'wudjEuVXBkYXRlU3R1ZHlTZXNzaW9uUmVxdWVzdBosLnRva3VseS5zY2hvb2wudjEuVXBkYXRl'
    'U3R1ZHlTZXNzaW9uUmVzcG9uc2USbwoSRGVsZXRlU3R1ZHlTZXNzaW9uEisudG9rdWx5LnNjaG'
    '9vbC52MS5EZWxldGVTdHVkeVNlc3Npb25SZXF1ZXN0GiwudG9rdWx5LnNjaG9vbC52MS5EZWxl'
    'dGVTdHVkeVNlc3Npb25SZXNwb25zZRJsChFMaXN0U3R1ZHlTZXNzaW9ucxIqLnRva3VseS5zY2'
    'hvb2wudjEuTGlzdFN0dWR5U2Vzc2lvbnNSZXF1ZXN0GisudG9rdWx5LnNjaG9vbC52MS5MaXN0'
    'U3R1ZHlTZXNzaW9uc1Jlc3BvbnNlEmYKD0dldFN0dWR5U3VtbWFyeRIoLnRva3VseS5zY2hvb2'
    'wudjEuR2V0U3R1ZHlTdW1tYXJ5UmVxdWVzdBopLnRva3VseS5zY2hvb2wudjEuR2V0U3R1ZHlT'
    'dW1tYXJ5UmVzcG9uc2USaQoQR2V0U3R1ZHlQcm9ncmVzcxIpLnRva3VseS5zY2hvb2wudjEuR2'
    'V0U3R1ZHlQcm9ncmVzc1JlcXVlc3QaKi50b2t1bHkuc2Nob29sLnYxLkdldFN0dWR5UHJvZ3Jl'
    'c3NSZXNwb25zZRJmCg9HZXRTdHVkeUhlYXRtYXASKC50b2t1bHkuc2Nob29sLnYxLkdldFN0dW'
    'R5SGVhdG1hcFJlcXVlc3QaKS50b2t1bHkuc2Nob29sLnYxLkdldFN0dWR5SGVhdG1hcFJlc3Bv'
    'bnNlEnIKE0xpc3RTdHVkeWluZ0ZyaWVuZHMSLC50b2t1bHkuc2Nob29sLnYxLkxpc3RTdHVkeW'
    'luZ0ZyaWVuZHNSZXF1ZXN0Gi0udG9rdWx5LnNjaG9vbC52MS5MaXN0U3R1ZHlpbmdGcmllbmRz'
    'UmVzcG9uc2USZgoPR2V0U3R1ZHlSYW5raW5nEigudG9rdWx5LnNjaG9vbC52MS5HZXRTdHVkeV'
    'JhbmtpbmdSZXF1ZXN0GikudG9rdWx5LnNjaG9vbC52MS5HZXRTdHVkeVJhbmtpbmdSZXNwb25z'
    'ZRJXCgpDaGVlclN0dWR5EiMudG9rdWx5LnNjaG9vbC52MS5DaGVlclN0dWR5UmVxdWVzdBokLn'
    'Rva3VseS5zY2hvb2wudjEuQ2hlZXJTdHVkeVJlc3BvbnNlEmYKD0xpc3RTdHVkeUNoZWVycxIo'
    'LnRva3VseS5zY2hvb2wudjEuTGlzdFN0dWR5Q2hlZXJzUmVxdWVzdBopLnRva3VseS5zY2hvb2'
    'wudjEuTGlzdFN0dWR5Q2hlZXJzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> StudyRoomServiceBase$json = {
  '1': 'StudyRoomService',
  '2': [
    {
      '1': 'CreateStudyRoom',
      '2': '.tokuly.school.v1.CreateStudyRoomRequest',
      '3': '.tokuly.school.v1.CreateStudyRoomResponse'
    },
    {
      '1': 'GetStudyRoom',
      '2': '.tokuly.school.v1.GetStudyRoomRequest',
      '3': '.tokuly.school.v1.GetStudyRoomResponse'
    },
    {
      '1': 'UpdateStudyRoom',
      '2': '.tokuly.school.v1.UpdateStudyRoomRequest',
      '3': '.tokuly.school.v1.UpdateStudyRoomResponse'
    },
    {
      '1': 'CloseStudyRoom',
      '2': '.tokuly.school.v1.CloseStudyRoomRequest',
      '3': '.tokuly.school.v1.CloseStudyRoomResponse'
    },
    {
      '1': 'ListStudyRooms',
      '2': '.tokuly.school.v1.ListStudyRoomsRequest',
      '3': '.tokuly.school.v1.ListStudyRoomsResponse'
    },
    {
      '1': 'JoinStudyRoom',
      '2': '.tokuly.school.v1.JoinStudyRoomRequest',
      '3': '.tokuly.school.v1.JoinStudyRoomResponse'
    },
    {
      '1': 'LeaveStudyRoom',
      '2': '.tokuly.school.v1.LeaveStudyRoomRequest',
      '3': '.tokuly.school.v1.LeaveStudyRoomResponse'
    },
    {
      '1': 'SetStudyRoomSubject',
      '2': '.tokuly.school.v1.SetStudyRoomSubjectRequest',
      '3': '.tokuly.school.v1.SetStudyRoomSubjectResponse'
    },
    {
      '1': 'ControlStudyRoomTimer',
      '2': '.tokuly.school.v1.ControlStudyRoomTimerRequest',
      '3': '.tokuly.school.v1.ControlStudyRoomTimerResponse'
    },
    {
      '1': 'SendStudyRoomReaction',
      '2': '.tokuly.school.v1.SendStudyRoomReactionRequest',
      '3': '.tokuly.school.v1.SendStudyRoomReactionResponse'
    },
    {
      '1': 'InviteToStudyRoom',
      '2': '.tokuly.school.v1.InviteToStudyRoomRequest',
      '3': '.tokuly.school.v1.InviteToStudyRoomResponse'
    },
    {
      '1': 'UninviteFromStudyRoom',
      '2': '.tokuly.school.v1.UninviteFromStudyRoomRequest',
      '3': '.tokuly.school.v1.UninviteFromStudyRoomResponse'
    },
    {
      '1': 'RemoveStudyRoomMember',
      '2': '.tokuly.school.v1.RemoveStudyRoomMemberRequest',
      '3': '.tokuly.school.v1.RemoveStudyRoomMemberResponse'
    },
  ],
};

@$core.Deprecated('Use studyRoomServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StudyRoomServiceBase$messageJson = {
  '.tokuly.school.v1.CreateStudyRoomRequest': CreateStudyRoomRequest$json,
  '.tokuly.school.v1.PomodoroConfig': PomodoroConfig$json,
  '.tokuly.school.v1.CreateStudyRoomResponse': CreateStudyRoomResponse$json,
  '.tokuly.school.v1.StudyRoom': StudyRoom$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.school.v1.TimerSnapshot': TimerSnapshot$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.school.v1.RoomMember': RoomMember$json,
  '.tokuly.school.v1.SubjectLabel': SubjectLabel$json,
  '.tokuly.school.v1.StudySession': StudySession$json,
  '.tokuly.school.v1.Subject': Subject$json,
  '.tokuly.common.v1.Timestamps': $0.Timestamps$json,
  '.tokuly.school.v1.GetStudyRoomRequest': GetStudyRoomRequest$json,
  '.tokuly.school.v1.GetStudyRoomResponse': GetStudyRoomResponse$json,
  '.tokuly.school.v1.UpdateStudyRoomRequest': UpdateStudyRoomRequest$json,
  '.tokuly.school.v1.UpdateStudyRoomResponse': UpdateStudyRoomResponse$json,
  '.tokuly.school.v1.CloseStudyRoomRequest': CloseStudyRoomRequest$json,
  '.tokuly.school.v1.CloseStudyRoomResponse': CloseStudyRoomResponse$json,
  '.tokuly.school.v1.ListStudyRoomsRequest': ListStudyRoomsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.school.v1.ListStudyRoomsResponse': ListStudyRoomsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.school.v1.JoinStudyRoomRequest': JoinStudyRoomRequest$json,
  '.tokuly.school.v1.JoinStudyRoomResponse': JoinStudyRoomResponse$json,
  '.tokuly.school.v1.LeaveStudyRoomRequest': LeaveStudyRoomRequest$json,
  '.tokuly.school.v1.LeaveStudyRoomResponse': LeaveStudyRoomResponse$json,
  '.tokuly.school.v1.SetStudyRoomSubjectRequest':
      SetStudyRoomSubjectRequest$json,
  '.tokuly.school.v1.SetStudyRoomSubjectResponse':
      SetStudyRoomSubjectResponse$json,
  '.tokuly.school.v1.ControlStudyRoomTimerRequest':
      ControlStudyRoomTimerRequest$json,
  '.tokuly.school.v1.ControlStudyRoomTimerResponse':
      ControlStudyRoomTimerResponse$json,
  '.tokuly.school.v1.SendStudyRoomReactionRequest':
      SendStudyRoomReactionRequest$json,
  '.tokuly.school.v1.SendStudyRoomReactionResponse':
      SendStudyRoomReactionResponse$json,
  '.tokuly.school.v1.InviteToStudyRoomRequest': InviteToStudyRoomRequest$json,
  '.tokuly.school.v1.InviteToStudyRoomResponse': InviteToStudyRoomResponse$json,
  '.tokuly.school.v1.UninviteFromStudyRoomRequest':
      UninviteFromStudyRoomRequest$json,
  '.tokuly.school.v1.UninviteFromStudyRoomResponse':
      UninviteFromStudyRoomResponse$json,
  '.tokuly.school.v1.RemoveStudyRoomMemberRequest':
      RemoveStudyRoomMemberRequest$json,
  '.tokuly.school.v1.RemoveStudyRoomMemberResponse':
      RemoveStudyRoomMemberResponse$json,
};

/// Descriptor for `StudyRoomService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List studyRoomServiceDescriptor = $convert.base64Decode(
    'ChBTdHVkeVJvb21TZXJ2aWNlEmYKD0NyZWF0ZVN0dWR5Um9vbRIoLnRva3VseS5zY2hvb2wudj'
    'EuQ3JlYXRlU3R1ZHlSb29tUmVxdWVzdBopLnRva3VseS5zY2hvb2wudjEuQ3JlYXRlU3R1ZHlS'
    'b29tUmVzcG9uc2USXQoMR2V0U3R1ZHlSb29tEiUudG9rdWx5LnNjaG9vbC52MS5HZXRTdHVkeV'
    'Jvb21SZXF1ZXN0GiYudG9rdWx5LnNjaG9vbC52MS5HZXRTdHVkeVJvb21SZXNwb25zZRJmCg9V'
    'cGRhdGVTdHVkeVJvb20SKC50b2t1bHkuc2Nob29sLnYxLlVwZGF0ZVN0dWR5Um9vbVJlcXVlc3'
    'QaKS50b2t1bHkuc2Nob29sLnYxLlVwZGF0ZVN0dWR5Um9vbVJlc3BvbnNlEmMKDkNsb3NlU3R1'
    'ZHlSb29tEicudG9rdWx5LnNjaG9vbC52MS5DbG9zZVN0dWR5Um9vbVJlcXVlc3QaKC50b2t1bH'
    'kuc2Nob29sLnYxLkNsb3NlU3R1ZHlSb29tUmVzcG9uc2USYwoOTGlzdFN0dWR5Um9vbXMSJy50'
    'b2t1bHkuc2Nob29sLnYxLkxpc3RTdHVkeVJvb21zUmVxdWVzdBooLnRva3VseS5zY2hvb2wudj'
    'EuTGlzdFN0dWR5Um9vbXNSZXNwb25zZRJgCg1Kb2luU3R1ZHlSb29tEiYudG9rdWx5LnNjaG9v'
    'bC52MS5Kb2luU3R1ZHlSb29tUmVxdWVzdBonLnRva3VseS5zY2hvb2wudjEuSm9pblN0dWR5Um'
    '9vbVJlc3BvbnNlEmMKDkxlYXZlU3R1ZHlSb29tEicudG9rdWx5LnNjaG9vbC52MS5MZWF2ZVN0'
    'dWR5Um9vbVJlcXVlc3QaKC50b2t1bHkuc2Nob29sLnYxLkxlYXZlU3R1ZHlSb29tUmVzcG9uc2'
    'UScgoTU2V0U3R1ZHlSb29tU3ViamVjdBIsLnRva3VseS5zY2hvb2wudjEuU2V0U3R1ZHlSb29t'
    'U3ViamVjdFJlcXVlc3QaLS50b2t1bHkuc2Nob29sLnYxLlNldFN0dWR5Um9vbVN1YmplY3RSZX'
    'Nwb25zZRJ4ChVDb250cm9sU3R1ZHlSb29tVGltZXISLi50b2t1bHkuc2Nob29sLnYxLkNvbnRy'
    'b2xTdHVkeVJvb21UaW1lclJlcXVlc3QaLy50b2t1bHkuc2Nob29sLnYxLkNvbnRyb2xTdHVkeV'
    'Jvb21UaW1lclJlc3BvbnNlEngKFVNlbmRTdHVkeVJvb21SZWFjdGlvbhIuLnRva3VseS5zY2hv'
    'b2wudjEuU2VuZFN0dWR5Um9vbVJlYWN0aW9uUmVxdWVzdBovLnRva3VseS5zY2hvb2wudjEuU2'
    'VuZFN0dWR5Um9vbVJlYWN0aW9uUmVzcG9uc2USbAoRSW52aXRlVG9TdHVkeVJvb20SKi50b2t1'
    'bHkuc2Nob29sLnYxLkludml0ZVRvU3R1ZHlSb29tUmVxdWVzdBorLnRva3VseS5zY2hvb2wudj'
    'EuSW52aXRlVG9TdHVkeVJvb21SZXNwb25zZRJ4ChVVbmludml0ZUZyb21TdHVkeVJvb20SLi50'
    'b2t1bHkuc2Nob29sLnYxLlVuaW52aXRlRnJvbVN0dWR5Um9vbVJlcXVlc3QaLy50b2t1bHkuc2'
    'Nob29sLnYxLlVuaW52aXRlRnJvbVN0dWR5Um9vbVJlc3BvbnNlEngKFVJlbW92ZVN0dWR5Um9v'
    'bU1lbWJlchIuLnRva3VseS5zY2hvb2wudjEuUmVtb3ZlU3R1ZHlSb29tTWVtYmVyUmVxdWVzdB'
    'ovLnRva3VseS5zY2hvb2wudjEuUmVtb3ZlU3R1ZHlSb29tTWVtYmVyUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ExamServiceBase$json = {
  '1': 'ExamService',
  '2': [
    {
      '1': 'ListExams',
      '2': '.tokuly.school.v1.ListExamsRequest',
      '3': '.tokuly.school.v1.ListExamsResponse'
    },
    {
      '1': 'GetExam',
      '2': '.tokuly.school.v1.GetExamRequest',
      '3': '.tokuly.school.v1.GetExamResponse'
    },
    {
      '1': 'CreateExam',
      '2': '.tokuly.school.v1.CreateExamRequest',
      '3': '.tokuly.school.v1.CreateExamResponse'
    },
    {
      '1': 'UpdateExam',
      '2': '.tokuly.school.v1.UpdateExamRequest',
      '3': '.tokuly.school.v1.UpdateExamResponse'
    },
    {
      '1': 'DeleteExam',
      '2': '.tokuly.school.v1.DeleteExamRequest',
      '3': '.tokuly.school.v1.DeleteExamResponse'
    },
    {
      '1': 'PutExamSubject',
      '2': '.tokuly.school.v1.PutExamSubjectRequest',
      '3': '.tokuly.school.v1.PutExamSubjectResponse'
    },
    {
      '1': 'DeleteExamSubject',
      '2': '.tokuly.school.v1.DeleteExamSubjectRequest',
      '3': '.tokuly.school.v1.DeleteExamSubjectResponse'
    },
    {
      '1': 'SetExamResult',
      '2': '.tokuly.school.v1.SetExamResultRequest',
      '3': '.tokuly.school.v1.SetExamResultResponse'
    },
  ],
};

@$core.Deprecated('Use examServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ExamServiceBase$messageJson = {
  '.tokuly.school.v1.ListExamsRequest': ListExamsRequest$json,
  '.tokuly.school.v1.ListExamsResponse': ListExamsResponse$json,
  '.tokuly.school.v1.Exam': Exam$json,
  '.tokuly.school.v1.ExamSubject': ExamSubject$json,
  '.tokuly.school.v1.Subject': Subject$json,
  '.tokuly.common.v1.Timestamps': $0.Timestamps$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.school.v1.ExamResult': ExamResult$json,
  '.tokuly.school.v1.GetExamRequest': GetExamRequest$json,
  '.tokuly.school.v1.GetExamResponse': GetExamResponse$json,
  '.tokuly.school.v1.CreateExamRequest': CreateExamRequest$json,
  '.tokuly.school.v1.CreateExamResponse': CreateExamResponse$json,
  '.tokuly.school.v1.UpdateExamRequest': UpdateExamRequest$json,
  '.tokuly.school.v1.UpdateExamResponse': UpdateExamResponse$json,
  '.tokuly.school.v1.DeleteExamRequest': DeleteExamRequest$json,
  '.tokuly.school.v1.DeleteExamResponse': DeleteExamResponse$json,
  '.tokuly.school.v1.PutExamSubjectRequest': PutExamSubjectRequest$json,
  '.tokuly.school.v1.PutExamSubjectResponse': PutExamSubjectResponse$json,
  '.tokuly.school.v1.DeleteExamSubjectRequest': DeleteExamSubjectRequest$json,
  '.tokuly.school.v1.DeleteExamSubjectResponse': DeleteExamSubjectResponse$json,
  '.tokuly.school.v1.SetExamResultRequest': SetExamResultRequest$json,
  '.tokuly.school.v1.SetExamResultResponse': SetExamResultResponse$json,
};

/// Descriptor for `ExamService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List examServiceDescriptor = $convert.base64Decode(
    'CgtFeGFtU2VydmljZRJUCglMaXN0RXhhbXMSIi50b2t1bHkuc2Nob29sLnYxLkxpc3RFeGFtc1'
    'JlcXVlc3QaIy50b2t1bHkuc2Nob29sLnYxLkxpc3RFeGFtc1Jlc3BvbnNlEk4KB0dldEV4YW0S'
    'IC50b2t1bHkuc2Nob29sLnYxLkdldEV4YW1SZXF1ZXN0GiEudG9rdWx5LnNjaG9vbC52MS5HZX'
    'RFeGFtUmVzcG9uc2USVwoKQ3JlYXRlRXhhbRIjLnRva3VseS5zY2hvb2wudjEuQ3JlYXRlRXhh'
    'bVJlcXVlc3QaJC50b2t1bHkuc2Nob29sLnYxLkNyZWF0ZUV4YW1SZXNwb25zZRJXCgpVcGRhdG'
    'VFeGFtEiMudG9rdWx5LnNjaG9vbC52MS5VcGRhdGVFeGFtUmVxdWVzdBokLnRva3VseS5zY2hv'
    'b2wudjEuVXBkYXRlRXhhbVJlc3BvbnNlElcKCkRlbGV0ZUV4YW0SIy50b2t1bHkuc2Nob29sLn'
    'YxLkRlbGV0ZUV4YW1SZXF1ZXN0GiQudG9rdWx5LnNjaG9vbC52MS5EZWxldGVFeGFtUmVzcG9u'
    'c2USYwoOUHV0RXhhbVN1YmplY3QSJy50b2t1bHkuc2Nob29sLnYxLlB1dEV4YW1TdWJqZWN0Um'
    'VxdWVzdBooLnRva3VseS5zY2hvb2wudjEuUHV0RXhhbVN1YmplY3RSZXNwb25zZRJsChFEZWxl'
    'dGVFeGFtU3ViamVjdBIqLnRva3VseS5zY2hvb2wudjEuRGVsZXRlRXhhbVN1YmplY3RSZXF1ZX'
    'N0GisudG9rdWx5LnNjaG9vbC52MS5EZWxldGVFeGFtU3ViamVjdFJlc3BvbnNlEmAKDVNldEV4'
    'YW1SZXN1bHQSJi50b2t1bHkuc2Nob29sLnYxLlNldEV4YW1SZXN1bHRSZXF1ZXN0GicudG9rdW'
    'x5LnNjaG9vbC52MS5TZXRFeGFtUmVzdWx0UmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> AssignmentServiceBase$json = {
  '1': 'AssignmentService',
  '2': [
    {
      '1': 'ListAssignments',
      '2': '.tokuly.school.v1.ListAssignmentsRequest',
      '3': '.tokuly.school.v1.ListAssignmentsResponse'
    },
    {
      '1': 'CreateAssignment',
      '2': '.tokuly.school.v1.CreateAssignmentRequest',
      '3': '.tokuly.school.v1.CreateAssignmentResponse'
    },
    {
      '1': 'UpdateAssignment',
      '2': '.tokuly.school.v1.UpdateAssignmentRequest',
      '3': '.tokuly.school.v1.UpdateAssignmentResponse'
    },
    {
      '1': 'DeleteAssignment',
      '2': '.tokuly.school.v1.DeleteAssignmentRequest',
      '3': '.tokuly.school.v1.DeleteAssignmentResponse'
    },
  ],
};

@$core.Deprecated('Use assignmentServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AssignmentServiceBase$messageJson = {
  '.tokuly.school.v1.ListAssignmentsRequest': ListAssignmentsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.school.v1.ListAssignmentsResponse': ListAssignmentsResponse$json,
  '.tokuly.school.v1.Assignment': Assignment$json,
  '.tokuly.school.v1.Subject': Subject$json,
  '.tokuly.common.v1.Timestamps': $0.Timestamps$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.school.v1.CreateAssignmentRequest': CreateAssignmentRequest$json,
  '.tokuly.school.v1.CreateAssignmentResponse': CreateAssignmentResponse$json,
  '.tokuly.school.v1.UpdateAssignmentRequest': UpdateAssignmentRequest$json,
  '.tokuly.school.v1.UpdateAssignmentResponse': UpdateAssignmentResponse$json,
  '.tokuly.school.v1.DeleteAssignmentRequest': DeleteAssignmentRequest$json,
  '.tokuly.school.v1.DeleteAssignmentResponse': DeleteAssignmentResponse$json,
};

/// Descriptor for `AssignmentService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List assignmentServiceDescriptor = $convert.base64Decode(
    'ChFBc3NpZ25tZW50U2VydmljZRJmCg9MaXN0QXNzaWdubWVudHMSKC50b2t1bHkuc2Nob29sLn'
    'YxLkxpc3RBc3NpZ25tZW50c1JlcXVlc3QaKS50b2t1bHkuc2Nob29sLnYxLkxpc3RBc3NpZ25t'
    'ZW50c1Jlc3BvbnNlEmkKEENyZWF0ZUFzc2lnbm1lbnQSKS50b2t1bHkuc2Nob29sLnYxLkNyZW'
    'F0ZUFzc2lnbm1lbnRSZXF1ZXN0GioudG9rdWx5LnNjaG9vbC52MS5DcmVhdGVBc3NpZ25tZW50'
    'UmVzcG9uc2USaQoQVXBkYXRlQXNzaWdubWVudBIpLnRva3VseS5zY2hvb2wudjEuVXBkYXRlQX'
    'NzaWdubWVudFJlcXVlc3QaKi50b2t1bHkuc2Nob29sLnYxLlVwZGF0ZUFzc2lnbm1lbnRSZXNw'
    'b25zZRJpChBEZWxldGVBc3NpZ25tZW50EikudG9rdWx5LnNjaG9vbC52MS5EZWxldGVBc3NpZ2'
    '5tZW50UmVxdWVzdBoqLnRva3VseS5zY2hvb2wudjEuRGVsZXRlQXNzaWdubWVudFJlc3BvbnNl');
