// This is a generated file - do not edit.
//
// Generated from tokuly/live/v1/live.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Where a stream is in its life.
class StreamStatus extends $pb.ProtobufEnum {
  static const StreamStatus STREAM_STATUS_UNSPECIFIED =
      StreamStatus._(0, _omitEnumNames ? '' : 'STREAM_STATUS_UNSPECIFIED');

  /// Created, not on air yet (scheduled or waiting for the encoder).
  static const StreamStatus STREAM_STATUS_UPCOMING =
      StreamStatus._(1, _omitEnumNames ? '' : 'STREAM_STATUS_UPCOMING');

  /// On air.
  static const StreamStatus STREAM_STATUS_LIVE =
      StreamStatus._(2, _omitEnumNames ? '' : 'STREAM_STATUS_LIVE');

  /// Over. Never goes back on air.
  static const StreamStatus STREAM_STATUS_ENDED =
      StreamStatus._(3, _omitEnumNames ? '' : 'STREAM_STATUS_ENDED');

  static const $core.List<StreamStatus> values = <StreamStatus>[
    STREAM_STATUS_UNSPECIFIED,
    STREAM_STATUS_UPCOMING,
    STREAM_STATUS_LIVE,
    STREAM_STATUS_ENDED,
  ];

  static final $core.List<StreamStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static StreamStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StreamStatus._(super.value, super.name);
}

/// What became of the recording of an ended stream.
class ArchiveStatus extends $pb.ProtobufEnum {
  static const ArchiveStatus ARCHIVE_STATUS_UNSPECIFIED =
      ArchiveStatus._(0, _omitEnumNames ? '' : 'ARCHIVE_STATUS_UNSPECIFIED');

  /// No archive: `auto_archive` is off, nothing was recorded, or the stream
  /// has not ended.
  static const ArchiveStatus ARCHIVE_STATUS_NONE =
      ArchiveStatus._(1, _omitEnumNames ? '' : 'ARCHIVE_STATUS_NONE');

  /// Waiting for the archive job.
  static const ArchiveStatus ARCHIVE_STATUS_PENDING =
      ArchiveStatus._(2, _omitEnumNames ? '' : 'ARCHIVE_STATUS_PENDING');

  /// The job is assembling the recording.
  static const ArchiveStatus ARCHIVE_STATUS_PROCESSING =
      ArchiveStatus._(3, _omitEnumNames ? '' : 'ARCHIVE_STATUS_PROCESSING');

  /// The archive video exists (`archive_video_id`); it may still be
  /// transcoding, which the video itself reports.
  static const ArchiveStatus ARCHIVE_STATUS_READY =
      ArchiveStatus._(4, _omitEnumNames ? '' : 'ARCHIVE_STATUS_READY');
  static const ArchiveStatus ARCHIVE_STATUS_FAILED =
      ArchiveStatus._(5, _omitEnumNames ? '' : 'ARCHIVE_STATUS_FAILED');

  static const $core.List<ArchiveStatus> values = <ArchiveStatus>[
    ARCHIVE_STATUS_UNSPECIFIED,
    ARCHIVE_STATUS_NONE,
    ARCHIVE_STATUS_PENDING,
    ARCHIVE_STATUS_PROCESSING,
    ARCHIVE_STATUS_READY,
    ARCHIVE_STATUS_FAILED,
  ];

  static final $core.List<ArchiveStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ArchiveStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ArchiveStatus._(super.value, super.name);
}

/// Why a stream ended.
class EndReason extends $pb.ProtobufEnum {
  static const EndReason END_REASON_UNSPECIFIED =
      EndReason._(0, _omitEnumNames ? '' : 'END_REASON_UNSPECIFIED');

  /// The streamer ended it.
  static const EndReason END_REASON_STREAMER =
      EndReason._(1, _omitEnumNames ? '' : 'END_REASON_STREAMER');

  /// The encoder disconnected and did not come back within the grace period.
  static const EndReason END_REASON_ENCODER_GONE =
      EndReason._(2, _omitEnumNames ? '' : 'END_REASON_ENCODER_GONE');

  /// It ran into the maximum stream length.
  static const EndReason END_REASON_TOO_LONG =
      EndReason._(3, _omitEnumNames ? '' : 'END_REASON_TOO_LONG');

  /// The streamer raided another stream.
  static const EndReason END_REASON_RAID =
      EndReason._(4, _omitEnumNames ? '' : 'END_REASON_RAID');

