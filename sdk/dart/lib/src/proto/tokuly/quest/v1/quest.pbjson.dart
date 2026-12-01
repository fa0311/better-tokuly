// This is a generated file - do not edit.
//
// Generated from tokuly/quest/v1/quest.proto.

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

@$core.Deprecated('Use missionPeriodDescriptor instead')
const MissionPeriod$json = {
  '1': 'MissionPeriod',
  '2': [
    {'1': 'MISSION_PERIOD_UNSPECIFIED', '2': 0},
    {'1': 'MISSION_PERIOD_DAILY', '2': 1},
    {'1': 'MISSION_PERIOD_WEEKLY', '2': 2},
  ],
};

/// Descriptor for `MissionPeriod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List missionPeriodDescriptor = $convert.base64Decode(
    'Cg1NaXNzaW9uUGVyaW9kEh4KGk1JU1NJT05fUEVSSU9EX1VOU1BFQ0lGSUVEEAASGAoUTUlTU0'
    'lPTl9QRVJJT0RfREFJTFkQARIZChVNSVNTSU9OX1BFUklPRF9XRUVLTFkQAg==');

@$core.Deprecated('Use missionDifficultyDescriptor instead')
const MissionDifficulty$json = {
  '1': 'MissionDifficulty',
  '2': [
    {'1': 'MISSION_DIFFICULTY_UNSPECIFIED', '2': 0},
    {'1': 'MISSION_DIFFICULTY_EASY', '2': 1},
    {'1': 'MISSION_DIFFICULTY_NORMAL', '2': 2},
    {'1': 'MISSION_DIFFICULTY_HARD', '2': 3},
  ],
};

/// Descriptor for `MissionDifficulty`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List missionDifficultyDescriptor = $convert.base64Decode(
    'ChFNaXNzaW9uRGlmZmljdWx0eRIiCh5NSVNTSU9OX0RJRkZJQ1VMVFlfVU5TUEVDSUZJRUQQAB'
    'IbChdNSVNTSU9OX0RJRkZJQ1VMVFlfRUFTWRABEh0KGU1JU1NJT05fRElGRklDVUxUWV9OT1JN'
    'QUwQAhIbChdNSVNTSU9OX0RJRkZJQ1VMVFlfSEFSRBAD');

@$core.Deprecated('Use missionStateDescriptor instead')
const MissionState$json = {
  '1': 'MissionState',
  '2': [
    {'1': 'MISSION_STATE_UNSPECIFIED', '2': 0},
    {'1': 'MISSION_STATE_ACTIVE', '2': 1},
    {'1': 'MISSION_STATE_COMPLETED', '2': 2},
    {'1': 'MISSION_STATE_CLAIMED', '2': 3},
    {'1': 'MISSION_STATE_EXPIRED', '2': 4},
  ],
};

/// Descriptor for `MissionState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List missionStateDescriptor = $convert.base64Decode(
    'CgxNaXNzaW9uU3RhdGUSHQoZTUlTU0lPTl9TVEFURV9VTlNQRUNJRklFRBAAEhgKFE1JU1NJT0'
    '5fU1RBVEVfQUNUSVZFEAESGwoXTUlTU0lPTl9TVEFURV9DT01QTEVURUQQAhIZChVNSVNTSU9O'
    'X1NUQVRFX0NMQUlNRUQQAxIZChVNSVNTSU9OX1NUQVRFX0VYUElSRUQQBA==');

@$core.Deprecated('Use badgeTierDescriptor instead')
const BadgeTier$json = {
  '1': 'BadgeTier',
  '2': [
    {'1': 'BADGE_TIER_UNSPECIFIED', '2': 0},
    {'1': 'BADGE_TIER_BRONZE', '2': 1},
    {'1': 'BADGE_TIER_SILVER', '2': 2},
    {'1': 'BADGE_TIER_GOLD', '2': 3},
  ],
};

/// Descriptor for `BadgeTier`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List badgeTierDescriptor = $convert.base64Decode(
    'CglCYWRnZVRpZXISGgoWQkFER0VfVElFUl9VTlNQRUNJRklFRBAAEhUKEUJBREdFX1RJRVJfQl'
    'JPTlpFEAESFQoRQkFER0VfVElFUl9TSUxWRVIQAhITCg9CQURHRV9USUVSX0dPTEQQAw==');

@$core.Deprecated('Use badgeRarityDescriptor instead')
const BadgeRarity$json = {
  '1': 'BadgeRarity',
  '2': [
    {'1': 'BADGE_RARITY_UNSPECIFIED', '2': 0},
    {'1': 'BADGE_RARITY_COMMON', '2': 1},
    {'1': 'BADGE_RARITY_UNCOMMON', '2': 2},
    {'1': 'BADGE_RARITY_RARE', '2': 3},
    {'1': 'BADGE_RARITY_EPIC', '2': 4},
    {'1': 'BADGE_RARITY_LEGENDARY', '2': 5},
  ],
};

/// Descriptor for `BadgeRarity`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List badgeRarityDescriptor = $convert.base64Decode(
    'CgtCYWRnZVJhcml0eRIcChhCQURHRV9SQVJJVFlfVU5TUEVDSUZJRUQQABIXChNCQURHRV9SQV'
    'JJVFlfQ09NTU9OEAESGQoVQkFER0VfUkFSSVRZX1VOQ09NTU9OEAISFQoRQkFER0VfUkFSSVRZ'
    'X1JBUkUQAxIVChFCQURHRV9SQVJJVFlfRVBJQxAEEhoKFkJBREdFX1JBUklUWV9MRUdFTkRBUl'
    'kQBQ==');

@$core.Deprecated('Use streakStateDescriptor instead')
const StreakState$json = {
  '1': 'StreakState',
  '2': [
    {'1': 'STREAK_STATE_UNSPECIFIED', '2': 0},
    {'1': 'STREAK_STATE_NONE', '2': 1},
    {'1': 'STREAK_STATE_ACTIVE', '2': 2},
    {'1': 'STREAK_STATE_EXPIRING', '2': 3},
    {'1': 'STREAK_STATE_LOST', '2': 4},
  ],
};

/// Descriptor for `StreakState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List streakStateDescriptor = $convert.base64Decode(
    'CgtTdHJlYWtTdGF0ZRIcChhTVFJFQUtfU1RBVEVfVU5TUEVDSUZJRUQQABIVChFTVFJFQUtfU1'
    'RBVEVfTk9ORRABEhcKE1NUUkVBS19TVEFURV9BQ1RJVkUQAhIZChVTVFJFQUtfU1RBVEVfRVhQ'
    'SVJJTkcQAxIVChFTVFJFQUtfU1RBVEVfTE9TVBAE');

@$core.Deprecated('Use streakTurnDescriptor instead')
const StreakTurn$json = {
  '1': 'StreakTurn',
  '2': [
    {'1': 'STREAK_TURN_UNSPECIFIED', '2': 0},
    {'1': 'STREAK_TURN_NONE', '2': 1},
    {'1': 'STREAK_TURN_MINE', '2': 2},
    {'1': 'STREAK_TURN_THEIRS', '2': 3},
    {'1': 'STREAK_TURN_BOTH', '2': 4},
  ],
};

/// Descriptor for `StreakTurn`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List streakTurnDescriptor = $convert.base64Decode(
    'CgpTdHJlYWtUdXJuEhsKF1NUUkVBS19UVVJOX1VOU1BFQ0lGSUVEEAASFAoQU1RSRUFLX1RVUk'
    '5fTk9ORRABEhQKEFNUUkVBS19UVVJOX01JTkUQAhIWChJTVFJFQUtfVFVSTl9USEVJUlMQAxIU'
    'ChBTVFJFQUtfVFVSTl9CT1RIEAQ=');

@$core.Deprecated('Use leaderboardPeriodDescriptor instead')
const LeaderboardPeriod$json = {
  '1': 'LeaderboardPeriod',
  '2': [
    {'1': 'LEADERBOARD_PERIOD_UNSPECIFIED', '2': 0},
    {'1': 'LEADERBOARD_PERIOD_WEEK', '2': 1},
    {'1': 'LEADERBOARD_PERIOD_SEASON', '2': 2},
    {'1': 'LEADERBOARD_PERIOD_ALL_TIME', '2': 3},
  ],
};

/// Descriptor for `LeaderboardPeriod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List leaderboardPeriodDescriptor = $convert.base64Decode(
    'ChFMZWFkZXJib2FyZFBlcmlvZBIiCh5MRUFERVJCT0FSRF9QRVJJT0RfVU5TUEVDSUZJRUQQAB'
    'IbChdMRUFERVJCT0FSRF9QRVJJT0RfV0VFSxABEh0KGUxFQURFUkJPQVJEX1BFUklPRF9TRUFT'
    'T04QAhIfChtMRUFERVJCT0FSRF9QRVJJT0RfQUxMX1RJTUUQAw==');

@$core.Deprecated('Use badgeActionKindDescriptor instead')
const BadgeActionKind$json = {
  '1': 'BadgeActionKind',
  '2': [
    {'1': 'BADGE_ACTION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'BADGE_ACTION_KIND_AWARDED', '2': 1},
    {'1': 'BADGE_ACTION_KIND_REVOKED', '2': 2},
  ],
};

/// Descriptor for `BadgeActionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List badgeActionKindDescriptor = $convert.base64Decode(
    'Cg9CYWRnZUFjdGlvbktpbmQSIQodQkFER0VfQUNUSU9OX0tJTkRfVU5TUEVDSUZJRUQQABIdCh'
    'lCQURHRV9BQ1RJT05fS0lORF9BV0FSREVEEAESHQoZQkFER0VfQUNUSU9OX0tJTkRfUkVWT0tF'
    'RBAC');

@$core.Deprecated('Use streakChangeDescriptor instead')
const StreakChange$json = {
  '1': 'StreakChange',
  '2': [
    {'1': 'STREAK_CHANGE_UNSPECIFIED', '2': 0},
    {'1': 'STREAK_CHANGE_EXTENDED', '2': 1},
    {'1': 'STREAK_CHANGE_MILESTONE', '2': 2},
    {'1': 'STREAK_CHANGE_EXPIRING', '2': 3},
    {'1': 'STREAK_CHANGE_LOST', '2': 4},
    {'1': 'STREAK_CHANGE_RESTORED', '2': 5},
    {'1': 'STREAK_CHANGE_ENDED', '2': 6},
  ],
};

/// Descriptor for `StreakChange`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List streakChangeDescriptor = $convert.base64Decode(
    'CgxTdHJlYWtDaGFuZ2USHQoZU1RSRUFLX0NIQU5HRV9VTlNQRUNJRklFRBAAEhoKFlNUUkVBS1'
    '9DSEFOR0VfRVhURU5ERUQQARIbChdTVFJFQUtfQ0hBTkdFX01JTEVTVE9ORRACEhoKFlNUUkVB'
    'S19DSEFOR0VfRVhQSVJJTkcQAxIWChJTVFJFQUtfQ0hBTkdFX0xPU1QQBBIaChZTVFJFQUtfQ0'
    'hBTkdFX1JFU1RPUkVEEAUSFwoTU1RSRUFLX0NIQU5HRV9FTkRFRBAG');

@$core.Deprecated('Use levelProgressDescriptor instead')
const LevelProgress$json = {
  '1': 'LevelProgress',
  '2': [
    {'1': 'level', '3': 1, '4': 1, '5': 5, '10': 'level'},
    {'1': 'total_xp', '3': 2, '4': 1, '5': 3, '10': 'totalXp'},
    {'1': 'xp_into_level', '3': 3, '4': 1, '5': 3, '10': 'xpIntoLevel'},
    {'1': 'xp_for_next_level', '3': 4, '4': 1, '5': 3, '10': 'xpForNextLevel'},
  ],
};

/// Descriptor for `LevelProgress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List levelProgressDescriptor = $convert.base64Decode(
    'Cg1MZXZlbFByb2dyZXNzEhQKBWxldmVsGAEgASgFUgVsZXZlbBIZCgh0b3RhbF94cBgCIAEoA1'
    'IHdG90YWxYcBIiCg14cF9pbnRvX2xldmVsGAMgASgDUgt4cEludG9MZXZlbBIpChF4cF9mb3Jf'
    'bmV4dF9sZXZlbBgEIAEoA1IOeHBGb3JOZXh0TGV2ZWw=');

