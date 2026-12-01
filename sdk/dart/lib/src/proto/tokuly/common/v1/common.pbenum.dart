// This is a generated file - do not edit.
//
// Generated from tokuly/common/v1/common.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Audience of a piece of content.
class Visibility extends $pb.ProtobufEnum {
  static const Visibility VISIBILITY_UNSPECIFIED =
      Visibility._(0, _omitEnumNames ? '' : 'VISIBILITY_UNSPECIFIED');

  /// Everyone; listed in feeds, search and recommendations.
  static const Visibility VISIBILITY_PUBLIC =
      Visibility._(1, _omitEnumNames ? '' : 'VISIBILITY_PUBLIC');

  /// Everyone who has the page URL; not shown in feeds ("フィードに表示しない").
  static const Visibility VISIBILITY_NO_FEED =
      Visibility._(2, _omitEnumNames ? '' : 'VISIBILITY_NO_FEED');

  /// Only people with the link ("リンク限定"); not listed anywhere.
  static const Visibility VISIBILITY_UNLISTED =
      Visibility._(3, _omitEnumNames ? '' : 'VISIBILITY_UNLISTED');

  /// Friends of the owner (and people with the link if `allow_link` is set by the domain).
  static const Visibility VISIBILITY_FRIENDS =
      Visibility._(4, _omitEnumNames ? '' : 'VISIBILITY_FRIENDS');

  /// Only the owner.
  static const Visibility VISIBILITY_PRIVATE =
      Visibility._(5, _omitEnumNames ? '' : 'VISIBILITY_PRIVATE');

  /// The owner's followers and friends (tokuly.social.v1: friends are inside
  /// "followers"). Honoured by notes, video, shorts and live, which decide
  /// visibility through tokuly_social::graph (the audience API); a domain
  /// that does not honour it refuses it on input (VISIBILITY_INVALID).
  static const Visibility VISIBILITY_FOLLOWERS =
      Visibility._(6, _omitEnumNames ? '' : 'VISIBILITY_FOLLOWERS');

  /// The owner's close-friends circle (see VISIBILITY_FOLLOWERS for who
  /// honours it).
  static const Visibility VISIBILITY_CLOSE_FRIENDS =
      Visibility._(7, _omitEnumNames ? '' : 'VISIBILITY_CLOSE_FRIENDS');

  /// One of the owner's custom circles, named by the domain's circle_id
  /// (AudienceRef.circle_id); shown to everyone but the owner as
  /// VISIBILITY_FOLLOWERS. See VISIBILITY_FOLLOWERS for who honours it.
  static const Visibility VISIBILITY_CIRCLE =
      Visibility._(8, _omitEnumNames ? '' : 'VISIBILITY_CIRCLE');

  static const $core.List<Visibility> values = <Visibility>[
    VISIBILITY_UNSPECIFIED,
    VISIBILITY_PUBLIC,
    VISIBILITY_NO_FEED,
    VISIBILITY_UNLISTED,
    VISIBILITY_FRIENDS,
    VISIBILITY_PRIVATE,
    VISIBILITY_FOLLOWERS,
    VISIBILITY_CLOSE_FRIENDS,
    VISIBILITY_CIRCLE,
  ];

  static final $core.List<Visibility?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static Visibility? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Visibility._(super.value, super.name);
}

