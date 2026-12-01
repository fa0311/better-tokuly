// This is a generated file - do not edit.
//
// Generated from tokuly/social/v1/social.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// How a friend request or friendship came to be.
class FriendSource extends $pb.ProtobufEnum {
  static const FriendSource FRIEND_SOURCE_UNSPECIFIED =
      FriendSource._(0, _omitEnumNames ? '' : 'FRIEND_SOURCE_UNSPECIFIED');
  static const FriendSource FRIEND_SOURCE_HANDLE =
      FriendSource._(1, _omitEnumNames ? '' : 'FRIEND_SOURCE_HANDLE');
  static const FriendSource FRIEND_SOURCE_QR =
      FriendSource._(2, _omitEnumNames ? '' : 'FRIEND_SOURCE_QR');
  static const FriendSource FRIEND_SOURCE_INVITE_LINK =
      FriendSource._(3, _omitEnumNames ? '' : 'FRIEND_SOURCE_INVITE_LINK');
  static const FriendSource FRIEND_SOURCE_NEARBY =
      FriendSource._(4, _omitEnumNames ? '' : 'FRIEND_SOURCE_NEARBY');
  static const FriendSource FRIEND_SOURCE_BUMP =
      FriendSource._(5, _omitEnumNames ? '' : 'FRIEND_SOURCE_BUMP');
  static const FriendSource FRIEND_SOURCE_SUGGESTION =
      FriendSource._(6, _omitEnumNames ? '' : 'FRIEND_SOURCE_SUGGESTION');
  static const FriendSource FRIEND_SOURCE_CONTACTS =
      FriendSource._(7, _omitEnumNames ? '' : 'FRIEND_SOURCE_CONTACTS');
  static const FriendSource FRIEND_SOURCE_PROFILE =
      FriendSource._(8, _omitEnumNames ? '' : 'FRIEND_SOURCE_PROFILE');

  static const $core.List<FriendSource> values = <FriendSource>[
    FRIEND_SOURCE_UNSPECIFIED,
    FRIEND_SOURCE_HANDLE,
    FRIEND_SOURCE_QR,
    FRIEND_SOURCE_INVITE_LINK,
    FRIEND_SOURCE_NEARBY,
    FRIEND_SOURCE_BUMP,
    FRIEND_SOURCE_SUGGESTION,
    FRIEND_SOURCE_CONTACTS,
    FRIEND_SOURCE_PROFILE,
  ];

  static final $core.List<FriendSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static FriendSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FriendSource._(super.value, super.name);
}

class FriendRequestDirection extends $pb.ProtobufEnum {
  static const FriendRequestDirection FRIEND_REQUEST_DIRECTION_UNSPECIFIED =
      FriendRequestDirection._(
          0, _omitEnumNames ? '' : 'FRIEND_REQUEST_DIRECTION_UNSPECIFIED');

  /// Requests waiting for my answer ("リクエスト").
  static const FriendRequestDirection FRIEND_REQUEST_DIRECTION_INCOMING =
      FriendRequestDirection._(
          1, _omitEnumNames ? '' : 'FRIEND_REQUEST_DIRECTION_INCOMING');

  /// Requests I sent that are pending ("保留中").
  static const FriendRequestDirection FRIEND_REQUEST_DIRECTION_OUTGOING =
      FriendRequestDirection._(
          2, _omitEnumNames ? '' : 'FRIEND_REQUEST_DIRECTION_OUTGOING');

  static const $core.List<FriendRequestDirection> values =
      <FriendRequestDirection>[
    FRIEND_REQUEST_DIRECTION_UNSPECIFIED,
    FRIEND_REQUEST_DIRECTION_INCOMING,
    FRIEND_REQUEST_DIRECTION_OUTGOING,
  ];

  static final $core.List<FriendRequestDirection?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static FriendRequestDirection? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FriendRequestDirection._(super.value, super.name);
}

class MapReactionKind extends $pb.ProtobufEnum {
  static const MapReactionKind MAP_REACTION_KIND_UNSPECIFIED =
      MapReactionKind._(
          0, _omitEnumNames ? '' : 'MAP_REACTION_KIND_UNSPECIFIED');

  /// Shower of hearts (tap) or one giant heart (hold).
  static const MapReactionKind MAP_REACTION_KIND_HEARTS =
      MapReactionKind._(1, _omitEnumNames ? '' : 'MAP_REACTION_KIND_HEARTS');

  /// "I checked on you".
  static const MapReactionKind MAP_REACTION_KIND_EYES =
      MapReactionKind._(2, _omitEnumNames ? '' : 'MAP_REACTION_KIND_EYES');

  /// "Let's hang out".
  static const MapReactionKind MAP_REACTION_KIND_DRINKS =
      MapReactionKind._(3, _omitEnumNames ? '' : 'MAP_REACTION_KIND_DRINKS');

