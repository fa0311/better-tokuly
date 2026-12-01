// This is a generated file - do not edit.
//
// Generated from tokuly/video/v1/video.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// How much a subscriber wants to hear from a channel.
class NotificationLevel extends $pb.ProtobufEnum {
  static const NotificationLevel NOTIFICATION_LEVEL_UNSPECIFIED =
      NotificationLevel._(
          0, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_UNSPECIFIED');

  /// Subscribed, never notified.
  static const NotificationLevel NOTIFICATION_LEVEL_NONE =
      NotificationLevel._(1, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_NONE');

  /// Every upload lands in the inbox; a push is sent only while the
  /// subscriber has recently watched the channel. The default.
  static const NotificationLevel NOTIFICATION_LEVEL_PERSONALIZED =
      NotificationLevel._(
          2, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_PERSONALIZED');

  /// Every upload (and live stream) is pushed.
  static const NotificationLevel NOTIFICATION_LEVEL_ALL =
      NotificationLevel._(3, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_ALL');

  static const $core.List<NotificationLevel> values = <NotificationLevel>[
    NOTIFICATION_LEVEL_UNSPECIFIED,
    NOTIFICATION_LEVEL_NONE,
    NOTIFICATION_LEVEL_PERSONALIZED,
    NOTIFICATION_LEVEL_ALL,
  ];

  static final $core.List<NotificationLevel?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static NotificationLevel? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const NotificationLevel._(super.value, super.name);
}

/// What a section of the channel home tab shows.
class ChannelSectionKind extends $pb.ProtobufEnum {
  static const ChannelSectionKind CHANNEL_SECTION_KIND_UNSPECIFIED =
      ChannelSectionKind._(
          0, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_UNSPECIFIED');

  /// The featured video (`videos` holds exactly one).
  static const ChannelSectionKind CHANNEL_SECTION_KIND_TRAILER =
      ChannelSectionKind._(
          1, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_TRAILER');

  /// Newest uploads.
  static const ChannelSectionKind CHANNEL_SECTION_KIND_LATEST =
      ChannelSectionKind._(
          2, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_LATEST');

  /// Most viewed videos.
  static const ChannelSectionKind CHANNEL_SECTION_KIND_POPULAR =
      ChannelSectionKind._(
          3, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_POPULAR');

  /// Archives of past live streams.
  static const ChannelSectionKind CHANNEL_SECTION_KIND_LIVE_ARCHIVES =
      ChannelSectionKind._(
          4, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_LIVE_ARCHIVES');

  /// Public playlists of the channel.
  static const ChannelSectionKind CHANNEL_SECTION_KIND_PLAYLISTS =
      ChannelSectionKind._(
          5, _omitEnumNames ? '' : 'CHANNEL_SECTION_KIND_PLAYLISTS');

  static const $core.List<ChannelSectionKind> values = <ChannelSectionKind>[
    CHANNEL_SECTION_KIND_UNSPECIFIED,
    CHANNEL_SECTION_KIND_TRAILER,
    CHANNEL_SECTION_KIND_LATEST,
    CHANNEL_SECTION_KIND_POPULAR,
    CHANNEL_SECTION_KIND_LIVE_ARCHIVES,
    CHANNEL_SECTION_KIND_PLAYLISTS,
  ];

  static final $core.List<ChannelSectionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ChannelSectionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChannelSectionKind._(super.value, super.name);
}

class ChannelVideoSort extends $pb.ProtobufEnum {
  static const ChannelVideoSort CHANNEL_VIDEO_SORT_UNSPECIFIED =
      ChannelVideoSort._(
          0, _omitEnumNames ? '' : 'CHANNEL_VIDEO_SORT_UNSPECIFIED');

  /// Most recently published first (the default).
  static const ChannelVideoSort CHANNEL_VIDEO_SORT_NEWEST =
      ChannelVideoSort._(1, _omitEnumNames ? '' : 'CHANNEL_VIDEO_SORT_NEWEST');

  /// Most viewed first.
  static const ChannelVideoSort CHANNEL_VIDEO_SORT_POPULAR =
      ChannelVideoSort._(2, _omitEnumNames ? '' : 'CHANNEL_VIDEO_SORT_POPULAR');

  /// Oldest first.
  static const ChannelVideoSort CHANNEL_VIDEO_SORT_OLDEST =
      ChannelVideoSort._(3, _omitEnumNames ? '' : 'CHANNEL_VIDEO_SORT_OLDEST');

  static const $core.List<ChannelVideoSort> values = <ChannelVideoSort>[
    CHANNEL_VIDEO_SORT_UNSPECIFIED,
    CHANNEL_VIDEO_SORT_NEWEST,
    CHANNEL_VIDEO_SORT_POPULAR,
    CHANNEL_VIDEO_SORT_OLDEST,
  ];

  static final $core.List<ChannelVideoSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ChannelVideoSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChannelVideoSort._(super.value, super.name);
}

/// Where a video is on its way to the public.
class VideoStatus extends $pb.ProtobufEnum {
  static const VideoStatus VIDEO_STATUS_UNSPECIFIED =
      VideoStatus._(0, _omitEnumNames ? '' : 'VIDEO_STATUS_UNSPECIFIED');

  /// Only the owner sees it.
  static const VideoStatus VIDEO_STATUS_DRAFT =
      VideoStatus._(1, _omitEnumNames ? '' : 'VIDEO_STATUS_DRAFT');

  /// Goes live at `scheduled_at`, or as soon as processing finishes after that.
  static const VideoStatus VIDEO_STATUS_SCHEDULED =
      VideoStatus._(2, _omitEnumNames ? '' : 'VIDEO_STATUS_SCHEDULED');
  static const VideoStatus VIDEO_STATUS_PUBLISHED =
      VideoStatus._(3, _omitEnumNames ? '' : 'VIDEO_STATUS_PUBLISHED');

  static const $core.List<VideoStatus> values = <VideoStatus>[
    VIDEO_STATUS_UNSPECIFIED,
    VIDEO_STATUS_DRAFT,
    VIDEO_STATUS_SCHEDULED,
    VIDEO_STATUS_PUBLISHED,
  ];

  static final $core.List<VideoStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static VideoStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const VideoStatus._(super.value, super.name);
}

/// State of the video's upload in the media pipeline.
class ProcessingState extends $pb.ProtobufEnum {
  static const ProcessingState PROCESSING_STATE_UNSPECIFIED = ProcessingState._(
      0, _omitEnumNames ? '' : 'PROCESSING_STATE_UNSPECIFIED');
  static const ProcessingState PROCESSING_STATE_PROCESSING =
      ProcessingState._(1, _omitEnumNames ? '' : 'PROCESSING_STATE_PROCESSING');
  static const ProcessingState PROCESSING_STATE_READY =
      ProcessingState._(2, _omitEnumNames ? '' : 'PROCESSING_STATE_READY');

  /// `VideoStudioInfo.processing_error` says why.
  static const ProcessingState PROCESSING_STATE_FAILED =
      ProcessingState._(3, _omitEnumNames ? '' : 'PROCESSING_STATE_FAILED');

  static const $core.List<ProcessingState> values = <ProcessingState>[
    PROCESSING_STATE_UNSPECIFIED,
    PROCESSING_STATE_PROCESSING,
    PROCESSING_STATE_READY,
    PROCESSING_STATE_FAILED,
  ];

  static final $core.List<ProcessingState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ProcessingState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ProcessingState._(super.value, super.name);
}

/// How a video came to be.
class VideoOrigin extends $pb.ProtobufEnum {
  static const VideoOrigin VIDEO_ORIGIN_UNSPECIFIED =
      VideoOrigin._(0, _omitEnumNames ? '' : 'VIDEO_ORIGIN_UNSPECIFIED');
  static const VideoOrigin VIDEO_ORIGIN_UPLOAD =
      VideoOrigin._(1, _omitEnumNames ? '' : 'VIDEO_ORIGIN_UPLOAD');

  /// The archive of a live stream.
  static const VideoOrigin VIDEO_ORIGIN_LIVE_ARCHIVE =
      VideoOrigin._(2, _omitEnumNames ? '' : 'VIDEO_ORIGIN_LIVE_ARCHIVE');

  static const $core.List<VideoOrigin> values = <VideoOrigin>[
    VIDEO_ORIGIN_UNSPECIFIED,
    VIDEO_ORIGIN_UPLOAD,
    VIDEO_ORIGIN_LIVE_ARCHIVE,
  ];

  static final $core.List<VideoOrigin?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static VideoOrigin? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const VideoOrigin._(super.value, super.name);
}

/// Genre of a video. Clients localize the names.
class VideoCategory extends $pb.ProtobufEnum {
  static const VideoCategory VIDEO_CATEGORY_UNSPECIFIED =
      VideoCategory._(0, _omitEnumNames ? '' : 'VIDEO_CATEGORY_UNSPECIFIED');
  static const VideoCategory VIDEO_CATEGORY_GAMING =
      VideoCategory._(1, _omitEnumNames ? '' : 'VIDEO_CATEGORY_GAMING');

  /// 雑談
  static const VideoCategory VIDEO_CATEGORY_TALK =
      VideoCategory._(2, _omitEnumNames ? '' : 'VIDEO_CATEGORY_TALK');
  static const VideoCategory VIDEO_CATEGORY_MUSIC =
      VideoCategory._(3, _omitEnumNames ? '' : 'VIDEO_CATEGORY_MUSIC');
  static const VideoCategory VIDEO_CATEGORY_ENTERTAINMENT =
      VideoCategory._(4, _omitEnumNames ? '' : 'VIDEO_CATEGORY_ENTERTAINMENT');

  /// 日常 / vlog
  static const VideoCategory VIDEO_CATEGORY_DAILY_LIFE =
      VideoCategory._(5, _omitEnumNames ? '' : 'VIDEO_CATEGORY_DAILY_LIFE');
  static const VideoCategory VIDEO_CATEGORY_TRAVEL =
      VideoCategory._(6, _omitEnumNames ? '' : 'VIDEO_CATEGORY_TRAVEL');
  static const VideoCategory VIDEO_CATEGORY_FOOD =
      VideoCategory._(7, _omitEnumNames ? '' : 'VIDEO_CATEGORY_FOOD');
  static const VideoCategory VIDEO_CATEGORY_SPORTS =
      VideoCategory._(8, _omitEnumNames ? '' : 'VIDEO_CATEGORY_SPORTS');
  static const VideoCategory VIDEO_CATEGORY_EDUCATION =
      VideoCategory._(9, _omitEnumNames ? '' : 'VIDEO_CATEGORY_EDUCATION');
  static const VideoCategory VIDEO_CATEGORY_TECH =
      VideoCategory._(10, _omitEnumNames ? '' : 'VIDEO_CATEGORY_TECH');
  static const VideoCategory VIDEO_CATEGORY_ART =
      VideoCategory._(11, _omitEnumNames ? '' : 'VIDEO_CATEGORY_ART');
  static const VideoCategory VIDEO_CATEGORY_PETS =
      VideoCategory._(12, _omitEnumNames ? '' : 'VIDEO_CATEGORY_PETS');
  static const VideoCategory VIDEO_CATEGORY_NEWS =
      VideoCategory._(13, _omitEnumNames ? '' : 'VIDEO_CATEGORY_NEWS');
  static const VideoCategory VIDEO_CATEGORY_OTHER =
      VideoCategory._(14, _omitEnumNames ? '' : 'VIDEO_CATEGORY_OTHER');

  static const $core.List<VideoCategory> values = <VideoCategory>[
    VIDEO_CATEGORY_UNSPECIFIED,
    VIDEO_CATEGORY_GAMING,
    VIDEO_CATEGORY_TALK,
    VIDEO_CATEGORY_MUSIC,
    VIDEO_CATEGORY_ENTERTAINMENT,
    VIDEO_CATEGORY_DAILY_LIFE,
    VIDEO_CATEGORY_TRAVEL,
    VIDEO_CATEGORY_FOOD,
    VIDEO_CATEGORY_SPORTS,
    VIDEO_CATEGORY_EDUCATION,
    VIDEO_CATEGORY_TECH,
    VIDEO_CATEGORY_ART,
    VIDEO_CATEGORY_PETS,
    VIDEO_CATEGORY_NEWS,
    VIDEO_CATEGORY_OTHER,
  ];

  static final $core.List<VideoCategory?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 14);
  static VideoCategory? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const VideoCategory._(super.value, super.name);
}

/// The caller's rating of a video.
class Rating extends $pb.ProtobufEnum {
  static const Rating RATING_UNSPECIFIED =
      Rating._(0, _omitEnumNames ? '' : 'RATING_UNSPECIFIED');
  static const Rating RATING_NONE =
      Rating._(1, _omitEnumNames ? '' : 'RATING_NONE');
  static const Rating RATING_LIKE =
      Rating._(2, _omitEnumNames ? '' : 'RATING_LIKE');
  static const Rating RATING_DISLIKE =
      Rating._(3, _omitEnumNames ? '' : 'RATING_DISLIKE');

  static const $core.List<Rating> values = <Rating>[
    RATING_UNSPECIFIED,
    RATING_NONE,
    RATING_LIKE,
    RATING_DISLIKE,
  ];

  static final $core.List<Rating?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static Rating? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Rating._(super.value, super.name);
}

/// Why `Video.playback` is missing.
class PlaybackBlock extends $pb.ProtobufEnum {
  /// Playback is available.
  static const PlaybackBlock PLAYBACK_BLOCK_UNSPECIFIED =
      PlaybackBlock._(0, _omitEnumNames ? '' : 'PLAYBACK_BLOCK_UNSPECIFIED');

  /// Age-restricted and the caller is not signed in.
  static const PlaybackBlock PLAYBACK_BLOCK_SIGN_IN_REQUIRED = PlaybackBlock._(
      1, _omitEnumNames ? '' : 'PLAYBACK_BLOCK_SIGN_IN_REQUIRED');

  /// Age-restricted and the caller is under 18 (or has no birthdate).
  static const PlaybackBlock PLAYBACK_BLOCK_AGE_RESTRICTED =
      PlaybackBlock._(2, _omitEnumNames ? '' : 'PLAYBACK_BLOCK_AGE_RESTRICTED');

  /// The upload is not ready (only the owner can see such a video).
  static const PlaybackBlock PLAYBACK_BLOCK_NOT_READY =
      PlaybackBlock._(3, _omitEnumNames ? '' : 'PLAYBACK_BLOCK_NOT_READY');

  static const $core.List<PlaybackBlock> values = <PlaybackBlock>[
    PLAYBACK_BLOCK_UNSPECIFIED,
    PLAYBACK_BLOCK_SIGN_IN_REQUIRED,
    PLAYBACK_BLOCK_AGE_RESTRICTED,
    PLAYBACK_BLOCK_NOT_READY,
  ];

  static final $core.List<PlaybackBlock?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PlaybackBlock? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlaybackBlock._(super.value, super.name);
}

/// Format a subtitle file was uploaded in. Tracks are always served as WebVTT.
class SubtitleFormat extends $pb.ProtobufEnum {
  static const SubtitleFormat SUBTITLE_FORMAT_UNSPECIFIED =
      SubtitleFormat._(0, _omitEnumNames ? '' : 'SUBTITLE_FORMAT_UNSPECIFIED');
  static const SubtitleFormat SUBTITLE_FORMAT_VTT =
      SubtitleFormat._(1, _omitEnumNames ? '' : 'SUBTITLE_FORMAT_VTT');
  static const SubtitleFormat SUBTITLE_FORMAT_SRT =
      SubtitleFormat._(2, _omitEnumNames ? '' : 'SUBTITLE_FORMAT_SRT');

  static const $core.List<SubtitleFormat> values = <SubtitleFormat>[
    SUBTITLE_FORMAT_UNSPECIFIED,
    SUBTITLE_FORMAT_VTT,
    SUBTITLE_FORMAT_SRT,
  ];

  static final $core.List<SubtitleFormat?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static SubtitleFormat? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SubtitleFormat._(super.value, super.name);
}

/// Where a viewer came from, as reported by the client.
class TrafficSource extends $pb.ProtobufEnum {
  static const TrafficSource TRAFFIC_SOURCE_UNSPECIFIED =
      TrafficSource._(0, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_UNSPECIFIED');

  /// Opened by URL, bookmark or without a known referrer.
  static const TrafficSource TRAFFIC_SOURCE_DIRECT =
      TrafficSource._(1, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_DIRECT');
  static const TrafficSource TRAFFIC_SOURCE_HOME =
      TrafficSource._(2, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_HOME');
  static const TrafficSource TRAFFIC_SOURCE_SUBSCRIPTIONS =
      TrafficSource._(3, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_SUBSCRIPTIONS');
  static const TrafficSource TRAFFIC_SOURCE_TRENDING =
      TrafficSource._(4, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_TRENDING');

  /// "Up next" / related videos.
  static const TrafficSource TRAFFIC_SOURCE_RELATED =
      TrafficSource._(5, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_RELATED');
  static const TrafficSource TRAFFIC_SOURCE_SEARCH =
      TrafficSource._(6, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_SEARCH');
  static const TrafficSource TRAFFIC_SOURCE_CHANNEL =
      TrafficSource._(7, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_CHANNEL');
  static const TrafficSource TRAFFIC_SOURCE_PLAYLIST =
      TrafficSource._(8, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_PLAYLIST');
  static const TrafficSource TRAFFIC_SOURCE_NOTIFICATION =
      TrafficSource._(9, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_NOTIFICATION');

  /// The friends' activity feed, a chat message or a note.
  static const TrafficSource TRAFFIC_SOURCE_FRIENDS =
      TrafficSource._(10, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_FRIENDS');
  static const TrafficSource TRAFFIC_SOURCE_WATCH_PARTY =
      TrafficSource._(11, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_WATCH_PARTY');

  /// Another website or an embed.
  static const TrafficSource TRAFFIC_SOURCE_EXTERNAL =
      TrafficSource._(12, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_EXTERNAL');
  static const TrafficSource TRAFFIC_SOURCE_HISTORY =
      TrafficSource._(13, _omitEnumNames ? '' : 'TRAFFIC_SOURCE_HISTORY');

  static const $core.List<TrafficSource> values = <TrafficSource>[
    TRAFFIC_SOURCE_UNSPECIFIED,
    TRAFFIC_SOURCE_DIRECT,
    TRAFFIC_SOURCE_HOME,
    TRAFFIC_SOURCE_SUBSCRIPTIONS,
    TRAFFIC_SOURCE_TRENDING,
    TRAFFIC_SOURCE_RELATED,
    TRAFFIC_SOURCE_SEARCH,
    TRAFFIC_SOURCE_CHANNEL,
    TRAFFIC_SOURCE_PLAYLIST,
    TRAFFIC_SOURCE_NOTIFICATION,
    TRAFFIC_SOURCE_FRIENDS,
    TRAFFIC_SOURCE_WATCH_PARTY,
    TRAFFIC_SOURCE_EXTERNAL,
    TRAFFIC_SOURCE_HISTORY,
  ];

  static final $core.List<TrafficSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 13);
  static TrafficSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TrafficSource._(super.value, super.name);
}

class PlaylistKind extends $pb.ProtobufEnum {
  static const PlaylistKind PLAYLIST_KIND_UNSPECIFIED =
      PlaylistKind._(0, _omitEnumNames ? '' : 'PLAYLIST_KIND_UNSPECIFIED');

  /// Made by a user.
  static const PlaylistKind PLAYLIST_KIND_CUSTOM =
      PlaylistKind._(1, _omitEnumNames ? '' : 'PLAYLIST_KIND_CUSTOM');

  /// The built-in "watch later" list (`WL`); always private.
  static const PlaylistKind PLAYLIST_KIND_WATCH_LATER =
      PlaylistKind._(2, _omitEnumNames ? '' : 'PLAYLIST_KIND_WATCH_LATER');

  /// The built-in list of liked videos (`LL`); always private.
  static const PlaylistKind PLAYLIST_KIND_LIKED =
      PlaylistKind._(3, _omitEnumNames ? '' : 'PLAYLIST_KIND_LIKED');

  static const $core.List<PlaylistKind> values = <PlaylistKind>[
    PLAYLIST_KIND_UNSPECIFIED,
    PLAYLIST_KIND_CUSTOM,
    PLAYLIST_KIND_WATCH_LATER,
    PLAYLIST_KIND_LIKED,
  ];

  static final $core.List<PlaylistKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PlaylistKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlaylistKind._(super.value, super.name);
}

class PartyRole extends $pb.ProtobufEnum {
  static const PartyRole PARTY_ROLE_UNSPECIFIED =
      PartyRole._(0, _omitEnumNames ? '' : 'PARTY_ROLE_UNSPECIFIED');

  /// Controls playback, roles and the party itself. Exactly one.
  static const PartyRole PARTY_ROLE_HOST =
      PartyRole._(1, _omitEnumNames ? '' : 'PARTY_ROLE_HOST');

  /// May control playback and remove members.
  static const PartyRole PARTY_ROLE_COHOST =
      PartyRole._(2, _omitEnumNames ? '' : 'PARTY_ROLE_COHOST');
  static const PartyRole PARTY_ROLE_MEMBER =
      PartyRole._(3, _omitEnumNames ? '' : 'PARTY_ROLE_MEMBER');

  static const $core.List<PartyRole> values = <PartyRole>[
    PARTY_ROLE_UNSPECIFIED,
    PARTY_ROLE_HOST,
    PARTY_ROLE_COHOST,
    PARTY_ROLE_MEMBER,
  ];

  static final $core.List<PartyRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PartyRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PartyRole._(super.value, super.name);
}

/// Why a member is gone.
class PartyLeaveReason extends $pb.ProtobufEnum {
  static const PartyLeaveReason PARTY_LEAVE_REASON_UNSPECIFIED =
      PartyLeaveReason._(
          0, _omitEnumNames ? '' : 'PARTY_LEAVE_REASON_UNSPECIFIED');
  static const PartyLeaveReason PARTY_LEAVE_REASON_LEFT =
      PartyLeaveReason._(1, _omitEnumNames ? '' : 'PARTY_LEAVE_REASON_LEFT');

  /// Removed by the host or a co-host.
  static const PartyLeaveReason PARTY_LEAVE_REASON_REMOVED =
      PartyLeaveReason._(2, _omitEnumNames ? '' : 'PARTY_LEAVE_REASON_REMOVED');

  /// No heartbeat for a minute.
  static const PartyLeaveReason PARTY_LEAVE_REASON_TIMED_OUT =
      PartyLeaveReason._(
          3, _omitEnumNames ? '' : 'PARTY_LEAVE_REASON_TIMED_OUT');

  static const $core.List<PartyLeaveReason> values = <PartyLeaveReason>[
    PARTY_LEAVE_REASON_UNSPECIFIED,
    PARTY_LEAVE_REASON_LEFT,
    PARTY_LEAVE_REASON_REMOVED,
    PARTY_LEAVE_REASON_TIMED_OUT,
  ];

  static final $core.List<PartyLeaveReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PartyLeaveReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PartyLeaveReason._(super.value, super.name);
}

/// Why a party is over.
class PartyEndReason extends $pb.ProtobufEnum {
  static const PartyEndReason PARTY_END_REASON_UNSPECIFIED =
      PartyEndReason._(0, _omitEnumNames ? '' : 'PARTY_END_REASON_UNSPECIFIED');
  static const PartyEndReason PARTY_END_REASON_ENDED_BY_HOST = PartyEndReason._(
      1, _omitEnumNames ? '' : 'PARTY_END_REASON_ENDED_BY_HOST');

  /// The last signed-in member left.
  static const PartyEndReason PARTY_END_REASON_EMPTY =
      PartyEndReason._(2, _omitEnumNames ? '' : 'PARTY_END_REASON_EMPTY');

  /// Open for longer than a party may last.
  static const PartyEndReason PARTY_END_REASON_EXPIRED =
      PartyEndReason._(3, _omitEnumNames ? '' : 'PARTY_END_REASON_EXPIRED');

  /// The video was deleted or made unavailable.
  static const PartyEndReason PARTY_END_REASON_VIDEO_UNAVAILABLE =
      PartyEndReason._(
          4, _omitEnumNames ? '' : 'PARTY_END_REASON_VIDEO_UNAVAILABLE');

  static const $core.List<PartyEndReason> values = <PartyEndReason>[
    PARTY_END_REASON_UNSPECIFIED,
    PARTY_END_REASON_ENDED_BY_HOST,
    PARTY_END_REASON_EMPTY,
    PARTY_END_REASON_EXPIRED,
    PARTY_END_REASON_VIDEO_UNAVAILABLE,
  ];

  static final $core.List<PartyEndReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static PartyEndReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PartyEndReason._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