  /// Taken down by moderation, or the account was suspended or deleted.
  static const EndReason END_REASON_REMOVED =
      EndReason._(5, _omitEnumNames ? '' : 'END_REASON_REMOVED');

  static const $core.List<EndReason> values = <EndReason>[
    END_REASON_UNSPECIFIED,
    END_REASON_STREAMER,
    END_REASON_ENCODER_GONE,
    END_REASON_TOO_LONG,
    END_REASON_RAID,
    END_REASON_REMOVED,
  ];

  static final $core.List<EndReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static EndReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EndReason._(super.value, super.name);
}

/// Who may write in the chat (reading follows the stream's visibility).
class ChatAudience extends $pb.ProtobufEnum {
  static const ChatAudience CHAT_AUDIENCE_UNSPECIFIED =
      ChatAudience._(0, _omitEnumNames ? '' : 'CHAT_AUDIENCE_UNSPECIFIED');

  /// Every signed-in member.
  static const ChatAudience CHAT_AUDIENCE_EVERYONE =
      ChatAudience._(1, _omitEnumNames ? '' : 'CHAT_AUDIENCE_EVERYONE');

  /// Members only: accounts at least `min_account_age_minutes` old (keeps
  /// throwaway accounts out).
  static const ChatAudience CHAT_AUDIENCE_MEMBERS =
      ChatAudience._(2, _omitEnumNames ? '' : 'CHAT_AUDIENCE_MEMBERS');

  /// Subscribers of the channel.
  static const ChatAudience CHAT_AUDIENCE_SUBSCRIBERS =
      ChatAudience._(3, _omitEnumNames ? '' : 'CHAT_AUDIENCE_SUBSCRIBERS');

  static const $core.List<ChatAudience> values = <ChatAudience>[
    CHAT_AUDIENCE_UNSPECIFIED,
    CHAT_AUDIENCE_EVERYONE,
    CHAT_AUDIENCE_MEMBERS,
    CHAT_AUDIENCE_SUBSCRIBERS,
  ];

  static final $core.List<ChatAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ChatAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChatAudience._(super.value, super.name);
}

/// What happens to chat messages that contain links.
class LinkPolicy extends $pb.ProtobufEnum {
  static const LinkPolicy LINK_POLICY_UNSPECIFIED =
      LinkPolicy._(0, _omitEnumNames ? '' : 'LINK_POLICY_UNSPECIFIED');

  /// Links are fine.
  static const LinkPolicy LINK_POLICY_ALLOW =
      LinkPolicy._(1, _omitEnumNames ? '' : 'LINK_POLICY_ALLOW');

  /// Messages with links are refused (LINKS_NOT_ALLOWED); the streamer and
  /// moderators may still post them.
  static const LinkPolicy LINK_POLICY_BLOCK =
      LinkPolicy._(2, _omitEnumNames ? '' : 'LINK_POLICY_BLOCK');

  static const $core.List<LinkPolicy> values = <LinkPolicy>[
    LINK_POLICY_UNSPECIFIED,
    LINK_POLICY_ALLOW,
    LINK_POLICY_BLOCK,
  ];

  static final $core.List<LinkPolicy?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static LinkPolicy? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LinkPolicy._(super.value, super.name);
}

/// Whose raids a channel's streams take.
class RaidPolicy extends $pb.ProtobufEnum {
  static const RaidPolicy RAID_POLICY_UNSPECIFIED =
      RaidPolicy._(0, _omitEnumNames ? '' : 'RAID_POLICY_UNSPECIFIED');

  /// Any channel's (the default).
  static const RaidPolicy RAID_POLICY_EVERYONE =
      RaidPolicy._(1, _omitEnumNames ? '' : 'RAID_POLICY_EVERYONE');

  /// Only those of the streamer's friends.
  static const RaidPolicy RAID_POLICY_FRIENDS =
      RaidPolicy._(2, _omitEnumNames ? '' : 'RAID_POLICY_FRIENDS');

  /// None.
  static const RaidPolicy RAID_POLICY_NOBODY =
      RaidPolicy._(3, _omitEnumNames ? '' : 'RAID_POLICY_NOBODY');

  static const $core.List<RaidPolicy> values = <RaidPolicy>[
    RAID_POLICY_UNSPECIFIED,
    RAID_POLICY_EVERYONE,
    RAID_POLICY_FRIENDS,
    RAID_POLICY_NOBODY,
  ];