/// Kinds of things that can be commented on, reacted to, reported, bookmarked or shared.
class SubjectType extends $pb.ProtobufEnum {
  static const SubjectType SUBJECT_TYPE_UNSPECIFIED =
      SubjectType._(0, _omitEnumNames ? '' : 'SUBJECT_TYPE_UNSPECIFIED');
  static const SubjectType SUBJECT_TYPE_USER =
      SubjectType._(1, _omitEnumNames ? '' : 'SUBJECT_TYPE_USER');
  static const SubjectType SUBJECT_TYPE_CHANNEL =
      SubjectType._(2, _omitEnumNames ? '' : 'SUBJECT_TYPE_CHANNEL');
  static const SubjectType SUBJECT_TYPE_NOTE =
      SubjectType._(3, _omitEnumNames ? '' : 'SUBJECT_TYPE_NOTE');
  static const SubjectType SUBJECT_TYPE_STORY =
      SubjectType._(4, _omitEnumNames ? '' : 'SUBJECT_TYPE_STORY');
  static const SubjectType SUBJECT_TYPE_VIDEO =
      SubjectType._(5, _omitEnumNames ? '' : 'SUBJECT_TYPE_VIDEO');
  static const SubjectType SUBJECT_TYPE_SHORT =
      SubjectType._(6, _omitEnumNames ? '' : 'SUBJECT_TYPE_SHORT');
  static const SubjectType SUBJECT_TYPE_LIVE_STREAM =
      SubjectType._(7, _omitEnumNames ? '' : 'SUBJECT_TYPE_LIVE_STREAM');
  static const SubjectType SUBJECT_TYPE_CLIP =
      SubjectType._(8, _omitEnumNames ? '' : 'SUBJECT_TYPE_CLIP');
  static const SubjectType SUBJECT_TYPE_PLAYLIST =
      SubjectType._(9, _omitEnumNames ? '' : 'SUBJECT_TYPE_PLAYLIST');
  static const SubjectType SUBJECT_TYPE_COMMENT =
      SubjectType._(10, _omitEnumNames ? '' : 'SUBJECT_TYPE_COMMENT');
  static const SubjectType SUBJECT_TYPE_CHAT_MESSAGE =
      SubjectType._(11, _omitEnumNames ? '' : 'SUBJECT_TYPE_CHAT_MESSAGE');
  static const SubjectType SUBJECT_TYPE_LIVE_CHAT_MESSAGE =
      SubjectType._(12, _omitEnumNames ? '' : 'SUBJECT_TYPE_LIVE_CHAT_MESSAGE');
  static const SubjectType SUBJECT_TYPE_STAMP_PACK =
      SubjectType._(13, _omitEnumNames ? '' : 'SUBJECT_TYPE_STAMP_PACK');
  static const SubjectType SUBJECT_TYPE_STAMP =
      SubjectType._(14, _omitEnumNames ? '' : 'SUBJECT_TYPE_STAMP');
  static const SubjectType SUBJECT_TYPE_PLACE =
      SubjectType._(15, _omitEnumNames ? '' : 'SUBJECT_TYPE_PLACE');
  static const SubjectType SUBJECT_TYPE_NEWS_ARTICLE =
      SubjectType._(16, _omitEnumNames ? '' : 'SUBJECT_TYPE_NEWS_ARTICLE');
  static const SubjectType SUBJECT_TYPE_CUSTOM_EMOJI =
      SubjectType._(17, _omitEnumNames ? '' : 'SUBJECT_TYPE_CUSTOM_EMOJI');

  /// A question in someone's question box, together with its answer.
  static const SubjectType SUBJECT_TYPE_QUESTION =
      SubjectType._(18, _omitEnumNames ? '' : 'SUBJECT_TYPE_QUESTION');
  static const SubjectType SUBJECT_TYPE_PLAN =
      SubjectType._(19, _omitEnumNames ? '' : 'SUBJECT_TYPE_PLAN');

  /// An audio room.
  static const SubjectType SUBJECT_TYPE_SPACE =
      SubjectType._(20, _omitEnumNames ? '' : 'SUBJECT_TYPE_SPACE');
  static const SubjectType SUBJECT_TYPE_COMMUNITY =
      SubjectType._(21, _omitEnumNames ? '' : 'SUBJECT_TYPE_COMMUNITY');
  static const SubjectType SUBJECT_TYPE_COMMUNITY_THREAD =
      SubjectType._(22, _omitEnumNames ? '' : 'SUBJECT_TYPE_COMMUNITY_THREAD');
  static const SubjectType SUBJECT_TYPE_COMMUNITY_REPLY =
      SubjectType._(23, _omitEnumNames ? '' : 'SUBJECT_TYPE_COMMUNITY_REPLY');
  static const SubjectType SUBJECT_TYPE_COMMUNITY_EVENT =
      SubjectType._(24, _omitEnumNames ? '' : 'SUBJECT_TYPE_COMMUNITY_EVENT');
  static const SubjectType SUBJECT_TYPE_STUDY_ROOM =
      SubjectType._(25, _omitEnumNames ? '' : 'SUBJECT_TYPE_STUDY_ROOM');

  /// A third-party application registered on the developer platform.
  static const SubjectType SUBJECT_TYPE_APP =
      SubjectType._(26, _omitEnumNames ? '' : 'SUBJECT_TYPE_APP');

  /// A daily moment (tokuly.moments.v1).
  static const SubjectType SUBJECT_TYPE_MOMENT =
      SubjectType._(27, _omitEnumNames ? '' : 'SUBJECT_TYPE_MOMENT');

  /// A reaction to a moment: a RealMoji selfie or a stamp.
  static const SubjectType SUBJECT_TYPE_MOMENT_REACTION =
      SubjectType._(28, _omitEnumNames ? '' : 'SUBJECT_TYPE_MOMENT_REACTION');