@$core.Deprecated('Use xpSourceDescriptor instead')
const XpSource$json = {
  '1': 'XpSource',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'name',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'daily_cap', '3': 4, '4': 1, '5': 5, '10': 'dailyCap'},
  ],
};

/// Descriptor for `XpSource`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List xpSourceDescriptor = $convert.base64Decode(
    'CghYcFNvdXJjZRIQCgNrZXkYASABKAlSA2tleRIzCgRuYW1lGAIgASgLMh8udG9rdWx5LmNvbW'
    '1vbi52MS5Mb2NhbGl6ZWRUZXh0UgRuYW1lEhQKBWVtb2ppGAMgASgJUgVlbW9qaRIbCglkYWls'
    'eV9jYXAYBCABKAVSCGRhaWx5Q2Fw');

@$core.Deprecated('Use sourceProgressDescriptor instead')
const SourceProgress$json = {
  '1': 'SourceProgress',
  '2': [
    {
      '1': 'source',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.XpSource',
      '10': 'source'
    },
    {'1': 'xp_today', '3': 2, '4': 1, '5': 5, '10': 'xpToday'},
    {'1': 'capped', '3': 3, '4': 1, '5': 8, '10': 'capped'},
  ],
};

/// Descriptor for `SourceProgress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sourceProgressDescriptor = $convert.base64Decode(
    'Cg5Tb3VyY2VQcm9ncmVzcxIxCgZzb3VyY2UYASABKAsyGS50b2t1bHkucXVlc3QudjEuWHBTb3'
    'VyY2VSBnNvdXJjZRIZCgh4cF90b2RheRgCIAEoBVIHeHBUb2RheRIWCgZjYXBwZWQYAyABKAhS'
    'BmNhcHBlZA==');

@$core.Deprecated('Use progressDescriptor instead')
const Progress$json = {
  '1': 'Progress',
  '2': [
    {
      '1': 'level',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LevelProgress',
      '10': 'level'
    },
    {'1': 'xp_today', '3': 2, '4': 1, '5': 5, '10': 'xpToday'},
    {
      '1': 'sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.SourceProgress',
      '10': 'sources'
    },
    {'1': 'today', '3': 4, '4': 1, '5': 9, '10': 'today'},
    {'1': 'time_zone', '3': 5, '4': 1, '5': 9, '10': 'timeZone'},
    {
      '1': 'day_resets_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'dayResetsAt'
    },
    {
      '1': 'title',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Title',
      '10': 'title'
    },
    {'1': 'badge_count', '3': 8, '4': 1, '5': 5, '10': 'badgeCount'},
    {'1': 'active_days', '3': 9, '4': 1, '5': 5, '10': 'activeDays'},
  ],
};

/// Descriptor for `Progress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List progressDescriptor = $convert.base64Decode(
    'CghQcm9ncmVzcxI0CgVsZXZlbBgBIAEoCzIeLnRva3VseS5xdWVzdC52MS5MZXZlbFByb2dyZX'
    'NzUgVsZXZlbBIZCgh4cF90b2RheRgCIAEoBVIHeHBUb2RheRI5Cgdzb3VyY2VzGAMgAygLMh8u'
    'dG9rdWx5LnF1ZXN0LnYxLlNvdXJjZVByb2dyZXNzUgdzb3VyY2VzEhQKBXRvZGF5GAQgASgJUg'
    'V0b2RheRIbCgl0aW1lX3pvbmUYBSABKAlSCHRpbWVab25lEj4KDWRheV9yZXNldHNfYXQYBiAB'
    'KAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtkYXlSZXNldHNBdBIsCgV0aXRsZRgHIA'
    'EoCzIWLnRva3VseS5xdWVzdC52MS5UaXRsZVIFdGl0bGUSHwoLYmFkZ2VfY291bnQYCCABKAVS'
    'CmJhZGdlQ291bnQSHwoLYWN0aXZlX2RheXMYCSABKAVSCmFjdGl2ZURheXM=');

@$core.Deprecated('Use getProgressRequestDescriptor instead')
const GetProgressRequest$json = {
  '1': 'GetProgressRequest',
};

/// Descriptor for `GetProgressRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProgressRequestDescriptor =
    $convert.base64Decode('ChJHZXRQcm9ncmVzc1JlcXVlc3Q=');

@$core.Deprecated('Use getProgressResponseDescriptor instead')
const GetProgressResponse$json = {
  '1': 'GetProgressResponse',
  '2': [
    {
      '1': 'progress',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Progress',
      '10': 'progress'
    },
  ],
};

/// Descriptor for `GetProgressResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProgressResponseDescriptor = $convert.base64Decode(
    'ChNHZXRQcm9ncmVzc1Jlc3BvbnNlEjUKCHByb2dyZXNzGAEgASgLMhkudG9rdWx5LnF1ZXN0Ln'
    'YxLlByb2dyZXNzUghwcm9ncmVzcw==');

@$core.Deprecated('Use xpDayDescriptor instead')
const XpDay$json = {
  '1': 'XpDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'xp', '3': 2, '4': 1, '5': 5, '10': 'xp'},
    {
      '1': 'sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.XpDaySource',
      '10': 'sources'
    },
  ],
};

/// Descriptor for `XpDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List xpDayDescriptor = $convert.base64Decode(
    'CgVYcERheRISCgRkYXRlGAEgASgJUgRkYXRlEg4KAnhwGAIgASgFUgJ4cBI2Cgdzb3VyY2VzGA'
    'MgAygLMhwudG9rdWx5LnF1ZXN0LnYxLlhwRGF5U291cmNlUgdzb3VyY2Vz');

@$core.Deprecated('Use xpDaySourceDescriptor instead')
const XpDaySource$json = {
  '1': 'XpDaySource',
  '2': [
    {'1': 'source', '3': 1, '4': 1, '5': 9, '10': 'source'},
    {'1': 'xp', '3': 2, '4': 1, '5': 5, '10': 'xp'},
  ],
};

/// Descriptor for `XpDaySource`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List xpDaySourceDescriptor = $convert.base64Decode(
    'CgtYcERheVNvdXJjZRIWCgZzb3VyY2UYASABKAlSBnNvdXJjZRIOCgJ4cBgCIAEoBVICeHA=');

@$core.Deprecated('Use listXpHistoryRequestDescriptor instead')
const ListXpHistoryRequest$json = {
  '1': 'ListXpHistoryRequest',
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

/// Descriptor for `ListXpHistoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listXpHistoryRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0WHBIaXN0b3J5UmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listXpHistoryResponseDescriptor instead')
const ListXpHistoryResponse$json = {
  '1': 'ListXpHistoryResponse',
  '2': [
    {
      '1': 'days',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.XpDay',
      '10': 'days'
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

/// Descriptor for `ListXpHistoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listXpHistoryResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0WHBIaXN0b3J5UmVzcG9uc2USKgoEZGF5cxgBIAMoCzIWLnRva3VseS5xdWVzdC52MS'
    '5YcERheVIEZGF5cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IE'
    'cGFnZQ==');

@$core.Deprecated('Use earningRuleDescriptor instead')
const EarningRule$json = {
  '1': 'EarningRule',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'source', '3': 2, '4': 1, '5': 9, '10': 'source'},
    {
      '1': 'text',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
    {'1': 'xp', '3': 4, '4': 1, '5': 5, '10': 'xp'},
    {
      '1': 'per_unit',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'perUnit'
    },
    {'1': 'counts_for_streak', '3': 6, '4': 1, '5': 8, '10': 'countsForStreak'},
    {'1': 'live', '3': 7, '4': 1, '5': 8, '10': 'live'},
  ],
};

/// Descriptor for `EarningRule`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List earningRuleDescriptor = $convert.base64Decode(
    'CgtFYXJuaW5nUnVsZRIQCgNrZXkYASABKAlSA2tleRIWCgZzb3VyY2UYAiABKAlSBnNvdXJjZR'
    'IzCgR0ZXh0GAMgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgR0ZXh0Eg4K'
    'AnhwGAQgASgFUgJ4cBI6CghwZXJfdW5pdBgFIAEoCzIfLnRva3VseS5jb21tb24udjEuTG9jYW'
    'xpemVkVGV4dFIHcGVyVW5pdBIqChFjb3VudHNfZm9yX3N0cmVhaxgGIAEoCFIPY291bnRzRm9y'
    'U3RyZWFrEhIKBGxpdmUYByABKAhSBGxpdmU=');

@$core.Deprecated('Use levelCurveDescriptor instead')
const LevelCurve$json = {
  '1': 'LevelCurve',
  '2': [
    {'1': 'first_level_xp', '3': 1, '4': 1, '5': 5, '10': 'firstLevelXp'},
    {'1': 'step_xp', '3': 2, '4': 1, '5': 5, '10': 'stepXp'},
    {'1': 'thresholds', '3': 3, '4': 3, '5': 3, '10': 'thresholds'},
    {'1': 'level_up_coins', '3': 4, '4': 1, '5': 5, '10': 'levelUpCoins'},
    {
      '1': 'milestone_level_coins',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'milestoneLevelCoins'
    },
  ],
};

/// Descriptor for `LevelCurve`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List levelCurveDescriptor = $convert.base64Decode(
    'CgpMZXZlbEN1cnZlEiQKDmZpcnN0X2xldmVsX3hwGAEgASgFUgxmaXJzdExldmVsWHASFwoHc3'
    'RlcF94cBgCIAEoBVIGc3RlcFhwEh4KCnRocmVzaG9sZHMYAyADKANSCnRocmVzaG9sZHMSJAoO'
    'bGV2ZWxfdXBfY29pbnMYBCABKAVSDGxldmVsVXBDb2lucxIyChVtaWxlc3RvbmVfbGV2ZWxfY2'
    '9pbnMYBSABKAVSE21pbGVzdG9uZUxldmVsQ29pbnM=');

@$core.Deprecated('Use listEarningRulesRequestDescriptor instead')
const ListEarningRulesRequest$json = {
  '1': 'ListEarningRulesRequest',
};

/// Descriptor for `ListEarningRulesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEarningRulesRequestDescriptor =
    $convert.base64Decode('ChdMaXN0RWFybmluZ1J1bGVzUmVxdWVzdA==');

@$core.Deprecated('Use listEarningRulesResponseDescriptor instead')
const ListEarningRulesResponse$json = {
  '1': 'ListEarningRulesResponse',
  '2': [
    {
      '1': 'sources',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.XpSource',
      '10': 'sources'
    },
    {
      '1': 'rules',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.EarningRule',
      '10': 'rules'
    },
    {
      '1': 'curve',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LevelCurve',
      '10': 'curve'
    },
  ],
};

/// Descriptor for `ListEarningRulesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEarningRulesResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0RWFybmluZ1J1bGVzUmVzcG9uc2USMwoHc291cmNlcxgBIAMoCzIZLnRva3VseS5xdW'
    'VzdC52MS5YcFNvdXJjZVIHc291cmNlcxIyCgVydWxlcxgCIAMoCzIcLnRva3VseS5xdWVzdC52'
    'MS5FYXJuaW5nUnVsZVIFcnVsZXMSMQoFY3VydmUYAyABKAsyGy50b2t1bHkucXVlc3QudjEuTG'
    'V2ZWxDdXJ2ZVIFY3VydmU=');

@$core.Deprecated('Use titleDescriptor instead')
const Title$json = {
  '1': 'Title',
  '2': [
    {'1': 'badge_key', '3': 1, '4': 1, '5': 9, '10': 'badgeKey'},
    {
      '1': 'text',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
  ],
};

/// Descriptor for `Title`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List titleDescriptor = $convert.base64Decode(
    'CgVUaXRsZRIbCgliYWRnZV9rZXkYASABKAlSCGJhZGdlS2V5EjMKBHRleHQYAiABKAsyHy50b2'
    't1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRleHRSBHRleHQ=');

@$core.Deprecated('Use questProfileDescriptor instead')
const QuestProfile$json = {
  '1': 'QuestProfile',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'level', '3': 2, '4': 1, '5': 5, '10': 'level'},
    {
      '1': 'title',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Title',
      '10': 'title'
    },
    {
      '1': 'showcase',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'showcase'
    },
    {'1': 'badge_count', '3': 5, '4': 1, '5': 5, '10': 'badgeCount'},
    {
      '1': 'streak',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Streak',
      '10': 'streak'
    },
    {'1': 'hidden', '3': 7, '4': 1, '5': 8, '10': 'hidden'},
  ],
};

