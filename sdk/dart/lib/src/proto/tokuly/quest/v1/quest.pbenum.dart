// This is a generated file - do not edit.
//
// Generated from tokuly/quest/v1/quest.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class MissionPeriod extends $pb.ProtobufEnum {
  static const MissionPeriod MISSION_PERIOD_UNSPECIFIED =
      MissionPeriod._(0, _omitEnumNames ? '' : 'MISSION_PERIOD_UNSPECIFIED');

  /// One local day.
  static const MissionPeriod MISSION_PERIOD_DAILY =
      MissionPeriod._(1, _omitEnumNames ? '' : 'MISSION_PERIOD_DAILY');

  /// Monday to Sunday.
  static const MissionPeriod MISSION_PERIOD_WEEKLY =
      MissionPeriod._(2, _omitEnumNames ? '' : 'MISSION_PERIOD_WEEKLY');

  static const $core.List<MissionPeriod> values = <MissionPeriod>[
    MISSION_PERIOD_UNSPECIFIED,
    MISSION_PERIOD_DAILY,
    MISSION_PERIOD_WEEKLY,
  ];

  static final $core.List<MissionPeriod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static MissionPeriod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MissionPeriod._(super.value, super.name);
}

class MissionDifficulty extends $pb.ProtobufEnum {
  static const MissionDifficulty MISSION_DIFFICULTY_UNSPECIFIED =
      MissionDifficulty._(
          0, _omitEnumNames ? '' : 'MISSION_DIFFICULTY_UNSPECIFIED');
  static const MissionDifficulty MISSION_DIFFICULTY_EASY =
      MissionDifficulty._(1, _omitEnumNames ? '' : 'MISSION_DIFFICULTY_EASY');
  static const MissionDifficulty MISSION_DIFFICULTY_NORMAL =
      MissionDifficulty._(2, _omitEnumNames ? '' : 'MISSION_DIFFICULTY_NORMAL');
  static const MissionDifficulty MISSION_DIFFICULTY_HARD =
      MissionDifficulty._(3, _omitEnumNames ? '' : 'MISSION_DIFFICULTY_HARD');

  static const $core.List<MissionDifficulty> values = <MissionDifficulty>[
    MISSION_DIFFICULTY_UNSPECIFIED,
    MISSION_DIFFICULTY_EASY,
    MISSION_DIFFICULTY_NORMAL,
    MISSION_DIFFICULTY_HARD,
  ];

  static final $core.List<MissionDifficulty?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static MissionDifficulty? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MissionDifficulty._(super.value, super.name);
}

class MissionState extends $pb.ProtobufEnum {
  static const MissionState MISSION_STATE_UNSPECIFIED =
      MissionState._(0, _omitEnumNames ? '' : 'MISSION_STATE_UNSPECIFIED');

  /// In progress.
  static const MissionState MISSION_STATE_ACTIVE =
      MissionState._(1, _omitEnumNames ? '' : 'MISSION_STATE_ACTIVE');

  /// Done; the reward waits to be claimed.
  static const MissionState MISSION_STATE_COMPLETED =
      MissionState._(2, _omitEnumNames ? '' : 'MISSION_STATE_COMPLETED');

  /// Reward collected.
  static const MissionState MISSION_STATE_CLAIMED =
      MissionState._(3, _omitEnumNames ? '' : 'MISSION_STATE_CLAIMED');

  /// Its period ended before it was completed.
  static const MissionState MISSION_STATE_EXPIRED =
      MissionState._(4, _omitEnumNames ? '' : 'MISSION_STATE_EXPIRED');

  static const $core.List<MissionState> values = <MissionState>[
    MISSION_STATE_UNSPECIFIED,
    MISSION_STATE_ACTIVE,
    MISSION_STATE_COMPLETED,
    MISSION_STATE_CLAIMED,
    MISSION_STATE_EXPIRED,
  ];

  static final $core.List<MissionState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static MissionState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MissionState._(super.value, super.name);
}

class BadgeTier extends $pb.ProtobufEnum {
  /// A badge that stands alone (no tiers).
  static const BadgeTier BADGE_TIER_UNSPECIFIED =
      BadgeTier._(0, _omitEnumNames ? '' : 'BADGE_TIER_UNSPECIFIED');
  static const BadgeTier BADGE_TIER_BRONZE =
      BadgeTier._(1, _omitEnumNames ? '' : 'BADGE_TIER_BRONZE');
  static const BadgeTier BADGE_TIER_SILVER =
      BadgeTier._(2, _omitEnumNames ? '' : 'BADGE_TIER_SILVER');
  static const BadgeTier BADGE_TIER_GOLD =
      BadgeTier._(3, _omitEnumNames ? '' : 'BADGE_TIER_GOLD');