  /// An account on another server (tokuly.federation.v1.RemoteAccount.id):
  /// reportable; a moderator's removal suspends it here.
  static const SubjectType SUBJECT_TYPE_REMOTE_ACCOUNT =
      SubjectType._(29, _omitEnumNames ? '' : 'SUBJECT_TYPE_REMOTE_ACCOUNT');

  static const $core.List<SubjectType> values = <SubjectType>[
    SUBJECT_TYPE_UNSPECIFIED,
    SUBJECT_TYPE_USER,
    SUBJECT_TYPE_CHANNEL,
    SUBJECT_TYPE_NOTE,
    SUBJECT_TYPE_STORY,
    SUBJECT_TYPE_VIDEO,
    SUBJECT_TYPE_SHORT,
    SUBJECT_TYPE_LIVE_STREAM,
    SUBJECT_TYPE_CLIP,
    SUBJECT_TYPE_PLAYLIST,
    SUBJECT_TYPE_COMMENT,
    SUBJECT_TYPE_CHAT_MESSAGE,
    SUBJECT_TYPE_LIVE_CHAT_MESSAGE,
    SUBJECT_TYPE_STAMP_PACK,
    SUBJECT_TYPE_STAMP,
    SUBJECT_TYPE_PLACE,
    SUBJECT_TYPE_NEWS_ARTICLE,
    SUBJECT_TYPE_CUSTOM_EMOJI,
    SUBJECT_TYPE_QUESTION,
    SUBJECT_TYPE_PLAN,
    SUBJECT_TYPE_SPACE,
    SUBJECT_TYPE_COMMUNITY,
    SUBJECT_TYPE_COMMUNITY_THREAD,
    SUBJECT_TYPE_COMMUNITY_REPLY,
    SUBJECT_TYPE_COMMUNITY_EVENT,
    SUBJECT_TYPE_STUDY_ROOM,
    SUBJECT_TYPE_APP,
    SUBJECT_TYPE_MOMENT,
    SUBJECT_TYPE_MOMENT_REACTION,
    SUBJECT_TYPE_REMOTE_ACCOUNT,
  ];

  static final $core.List<SubjectType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 29);
  static SubjectType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SubjectType._(super.value, super.name);
}

/// How a stamp is animated.
class StampFormat extends $pb.ProtobufEnum {
  static const StampFormat STAMP_FORMAT_UNSPECIFIED =
      StampFormat._(0, _omitEnumNames ? '' : 'STAMP_FORMAT_UNSPECIFIED');

  /// Still image (WebP/PNG).
  static const StampFormat STAMP_FORMAT_STATIC =
      StampFormat._(1, _omitEnumNames ? '' : 'STAMP_FORMAT_STATIC');

  /// Animated WebP / APNG.
  static const StampFormat STAMP_FORMAT_ANIMATED =
      StampFormat._(2, _omitEnumNames ? '' : 'STAMP_FORMAT_ANIMATED');

  /// dotLottie vector animation.
  static const StampFormat STAMP_FORMAT_LOTTIE =
      StampFormat._(3, _omitEnumNames ? '' : 'STAMP_FORMAT_LOTTIE');

  static const $core.List<StampFormat> values = <StampFormat>[
    STAMP_FORMAT_UNSPECIFIED,
    STAMP_FORMAT_STATIC,
    STAMP_FORMAT_ANIMATED,
    STAMP_FORMAT_LOTTIE,
  ];

  static final $core.List<StampFormat?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static StampFormat? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StampFormat._(super.value, super.name);
}

/// Client platform, reported at sign-in and by the realtime Hello frame.
class Platform extends $pb.ProtobufEnum {
  static const Platform PLATFORM_UNSPECIFIED =
      Platform._(0, _omitEnumNames ? '' : 'PLATFORM_UNSPECIFIED');
  static const Platform PLATFORM_WEB =
      Platform._(1, _omitEnumNames ? '' : 'PLATFORM_WEB');
  static const Platform PLATFORM_IOS =
      Platform._(2, _omitEnumNames ? '' : 'PLATFORM_IOS');
  static const Platform PLATFORM_ANDROID =
      Platform._(3, _omitEnumNames ? '' : 'PLATFORM_ANDROID');
  static const Platform PLATFORM_DESKTOP =
      Platform._(4, _omitEnumNames ? '' : 'PLATFORM_DESKTOP');

  static const $core.List<Platform> values = <Platform>[
    PLATFORM_UNSPECIFIED,
    PLATFORM_WEB,
    PLATFORM_IOS,
    PLATFORM_ANDROID,
    PLATFORM_DESKTOP,
  ];

  static final $core.List<Platform?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static Platform? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Platform._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