/// Descriptor for `QuestProfile`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questProfileDescriptor = $convert.base64Decode(
    'CgxRdWVzdFByb2ZpbGUSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBHVzZXISFAoFbGV2ZWwYAiABKAVSBWxldmVsEiwKBXRpdGxlGAMgASgLMhYudG9rdWx5'
    'LnF1ZXN0LnYxLlRpdGxlUgV0aXRsZRIyCghzaG93Y2FzZRgEIAMoCzIWLnRva3VseS5xdWVzdC'
    '52MS5CYWRnZVIIc2hvd2Nhc2USHwoLYmFkZ2VfY291bnQYBSABKAVSCmJhZGdlQ291bnQSLwoG'
    'c3RyZWFrGAYgASgLMhcudG9rdWx5LnF1ZXN0LnYxLlN0cmVha1IGc3RyZWFrEhYKBmhpZGRlbh'
    'gHIAEoCFIGaGlkZGVu');

@$core.Deprecated('Use getProfileRequestDescriptor instead')
const GetProfileRequest$json = {
  '1': 'GetProfileRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileRequestDescriptor = $convert.base64Decode(
    'ChFHZXRQcm9maWxlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getProfileResponseDescriptor instead')
const GetProfileResponse$json = {
  '1': 'GetProfileResponse',
  '2': [
    {
      '1': 'profile',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.QuestProfile',
      '10': 'profile'
    },
  ],
};

/// Descriptor for `GetProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileResponseDescriptor = $convert.base64Decode(
    'ChJHZXRQcm9maWxlUmVzcG9uc2USNwoHcHJvZmlsZRgBIAEoCzIdLnRva3VseS5xdWVzdC52MS'
    '5RdWVzdFByb2ZpbGVSB3Byb2ZpbGU=');

@$core.Deprecated('Use preferencesDescriptor instead')
const Preferences$json = {
  '1': 'Preferences',
  '2': [
    {
      '1': 'show_on_leaderboards',
      '3': 1,
      '4': 1,
      '5': 8,
      '10': 'showOnLeaderboards'
    },
    {'1': 'show_on_profile', '3': 2, '4': 1, '5': 8, '10': 'showOnProfile'},
    {'1': 'streak_reminders', '3': 3, '4': 1, '5': 8, '10': 'streakReminders'},
  ],
};

/// Descriptor for `Preferences`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List preferencesDescriptor = $convert.base64Decode(
    'CgtQcmVmZXJlbmNlcxIwChRzaG93X29uX2xlYWRlcmJvYXJkcxgBIAEoCFISc2hvd09uTGVhZG'
    'VyYm9hcmRzEiYKD3Nob3dfb25fcHJvZmlsZRgCIAEoCFINc2hvd09uUHJvZmlsZRIpChBzdHJl'
    'YWtfcmVtaW5kZXJzGAMgASgIUg9zdHJlYWtSZW1pbmRlcnM=');

@$core.Deprecated('Use getPreferencesRequestDescriptor instead')
const GetPreferencesRequest$json = {
  '1': 'GetPreferencesRequest',
};

/// Descriptor for `GetPreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPreferencesRequestDescriptor =
    $convert.base64Decode('ChVHZXRQcmVmZXJlbmNlc1JlcXVlc3Q=');

@$core.Deprecated('Use getPreferencesResponseDescriptor instead')
const GetPreferencesResponse$json = {
  '1': 'GetPreferencesResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `GetPreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPreferencesResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRQcmVmZXJlbmNlc1Jlc3BvbnNlEj4KC3ByZWZlcmVuY2VzGAEgASgLMhwudG9rdWx5Ln'
        'F1ZXN0LnYxLlByZWZlcmVuY2VzUgtwcmVmZXJlbmNlcw==');

@$core.Deprecated('Use updatePreferencesRequestDescriptor instead')
const UpdatePreferencesRequest$json = {
  '1': 'UpdatePreferencesRequest',
  '2': [
    {
      '1': 'show_on_leaderboards',
      '3': 1,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'showOnLeaderboards',
      '17': true
    },
    {
      '1': 'show_on_profile',
      '3': 2,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'showOnProfile',
      '17': true
    },
    {
      '1': 'streak_reminders',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'streakReminders',
      '17': true
    },
  ],
  '8': [
    {'1': '_show_on_leaderboards'},
    {'1': '_show_on_profile'},
    {'1': '_streak_reminders'},
  ],
};

/// Descriptor for `UpdatePreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVQcmVmZXJlbmNlc1JlcXVlc3QSNQoUc2hvd19vbl9sZWFkZXJib2FyZHMYASABKA'
    'hIAFISc2hvd09uTGVhZGVyYm9hcmRziAEBEisKD3Nob3dfb25fcHJvZmlsZRgCIAEoCEgBUg1z'
    'aG93T25Qcm9maWxliAEBEi4KEHN0cmVha19yZW1pbmRlcnMYAyABKAhIAlIPc3RyZWFrUmVtaW'
    '5kZXJziAEBQhcKFV9zaG93X29uX2xlYWRlcmJvYXJkc0ISChBfc2hvd19vbl9wcm9maWxlQhMK'
    'EV9zdHJlYWtfcmVtaW5kZXJz');

@$core.Deprecated('Use updatePreferencesResponseDescriptor instead')
const UpdatePreferencesResponse$json = {
  '1': 'UpdatePreferencesResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `UpdatePreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVQcmVmZXJlbmNlc1Jlc3BvbnNlEj4KC3ByZWZlcmVuY2VzGAEgASgLMhwudG9rdW'
        'x5LnF1ZXN0LnYxLlByZWZlcmVuY2VzUgtwcmVmZXJlbmNlcw==');

@$core.Deprecated('Use rewardDescriptor instead')
const Reward$json = {
  '1': 'Reward',
  '2': [
    {'1': 'coins', '3': 1, '4': 1, '5': 5, '10': 'coins'},
    {'1': 'xp', '3': 2, '4': 1, '5': 5, '10': 'xp'},
    {
      '1': 'badge',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badge'
    },
  ],
};

/// Descriptor for `Reward`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rewardDescriptor = $convert.base64Decode(
    'CgZSZXdhcmQSFAoFY29pbnMYASABKAVSBWNvaW5zEg4KAnhwGAIgASgFUgJ4cBIsCgViYWRnZR'
    'gDIAEoCzIWLnRva3VseS5xdWVzdC52MS5CYWRnZVIFYmFkZ2U=');

@$core.Deprecated('Use missionDescriptor instead')
const Mission$json = {
  '1': 'Mission',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'key', '3': 2, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'period',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.MissionPeriod',
      '10': 'period'
    },
    {
      '1': 'difficulty',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.MissionDifficulty',
      '10': 'difficulty'
    },
    {
      '1': 'title',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'description',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
    {'1': 'emoji', '3': 7, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'progress', '3': 8, '4': 1, '5': 3, '10': 'progress'},
    {'1': 'target', '3': 9, '4': 1, '5': 3, '10': 'target'},
    {
      '1': 'state',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.MissionState',
      '10': 'state'
    },
    {
      '1': 'reward',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Reward',
      '10': 'reward'
    },
    {'1': 'period_start', '3': 12, '4': 1, '5': 9, '10': 'periodStart'},
    {
      '1': 'ends_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {
      '1': 'completed_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'completedAt'
    },
    {
      '1': 'claimed_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'claimedAt'
    },
    {'1': 'rerolled', '3': 16, '4': 1, '5': 8, '10': 'rerolled'},
    {'1': 'path', '3': 17, '4': 1, '5': 9, '10': 'path'},
  ],
};

/// Descriptor for `Mission`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List missionDescriptor = $convert.base64Decode(
    'CgdNaXNzaW9uEg4KAmlkGAEgASgJUgJpZBIQCgNrZXkYAiABKAlSA2tleRI2CgZwZXJpb2QYAy'
    'ABKA4yHi50b2t1bHkucXVlc3QudjEuTWlzc2lvblBlcmlvZFIGcGVyaW9kEkIKCmRpZmZpY3Vs'
    'dHkYBCABKA4yIi50b2t1bHkucXVlc3QudjEuTWlzc2lvbkRpZmZpY3VsdHlSCmRpZmZpY3VsdH'
    'kSNQoFdGl0bGUYBSABKAsyHy50b2t1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRleHRSBXRpdGxl'
    'EkEKC2Rlc2NyaXB0aW9uGAYgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0Ug'
    'tkZXNjcmlwdGlvbhIUCgVlbW9qaRgHIAEoCVIFZW1vamkSGgoIcHJvZ3Jlc3MYCCABKANSCHBy'
    'b2dyZXNzEhYKBnRhcmdldBgJIAEoA1IGdGFyZ2V0EjMKBXN0YXRlGAogASgOMh0udG9rdWx5Ln'
    'F1ZXN0LnYxLk1pc3Npb25TdGF0ZVIFc3RhdGUSLwoGcmV3YXJkGAsgASgLMhcudG9rdWx5LnF1'
    'ZXN0LnYxLlJld2FyZFIGcmV3YXJkEiEKDHBlcmlvZF9zdGFydBgMIAEoCVILcGVyaW9kU3Rhcn'
    'QSMwoHZW5kc19hdBgNIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmVuZHNBdBI9'
    'Cgxjb21wbGV0ZWRfYXQYDiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtjb21wbG'
    'V0ZWRBdBI5CgpjbGFpbWVkX2F0GA8gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJ'
    'Y2xhaW1lZEF0EhoKCHJlcm9sbGVkGBAgASgIUghyZXJvbGxlZBISCgRwYXRoGBEgASgJUgRwYX'
    'Ro');

@$core.Deprecated('Use dailyBonusDescriptor instead')
const DailyBonus$json = {
  '1': 'DailyBonus',
  '2': [
    {
      '1': 'reward',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Reward',
      '10': 'reward'
    },
    {'1': 'claimed', '3': 2, '4': 1, '5': 5, '10': 'claimed'},
    {'1': 'required', '3': 3, '4': 1, '5': 5, '10': 'required'},
    {'1': 'granted', '3': 4, '4': 1, '5': 8, '10': 'granted'},
  ],
};

/// Descriptor for `DailyBonus`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dailyBonusDescriptor = $convert.base64Decode(
    'CgpEYWlseUJvbnVzEi8KBnJld2FyZBgBIAEoCzIXLnRva3VseS5xdWVzdC52MS5SZXdhcmRSBn'
    'Jld2FyZBIYCgdjbGFpbWVkGAIgASgFUgdjbGFpbWVkEhoKCHJlcXVpcmVkGAMgASgFUghyZXF1'
    'aXJlZBIYCgdncmFudGVkGAQgASgIUgdncmFudGVk');

@$core.Deprecated('Use listMissionsRequestDescriptor instead')
const ListMissionsRequest$json = {
  '1': 'ListMissionsRequest',
};

/// Descriptor for `ListMissionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMissionsRequestDescriptor =
    $convert.base64Decode('ChNMaXN0TWlzc2lvbnNSZXF1ZXN0');

@$core.Deprecated('Use listMissionsResponseDescriptor instead')
const ListMissionsResponse$json = {
  '1': 'ListMissionsResponse',
  '2': [
    {
      '1': 'daily',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '10': 'daily'
    },
    {
      '1': 'weekly',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '10': 'weekly'
    },
    {
      '1': 'daily_bonus',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.DailyBonus',
      '10': 'dailyBonus'
    },
    {'1': 'rerolls_left', '3': 4, '4': 1, '5': 5, '10': 'rerollsLeft'},
    {
      '1': 'unclaimed',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '10': 'unclaimed'
    },
    {
      '1': 'daily_resets_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'dailyResetsAt'
    },
    {
      '1': 'weekly_resets_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'weeklyResetsAt'
    },
  ],
};

/// Descriptor for `ListMissionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMissionsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TWlzc2lvbnNSZXNwb25zZRIuCgVkYWlseRgBIAMoCzIYLnRva3VseS5xdWVzdC52MS'
    '5NaXNzaW9uUgVkYWlseRIwCgZ3ZWVrbHkYAiABKAsyGC50b2t1bHkucXVlc3QudjEuTWlzc2lv'
    'blIGd2Vla2x5EjwKC2RhaWx5X2JvbnVzGAMgASgLMhsudG9rdWx5LnF1ZXN0LnYxLkRhaWx5Qm'
    '9udXNSCmRhaWx5Qm9udXMSIQoMcmVyb2xsc19sZWZ0GAQgASgFUgtyZXJvbGxzTGVmdBI2Cgl1'
    'bmNsYWltZWQYBSADKAsyGC50b2t1bHkucXVlc3QudjEuTWlzc2lvblIJdW5jbGFpbWVkEkIKD2'
    'RhaWx5X3Jlc2V0c19hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDWRhaWx5'
    'UmVzZXRzQXQSRAoQd2Vla2x5X3Jlc2V0c19hdBgHIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW'
    '1lc3RhbXBSDndlZWtseVJlc2V0c0F0');

