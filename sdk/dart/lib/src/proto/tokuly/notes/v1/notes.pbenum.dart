// This is a generated file - do not edit.
//
// Generated from tokuly/notes/v1/notes.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class RemoteMediaKind extends $pb.ProtobufEnum {
  static const RemoteMediaKind REMOTE_MEDIA_KIND_UNSPECIFIED =
      RemoteMediaKind._(
          0, _omitEnumNames ? '' : 'REMOTE_MEDIA_KIND_UNSPECIFIED');
  static const RemoteMediaKind REMOTE_MEDIA_KIND_VIDEO =
      RemoteMediaKind._(1, _omitEnumNames ? '' : 'REMOTE_MEDIA_KIND_VIDEO');
  static const RemoteMediaKind REMOTE_MEDIA_KIND_AUDIO =
      RemoteMediaKind._(2, _omitEnumNames ? '' : 'REMOTE_MEDIA_KIND_AUDIO');

  static const $core.List<RemoteMediaKind> values = <RemoteMediaKind>[
    REMOTE_MEDIA_KIND_UNSPECIFIED,
    REMOTE_MEDIA_KIND_VIDEO,
    REMOTE_MEDIA_KIND_AUDIO,
  ];

  static final $core.List<RemoteMediaKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RemoteMediaKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RemoteMediaKind._(super.value, super.name);
}

class TextStyle extends $pb.ProtobufEnum {
  static const TextStyle TEXT_STYLE_UNSPECIFIED =
      TextStyle._(0, _omitEnumNames ? '' : 'TEXT_STYLE_UNSPECIFIED');
  static const TextStyle TEXT_STYLE_BOLD =
      TextStyle._(1, _omitEnumNames ? '' : 'TEXT_STYLE_BOLD');
  static const TextStyle TEXT_STYLE_ITALIC =
      TextStyle._(2, _omitEnumNames ? '' : 'TEXT_STYLE_ITALIC');
  static const TextStyle TEXT_STYLE_STRIKE =
      TextStyle._(3, _omitEnumNames ? '' : 'TEXT_STYLE_STRIKE');
  static const TextStyle TEXT_STYLE_SMALL =
      TextStyle._(4, _omitEnumNames ? '' : 'TEXT_STYLE_SMALL');

  static const $core.List<TextStyle> values = <TextStyle>[
    TEXT_STYLE_UNSPECIFIED,
    TEXT_STYLE_BOLD,
    TEXT_STYLE_ITALIC,
    TEXT_STYLE_STRIKE,
    TEXT_STYLE_SMALL,
  ];

  static final $core.List<TextStyle?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static TextStyle? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TextStyle._(super.value, super.name);
}