  static final $core.List<RaidPolicy?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RaidPolicy? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RaidPolicy._(super.value, super.name);
}

/// What a chat line is.
class ChatMessageKind extends $pb.ProtobufEnum {
  static const ChatMessageKind CHAT_MESSAGE_KIND_UNSPECIFIED =
      ChatMessageKind._(
          0, _omitEnumNames ? '' : 'CHAT_MESSAGE_KIND_UNSPECIFIED');
  static const ChatMessageKind CHAT_MESSAGE_KIND_TEXT =
      ChatMessageKind._(1, _omitEnumNames ? '' : 'CHAT_MESSAGE_KIND_TEXT');
  static const ChatMessageKind CHAT_MESSAGE_KIND_STAMP =
      ChatMessageKind._(2, _omitEnumNames ? '' : 'CHAT_MESSAGE_KIND_STAMP');

  /// A gift (super chat): `gift` is set, `text` is the sender's message.
  static const ChatMessageKind CHAT_MESSAGE_KIND_GIFT =
      ChatMessageKind._(3, _omitEnumNames ? '' : 'CHAT_MESSAGE_KIND_GIFT');

  /// Written by the server: `notice` says what happened.
  static const ChatMessageKind CHAT_MESSAGE_KIND_NOTICE =
      ChatMessageKind._(4, _omitEnumNames ? '' : 'CHAT_MESSAGE_KIND_NOTICE');

  static const $core.List<ChatMessageKind> values = <ChatMessageKind>[
    CHAT_MESSAGE_KIND_UNSPECIFIED,
    CHAT_MESSAGE_KIND_TEXT,
    CHAT_MESSAGE_KIND_STAMP,
    CHAT_MESSAGE_KIND_GIFT,
    CHAT_MESSAGE_KIND_NOTICE,
  ];

  static final $core.List<ChatMessageKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ChatMessageKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChatMessageKind._(super.value, super.name);
}

/// The author's standing on the channel when the message was written.
class ChatRole extends $pb.ProtobufEnum {
  static const ChatRole CHAT_ROLE_UNSPECIFIED =
      ChatRole._(0, _omitEnumNames ? '' : 'CHAT_ROLE_UNSPECIFIED');
  static const ChatRole CHAT_ROLE_VIEWER =
      ChatRole._(1, _omitEnumNames ? '' : 'CHAT_ROLE_VIEWER');
  static const ChatRole CHAT_ROLE_SUBSCRIBER =
      ChatRole._(2, _omitEnumNames ? '' : 'CHAT_ROLE_SUBSCRIBER');
  static const ChatRole CHAT_ROLE_MODERATOR =
      ChatRole._(3, _omitEnumNames ? '' : 'CHAT_ROLE_MODERATOR');

  /// The streamer, writing as the channel.
  static const ChatRole CHAT_ROLE_OWNER =
      ChatRole._(4, _omitEnumNames ? '' : 'CHAT_ROLE_OWNER');

  static const $core.List<ChatRole> values = <ChatRole>[
    CHAT_ROLE_UNSPECIFIED,
    CHAT_ROLE_VIEWER,
    CHAT_ROLE_SUBSCRIBER,
    CHAT_ROLE_MODERATOR,
    CHAT_ROLE_OWNER,
  ];

  static final $core.List<ChatRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ChatRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChatRole._(super.value, super.name);
}

class ChatNoticeKind extends $pb.ProtobufEnum {
  static const ChatNoticeKind CHAT_NOTICE_KIND_UNSPECIFIED =
      ChatNoticeKind._(0, _omitEnumNames ? '' : 'CHAT_NOTICE_KIND_UNSPECIFIED');

  /// Another stream raided this one.
  static const ChatNoticeKind CHAT_NOTICE_KIND_RAID =
      ChatNoticeKind._(1, _omitEnumNames ? '' : 'CHAT_NOTICE_KIND_RAID');

  static const $core.List<ChatNoticeKind> values = <ChatNoticeKind>[
    CHAT_NOTICE_KIND_UNSPECIFIED,
    CHAT_NOTICE_KIND_RAID,
  ];

  static final $core.List<ChatNoticeKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 1);
  static ChatNoticeKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChatNoticeKind._(super.value, super.name);
}

