// This is a generated file - do not edit.
//
// Generated from tokuly/shorts/v1/shorts.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class ShortStatus extends $pb.ProtobufEnum {
  static const ShortStatus SHORT_STATUS_UNSPECIFIED =
      ShortStatus._(0, _omitEnumNames ? '' : 'SHORT_STATUS_UNSPECIFIED');

  /// A draft: the upload is being processed. Only the owner sees it.
  static const ShortStatus SHORT_STATUS_PROCESSING =
      ShortStatus._(1, _omitEnumNames ? '' : 'SHORT_STATUS_PROCESSING');
  static const ShortStatus SHORT_STATUS_PUBLISHED =
      ShortStatus._(2, _omitEnumNames ? '' : 'SHORT_STATUS_PUBLISHED');

  /// The upload could not be used; `ShortStudioInfo.processing_error` says why.
  static const ShortStatus SHORT_STATUS_FAILED =
      ShortStatus._(3, _omitEnumNames ? '' : 'SHORT_STATUS_FAILED');

  /// Deleted by its owner after it had been reported. Nobody sees it any
  /// more, the owner included; moderators can until it is deleted for good.
  static const ShortStatus SHORT_STATUS_WITHDRAWN =
      ShortStatus._(4, _omitEnumNames ? '' : 'SHORT_STATUS_WITHDRAWN');

  static const $core.List<ShortStatus> values = <ShortStatus>[
    SHORT_STATUS_UNSPECIFIED,
    SHORT_STATUS_PROCESSING,
    SHORT_STATUS_PUBLISHED,
    SHORT_STATUS_FAILED,
    SHORT_STATUS_WITHDRAWN,
  ];

  static final $core.List<ShortStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ShortStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ShortStatus._(super.value, super.name);
}

/// Where a short's cover comes from.
class CoverKind extends $pb.ProtobufEnum {
  static const CoverKind COVER_KIND_UNSPECIFIED =
      CoverKind._(0, _omitEnumNames ? '' : 'COVER_KIND_UNSPECIFIED');

  /// The poster frame the media pipeline chose.
  static const CoverKind COVER_KIND_POSTER =
      CoverKind._(1, _omitEnumNames ? '' : 'COVER_KIND_POSTER');

  /// The frame of the video at an offset the creator chose.
  static const CoverKind COVER_KIND_FRAME =
      CoverKind._(2, _omitEnumNames ? '' : 'COVER_KIND_FRAME');

  /// An image the creator uploaded.
  static const CoverKind COVER_KIND_IMAGE =
      CoverKind._(3, _omitEnumNames ? '' : 'COVER_KIND_IMAGE');

  static const $core.List<CoverKind> values = <CoverKind>[
    COVER_KIND_UNSPECIFIED,
    COVER_KIND_POSTER,
    COVER_KIND_FRAME,
    COVER_KIND_IMAGE,
  ];

  static final $core.List<CoverKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static CoverKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CoverKind._(super.value, super.name);
}

class SoundKind extends $pb.ProtobufEnum {
  static const SoundKind SOUND_KIND_UNSPECIFIED =
      SoundKind._(0, _omitEnumNames ? '' : 'SOUND_KIND_UNSPECIFIED');

  /// The audio of a short ("original sound"), which other shorts may use.
  static const SoundKind SOUND_KIND_ORIGINAL =
      SoundKind._(1, _omitEnumNames ? '' : 'SOUND_KIND_ORIGINAL');

  /// A named track from outside Tokuly, given as text.
  static const SoundKind SOUND_KIND_EXTERNAL =
      SoundKind._(2, _omitEnumNames ? '' : 'SOUND_KIND_EXTERNAL');

  static const $core.List<SoundKind> values = <SoundKind>[
    SOUND_KIND_UNSPECIFIED,
    SOUND_KIND_ORIGINAL,
    SOUND_KIND_EXTERNAL,
  ];

  static final $core.List<SoundKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static SoundKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SoundKind._(super.value, super.name);
}

/// How a short builds on another one.
class RemixKind extends $pb.ProtobufEnum {
  static const RemixKind REMIX_KIND_UNSPECIFIED =
      RemixKind._(0, _omitEnumNames ? '' : 'REMIX_KIND_UNSPECIFIED');

  /// Reuses parts of the other short.
  static const RemixKind REMIX_KIND_REMIX =
      RemixKind._(1, _omitEnumNames ? '' : 'REMIX_KIND_REMIX');