  /// Any emoji, rained over the screen.
  static const MapReactionKind MAP_REACTION_KIND_EMOJI =
      MapReactionKind._(4, _omitEnumNames ? '' : 'MAP_REACTION_KIND_EMOJI');

  /// A stamp thrown at the pin.
  static const MapReactionKind MAP_REACTION_KIND_STAMP =
      MapReactionKind._(5, _omitEnumNames ? '' : 'MAP_REACTION_KIND_STAMP');

  static const $core.List<MapReactionKind> values = <MapReactionKind>[
    MAP_REACTION_KIND_UNSPECIFIED,
    MAP_REACTION_KIND_HEARTS,
    MAP_REACTION_KIND_EYES,
    MAP_REACTION_KIND_DRINKS,
    MAP_REACTION_KIND_EMOJI,
    MAP_REACTION_KIND_STAMP,
  ];

  static final $core.List<MapReactionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static MapReactionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MapReactionKind._(super.value, super.name);
}

/// Whether the viewer follows someone.
class FollowState extends $pb.ProtobufEnum {
  static const FollowState FOLLOW_STATE_UNSPECIFIED =
      FollowState._(0, _omitEnumNames ? '' : 'FOLLOW_STATE_UNSPECIFIED');
  static const FollowState FOLLOW_STATE_NONE =
      FollowState._(1, _omitEnumNames ? '' : 'FOLLOW_STATE_NONE');
  static const FollowState FOLLOW_STATE_FOLLOWING =
      FollowState._(2, _omitEnumNames ? '' : 'FOLLOW_STATE_FOLLOWING');

  /// The viewer asked to follow a locked account and has no answer yet.
  /// (A declined request also reads as REQUESTED: declining is silent.)
  static const FollowState FOLLOW_STATE_REQUESTED =
      FollowState._(3, _omitEnumNames ? '' : 'FOLLOW_STATE_REQUESTED');

  static const $core.List<FollowState> values = <FollowState>[
    FOLLOW_STATE_UNSPECIFIED,
    FOLLOW_STATE_NONE,
    FOLLOW_STATE_FOLLOWING,
    FOLLOW_STATE_REQUESTED,
  ];

  static final $core.List<FollowState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static FollowState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FollowState._(super.value, super.name);
}

/// Notifications about an account's new posts.
class FollowNotifyLevel extends $pb.ProtobufEnum {
  static const FollowNotifyLevel FOLLOW_NOTIFY_LEVEL_UNSPECIFIED =
      FollowNotifyLevel._(
          0, _omitEnumNames ? '' : 'FOLLOW_NOTIFY_LEVEL_UNSPECIFIED');

  /// Nothing (the default).
  static const FollowNotifyLevel FOLLOW_NOTIFY_LEVEL_NONE =
      FollowNotifyLevel._(1, _omitEnumNames ? '' : 'FOLLOW_NOTIFY_LEVEL_NONE');

  /// Every new post (the bell).
  static const FollowNotifyLevel FOLLOW_NOTIFY_LEVEL_ALL =
      FollowNotifyLevel._(2, _omitEnumNames ? '' : 'FOLLOW_NOTIFY_LEVEL_ALL');

  static const $core.List<FollowNotifyLevel> values = <FollowNotifyLevel>[
    FOLLOW_NOTIFY_LEVEL_UNSPECIFIED,
    FOLLOW_NOTIFY_LEVEL_NONE,
    FOLLOW_NOTIFY_LEVEL_ALL,
  ];

  static final $core.List<FollowNotifyLevel?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static FollowNotifyLevel? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FollowNotifyLevel._(super.value, super.name);
}

class FollowRequestDirection extends $pb.ProtobufEnum {
  static const FollowRequestDirection FOLLOW_REQUEST_DIRECTION_UNSPECIFIED =
      FollowRequestDirection._(
          0, _omitEnumNames ? '' : 'FOLLOW_REQUEST_DIRECTION_UNSPECIFIED');

  /// Requests waiting for the caller's answer.
  static const FollowRequestDirection FOLLOW_REQUEST_DIRECTION_INCOMING =
      FollowRequestDirection._(
          1, _omitEnumNames ? '' : 'FOLLOW_REQUEST_DIRECTION_INCOMING');

  /// Requests the caller sent.
  static const FollowRequestDirection FOLLOW_REQUEST_DIRECTION_OUTGOING =
      FollowRequestDirection._(
          2, _omitEnumNames ? '' : 'FOLLOW_REQUEST_DIRECTION_OUTGOING');

  static const $core.List<FollowRequestDirection> values =
      <FollowRequestDirection>[
    FOLLOW_REQUEST_DIRECTION_UNSPECIFIED,
    FOLLOW_REQUEST_DIRECTION_INCOMING,
    FOLLOW_REQUEST_DIRECTION_OUTGOING,
  ];