  static const $core.List<BadgeTier> values = <BadgeTier>[
    BADGE_TIER_UNSPECIFIED,
    BADGE_TIER_BRONZE,
    BADGE_TIER_SILVER,
    BADGE_TIER_GOLD,
  ];

  static final $core.List<BadgeTier?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static BadgeTier? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BadgeTier._(super.value, super.name);
}

/// How many of the active players own a badge.
class BadgeRarity extends $pb.ProtobufEnum {
  /// Not known: not computed yet, or too few players are active for a share
  /// to say anything other than who owns it.
  static const BadgeRarity BADGE_RARITY_UNSPECIFIED =
      BadgeRarity._(0, _omitEnumNames ? '' : 'BADGE_RARITY_UNSPECIFIED');

  /// At least 40 %.
  static const BadgeRarity BADGE_RARITY_COMMON =
      BadgeRarity._(1, _omitEnumNames ? '' : 'BADGE_RARITY_COMMON');

  /// At least 15 %.
  static const BadgeRarity BADGE_RARITY_UNCOMMON =
      BadgeRarity._(2, _omitEnumNames ? '' : 'BADGE_RARITY_UNCOMMON');

  /// At least 5 %.
  static const BadgeRarity BADGE_RARITY_RARE =
      BadgeRarity._(3, _omitEnumNames ? '' : 'BADGE_RARITY_RARE');

  /// At least 1 %.
  static const BadgeRarity BADGE_RARITY_EPIC =
      BadgeRarity._(4, _omitEnumNames ? '' : 'BADGE_RARITY_EPIC');

  /// Less than 1 %.
  static const BadgeRarity BADGE_RARITY_LEGENDARY =
      BadgeRarity._(5, _omitEnumNames ? '' : 'BADGE_RARITY_LEGENDARY');

  static const $core.List<BadgeRarity> values = <BadgeRarity>[
    BADGE_RARITY_UNSPECIFIED,
    BADGE_RARITY_COMMON,
    BADGE_RARITY_UNCOMMON,
    BADGE_RARITY_RARE,
    BADGE_RARITY_EPIC,
    BADGE_RARITY_LEGENDARY,
  ];

  static final $core.List<BadgeRarity?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static BadgeRarity? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BadgeRarity._(super.value, super.name);
}

class StreakState extends $pb.ProtobufEnum {
  static const StreakState STREAK_STATE_UNSPECIFIED =
      StreakState._(0, _omitEnumNames ? '' : 'STREAK_STATE_UNSPECIFIED');

  /// No streak is running between the two.
  static const StreakState STREAK_STATE_NONE =
      StreakState._(1, _omitEnumNames ? '' : 'STREAK_STATE_NONE');

  /// Running.
  static const StreakState STREAK_STATE_ACTIVE =
      StreakState._(2, _omitEnumNames ? '' : 'STREAK_STATE_ACTIVE');

  /// Running, but it ends within 4 hours unless it is continued.
  static const StreakState STREAK_STATE_EXPIRING =
      StreakState._(3, _omitEnumNames ? '' : 'STREAK_STATE_EXPIRING');

  /// It ended within the last 24 hours and can still be restored.
  static const StreakState STREAK_STATE_LOST =
      StreakState._(4, _omitEnumNames ? '' : 'STREAK_STATE_LOST');

  static const $core.List<StreakState> values = <StreakState>[
    STREAK_STATE_UNSPECIFIED,
    STREAK_STATE_NONE,
    STREAK_STATE_ACTIVE,
    STREAK_STATE_EXPIRING,
    STREAK_STATE_LOST,
  ];

  static final $core.List<StreakState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static StreakState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StreakState._(super.value, super.name);
}

/// Whose part of the current day is still missing.
class StreakTurn extends $pb.ProtobufEnum {
  static const StreakTurn STREAK_TURN_UNSPECIFIED =
      StreakTurn._(0, _omitEnumNames ? '' : 'STREAK_TURN_UNSPECIFIED');

  /// Nobody's: the day is complete.
  static const StreakTurn STREAK_TURN_NONE =
      StreakTurn._(1, _omitEnumNames ? '' : 'STREAK_TURN_NONE');

  /// The caller still has to do something for the friend.
  static const StreakTurn STREAK_TURN_MINE =
      StreakTurn._(2, _omitEnumNames ? '' : 'STREAK_TURN_MINE');

  /// The friend still has to do something for the caller.
  static const StreakTurn STREAK_TURN_THEIRS =
      StreakTurn._(3, _omitEnumNames ? '' : 'STREAK_TURN_THEIRS');
  static const StreakTurn STREAK_TURN_BOTH =
      StreakTurn._(4, _omitEnumNames ? '' : 'STREAK_TURN_BOTH');

  static const $core.List<StreakTurn> values = <StreakTurn>[
    STREAK_TURN_UNSPECIFIED,
    STREAK_TURN_NONE,
    STREAK_TURN_MINE,
    STREAK_TURN_THEIRS,
    STREAK_TURN_BOTH,
  ];