  /// Plays side by side with the other short.
  static const RemixKind REMIX_KIND_DUET =
      RemixKind._(2, _omitEnumNames ? '' : 'REMIX_KIND_DUET');

  static const $core.List<RemixKind> values = <RemixKind>[
    REMIX_KIND_UNSPECIFIED,
    REMIX_KIND_REMIX,
    REMIX_KIND_DUET,
  ];

  static final $core.List<RemixKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RemixKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RemixKind._(super.value, super.name);
}

/// Where a share goes.
class ShareTarget extends $pb.ProtobufEnum {
  static const ShareTarget SHARE_TARGET_UNSPECIFIED =
      ShareTarget._(0, _omitEnumNames ? '' : 'SHARE_TARGET_UNSPECIFIED');
  static const ShareTarget SHARE_TARGET_COPY_LINK =
      ShareTarget._(1, _omitEnumNames ? '' : 'SHARE_TARGET_COPY_LINK');

  /// A Tokuly chat.
  static const ShareTarget SHARE_TARGET_CHAT =
      ShareTarget._(2, _omitEnumNames ? '' : 'SHARE_TARGET_CHAT');

  /// A Tokuly note.
  static const ShareTarget SHARE_TARGET_NOTE =
      ShareTarget._(3, _omitEnumNames ? '' : 'SHARE_TARGET_NOTE');

  /// The system share sheet (another app).
  static const ShareTarget SHARE_TARGET_SYSTEM =
      ShareTarget._(4, _omitEnumNames ? '' : 'SHARE_TARGET_SYSTEM');
  static const ShareTarget SHARE_TARGET_QR_CODE =
      ShareTarget._(5, _omitEnumNames ? '' : 'SHARE_TARGET_QR_CODE');
  static const ShareTarget SHARE_TARGET_OTHER =
      ShareTarget._(6, _omitEnumNames ? '' : 'SHARE_TARGET_OTHER');

  static const $core.List<ShareTarget> values = <ShareTarget>[
    SHARE_TARGET_UNSPECIFIED,
    SHARE_TARGET_COPY_LINK,
    SHARE_TARGET_CHAT,
    SHARE_TARGET_NOTE,
    SHARE_TARGET_SYSTEM,
    SHARE_TARGET_QR_CODE,
    SHARE_TARGET_OTHER,
  ];

  static final $core.List<ShareTarget?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static ShareTarget? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ShareTarget._(super.value, super.name);
}

/// Why a short is in the for-you feed: the strongest of the things that put
/// it there.
class FeedReason extends $pb.ProtobufEnum {
  static const FeedReason FEED_REASON_UNSPECIFIED =
      FeedReason._(0, _omitEnumNames ? '' : 'FEED_REASON_UNSPECIFIED');

  /// From a channel owned by a friend.
  static const FeedReason FEED_REASON_FRIEND =
      FeedReason._(1, _omitEnumNames ? '' : 'FEED_REASON_FRIEND');

  /// From a channel the caller subscribes to.
  static const FeedReason FEED_REASON_FOLLOWING =
      FeedReason._(2, _omitEnumNames ? '' : 'FEED_REASON_FOLLOWING');

  /// Carries a hashtag of shorts the caller liked or saved.
  static const FeedReason FEED_REASON_HASHTAG =
      FeedReason._(3, _omitEnumNames ? '' : 'FEED_REASON_HASHTAG');

  /// Popular right now.
  static const FeedReason FEED_REASON_TRENDING =
      FeedReason._(4, _omitEnumNames ? '' : 'FEED_REASON_TRENDING');

  /// Recently published.
  static const FeedReason FEED_REASON_NEW =
      FeedReason._(5, _omitEnumNames ? '' : 'FEED_REASON_NEW');

  static const $core.List<FeedReason> values = <FeedReason>[
    FEED_REASON_UNSPECIFIED,
    FEED_REASON_FRIEND,
    FEED_REASON_FOLLOWING,
    FEED_REASON_HASHTAG,
    FEED_REASON_TRENDING,
    FEED_REASON_NEW,
  ];

  static final $core.List<FeedReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static FeedReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FeedReason._(super.value, super.name);
}