@$core.Deprecated('Use claimMissionRequestDescriptor instead')
const ClaimMissionRequest$json = {
  '1': 'ClaimMissionRequest',
  '2': [
    {'1': 'mission_id', '3': 1, '4': 1, '5': 9, '10': 'missionId'},
  ],
};

/// Descriptor for `ClaimMissionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List claimMissionRequestDescriptor = $convert.base64Decode(
    'ChNDbGFpbU1pc3Npb25SZXF1ZXN0Eh0KCm1pc3Npb25faWQYASABKAlSCW1pc3Npb25JZA==');

@$core.Deprecated('Use claimMissionResponseDescriptor instead')
const ClaimMissionResponse$json = {
  '1': 'ClaimMissionResponse',
  '2': [
    {
      '1': 'mission',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '10': 'mission'
    },
    {
      '1': 'reward',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Reward',
      '10': 'reward'
    },
    {
      '1': 'bonus',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Reward',
      '10': 'bonus'
    },
    {'1': 'granted', '3': 4, '4': 1, '5': 8, '10': 'granted'},
    {
      '1': 'progress',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Progress',
      '10': 'progress'
    },
    {
      '1': 'daily_bonus',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.DailyBonus',
      '10': 'dailyBonus'
    },
  ],
};

/// Descriptor for `ClaimMissionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List claimMissionResponseDescriptor = $convert.base64Decode(
    'ChRDbGFpbU1pc3Npb25SZXNwb25zZRIyCgdtaXNzaW9uGAEgASgLMhgudG9rdWx5LnF1ZXN0Ln'
    'YxLk1pc3Npb25SB21pc3Npb24SLwoGcmV3YXJkGAIgASgLMhcudG9rdWx5LnF1ZXN0LnYxLlJl'
    'd2FyZFIGcmV3YXJkEi0KBWJvbnVzGAMgASgLMhcudG9rdWx5LnF1ZXN0LnYxLlJld2FyZFIFYm'
    '9udXMSGAoHZ3JhbnRlZBgEIAEoCFIHZ3JhbnRlZBI1Cghwcm9ncmVzcxgFIAEoCzIZLnRva3Vs'
    'eS5xdWVzdC52MS5Qcm9ncmVzc1IIcHJvZ3Jlc3MSPAoLZGFpbHlfYm9udXMYBiABKAsyGy50b2'
    't1bHkucXVlc3QudjEuRGFpbHlCb251c1IKZGFpbHlCb251cw==');

@$core.Deprecated('Use rerollMissionRequestDescriptor instead')
const RerollMissionRequest$json = {
  '1': 'RerollMissionRequest',
  '2': [
    {'1': 'mission_id', '3': 1, '4': 1, '5': 9, '10': 'missionId'},
  ],
};

/// Descriptor for `RerollMissionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rerollMissionRequestDescriptor = $convert.base64Decode(
    'ChRSZXJvbGxNaXNzaW9uUmVxdWVzdBIdCgptaXNzaW9uX2lkGAEgASgJUgltaXNzaW9uSWQ=');

@$core.Deprecated('Use rerollMissionResponseDescriptor instead')
const RerollMissionResponse$json = {
  '1': 'RerollMissionResponse',
  '2': [
    {
      '1': 'mission',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '10': 'mission'
    },
    {'1': 'rerolls_left', '3': 2, '4': 1, '5': 5, '10': 'rerollsLeft'},
  ],
};

/// Descriptor for `RerollMissionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rerollMissionResponseDescriptor = $convert.base64Decode(
    'ChVSZXJvbGxNaXNzaW9uUmVzcG9uc2USMgoHbWlzc2lvbhgBIAEoCzIYLnRva3VseS5xdWVzdC'
    '52MS5NaXNzaW9uUgdtaXNzaW9uEiEKDHJlcm9sbHNfbGVmdBgCIAEoBVILcmVyb2xsc0xlZnQ=');

@$core.Deprecated('Use badgeDescriptor instead')
const Badge$json = {
  '1': 'Badge',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'family', '3': 2, '4': 1, '5': 9, '10': 'family'},
    {'1': 'line', '3': 3, '4': 1, '5': 9, '10': 'line'},
    {
      '1': 'tier',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.BadgeTier',
      '10': 'tier'
    },
    {
      '1': 'name',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {
      '1': 'description',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
    {'1': 'emoji', '3': 7, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'secret', '3': 8, '4': 1, '5': 8, '10': 'secret'},
    {
      '1': 'title',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'rarity',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.BadgeRarity',
      '10': 'rarity'
    },
    {'1': 'owner_share', '3': 11, '4': 1, '5': 1, '10': 'ownerShare'},
    {'1': 'owned', '3': 12, '4': 1, '5': 8, '10': 'owned'},
    {
      '1': 'earned_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'earnedAt'
    },
    {'1': 'progress', '3': 14, '4': 1, '5': 3, '10': 'progress'},
    {'1': 'target', '3': 15, '4': 1, '5': 3, '10': 'target'},
    {'1': 'times', '3': 16, '4': 1, '5': 5, '10': 'times'},
  ],
};

/// Descriptor for `Badge`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List badgeDescriptor = $convert.base64Decode(
    'CgVCYWRnZRIQCgNrZXkYASABKAlSA2tleRIWCgZmYW1pbHkYAiABKAlSBmZhbWlseRISCgRsaW'
    '5lGAMgASgJUgRsaW5lEi4KBHRpZXIYBCABKA4yGi50b2t1bHkucXVlc3QudjEuQmFkZ2VUaWVy'
    'UgR0aWVyEjMKBG5hbWUYBSABKAsyHy50b2t1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRleHRSBG'
    '5hbWUSQQoLZGVzY3JpcHRpb24YBiABKAsyHy50b2t1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRl'
    'eHRSC2Rlc2NyaXB0aW9uEhQKBWVtb2ppGAcgASgJUgVlbW9qaRIWCgZzZWNyZXQYCCABKAhSBn'
    'NlY3JldBI1CgV0aXRsZRgJIAEoCzIfLnRva3VseS5jb21tb24udjEuTG9jYWxpemVkVGV4dFIF'
    'dGl0bGUSNAoGcmFyaXR5GAogASgOMhwudG9rdWx5LnF1ZXN0LnYxLkJhZGdlUmFyaXR5UgZyYX'
    'JpdHkSHwoLb3duZXJfc2hhcmUYCyABKAFSCm93bmVyU2hhcmUSFAoFb3duZWQYDCABKAhSBW93'
    'bmVkEjcKCWVhcm5lZF9hdBgNIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCGVhcm'
    '5lZEF0EhoKCHByb2dyZXNzGA4gASgDUghwcm9ncmVzcxIWCgZ0YXJnZXQYDyABKANSBnRhcmdl'
    'dBIUCgV0aW1lcxgQIAEoBVIFdGltZXM=');

@$core.Deprecated('Use badgeFamilyDescriptor instead')
const BadgeFamily$json = {
  '1': 'BadgeFamily',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'name',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'badges',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badges'
    },
    {'1': 'owned_count', '3': 5, '4': 1, '5': 5, '10': 'ownedCount'},
  ],
};

/// Descriptor for `BadgeFamily`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List badgeFamilyDescriptor = $convert.base64Decode(
    'CgtCYWRnZUZhbWlseRIQCgNrZXkYASABKAlSA2tleRIzCgRuYW1lGAIgASgLMh8udG9rdWx5Lm'
    'NvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgRuYW1lEhQKBWVtb2ppGAMgASgJUgVlbW9qaRIuCgZi'
    'YWRnZXMYBCADKAsyFi50b2t1bHkucXVlc3QudjEuQmFkZ2VSBmJhZGdlcxIfCgtvd25lZF9jb3'
    'VudBgFIAEoBVIKb3duZWRDb3VudA==');

@$core.Deprecated('Use listBadgeCatalogRequestDescriptor instead')
const ListBadgeCatalogRequest$json = {
  '1': 'ListBadgeCatalogRequest',
};

/// Descriptor for `ListBadgeCatalogRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBadgeCatalogRequestDescriptor =
    $convert.base64Decode('ChdMaXN0QmFkZ2VDYXRhbG9nUmVxdWVzdA==');

@$core.Deprecated('Use listBadgeCatalogResponseDescriptor instead')
const ListBadgeCatalogResponse$json = {
  '1': 'ListBadgeCatalogResponse',
  '2': [
    {
      '1': 'families',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.BadgeFamily',
      '10': 'families'
    },
    {'1': 'owned_count', '3': 2, '4': 1, '5': 5, '10': 'ownedCount'},
    {'1': 'total_count', '3': 3, '4': 1, '5': 5, '10': 'totalCount'},
  ],
};

/// Descriptor for `ListBadgeCatalogResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBadgeCatalogResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0QmFkZ2VDYXRhbG9nUmVzcG9uc2USOAoIZmFtaWxpZXMYASADKAsyHC50b2t1bHkucX'
    'Vlc3QudjEuQmFkZ2VGYW1pbHlSCGZhbWlsaWVzEh8KC293bmVkX2NvdW50GAIgASgFUgpvd25l'
    'ZENvdW50Eh8KC3RvdGFsX2NvdW50GAMgASgFUgp0b3RhbENvdW50');

@$core.Deprecated('Use getBadgeRequestDescriptor instead')
const GetBadgeRequest$json = {
  '1': 'GetBadgeRequest',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
  ],
};

/// Descriptor for `GetBadgeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBadgeRequestDescriptor =
    $convert.base64Decode('Cg9HZXRCYWRnZVJlcXVlc3QSEAoDa2V5GAEgASgJUgNrZXk=');

@$core.Deprecated('Use getBadgeResponseDescriptor instead')
const GetBadgeResponse$json = {
  '1': 'GetBadgeResponse',
  '2': [
    {
      '1': 'badge',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badge'
    },
    {
      '1': 'friend_owners',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friendOwners'
    },
    {
      '1': 'friend_owner_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'friendOwnerCount'
    },
  ],
};

/// Descriptor for `GetBadgeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBadgeResponseDescriptor = $convert.base64Decode(
    'ChBHZXRCYWRnZVJlc3BvbnNlEiwKBWJhZGdlGAEgASgLMhYudG9rdWx5LnF1ZXN0LnYxLkJhZG'
    'dlUgViYWRnZRJCCg1mcmllbmRfb3duZXJzGAIgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2Vy'
    'U3VtbWFyeVIMZnJpZW5kT3duZXJzEiwKEmZyaWVuZF9vd25lcl9jb3VudBgDIAEoBVIQZnJpZW'
    '5kT3duZXJDb3VudA==');

@$core.Deprecated('Use listUserBadgesRequestDescriptor instead')
const ListUserBadgesRequest$json = {
  '1': 'ListUserBadgesRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListUserBadgesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserBadgesRequestDescriptor =
    $convert.base64Decode(
        'ChVMaXN0VXNlckJhZGdlc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use listUserBadgesResponseDescriptor instead')
const ListUserBadgesResponse$json = {
  '1': 'ListUserBadgesResponse',
  '2': [
    {
      '1': 'badges',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badges'
    },
    {
      '1': 'showcase',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'showcase'
    },
    {
      '1': 'title',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Title',
      '10': 'title'
    },
    {'1': 'hidden', '3': 4, '4': 1, '5': 8, '10': 'hidden'},
  ],
};

/// Descriptor for `ListUserBadgesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserBadgesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0VXNlckJhZGdlc1Jlc3BvbnNlEi4KBmJhZGdlcxgBIAMoCzIWLnRva3VseS5xdWVzdC'
    '52MS5CYWRnZVIGYmFkZ2VzEjIKCHNob3djYXNlGAIgAygLMhYudG9rdWx5LnF1ZXN0LnYxLkJh'
    'ZGdlUghzaG93Y2FzZRIsCgV0aXRsZRgDIAEoCzIWLnRva3VseS5xdWVzdC52MS5UaXRsZVIFdG'
    'l0bGUSFgoGaGlkZGVuGAQgASgIUgZoaWRkZW4=');