  static final $core.List<FollowRequestDirection?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static FollowRequestDirection? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FollowRequestDirection._(super.value, super.name);
}

/// Which list of a user's follows.
class FollowList extends $pb.ProtobufEnum {
  static const FollowList FOLLOW_LIST_UNSPECIFIED =
      FollowList._(0, _omitEnumNames ? '' : 'FOLLOW_LIST_UNSPECIFIED');

  /// Who follows the user (the default).
  static const FollowList FOLLOW_LIST_FOLLOWERS =
      FollowList._(1, _omitEnumNames ? '' : 'FOLLOW_LIST_FOLLOWERS');

  /// Whom the user follows.
  static const FollowList FOLLOW_LIST_FOLLOWING =
      FollowList._(2, _omitEnumNames ? '' : 'FOLLOW_LIST_FOLLOWING');

  /// People the user follows who follow them back.
  static const FollowList FOLLOW_LIST_MUTUALS =
      FollowList._(3, _omitEnumNames ? '' : 'FOLLOW_LIST_MUTUALS');

  /// The user's followers the viewer follows too ("followed by ...").
  static const FollowList FOLLOW_LIST_KNOWN_FOLLOWERS =
      FollowList._(4, _omitEnumNames ? '' : 'FOLLOW_LIST_KNOWN_FOLLOWERS');

  static const $core.List<FollowList> values = <FollowList>[
    FOLLOW_LIST_UNSPECIFIED,
    FOLLOW_LIST_FOLLOWERS,
    FOLLOW_LIST_FOLLOWING,
    FOLLOW_LIST_MUTUALS,
    FOLLOW_LIST_KNOWN_FOLLOWERS,
  ];

  static final $core.List<FollowList?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static FollowList? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FollowList._(super.value, super.name);
}

class CircleKind extends $pb.ProtobufEnum {
  static const CircleKind CIRCLE_KIND_UNSPECIFIED =
      CircleKind._(0, _omitEnumNames ? '' : 'CIRCLE_KIND_UNSPECIFIED');

  /// The one built-in list (親しい友達). Cannot be renamed or deleted.
  static const CircleKind CIRCLE_KIND_CLOSE_FRIENDS =
      CircleKind._(1, _omitEnumNames ? '' : 'CIRCLE_KIND_CLOSE_FRIENDS');
  static const CircleKind CIRCLE_KIND_CUSTOM =
      CircleKind._(2, _omitEnumNames ? '' : 'CIRCLE_KIND_CUSTOM');

  static const $core.List<CircleKind> values = <CircleKind>[
    CIRCLE_KIND_UNSPECIFIED,
    CIRCLE_KIND_CLOSE_FRIENDS,
    CIRCLE_KIND_CUSTOM,
  ];

  static final $core.List<CircleKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static CircleKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CircleKind._(super.value, super.name);
}

/// Colours of the app's palette.
class CircleColor extends $pb.ProtobufEnum {
  static const CircleColor CIRCLE_COLOR_UNSPECIFIED =
      CircleColor._(0, _omitEnumNames ? '' : 'CIRCLE_COLOR_UNSPECIFIED');
  static const CircleColor CIRCLE_COLOR_BRAND =
      CircleColor._(1, _omitEnumNames ? '' : 'CIRCLE_COLOR_BRAND');
  static const CircleColor CIRCLE_COLOR_LIME =
      CircleColor._(2, _omitEnumNames ? '' : 'CIRCLE_COLOR_LIME');
  static const CircleColor CIRCLE_COLOR_SUN =
      CircleColor._(3, _omitEnumNames ? '' : 'CIRCLE_COLOR_SUN');
  static const CircleColor CIRCLE_COLOR_SKY =
      CircleColor._(4, _omitEnumNames ? '' : 'CIRCLE_COLOR_SKY');
  static const CircleColor CIRCLE_COLOR_PINK =
      CircleColor._(5, _omitEnumNames ? '' : 'CIRCLE_COLOR_PINK');
  static const CircleColor CIRCLE_COLOR_MINT =
      CircleColor._(6, _omitEnumNames ? '' : 'CIRCLE_COLOR_MINT');
  static const CircleColor CIRCLE_COLOR_CORAL =
      CircleColor._(7, _omitEnumNames ? '' : 'CIRCLE_COLOR_CORAL');

  static const $core.List<CircleColor> values = <CircleColor>[
    CIRCLE_COLOR_UNSPECIFIED,
    CIRCLE_COLOR_BRAND,
    CIRCLE_COLOR_LIME,
    CIRCLE_COLOR_SUN,
    CIRCLE_COLOR_SKY,
    CIRCLE_COLOR_PINK,
    CIRCLE_COLOR_MINT,
    CIRCLE_COLOR_CORAL,
  ];

  static final $core.List<CircleColor?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 7);
  static CircleColor? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CircleColor._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