class TextEffectKind extends $pb.ProtobufEnum {
  static const TextEffectKind TEXT_EFFECT_KIND_UNSPECIFIED =
      TextEffectKind._(0, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_UNSPECIFIED');
  static const TextEffectKind TEXT_EFFECT_KIND_TADA =
      TextEffectKind._(1, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_TADA');
  static const TextEffectKind TEXT_EFFECT_KIND_JELLY =
      TextEffectKind._(2, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_JELLY');
  static const TextEffectKind TEXT_EFFECT_KIND_JUMP =
      TextEffectKind._(3, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_JUMP');
  static const TextEffectKind TEXT_EFFECT_KIND_BOUNCE =
      TextEffectKind._(4, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_BOUNCE');
  static const TextEffectKind TEXT_EFFECT_KIND_SHAKE =
      TextEffectKind._(5, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_SHAKE');
  static const TextEffectKind TEXT_EFFECT_KIND_SPIN =
      TextEffectKind._(6, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_SPIN');
  static const TextEffectKind TEXT_EFFECT_KIND_RAINBOW =
      TextEffectKind._(7, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_RAINBOW');
  static const TextEffectKind TEXT_EFFECT_KIND_SPARKLE =
      TextEffectKind._(8, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_SPARKLE');

  /// Twice the size (no larger sizes exist).
  static const TextEffectKind TEXT_EFFECT_KIND_X2 =
      TextEffectKind._(9, _omitEnumNames ? '' : 'TEXT_EFFECT_KIND_X2');

  static const $core.List<TextEffectKind> values = <TextEffectKind>[
    TEXT_EFFECT_KIND_UNSPECIFIED,
    TEXT_EFFECT_KIND_TADA,
    TEXT_EFFECT_KIND_JELLY,
    TEXT_EFFECT_KIND_JUMP,
    TEXT_EFFECT_KIND_BOUNCE,
    TEXT_EFFECT_KIND_SHAKE,
    TEXT_EFFECT_KIND_SPIN,
    TEXT_EFFECT_KIND_RAINBOW,
    TEXT_EFFECT_KIND_SPARKLE,
    TEXT_EFFECT_KIND_X2,
  ];

  static final $core.List<TextEffectKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 9);
  static TextEffectKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TextEffectKind._(super.value, super.name);
}

/// Who sees how many votes each choice got.
class PollResultsVisibility extends $pb.ProtobufEnum {
  /// Same as ALWAYS.
  static const PollResultsVisibility POLL_RESULTS_VISIBILITY_UNSPECIFIED =
      PollResultsVisibility._(
          0, _omitEnumNames ? '' : 'POLL_RESULTS_VISIBILITY_UNSPECIFIED');
  static const PollResultsVisibility POLL_RESULTS_VISIBILITY_ALWAYS =
      PollResultsVisibility._(
          1, _omitEnumNames ? '' : 'POLL_RESULTS_VISIBILITY_ALWAYS');

  /// Once the reader voted (and for everyone once the poll ended).
  static const PollResultsVisibility POLL_RESULTS_VISIBILITY_AFTER_VOTING =
      PollResultsVisibility._(
          2, _omitEnumNames ? '' : 'POLL_RESULTS_VISIBILITY_AFTER_VOTING');

  /// Only once the poll ended (the author too).
  static const PollResultsVisibility POLL_RESULTS_VISIBILITY_AFTER_END =
      PollResultsVisibility._(
          3, _omitEnumNames ? '' : 'POLL_RESULTS_VISIBILITY_AFTER_END');

  static const $core.List<PollResultsVisibility> values =
      <PollResultsVisibility>[
    POLL_RESULTS_VISIBILITY_UNSPECIFIED,
    POLL_RESULTS_VISIBILITY_ALWAYS,
    POLL_RESULTS_VISIBILITY_AFTER_VOTING,
    POLL_RESULTS_VISIBILITY_AFTER_END,
  ];

  static final $core.List<PollResultsVisibility?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PollResultsVisibility? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PollResultsVisibility._(super.value, super.name);
}

/// The tabs of a profile's note list.
class UserTimelineFilter extends $pb.ProtobufEnum {
  /// Same as NOTES.
  static const UserTimelineFilter USER_TIMELINE_FILTER_UNSPECIFIED =
      UserTimelineFilter._(
          0, _omitEnumNames ? '' : 'USER_TIMELINE_FILTER_UNSPECIFIED');

  /// Notes, quotes and renotes; no replies.
  static const UserTimelineFilter USER_TIMELINE_FILTER_NOTES =
      UserTimelineFilter._(
          1, _omitEnumNames ? '' : 'USER_TIMELINE_FILTER_NOTES');

  /// Everything the user posted or renoted, replies included.
  static const UserTimelineFilter USER_TIMELINE_FILTER_WITH_REPLIES =
      UserTimelineFilter._(
          2, _omitEnumNames ? '' : 'USER_TIMELINE_FILTER_WITH_REPLIES');

  /// The user's notes that carry images or a video.
  static const UserTimelineFilter USER_TIMELINE_FILTER_MEDIA =
      UserTimelineFilter._(
          3, _omitEnumNames ? '' : 'USER_TIMELINE_FILTER_MEDIA');

  /// Notes the user liked, most recently liked first.
  static const UserTimelineFilter USER_TIMELINE_FILTER_LIKES =
      UserTimelineFilter._(
          4, _omitEnumNames ? '' : 'USER_TIMELINE_FILTER_LIKES');

  static const $core.List<UserTimelineFilter> values = <UserTimelineFilter>[
    USER_TIMELINE_FILTER_UNSPECIFIED,
    USER_TIMELINE_FILTER_NOTES,
    USER_TIMELINE_FILTER_WITH_REPLIES,
    USER_TIMELINE_FILTER_MEDIA,
    USER_TIMELINE_FILTER_LIKES,
  ];

  static final $core.List<UserTimelineFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static UserTimelineFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const UserTimelineFilter._(super.value, super.name);
}

/// Where an antenna looks.
class AntennaSource extends $pb.ProtobufEnum {
  /// Same as EVERYONE.
  static const AntennaSource ANTENNA_SOURCE_UNSPECIFIED =
      AntennaSource._(0, _omitEnumNames ? '' : 'ANTENNA_SOURCE_UNSPECIFIED');

  /// Every note the owner may see.
  static const AntennaSource ANTENNA_SOURCE_EVERYONE =
      AntennaSource._(1, _omitEnumNames ? '' : 'ANTENNA_SOURCE_EVERYONE');

  /// Notes of the accounts the owner follows and of their friends.
  static const AntennaSource ANTENNA_SOURCE_FOLLOWING =
      AntennaSource._(2, _omitEnumNames ? '' : 'ANTENNA_SOURCE_FOLLOWING');

  /// Notes of the members of one of the owner's lists.
  static const AntennaSource ANTENNA_SOURCE_LIST =
      AntennaSource._(3, _omitEnumNames ? '' : 'ANTENNA_SOURCE_LIST');

  /// Notes of the accounts named in `user_ids`.
  static const AntennaSource ANTENNA_SOURCE_USERS =
      AntennaSource._(4, _omitEnumNames ? '' : 'ANTENNA_SOURCE_USERS');

  static const $core.List<AntennaSource> values = <AntennaSource>[
    ANTENNA_SOURCE_UNSPECIFIED,
    ANTENNA_SOURCE_EVERYONE,
    ANTENNA_SOURCE_FOLLOWING,
    ANTENNA_SOURCE_LIST,
    ANTENNA_SOURCE_USERS,
  ];

  static final $core.List<AntennaSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static AntennaSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AntennaSource._(super.value, super.name);
}

class ChannelFilter extends $pb.ProtobufEnum {
  /// Same as FEATURED.
  static const ChannelFilter CHANNEL_FILTER_UNSPECIFIED =
      ChannelFilter._(0, _omitEnumNames ? '' : 'CHANNEL_FILTER_UNSPECIFIED');

  /// Active channels with the most followers and recent notes.
  static const ChannelFilter CHANNEL_FILTER_FEATURED =
      ChannelFilter._(1, _omitEnumNames ? '' : 'CHANNEL_FILTER_FEATURED');
  static const ChannelFilter CHANNEL_FILTER_FOLLOWED =
      ChannelFilter._(2, _omitEnumNames ? '' : 'CHANNEL_FILTER_FOLLOWED');

  /// Channels the caller owns or moderates.
  static const ChannelFilter CHANNEL_FILTER_MANAGED =
      ChannelFilter._(3, _omitEnumNames ? '' : 'CHANNEL_FILTER_MANAGED');

  static const $core.List<ChannelFilter> values = <ChannelFilter>[
    CHANNEL_FILTER_UNSPECIFIED,
    CHANNEL_FILTER_FEATURED,
    CHANNEL_FILTER_FOLLOWED,
    CHANNEL_FILTER_MANAGED,
  ];

  static final $core.List<ChannelFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ChannelFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChannelFilter._(super.value, super.name);
}

/// Who a story is shown to.
class StoryAudience extends $pb.ProtobufEnum {
  /// Same as FRIENDS.
  static const StoryAudience STORY_AUDIENCE_UNSPECIFIED =
      StoryAudience._(0, _omitEnumNames ? '' : 'STORY_AUDIENCE_UNSPECIFIED');

  /// Every friend of the owner.
  static const StoryAudience STORY_AUDIENCE_FRIENDS =
      StoryAudience._(1, _omitEnumNames ? '' : 'STORY_AUDIENCE_FRIENDS');

  /// Only the friends the owner picked for this story ("親しい友達").
  static const StoryAudience STORY_AUDIENCE_CLOSE_FRIENDS =
      StoryAudience._(2, _omitEnumNames ? '' : 'STORY_AUDIENCE_CLOSE_FRIENDS');

  static const $core.List<StoryAudience> values = <StoryAudience>[
    STORY_AUDIENCE_UNSPECIFIED,
    STORY_AUDIENCE_FRIENDS,
    STORY_AUDIENCE_CLOSE_FRIENDS,
  ];

  static final $core.List<StoryAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static StoryAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StoryAudience._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