@$core.Deprecated('Use setShowcaseRequestDescriptor instead')
const SetShowcaseRequest$json = {
  '1': 'SetShowcaseRequest',
  '2': [
    {'1': 'badge_keys', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'badgeKeys'},
  ],
};

/// Descriptor for `SetShowcaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setShowcaseRequestDescriptor = $convert.base64Decode(
    'ChJTZXRTaG93Y2FzZVJlcXVlc3QSYgoKYmFkZ2Vfa2V5cxgBIAMoCUJDukgHkgEEEAUYAYK1GA'
    '9UT09fTUFOWV9CQURHRVOKtRgiCg9yZXBlYXRlZC51bmlxdWUSD0RVUExJQ0FURV9CQURHRVIJ'
    'YmFkZ2VLZXlz');

@$core.Deprecated('Use setShowcaseResponseDescriptor instead')
const SetShowcaseResponse$json = {
  '1': 'SetShowcaseResponse',
  '2': [
    {
      '1': 'showcase',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'showcase'
    },
  ],
};

/// Descriptor for `SetShowcaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setShowcaseResponseDescriptor = $convert.base64Decode(
    'ChNTZXRTaG93Y2FzZVJlc3BvbnNlEjIKCHNob3djYXNlGAEgAygLMhYudG9rdWx5LnF1ZXN0Ln'
    'YxLkJhZGdlUghzaG93Y2FzZQ==');

@$core.Deprecated('Use setTitleRequestDescriptor instead')
const SetTitleRequest$json = {
  '1': 'SetTitleRequest',
  '2': [
    {'1': 'badge_key', '3': 1, '4': 1, '5': 9, '10': 'badgeKey'},
  ],
};

/// Descriptor for `SetTitleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setTitleRequestDescriptor = $convert.base64Decode(
    'Cg9TZXRUaXRsZVJlcXVlc3QSGwoJYmFkZ2Vfa2V5GAEgASgJUghiYWRnZUtleQ==');

@$core.Deprecated('Use setTitleResponseDescriptor instead')
const SetTitleResponse$json = {
  '1': 'SetTitleResponse',
  '2': [
    {
      '1': 'title',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Title',
      '10': 'title'
    },
  ],
};

/// Descriptor for `SetTitleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setTitleResponseDescriptor = $convert.base64Decode(
    'ChBTZXRUaXRsZVJlc3BvbnNlEiwKBXRpdGxlGAEgASgLMhYudG9rdWx5LnF1ZXN0LnYxLlRpdG'
    'xlUgV0aXRsZQ==');

@$core.Deprecated('Use streakDescriptor instead')
const Streak$json = {
  '1': 'Streak',
  '2': [
    {
      '1': 'friend',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friend'
    },
    {'1': 'days', '3': 2, '4': 1, '5': 5, '10': 'days'},
    {'1': 'best_days', '3': 3, '4': 1, '5': 5, '10': 'bestDays'},
    {
      '1': 'state',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.StreakState',
      '10': 'state'
    },
    {
      '1': 'waiting_on',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.StreakTurn',
      '10': 'waitingOn'
    },
    {
      '1': 'expires_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'next_milestone', '3': 7, '4': 1, '5': 5, '10': 'nextMilestone'},
    {'1': 'started_on', '3': 8, '4': 1, '5': 9, '10': 'startedOn'},
    {'1': 'lost_days', '3': 9, '4': 1, '5': 5, '10': 'lostDays'},
    {
      '1': 'lost_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lostAt'
    },
    {
      '1': 'restorable_until',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'restorableUntil'
    },
  ],
};

/// Descriptor for `Streak`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streakDescriptor = $convert.base64Decode(
    'CgZTdHJlYWsSNQoGZnJpZW5kGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeV'
    'IGZnJpZW5kEhIKBGRheXMYAiABKAVSBGRheXMSGwoJYmVzdF9kYXlzGAMgASgFUghiZXN0RGF5'
    'cxIyCgVzdGF0ZRgEIAEoDjIcLnRva3VseS5xdWVzdC52MS5TdHJlYWtTdGF0ZVIFc3RhdGUSOg'
    'oKd2FpdGluZ19vbhgFIAEoDjIbLnRva3VseS5xdWVzdC52MS5TdHJlYWtUdXJuUgl3YWl0aW5n'
    'T24SOQoKZXhwaXJlc19hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cG'
    'lyZXNBdBIlCg5uZXh0X21pbGVzdG9uZRgHIAEoBVINbmV4dE1pbGVzdG9uZRIdCgpzdGFydGVk'
    'X29uGAggASgJUglzdGFydGVkT24SGwoJbG9zdF9kYXlzGAkgASgFUghsb3N0RGF5cxIzCgdsb3'
    'N0X2F0GAogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIGbG9zdEF0EkUKEHJlc3Rv'
    'cmFibGVfdW50aWwYCyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg9yZXN0b3JhYm'
    'xlVW50aWw=');

@$core.Deprecated('Use restoreOfferDescriptor instead')
const RestoreOffer$json = {
  '1': 'RestoreOffer',
  '2': [
    {'1': 'cost_coins', '3': 1, '4': 1, '5': 5, '10': 'costCoins'},
    {'1': 'available', '3': 2, '4': 1, '5': 8, '10': 'available'},
    {
      '1': 'available_again_on',
      '3': 3,
      '4': 1,
      '5': 9,
      '10': 'availableAgainOn'
    },
  ],
};

/// Descriptor for `RestoreOffer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List restoreOfferDescriptor = $convert.base64Decode(
    'CgxSZXN0b3JlT2ZmZXISHQoKY29zdF9jb2lucxgBIAEoBVIJY29zdENvaW5zEhwKCWF2YWlsYW'
    'JsZRgCIAEoCFIJYXZhaWxhYmxlEiwKEmF2YWlsYWJsZV9hZ2Fpbl9vbhgDIAEoCVIQYXZhaWxh'
    'YmxlQWdhaW5Pbg==');

@$core.Deprecated('Use listStreaksRequestDescriptor instead')
const ListStreaksRequest$json = {
  '1': 'ListStreaksRequest',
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

/// Descriptor for `ListStreaksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStreaksRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0U3RyZWFrc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUG'
    'FnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listStreaksResponseDescriptor instead')
const ListStreaksResponse$json = {
  '1': 'ListStreaksResponse',
  '2': [
    {
      '1': 'streaks',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Streak',
      '10': 'streaks'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {
      '1': 'restore',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.RestoreOffer',
      '10': 'restore'
    },
  ],
};

/// Descriptor for `ListStreaksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStreaksResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0U3RyZWFrc1Jlc3BvbnNlEjEKB3N0cmVha3MYASADKAsyFy50b2t1bHkucXVlc3Qudj'
    'EuU3RyZWFrUgdzdHJlYWtzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJ'
    'bmZvUgRwYWdlEjcKB3Jlc3RvcmUYAyABKAsyHS50b2t1bHkucXVlc3QudjEuUmVzdG9yZU9mZm'
    'VyUgdyZXN0b3Jl');

@$core.Deprecated('Use getStreakRequestDescriptor instead')
const GetStreakRequest$json = {
  '1': 'GetStreakRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetStreakRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreakRequestDescriptor = $convert.base64Decode(
    'ChBHZXRTdHJlYWtSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use getStreakResponseDescriptor instead')
const GetStreakResponse$json = {
  '1': 'GetStreakResponse',
  '2': [
    {
      '1': 'streak',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Streak',
      '10': 'streak'
    },
    {
      '1': 'restore',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.RestoreOffer',
      '10': 'restore'
    },
  ],
};

/// Descriptor for `GetStreakResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreakResponseDescriptor = $convert.base64Decode(
    'ChFHZXRTdHJlYWtSZXNwb25zZRIvCgZzdHJlYWsYASABKAsyFy50b2t1bHkucXVlc3QudjEuU3'
    'RyZWFrUgZzdHJlYWsSNwoHcmVzdG9yZRgCIAEoCzIdLnRva3VseS5xdWVzdC52MS5SZXN0b3Jl'
    'T2ZmZXJSB3Jlc3RvcmU=');

@$core.Deprecated('Use restoreStreakRequestDescriptor instead')
const RestoreStreakRequest$json = {
  '1': 'RestoreStreakRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RestoreStreakRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List restoreStreakRequestDescriptor =
    $convert.base64Decode(
        'ChRSZXN0b3JlU3RyZWFrUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use restoreStreakResponseDescriptor instead')
const RestoreStreakResponse$json = {
  '1': 'RestoreStreakResponse',
  '2': [
    {
      '1': 'streak',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Streak',
      '10': 'streak'
    },
    {'1': 'coins_spent', '3': 2, '4': 1, '5': 5, '10': 'coinsSpent'},
  ],
};

/// Descriptor for `RestoreStreakResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List restoreStreakResponseDescriptor = $convert.base64Decode(
    'ChVSZXN0b3JlU3RyZWFrUmVzcG9uc2USLwoGc3RyZWFrGAEgASgLMhcudG9rdWx5LnF1ZXN0Ln'
    'YxLlN0cmVha1IGc3RyZWFrEh8KC2NvaW5zX3NwZW50GAIgASgFUgpjb2luc1NwZW50');

@$core.Deprecated('Use leaderboardDescriptor instead')
const Leaderboard$json = {
  '1': 'Leaderboard',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'name',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'unit',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'unit'
    },
    {
      '1': 'periods',
      '3': 5,
      '4': 3,
      '5': 14,
      '6': '.tokuly.quest.v1.LeaderboardPeriod',
      '10': 'periods'
    },
  ],
};

/// Descriptor for `Leaderboard`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaderboardDescriptor = $convert.base64Decode(
    'CgtMZWFkZXJib2FyZBIQCgNrZXkYASABKAlSA2tleRIzCgRuYW1lGAIgASgLMh8udG9rdWx5Lm'
    'NvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgRuYW1lEhQKBWVtb2ppGAMgASgJUgVlbW9qaRIzCgR1'
    'bml0GAQgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgR1bml0EjwKB3Blcm'
    'lvZHMYBSADKA4yIi50b2t1bHkucXVlc3QudjEuTGVhZGVyYm9hcmRQZXJpb2RSB3BlcmlvZHM=');

@$core.Deprecated('Use leaderboardEntryDescriptor instead')
const LeaderboardEntry$json = {
  '1': 'LeaderboardEntry',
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
    {'1': 'value', '3': 3, '4': 1, '5': 3, '10': 'value'},
    {'1': 'me', '3': 4, '4': 1, '5': 8, '10': 'me'},
    {'1': 'level', '3': 5, '4': 1, '5': 5, '10': 'level'},
    {
      '1': 'title',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Title',
      '10': 'title'
    },
  ],
};

/// Descriptor for `LeaderboardEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaderboardEntryDescriptor = $convert.base64Decode(
    'ChBMZWFkZXJib2FyZEVudHJ5EhIKBHJhbmsYASABKAVSBHJhbmsSMQoEdXNlchgCIAEoCzIdLn'
    'Rva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZXISFAoFdmFsdWUYAyABKANSBXZhbHVl'
    'Eg4KAm1lGAQgASgIUgJtZRIUCgVsZXZlbBgFIAEoBVIFbGV2ZWwSLAoFdGl0bGUYBiABKAsyFi'
    '50b2t1bHkucXVlc3QudjEuVGl0bGVSBXRpdGxl');

@$core.Deprecated('Use listLeaderboardsRequestDescriptor instead')
const ListLeaderboardsRequest$json = {
  '1': 'ListLeaderboardsRequest',
};

/// Descriptor for `ListLeaderboardsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLeaderboardsRequestDescriptor =
    $convert.base64Decode('ChdMaXN0TGVhZGVyYm9hcmRzUmVxdWVzdA==');

@$core.Deprecated('Use listLeaderboardsResponseDescriptor instead')
const ListLeaderboardsResponse$json = {
  '1': 'ListLeaderboardsResponse',
  '2': [
    {
      '1': 'boards',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Leaderboard',
      '10': 'boards'
    },
  ],
};

/// Descriptor for `ListLeaderboardsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLeaderboardsResponseDescriptor =
    $convert.base64Decode(
        'ChhMaXN0TGVhZGVyYm9hcmRzUmVzcG9uc2USNAoGYm9hcmRzGAEgAygLMhwudG9rdWx5LnF1ZX'
        'N0LnYxLkxlYWRlcmJvYXJkUgZib2FyZHM=');