  static final $core.List<StreakTurn?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static StreakTurn? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StreakTurn._(super.value, super.name);
}

class LeaderboardPeriod extends $pb.ProtobufEnum {
  static const LeaderboardPeriod LEADERBOARD_PERIOD_UNSPECIFIED =
      LeaderboardPeriod._(
          0, _omitEnumNames ? '' : 'LEADERBOARD_PERIOD_UNSPECIFIED');

  /// The current week, Monday to Sunday.
  static const LeaderboardPeriod LEADERBOARD_PERIOD_WEEK =
      LeaderboardPeriod._(1, _omitEnumNames ? '' : 'LEADERBOARD_PERIOD_WEEK');

  /// The current season (calendar month).
  static const LeaderboardPeriod LEADERBOARD_PERIOD_SEASON =
      LeaderboardPeriod._(2, _omitEnumNames ? '' : 'LEADERBOARD_PERIOD_SEASON');
  static const LeaderboardPeriod LEADERBOARD_PERIOD_ALL_TIME =
      LeaderboardPeriod._(
          3, _omitEnumNames ? '' : 'LEADERBOARD_PERIOD_ALL_TIME');

  static const $core.List<LeaderboardPeriod> values = <LeaderboardPeriod>[
    LEADERBOARD_PERIOD_UNSPECIFIED,
    LEADERBOARD_PERIOD_WEEK,
    LEADERBOARD_PERIOD_SEASON,
    LEADERBOARD_PERIOD_ALL_TIME,
  ];

  static final $core.List<LeaderboardPeriod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static LeaderboardPeriod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LeaderboardPeriod._(super.value, super.name);
}

class BadgeActionKind extends $pb.ProtobufEnum {
  static const BadgeActionKind BADGE_ACTION_KIND_UNSPECIFIED =
      BadgeActionKind._(
          0, _omitEnumNames ? '' : 'BADGE_ACTION_KIND_UNSPECIFIED');
  static const BadgeActionKind BADGE_ACTION_KIND_AWARDED =
      BadgeActionKind._(1, _omitEnumNames ? '' : 'BADGE_ACTION_KIND_AWARDED');
  static const BadgeActionKind BADGE_ACTION_KIND_REVOKED =
      BadgeActionKind._(2, _omitEnumNames ? '' : 'BADGE_ACTION_KIND_REVOKED');

  static const $core.List<BadgeActionKind> values = <BadgeActionKind>[
    BADGE_ACTION_KIND_UNSPECIFIED,
    BADGE_ACTION_KIND_AWARDED,
    BADGE_ACTION_KIND_REVOKED,
  ];

  static final $core.List<BadgeActionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static BadgeActionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BadgeActionKind._(super.value, super.name);
}

/// Why a `StreakChanged` was sent.
class StreakChange extends $pb.ProtobufEnum {
  static const StreakChange STREAK_CHANGE_UNSPECIFIED =
      StreakChange._(0, _omitEnumNames ? '' : 'STREAK_CHANGE_UNSPECIFIED');

  /// A day was completed: the streak started or grew.
  static const StreakChange STREAK_CHANGE_EXTENDED =
      StreakChange._(1, _omitEnumNames ? '' : 'STREAK_CHANGE_EXTENDED');

  /// As EXTENDED, and `streak.days` is a milestone.
  static const StreakChange STREAK_CHANGE_MILESTONE =
      StreakChange._(2, _omitEnumNames ? '' : 'STREAK_CHANGE_MILESTONE');

  /// It will end within 4 hours.
  static const StreakChange STREAK_CHANGE_EXPIRING =
      StreakChange._(3, _omitEnumNames ? '' : 'STREAK_CHANGE_EXPIRING');
  static const StreakChange STREAK_CHANGE_LOST =
      StreakChange._(4, _omitEnumNames ? '' : 'STREAK_CHANGE_LOST');
  static const StreakChange STREAK_CHANGE_RESTORED =
      StreakChange._(5, _omitEnumNames ? '' : 'STREAK_CHANGE_RESTORED');

  /// The friendship ended, and the streak with it.
  static const StreakChange STREAK_CHANGE_ENDED =
      StreakChange._(6, _omitEnumNames ? '' : 'STREAK_CHANGE_ENDED');

  static const $core.List<StreakChange> values = <StreakChange>[
    STREAK_CHANGE_UNSPECIFIED,
    STREAK_CHANGE_EXTENDED,
    STREAK_CHANGE_MILESTONE,
    STREAK_CHANGE_EXPIRING,
    STREAK_CHANGE_LOST,
    STREAK_CHANGE_RESTORED,
    STREAK_CHANGE_ENDED,
  ];

  static final $core.List<StreakChange?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static StreakChange? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StreakChange._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