/// Where the viewer was when a short played.
class PlaybackSource extends $pb.ProtobufEnum {
  /// Counted as OTHER.
  static const PlaybackSource PLAYBACK_SOURCE_UNSPECIFIED =
      PlaybackSource._(0, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_UNSPECIFIED');
  static const PlaybackSource PLAYBACK_SOURCE_FOR_YOU =
      PlaybackSource._(1, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_FOR_YOU');
  static const PlaybackSource PLAYBACK_SOURCE_FOLLOWING =
      PlaybackSource._(2, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_FOLLOWING');
  static const PlaybackSource PLAYBACK_SOURCE_FRIENDS =
      PlaybackSource._(3, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_FRIENDS');

  /// A channel's grid.
  static const PlaybackSource PLAYBACK_SOURCE_PROFILE =
      PlaybackSource._(4, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_PROFILE');
  static const PlaybackSource PLAYBACK_SOURCE_HASHTAG =
      PlaybackSource._(5, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_HASHTAG');

  /// A link someone shared (`ShareShortResponse.url`).
  static const PlaybackSource PLAYBACK_SOURCE_SHARE_LINK =
      PlaybackSource._(6, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_SHARE_LINK');
  static const PlaybackSource PLAYBACK_SOURCE_SOUND =
      PlaybackSource._(7, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_SOUND');
  static const PlaybackSource PLAYBACK_SOURCE_SEARCH =
      PlaybackSource._(8, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_SEARCH');
  static const PlaybackSource PLAYBACK_SOURCE_NOTIFICATION =
      PlaybackSource._(9, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_NOTIFICATION');
  static const PlaybackSource PLAYBACK_SOURCE_OTHER =
      PlaybackSource._(10, _omitEnumNames ? '' : 'PLAYBACK_SOURCE_OTHER');

  static const $core.List<PlaybackSource> values = <PlaybackSource>[
    PLAYBACK_SOURCE_UNSPECIFIED,
    PLAYBACK_SOURCE_FOR_YOU,
    PLAYBACK_SOURCE_FOLLOWING,
    PLAYBACK_SOURCE_FRIENDS,
    PLAYBACK_SOURCE_PROFILE,
    PLAYBACK_SOURCE_HASHTAG,
    PLAYBACK_SOURCE_SHARE_LINK,
    PLAYBACK_SOURCE_SOUND,
    PLAYBACK_SOURCE_SEARCH,
    PLAYBACK_SOURCE_NOTIFICATION,
    PLAYBACK_SOURCE_OTHER,
  ];

  static final $core.List<PlaybackSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 10);
  static PlaybackSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlaybackSource._(super.value, super.name);
}

class ChannelShortSort extends $pb.ProtobufEnum {
  /// Same as LATEST.
  static const ChannelShortSort CHANNEL_SHORT_SORT_UNSPECIFIED =
      ChannelShortSort._(
          0, _omitEnumNames ? '' : 'CHANNEL_SHORT_SORT_UNSPECIFIED');

  /// Pinned shorts, then newest first.
  static const ChannelShortSort CHANNEL_SHORT_SORT_LATEST =
      ChannelShortSort._(1, _omitEnumNames ? '' : 'CHANNEL_SHORT_SORT_LATEST');

  /// Most viewed first.
  static const ChannelShortSort CHANNEL_SHORT_SORT_POPULAR =
      ChannelShortSort._(2, _omitEnumNames ? '' : 'CHANNEL_SHORT_SORT_POPULAR');

  static const $core.List<ChannelShortSort> values = <ChannelShortSort>[
    CHANNEL_SHORT_SORT_UNSPECIFIED,
    CHANNEL_SHORT_SORT_LATEST,
    CHANNEL_SHORT_SORT_POPULAR,
  ];

  static final $core.List<ChannelShortSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ChannelShortSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChannelShortSort._(super.value, super.name);
}

class HashtagSort extends $pb.ProtobufEnum {
  /// Same as TOP.
  static const HashtagSort HASHTAG_SORT_UNSPECIFIED =
      HashtagSort._(0, _omitEnumNames ? '' : 'HASHTAG_SORT_UNSPECIFIED');
  static const HashtagSort HASHTAG_SORT_TOP =
      HashtagSort._(1, _omitEnumNames ? '' : 'HASHTAG_SORT_TOP');
  static const HashtagSort HASHTAG_SORT_RECENT =
      HashtagSort._(2, _omitEnumNames ? '' : 'HASHTAG_SORT_RECENT');

  static const $core.List<HashtagSort> values = <HashtagSort>[
    HASHTAG_SORT_UNSPECIFIED,
    HASHTAG_SORT_TOP,
    HASHTAG_SORT_RECENT,
  ];

  static final $core.List<HashtagSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static HashtagSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const HashtagSort._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