@$core.Deprecated('Use getLeaderboardRequestDescriptor instead')
const GetLeaderboardRequest$json = {
  '1': 'GetLeaderboardRequest',
  '2': [
    {'1': 'board', '3': 1, '4': 1, '5': 9, '10': 'board'},
    {
      '1': 'period',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.LeaderboardPeriod',
      '10': 'period'
    },
    {'1': 'limit', '3': 3, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `GetLeaderboardRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLeaderboardRequestDescriptor = $convert.base64Decode(
    'ChVHZXRMZWFkZXJib2FyZFJlcXVlc3QSFAoFYm9hcmQYASABKAlSBWJvYXJkEjoKBnBlcmlvZB'
    'gCIAEoDjIiLnRva3VseS5xdWVzdC52MS5MZWFkZXJib2FyZFBlcmlvZFIGcGVyaW9kEhQKBWxp'
    'bWl0GAMgASgFUgVsaW1pdA==');

@$core.Deprecated('Use getLeaderboardResponseDescriptor instead')
const GetLeaderboardResponse$json = {
  '1': 'GetLeaderboardResponse',
  '2': [
    {
      '1': 'board',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Leaderboard',
      '10': 'board'
    },
    {
      '1': 'period',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.LeaderboardPeriod',
      '10': 'period'
    },
    {'1': 'period_start', '3': 3, '4': 1, '5': 9, '10': 'periodStart'},
    {'1': 'period_end', '3': 4, '4': 1, '5': 9, '10': 'periodEnd'},
    {
      '1': 'entries',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.LeaderboardEntry',
      '10': 'entries'
    },
    {
      '1': 'me',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LeaderboardEntry',
      '10': 'me'
    },
    {'1': 'ranked_count', '3': 7, '4': 1, '5': 5, '10': 'rankedCount'},
  ],
};

/// Descriptor for `GetLeaderboardResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLeaderboardResponseDescriptor = $convert.base64Decode(
    'ChZHZXRMZWFkZXJib2FyZFJlc3BvbnNlEjIKBWJvYXJkGAEgASgLMhwudG9rdWx5LnF1ZXN0Ln'
    'YxLkxlYWRlcmJvYXJkUgVib2FyZBI6CgZwZXJpb2QYAiABKA4yIi50b2t1bHkucXVlc3QudjEu'
    'TGVhZGVyYm9hcmRQZXJpb2RSBnBlcmlvZBIhCgxwZXJpb2Rfc3RhcnQYAyABKAlSC3BlcmlvZF'
    'N0YXJ0Eh0KCnBlcmlvZF9lbmQYBCABKAlSCXBlcmlvZEVuZBI7CgdlbnRyaWVzGAUgAygLMiEu'
    'dG9rdWx5LnF1ZXN0LnYxLkxlYWRlcmJvYXJkRW50cnlSB2VudHJpZXMSMQoCbWUYBiABKAsyIS'
    '50b2t1bHkucXVlc3QudjEuTGVhZGVyYm9hcmRFbnRyeVICbWUSIQoMcmFua2VkX2NvdW50GAcg'
    'ASgFUgtyYW5rZWRDb3VudA==');

@$core.Deprecated('Use seasonDescriptor instead')
const Season$json = {
  '1': 'Season',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'name',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'starts_on', '3': 3, '4': 1, '5': 9, '10': 'startsOn'},
    {'1': 'ends_on', '3': 4, '4': 1, '5': 9, '10': 'endsOn'},
    {'1': 'xp', '3': 5, '4': 1, '5': 3, '10': 'xp'},
    {'1': 'rank', '3': 6, '4': 1, '5': 5, '10': 'rank'},
    {'1': 'group_size', '3': 7, '4': 1, '5': 5, '10': 'groupSize'},
    {'1': 'badge_rank', '3': 8, '4': 1, '5': 5, '10': 'badgeRank'},
    {
      '1': 'badge',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badge'
    },
    {'1': 'final', '3': 10, '4': 1, '5': 8, '10': 'final'},
    {'1': 'badge_won', '3': 11, '4': 1, '5': 8, '10': 'badgeWon'},
    {
      '1': 'ends_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
  ],
};

/// Descriptor for `Season`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List seasonDescriptor = $convert.base64Decode(
    'CgZTZWFzb24SDgoCaWQYASABKAlSAmlkEjMKBG5hbWUYAiABKAsyHy50b2t1bHkuY29tbW9uLn'
    'YxLkxvY2FsaXplZFRleHRSBG5hbWUSGwoJc3RhcnRzX29uGAMgASgJUghzdGFydHNPbhIXCgdl'
    'bmRzX29uGAQgASgJUgZlbmRzT24SDgoCeHAYBSABKANSAnhwEhIKBHJhbmsYBiABKAVSBHJhbm'
    'sSHQoKZ3JvdXBfc2l6ZRgHIAEoBVIJZ3JvdXBTaXplEh0KCmJhZGdlX3JhbmsYCCABKAVSCWJh'
    'ZGdlUmFuaxIsCgViYWRnZRgJIAEoCzIWLnRva3VseS5xdWVzdC52MS5CYWRnZVIFYmFkZ2USFA'
    'oFZmluYWwYCiABKAhSBWZpbmFsEhsKCWJhZGdlX3dvbhgLIAEoCFIIYmFkZ2VXb24SMwoHZW5k'
    'c19hdBgMIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmVuZHNBdA==');

@$core.Deprecated('Use getSeasonRequestDescriptor instead')
const GetSeasonRequest$json = {
  '1': 'GetSeasonRequest',
};

/// Descriptor for `GetSeasonRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSeasonRequestDescriptor =
    $convert.base64Decode('ChBHZXRTZWFzb25SZXF1ZXN0');

@$core.Deprecated('Use getSeasonResponseDescriptor instead')
const GetSeasonResponse$json = {
  '1': 'GetSeasonResponse',
  '2': [
    {
      '1': 'season',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Season',
      '10': 'season'
    },
  ],
};

/// Descriptor for `GetSeasonResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSeasonResponseDescriptor = $convert.base64Decode(
    'ChFHZXRTZWFzb25SZXNwb25zZRIvCgZzZWFzb24YASABKAsyFy50b2t1bHkucXVlc3QudjEuU2'
    'Vhc29uUgZzZWFzb24=');