class ClipStatus extends $pb.ProtobufEnum {
  static const ClipStatus CLIP_STATUS_UNSPECIFIED =
      ClipStatus._(0, _omitEnumNames ? '' : 'CLIP_STATUS_UNSPECIFIED');
  static const ClipStatus CLIP_STATUS_PROCESSING =
      ClipStatus._(1, _omitEnumNames ? '' : 'CLIP_STATUS_PROCESSING');
  static const ClipStatus CLIP_STATUS_READY =
      ClipStatus._(2, _omitEnumNames ? '' : 'CLIP_STATUS_READY');
  static const ClipStatus CLIP_STATUS_FAILED =
      ClipStatus._(3, _omitEnumNames ? '' : 'CLIP_STATUS_FAILED');

  static const $core.List<ClipStatus> values = <ClipStatus>[
    CLIP_STATUS_UNSPECIFIED,
    CLIP_STATUS_PROCESSING,
    CLIP_STATUS_READY,
    CLIP_STATUS_FAILED,
  ];

  static final $core.List<ClipStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ClipStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ClipStatus._(super.value, super.name);
}

class OverlayKind extends $pb.ProtobufEnum {
  static const OverlayKind OVERLAY_KIND_UNSPECIFIED =
      OverlayKind._(0, _omitEnumNames ? '' : 'OVERLAY_KIND_UNSPECIFIED');

  /// The chat as it scrolls.
  static const OverlayKind OVERLAY_KIND_CHAT_BOX =
      OverlayKind._(1, _omitEnumNames ? '' : 'OVERLAY_KIND_CHAT_BOX');

  /// Pop-ups for gifts, new subscribers and raids.
  static const OverlayKind OVERLAY_KIND_ALERT_BOX =
      OverlayKind._(2, _omitEnumNames ? '' : 'OVERLAY_KIND_ALERT_BOX');

  /// A progress bar towards a goal.
  static const OverlayKind OVERLAY_KIND_GOAL =
      OverlayKind._(3, _omitEnumNames ? '' : 'OVERLAY_KIND_GOAL');

  /// The open poll with its results.
  static const OverlayKind OVERLAY_KIND_POLL =
      OverlayKind._(4, _omitEnumNames ? '' : 'OVERLAY_KIND_POLL');

  static const $core.List<OverlayKind> values = <OverlayKind>[
    OVERLAY_KIND_UNSPECIFIED,
    OVERLAY_KIND_CHAT_BOX,
    OVERLAY_KIND_ALERT_BOX,
    OVERLAY_KIND_GOAL,
    OVERLAY_KIND_POLL,
  ];

  static final $core.List<OverlayKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static OverlayKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const OverlayKind._(super.value, super.name);
}

class GoalKind extends $pb.ProtobufEnum {
  static const GoalKind GOAL_KIND_UNSPECIFIED =
      GoalKind._(0, _omitEnumNames ? '' : 'GOAL_KIND_UNSPECIFIED');

  /// Coins received in gifts.
  static const GoalKind GOAL_KIND_COINS =
      GoalKind._(1, _omitEnumNames ? '' : 'GOAL_KIND_COINS');

  /// New subscribers.
  static const GoalKind GOAL_KIND_SUBSCRIBERS =
      GoalKind._(2, _omitEnumNames ? '' : 'GOAL_KIND_SUBSCRIBERS');

  static const $core.List<GoalKind> values = <GoalKind>[
    GOAL_KIND_UNSPECIFIED,
    GOAL_KIND_COINS,
    GOAL_KIND_SUBSCRIBERS,
  ];

  static final $core.List<GoalKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static GoalKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const GoalKind._(super.value, super.name);
}

class AlertKind extends $pb.ProtobufEnum {
  static const AlertKind ALERT_KIND_UNSPECIFIED =
      AlertKind._(0, _omitEnumNames ? '' : 'ALERT_KIND_UNSPECIFIED');
  static const AlertKind ALERT_KIND_GIFT =
      AlertKind._(1, _omitEnumNames ? '' : 'ALERT_KIND_GIFT');
  static const AlertKind ALERT_KIND_SUBSCRIBER =
      AlertKind._(2, _omitEnumNames ? '' : 'ALERT_KIND_SUBSCRIBER');
  static const AlertKind ALERT_KIND_RAID =
      AlertKind._(3, _omitEnumNames ? '' : 'ALERT_KIND_RAID');

  static const $core.List<AlertKind> values = <AlertKind>[
    ALERT_KIND_UNSPECIFIED,
    ALERT_KIND_GIFT,
    ALERT_KIND_SUBSCRIBER,
    ALERT_KIND_RAID,
  ];

  static final $core.List<AlertKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AlertKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AlertKind._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