@$core.Deprecated('Use listSeasonResultsRequestDescriptor instead')
const ListSeasonResultsRequest$json = {
  '1': 'ListSeasonResultsRequest',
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

/// Descriptor for `ListSeasonResultsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSeasonResultsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0U2Vhc29uUmVzdWx0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listSeasonResultsResponseDescriptor instead')
const ListSeasonResultsResponse$json = {
  '1': 'ListSeasonResultsResponse',
  '2': [
    {
      '1': 'seasons',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.Season',
      '10': 'seasons'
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

/// Descriptor for `ListSeasonResultsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSeasonResultsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0U2Vhc29uUmVzdWx0c1Jlc3BvbnNlEjEKB3NlYXNvbnMYASADKAsyFy50b2t1bHkucX'
    'Vlc3QudjEuU2Vhc29uUgdzZWFzb25zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYx'
    'LlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use awardBadgeRequestDescriptor instead')
const AwardBadgeRequest$json = {
  '1': 'AwardBadgeRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'badge_key', '3': 2, '4': 1, '5': 9, '10': 'badgeKey'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `AwardBadgeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List awardBadgeRequestDescriptor = $convert.base64Decode(
    'ChFBd2FyZEJhZGdlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSGwoJYmFkZ2Vfa2'
    'V5GAIgASgJUghiYWRnZUtleRIWCgZyZWFzb24YAyABKAlSBnJlYXNvbg==');

@$core.Deprecated('Use awardBadgeResponseDescriptor instead')
const AwardBadgeResponse$json = {
  '1': 'AwardBadgeResponse',
  '2': [
    {'1': 'awarded', '3': 1, '4': 1, '5': 8, '10': 'awarded'},
    {
      '1': 'badge',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '10': 'badge'
    },
  ],
};

/// Descriptor for `AwardBadgeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List awardBadgeResponseDescriptor = $convert.base64Decode(
    'ChJBd2FyZEJhZGdlUmVzcG9uc2USGAoHYXdhcmRlZBgBIAEoCFIHYXdhcmRlZBIsCgViYWRnZR'
    'gCIAEoCzIWLnRva3VseS5xdWVzdC52MS5CYWRnZVIFYmFkZ2U=');

@$core.Deprecated('Use revokeBadgeRequestDescriptor instead')
const RevokeBadgeRequest$json = {
  '1': 'RevokeBadgeRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'badge_key', '3': 2, '4': 1, '5': 9, '10': 'badgeKey'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RevokeBadgeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeBadgeRequestDescriptor = $convert.base64Decode(
    'ChJSZXZva2VCYWRnZVJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhsKCWJhZGdlX2'
    'tleRgCIAEoCVIIYmFkZ2VLZXkSFgoGcmVhc29uGAMgASgJUgZyZWFzb24=');

@$core.Deprecated('Use revokeBadgeResponseDescriptor instead')
const RevokeBadgeResponse$json = {
  '1': 'RevokeBadgeResponse',
  '2': [
    {'1': 'revoked', '3': 1, '4': 1, '5': 8, '10': 'revoked'},
  ],
};

/// Descriptor for `RevokeBadgeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeBadgeResponseDescriptor =
    $convert.base64Decode(
        'ChNSZXZva2VCYWRnZVJlc3BvbnNlEhgKB3Jldm9rZWQYASABKAhSB3Jldm9rZWQ=');

@$core.Deprecated('Use badgeActionDescriptor instead')
const BadgeAction$json = {
  '1': 'BadgeAction',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'staff_id', '3': 2, '4': 1, '5': 9, '10': 'staffId'},
    {'1': 'user_id', '3': 3, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'badge_key', '3': 4, '4': 1, '5': 9, '10': 'badgeKey'},
    {
      '1': 'kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.BadgeActionKind',
      '10': 'kind'
    },
    {'1': 'reason', '3': 6, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'changed', '3': 7, '4': 1, '5': 8, '10': 'changed'},
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `BadgeAction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List badgeActionDescriptor = $convert.base64Decode(
    'CgtCYWRnZUFjdGlvbhIOCgJpZBgBIAEoCVICaWQSGQoIc3RhZmZfaWQYAiABKAlSB3N0YWZmSW'
    'QSFwoHdXNlcl9pZBgDIAEoCVIGdXNlcklkEhsKCWJhZGdlX2tleRgEIAEoCVIIYmFkZ2VLZXkS'
    'NAoEa2luZBgFIAEoDjIgLnRva3VseS5xdWVzdC52MS5CYWRnZUFjdGlvbktpbmRSBGtpbmQSFg'
    'oGcmVhc29uGAYgASgJUgZyZWFzb24SGAoHY2hhbmdlZBgHIAEoCFIHY2hhbmdlZBI5CgpjcmVh'
    'dGVkX2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use listBadgeActionsRequestDescriptor instead')
const ListBadgeActionsRequest$json = {
  '1': 'ListBadgeActionsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListBadgeActionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBadgeActionsRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QmFkZ2VBY3Rpb25zUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSFAoFbG'
        'ltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use listBadgeActionsResponseDescriptor instead')
const ListBadgeActionsResponse$json = {
  '1': 'ListBadgeActionsResponse',
  '2': [
    {
      '1': 'actions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.BadgeAction',
      '10': 'actions'
    },
  ],
};

/// Descriptor for `ListBadgeActionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBadgeActionsResponseDescriptor =
    $convert.base64Decode(
        'ChhMaXN0QmFkZ2VBY3Rpb25zUmVzcG9uc2USNgoHYWN0aW9ucxgBIAMoCzIcLnRva3VseS5xdW'
        'VzdC52MS5CYWRnZUFjdGlvblIHYWN0aW9ucw==');

@$core.Deprecated('Use questEventDescriptor instead')
const QuestEvent$json = {
  '1': 'QuestEvent',
  '2': [
    {
      '1': 'xp_gained',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.XpGained',
      '9': 0,
      '10': 'xpGained'
    },
    {
      '1': 'level_up',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LevelUp',
      '9': 0,
      '10': 'levelUp'
    },
    {
      '1': 'badge_unlocked',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Badge',
      '9': 0,
      '10': 'badgeUnlocked'
    },
    {
      '1': 'mission_completed',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Mission',
      '9': 0,
      '10': 'missionCompleted'
    },
    {
      '1': 'streak_changed',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.StreakChanged',
      '9': 0,
      '10': 'streakChanged'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `QuestEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questEventDescriptor = $convert.base64Decode(
    'CgpRdWVzdEV2ZW50EjgKCXhwX2dhaW5lZBgBIAEoCzIZLnRva3VseS5xdWVzdC52MS5YcEdhaW'
    '5lZEgAUgh4cEdhaW5lZBI1CghsZXZlbF91cBgCIAEoCzIYLnRva3VseS5xdWVzdC52MS5MZXZl'
    'bFVwSABSB2xldmVsVXASPwoOYmFkZ2VfdW5sb2NrZWQYAyABKAsyFi50b2t1bHkucXVlc3Qudj'
    'EuQmFkZ2VIAFINYmFkZ2VVbmxvY2tlZBJHChFtaXNzaW9uX2NvbXBsZXRlZBgEIAEoCzIYLnRv'
    'a3VseS5xdWVzdC52MS5NaXNzaW9uSABSEG1pc3Npb25Db21wbGV0ZWQSRwoOc3RyZWFrX2NoYW'
    '5nZWQYBSABKAsyHi50b2t1bHkucXVlc3QudjEuU3RyZWFrQ2hhbmdlZEgAUg1zdHJlYWtDaGFu'
    'Z2VkQgcKBWV2ZW50');

@$core.Deprecated('Use xpGainedDescriptor instead')
const XpGained$json = {
  '1': 'XpGained',
  '2': [
    {'1': 'xp', '3': 1, '4': 1, '5': 5, '10': 'xp'},
    {
      '1': 'sources',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.quest.v1.XpDaySource',
      '10': 'sources'
    },
    {
      '1': 'level',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LevelProgress',
      '10': 'level'
    },
    {'1': 'xp_today', '3': 4, '4': 1, '5': 5, '10': 'xpToday'},
  ],
};

/// Descriptor for `XpGained`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List xpGainedDescriptor = $convert.base64Decode(
    'CghYcEdhaW5lZBIOCgJ4cBgBIAEoBVICeHASNgoHc291cmNlcxgCIAMoCzIcLnRva3VseS5xdW'
    'VzdC52MS5YcERheVNvdXJjZVIHc291cmNlcxI0CgVsZXZlbBgDIAEoCzIeLnRva3VseS5xdWVz'
    'dC52MS5MZXZlbFByb2dyZXNzUgVsZXZlbBIZCgh4cF90b2RheRgEIAEoBVIHeHBUb2RheQ==');

@$core.Deprecated('Use levelUpDescriptor instead')
const LevelUp$json = {
  '1': 'LevelUp',
  '2': [
    {'1': 'level', '3': 1, '4': 1, '5': 5, '10': 'level'},
    {'1': 'coins', '3': 2, '4': 1, '5': 5, '10': 'coins'},
    {
      '1': 'progress',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.LevelProgress',
      '10': 'progress'
    },
  ],
};

/// Descriptor for `LevelUp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List levelUpDescriptor = $convert.base64Decode(
    'CgdMZXZlbFVwEhQKBWxldmVsGAEgASgFUgVsZXZlbBIUCgVjb2lucxgCIAEoBVIFY29pbnMSOg'
    'oIcHJvZ3Jlc3MYAyABKAsyHi50b2t1bHkucXVlc3QudjEuTGV2ZWxQcm9ncmVzc1IIcHJvZ3Jl'
    'c3M=');

@$core.Deprecated('Use streakChangedDescriptor instead')
const StreakChanged$json = {
  '1': 'StreakChanged',
  '2': [
    {
      '1': 'streak',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.quest.v1.Streak',
      '10': 'streak'
    },
    {
      '1': 'change',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.quest.v1.StreakChange',
      '10': 'change'
    },
  ],
};

/// Descriptor for `StreakChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streakChangedDescriptor = $convert.base64Decode(
    'Cg1TdHJlYWtDaGFuZ2VkEi8KBnN0cmVhaxgBIAEoCzIXLnRva3VseS5xdWVzdC52MS5TdHJlYW'
    'tSBnN0cmVhaxI1CgZjaGFuZ2UYAiABKA4yHS50b2t1bHkucXVlc3QudjEuU3RyZWFrQ2hhbmdl'
    'UgZjaGFuZ2U=');

const $core.Map<$core.String, $core.dynamic> QuestServiceBase$json = {
  '1': 'QuestService',
  '2': [
    {
      '1': 'GetProgress',
      '2': '.tokuly.quest.v1.GetProgressRequest',
      '3': '.tokuly.quest.v1.GetProgressResponse'
    },
    {
      '1': 'ListXpHistory',
      '2': '.tokuly.quest.v1.ListXpHistoryRequest',
      '3': '.tokuly.quest.v1.ListXpHistoryResponse'
    },
    {
      '1': 'ListEarningRules',
      '2': '.tokuly.quest.v1.ListEarningRulesRequest',
      '3': '.tokuly.quest.v1.ListEarningRulesResponse'
    },
    {
      '1': 'GetProfile',
      '2': '.tokuly.quest.v1.GetProfileRequest',
      '3': '.tokuly.quest.v1.GetProfileResponse'
    },
    {
      '1': 'GetPreferences',
      '2': '.tokuly.quest.v1.GetPreferencesRequest',
      '3': '.tokuly.quest.v1.GetPreferencesResponse'
    },
    {
      '1': 'UpdatePreferences',
      '2': '.tokuly.quest.v1.UpdatePreferencesRequest',
      '3': '.tokuly.quest.v1.UpdatePreferencesResponse'
    },
  ],
};

@$core.Deprecated('Use questServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    QuestServiceBase$messageJson = {
  '.tokuly.quest.v1.GetProgressRequest': GetProgressRequest$json,
  '.tokuly.quest.v1.GetProgressResponse': GetProgressResponse$json,
  '.tokuly.quest.v1.Progress': Progress$json,
  '.tokuly.quest.v1.LevelProgress': LevelProgress$json,
  '.tokuly.quest.v1.SourceProgress': SourceProgress$json,
  '.tokuly.quest.v1.XpSource': XpSource$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.quest.v1.Title': Title$json,
  '.tokuly.quest.v1.ListXpHistoryRequest': ListXpHistoryRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.quest.v1.ListXpHistoryResponse': ListXpHistoryResponse$json,
  '.tokuly.quest.v1.XpDay': XpDay$json,
  '.tokuly.quest.v1.XpDaySource': XpDaySource$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.quest.v1.ListEarningRulesRequest': ListEarningRulesRequest$json,
  '.tokuly.quest.v1.ListEarningRulesResponse': ListEarningRulesResponse$json,
  '.tokuly.quest.v1.EarningRule': EarningRule$json,
  '.tokuly.quest.v1.LevelCurve': LevelCurve$json,
  '.tokuly.quest.v1.GetProfileRequest': GetProfileRequest$json,
  '.tokuly.quest.v1.GetProfileResponse': GetProfileResponse$json,
  '.tokuly.quest.v1.QuestProfile': QuestProfile$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.quest.v1.Badge': Badge$json,
  '.tokuly.quest.v1.Streak': Streak$json,
  '.tokuly.quest.v1.GetPreferencesRequest': GetPreferencesRequest$json,
  '.tokuly.quest.v1.GetPreferencesResponse': GetPreferencesResponse$json,
  '.tokuly.quest.v1.Preferences': Preferences$json,
  '.tokuly.quest.v1.UpdatePreferencesRequest': UpdatePreferencesRequest$json,
  '.tokuly.quest.v1.UpdatePreferencesResponse': UpdatePreferencesResponse$json,
};

/// Descriptor for `QuestService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List questServiceDescriptor = $convert.base64Decode(
    'CgxRdWVzdFNlcnZpY2USWAoLR2V0UHJvZ3Jlc3MSIy50b2t1bHkucXVlc3QudjEuR2V0UHJvZ3'
    'Jlc3NSZXF1ZXN0GiQudG9rdWx5LnF1ZXN0LnYxLkdldFByb2dyZXNzUmVzcG9uc2USXgoNTGlz'
    'dFhwSGlzdG9yeRIlLnRva3VseS5xdWVzdC52MS5MaXN0WHBIaXN0b3J5UmVxdWVzdBomLnRva3'
    'VseS5xdWVzdC52MS5MaXN0WHBIaXN0b3J5UmVzcG9uc2USZwoQTGlzdEVhcm5pbmdSdWxlcxIo'
    'LnRva3VseS5xdWVzdC52MS5MaXN0RWFybmluZ1J1bGVzUmVxdWVzdBopLnRva3VseS5xdWVzdC'
    '52MS5MaXN0RWFybmluZ1J1bGVzUmVzcG9uc2USVQoKR2V0UHJvZmlsZRIiLnRva3VseS5xdWVz'
    'dC52MS5HZXRQcm9maWxlUmVxdWVzdBojLnRva3VseS5xdWVzdC52MS5HZXRQcm9maWxlUmVzcG'
    '9uc2USYQoOR2V0UHJlZmVyZW5jZXMSJi50b2t1bHkucXVlc3QudjEuR2V0UHJlZmVyZW5jZXNS'
    'ZXF1ZXN0GicudG9rdWx5LnF1ZXN0LnYxLkdldFByZWZlcmVuY2VzUmVzcG9uc2USagoRVXBkYX'
    'RlUHJlZmVyZW5jZXMSKS50b2t1bHkucXVlc3QudjEuVXBkYXRlUHJlZmVyZW5jZXNSZXF1ZXN0'
    'GioudG9rdWx5LnF1ZXN0LnYxLlVwZGF0ZVByZWZlcmVuY2VzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> MissionServiceBase$json = {
  '1': 'MissionService',
  '2': [
    {
      '1': 'ListMissions',
      '2': '.tokuly.quest.v1.ListMissionsRequest',
      '3': '.tokuly.quest.v1.ListMissionsResponse'
    },
    {
      '1': 'ClaimMission',
      '2': '.tokuly.quest.v1.ClaimMissionRequest',
      '3': '.tokuly.quest.v1.ClaimMissionResponse'
    },
    {
      '1': 'RerollMission',
      '2': '.tokuly.quest.v1.RerollMissionRequest',
      '3': '.tokuly.quest.v1.RerollMissionResponse'
    },
  ],
};

@$core.Deprecated('Use missionServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MissionServiceBase$messageJson = {
  '.tokuly.quest.v1.ListMissionsRequest': ListMissionsRequest$json,
  '.tokuly.quest.v1.ListMissionsResponse': ListMissionsResponse$json,
  '.tokuly.quest.v1.Mission': Mission$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.quest.v1.Reward': Reward$json,
  '.tokuly.quest.v1.Badge': Badge$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.quest.v1.DailyBonus': DailyBonus$json,
  '.tokuly.quest.v1.ClaimMissionRequest': ClaimMissionRequest$json,
  '.tokuly.quest.v1.ClaimMissionResponse': ClaimMissionResponse$json,
  '.tokuly.quest.v1.Progress': Progress$json,
  '.tokuly.quest.v1.LevelProgress': LevelProgress$json,
  '.tokuly.quest.v1.SourceProgress': SourceProgress$json,
  '.tokuly.quest.v1.XpSource': XpSource$json,
  '.tokuly.quest.v1.Title': Title$json,
  '.tokuly.quest.v1.RerollMissionRequest': RerollMissionRequest$json,
  '.tokuly.quest.v1.RerollMissionResponse': RerollMissionResponse$json,
};

/// Descriptor for `MissionService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List missionServiceDescriptor = $convert.base64Decode(
    'Cg5NaXNzaW9uU2VydmljZRJbCgxMaXN0TWlzc2lvbnMSJC50b2t1bHkucXVlc3QudjEuTGlzdE'
    '1pc3Npb25zUmVxdWVzdBolLnRva3VseS5xdWVzdC52MS5MaXN0TWlzc2lvbnNSZXNwb25zZRJb'
    'CgxDbGFpbU1pc3Npb24SJC50b2t1bHkucXVlc3QudjEuQ2xhaW1NaXNzaW9uUmVxdWVzdBolLn'
    'Rva3VseS5xdWVzdC52MS5DbGFpbU1pc3Npb25SZXNwb25zZRJeCg1SZXJvbGxNaXNzaW9uEiUu'
    'dG9rdWx5LnF1ZXN0LnYxLlJlcm9sbE1pc3Npb25SZXF1ZXN0GiYudG9rdWx5LnF1ZXN0LnYxLl'
    'Jlcm9sbE1pc3Npb25SZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> BadgeServiceBase$json = {
  '1': 'BadgeService',
  '2': [
    {
      '1': 'ListBadgeCatalog',
      '2': '.tokuly.quest.v1.ListBadgeCatalogRequest',
      '3': '.tokuly.quest.v1.ListBadgeCatalogResponse'
    },
    {
      '1': 'GetBadge',
      '2': '.tokuly.quest.v1.GetBadgeRequest',
      '3': '.tokuly.quest.v1.GetBadgeResponse'
    },
    {
      '1': 'ListUserBadges',
      '2': '.tokuly.quest.v1.ListUserBadgesRequest',
      '3': '.tokuly.quest.v1.ListUserBadgesResponse'
    },
    {
      '1': 'SetShowcase',
      '2': '.tokuly.quest.v1.SetShowcaseRequest',
      '3': '.tokuly.quest.v1.SetShowcaseResponse'
    },
    {
      '1': 'SetTitle',
      '2': '.tokuly.quest.v1.SetTitleRequest',
      '3': '.tokuly.quest.v1.SetTitleResponse'
    },
  ],
};

@$core.Deprecated('Use badgeServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    BadgeServiceBase$messageJson = {
  '.tokuly.quest.v1.ListBadgeCatalogRequest': ListBadgeCatalogRequest$json,
  '.tokuly.quest.v1.ListBadgeCatalogResponse': ListBadgeCatalogResponse$json,
  '.tokuly.quest.v1.BadgeFamily': BadgeFamily$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.quest.v1.Badge': Badge$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.quest.v1.GetBadgeRequest': GetBadgeRequest$json,
  '.tokuly.quest.v1.GetBadgeResponse': GetBadgeResponse$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.quest.v1.ListUserBadgesRequest': ListUserBadgesRequest$json,
  '.tokuly.quest.v1.ListUserBadgesResponse': ListUserBadgesResponse$json,
  '.tokuly.quest.v1.Title': Title$json,
  '.tokuly.quest.v1.SetShowcaseRequest': SetShowcaseRequest$json,
  '.tokuly.quest.v1.SetShowcaseResponse': SetShowcaseResponse$json,
  '.tokuly.quest.v1.SetTitleRequest': SetTitleRequest$json,
  '.tokuly.quest.v1.SetTitleResponse': SetTitleResponse$json,
};

/// Descriptor for `BadgeService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List badgeServiceDescriptor = $convert.base64Decode(
    'CgxCYWRnZVNlcnZpY2USZwoQTGlzdEJhZGdlQ2F0YWxvZxIoLnRva3VseS5xdWVzdC52MS5MaX'
    'N0QmFkZ2VDYXRhbG9nUmVxdWVzdBopLnRva3VseS5xdWVzdC52MS5MaXN0QmFkZ2VDYXRhbG9n'
    'UmVzcG9uc2USTwoIR2V0QmFkZ2USIC50b2t1bHkucXVlc3QudjEuR2V0QmFkZ2VSZXF1ZXN0Gi'
    'EudG9rdWx5LnF1ZXN0LnYxLkdldEJhZGdlUmVzcG9uc2USYQoOTGlzdFVzZXJCYWRnZXMSJi50'
    'b2t1bHkucXVlc3QudjEuTGlzdFVzZXJCYWRnZXNSZXF1ZXN0GicudG9rdWx5LnF1ZXN0LnYxLk'
    'xpc3RVc2VyQmFkZ2VzUmVzcG9uc2USWAoLU2V0U2hvd2Nhc2USIy50b2t1bHkucXVlc3QudjEu'
    'U2V0U2hvd2Nhc2VSZXF1ZXN0GiQudG9rdWx5LnF1ZXN0LnYxLlNldFNob3djYXNlUmVzcG9uc2'
    'USTwoIU2V0VGl0bGUSIC50b2t1bHkucXVlc3QudjEuU2V0VGl0bGVSZXF1ZXN0GiEudG9rdWx5'
    'LnF1ZXN0LnYxLlNldFRpdGxlUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> StreakServiceBase$json = {
  '1': 'StreakService',
  '2': [
    {
      '1': 'ListStreaks',
      '2': '.tokuly.quest.v1.ListStreaksRequest',
      '3': '.tokuly.quest.v1.ListStreaksResponse'
    },
    {
      '1': 'GetStreak',
      '2': '.tokuly.quest.v1.GetStreakRequest',
      '3': '.tokuly.quest.v1.GetStreakResponse'
    },
    {
      '1': 'RestoreStreak',
      '2': '.tokuly.quest.v1.RestoreStreakRequest',
      '3': '.tokuly.quest.v1.RestoreStreakResponse'
    },
  ],
};

@$core.Deprecated('Use streakServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StreakServiceBase$messageJson = {
  '.tokuly.quest.v1.ListStreaksRequest': ListStreaksRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.quest.v1.ListStreaksResponse': ListStreaksResponse$json,
  '.tokuly.quest.v1.Streak': Streak$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.quest.v1.RestoreOffer': RestoreOffer$json,
  '.tokuly.quest.v1.GetStreakRequest': GetStreakRequest$json,
  '.tokuly.quest.v1.GetStreakResponse': GetStreakResponse$json,
  '.tokuly.quest.v1.RestoreStreakRequest': RestoreStreakRequest$json,
  '.tokuly.quest.v1.RestoreStreakResponse': RestoreStreakResponse$json,
};

/// Descriptor for `StreakService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List streakServiceDescriptor = $convert.base64Decode(
    'Cg1TdHJlYWtTZXJ2aWNlElgKC0xpc3RTdHJlYWtzEiMudG9rdWx5LnF1ZXN0LnYxLkxpc3RTdH'
    'JlYWtzUmVxdWVzdBokLnRva3VseS5xdWVzdC52MS5MaXN0U3RyZWFrc1Jlc3BvbnNlElIKCUdl'
    'dFN0cmVhaxIhLnRva3VseS5xdWVzdC52MS5HZXRTdHJlYWtSZXF1ZXN0GiIudG9rdWx5LnF1ZX'
    'N0LnYxLkdldFN0cmVha1Jlc3BvbnNlEl4KDVJlc3RvcmVTdHJlYWsSJS50b2t1bHkucXVlc3Qu'
    'djEuUmVzdG9yZVN0cmVha1JlcXVlc3QaJi50b2t1bHkucXVlc3QudjEuUmVzdG9yZVN0cmVha1'
    'Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> LeaderboardServiceBase$json = {
  '1': 'LeaderboardService',
  '2': [
    {
      '1': 'ListLeaderboards',
      '2': '.tokuly.quest.v1.ListLeaderboardsRequest',
      '3': '.tokuly.quest.v1.ListLeaderboardsResponse'
    },
    {
      '1': 'GetLeaderboard',
      '2': '.tokuly.quest.v1.GetLeaderboardRequest',
      '3': '.tokuly.quest.v1.GetLeaderboardResponse'
    },
    {
      '1': 'GetSeason',
      '2': '.tokuly.quest.v1.GetSeasonRequest',
      '3': '.tokuly.quest.v1.GetSeasonResponse'
    },
    {
      '1': 'ListSeasonResults',
      '2': '.tokuly.quest.v1.ListSeasonResultsRequest',
      '3': '.tokuly.quest.v1.ListSeasonResultsResponse'
    },
  ],
};

@$core.Deprecated('Use leaderboardServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LeaderboardServiceBase$messageJson = {
  '.tokuly.quest.v1.ListLeaderboardsRequest': ListLeaderboardsRequest$json,
  '.tokuly.quest.v1.ListLeaderboardsResponse': ListLeaderboardsResponse$json,
  '.tokuly.quest.v1.Leaderboard': Leaderboard$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.quest.v1.GetLeaderboardRequest': GetLeaderboardRequest$json,
  '.tokuly.quest.v1.GetLeaderboardResponse': GetLeaderboardResponse$json,
  '.tokuly.quest.v1.LeaderboardEntry': LeaderboardEntry$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.quest.v1.Title': Title$json,
  '.tokuly.quest.v1.GetSeasonRequest': GetSeasonRequest$json,
  '.tokuly.quest.v1.GetSeasonResponse': GetSeasonResponse$json,
  '.tokuly.quest.v1.Season': Season$json,
  '.tokuly.quest.v1.Badge': Badge$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.quest.v1.ListSeasonResultsRequest': ListSeasonResultsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.quest.v1.ListSeasonResultsResponse': ListSeasonResultsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `LeaderboardService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List leaderboardServiceDescriptor = $convert.base64Decode(
    'ChJMZWFkZXJib2FyZFNlcnZpY2USZwoQTGlzdExlYWRlcmJvYXJkcxIoLnRva3VseS5xdWVzdC'
    '52MS5MaXN0TGVhZGVyYm9hcmRzUmVxdWVzdBopLnRva3VseS5xdWVzdC52MS5MaXN0TGVhZGVy'
    'Ym9hcmRzUmVzcG9uc2USYQoOR2V0TGVhZGVyYm9hcmQSJi50b2t1bHkucXVlc3QudjEuR2V0TG'
    'VhZGVyYm9hcmRSZXF1ZXN0GicudG9rdWx5LnF1ZXN0LnYxLkdldExlYWRlcmJvYXJkUmVzcG9u'
    'c2USUgoJR2V0U2Vhc29uEiEudG9rdWx5LnF1ZXN0LnYxLkdldFNlYXNvblJlcXVlc3QaIi50b2'
    't1bHkucXVlc3QudjEuR2V0U2Vhc29uUmVzcG9uc2USagoRTGlzdFNlYXNvblJlc3VsdHMSKS50'
    'b2t1bHkucXVlc3QudjEuTGlzdFNlYXNvblJlc3VsdHNSZXF1ZXN0GioudG9rdWx5LnF1ZXN0Ln'
    'YxLkxpc3RTZWFzb25SZXN1bHRzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> QuestAdminServiceBase$json = {
  '1': 'QuestAdminService',
  '2': [
    {
      '1': 'AwardBadge',
      '2': '.tokuly.quest.v1.AwardBadgeRequest',
      '3': '.tokuly.quest.v1.AwardBadgeResponse'
    },
    {
      '1': 'RevokeBadge',
      '2': '.tokuly.quest.v1.RevokeBadgeRequest',
      '3': '.tokuly.quest.v1.RevokeBadgeResponse'
    },
    {
      '1': 'ListBadgeActions',
      '2': '.tokuly.quest.v1.ListBadgeActionsRequest',
      '3': '.tokuly.quest.v1.ListBadgeActionsResponse'
    },
  ],
};

@$core.Deprecated('Use questAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    QuestAdminServiceBase$messageJson = {
  '.tokuly.quest.v1.AwardBadgeRequest': AwardBadgeRequest$json,
  '.tokuly.quest.v1.AwardBadgeResponse': AwardBadgeResponse$json,
  '.tokuly.quest.v1.Badge': Badge$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.quest.v1.RevokeBadgeRequest': RevokeBadgeRequest$json,
  '.tokuly.quest.v1.RevokeBadgeResponse': RevokeBadgeResponse$json,
  '.tokuly.quest.v1.ListBadgeActionsRequest': ListBadgeActionsRequest$json,
  '.tokuly.quest.v1.ListBadgeActionsResponse': ListBadgeActionsResponse$json,
  '.tokuly.quest.v1.BadgeAction': BadgeAction$json,
};

/// Descriptor for `QuestAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List questAdminServiceDescriptor = $convert.base64Decode(
    'ChFRdWVzdEFkbWluU2VydmljZRJVCgpBd2FyZEJhZGdlEiIudG9rdWx5LnF1ZXN0LnYxLkF3YX'
    'JkQmFkZ2VSZXF1ZXN0GiMudG9rdWx5LnF1ZXN0LnYxLkF3YXJkQmFkZ2VSZXNwb25zZRJYCgtS'
    'ZXZva2VCYWRnZRIjLnRva3VseS5xdWVzdC52MS5SZXZva2VCYWRnZVJlcXVlc3QaJC50b2t1bH'
    'kucXVlc3QudjEuUmV2b2tlQmFkZ2VSZXNwb25zZRJnChBMaXN0QmFkZ2VBY3Rpb25zEigudG9r'
    'dWx5LnF1ZXN0LnYxLkxpc3RCYWRnZUFjdGlvbnNSZXF1ZXN0GikudG9rdWx5LnF1ZXN0LnYxLk'
    'xpc3RCYWRnZUFjdGlvbnNSZXNwb25zZQ==');
