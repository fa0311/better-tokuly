// This is a generated file - do not edit.
//
// Generated from tokuly/live/v1/live.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import '../../media/v1/media.pb.dart' as $2;
import '../../video/v1/video.pbenum.dart' as $3;
import 'live.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'live.pbenum.dart';

/// Chat rules of a stream.
class ChatSettings extends $pb.GeneratedMessage {
  factory ChatSettings({
    $core.bool? enabled,
    $core.int? slowModeSeconds,
    ChatAudience? audience,
    $core.int? minAccountAgeMinutes,
    LinkPolicy? linkPolicy,
    $core.bool? stampsEnabled,
  }) {
    final result = ChatSettings._();
    if (enabled != null) result.enabled = enabled;
    if (slowModeSeconds != null) result.slowModeSeconds = slowModeSeconds;
    if (audience != null) result.audience = audience;
    if (minAccountAgeMinutes != null)
      result.minAccountAgeMinutes = minAccountAgeMinutes;
    if (linkPolicy != null) result.linkPolicy = linkPolicy;
    if (stampsEnabled != null) result.stampsEnabled = stampsEnabled;
    return result;
  }

  ChatSettings._();

  factory ChatSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatSettings()..mergeFromBuffer(data, registry);
  factory ChatSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..aI(2, _omitFieldNames ? '' : 'slowModeSeconds')
    ..aE<ChatAudience>(3, _omitFieldNames ? '' : 'audience',
        enumValues: ChatAudience.values)
    ..aI(4, _omitFieldNames ? '' : 'minAccountAgeMinutes')
    ..aE<LinkPolicy>(5, _omitFieldNames ? '' : 'linkPolicy',
        enumValues: LinkPolicy.values)
    ..aOB(6, _omitFieldNames ? '' : 'stampsEnabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatSettings copyWith(void Function(ChatSettings) updates) =>
      super.copyWith((message) => updates(message as ChatSettings))
          as ChatSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatSettings() / ChatSettings.new instead')
  static ChatSettings create() => ChatSettings._();
  static $pb.GeneratedMessage $_createMessage() => ChatSettings._();
  @$core.override
  ChatSettings createEmptyInstance() => ChatSettings._();
  @$core.pragma('dart2js:noInline')
  static ChatSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatSettings>(
          ChatSettings.$_createMessage);
  static ChatSettings? _defaultInstance;

  /// False closes the chat (nobody but the streamer and moderators writes).
  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);

  /// Seconds a viewer waits between two messages; 0 = off, at most 300.
  @$pb.TagNumber(2)
  $core.int get slowModeSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set slowModeSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSlowModeSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearSlowModeSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  ChatAudience get audience => $_getN(2);
  @$pb.TagNumber(3)
  set audience(ChatAudience value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAudience() => $_has(2);
  @$pb.TagNumber(3)
  void clearAudience() => $_clearField(3);

  /// For CHAT_AUDIENCE_MEMBERS; 0 = the default of one day. At most 30 days.
  @$pb.TagNumber(4)
  $core.int get minAccountAgeMinutes => $_getIZ(3);
  @$pb.TagNumber(4)
  set minAccountAgeMinutes($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMinAccountAgeMinutes() => $_has(3);
  @$pb.TagNumber(4)
  void clearMinAccountAgeMinutes() => $_clearField(4);

  @$pb.TagNumber(5)
  LinkPolicy get linkPolicy => $_getN(4);
  @$pb.TagNumber(5)
  set linkPolicy(LinkPolicy value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLinkPolicy() => $_has(4);
  @$pb.TagNumber(5)
  void clearLinkPolicy() => $_clearField(5);

  /// Whether stamps may be sent.
  @$pb.TagNumber(6)
  $core.bool get stampsEnabled => $_getBF(5);
  @$pb.TagNumber(6)
  set stampsEnabled($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasStampsEnabled() => $_has(5);
  @$pb.TagNumber(6)
  void clearStampsEnabled() => $_clearField(6);
}

/// A stream as a card in lists.
class StreamSummary extends $pb.GeneratedMessage {
  factory StreamSummary({
    $core.String? id,
    $core.String? shortId,
    $core.String? title,
    $0.Image? thumbnail,
    $0.ChannelSummary? channel,
    StreamStatus? status,
    $0.Visibility? visibility,
    $3.VideoCategory? category,
    $core.String? game,
    $fixnum.Int64? viewerCount,
    $fixnum.Int64? peakViewerCount,
    $fixnum.Int64? likeCount,
    $1.Timestamp? scheduledAt,
    $1.Timestamp? startedAt,
    $1.Timestamp? endedAt,
    $core.bool? lowLatency,
    $1.Timestamp? createdAt,
  }) {
    final result = StreamSummary._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (title != null) result.title = title;
    if (thumbnail != null) result.thumbnail = thumbnail;
    if (channel != null) result.channel = channel;
    if (status != null) result.status = status;
    if (visibility != null) result.visibility = visibility;
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (peakViewerCount != null) result.peakViewerCount = peakViewerCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (startedAt != null) result.startedAt = startedAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (lowLatency != null) result.lowLatency = lowLatency;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  StreamSummary._();

  factory StreamSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamSummary()..mergeFromBuffer(data, registry);
  factory StreamSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamSummary',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'thumbnail',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.ChannelSummary>(5, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aE<StreamStatus>(6, _omitFieldNames ? '' : 'status',
        enumValues: StreamStatus.values)
    ..aE<$0.Visibility>(7, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aE<$3.VideoCategory>(8, _omitFieldNames ? '' : 'category',
        enumValues: $3.VideoCategory.values)
    ..aOS(9, _omitFieldNames ? '' : 'game')
    ..aInt64(10, _omitFieldNames ? '' : 'viewerCount')
    ..aInt64(11, _omitFieldNames ? '' : 'peakViewerCount')
    ..aInt64(12, _omitFieldNames ? '' : 'likeCount')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(16, _omitFieldNames ? '' : 'lowLatency')
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamSummary copyWith(void Function(StreamSummary) updates) =>
      super.copyWith((message) => updates(message as StreamSummary))
          as StreamSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamSummary() / StreamSummary.new instead')
  static StreamSummary create() => StreamSummary._();
  static $pb.GeneratedMessage $_createMessage() => StreamSummary._();
  @$core.override
  StreamSummary createEmptyInstance() => StreamSummary._();
  @$core.pragma('dart2js:noInline')
  static StreamSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamSummary>(
          StreamSummary.$_createMessage);
  static StreamSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get shortId => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortId() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// Custom thumbnail; unset when the streamer chose none.
  @$pb.TagNumber(4)
  $0.Image get thumbnail => $_getN(3);
  @$pb.TagNumber(4)
  set thumbnail($0.Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasThumbnail() => $_has(3);
  @$pb.TagNumber(4)
  void clearThumbnail() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Image ensureThumbnail() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.ChannelSummary get channel => $_getN(4);
  @$pb.TagNumber(5)
  set channel($0.ChannelSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasChannel() => $_has(4);
  @$pb.TagNumber(5)
  void clearChannel() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.ChannelSummary ensureChannel() => $_ensure(4);

  @$pb.TagNumber(6)
  StreamStatus get status => $_getN(5);
  @$pb.TagNumber(6)
  set status(StreamStatus value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStatus() => $_has(5);
  @$pb.TagNumber(6)
  void clearStatus() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.Visibility get visibility => $_getN(6);
  @$pb.TagNumber(7)
  set visibility($0.Visibility value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasVisibility() => $_has(6);
  @$pb.TagNumber(7)
  void clearVisibility() => $_clearField(7);

  @$pb.TagNumber(8)
  $3.VideoCategory get category => $_getN(7);
  @$pb.TagNumber(8)
  set category($3.VideoCategory value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCategory() => $_has(7);
  @$pb.TagNumber(8)
  void clearCategory() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get game => $_getSZ(8);
  @$pb.TagNumber(9)
  set game($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasGame() => $_has(8);
  @$pb.TagNumber(9)
  void clearGame() => $_clearField(9);

  /// Viewers right now (0 unless LIVE).
  @$pb.TagNumber(10)
  $fixnum.Int64 get viewerCount => $_getI64(9);
  @$pb.TagNumber(10)
  set viewerCount($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasViewerCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearViewerCount() => $_clearField(10);

  @$pb.TagNumber(11)
  $fixnum.Int64 get peakViewerCount => $_getI64(10);
  @$pb.TagNumber(11)
  set peakViewerCount($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasPeakViewerCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearPeakViewerCount() => $_clearField(11);

  @$pb.TagNumber(12)
  $fixnum.Int64 get likeCount => $_getI64(11);
  @$pb.TagNumber(12)
  set likeCount($fixnum.Int64 value) => $_setInt64(11, value);
  @$pb.TagNumber(12)
  $core.bool hasLikeCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearLikeCount() => $_clearField(12);

  /// Planned start; unset for unscheduled streams.
  @$pb.TagNumber(13)
  $1.Timestamp get scheduledAt => $_getN(12);
  @$pb.TagNumber(13)
  set scheduledAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasScheduledAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearScheduledAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureScheduledAt() => $_ensure(12);

  @$pb.TagNumber(14)
  $1.Timestamp get startedAt => $_getN(13);
  @$pb.TagNumber(14)
  set startedAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasStartedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearStartedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureStartedAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $1.Timestamp get endedAt => $_getN(14);
  @$pb.TagNumber(15)
  set endedAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasEndedAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearEndedAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureEndedAt() => $_ensure(14);

  /// Hint for players: prefer WebRTC (sub-second) over HLS.
  @$pb.TagNumber(16)
  $core.bool get lowLatency => $_getBF(15);
  @$pb.TagNumber(16)
  set lowLatency($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasLowLatency() => $_has(15);
  @$pb.TagNumber(16)
  void clearLowLatency() => $_clearField(16);

  @$pb.TagNumber(17)
  $1.Timestamp get createdAt => $_getN(16);
  @$pb.TagNumber(17)
  set createdAt($1.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasCreatedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearCreatedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $1.Timestamp ensureCreatedAt() => $_ensure(16);
}

/// URLs a player needs. Present while the stream can be watched: LIVE for
/// viewers, and for the owner as soon as the encoder is connected (preview).
class Playback extends $pb.GeneratedMessage {
  factory Playback({
    $core.String? hlsUrl,
    $core.String? whepUrl,
    $core.String? dvrListUrl,
    $core.String? dvrGetUrl,
    $core.int? dvrWindowSeconds,
    $core.String? token,
    $1.Timestamp? expiresAt,
  }) {
    final result = Playback._();
    if (hlsUrl != null) result.hlsUrl = hlsUrl;
    if (whepUrl != null) result.whepUrl = whepUrl;
    if (dvrListUrl != null) result.dvrListUrl = dvrListUrl;
    if (dvrGetUrl != null) result.dvrGetUrl = dvrGetUrl;
    if (dvrWindowSeconds != null) result.dvrWindowSeconds = dvrWindowSeconds;
    if (token != null) result.token = token;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  Playback._();

  factory Playback.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Playback()..mergeFromBuffer(data, registry);
  factory Playback.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Playback()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Playback',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Playback.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hlsUrl')
    ..aOS(2, _omitFieldNames ? '' : 'whepUrl')
    ..aOS(3, _omitFieldNames ? '' : 'dvrListUrl')
    ..aOS(4, _omitFieldNames ? '' : 'dvrGetUrl')
    ..aI(5, _omitFieldNames ? '' : 'dvrWindowSeconds')
    ..aOS(6, _omitFieldNames ? '' : 'token')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Playback clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Playback copyWith(void Function(Playback) updates) =>
      super.copyWith((message) => updates(message as Playback)) as Playback;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Playback() / Playback.new instead')
  static Playback create() => Playback._();
  static $pb.GeneratedMessage $_createMessage() => Playback._();
  @$core.override
  Playback createEmptyInstance() => Playback._();
  @$core.pragma('dart2js:noInline')
  static Playback getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Playback>(Playback.$_createMessage);
  static Playback? _defaultInstance;

  /// Low-Latency HLS master playlist.
  @$pb.TagNumber(1)
  $core.String get hlsUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set hlsUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHlsUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearHlsUrl() => $_clearField(1);

  /// WebRTC playback endpoint (WHEP).
  @$pb.TagNumber(2)
  $core.String get whepUrl => $_getSZ(1);
  @$pb.TagNumber(2)
  set whepUrl($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasWhepUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearWhepUrl() => $_clearField(2);

  /// Rewinding (only with DVR on). `dvr_list_url` returns the recorded
  /// timespans as JSON; `dvr_get_url` plus `&start=<RFC 3339>&duration=<seconds>`
  /// plays a range as fragmented MP4.
  @$pb.TagNumber(3)
  $core.String get dvrListUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set dvrListUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDvrListUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearDvrListUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get dvrGetUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set dvrGetUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDvrGetUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearDvrGetUrl() => $_clearField(4);

  /// How far back viewers may rewind; 0 without DVR.
  @$pb.TagNumber(5)
  $core.int get dvrWindowSeconds => $_getIZ(4);
  @$pb.TagNumber(5)
  set dvrWindowSeconds($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDvrWindowSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearDvrWindowSeconds() => $_clearField(5);

  /// The token inside the URLs above (empty for streams anyone may watch),
  /// for players that send `Authorization: Bearer` instead, and when the
  /// URLs stop working. It is made for the caller alone and short-lived;
  /// ReportWatching returns the next one.
  @$pb.TagNumber(6)
  $core.String get token => $_getSZ(5);
  @$pb.TagNumber(6)
  set token($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasToken() => $_has(5);
  @$pb.TagNumber(6)
  void clearToken() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get expiresAt => $_getN(6);
  @$pb.TagNumber(7)
  set expiresAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasExpiresAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearExpiresAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureExpiresAt() => $_ensure(6);
}

/// The caller's relation to a stream (signed-in callers only).
class StreamViewerState extends $pb.GeneratedMessage {
  factory StreamViewerState({
    $core.bool? isOwner,
    $core.bool? isModerator,
    $core.bool? reminderSet,
    $core.bool? subscribed,
    $core.bool? canChat,
    $core.String? chatBlockReason,
    $1.Timestamp? chatBlockedUntil,
  }) {
    final result = StreamViewerState._();
    if (isOwner != null) result.isOwner = isOwner;
    if (isModerator != null) result.isModerator = isModerator;
    if (reminderSet != null) result.reminderSet = reminderSet;
    if (subscribed != null) result.subscribed = subscribed;
    if (canChat != null) result.canChat = canChat;
    if (chatBlockReason != null) result.chatBlockReason = chatBlockReason;
    if (chatBlockedUntil != null) result.chatBlockedUntil = chatBlockedUntil;
    return result;
  }

  StreamViewerState._();

  factory StreamViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamViewerState()..mergeFromBuffer(data, registry);
  factory StreamViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamViewerState',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'isOwner')
    ..aOB(2, _omitFieldNames ? '' : 'isModerator')
    ..aOB(3, _omitFieldNames ? '' : 'reminderSet')
    ..aOB(4, _omitFieldNames ? '' : 'subscribed')
    ..aOB(5, _omitFieldNames ? '' : 'canChat')
    ..aOS(6, _omitFieldNames ? '' : 'chatBlockReason')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'chatBlockedUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamViewerState copyWith(void Function(StreamViewerState) updates) =>
      super.copyWith((message) => updates(message as StreamViewerState))
          as StreamViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamViewerState() / StreamViewerState.new instead')
  static StreamViewerState create() => StreamViewerState._();
  static $pb.GeneratedMessage $_createMessage() => StreamViewerState._();
  @$core.override
  StreamViewerState createEmptyInstance() => StreamViewerState._();
  @$core.pragma('dart2js:noInline')
  static StreamViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamViewerState>(
          StreamViewerState.$_createMessage);
  static StreamViewerState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get isOwner => $_getBF(0);
  @$pb.TagNumber(1)
  set isOwner($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIsOwner() => $_has(0);
  @$pb.TagNumber(1)
  void clearIsOwner() => $_clearField(1);

  /// Moderator of the channel (the owner is one too).
  @$pb.TagNumber(2)
  $core.bool get isModerator => $_getBF(1);
  @$pb.TagNumber(2)
  set isModerator($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIsModerator() => $_has(1);
  @$pb.TagNumber(2)
  void clearIsModerator() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get reminderSet => $_getBF(2);
  @$pb.TagNumber(3)
  set reminderSet($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReminderSet() => $_has(2);
  @$pb.TagNumber(3)
  void clearReminderSet() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get subscribed => $_getBF(3);
  @$pb.TagNumber(4)
  set subscribed($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubscribed() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubscribed() => $_clearField(4);

  /// Whether the caller may write in the chat right now, and if not why:
  /// one of the SendChatMessage reasons (CHAT_BANNED, CHAT_TIMED_OUT,
  /// SUBSCRIBERS_ONLY, MEMBERS_ONLY, CHAT_DISABLED, STREAM_ENDED).
  @$pb.TagNumber(5)
  $core.bool get canChat => $_getBF(4);
  @$pb.TagNumber(5)
  set canChat($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanChat() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanChat() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get chatBlockReason => $_getSZ(5);
  @$pb.TagNumber(6)
  set chatBlockReason($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasChatBlockReason() => $_has(5);
  @$pb.TagNumber(6)
  void clearChatBlockReason() => $_clearField(6);

  /// End of a timeout, for CHAT_TIMED_OUT.
  @$pb.TagNumber(7)
  $1.Timestamp get chatBlockedUntil => $_getN(6);
  @$pb.TagNumber(7)
  set chatBlockedUntil($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasChatBlockedUntil() => $_has(6);
  @$pb.TagNumber(7)
  void clearChatBlockedUntil() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureChatBlockedUntil() => $_ensure(6);
}

/// What only the owner sees.
class StreamStudioInfo extends $pb.GeneratedMessage {
  factory StreamStudioInfo({
    $core.bool? encoderConnected,
    $core.String? encoderProtocol,
    $core.bool? autoStart,
    $fixnum.Int64? giftCoins,
    $fixnum.Int64? giftCount,
    $fixnum.Int64? chatMessageCount,
    $fixnum.Int64? newSubscribers,
    $core.String? archiveError,
    EndReason? endReason,
    $core.String? circleId,
    $core.bool? giftsAgeRestricted,
  }) {
    final result = StreamStudioInfo._();
    if (encoderConnected != null) result.encoderConnected = encoderConnected;
    if (encoderProtocol != null) result.encoderProtocol = encoderProtocol;
    if (autoStart != null) result.autoStart = autoStart;
    if (giftCoins != null) result.giftCoins = giftCoins;
    if (giftCount != null) result.giftCount = giftCount;
    if (chatMessageCount != null) result.chatMessageCount = chatMessageCount;
    if (newSubscribers != null) result.newSubscribers = newSubscribers;
    if (archiveError != null) result.archiveError = archiveError;
    if (endReason != null) result.endReason = endReason;
    if (circleId != null) result.circleId = circleId;
    if (giftsAgeRestricted != null)
      result.giftsAgeRestricted = giftsAgeRestricted;
    return result;
  }

  StreamStudioInfo._();

  factory StreamStudioInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStudioInfo()..mergeFromBuffer(data, registry);
  factory StreamStudioInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStudioInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamStudioInfo',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamStudioInfo.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'encoderConnected')
    ..aOS(2, _omitFieldNames ? '' : 'encoderProtocol')
    ..aOB(3, _omitFieldNames ? '' : 'autoStart')
    ..aInt64(4, _omitFieldNames ? '' : 'giftCoins')
    ..aInt64(5, _omitFieldNames ? '' : 'giftCount')
    ..aInt64(6, _omitFieldNames ? '' : 'chatMessageCount')
    ..aInt64(7, _omitFieldNames ? '' : 'newSubscribers')
    ..aOS(8, _omitFieldNames ? '' : 'archiveError')
    ..aE<EndReason>(9, _omitFieldNames ? '' : 'endReason',
        enumValues: EndReason.values)
    ..aOS(10, _omitFieldNames ? '' : 'circleId')
    ..aOB(11, _omitFieldNames ? '' : 'giftsAgeRestricted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStudioInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStudioInfo copyWith(void Function(StreamStudioInfo) updates) =>
      super.copyWith((message) => updates(message as StreamStudioInfo))
          as StreamStudioInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamStudioInfo() / StreamStudioInfo.new instead')
  static StreamStudioInfo create() => StreamStudioInfo._();
  static $pb.GeneratedMessage $_createMessage() => StreamStudioInfo._();
  @$core.override
  StreamStudioInfo createEmptyInstance() => StreamStudioInfo._();
  @$core.pragma('dart2js:noInline')
  static StreamStudioInfo getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamStudioInfo>(
          StreamStudioInfo.$_createMessage);
  static StreamStudioInfo? _defaultInstance;

  /// The encoder is publishing right now.
  @$pb.TagNumber(1)
  $core.bool get encoderConnected => $_getBF(0);
  @$pb.TagNumber(1)
  set encoderConnected($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEncoderConnected() => $_has(0);
  @$pb.TagNumber(1)
  void clearEncoderConnected() => $_clearField(1);

  /// "rtmp", "srt" or "webrtc" while connected.
  @$pb.TagNumber(2)
  $core.String get encoderProtocol => $_getSZ(1);
  @$pb.TagNumber(2)
  set encoderProtocol($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEncoderProtocol() => $_has(1);
  @$pb.TagNumber(2)
  void clearEncoderProtocol() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get autoStart => $_getBF(2);
  @$pb.TagNumber(3)
  set autoStart($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAutoStart() => $_has(2);
  @$pb.TagNumber(3)
  void clearAutoStart() => $_clearField(3);

  /// Coins received on this stream before the platform fee.
  @$pb.TagNumber(4)
  $fixnum.Int64 get giftCoins => $_getI64(3);
  @$pb.TagNumber(4)
  set giftCoins($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGiftCoins() => $_has(3);
  @$pb.TagNumber(4)
  void clearGiftCoins() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get giftCount => $_getI64(4);
  @$pb.TagNumber(5)
  set giftCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasGiftCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearGiftCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get chatMessageCount => $_getI64(5);
  @$pb.TagNumber(6)
  set chatMessageCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasChatMessageCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearChatMessageCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get newSubscribers => $_getI64(6);
  @$pb.TagNumber(7)
  set newSubscribers($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasNewSubscribers() => $_has(6);
  @$pb.TagNumber(7)
  void clearNewSubscribers() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get archiveError => $_getSZ(7);
  @$pb.TagNumber(8)
  set archiveError($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasArchiveError() => $_has(7);
  @$pb.TagNumber(8)
  void clearArchiveError() => $_clearField(8);

  @$pb.TagNumber(9)
  EndReason get endReason => $_getN(8);
  @$pb.TagNumber(9)
  set endReason(EndReason value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasEndReason() => $_has(8);
  @$pb.TagNumber(9)
  void clearEndReason() => $_clearField(9);

  /// VISIBILITY_CIRCLE: the caller's circle the stream is shared with (the
  /// summary shows the stream's own visibility to its owner).
  @$pb.TagNumber(10)
  $core.String get circleId => $_getSZ(9);
  @$pb.TagNumber(10)
  set circleId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCircleId() => $_has(9);
  @$pb.TagNumber(10)
  void clearCircleId() => $_clearField(10);

  /// Viewers cannot send gifts whatever `gifts_enabled` says: gifts are for
  /// streamers of 18 and over, and the owner is younger or has not given a
  /// birthdate yet. It lifts by itself on the 18th birthday.
  @$pb.TagNumber(11)
  $core.bool get giftsAgeRestricted => $_getBF(10);
  @$pb.TagNumber(11)
  set giftsAgeRestricted($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasGiftsAgeRestricted() => $_has(10);
  @$pb.TagNumber(11)
  void clearGiftsAgeRestricted() => $_clearField(11);
}

/// A stream page.
class Stream extends $pb.GeneratedMessage {
  factory Stream({
    StreamSummary? summary,
    $core.String? description,
    $core.Iterable<$core.String>? tags,
    $core.bool? dvrEnabled,
    $core.bool? autoArchive,
    $core.bool? giftsEnabled,
    ChatSettings? chat,
    Playback? playback,
    ChatMessage? pinnedMessage,
    $core.Iterable<ChatMessage>? highlightedGifts,
    Poll? activePoll,
    ArchiveStatus? archiveStatus,
    $core.String? archiveVideoId,
    $core.String? raidTargetStreamId,
    StreamViewerState? viewer,
    StreamStudioInfo? studio,
    $core.String? realtimeTopic,
    $core.int? reportIntervalSeconds,
  }) {
    final result = Stream._();
    if (summary != null) result.summary = summary;
    if (description != null) result.description = description;
    if (tags != null) result.tags.addAll(tags);
    if (dvrEnabled != null) result.dvrEnabled = dvrEnabled;
    if (autoArchive != null) result.autoArchive = autoArchive;
    if (giftsEnabled != null) result.giftsEnabled = giftsEnabled;
    if (chat != null) result.chat = chat;
    if (playback != null) result.playback = playback;
    if (pinnedMessage != null) result.pinnedMessage = pinnedMessage;
    if (highlightedGifts != null)
      result.highlightedGifts.addAll(highlightedGifts);
    if (activePoll != null) result.activePoll = activePoll;
    if (archiveStatus != null) result.archiveStatus = archiveStatus;
    if (archiveVideoId != null) result.archiveVideoId = archiveVideoId;
    if (raidTargetStreamId != null)
      result.raidTargetStreamId = raidTargetStreamId;
    if (viewer != null) result.viewer = viewer;
    if (studio != null) result.studio = studio;
    if (realtimeTopic != null) result.realtimeTopic = realtimeTopic;
    if (reportIntervalSeconds != null)
      result.reportIntervalSeconds = reportIntervalSeconds;
    return result;
  }

  Stream._();

  factory Stream.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Stream()..mergeFromBuffer(data, registry);
  factory Stream.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Stream()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Stream',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Stream.$_createMessage)
    ..aOM<StreamSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: StreamSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPS(3, _omitFieldNames ? '' : 'tags')
    ..aOB(4, _omitFieldNames ? '' : 'dvrEnabled')
    ..aOB(5, _omitFieldNames ? '' : 'autoArchive')
    ..aOB(6, _omitFieldNames ? '' : 'giftsEnabled')
    ..aOM<ChatSettings>(7, _omitFieldNames ? '' : 'chat',
        subBuilder: ChatSettings.$_createMessage)
    ..aOM<Playback>(8, _omitFieldNames ? '' : 'playback',
        subBuilder: Playback.$_createMessage)
    ..aOM<ChatMessage>(9, _omitFieldNames ? '' : 'pinnedMessage',
        subBuilder: ChatMessage.$_createMessage)
    ..pPM<ChatMessage>(10, _omitFieldNames ? '' : 'highlightedGifts',
        subBuilder: ChatMessage.$_createMessage)
    ..aOM<Poll>(11, _omitFieldNames ? '' : 'activePoll',
        subBuilder: Poll.$_createMessage)
    ..aE<ArchiveStatus>(12, _omitFieldNames ? '' : 'archiveStatus',
        enumValues: ArchiveStatus.values)
    ..aOS(13, _omitFieldNames ? '' : 'archiveVideoId')
    ..aOS(14, _omitFieldNames ? '' : 'raidTargetStreamId')
    ..aOM<StreamViewerState>(15, _omitFieldNames ? '' : 'viewer',
        subBuilder: StreamViewerState.$_createMessage)
    ..aOM<StreamStudioInfo>(16, _omitFieldNames ? '' : 'studio',
        subBuilder: StreamStudioInfo.$_createMessage)
    ..aOS(17, _omitFieldNames ? '' : 'realtimeTopic')
    ..aI(18, _omitFieldNames ? '' : 'reportIntervalSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Stream clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Stream copyWith(void Function(Stream) updates) =>
      super.copyWith((message) => updates(message as Stream)) as Stream;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Stream() / Stream.new instead')
  static Stream create() => Stream._();
  static $pb.GeneratedMessage $_createMessage() => Stream._();
  @$core.override
  Stream createEmptyInstance() => Stream._();
  @$core.pragma('dart2js:noInline')
  static Stream getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Stream>(Stream.$_createMessage);
  static Stream? _defaultInstance;

  @$pb.TagNumber(1)
  StreamSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(StreamSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  StreamSummary ensureSummary() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get tags => $_getList(2);

  @$pb.TagNumber(4)
  $core.bool get dvrEnabled => $_getBF(3);
  @$pb.TagNumber(4)
  set dvrEnabled($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDvrEnabled() => $_has(3);
  @$pb.TagNumber(4)
  void clearDvrEnabled() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get autoArchive => $_getBF(4);
  @$pb.TagNumber(5)
  set autoArchive($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAutoArchive() => $_has(4);
  @$pb.TagNumber(5)
  void clearAutoArchive() => $_clearField(5);

  /// Whether viewers can send gifts; clients show no gift button without
  /// it. It is false when the streamer turned gifts off and when the
  /// streamer cannot receive any, alike. The owner sees their own setting
  /// here (`studio.gifts_age_restricted` says when it does not take effect).
  @$pb.TagNumber(6)
  $core.bool get giftsEnabled => $_getBF(5);
  @$pb.TagNumber(6)
  set giftsEnabled($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasGiftsEnabled() => $_has(5);
  @$pb.TagNumber(6)
  void clearGiftsEnabled() => $_clearField(6);

  @$pb.TagNumber(7)
  ChatSettings get chat => $_getN(6);
  @$pb.TagNumber(7)
  set chat(ChatSettings value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasChat() => $_has(6);
  @$pb.TagNumber(7)
  void clearChat() => $_clearField(7);
  @$pb.TagNumber(7)
  ChatSettings ensureChat() => $_ensure(6);

  /// Unset when the caller cannot play the stream right now.
  @$pb.TagNumber(8)
  Playback get playback => $_getN(7);
  @$pb.TagNumber(8)
  set playback(Playback value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPlayback() => $_has(7);
  @$pb.TagNumber(8)
  void clearPlayback() => $_clearField(8);
  @$pb.TagNumber(8)
  Playback ensurePlayback() => $_ensure(7);

  /// The message pinned by the streamer or a moderator.
  @$pb.TagNumber(9)
  ChatMessage get pinnedMessage => $_getN(8);
  @$pb.TagNumber(9)
  set pinnedMessage(ChatMessage value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasPinnedMessage() => $_has(8);
  @$pb.TagNumber(9)
  void clearPinnedMessage() => $_clearField(9);
  @$pb.TagNumber(9)
  ChatMessage ensurePinnedMessage() => $_ensure(8);

  /// Gift messages whose highlight time has not run out, newest first.
  @$pb.TagNumber(10)
  $pb.PbList<ChatMessage> get highlightedGifts => $_getList(9);

  /// The poll that is open, if any.
  @$pb.TagNumber(11)
  Poll get activePoll => $_getN(10);
  @$pb.TagNumber(11)
  set activePoll(Poll value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasActivePoll() => $_has(10);
  @$pb.TagNumber(11)
  void clearActivePoll() => $_clearField(11);
  @$pb.TagNumber(11)
  Poll ensureActivePoll() => $_ensure(10);

  @$pb.TagNumber(12)
  ArchiveStatus get archiveStatus => $_getN(11);
  @$pb.TagNumber(12)
  set archiveStatus(ArchiveStatus value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasArchiveStatus() => $_has(11);
  @$pb.TagNumber(12)
  void clearArchiveStatus() => $_clearField(12);

  /// Short ID of the archive video once it exists.
  @$pb.TagNumber(13)
  $core.String get archiveVideoId => $_getSZ(12);
  @$pb.TagNumber(13)
  set archiveVideoId($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasArchiveVideoId() => $_has(12);
  @$pb.TagNumber(13)
  void clearArchiveVideoId() => $_clearField(13);

  /// The stream this one raided at its end.
  @$pb.TagNumber(14)
  $core.String get raidTargetStreamId => $_getSZ(13);
  @$pb.TagNumber(14)
  set raidTargetStreamId($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasRaidTargetStreamId() => $_has(13);
  @$pb.TagNumber(14)
  void clearRaidTargetStreamId() => $_clearField(14);

  @$pb.TagNumber(15)
  StreamViewerState get viewer => $_getN(14);
  @$pb.TagNumber(15)
  set viewer(StreamViewerState value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasViewer() => $_has(14);
  @$pb.TagNumber(15)
  void clearViewer() => $_clearField(15);
  @$pb.TagNumber(15)
  StreamViewerState ensureViewer() => $_ensure(14);

  @$pb.TagNumber(16)
  StreamStudioInfo get studio => $_getN(15);
  @$pb.TagNumber(16)
  set studio(StreamStudioInfo value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasStudio() => $_has(15);
  @$pb.TagNumber(16)
  void clearStudio() => $_clearField(16);
  @$pb.TagNumber(16)
  StreamStudioInfo ensureStudio() => $_ensure(15);

  /// Topic carrying this stream's `LiveEvent`s. Chat lines (and pins) on it
  /// do not reach the connections of people in a block relation with their
  /// author or with the streamer.
  @$pb.TagNumber(17)
  $core.String get realtimeTopic => $_getSZ(16);
  @$pb.TagNumber(17)
  set realtimeTopic($core.String value) => $_setString(16, value);
  @$pb.TagNumber(17)
  $core.bool hasRealtimeTopic() => $_has(16);
  @$pb.TagNumber(17)
  void clearRealtimeTopic() => $_clearField(17);

  /// How often players call ReportWatching.
  @$pb.TagNumber(18)
  $core.int get reportIntervalSeconds => $_getIZ(17);
  @$pb.TagNumber(18)
  set reportIntervalSeconds($core.int value) => $_setSignedInt32(17, value);
  @$pb.TagNumber(18)
  $core.bool hasReportIntervalSeconds() => $_has(17);
  @$pb.TagNumber(18)
  void clearReportIntervalSeconds() => $_clearField(18);
}

/// Wrapper so "replace the tags" can be told apart from "leave them".
class TagList extends $pb.GeneratedMessage {
  factory TagList({
    $core.Iterable<$core.String>? tags,
  }) {
    final result = TagList._();
    if (tags != null) result.tags.addAll(tags);
    return result;
  }

  TagList._();

  factory TagList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagList()..mergeFromBuffer(data, registry);
  factory TagList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TagList',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: TagList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'tags')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagList copyWith(void Function(TagList) updates) =>
      super.copyWith((message) => updates(message as TagList)) as TagList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TagList() / TagList.new instead')
  static TagList create() => TagList._();
  static $pb.GeneratedMessage $_createMessage() => TagList._();
  @$core.override
  TagList createEmptyInstance() => TagList._();
  @$core.pragma('dart2js:noInline')
  static TagList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TagList>(TagList.$_createMessage);
  static TagList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get tags => $_getList(0);
}

class CreateStreamRequest extends $pb.GeneratedMessage {
  factory CreateStreamRequest({
    $core.String? channelId,
    $core.String? title,
    $core.String? description,
    $core.Iterable<$core.String>? tags,
    $3.VideoCategory? category,
    $core.String? game,
    $core.String? thumbnailAssetId,
    $0.Visibility? visibility,
    $1.Timestamp? scheduledAt,
    $core.bool? lowLatency,
    $core.bool? dvrEnabled,
    $core.bool? autoArchive,
    $core.bool? autoStart,
    $core.bool? giftsEnabled,
    ChatSettings? chat,
    $core.String? circleId,
  }) {
    final result = CreateStreamRequest._();
    if (channelId != null) result.channelId = channelId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (tags != null) result.tags.addAll(tags);
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (thumbnailAssetId != null) result.thumbnailAssetId = thumbnailAssetId;
    if (visibility != null) result.visibility = visibility;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (lowLatency != null) result.lowLatency = lowLatency;
    if (dvrEnabled != null) result.dvrEnabled = dvrEnabled;
    if (autoArchive != null) result.autoArchive = autoArchive;
    if (autoStart != null) result.autoStart = autoStart;
    if (giftsEnabled != null) result.giftsEnabled = giftsEnabled;
    if (chat != null) result.chat = chat;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  CreateStreamRequest._();

  factory CreateStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStreamRequest()..mergeFromBuffer(data, registry);
  factory CreateStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..pPS(4, _omitFieldNames ? '' : 'tags')
    ..aE<$3.VideoCategory>(5, _omitFieldNames ? '' : 'category',
        enumValues: $3.VideoCategory.values)
    ..aOS(6, _omitFieldNames ? '' : 'game')
    ..aOS(7, _omitFieldNames ? '' : 'thumbnailAssetId')
    ..aE<$0.Visibility>(8, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'lowLatency')
    ..aOB(11, _omitFieldNames ? '' : 'dvrEnabled')
    ..aOB(12, _omitFieldNames ? '' : 'autoArchive')
    ..aOB(13, _omitFieldNames ? '' : 'autoStart')
    ..aOB(14, _omitFieldNames ? '' : 'giftsEnabled')
    ..aOM<ChatSettings>(15, _omitFieldNames ? '' : 'chat',
        subBuilder: ChatSettings.$_createMessage)
    ..aOS(16, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStreamRequest copyWith(void Function(CreateStreamRequest) updates) =>
      super.copyWith((message) => updates(message as CreateStreamRequest))
          as CreateStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateStreamRequest() / CreateStreamRequest.new instead')
  static CreateStreamRequest create() => CreateStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateStreamRequest._();
  @$core.override
  CreateStreamRequest createEmptyInstance() => CreateStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateStreamRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStreamRequest>(
          CreateStreamRequest.$_createMessage);
  static CreateStreamRequest? _defaultInstance;

  /// Empty = the caller's default channel.
  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get tags => $_getList(3);

  @$pb.TagNumber(5)
  $3.VideoCategory get category => $_getN(4);
  @$pb.TagNumber(5)
  set category($3.VideoCategory value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get game => $_getSZ(5);
  @$pb.TagNumber(6)
  set game($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasGame() => $_has(5);
  @$pb.TagNumber(6)
  void clearGame() => $_clearField(6);

  /// An uploaded image (`ASSET_PURPOSE_THUMBNAIL`); empty = none.
  @$pb.TagNumber(7)
  $core.String get thumbnailAssetId => $_getSZ(6);
  @$pb.TagNumber(7)
  set thumbnailAssetId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasThumbnailAssetId() => $_has(6);
  @$pb.TagNumber(7)
  void clearThumbnailAssetId() => $_clearField(7);

  /// UNSPECIFIED = PUBLIC.
  @$pb.TagNumber(8)
  $0.Visibility get visibility => $_getN(7);
  @$pb.TagNumber(8)
  set visibility($0.Visibility value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasVisibility() => $_has(7);
  @$pb.TagNumber(8)
  void clearVisibility() => $_clearField(8);

  /// Planned start, at most a year ahead; unset = whenever the encoder connects.
  @$pb.TagNumber(9)
  $1.Timestamp get scheduledAt => $_getN(8);
  @$pb.TagNumber(9)
  set scheduledAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasScheduledAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearScheduledAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureScheduledAt() => $_ensure(8);

  /// Unset options take their defaults: low latency, DVR, auto-archive,
  /// auto-start and gifts on.
  @$pb.TagNumber(10)
  $core.bool get lowLatency => $_getBF(9);
  @$pb.TagNumber(10)
  set lowLatency($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasLowLatency() => $_has(9);
  @$pb.TagNumber(10)
  void clearLowLatency() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.bool get dvrEnabled => $_getBF(10);
  @$pb.TagNumber(11)
  set dvrEnabled($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasDvrEnabled() => $_has(10);
  @$pb.TagNumber(11)
  void clearDvrEnabled() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.bool get autoArchive => $_getBF(11);
  @$pb.TagNumber(12)
  set autoArchive($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasAutoArchive() => $_has(11);
  @$pb.TagNumber(12)
  void clearAutoArchive() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.bool get autoStart => $_getBF(12);
  @$pb.TagNumber(13)
  set autoStart($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasAutoStart() => $_has(12);
  @$pb.TagNumber(13)
  void clearAutoStart() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.bool get giftsEnabled => $_getBF(13);
  @$pb.TagNumber(14)
  set giftsEnabled($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasGiftsEnabled() => $_has(13);
  @$pb.TagNumber(14)
  void clearGiftsEnabled() => $_clearField(14);

  /// Unset = chat open to every member, links allowed, stamps on.
  @$pb.TagNumber(15)
  ChatSettings get chat => $_getN(14);
  @$pb.TagNumber(15)
  set chat(ChatSettings value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasChat() => $_has(14);
  @$pb.TagNumber(15)
  void clearChat() => $_clearField(15);
  @$pb.TagNumber(15)
  ChatSettings ensureChat() => $_ensure(14);

  /// For VISIBILITY_CIRCLE: one of the caller's circles (CIRCLE_REQUIRED
  /// without one, CIRCLE_NOT_FOUND for anyone else's).
  @$pb.TagNumber(16)
  $core.String get circleId => $_getSZ(15);
  @$pb.TagNumber(16)
  set circleId($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasCircleId() => $_has(15);
  @$pb.TagNumber(16)
  void clearCircleId() => $_clearField(16);
}

class CreateStreamResponse extends $pb.GeneratedMessage {
  factory CreateStreamResponse({
    Stream? stream,
  }) {
    final result = CreateStreamResponse._();
    if (stream != null) result.stream = stream;
    return result;
  }

  CreateStreamResponse._();

  factory CreateStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStreamResponse()..mergeFromBuffer(data, registry);
  factory CreateStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStreamResponse copyWith(void Function(CreateStreamResponse) updates) =>
      super.copyWith((message) => updates(message as CreateStreamResponse))
          as CreateStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateStreamResponse() / CreateStreamResponse.new instead')
  static CreateStreamResponse create() => CreateStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateStreamResponse._();
  @$core.override
  CreateStreamResponse createEmptyInstance() => CreateStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateStreamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStreamResponse>(
          CreateStreamResponse.$_createMessage);
  static CreateStreamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);
}

class UpdateStreamRequest extends $pb.GeneratedMessage {
  factory UpdateStreamRequest({
    $core.String? streamId,
    $core.String? title,
    $core.String? description,
    TagList? tags,
    $3.VideoCategory? category,
    $core.String? game,
    $core.String? thumbnailAssetId,
    $0.Visibility? visibility,
    $1.Timestamp? scheduledAt,
    $core.bool? clearSchedule,
    $core.bool? lowLatency,
    $core.bool? dvrEnabled,
    $core.bool? autoArchive,
    $core.bool? autoStart,
    $core.bool? giftsEnabled,
    $core.String? circleId,
  }) {
    final result = UpdateStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (tags != null) result.tags = tags;
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (thumbnailAssetId != null) result.thumbnailAssetId = thumbnailAssetId;
    if (visibility != null) result.visibility = visibility;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (clearSchedule != null) result.clearSchedule = clearSchedule;
    if (lowLatency != null) result.lowLatency = lowLatency;
    if (dvrEnabled != null) result.dvrEnabled = dvrEnabled;
    if (autoArchive != null) result.autoArchive = autoArchive;
    if (autoStart != null) result.autoStart = autoStart;
    if (giftsEnabled != null) result.giftsEnabled = giftsEnabled;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  UpdateStreamRequest._();

  factory UpdateStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStreamRequest()..mergeFromBuffer(data, registry);
  factory UpdateStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<TagList>(4, _omitFieldNames ? '' : 'tags',
        subBuilder: TagList.$_createMessage)
    ..aE<$3.VideoCategory>(5, _omitFieldNames ? '' : 'category',
        enumValues: $3.VideoCategory.values)
    ..aOS(6, _omitFieldNames ? '' : 'game')
    ..aOS(7, _omitFieldNames ? '' : 'thumbnailAssetId')
    ..aE<$0.Visibility>(8, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'clearSchedule')
    ..aOB(11, _omitFieldNames ? '' : 'lowLatency')
    ..aOB(12, _omitFieldNames ? '' : 'dvrEnabled')
    ..aOB(13, _omitFieldNames ? '' : 'autoArchive')
    ..aOB(14, _omitFieldNames ? '' : 'autoStart')
    ..aOB(15, _omitFieldNames ? '' : 'giftsEnabled')
    ..aOS(16, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStreamRequest copyWith(void Function(UpdateStreamRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateStreamRequest))
          as UpdateStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateStreamRequest() / UpdateStreamRequest.new instead')
  static UpdateStreamRequest create() => UpdateStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStreamRequest._();
  @$core.override
  UpdateStreamRequest createEmptyInstance() => UpdateStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateStreamRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStreamRequest>(
          UpdateStreamRequest.$_createMessage);
  static UpdateStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  TagList get tags => $_getN(3);
  @$pb.TagNumber(4)
  set tags(TagList value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTags() => $_has(3);
  @$pb.TagNumber(4)
  void clearTags() => $_clearField(4);
  @$pb.TagNumber(4)
  TagList ensureTags() => $_ensure(3);

  @$pb.TagNumber(5)
  $3.VideoCategory get category => $_getN(4);
  @$pb.TagNumber(5)
  set category($3.VideoCategory value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get game => $_getSZ(5);
  @$pb.TagNumber(6)
  set game($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasGame() => $_has(5);
  @$pb.TagNumber(6)
  void clearGame() => $_clearField(6);

  /// Empty string removes the thumbnail.
  @$pb.TagNumber(7)
  $core.String get thumbnailAssetId => $_getSZ(6);
  @$pb.TagNumber(7)
  set thumbnailAssetId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasThumbnailAssetId() => $_has(6);
  @$pb.TagNumber(7)
  void clearThumbnailAssetId() => $_clearField(7);

  @$pb.TagNumber(8)
  $0.Visibility get visibility => $_getN(7);
  @$pb.TagNumber(8)
  set visibility($0.Visibility value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasVisibility() => $_has(7);
  @$pb.TagNumber(8)
  void clearVisibility() => $_clearField(8);

  /// Set to reschedule; `clear_schedule` removes the planned start.
  @$pb.TagNumber(9)
  $1.Timestamp get scheduledAt => $_getN(8);
  @$pb.TagNumber(9)
  set scheduledAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasScheduledAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearScheduledAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureScheduledAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $core.bool get clearSchedule => $_getBF(9);
  @$pb.TagNumber(10)
  set clearSchedule($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasClearSchedule() => $_has(9);
  @$pb.TagNumber(10)
  void clearClearSchedule() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.bool get lowLatency => $_getBF(10);
  @$pb.TagNumber(11)
  set lowLatency($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasLowLatency() => $_has(10);
  @$pb.TagNumber(11)
  void clearLowLatency() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.bool get dvrEnabled => $_getBF(11);
  @$pb.TagNumber(12)
  set dvrEnabled($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasDvrEnabled() => $_has(11);
  @$pb.TagNumber(12)
  void clearDvrEnabled() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.bool get autoArchive => $_getBF(12);
  @$pb.TagNumber(13)
  set autoArchive($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasAutoArchive() => $_has(12);
  @$pb.TagNumber(13)
  void clearAutoArchive() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.bool get autoStart => $_getBF(13);
  @$pb.TagNumber(14)
  set autoStart($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasAutoStart() => $_has(13);
  @$pb.TagNumber(14)
  void clearAutoStart() => $_clearField(14);

  @$pb.TagNumber(15)
  $core.bool get giftsEnabled => $_getBF(14);
  @$pb.TagNumber(15)
  set giftsEnabled($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasGiftsEnabled() => $_has(14);
  @$pb.TagNumber(15)
  void clearGiftsEnabled() => $_clearField(15);

  /// With `visibility` = VISIBILITY_CIRCLE: one of the caller's circles.
  @$pb.TagNumber(16)
  $core.String get circleId => $_getSZ(15);
  @$pb.TagNumber(16)
  set circleId($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasCircleId() => $_has(15);
  @$pb.TagNumber(16)
  void clearCircleId() => $_clearField(16);
}

class UpdateStreamResponse extends $pb.GeneratedMessage {
  factory UpdateStreamResponse({
    Stream? stream,
  }) {
    final result = UpdateStreamResponse._();
    if (stream != null) result.stream = stream;
    return result;
  }

  UpdateStreamResponse._();

  factory UpdateStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStreamResponse()..mergeFromBuffer(data, registry);
  factory UpdateStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStreamResponse copyWith(void Function(UpdateStreamResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateStreamResponse))
          as UpdateStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateStreamResponse() / UpdateStreamResponse.new instead')
  static UpdateStreamResponse create() => UpdateStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStreamResponse._();
  @$core.override
  UpdateStreamResponse createEmptyInstance() => UpdateStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateStreamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStreamResponse>(
          UpdateStreamResponse.$_createMessage);
  static UpdateStreamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);
}

class DeleteStreamRequest extends $pb.GeneratedMessage {
  factory DeleteStreamRequest({
    $core.String? streamId,
  }) {
    final result = DeleteStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  DeleteStreamRequest._();

  factory DeleteStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStreamRequest()..mergeFromBuffer(data, registry);
  factory DeleteStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStreamRequest copyWith(void Function(DeleteStreamRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteStreamRequest))
          as DeleteStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteStreamRequest() / DeleteStreamRequest.new instead')
  static DeleteStreamRequest create() => DeleteStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteStreamRequest._();
  @$core.override
  DeleteStreamRequest createEmptyInstance() => DeleteStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteStreamRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStreamRequest>(
          DeleteStreamRequest.$_createMessage);
  static DeleteStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class DeleteStreamResponse extends $pb.GeneratedMessage {
  factory DeleteStreamResponse() => DeleteStreamResponse._();

  DeleteStreamResponse._();

  factory DeleteStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStreamResponse()..mergeFromBuffer(data, registry);
  factory DeleteStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteStreamResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStreamResponse copyWith(void Function(DeleteStreamResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteStreamResponse))
          as DeleteStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteStreamResponse() / DeleteStreamResponse.new instead')
  static DeleteStreamResponse create() => DeleteStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteStreamResponse._();
  @$core.override
  DeleteStreamResponse createEmptyInstance() => DeleteStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteStreamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStreamResponse>(
          DeleteStreamResponse.$_createMessage);
  static DeleteStreamResponse? _defaultInstance;
}

class GetStreamRequest extends $pb.GeneratedMessage {
  factory GetStreamRequest({
    $core.String? streamId,
  }) {
    final result = GetStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  GetStreamRequest._();

  factory GetStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamRequest()..mergeFromBuffer(data, registry);
  factory GetStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamRequest copyWith(void Function(GetStreamRequest) updates) =>
      super.copyWith((message) => updates(message as GetStreamRequest))
          as GetStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStreamRequest() / GetStreamRequest.new instead')
  static GetStreamRequest create() => GetStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStreamRequest._();
  @$core.override
  GetStreamRequest createEmptyInstance() => GetStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStreamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStreamRequest>(
          GetStreamRequest.$_createMessage);
  static GetStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class GetStreamResponse extends $pb.GeneratedMessage {
  factory GetStreamResponse({
    Stream? stream,
  }) {
    final result = GetStreamResponse._();
    if (stream != null) result.stream = stream;
    return result;
  }

  GetStreamResponse._();

  factory GetStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamResponse()..mergeFromBuffer(data, registry);
  factory GetStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamResponse copyWith(void Function(GetStreamResponse) updates) =>
      super.copyWith((message) => updates(message as GetStreamResponse))
          as GetStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStreamResponse() / GetStreamResponse.new instead')
  static GetStreamResponse create() => GetStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStreamResponse._();
  @$core.override
  GetStreamResponse createEmptyInstance() => GetStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStreamResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStreamResponse>(
          GetStreamResponse.$_createMessage);
  static GetStreamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);
}

class ListChannelStreamsRequest extends $pb.GeneratedMessage {
  factory ListChannelStreamsRequest({
    $core.String? channelId,
    StreamStatus? status,
    $0.PageRequest? page,
  }) {
    final result = ListChannelStreamsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (status != null) result.status = status;
    if (page != null) result.page = page;
    return result;
  }

  ListChannelStreamsRequest._();

  factory ListChannelStreamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelStreamsRequest()..mergeFromBuffer(data, registry);
  factory ListChannelStreamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelStreamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelStreamsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChannelStreamsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<StreamStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: StreamStatus.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelStreamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelStreamsRequest copyWith(
          void Function(ListChannelStreamsRequest) updates) =>
      super.copyWith((message) => updates(message as ListChannelStreamsRequest))
          as ListChannelStreamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelStreamsRequest() / ListChannelStreamsRequest.new instead')
  static ListChannelStreamsRequest create() => ListChannelStreamsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelStreamsRequest._();
  @$core.override
  ListChannelStreamsRequest createEmptyInstance() =>
      ListChannelStreamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelStreamsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelStreamsRequest>(
          ListChannelStreamsRequest.$_createMessage);
  static ListChannelStreamsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// UNSPECIFIED = every status.
  @$pb.TagNumber(2)
  StreamStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(StreamStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListChannelStreamsResponse extends $pb.GeneratedMessage {
  factory ListChannelStreamsResponse({
    $core.Iterable<StreamSummary>? streams,
    $0.PageInfo? page,
  }) {
    final result = ListChannelStreamsResponse._();
    if (streams != null) result.streams.addAll(streams);
    if (page != null) result.page = page;
    return result;
  }

  ListChannelStreamsResponse._();

  factory ListChannelStreamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelStreamsResponse()..mergeFromBuffer(data, registry);
  factory ListChannelStreamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelStreamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelStreamsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChannelStreamsResponse.$_createMessage)
    ..pPM<StreamSummary>(1, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelStreamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelStreamsResponse copyWith(
          void Function(ListChannelStreamsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListChannelStreamsResponse))
          as ListChannelStreamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelStreamsResponse() / ListChannelStreamsResponse.new instead')
  static ListChannelStreamsResponse create() => ListChannelStreamsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelStreamsResponse._();
  @$core.override
  ListChannelStreamsResponse createEmptyInstance() =>
      ListChannelStreamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelStreamsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelStreamsResponse>(
          ListChannelStreamsResponse.$_createMessage);
  static ListChannelStreamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamSummary> get streams => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListLiveStreamsRequest extends $pb.GeneratedMessage {
  factory ListLiveStreamsRequest({
    $3.VideoCategory? category,
    $core.String? game,
    $0.PageRequest? page,
  }) {
    final result = ListLiveStreamsRequest._();
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (page != null) result.page = page;
    return result;
  }

  ListLiveStreamsRequest._();

  factory ListLiveStreamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveStreamsRequest()..mergeFromBuffer(data, registry);
  factory ListLiveStreamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveStreamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveStreamsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListLiveStreamsRequest.$_createMessage)
    ..aE<$3.VideoCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: $3.VideoCategory.values)
    ..aOS(2, _omitFieldNames ? '' : 'game')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveStreamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveStreamsRequest copyWith(
          void Function(ListLiveStreamsRequest) updates) =>
      super.copyWith((message) => updates(message as ListLiveStreamsRequest))
          as ListLiveStreamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveStreamsRequest() / ListLiveStreamsRequest.new instead')
  static ListLiveStreamsRequest create() => ListLiveStreamsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveStreamsRequest._();
  @$core.override
  ListLiveStreamsRequest createEmptyInstance() => ListLiveStreamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLiveStreamsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveStreamsRequest>(
          ListLiveStreamsRequest.$_createMessage);
  static ListLiveStreamsRequest? _defaultInstance;

  /// UNSPECIFIED = every category.
  @$pb.TagNumber(1)
  $3.VideoCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category($3.VideoCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// Only streams of this game (exact title, case-insensitive); empty = all.
  @$pb.TagNumber(2)
  $core.String get game => $_getSZ(1);
  @$pb.TagNumber(2)
  set game($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGame() => $_has(1);
  @$pb.TagNumber(2)
  void clearGame() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListLiveStreamsResponse extends $pb.GeneratedMessage {
  factory ListLiveStreamsResponse({
    $core.Iterable<StreamSummary>? streams,
    $0.PageInfo? page,
  }) {
    final result = ListLiveStreamsResponse._();
    if (streams != null) result.streams.addAll(streams);
    if (page != null) result.page = page;
    return result;
  }

  ListLiveStreamsResponse._();

  factory ListLiveStreamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveStreamsResponse()..mergeFromBuffer(data, registry);
  factory ListLiveStreamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveStreamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveStreamsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListLiveStreamsResponse.$_createMessage)
    ..pPM<StreamSummary>(1, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveStreamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveStreamsResponse copyWith(
          void Function(ListLiveStreamsResponse) updates) =>
      super.copyWith((message) => updates(message as ListLiveStreamsResponse))
          as ListLiveStreamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveStreamsResponse() / ListLiveStreamsResponse.new instead')
  static ListLiveStreamsResponse create() => ListLiveStreamsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveStreamsResponse._();
  @$core.override
  ListLiveStreamsResponse createEmptyInstance() => ListLiveStreamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLiveStreamsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveStreamsResponse>(
          ListLiveStreamsResponse.$_createMessage);
  static ListLiveStreamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamSummary> get streams => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListUpcomingStreamsRequest extends $pb.GeneratedMessage {
  factory ListUpcomingStreamsRequest({
    $3.VideoCategory? category,
    $0.PageRequest? page,
  }) {
    final result = ListUpcomingStreamsRequest._();
    if (category != null) result.category = category;
    if (page != null) result.page = page;
    return result;
  }

  ListUpcomingStreamsRequest._();

  factory ListUpcomingStreamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingStreamsRequest()..mergeFromBuffer(data, registry);
  factory ListUpcomingStreamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingStreamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUpcomingStreamsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListUpcomingStreamsRequest.$_createMessage)
    ..aE<$3.VideoCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: $3.VideoCategory.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingStreamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingStreamsRequest copyWith(
          void Function(ListUpcomingStreamsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListUpcomingStreamsRequest))
          as ListUpcomingStreamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUpcomingStreamsRequest() / ListUpcomingStreamsRequest.new instead')
  static ListUpcomingStreamsRequest create() => ListUpcomingStreamsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUpcomingStreamsRequest._();
  @$core.override
  ListUpcomingStreamsRequest createEmptyInstance() =>
      ListUpcomingStreamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUpcomingStreamsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUpcomingStreamsRequest>(
          ListUpcomingStreamsRequest.$_createMessage);
  static ListUpcomingStreamsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $3.VideoCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category($3.VideoCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListUpcomingStreamsResponse extends $pb.GeneratedMessage {
  factory ListUpcomingStreamsResponse({
    $core.Iterable<StreamSummary>? streams,
    $0.PageInfo? page,
  }) {
    final result = ListUpcomingStreamsResponse._();
    if (streams != null) result.streams.addAll(streams);
    if (page != null) result.page = page;
    return result;
  }

  ListUpcomingStreamsResponse._();

  factory ListUpcomingStreamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingStreamsResponse()..mergeFromBuffer(data, registry);
  factory ListUpcomingStreamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingStreamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUpcomingStreamsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListUpcomingStreamsResponse.$_createMessage)
    ..pPM<StreamSummary>(1, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingStreamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingStreamsResponse copyWith(
          void Function(ListUpcomingStreamsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListUpcomingStreamsResponse))
          as ListUpcomingStreamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUpcomingStreamsResponse() / ListUpcomingStreamsResponse.new instead')
  static ListUpcomingStreamsResponse create() =>
      ListUpcomingStreamsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUpcomingStreamsResponse._();
  @$core.override
  ListUpcomingStreamsResponse createEmptyInstance() =>
      ListUpcomingStreamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUpcomingStreamsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUpcomingStreamsResponse>(
          ListUpcomingStreamsResponse.$_createMessage);
  static ListUpcomingStreamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamSummary> get streams => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListSubscribedStreamsRequest extends $pb.GeneratedMessage {
  factory ListSubscribedStreamsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSubscribedStreamsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSubscribedStreamsRequest._();

  factory ListSubscribedStreamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribedStreamsRequest()..mergeFromBuffer(data, registry);
  factory ListSubscribedStreamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribedStreamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscribedStreamsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListSubscribedStreamsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribedStreamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribedStreamsRequest copyWith(
          void Function(ListSubscribedStreamsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListSubscribedStreamsRequest))
          as ListSubscribedStreamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscribedStreamsRequest() / ListSubscribedStreamsRequest.new instead')
  static ListSubscribedStreamsRequest create() =>
      ListSubscribedStreamsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSubscribedStreamsRequest._();
  @$core.override
  ListSubscribedStreamsRequest createEmptyInstance() =>
      ListSubscribedStreamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSubscribedStreamsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscribedStreamsRequest>(
          ListSubscribedStreamsRequest.$_createMessage);
  static ListSubscribedStreamsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListSubscribedStreamsResponse extends $pb.GeneratedMessage {
  factory ListSubscribedStreamsResponse({
    $core.Iterable<StreamSummary>? streams,
    $0.PageInfo? page,
  }) {
    final result = ListSubscribedStreamsResponse._();
    if (streams != null) result.streams.addAll(streams);
    if (page != null) result.page = page;
    return result;
  }

  ListSubscribedStreamsResponse._();

  factory ListSubscribedStreamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribedStreamsResponse()..mergeFromBuffer(data, registry);
  factory ListSubscribedStreamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribedStreamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscribedStreamsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListSubscribedStreamsResponse.$_createMessage)
    ..pPM<StreamSummary>(1, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribedStreamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribedStreamsResponse copyWith(
          void Function(ListSubscribedStreamsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListSubscribedStreamsResponse))
          as ListSubscribedStreamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscribedStreamsResponse() / ListSubscribedStreamsResponse.new instead')
  static ListSubscribedStreamsResponse create() =>
      ListSubscribedStreamsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSubscribedStreamsResponse._();
  @$core.override
  ListSubscribedStreamsResponse createEmptyInstance() =>
      ListSubscribedStreamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSubscribedStreamsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscribedStreamsResponse>(
          ListSubscribedStreamsResponse.$_createMessage);
  static ListSubscribedStreamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamSummary> get streams => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListFriendStreamsRequest extends $pb.GeneratedMessage {
  factory ListFriendStreamsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFriendStreamsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFriendStreamsRequest._();

  factory ListFriendStreamsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendStreamsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendStreamsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendStreamsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendStreamsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListFriendStreamsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendStreamsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendStreamsRequest copyWith(
          void Function(ListFriendStreamsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendStreamsRequest))
          as ListFriendStreamsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendStreamsRequest() / ListFriendStreamsRequest.new instead')
  static ListFriendStreamsRequest create() => ListFriendStreamsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFriendStreamsRequest._();
  @$core.override
  ListFriendStreamsRequest createEmptyInstance() =>
      ListFriendStreamsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendStreamsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendStreamsRequest>(
          ListFriendStreamsRequest.$_createMessage);
  static ListFriendStreamsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListFriendStreamsResponse extends $pb.GeneratedMessage {
  factory ListFriendStreamsResponse({
    $core.Iterable<StreamSummary>? streams,
    $0.PageInfo? page,
  }) {
    final result = ListFriendStreamsResponse._();
    if (streams != null) result.streams.addAll(streams);
    if (page != null) result.page = page;
    return result;
  }

  ListFriendStreamsResponse._();

  factory ListFriendStreamsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendStreamsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendStreamsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendStreamsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendStreamsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListFriendStreamsResponse.$_createMessage)
    ..pPM<StreamSummary>(1, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendStreamsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendStreamsResponse copyWith(
          void Function(ListFriendStreamsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFriendStreamsResponse))
          as ListFriendStreamsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendStreamsResponse() / ListFriendStreamsResponse.new instead')
  static ListFriendStreamsResponse create() => ListFriendStreamsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendStreamsResponse._();
  @$core.override
  ListFriendStreamsResponse createEmptyInstance() =>
      ListFriendStreamsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendStreamsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendStreamsResponse>(
          ListFriendStreamsResponse.$_createMessage);
  static ListFriendStreamsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamSummary> get streams => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// How an encoder reaches the media server for one stream.
class IngestInfo extends $pb.GeneratedMessage {
  factory IngestInfo({
    $core.String? streamName,
    $core.String? streamKey,
    $core.String? rtmpServerUrl,
    $core.String? rtmpStreamKey,
    $core.String? rtmpUrl,
    $core.String? srtUrl,
    $core.String? whipUrl,
    $core.String? whipBearerToken,
    $1.Timestamp? keyRotatedAt,
  }) {
    final result = IngestInfo._();
    if (streamName != null) result.streamName = streamName;
    if (streamKey != null) result.streamKey = streamKey;
    if (rtmpServerUrl != null) result.rtmpServerUrl = rtmpServerUrl;
    if (rtmpStreamKey != null) result.rtmpStreamKey = rtmpStreamKey;
    if (rtmpUrl != null) result.rtmpUrl = rtmpUrl;
    if (srtUrl != null) result.srtUrl = srtUrl;
    if (whipUrl != null) result.whipUrl = whipUrl;
    if (whipBearerToken != null) result.whipBearerToken = whipBearerToken;
    if (keyRotatedAt != null) result.keyRotatedAt = keyRotatedAt;
    return result;
  }

  IngestInfo._();

  factory IngestInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      IngestInfo()..mergeFromBuffer(data, registry);
  factory IngestInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      IngestInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'IngestInfo',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: IngestInfo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamName')
    ..aOS(2, _omitFieldNames ? '' : 'streamKey')
    ..aOS(3, _omitFieldNames ? '' : 'rtmpServerUrl')
    ..aOS(4, _omitFieldNames ? '' : 'rtmpStreamKey')
    ..aOS(5, _omitFieldNames ? '' : 'rtmpUrl')
    ..aOS(6, _omitFieldNames ? '' : 'srtUrl')
    ..aOS(7, _omitFieldNames ? '' : 'whipUrl')
    ..aOS(8, _omitFieldNames ? '' : 'whipBearerToken')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'keyRotatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  IngestInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  IngestInfo copyWith(void Function(IngestInfo) updates) =>
      super.copyWith((message) => updates(message as IngestInfo)) as IngestInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use IngestInfo() / IngestInfo.new instead')
  static IngestInfo create() => IngestInfo._();
  static $pb.GeneratedMessage $_createMessage() => IngestInfo._();
  @$core.override
  IngestInfo createEmptyInstance() => IngestInfo._();
  @$core.pragma('dart2js:noInline')
  static IngestInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<IngestInfo>(IngestInfo.$_createMessage);
  static IngestInfo? _defaultInstance;

  /// Public name of the stream on the media server (its path is `live/<name>`).
  @$pb.TagNumber(1)
  $core.String get streamName => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamName($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamName() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamName() => $_clearField(1);

  /// The secret. Anyone who has it can broadcast as this stream.
  @$pb.TagNumber(2)
  $core.String get streamKey => $_getSZ(1);
  @$pb.TagNumber(2)
  set streamKey($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreamKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreamKey() => $_clearField(2);

  /// RTMP, as OBS wants it: a server and a "stream key".
  @$pb.TagNumber(3)
  $core.String get rtmpServerUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set rtmpServerUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRtmpServerUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearRtmpServerUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get rtmpStreamKey => $_getSZ(3);
  @$pb.TagNumber(4)
  set rtmpStreamKey($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRtmpStreamKey() => $_has(3);
  @$pb.TagNumber(4)
  void clearRtmpStreamKey() => $_clearField(4);

  /// RTMP as one URL (ffmpeg and friends).
  @$pb.TagNumber(5)
  $core.String get rtmpUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set rtmpUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRtmpUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearRtmpUrl() => $_clearField(5);

  /// SRT as one URL.
  @$pb.TagNumber(6)
  $core.String get srtUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set srtUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSrtUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearSrtUrl() => $_clearField(6);

  /// WebRTC publishing (WHIP): the endpoint and the bearer token to send.
  @$pb.TagNumber(7)
  $core.String get whipUrl => $_getSZ(6);
  @$pb.TagNumber(7)
  set whipUrl($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWhipUrl() => $_has(6);
  @$pb.TagNumber(7)
  void clearWhipUrl() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get whipBearerToken => $_getSZ(7);
  @$pb.TagNumber(8)
  set whipBearerToken($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasWhipBearerToken() => $_has(7);
  @$pb.TagNumber(8)
  void clearWhipBearerToken() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get keyRotatedAt => $_getN(8);
  @$pb.TagNumber(9)
  set keyRotatedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasKeyRotatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearKeyRotatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureKeyRotatedAt() => $_ensure(8);
}

class GetIngestInfoRequest extends $pb.GeneratedMessage {
  factory GetIngestInfoRequest({
    $core.String? streamId,
  }) {
    final result = GetIngestInfoRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  GetIngestInfoRequest._();

  factory GetIngestInfoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIngestInfoRequest()..mergeFromBuffer(data, registry);
  factory GetIngestInfoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIngestInfoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetIngestInfoRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetIngestInfoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIngestInfoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIngestInfoRequest copyWith(void Function(GetIngestInfoRequest) updates) =>
      super.copyWith((message) => updates(message as GetIngestInfoRequest))
          as GetIngestInfoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetIngestInfoRequest() / GetIngestInfoRequest.new instead')
  static GetIngestInfoRequest create() => GetIngestInfoRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetIngestInfoRequest._();
  @$core.override
  GetIngestInfoRequest createEmptyInstance() => GetIngestInfoRequest._();
  @$core.pragma('dart2js:noInline')
  static GetIngestInfoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetIngestInfoRequest>(
          GetIngestInfoRequest.$_createMessage);
  static GetIngestInfoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class GetIngestInfoResponse extends $pb.GeneratedMessage {
  factory GetIngestInfoResponse({
    IngestInfo? ingest,
  }) {
    final result = GetIngestInfoResponse._();
    if (ingest != null) result.ingest = ingest;
    return result;
  }

  GetIngestInfoResponse._();

  factory GetIngestInfoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIngestInfoResponse()..mergeFromBuffer(data, registry);
  factory GetIngestInfoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIngestInfoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetIngestInfoResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetIngestInfoResponse.$_createMessage)
    ..aOM<IngestInfo>(1, _omitFieldNames ? '' : 'ingest',
        subBuilder: IngestInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIngestInfoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIngestInfoResponse copyWith(
          void Function(GetIngestInfoResponse) updates) =>
      super.copyWith((message) => updates(message as GetIngestInfoResponse))
          as GetIngestInfoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetIngestInfoResponse() / GetIngestInfoResponse.new instead')
  static GetIngestInfoResponse create() => GetIngestInfoResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetIngestInfoResponse._();
  @$core.override
  GetIngestInfoResponse createEmptyInstance() => GetIngestInfoResponse._();
  @$core.pragma('dart2js:noInline')
  static GetIngestInfoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetIngestInfoResponse>(
          GetIngestInfoResponse.$_createMessage);
  static GetIngestInfoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  IngestInfo get ingest => $_getN(0);
  @$pb.TagNumber(1)
  set ingest(IngestInfo value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasIngest() => $_has(0);
  @$pb.TagNumber(1)
  void clearIngest() => $_clearField(1);
  @$pb.TagNumber(1)
  IngestInfo ensureIngest() => $_ensure(0);
}

class RotateStreamKeyRequest extends $pb.GeneratedMessage {
  factory RotateStreamKeyRequest({
    $core.String? streamId,
  }) {
    final result = RotateStreamKeyRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  RotateStreamKeyRequest._();

  factory RotateStreamKeyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateStreamKeyRequest()..mergeFromBuffer(data, registry);
  factory RotateStreamKeyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateStreamKeyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateStreamKeyRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RotateStreamKeyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateStreamKeyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateStreamKeyRequest copyWith(
          void Function(RotateStreamKeyRequest) updates) =>
      super.copyWith((message) => updates(message as RotateStreamKeyRequest))
          as RotateStreamKeyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateStreamKeyRequest() / RotateStreamKeyRequest.new instead')
  static RotateStreamKeyRequest create() => RotateStreamKeyRequest._();
  static $pb.GeneratedMessage $_createMessage() => RotateStreamKeyRequest._();
  @$core.override
  RotateStreamKeyRequest createEmptyInstance() => RotateStreamKeyRequest._();
  @$core.pragma('dart2js:noInline')
  static RotateStreamKeyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateStreamKeyRequest>(
          RotateStreamKeyRequest.$_createMessage);
  static RotateStreamKeyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class RotateStreamKeyResponse extends $pb.GeneratedMessage {
  factory RotateStreamKeyResponse({
    IngestInfo? ingest,
  }) {
    final result = RotateStreamKeyResponse._();
    if (ingest != null) result.ingest = ingest;
    return result;
  }

  RotateStreamKeyResponse._();

  factory RotateStreamKeyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateStreamKeyResponse()..mergeFromBuffer(data, registry);
  factory RotateStreamKeyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateStreamKeyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateStreamKeyResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RotateStreamKeyResponse.$_createMessage)
    ..aOM<IngestInfo>(1, _omitFieldNames ? '' : 'ingest',
        subBuilder: IngestInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateStreamKeyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateStreamKeyResponse copyWith(
          void Function(RotateStreamKeyResponse) updates) =>
      super.copyWith((message) => updates(message as RotateStreamKeyResponse))
          as RotateStreamKeyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateStreamKeyResponse() / RotateStreamKeyResponse.new instead')
  static RotateStreamKeyResponse create() => RotateStreamKeyResponse._();
  static $pb.GeneratedMessage $_createMessage() => RotateStreamKeyResponse._();
  @$core.override
  RotateStreamKeyResponse createEmptyInstance() => RotateStreamKeyResponse._();
  @$core.pragma('dart2js:noInline')
  static RotateStreamKeyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateStreamKeyResponse>(
          RotateStreamKeyResponse.$_createMessage);
  static RotateStreamKeyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  IngestInfo get ingest => $_getN(0);
  @$pb.TagNumber(1)
  set ingest(IngestInfo value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasIngest() => $_has(0);
  @$pb.TagNumber(1)
  void clearIngest() => $_clearField(1);
  @$pb.TagNumber(1)
  IngestInfo ensureIngest() => $_ensure(0);
}

class StartStreamRequest extends $pb.GeneratedMessage {
  factory StartStreamRequest({
    $core.String? streamId,
  }) {
    final result = StartStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  StartStreamRequest._();

  factory StartStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStreamRequest()..mergeFromBuffer(data, registry);
  factory StartStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StartStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStreamRequest copyWith(void Function(StartStreamRequest) updates) =>
      super.copyWith((message) => updates(message as StartStreamRequest))
          as StartStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartStreamRequest() / StartStreamRequest.new instead')
  static StartStreamRequest create() => StartStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartStreamRequest._();
  @$core.override
  StartStreamRequest createEmptyInstance() => StartStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static StartStreamRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartStreamRequest>(
          StartStreamRequest.$_createMessage);
  static StartStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class StartStreamResponse extends $pb.GeneratedMessage {
  factory StartStreamResponse({
    Stream? stream,
  }) {
    final result = StartStreamResponse._();
    if (stream != null) result.stream = stream;
    return result;
  }

  StartStreamResponse._();

  factory StartStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStreamResponse()..mergeFromBuffer(data, registry);
  factory StartStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StartStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartStreamResponse copyWith(void Function(StartStreamResponse) updates) =>
      super.copyWith((message) => updates(message as StartStreamResponse))
          as StartStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use StartStreamResponse() / StartStreamResponse.new instead')
  static StartStreamResponse create() => StartStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartStreamResponse._();
  @$core.override
  StartStreamResponse createEmptyInstance() => StartStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static StartStreamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartStreamResponse>(
          StartStreamResponse.$_createMessage);
  static StartStreamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);
}

class EndStreamRequest extends $pb.GeneratedMessage {
  factory EndStreamRequest({
    $core.String? streamId,
  }) {
    final result = EndStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  EndStreamRequest._();

  factory EndStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndStreamRequest()..mergeFromBuffer(data, registry);
  factory EndStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: EndStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndStreamRequest copyWith(void Function(EndStreamRequest) updates) =>
      super.copyWith((message) => updates(message as EndStreamRequest))
          as EndStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndStreamRequest() / EndStreamRequest.new instead')
  static EndStreamRequest create() => EndStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndStreamRequest._();
  @$core.override
  EndStreamRequest createEmptyInstance() => EndStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static EndStreamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndStreamRequest>(
          EndStreamRequest.$_createMessage);
  static EndStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class EndStreamResponse extends $pb.GeneratedMessage {
  factory EndStreamResponse({
    Stream? stream,
  }) {
    final result = EndStreamResponse._();
    if (stream != null) result.stream = stream;
    return result;
  }

  EndStreamResponse._();

  factory EndStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndStreamResponse()..mergeFromBuffer(data, registry);
  factory EndStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: EndStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndStreamResponse copyWith(void Function(EndStreamResponse) updates) =>
      super.copyWith((message) => updates(message as EndStreamResponse))
          as EndStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndStreamResponse() / EndStreamResponse.new instead')
  static EndStreamResponse create() => EndStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndStreamResponse._();
  @$core.override
  EndStreamResponse createEmptyInstance() => EndStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static EndStreamResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndStreamResponse>(
          EndStreamResponse.$_createMessage);
  static EndStreamResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);
}

class SetReminderRequest extends $pb.GeneratedMessage {
  factory SetReminderRequest({
    $core.String? streamId,
    $core.bool? enabled,
  }) {
    final result = SetReminderRequest._();
    if (streamId != null) result.streamId = streamId;
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetReminderRequest._();

  factory SetReminderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderRequest()..mergeFromBuffer(data, registry);
  factory SetReminderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReminderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetReminderRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderRequest copyWith(void Function(SetReminderRequest) updates) =>
      super.copyWith((message) => updates(message as SetReminderRequest))
          as SetReminderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetReminderRequest() / SetReminderRequest.new instead')
  static SetReminderRequest create() => SetReminderRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetReminderRequest._();
  @$core.override
  SetReminderRequest createEmptyInstance() => SetReminderRequest._();
  @$core.pragma('dart2js:noInline')
  static SetReminderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReminderRequest>(
          SetReminderRequest.$_createMessage);
  static SetReminderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);
}

class SetReminderResponse extends $pb.GeneratedMessage {
  factory SetReminderResponse({
    $core.bool? enabled,
  }) {
    final result = SetReminderResponse._();
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetReminderResponse._();

  factory SetReminderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderResponse()..mergeFromBuffer(data, registry);
  factory SetReminderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReminderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetReminderResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderResponse copyWith(void Function(SetReminderResponse) updates) =>
      super.copyWith((message) => updates(message as SetReminderResponse))
          as SetReminderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetReminderResponse() / SetReminderResponse.new instead')
  static SetReminderResponse create() => SetReminderResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetReminderResponse._();
  @$core.override
  SetReminderResponse createEmptyInstance() => SetReminderResponse._();
  @$core.pragma('dart2js:noInline')
  static SetReminderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReminderResponse>(
          SetReminderResponse.$_createMessage);
  static SetReminderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);
}

class ReportWatchingRequest extends $pb.GeneratedMessage {
  factory ReportWatchingRequest({
    $core.String? streamId,
    $core.String? clientId,
  }) {
    final result = ReportWatchingRequest._();
    if (streamId != null) result.streamId = streamId;
    if (clientId != null) result.clientId = clientId;
    return result;
  }

  ReportWatchingRequest._();

  factory ReportWatchingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportWatchingRequest()..mergeFromBuffer(data, registry);
  factory ReportWatchingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportWatchingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportWatchingRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ReportWatchingRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'clientId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportWatchingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportWatchingRequest copyWith(
          void Function(ReportWatchingRequest) updates) =>
      super.copyWith((message) => updates(message as ReportWatchingRequest))
          as ReportWatchingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportWatchingRequest() / ReportWatchingRequest.new instead')
  static ReportWatchingRequest create() => ReportWatchingRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReportWatchingRequest._();
  @$core.override
  ReportWatchingRequest createEmptyInstance() => ReportWatchingRequest._();
  @$core.pragma('dart2js:noInline')
  static ReportWatchingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportWatchingRequest>(
          ReportWatchingRequest.$_createMessage);
  static ReportWatchingRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  /// Stable per browser or app install; identifies anonymous viewers. Up to
  /// 64 characters.
  @$pb.TagNumber(2)
  $core.String get clientId => $_getSZ(1);
  @$pb.TagNumber(2)
  set clientId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClientId() => $_has(1);
  @$pb.TagNumber(2)
  void clearClientId() => $_clearField(2);
}

class ReportWatchingResponse extends $pb.GeneratedMessage {
  factory ReportWatchingResponse({
    $fixnum.Int64? viewerCount,
    $fixnum.Int64? likeCount,
    StreamStatus? status,
    $core.int? reportIntervalSeconds,
    Playback? playback,
  }) {
    final result = ReportWatchingResponse._();
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (status != null) result.status = status;
    if (reportIntervalSeconds != null)
      result.reportIntervalSeconds = reportIntervalSeconds;
    if (playback != null) result.playback = playback;
    return result;
  }

  ReportWatchingResponse._();

  factory ReportWatchingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportWatchingResponse()..mergeFromBuffer(data, registry);
  factory ReportWatchingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportWatchingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportWatchingResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ReportWatchingResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'viewerCount')
    ..aInt64(2, _omitFieldNames ? '' : 'likeCount')
    ..aE<StreamStatus>(3, _omitFieldNames ? '' : 'status',
        enumValues: StreamStatus.values)
    ..aI(4, _omitFieldNames ? '' : 'reportIntervalSeconds')
    ..aOM<Playback>(5, _omitFieldNames ? '' : 'playback',
        subBuilder: Playback.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportWatchingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportWatchingResponse copyWith(
          void Function(ReportWatchingResponse) updates) =>
      super.copyWith((message) => updates(message as ReportWatchingResponse))
          as ReportWatchingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportWatchingResponse() / ReportWatchingResponse.new instead')
  static ReportWatchingResponse create() => ReportWatchingResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReportWatchingResponse._();
  @$core.override
  ReportWatchingResponse createEmptyInstance() => ReportWatchingResponse._();
  @$core.pragma('dart2js:noInline')
  static ReportWatchingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportWatchingResponse>(
          ReportWatchingResponse.$_createMessage);
  static ReportWatchingResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get viewerCount => $_getI64(0);
  @$pb.TagNumber(1)
  set viewerCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasViewerCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearViewerCount() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get likeCount => $_getI64(1);
  @$pb.TagNumber(2)
  set likeCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLikeCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearLikeCount() => $_clearField(2);

  @$pb.TagNumber(3)
  StreamStatus get status => $_getN(2);
  @$pb.TagNumber(3)
  set status(StreamStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStatus() => $_has(2);
  @$pb.TagNumber(3)
  void clearStatus() => $_clearField(3);

  /// When to report again.
  @$pb.TagNumber(4)
  $core.int get reportIntervalSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set reportIntervalSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReportIntervalSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearReportIntervalSeconds() => $_clearField(4);

  /// Fresh playback URLs while the caller may play the stream. The token of
  /// a restricted stream lasts a quarter of an hour: switch to these before
  /// the ones in use run out.
  @$pb.TagNumber(5)
  Playback get playback => $_getN(4);
  @$pb.TagNumber(5)
  set playback(Playback value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPlayback() => $_has(4);
  @$pb.TagNumber(5)
  void clearPlayback() => $_clearField(5);
  @$pb.TagNumber(5)
  Playback ensurePlayback() => $_ensure(4);
}

/// A signed-in viewer in the audience.
class Viewer extends $pb.GeneratedMessage {
  factory Viewer({
    $0.UserSummary? user,
    ChatRole? role,
    $1.Timestamp? lastSeenAt,
  }) {
    final result = Viewer._();
    if (user != null) result.user = user;
    if (role != null) result.role = role;
    if (lastSeenAt != null) result.lastSeenAt = lastSeenAt;
    return result;
  }

  Viewer._();

  factory Viewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Viewer()..mergeFromBuffer(data, registry);
  factory Viewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Viewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Viewer',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Viewer.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<ChatRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: ChatRole.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'lastSeenAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Viewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Viewer copyWith(void Function(Viewer) updates) =>
      super.copyWith((message) => updates(message as Viewer)) as Viewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Viewer() / Viewer.new instead')
  static Viewer create() => Viewer._();
  static $pb.GeneratedMessage $_createMessage() => Viewer._();
  @$core.override
  Viewer createEmptyInstance() => Viewer._();
  @$core.pragma('dart2js:noInline')
  static Viewer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Viewer>(Viewer.$_createMessage);
  static Viewer? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  ChatRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(ChatRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  /// When they were last seen watching.
  @$pb.TagNumber(3)
  $1.Timestamp get lastSeenAt => $_getN(2);
  @$pb.TagNumber(3)
  set lastSeenAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLastSeenAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearLastSeenAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureLastSeenAt() => $_ensure(2);
}

class ListViewersRequest extends $pb.GeneratedMessage {
  factory ListViewersRequest({
    $core.String? streamId,
    $0.PageRequest? page,
  }) {
    final result = ListViewersRequest._();
    if (streamId != null) result.streamId = streamId;
    if (page != null) result.page = page;
    return result;
  }

  ListViewersRequest._();

  factory ListViewersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListViewersRequest()..mergeFromBuffer(data, registry);
  factory ListViewersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListViewersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListViewersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListViewersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListViewersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListViewersRequest copyWith(void Function(ListViewersRequest) updates) =>
      super.copyWith((message) => updates(message as ListViewersRequest))
          as ListViewersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListViewersRequest() / ListViewersRequest.new instead')
  static ListViewersRequest create() => ListViewersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListViewersRequest._();
  @$core.override
  ListViewersRequest createEmptyInstance() => ListViewersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListViewersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListViewersRequest>(
          ListViewersRequest.$_createMessage);
  static ListViewersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListViewersResponse extends $pb.GeneratedMessage {
  factory ListViewersResponse({
    $core.Iterable<Viewer>? viewers,
    $0.PageInfo? page,
    $fixnum.Int64? viewerCount,
    $fixnum.Int64? signedInCount,
  }) {
    final result = ListViewersResponse._();
    if (viewers != null) result.viewers.addAll(viewers);
    if (page != null) result.page = page;
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (signedInCount != null) result.signedInCount = signedInCount;
    return result;
  }

  ListViewersResponse._();

  factory ListViewersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListViewersResponse()..mergeFromBuffer(data, registry);
  factory ListViewersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListViewersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListViewersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListViewersResponse.$_createMessage)
    ..pPM<Viewer>(1, _omitFieldNames ? '' : 'viewers',
        subBuilder: Viewer.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'viewerCount')
    ..aInt64(4, _omitFieldNames ? '' : 'signedInCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListViewersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListViewersResponse copyWith(void Function(ListViewersResponse) updates) =>
      super.copyWith((message) => updates(message as ListViewersResponse))
          as ListViewersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListViewersResponse() / ListViewersResponse.new instead')
  static ListViewersResponse create() => ListViewersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListViewersResponse._();
  @$core.override
  ListViewersResponse createEmptyInstance() => ListViewersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListViewersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListViewersResponse>(
          ListViewersResponse.$_createMessage);
  static ListViewersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Viewer> get viewers => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  /// Everyone watching, guests included.
  @$pb.TagNumber(3)
  $fixnum.Int64 get viewerCount => $_getI64(2);
  @$pb.TagNumber(3)
  set viewerCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewerCount() => $_clearField(3);

  /// The signed-in viewers the caller may see, over all pages (what
  /// `viewers` lists a page of).
  @$pb.TagNumber(4)
  $fixnum.Int64 get signedInCount => $_getI64(3);
  @$pb.TagNumber(4)
  set signedInCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSignedInCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearSignedInCount() => $_clearField(4);
}

class RaidStreamRequest extends $pb.GeneratedMessage {
  factory RaidStreamRequest({
    $core.String? streamId,
    $core.String? targetStreamId,
  }) {
    final result = RaidStreamRequest._();
    if (streamId != null) result.streamId = streamId;
    if (targetStreamId != null) result.targetStreamId = targetStreamId;
    return result;
  }

  RaidStreamRequest._();

  factory RaidStreamRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidStreamRequest()..mergeFromBuffer(data, registry);
  factory RaidStreamRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidStreamRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RaidStreamRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RaidStreamRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'targetStreamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidStreamRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidStreamRequest copyWith(void Function(RaidStreamRequest) updates) =>
      super.copyWith((message) => updates(message as RaidStreamRequest))
          as RaidStreamRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RaidStreamRequest() / RaidStreamRequest.new instead')
  static RaidStreamRequest create() => RaidStreamRequest._();
  static $pb.GeneratedMessage $_createMessage() => RaidStreamRequest._();
  @$core.override
  RaidStreamRequest createEmptyInstance() => RaidStreamRequest._();
  @$core.pragma('dart2js:noInline')
  static RaidStreamRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RaidStreamRequest>(
          RaidStreamRequest.$_createMessage);
  static RaidStreamRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get targetStreamId => $_getSZ(1);
  @$pb.TagNumber(2)
  set targetStreamId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTargetStreamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearTargetStreamId() => $_clearField(2);
}

class RaidStreamResponse extends $pb.GeneratedMessage {
  factory RaidStreamResponse({
    Stream? stream,
    StreamSummary? target,
    $fixnum.Int64? viewerCount,
  }) {
    final result = RaidStreamResponse._();
    if (stream != null) result.stream = stream;
    if (target != null) result.target = target;
    if (viewerCount != null) result.viewerCount = viewerCount;
    return result;
  }

  RaidStreamResponse._();

  factory RaidStreamResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidStreamResponse()..mergeFromBuffer(data, registry);
  factory RaidStreamResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidStreamResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RaidStreamResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RaidStreamResponse.$_createMessage)
    ..aOM<Stream>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: Stream.$_createMessage)
    ..aOM<StreamSummary>(2, _omitFieldNames ? '' : 'target',
        subBuilder: StreamSummary.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'viewerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidStreamResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidStreamResponse copyWith(void Function(RaidStreamResponse) updates) =>
      super.copyWith((message) => updates(message as RaidStreamResponse))
          as RaidStreamResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RaidStreamResponse() / RaidStreamResponse.new instead')
  static RaidStreamResponse create() => RaidStreamResponse._();
  static $pb.GeneratedMessage $_createMessage() => RaidStreamResponse._();
  @$core.override
  RaidStreamResponse createEmptyInstance() => RaidStreamResponse._();
  @$core.pragma('dart2js:noInline')
  static RaidStreamResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RaidStreamResponse>(
          RaidStreamResponse.$_createMessage);
  static RaidStreamResponse? _defaultInstance;

  /// The caller's stream, now ended.
  @$pb.TagNumber(1)
  Stream get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(Stream value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  Stream ensureStream() => $_ensure(0);

  @$pb.TagNumber(2)
  StreamSummary get target => $_getN(1);
  @$pb.TagNumber(2)
  set target(StreamSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTarget() => $_has(1);
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField(2);
  @$pb.TagNumber(2)
  StreamSummary ensureTarget() => $_ensure(1);

  /// How many viewers were sent along.
  @$pb.TagNumber(3)
  $fixnum.Int64 get viewerCount => $_getI64(2);
  @$pb.TagNumber(3)
  set viewerCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewerCount() => $_clearField(3);
}

class RaidSettings extends $pb.GeneratedMessage {
  factory RaidSettings({
    RaidPolicy? acceptFrom,
    $core.int? maxPerHour,
  }) {
    final result = RaidSettings._();
    if (acceptFrom != null) result.acceptFrom = acceptFrom;
    if (maxPerHour != null) result.maxPerHour = maxPerHour;
    return result;
  }

  RaidSettings._();

  factory RaidSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidSettings()..mergeFromBuffer(data, registry);
  factory RaidSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RaidSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RaidSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RaidSettings.$_createMessage)
    ..aE<RaidPolicy>(1, _omitFieldNames ? '' : 'acceptFrom',
        enumValues: RaidPolicy.values)
    ..aI(2, _omitFieldNames ? '' : 'maxPerHour')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RaidSettings copyWith(void Function(RaidSettings) updates) =>
      super.copyWith((message) => updates(message as RaidSettings))
          as RaidSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RaidSettings() / RaidSettings.new instead')
  static RaidSettings create() => RaidSettings._();
  static $pb.GeneratedMessage $_createMessage() => RaidSettings._();
  @$core.override
  RaidSettings createEmptyInstance() => RaidSettings._();
  @$core.pragma('dart2js:noInline')
  static RaidSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RaidSettings>(
          RaidSettings.$_createMessage);
  static RaidSettings? _defaultInstance;

  @$pb.TagNumber(1)
  RaidPolicy get acceptFrom => $_getN(0);
  @$pb.TagNumber(1)
  set acceptFrom(RaidPolicy value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAcceptFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearAcceptFrom() => $_clearField(1);

  /// How many raids a channel takes in an hour at most (the server's limit,
  /// the same for every channel). Read-only.
  @$pb.TagNumber(2)
  $core.int get maxPerHour => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxPerHour($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxPerHour() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxPerHour() => $_clearField(2);
}

class GetRaidSettingsRequest extends $pb.GeneratedMessage {
  factory GetRaidSettingsRequest({
    $core.String? channelId,
  }) {
    final result = GetRaidSettingsRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  GetRaidSettingsRequest._();

  factory GetRaidSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRaidSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetRaidSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRaidSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRaidSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetRaidSettingsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRaidSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRaidSettingsRequest copyWith(
          void Function(GetRaidSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetRaidSettingsRequest))
          as GetRaidSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRaidSettingsRequest() / GetRaidSettingsRequest.new instead')
  static GetRaidSettingsRequest create() => GetRaidSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRaidSettingsRequest._();
  @$core.override
  GetRaidSettingsRequest createEmptyInstance() => GetRaidSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRaidSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRaidSettingsRequest>(
          GetRaidSettingsRequest.$_createMessage);
  static GetRaidSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class GetRaidSettingsResponse extends $pb.GeneratedMessage {
  factory GetRaidSettingsResponse({
    RaidSettings? settings,
  }) {
    final result = GetRaidSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetRaidSettingsResponse._();

  factory GetRaidSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRaidSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetRaidSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRaidSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRaidSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetRaidSettingsResponse.$_createMessage)
    ..aOM<RaidSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: RaidSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRaidSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRaidSettingsResponse copyWith(
          void Function(GetRaidSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetRaidSettingsResponse))
          as GetRaidSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRaidSettingsResponse() / GetRaidSettingsResponse.new instead')
  static GetRaidSettingsResponse create() => GetRaidSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRaidSettingsResponse._();
  @$core.override
  GetRaidSettingsResponse createEmptyInstance() => GetRaidSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRaidSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRaidSettingsResponse>(
          GetRaidSettingsResponse.$_createMessage);
  static GetRaidSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RaidSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(RaidSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  RaidSettings ensureSettings() => $_ensure(0);
}

class SetRaidSettingsRequest extends $pb.GeneratedMessage {
  factory SetRaidSettingsRequest({
    $core.String? channelId,
    RaidPolicy? acceptFrom,
  }) {
    final result = SetRaidSettingsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (acceptFrom != null) result.acceptFrom = acceptFrom;
    return result;
  }

  SetRaidSettingsRequest._();

  factory SetRaidSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRaidSettingsRequest()..mergeFromBuffer(data, registry);
  factory SetRaidSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRaidSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetRaidSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetRaidSettingsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<RaidPolicy>(2, _omitFieldNames ? '' : 'acceptFrom',
        enumValues: RaidPolicy.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRaidSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRaidSettingsRequest copyWith(
          void Function(SetRaidSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as SetRaidSettingsRequest))
          as SetRaidSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetRaidSettingsRequest() / SetRaidSettingsRequest.new instead')
  static SetRaidSettingsRequest create() => SetRaidSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetRaidSettingsRequest._();
  @$core.override
  SetRaidSettingsRequest createEmptyInstance() => SetRaidSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static SetRaidSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetRaidSettingsRequest>(
          SetRaidSettingsRequest.$_createMessage);
  static SetRaidSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  RaidPolicy get acceptFrom => $_getN(1);
  @$pb.TagNumber(2)
  set acceptFrom(RaidPolicy value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAcceptFrom() => $_has(1);
  @$pb.TagNumber(2)
  void clearAcceptFrom() => $_clearField(2);
}

class SetRaidSettingsResponse extends $pb.GeneratedMessage {
  factory SetRaidSettingsResponse({
    RaidSettings? settings,
  }) {
    final result = SetRaidSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetRaidSettingsResponse._();

  factory SetRaidSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRaidSettingsResponse()..mergeFromBuffer(data, registry);
  factory SetRaidSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRaidSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetRaidSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetRaidSettingsResponse.$_createMessage)
    ..aOM<RaidSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: RaidSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRaidSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRaidSettingsResponse copyWith(
          void Function(SetRaidSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as SetRaidSettingsResponse))
          as SetRaidSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetRaidSettingsResponse() / SetRaidSettingsResponse.new instead')
  static SetRaidSettingsResponse create() => SetRaidSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetRaidSettingsResponse._();
  @$core.override
  SetRaidSettingsResponse createEmptyInstance() => SetRaidSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static SetRaidSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetRaidSettingsResponse>(
          SetRaidSettingsResponse.$_createMessage);
  static SetRaidSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RaidSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(RaidSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  RaidSettings ensureSettings() => $_ensure(0);
}

/// The gift a chat line carries.
class ChatGift extends $pb.GeneratedMessage {
  factory ChatGift({
    $core.String? giftId,
    $fixnum.Int64? coins,
    $core.int? tier,
    $1.Timestamp? highlightedUntil,
  }) {
    final result = ChatGift._();
    if (giftId != null) result.giftId = giftId;
    if (coins != null) result.coins = coins;
    if (tier != null) result.tier = tier;
    if (highlightedUntil != null) result.highlightedUntil = highlightedUntil;
    return result;
  }

  ChatGift._();

  factory ChatGift.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatGift()..mergeFromBuffer(data, registry);
  factory ChatGift.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatGift()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatGift',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatGift.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'giftId')
    ..aInt64(2, _omitFieldNames ? '' : 'coins')
    ..aI(3, _omitFieldNames ? '' : 'tier')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'highlightedUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatGift clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatGift copyWith(void Function(ChatGift) updates) =>
      super.copyWith((message) => updates(message as ChatGift)) as ChatGift;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatGift() / ChatGift.new instead')
  static ChatGift create() => ChatGift._();
  static $pb.GeneratedMessage $_createMessage() => ChatGift._();
  @$core.override
  ChatGift createEmptyInstance() => ChatGift._();
  @$core.pragma('dart2js:noInline')
  static ChatGift getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatGift>(ChatGift.$_createMessage);
  static ChatGift? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get giftId => $_getSZ(0);
  @$pb.TagNumber(1)
  set giftId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasGiftId() => $_has(0);
  @$pb.TagNumber(1)
  void clearGiftId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get coins => $_getI64(1);
  @$pb.TagNumber(2)
  set coins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearCoins() => $_clearField(2);

  /// 1-12; see GetGiftTiers.
  @$pb.TagNumber(3)
  $core.int get tier => $_getIZ(2);
  @$pb.TagNumber(3)
  set tier($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTier() => $_has(2);
  @$pb.TagNumber(3)
  void clearTier() => $_clearField(3);

  /// The line stays highlighted above the chat until then.
  @$pb.TagNumber(4)
  $1.Timestamp get highlightedUntil => $_getN(3);
  @$pb.TagNumber(4)
  set highlightedUntil($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasHighlightedUntil() => $_has(3);
  @$pb.TagNumber(4)
  void clearHighlightedUntil() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureHighlightedUntil() => $_ensure(3);
}

/// Something the server announces in chat.
class ChatNotice extends $pb.GeneratedMessage {
  factory ChatNotice({
    ChatNoticeKind? kind,
    $0.ChannelSummary? channel,
    $fixnum.Int64? viewerCount,
  }) {
    final result = ChatNotice._();
    if (kind != null) result.kind = kind;
    if (channel != null) result.channel = channel;
    if (viewerCount != null) result.viewerCount = viewerCount;
    return result;
  }

  ChatNotice._();

  factory ChatNotice.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatNotice()..mergeFromBuffer(data, registry);
  factory ChatNotice.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatNotice()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatNotice',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatNotice.$_createMessage)
    ..aE<ChatNoticeKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: ChatNoticeKind.values)
    ..aOM<$0.ChannelSummary>(2, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'viewerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatNotice clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatNotice copyWith(void Function(ChatNotice) updates) =>
      super.copyWith((message) => updates(message as ChatNotice)) as ChatNotice;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatNotice() / ChatNotice.new instead')
  static ChatNotice create() => ChatNotice._();
  static $pb.GeneratedMessage $_createMessage() => ChatNotice._();
  @$core.override
  ChatNotice createEmptyInstance() => ChatNotice._();
  @$core.pragma('dart2js:noInline')
  static ChatNotice getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatNotice>(ChatNotice.$_createMessage);
  static ChatNotice? _defaultInstance;

  @$pb.TagNumber(1)
  ChatNoticeKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(ChatNoticeKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// For RAID: the channel that sent its viewers, and how many came.
  @$pb.TagNumber(2)
  $0.ChannelSummary get channel => $_getN(1);
  @$pb.TagNumber(2)
  set channel($0.ChannelSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChannel() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannel() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.ChannelSummary ensureChannel() => $_ensure(1);

  @$pb.TagNumber(3)
  $fixnum.Int64 get viewerCount => $_getI64(2);
  @$pb.TagNumber(3)
  set viewerCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewerCount() => $_clearField(3);
}

class ChatMessage extends $pb.GeneratedMessage {
  factory ChatMessage({
    $core.String? id,
    $core.String? streamId,
    ChatMessageKind? kind,
    $0.Author? author,
    ChatRole? role,
    $core.String? text,
    $0.StampRef? stamp,
    ChatGift? gift,
    ChatNotice? notice,
    $fixnum.Int64? offsetMs,
    $1.Timestamp? createdAt,
  }) {
    final result = ChatMessage._();
    if (id != null) result.id = id;
    if (streamId != null) result.streamId = streamId;
    if (kind != null) result.kind = kind;
    if (author != null) result.author = author;
    if (role != null) result.role = role;
    if (text != null) result.text = text;
    if (stamp != null) result.stamp = stamp;
    if (gift != null) result.gift = gift;
    if (notice != null) result.notice = notice;
    if (offsetMs != null) result.offsetMs = offsetMs;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  ChatMessage._();

  factory ChatMessage.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatMessage()..mergeFromBuffer(data, registry);
  factory ChatMessage.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatMessage()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatMessage',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatMessage.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'streamId')
    ..aE<ChatMessageKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: ChatMessageKind.values)
    ..aOM<$0.Author>(4, _omitFieldNames ? '' : 'author',
        subBuilder: $0.Author.$_createMessage)
    ..aE<ChatRole>(5, _omitFieldNames ? '' : 'role',
        enumValues: ChatRole.values)
    ..aOS(6, _omitFieldNames ? '' : 'text')
    ..aOM<$0.StampRef>(7, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<ChatGift>(8, _omitFieldNames ? '' : 'gift',
        subBuilder: ChatGift.$_createMessage)
    ..aOM<ChatNotice>(9, _omitFieldNames ? '' : 'notice',
        subBuilder: ChatNotice.$_createMessage)
    ..aInt64(10, _omitFieldNames ? '' : 'offsetMs')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatMessage clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatMessage copyWith(void Function(ChatMessage) updates) =>
      super.copyWith((message) => updates(message as ChatMessage))
          as ChatMessage;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatMessage() / ChatMessage.new instead')
  static ChatMessage create() => ChatMessage._();
  static $pb.GeneratedMessage $_createMessage() => ChatMessage._();
  @$core.override
  ChatMessage createEmptyInstance() => ChatMessage._();
  @$core.pragma('dart2js:noInline')
  static ChatMessage getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatMessage>(
          ChatMessage.$_createMessage);
  static ChatMessage? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get streamId => $_getSZ(1);
  @$pb.TagNumber(2)
  set streamId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreamId() => $_clearField(2);

  @$pb.TagNumber(3)
  ChatMessageKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(ChatMessageKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// Who wrote it. The streamer writes as the channel: `channel` is set and
  /// `user` is not, so the account behind a channel stays private.
  @$pb.TagNumber(4)
  $0.Author get author => $_getN(3);
  @$pb.TagNumber(4)
  set author($0.Author value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAuthor() => $_has(3);
  @$pb.TagNumber(4)
  void clearAuthor() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Author ensureAuthor() => $_ensure(3);

  @$pb.TagNumber(5)
  ChatRole get role => $_getN(4);
  @$pb.TagNumber(5)
  set role(ChatRole value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasRole() => $_has(4);
  @$pb.TagNumber(5)
  void clearRole() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get text => $_getSZ(5);
  @$pb.TagNumber(6)
  set text($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasText() => $_has(5);
  @$pb.TagNumber(6)
  void clearText() => $_clearField(6);

  /// Unset when the stamp no longer exists.
  @$pb.TagNumber(7)
  $0.StampRef get stamp => $_getN(6);
  @$pb.TagNumber(7)
  set stamp($0.StampRef value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStamp() => $_has(6);
  @$pb.TagNumber(7)
  void clearStamp() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.StampRef ensureStamp() => $_ensure(6);

  @$pb.TagNumber(8)
  ChatGift get gift => $_getN(7);
  @$pb.TagNumber(8)
  set gift(ChatGift value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasGift() => $_has(7);
  @$pb.TagNumber(8)
  void clearGift() => $_clearField(8);
  @$pb.TagNumber(8)
  ChatGift ensureGift() => $_ensure(7);

  @$pb.TagNumber(9)
  ChatNotice get notice => $_getN(8);
  @$pb.TagNumber(9)
  set notice(ChatNotice value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasNotice() => $_has(8);
  @$pb.TagNumber(9)
  void clearNotice() => $_clearField(9);
  @$pb.TagNumber(9)
  ChatNotice ensureNotice() => $_ensure(8);

  /// Position on the stream's media timeline.
  @$pb.TagNumber(10)
  $fixnum.Int64 get offsetMs => $_getI64(9);
  @$pb.TagNumber(10)
  set offsetMs($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasOffsetMs() => $_has(9);
  @$pb.TagNumber(10)
  void clearOffsetMs() => $_clearField(10);

  @$pb.TagNumber(11)
  $1.Timestamp get createdAt => $_getN(10);
  @$pb.TagNumber(11)
  set createdAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCreatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCreatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureCreatedAt() => $_ensure(10);
}

class SendChatMessageRequest extends $pb.GeneratedMessage {
  factory SendChatMessageRequest({
    $core.String? streamId,
    $core.String? text,
    $core.String? stampId,
  }) {
    final result = SendChatMessageRequest._();
    if (streamId != null) result.streamId = streamId;
    if (text != null) result.text = text;
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  SendChatMessageRequest._();

  factory SendChatMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendChatMessageRequest()..mergeFromBuffer(data, registry);
  factory SendChatMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendChatMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendChatMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendChatMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOS(3, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendChatMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendChatMessageRequest copyWith(
          void Function(SendChatMessageRequest) updates) =>
      super.copyWith((message) => updates(message as SendChatMessageRequest))
          as SendChatMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendChatMessageRequest() / SendChatMessageRequest.new instead')
  static SendChatMessageRequest create() => SendChatMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendChatMessageRequest._();
  @$core.override
  SendChatMessageRequest createEmptyInstance() => SendChatMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static SendChatMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendChatMessageRequest>(
          SendChatMessageRequest.$_createMessage);
  static SendChatMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  /// Either text ...
  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// ... or a stamp the caller may use.
  @$pb.TagNumber(3)
  $core.String get stampId => $_getSZ(2);
  @$pb.TagNumber(3)
  set stampId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStampId() => $_has(2);
  @$pb.TagNumber(3)
  void clearStampId() => $_clearField(3);
}

class SendChatMessageResponse extends $pb.GeneratedMessage {
  factory SendChatMessageResponse({
    ChatMessage? message,
  }) {
    final result = SendChatMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  SendChatMessageResponse._();

  factory SendChatMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendChatMessageResponse()..mergeFromBuffer(data, registry);
  factory SendChatMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendChatMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendChatMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendChatMessageResponse.$_createMessage)
    ..aOM<ChatMessage>(1, _omitFieldNames ? '' : 'message',
        subBuilder: ChatMessage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendChatMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendChatMessageResponse copyWith(
          void Function(SendChatMessageResponse) updates) =>
      super.copyWith((message) => updates(message as SendChatMessageResponse))
          as SendChatMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendChatMessageResponse() / SendChatMessageResponse.new instead')
  static SendChatMessageResponse create() => SendChatMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendChatMessageResponse._();
  @$core.override
  SendChatMessageResponse createEmptyInstance() => SendChatMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static SendChatMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendChatMessageResponse>(
          SendChatMessageResponse.$_createMessage);
  static SendChatMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChatMessage get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(ChatMessage value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  ChatMessage ensureMessage() => $_ensure(0);
}

class ListChatMessagesRequest extends $pb.GeneratedMessage {
  factory ListChatMessagesRequest({
    $core.String? streamId,
    $0.PageRequest? page,
  }) {
    final result = ListChatMessagesRequest._();
    if (streamId != null) result.streamId = streamId;
    if (page != null) result.page = page;
    return result;
  }

  ListChatMessagesRequest._();

  factory ListChatMessagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatMessagesRequest()..mergeFromBuffer(data, registry);
  factory ListChatMessagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatMessagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatMessagesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatMessagesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatMessagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatMessagesRequest copyWith(
          void Function(ListChatMessagesRequest) updates) =>
      super.copyWith((message) => updates(message as ListChatMessagesRequest))
          as ListChatMessagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatMessagesRequest() / ListChatMessagesRequest.new instead')
  static ListChatMessagesRequest create() => ListChatMessagesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListChatMessagesRequest._();
  @$core.override
  ListChatMessagesRequest createEmptyInstance() => ListChatMessagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChatMessagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatMessagesRequest>(
          ListChatMessagesRequest.$_createMessage);
  static ListChatMessagesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListChatMessagesResponse extends $pb.GeneratedMessage {
  factory ListChatMessagesResponse({
    $core.Iterable<ChatMessage>? messages,
    $0.PageInfo? page,
  }) {
    final result = ListChatMessagesResponse._();
    if (messages != null) result.messages.addAll(messages);
    if (page != null) result.page = page;
    return result;
  }

  ListChatMessagesResponse._();

  factory ListChatMessagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatMessagesResponse()..mergeFromBuffer(data, registry);
  factory ListChatMessagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatMessagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatMessagesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatMessagesResponse.$_createMessage)
    ..pPM<ChatMessage>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: ChatMessage.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatMessagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatMessagesResponse copyWith(
          void Function(ListChatMessagesResponse) updates) =>
      super.copyWith((message) => updates(message as ListChatMessagesResponse))
          as ListChatMessagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatMessagesResponse() / ListChatMessagesResponse.new instead')
  static ListChatMessagesResponse create() => ListChatMessagesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListChatMessagesResponse._();
  @$core.override
  ListChatMessagesResponse createEmptyInstance() =>
      ListChatMessagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChatMessagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatMessagesResponse>(
          ListChatMessagesResponse.$_createMessage);
  static ListChatMessagesResponse? _defaultInstance;

  /// Newest first.
  @$pb.TagNumber(1)
  $pb.PbList<ChatMessage> get messages => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListChatReplayRequest extends $pb.GeneratedMessage {
  factory ListChatReplayRequest({
    $core.String? streamId,
    $core.String? videoId,
    $fixnum.Int64? fromOffsetMs,
    $fixnum.Int64? toOffsetMs,
  }) {
    final result = ListChatReplayRequest._();
    if (streamId != null) result.streamId = streamId;
    if (videoId != null) result.videoId = videoId;
    if (fromOffsetMs != null) result.fromOffsetMs = fromOffsetMs;
    if (toOffsetMs != null) result.toOffsetMs = toOffsetMs;
    return result;
  }

  ListChatReplayRequest._();

  factory ListChatReplayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatReplayRequest()..mergeFromBuffer(data, registry);
  factory ListChatReplayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatReplayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatReplayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatReplayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..aInt64(3, _omitFieldNames ? '' : 'fromOffsetMs')
    ..aInt64(4, _omitFieldNames ? '' : 'toOffsetMs')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatReplayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatReplayRequest copyWith(
          void Function(ListChatReplayRequest) updates) =>
      super.copyWith((message) => updates(message as ListChatReplayRequest))
          as ListChatReplayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatReplayRequest() / ListChatReplayRequest.new instead')
  static ListChatReplayRequest create() => ListChatReplayRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListChatReplayRequest._();
  @$core.override
  ListChatReplayRequest createEmptyInstance() => ListChatReplayRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChatReplayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatReplayRequest>(
          ListChatReplayRequest.$_createMessage);
  static ListChatReplayRequest? _defaultInstance;

  /// One of the two: the stream, or its archive video (UUID or short ID).
  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get fromOffsetMs => $_getI64(2);
  @$pb.TagNumber(3)
  set fromOffsetMs($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFromOffsetMs() => $_has(2);
  @$pb.TagNumber(3)
  void clearFromOffsetMs() => $_clearField(3);

  /// Exclusive; at most 10 minutes after `from_offset_ms`.
  @$pb.TagNumber(4)
  $fixnum.Int64 get toOffsetMs => $_getI64(3);
  @$pb.TagNumber(4)
  set toOffsetMs($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasToOffsetMs() => $_has(3);
  @$pb.TagNumber(4)
  void clearToOffsetMs() => $_clearField(4);
}

class ListChatReplayResponse extends $pb.GeneratedMessage {
  factory ListChatReplayResponse({
    $core.Iterable<ChatMessage>? messages,
    $core.bool? truncated,
  }) {
    final result = ListChatReplayResponse._();
    if (messages != null) result.messages.addAll(messages);
    if (truncated != null) result.truncated = truncated;
    return result;
  }

  ListChatReplayResponse._();

  factory ListChatReplayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatReplayResponse()..mergeFromBuffer(data, registry);
  factory ListChatReplayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatReplayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatReplayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatReplayResponse.$_createMessage)
    ..pPM<ChatMessage>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: ChatMessage.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'truncated')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatReplayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatReplayResponse copyWith(
          void Function(ListChatReplayResponse) updates) =>
      super.copyWith((message) => updates(message as ListChatReplayResponse))
          as ListChatReplayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatReplayResponse() / ListChatReplayResponse.new instead')
  static ListChatReplayResponse create() => ListChatReplayResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListChatReplayResponse._();
  @$core.override
  ListChatReplayResponse createEmptyInstance() => ListChatReplayResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChatReplayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatReplayResponse>(
          ListChatReplayResponse.$_createMessage);
  static ListChatReplayResponse? _defaultInstance;

  /// Ordered by offset. At most 500; when `truncated`, ask again from the
  /// last offset.
  @$pb.TagNumber(1)
  $pb.PbList<ChatMessage> get messages => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get truncated => $_getBF(1);
  @$pb.TagNumber(2)
  set truncated($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTruncated() => $_has(1);
  @$pb.TagNumber(2)
  void clearTruncated() => $_clearField(2);
}

class DeleteChatMessageRequest extends $pb.GeneratedMessage {
  factory DeleteChatMessageRequest({
    $core.String? messageId,
  }) {
    final result = DeleteChatMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  DeleteChatMessageRequest._();

  factory DeleteChatMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChatMessageRequest()..mergeFromBuffer(data, registry);
  factory DeleteChatMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChatMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteChatMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteChatMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChatMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChatMessageRequest copyWith(
          void Function(DeleteChatMessageRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteChatMessageRequest))
          as DeleteChatMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteChatMessageRequest() / DeleteChatMessageRequest.new instead')
  static DeleteChatMessageRequest create() => DeleteChatMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteChatMessageRequest._();
  @$core.override
  DeleteChatMessageRequest createEmptyInstance() =>
      DeleteChatMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteChatMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteChatMessageRequest>(
          DeleteChatMessageRequest.$_createMessage);
  static DeleteChatMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class DeleteChatMessageResponse extends $pb.GeneratedMessage {
  factory DeleteChatMessageResponse() => DeleteChatMessageResponse._();

  DeleteChatMessageResponse._();

  factory DeleteChatMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChatMessageResponse()..mergeFromBuffer(data, registry);
  factory DeleteChatMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChatMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteChatMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteChatMessageResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChatMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChatMessageResponse copyWith(
          void Function(DeleteChatMessageResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteChatMessageResponse))
          as DeleteChatMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteChatMessageResponse() / DeleteChatMessageResponse.new instead')
  static DeleteChatMessageResponse create() => DeleteChatMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteChatMessageResponse._();
  @$core.override
  DeleteChatMessageResponse createEmptyInstance() =>
      DeleteChatMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteChatMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteChatMessageResponse>(
          DeleteChatMessageResponse.$_createMessage);
  static DeleteChatMessageResponse? _defaultInstance;
}

class PinChatMessageRequest extends $pb.GeneratedMessage {
  factory PinChatMessageRequest({
    $core.String? messageId,
  }) {
    final result = PinChatMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  PinChatMessageRequest._();

  factory PinChatMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChatMessageRequest()..mergeFromBuffer(data, registry);
  factory PinChatMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChatMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinChatMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: PinChatMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChatMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChatMessageRequest copyWith(
          void Function(PinChatMessageRequest) updates) =>
      super.copyWith((message) => updates(message as PinChatMessageRequest))
          as PinChatMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PinChatMessageRequest() / PinChatMessageRequest.new instead')
  static PinChatMessageRequest create() => PinChatMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinChatMessageRequest._();
  @$core.override
  PinChatMessageRequest createEmptyInstance() => PinChatMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static PinChatMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinChatMessageRequest>(
          PinChatMessageRequest.$_createMessage);
  static PinChatMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class PinChatMessageResponse extends $pb.GeneratedMessage {
  factory PinChatMessageResponse({
    ChatMessage? message,
  }) {
    final result = PinChatMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  PinChatMessageResponse._();

  factory PinChatMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChatMessageResponse()..mergeFromBuffer(data, registry);
  factory PinChatMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChatMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinChatMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: PinChatMessageResponse.$_createMessage)
    ..aOM<ChatMessage>(1, _omitFieldNames ? '' : 'message',
        subBuilder: ChatMessage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChatMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChatMessageResponse copyWith(
          void Function(PinChatMessageResponse) updates) =>
      super.copyWith((message) => updates(message as PinChatMessageResponse))
          as PinChatMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PinChatMessageResponse() / PinChatMessageResponse.new instead')
  static PinChatMessageResponse create() => PinChatMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinChatMessageResponse._();
  @$core.override
  PinChatMessageResponse createEmptyInstance() => PinChatMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static PinChatMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinChatMessageResponse>(
          PinChatMessageResponse.$_createMessage);
  static PinChatMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChatMessage get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(ChatMessage value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  ChatMessage ensureMessage() => $_ensure(0);
}

class UnpinChatMessageRequest extends $pb.GeneratedMessage {
  factory UnpinChatMessageRequest({
    $core.String? streamId,
  }) {
    final result = UnpinChatMessageRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  UnpinChatMessageRequest._();

  factory UnpinChatMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChatMessageRequest()..mergeFromBuffer(data, registry);
  factory UnpinChatMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChatMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinChatMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UnpinChatMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChatMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChatMessageRequest copyWith(
          void Function(UnpinChatMessageRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinChatMessageRequest))
          as UnpinChatMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinChatMessageRequest() / UnpinChatMessageRequest.new instead')
  static UnpinChatMessageRequest create() => UnpinChatMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinChatMessageRequest._();
  @$core.override
  UnpinChatMessageRequest createEmptyInstance() => UnpinChatMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinChatMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinChatMessageRequest>(
          UnpinChatMessageRequest.$_createMessage);
  static UnpinChatMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class UnpinChatMessageResponse extends $pb.GeneratedMessage {
  factory UnpinChatMessageResponse() => UnpinChatMessageResponse._();

  UnpinChatMessageResponse._();

  factory UnpinChatMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChatMessageResponse()..mergeFromBuffer(data, registry);
  factory UnpinChatMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChatMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinChatMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UnpinChatMessageResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChatMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChatMessageResponse copyWith(
          void Function(UnpinChatMessageResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinChatMessageResponse))
          as UnpinChatMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinChatMessageResponse() / UnpinChatMessageResponse.new instead')
  static UnpinChatMessageResponse create() => UnpinChatMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinChatMessageResponse._();
  @$core.override
  UnpinChatMessageResponse createEmptyInstance() =>
      UnpinChatMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinChatMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinChatMessageResponse>(
          UnpinChatMessageResponse.$_createMessage);
  static UnpinChatMessageResponse? _defaultInstance;
}

class UpdateChatSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateChatSettingsRequest({
    $core.String? streamId,
    ChatSettings? chat,
  }) {
    final result = UpdateChatSettingsRequest._();
    if (streamId != null) result.streamId = streamId;
    if (chat != null) result.chat = chat;
    return result;
  }

  UpdateChatSettingsRequest._();

  factory UpdateChatSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChatSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateChatSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChatSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChatSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateChatSettingsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<ChatSettings>(2, _omitFieldNames ? '' : 'chat',
        subBuilder: ChatSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChatSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChatSettingsRequest copyWith(
          void Function(UpdateChatSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateChatSettingsRequest))
          as UpdateChatSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChatSettingsRequest() / UpdateChatSettingsRequest.new instead')
  static UpdateChatSettingsRequest create() => UpdateChatSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateChatSettingsRequest._();
  @$core.override
  UpdateChatSettingsRequest createEmptyInstance() =>
      UpdateChatSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateChatSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChatSettingsRequest>(
          UpdateChatSettingsRequest.$_createMessage);
  static UpdateChatSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  /// The complete new settings.
  @$pb.TagNumber(2)
  ChatSettings get chat => $_getN(1);
  @$pb.TagNumber(2)
  set chat(ChatSettings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChat() => $_has(1);
  @$pb.TagNumber(2)
  void clearChat() => $_clearField(2);
  @$pb.TagNumber(2)
  ChatSettings ensureChat() => $_ensure(1);
}

class UpdateChatSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateChatSettingsResponse({
    ChatSettings? chat,
  }) {
    final result = UpdateChatSettingsResponse._();
    if (chat != null) result.chat = chat;
    return result;
  }

  UpdateChatSettingsResponse._();

  factory UpdateChatSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChatSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateChatSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChatSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChatSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateChatSettingsResponse.$_createMessage)
    ..aOM<ChatSettings>(1, _omitFieldNames ? '' : 'chat',
        subBuilder: ChatSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChatSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChatSettingsResponse copyWith(
          void Function(UpdateChatSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateChatSettingsResponse))
          as UpdateChatSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChatSettingsResponse() / UpdateChatSettingsResponse.new instead')
  static UpdateChatSettingsResponse create() => UpdateChatSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateChatSettingsResponse._();
  @$core.override
  UpdateChatSettingsResponse createEmptyInstance() =>
      UpdateChatSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateChatSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChatSettingsResponse>(
          UpdateChatSettingsResponse.$_createMessage);
  static UpdateChatSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChatSettings get chat => $_getN(0);
  @$pb.TagNumber(1)
  set chat(ChatSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChat() => $_has(0);
  @$pb.TagNumber(1)
  void clearChat() => $_clearField(1);
  @$pb.TagNumber(1)
  ChatSettings ensureChat() => $_ensure(0);
}

class GetBannedWordsRequest extends $pb.GeneratedMessage {
  factory GetBannedWordsRequest({
    $core.String? channelId,
  }) {
    final result = GetBannedWordsRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  GetBannedWordsRequest._();

  factory GetBannedWordsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBannedWordsRequest()..mergeFromBuffer(data, registry);
  factory GetBannedWordsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBannedWordsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBannedWordsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetBannedWordsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBannedWordsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBannedWordsRequest copyWith(
          void Function(GetBannedWordsRequest) updates) =>
      super.copyWith((message) => updates(message as GetBannedWordsRequest))
          as GetBannedWordsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetBannedWordsRequest() / GetBannedWordsRequest.new instead')
  static GetBannedWordsRequest create() => GetBannedWordsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetBannedWordsRequest._();
  @$core.override
  GetBannedWordsRequest createEmptyInstance() => GetBannedWordsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetBannedWordsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetBannedWordsRequest>(
          GetBannedWordsRequest.$_createMessage);
  static GetBannedWordsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class GetBannedWordsResponse extends $pb.GeneratedMessage {
  factory GetBannedWordsResponse({
    $core.Iterable<$core.String>? words,
  }) {
    final result = GetBannedWordsResponse._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  GetBannedWordsResponse._();

  factory GetBannedWordsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBannedWordsResponse()..mergeFromBuffer(data, registry);
  factory GetBannedWordsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBannedWordsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBannedWordsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetBannedWordsResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBannedWordsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBannedWordsResponse copyWith(
          void Function(GetBannedWordsResponse) updates) =>
      super.copyWith((message) => updates(message as GetBannedWordsResponse))
          as GetBannedWordsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetBannedWordsResponse() / GetBannedWordsResponse.new instead')
  static GetBannedWordsResponse create() => GetBannedWordsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetBannedWordsResponse._();
  @$core.override
  GetBannedWordsResponse createEmptyInstance() => GetBannedWordsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetBannedWordsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetBannedWordsResponse>(
          GetBannedWordsResponse.$_createMessage);
  static GetBannedWordsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get words => $_getList(0);
}

class SetBannedWordsRequest extends $pb.GeneratedMessage {
  factory SetBannedWordsRequest({
    $core.String? channelId,
    $core.Iterable<$core.String>? words,
  }) {
    final result = SetBannedWordsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (words != null) result.words.addAll(words);
    return result;
  }

  SetBannedWordsRequest._();

  factory SetBannedWordsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBannedWordsRequest()..mergeFromBuffer(data, registry);
  factory SetBannedWordsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBannedWordsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBannedWordsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetBannedWordsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..pPS(2, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBannedWordsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBannedWordsRequest copyWith(
          void Function(SetBannedWordsRequest) updates) =>
      super.copyWith((message) => updates(message as SetBannedWordsRequest))
          as SetBannedWordsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBannedWordsRequest() / SetBannedWordsRequest.new instead')
  static SetBannedWordsRequest create() => SetBannedWordsRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetBannedWordsRequest._();
  @$core.override
  SetBannedWordsRequest createEmptyInstance() => SetBannedWordsRequest._();
  @$core.pragma('dart2js:noInline')
  static SetBannedWordsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBannedWordsRequest>(
          SetBannedWordsRequest.$_createMessage);
  static SetBannedWordsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get words => $_getList(1);
}

class SetBannedWordsResponse extends $pb.GeneratedMessage {
  factory SetBannedWordsResponse({
    $core.Iterable<$core.String>? words,
  }) {
    final result = SetBannedWordsResponse._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  SetBannedWordsResponse._();

  factory SetBannedWordsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBannedWordsResponse()..mergeFromBuffer(data, registry);
  factory SetBannedWordsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBannedWordsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBannedWordsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SetBannedWordsResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBannedWordsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBannedWordsResponse copyWith(
          void Function(SetBannedWordsResponse) updates) =>
      super.copyWith((message) => updates(message as SetBannedWordsResponse))
          as SetBannedWordsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBannedWordsResponse() / SetBannedWordsResponse.new instead')
  static SetBannedWordsResponse create() => SetBannedWordsResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetBannedWordsResponse._();
  @$core.override
  SetBannedWordsResponse createEmptyInstance() => SetBannedWordsResponse._();
  @$core.pragma('dart2js:noInline')
  static SetBannedWordsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBannedWordsResponse>(
          SetBannedWordsResponse.$_createMessage);
  static SetBannedWordsResponse? _defaultInstance;

  /// As stored: trimmed, lower-cased, without duplicates.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get words => $_getList(0);
}

/// A timeout or ban on a channel.
class ChatRestriction extends $pb.GeneratedMessage {
  factory ChatRestriction({
    $0.UserSummary? user,
    $1.Timestamp? expiresAt,
    $core.String? reason,
    $0.UserSummary? moderator,
    $1.Timestamp? createdAt,
  }) {
    final result = ChatRestriction._();
    if (user != null) result.user = user;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (reason != null) result.reason = reason;
    if (moderator != null) result.moderator = moderator;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  ChatRestriction._();

  factory ChatRestriction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatRestriction()..mergeFromBuffer(data, registry);
  factory ChatRestriction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatRestriction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatRestriction',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatRestriction.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'moderator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatRestriction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatRestriction copyWith(void Function(ChatRestriction) updates) =>
      super.copyWith((message) => updates(message as ChatRestriction))
          as ChatRestriction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatRestriction() / ChatRestriction.new instead')
  static ChatRestriction create() => ChatRestriction._();
  static $pb.GeneratedMessage $_createMessage() => ChatRestriction._();
  @$core.override
  ChatRestriction createEmptyInstance() => ChatRestriction._();
  @$core.pragma('dart2js:noInline')
  static ChatRestriction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatRestriction>(
          ChatRestriction.$_createMessage);
  static ChatRestriction? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  /// Unset = banned for good.
  @$pb.TagNumber(2)
  $1.Timestamp get expiresAt => $_getN(1);
  @$pb.TagNumber(2)
  set expiresAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExpiresAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpiresAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureExpiresAt() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);

  /// Who imposed it; unset when that was the streamer (shown as the channel).
  @$pb.TagNumber(4)
  $0.UserSummary get moderator => $_getN(3);
  @$pb.TagNumber(4)
  set moderator($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasModerator() => $_has(3);
  @$pb.TagNumber(4)
  void clearModerator() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureModerator() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get createdAt => $_getN(4);
  @$pb.TagNumber(5)
  set createdAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureCreatedAt() => $_ensure(4);
}

class RestrictChatUserRequest extends $pb.GeneratedMessage {
  factory RestrictChatUserRequest({
    $core.String? channelId,
    $core.String? userId,
    $core.int? durationSeconds,
    $core.String? reason,
    $core.bool? deleteMessages,
  }) {
    final result = RestrictChatUserRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (reason != null) result.reason = reason;
    if (deleteMessages != null) result.deleteMessages = deleteMessages;
    return result;
  }

  RestrictChatUserRequest._();

  factory RestrictChatUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestrictChatUserRequest()..mergeFromBuffer(data, registry);
  factory RestrictChatUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestrictChatUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RestrictChatUserRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RestrictChatUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aI(3, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(4, _omitFieldNames ? '' : 'reason')
    ..aOB(5, _omitFieldNames ? '' : 'deleteMessages')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestrictChatUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestrictChatUserRequest copyWith(
          void Function(RestrictChatUserRequest) updates) =>
      super.copyWith((message) => updates(message as RestrictChatUserRequest))
          as RestrictChatUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RestrictChatUserRequest() / RestrictChatUserRequest.new instead')
  static RestrictChatUserRequest create() => RestrictChatUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => RestrictChatUserRequest._();
  @$core.override
  RestrictChatUserRequest createEmptyInstance() => RestrictChatUserRequest._();
  @$core.pragma('dart2js:noInline')
  static RestrictChatUserRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RestrictChatUserRequest>(
          RestrictChatUserRequest.$_createMessage);
  static RestrictChatUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// 0 = ban; otherwise a timeout of this many seconds.
  @$pb.TagNumber(3)
  $core.int get durationSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set durationSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);

  /// Shown to moderators; up to 200 characters.
  @$pb.TagNumber(4)
  $core.String get reason => $_getSZ(3);
  @$pb.TagNumber(4)
  set reason($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReason() => $_has(3);
  @$pb.TagNumber(4)
  void clearReason() => $_clearField(4);

  /// Also remove the user's messages from the channel's stream that is on air.
  @$pb.TagNumber(5)
  $core.bool get deleteMessages => $_getBF(4);
  @$pb.TagNumber(5)
  set deleteMessages($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDeleteMessages() => $_has(4);
  @$pb.TagNumber(5)
  void clearDeleteMessages() => $_clearField(5);
}

class RestrictChatUserResponse extends $pb.GeneratedMessage {
  factory RestrictChatUserResponse({
    ChatRestriction? restriction,
  }) {
    final result = RestrictChatUserResponse._();
    if (restriction != null) result.restriction = restriction;
    return result;
  }

  RestrictChatUserResponse._();

  factory RestrictChatUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestrictChatUserResponse()..mergeFromBuffer(data, registry);
  factory RestrictChatUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RestrictChatUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RestrictChatUserResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RestrictChatUserResponse.$_createMessage)
    ..aOM<ChatRestriction>(1, _omitFieldNames ? '' : 'restriction',
        subBuilder: ChatRestriction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestrictChatUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RestrictChatUserResponse copyWith(
          void Function(RestrictChatUserResponse) updates) =>
      super.copyWith((message) => updates(message as RestrictChatUserResponse))
          as RestrictChatUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RestrictChatUserResponse() / RestrictChatUserResponse.new instead')
  static RestrictChatUserResponse create() => RestrictChatUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => RestrictChatUserResponse._();
  @$core.override
  RestrictChatUserResponse createEmptyInstance() =>
      RestrictChatUserResponse._();
  @$core.pragma('dart2js:noInline')
  static RestrictChatUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RestrictChatUserResponse>(
          RestrictChatUserResponse.$_createMessage);
  static RestrictChatUserResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ChatRestriction get restriction => $_getN(0);
  @$pb.TagNumber(1)
  set restriction(ChatRestriction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRestriction() => $_has(0);
  @$pb.TagNumber(1)
  void clearRestriction() => $_clearField(1);
  @$pb.TagNumber(1)
  ChatRestriction ensureRestriction() => $_ensure(0);
}

class UnrestrictChatUserRequest extends $pb.GeneratedMessage {
  factory UnrestrictChatUserRequest({
    $core.String? channelId,
    $core.String? userId,
  }) {
    final result = UnrestrictChatUserRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    return result;
  }

  UnrestrictChatUserRequest._();

  factory UnrestrictChatUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnrestrictChatUserRequest()..mergeFromBuffer(data, registry);
  factory UnrestrictChatUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnrestrictChatUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnrestrictChatUserRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UnrestrictChatUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnrestrictChatUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnrestrictChatUserRequest copyWith(
          void Function(UnrestrictChatUserRequest) updates) =>
      super.copyWith((message) => updates(message as UnrestrictChatUserRequest))
          as UnrestrictChatUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnrestrictChatUserRequest() / UnrestrictChatUserRequest.new instead')
  static UnrestrictChatUserRequest create() => UnrestrictChatUserRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnrestrictChatUserRequest._();
  @$core.override
  UnrestrictChatUserRequest createEmptyInstance() =>
      UnrestrictChatUserRequest._();
  @$core.pragma('dart2js:noInline')
  static UnrestrictChatUserRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnrestrictChatUserRequest>(
          UnrestrictChatUserRequest.$_createMessage);
  static UnrestrictChatUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class UnrestrictChatUserResponse extends $pb.GeneratedMessage {
  factory UnrestrictChatUserResponse() => UnrestrictChatUserResponse._();

  UnrestrictChatUserResponse._();

  factory UnrestrictChatUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnrestrictChatUserResponse()..mergeFromBuffer(data, registry);
  factory UnrestrictChatUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnrestrictChatUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnrestrictChatUserResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UnrestrictChatUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnrestrictChatUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnrestrictChatUserResponse copyWith(
          void Function(UnrestrictChatUserResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UnrestrictChatUserResponse))
          as UnrestrictChatUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnrestrictChatUserResponse() / UnrestrictChatUserResponse.new instead')
  static UnrestrictChatUserResponse create() => UnrestrictChatUserResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnrestrictChatUserResponse._();
  @$core.override
  UnrestrictChatUserResponse createEmptyInstance() =>
      UnrestrictChatUserResponse._();
  @$core.pragma('dart2js:noInline')
  static UnrestrictChatUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnrestrictChatUserResponse>(
          UnrestrictChatUserResponse.$_createMessage);
  static UnrestrictChatUserResponse? _defaultInstance;
}

class ListChatRestrictionsRequest extends $pb.GeneratedMessage {
  factory ListChatRestrictionsRequest({
    $core.String? channelId,
    $0.PageRequest? page,
  }) {
    final result = ListChatRestrictionsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (page != null) result.page = page;
    return result;
  }

  ListChatRestrictionsRequest._();

  factory ListChatRestrictionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatRestrictionsRequest()..mergeFromBuffer(data, registry);
  factory ListChatRestrictionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatRestrictionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatRestrictionsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatRestrictionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatRestrictionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatRestrictionsRequest copyWith(
          void Function(ListChatRestrictionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListChatRestrictionsRequest))
          as ListChatRestrictionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatRestrictionsRequest() / ListChatRestrictionsRequest.new instead')
  static ListChatRestrictionsRequest create() =>
      ListChatRestrictionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChatRestrictionsRequest._();
  @$core.override
  ListChatRestrictionsRequest createEmptyInstance() =>
      ListChatRestrictionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChatRestrictionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatRestrictionsRequest>(
          ListChatRestrictionsRequest.$_createMessage);
  static ListChatRestrictionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListChatRestrictionsResponse extends $pb.GeneratedMessage {
  factory ListChatRestrictionsResponse({
    $core.Iterable<ChatRestriction>? restrictions,
    $0.PageInfo? page,
  }) {
    final result = ListChatRestrictionsResponse._();
    if (restrictions != null) result.restrictions.addAll(restrictions);
    if (page != null) result.page = page;
    return result;
  }

  ListChatRestrictionsResponse._();

  factory ListChatRestrictionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatRestrictionsResponse()..mergeFromBuffer(data, registry);
  factory ListChatRestrictionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChatRestrictionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChatRestrictionsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListChatRestrictionsResponse.$_createMessage)
    ..pPM<ChatRestriction>(1, _omitFieldNames ? '' : 'restrictions',
        subBuilder: ChatRestriction.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatRestrictionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChatRestrictionsResponse copyWith(
          void Function(ListChatRestrictionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListChatRestrictionsResponse))
          as ListChatRestrictionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChatRestrictionsResponse() / ListChatRestrictionsResponse.new instead')
  static ListChatRestrictionsResponse create() =>
      ListChatRestrictionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChatRestrictionsResponse._();
  @$core.override
  ListChatRestrictionsResponse createEmptyInstance() =>
      ListChatRestrictionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChatRestrictionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChatRestrictionsResponse>(
          ListChatRestrictionsResponse.$_createMessage);
  static ListChatRestrictionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ChatRestriction> get restrictions => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class AddModeratorRequest extends $pb.GeneratedMessage {
  factory AddModeratorRequest({
    $core.String? channelId,
    $core.String? userId,
  }) {
    final result = AddModeratorRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    return result;
  }

  AddModeratorRequest._();

  factory AddModeratorRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddModeratorRequest()..mergeFromBuffer(data, registry);
  factory AddModeratorRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddModeratorRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddModeratorRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: AddModeratorRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddModeratorRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddModeratorRequest copyWith(void Function(AddModeratorRequest) updates) =>
      super.copyWith((message) => updates(message as AddModeratorRequest))
          as AddModeratorRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AddModeratorRequest() / AddModeratorRequest.new instead')
  static AddModeratorRequest create() => AddModeratorRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddModeratorRequest._();
  @$core.override
  AddModeratorRequest createEmptyInstance() => AddModeratorRequest._();
  @$core.pragma('dart2js:noInline')
  static AddModeratorRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddModeratorRequest>(
          AddModeratorRequest.$_createMessage);
  static AddModeratorRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class AddModeratorResponse extends $pb.GeneratedMessage {
  factory AddModeratorResponse({
    Moderator? moderator,
  }) {
    final result = AddModeratorResponse._();
    if (moderator != null) result.moderator = moderator;
    return result;
  }

  AddModeratorResponse._();

  factory AddModeratorResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddModeratorResponse()..mergeFromBuffer(data, registry);
  factory AddModeratorResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddModeratorResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddModeratorResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: AddModeratorResponse.$_createMessage)
    ..aOM<Moderator>(1, _omitFieldNames ? '' : 'moderator',
        subBuilder: Moderator.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddModeratorResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddModeratorResponse copyWith(void Function(AddModeratorResponse) updates) =>
      super.copyWith((message) => updates(message as AddModeratorResponse))
          as AddModeratorResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddModeratorResponse() / AddModeratorResponse.new instead')
  static AddModeratorResponse create() => AddModeratorResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddModeratorResponse._();
  @$core.override
  AddModeratorResponse createEmptyInstance() => AddModeratorResponse._();
  @$core.pragma('dart2js:noInline')
  static AddModeratorResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddModeratorResponse>(
          AddModeratorResponse.$_createMessage);
  static AddModeratorResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Moderator get moderator => $_getN(0);
  @$pb.TagNumber(1)
  set moderator(Moderator value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasModerator() => $_has(0);
  @$pb.TagNumber(1)
  void clearModerator() => $_clearField(1);
  @$pb.TagNumber(1)
  Moderator ensureModerator() => $_ensure(0);
}

class RemoveModeratorRequest extends $pb.GeneratedMessage {
  factory RemoveModeratorRequest({
    $core.String? channelId,
    $core.String? userId,
  }) {
    final result = RemoveModeratorRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveModeratorRequest._();

  factory RemoveModeratorRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveModeratorRequest()..mergeFromBuffer(data, registry);
  factory RemoveModeratorRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveModeratorRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveModeratorRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RemoveModeratorRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveModeratorRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveModeratorRequest copyWith(
          void Function(RemoveModeratorRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveModeratorRequest))
          as RemoveModeratorRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveModeratorRequest() / RemoveModeratorRequest.new instead')
  static RemoveModeratorRequest create() => RemoveModeratorRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveModeratorRequest._();
  @$core.override
  RemoveModeratorRequest createEmptyInstance() => RemoveModeratorRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveModeratorRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveModeratorRequest>(
          RemoveModeratorRequest.$_createMessage);
  static RemoveModeratorRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemoveModeratorResponse extends $pb.GeneratedMessage {
  factory RemoveModeratorResponse() => RemoveModeratorResponse._();

  RemoveModeratorResponse._();

  factory RemoveModeratorResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveModeratorResponse()..mergeFromBuffer(data, registry);
  factory RemoveModeratorResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveModeratorResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveModeratorResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RemoveModeratorResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveModeratorResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveModeratorResponse copyWith(
          void Function(RemoveModeratorResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveModeratorResponse))
          as RemoveModeratorResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveModeratorResponse() / RemoveModeratorResponse.new instead')
  static RemoveModeratorResponse create() => RemoveModeratorResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveModeratorResponse._();
  @$core.override
  RemoveModeratorResponse createEmptyInstance() => RemoveModeratorResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveModeratorResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveModeratorResponse>(
          RemoveModeratorResponse.$_createMessage);
  static RemoveModeratorResponse? _defaultInstance;
}

class Moderator extends $pb.GeneratedMessage {
  factory Moderator({
    $0.UserSummary? user,
    $1.Timestamp? appointedAt,
  }) {
    final result = Moderator._();
    if (user != null) result.user = user;
    if (appointedAt != null) result.appointedAt = appointedAt;
    return result;
  }

  Moderator._();

  factory Moderator.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Moderator()..mergeFromBuffer(data, registry);
  factory Moderator.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Moderator()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Moderator',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Moderator.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'appointedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Moderator clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Moderator copyWith(void Function(Moderator) updates) =>
      super.copyWith((message) => updates(message as Moderator)) as Moderator;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Moderator() / Moderator.new instead')
  static Moderator create() => Moderator._();
  static $pb.GeneratedMessage $_createMessage() => Moderator._();
  @$core.override
  Moderator createEmptyInstance() => Moderator._();
  @$core.pragma('dart2js:noInline')
  static Moderator getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Moderator>(Moderator.$_createMessage);
  static Moderator? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get appointedAt => $_getN(1);
  @$pb.TagNumber(2)
  set appointedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAppointedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearAppointedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureAppointedAt() => $_ensure(1);
}

class ListModeratorsRequest extends $pb.GeneratedMessage {
  factory ListModeratorsRequest({
    $core.String? channelId,
  }) {
    final result = ListModeratorsRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  ListModeratorsRequest._();

  factory ListModeratorsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModeratorsRequest()..mergeFromBuffer(data, registry);
  factory ListModeratorsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModeratorsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModeratorsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListModeratorsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModeratorsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModeratorsRequest copyWith(
          void Function(ListModeratorsRequest) updates) =>
      super.copyWith((message) => updates(message as ListModeratorsRequest))
          as ListModeratorsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModeratorsRequest() / ListModeratorsRequest.new instead')
  static ListModeratorsRequest create() => ListModeratorsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListModeratorsRequest._();
  @$core.override
  ListModeratorsRequest createEmptyInstance() => ListModeratorsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListModeratorsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModeratorsRequest>(
          ListModeratorsRequest.$_createMessage);
  static ListModeratorsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class ListModeratorsResponse extends $pb.GeneratedMessage {
  factory ListModeratorsResponse({
    $core.Iterable<Moderator>? moderators,
  }) {
    final result = ListModeratorsResponse._();
    if (moderators != null) result.moderators.addAll(moderators);
    return result;
  }

  ListModeratorsResponse._();

  factory ListModeratorsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModeratorsResponse()..mergeFromBuffer(data, registry);
  factory ListModeratorsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModeratorsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModeratorsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListModeratorsResponse.$_createMessage)
    ..pPM<Moderator>(1, _omitFieldNames ? '' : 'moderators',
        subBuilder: Moderator.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModeratorsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModeratorsResponse copyWith(
          void Function(ListModeratorsResponse) updates) =>
      super.copyWith((message) => updates(message as ListModeratorsResponse))
          as ListModeratorsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModeratorsResponse() / ListModeratorsResponse.new instead')
  static ListModeratorsResponse create() => ListModeratorsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListModeratorsResponse._();
  @$core.override
  ListModeratorsResponse createEmptyInstance() => ListModeratorsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListModeratorsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModeratorsResponse>(
          ListModeratorsResponse.$_createMessage);
  static ListModeratorsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Moderator> get moderators => $_getList(0);
}

class PollOption extends $pb.GeneratedMessage {
  factory PollOption({
    $core.String? text,
    $fixnum.Int64? voteCount,
  }) {
    final result = PollOption._();
    if (text != null) result.text = text;
    if (voteCount != null) result.voteCount = voteCount;
    return result;
  }

  PollOption._();

  factory PollOption.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollOption()..mergeFromBuffer(data, registry);
  factory PollOption.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollOption()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollOption',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: PollOption.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aInt64(2, _omitFieldNames ? '' : 'voteCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollOption clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollOption copyWith(void Function(PollOption) updates) =>
      super.copyWith((message) => updates(message as PollOption)) as PollOption;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollOption() / PollOption.new instead')
  static PollOption create() => PollOption._();
  static $pb.GeneratedMessage $_createMessage() => PollOption._();
  @$core.override
  PollOption createEmptyInstance() => PollOption._();
  @$core.pragma('dart2js:noInline')
  static PollOption getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollOption>(PollOption.$_createMessage);
  static PollOption? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get voteCount => $_getI64(1);
  @$pb.TagNumber(2)
  set voteCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVoteCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearVoteCount() => $_clearField(2);
}

class Poll extends $pb.GeneratedMessage {
  factory Poll({
    $core.String? id,
    $core.String? streamId,
    $core.String? question,
    $core.Iterable<PollOption>? options,
    $fixnum.Int64? totalVotes,
    $1.Timestamp? startedAt,
    $1.Timestamp? endsAt,
    $1.Timestamp? endedAt,
    $core.int? viewerChoice,
  }) {
    final result = Poll._();
    if (id != null) result.id = id;
    if (streamId != null) result.streamId = streamId;
    if (question != null) result.question = question;
    if (options != null) result.options.addAll(options);
    if (totalVotes != null) result.totalVotes = totalVotes;
    if (startedAt != null) result.startedAt = startedAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (viewerChoice != null) result.viewerChoice = viewerChoice;
    return result;
  }

  Poll._();

  factory Poll.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromBuffer(data, registry);
  factory Poll.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Poll',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Poll.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'streamId')
    ..aOS(3, _omitFieldNames ? '' : 'question')
    ..pPM<PollOption>(4, _omitFieldNames ? '' : 'options',
        subBuilder: PollOption.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'totalVotes')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(9, _omitFieldNames ? '' : 'viewerChoice')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll copyWith(void Function(Poll) updates) =>
      super.copyWith((message) => updates(message as Poll)) as Poll;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Poll() / Poll.new instead')
  static Poll create() => Poll._();
  static $pb.GeneratedMessage $_createMessage() => Poll._();
  @$core.override
  Poll createEmptyInstance() => Poll._();
  @$core.pragma('dart2js:noInline')
  static Poll getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Poll>(Poll.$_createMessage);
  static Poll? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get streamId => $_getSZ(1);
  @$pb.TagNumber(2)
  set streamId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreamId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get question => $_getSZ(2);
  @$pb.TagNumber(3)
  set question($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasQuestion() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuestion() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<PollOption> get options => $_getList(3);

  @$pb.TagNumber(5)
  $fixnum.Int64 get totalVotes => $_getI64(4);
  @$pb.TagNumber(5)
  set totalVotes($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTotalVotes() => $_has(4);
  @$pb.TagNumber(5)
  void clearTotalVotes() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get startedAt => $_getN(5);
  @$pb.TagNumber(6)
  set startedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStartedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearStartedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureStartedAt() => $_ensure(5);

  /// When it closes (or closed) by itself.
  @$pb.TagNumber(7)
  $1.Timestamp get endsAt => $_getN(6);
  @$pb.TagNumber(7)
  set endsAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasEndsAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearEndsAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureEndsAt() => $_ensure(6);

  /// Set once closed.
  @$pb.TagNumber(8)
  $1.Timestamp get endedAt => $_getN(7);
  @$pb.TagNumber(8)
  set endedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasEndedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearEndedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureEndedAt() => $_ensure(7);

  /// The option the caller voted for, 1-based; 0 = none (always 0 in pushes).
  @$pb.TagNumber(9)
  $core.int get viewerChoice => $_getIZ(8);
  @$pb.TagNumber(9)
  set viewerChoice($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasViewerChoice() => $_has(8);
  @$pb.TagNumber(9)
  void clearViewerChoice() => $_clearField(9);
}

class CreatePollRequest extends $pb.GeneratedMessage {
  factory CreatePollRequest({
    $core.String? streamId,
    $core.String? question,
    $core.Iterable<$core.String>? options,
    $core.int? durationSeconds,
  }) {
    final result = CreatePollRequest._();
    if (streamId != null) result.streamId = streamId;
    if (question != null) result.question = question;
    if (options != null) result.options.addAll(options);
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  CreatePollRequest._();

  factory CreatePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollRequest()..mergeFromBuffer(data, registry);
  factory CreatePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePollRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreatePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'question')
    ..pPS(3, _omitFieldNames ? '' : 'options')
    ..aI(4, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollRequest copyWith(void Function(CreatePollRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePollRequest))
          as CreatePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePollRequest() / CreatePollRequest.new instead')
  static CreatePollRequest create() => CreatePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePollRequest._();
  @$core.override
  CreatePollRequest createEmptyInstance() => CreatePollRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreatePollRequest>(
          CreatePollRequest.$_createMessage);
  static CreatePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get question => $_getSZ(1);
  @$pb.TagNumber(2)
  set question($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuestion() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuestion() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get options => $_getList(2);

  @$pb.TagNumber(4)
  $core.int get durationSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set durationSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDurationSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearDurationSeconds() => $_clearField(4);
}

class CreatePollResponse extends $pb.GeneratedMessage {
  factory CreatePollResponse({
    Poll? poll,
  }) {
    final result = CreatePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  CreatePollResponse._();

  factory CreatePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollResponse()..mergeFromBuffer(data, registry);
  factory CreatePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePollResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreatePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePollResponse copyWith(void Function(CreatePollResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePollResponse))
          as CreatePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePollResponse() / CreatePollResponse.new instead')
  static CreatePollResponse create() => CreatePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePollResponse._();
  @$core.override
  CreatePollResponse createEmptyInstance() => CreatePollResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePollResponse>(
          CreatePollResponse.$_createMessage);
  static CreatePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class VotePollRequest extends $pb.GeneratedMessage {
  factory VotePollRequest({
    $core.String? pollId,
    $core.int? option,
  }) {
    final result = VotePollRequest._();
    if (pollId != null) result.pollId = pollId;
    if (option != null) result.option = option;
    return result;
  }

  VotePollRequest._();

  factory VotePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VotePollRequest()..mergeFromBuffer(data, registry);
  factory VotePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VotePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VotePollRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: VotePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aI(2, _omitFieldNames ? '' : 'option')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VotePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VotePollRequest copyWith(void Function(VotePollRequest) updates) =>
      super.copyWith((message) => updates(message as VotePollRequest))
          as VotePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VotePollRequest() / VotePollRequest.new instead')
  static VotePollRequest create() => VotePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => VotePollRequest._();
  @$core.override
  VotePollRequest createEmptyInstance() => VotePollRequest._();
  @$core.pragma('dart2js:noInline')
  static VotePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VotePollRequest>(
          VotePollRequest.$_createMessage);
  static VotePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  /// 1-based.
  @$pb.TagNumber(2)
  $core.int get option => $_getIZ(1);
  @$pb.TagNumber(2)
  set option($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOption() => $_has(1);
  @$pb.TagNumber(2)
  void clearOption() => $_clearField(2);
}

class VotePollResponse extends $pb.GeneratedMessage {
  factory VotePollResponse({
    Poll? poll,
  }) {
    final result = VotePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  VotePollResponse._();

  factory VotePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VotePollResponse()..mergeFromBuffer(data, registry);
  factory VotePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VotePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VotePollResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: VotePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VotePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VotePollResponse copyWith(void Function(VotePollResponse) updates) =>
      super.copyWith((message) => updates(message as VotePollResponse))
          as VotePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VotePollResponse() / VotePollResponse.new instead')
  static VotePollResponse create() => VotePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => VotePollResponse._();
  @$core.override
  VotePollResponse createEmptyInstance() => VotePollResponse._();
  @$core.pragma('dart2js:noInline')
  static VotePollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VotePollResponse>(
          VotePollResponse.$_createMessage);
  static VotePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class EndPollRequest extends $pb.GeneratedMessage {
  factory EndPollRequest({
    $core.String? pollId,
  }) {
    final result = EndPollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  EndPollRequest._();

  factory EndPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPollRequest()..mergeFromBuffer(data, registry);
  factory EndPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndPollRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: EndPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPollRequest copyWith(void Function(EndPollRequest) updates) =>
      super.copyWith((message) => updates(message as EndPollRequest))
          as EndPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndPollRequest() / EndPollRequest.new instead')
  static EndPollRequest create() => EndPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndPollRequest._();
  @$core.override
  EndPollRequest createEmptyInstance() => EndPollRequest._();
  @$core.pragma('dart2js:noInline')
  static EndPollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndPollRequest>(
          EndPollRequest.$_createMessage);
  static EndPollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class EndPollResponse extends $pb.GeneratedMessage {
  factory EndPollResponse({
    Poll? poll,
  }) {
    final result = EndPollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  EndPollResponse._();

  factory EndPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPollResponse()..mergeFromBuffer(data, registry);
  factory EndPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndPollResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: EndPollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPollResponse copyWith(void Function(EndPollResponse) updates) =>
      super.copyWith((message) => updates(message as EndPollResponse))
          as EndPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndPollResponse() / EndPollResponse.new instead')
  static EndPollResponse create() => EndPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndPollResponse._();
  @$core.override
  EndPollResponse createEmptyInstance() => EndPollResponse._();
  @$core.pragma('dart2js:noInline')
  static EndPollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndPollResponse>(
          EndPollResponse.$_createMessage);
  static EndPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Poll get poll => $_getN(0);
  @$pb.TagNumber(1)
  set poll(Poll value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPoll() => $_has(0);
  @$pb.TagNumber(1)
  void clearPoll() => $_clearField(1);
  @$pb.TagNumber(1)
  Poll ensurePoll() => $_ensure(0);
}

class ListPollsRequest extends $pb.GeneratedMessage {
  factory ListPollsRequest({
    $core.String? streamId,
    $0.PageRequest? page,
  }) {
    final result = ListPollsRequest._();
    if (streamId != null) result.streamId = streamId;
    if (page != null) result.page = page;
    return result;
  }

  ListPollsRequest._();

  factory ListPollsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsRequest()..mergeFromBuffer(data, registry);
  factory ListPollsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListPollsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsRequest copyWith(void Function(ListPollsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPollsRequest))
          as ListPollsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPollsRequest() / ListPollsRequest.new instead')
  static ListPollsRequest create() => ListPollsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPollsRequest._();
  @$core.override
  ListPollsRequest createEmptyInstance() => ListPollsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPollsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPollsRequest>(
          ListPollsRequest.$_createMessage);
  static ListPollsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListPollsResponse extends $pb.GeneratedMessage {
  factory ListPollsResponse({
    $core.Iterable<Poll>? polls,
    $0.PageInfo? page,
  }) {
    final result = ListPollsResponse._();
    if (polls != null) result.polls.addAll(polls);
    if (page != null) result.page = page;
    return result;
  }

  ListPollsResponse._();

  factory ListPollsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsResponse()..mergeFromBuffer(data, registry);
  factory ListPollsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListPollsResponse.$_createMessage)
    ..pPM<Poll>(1, _omitFieldNames ? '' : 'polls',
        subBuilder: Poll.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollsResponse copyWith(void Function(ListPollsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPollsResponse))
          as ListPollsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPollsResponse() / ListPollsResponse.new instead')
  static ListPollsResponse create() => ListPollsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPollsResponse._();
  @$core.override
  ListPollsResponse createEmptyInstance() => ListPollsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPollsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListPollsResponse>(
          ListPollsResponse.$_createMessage);
  static ListPollsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Poll> get polls => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// One step of the gift ladder. A gift belongs to the highest tier whose
/// `min_coins` it reaches.
class GiftTier extends $pb.GeneratedMessage {
  factory GiftTier({
    $core.int? level,
    $fixnum.Int64? minCoins,
    $core.String? color,
    $core.String? backgroundColor,
    $core.String? textColor,
    $core.Iterable<$core.String>? gradientColors,
    $core.int? maxMessageLength,
    $core.int? highlightSeconds,
  }) {
    final result = GiftTier._();
    if (level != null) result.level = level;
    if (minCoins != null) result.minCoins = minCoins;
    if (color != null) result.color = color;
    if (backgroundColor != null) result.backgroundColor = backgroundColor;
    if (textColor != null) result.textColor = textColor;
    if (gradientColors != null) result.gradientColors.addAll(gradientColors);
    if (maxMessageLength != null) result.maxMessageLength = maxMessageLength;
    if (highlightSeconds != null) result.highlightSeconds = highlightSeconds;
    return result;
  }

  GiftTier._();

  factory GiftTier.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GiftTier()..mergeFromBuffer(data, registry);
  factory GiftTier.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GiftTier()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GiftTier',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GiftTier.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'level')
    ..aInt64(2, _omitFieldNames ? '' : 'minCoins')
    ..aOS(3, _omitFieldNames ? '' : 'color')
    ..aOS(4, _omitFieldNames ? '' : 'backgroundColor')
    ..aOS(5, _omitFieldNames ? '' : 'textColor')
    ..pPS(6, _omitFieldNames ? '' : 'gradientColors')
    ..aI(7, _omitFieldNames ? '' : 'maxMessageLength')
    ..aI(8, _omitFieldNames ? '' : 'highlightSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GiftTier clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GiftTier copyWith(void Function(GiftTier) updates) =>
      super.copyWith((message) => updates(message as GiftTier)) as GiftTier;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GiftTier() / GiftTier.new instead')
  static GiftTier create() => GiftTier._();
  static $pb.GeneratedMessage $_createMessage() => GiftTier._();
  @$core.override
  GiftTier createEmptyInstance() => GiftTier._();
  @$core.pragma('dart2js:noInline')
  static GiftTier getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GiftTier>(GiftTier.$_createMessage);
  static GiftTier? _defaultInstance;

  /// 1 (smallest) to 12.
  @$pb.TagNumber(1)
  $core.int get level => $_getIZ(0);
  @$pb.TagNumber(1)
  set level($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLevel() => $_has(0);
  @$pb.TagNumber(1)
  void clearLevel() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get minCoins => $_getI64(1);
  @$pb.TagNumber(2)
  set minCoins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMinCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearMinCoins() => $_clearField(2);

  /// Name of the colour: "blue", "cyan", "light-green", "yellow", "orange",
  /// "magenta", "red", "black", "rainbow".
  @$pb.TagNumber(3)
  $core.String get color => $_getSZ(2);
  @$pb.TagNumber(3)
  set color($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);

  /// Colours to draw the highlighted message with (#rrggbb). The rainbow
  /// tier is a gradient through `gradient_colors`.
  @$pb.TagNumber(4)
  $core.String get backgroundColor => $_getSZ(3);
  @$pb.TagNumber(4)
  set backgroundColor($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBackgroundColor() => $_has(3);
  @$pb.TagNumber(4)
  void clearBackgroundColor() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get textColor => $_getSZ(4);
  @$pb.TagNumber(5)
  set textColor($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTextColor() => $_has(4);
  @$pb.TagNumber(5)
  void clearTextColor() => $_clearField(5);

  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get gradientColors => $_getList(5);

  /// Longest message a gift of this tier may carry (0 = none).
  @$pb.TagNumber(7)
  $core.int get maxMessageLength => $_getIZ(6);
  @$pb.TagNumber(7)
  set maxMessageLength($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMaxMessageLength() => $_has(6);
  @$pb.TagNumber(7)
  void clearMaxMessageLength() => $_clearField(7);

  /// How long the message stays highlighted above the chat.
  @$pb.TagNumber(8)
  $core.int get highlightSeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set highlightSeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasHighlightSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearHighlightSeconds() => $_clearField(8);
}

class GetGiftTiersRequest extends $pb.GeneratedMessage {
  factory GetGiftTiersRequest() => GetGiftTiersRequest._();

  GetGiftTiersRequest._();

  factory GetGiftTiersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGiftTiersRequest()..mergeFromBuffer(data, registry);
  factory GetGiftTiersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGiftTiersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGiftTiersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetGiftTiersRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGiftTiersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGiftTiersRequest copyWith(void Function(GetGiftTiersRequest) updates) =>
      super.copyWith((message) => updates(message as GetGiftTiersRequest))
          as GetGiftTiersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetGiftTiersRequest() / GetGiftTiersRequest.new instead')
  static GetGiftTiersRequest create() => GetGiftTiersRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetGiftTiersRequest._();
  @$core.override
  GetGiftTiersRequest createEmptyInstance() => GetGiftTiersRequest._();
  @$core.pragma('dart2js:noInline')
  static GetGiftTiersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGiftTiersRequest>(
          GetGiftTiersRequest.$_createMessage);
  static GetGiftTiersRequest? _defaultInstance;
}

class GetGiftTiersResponse extends $pb.GeneratedMessage {
  factory GetGiftTiersResponse({
    $core.Iterable<GiftTier>? tiers,
    $fixnum.Int64? minCoins,
    $fixnum.Int64? maxCoins,
    $core.int? platformFeePercent,
  }) {
    final result = GetGiftTiersResponse._();
    if (tiers != null) result.tiers.addAll(tiers);
    if (minCoins != null) result.minCoins = minCoins;
    if (maxCoins != null) result.maxCoins = maxCoins;
    if (platformFeePercent != null)
      result.platformFeePercent = platformFeePercent;
    return result;
  }

  GetGiftTiersResponse._();

  factory GetGiftTiersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGiftTiersResponse()..mergeFromBuffer(data, registry);
  factory GetGiftTiersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGiftTiersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGiftTiersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetGiftTiersResponse.$_createMessage)
    ..pPM<GiftTier>(1, _omitFieldNames ? '' : 'tiers',
        subBuilder: GiftTier.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'minCoins')
    ..aInt64(3, _omitFieldNames ? '' : 'maxCoins')
    ..aI(4, _omitFieldNames ? '' : 'platformFeePercent')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGiftTiersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGiftTiersResponse copyWith(void Function(GetGiftTiersResponse) updates) =>
      super.copyWith((message) => updates(message as GetGiftTiersResponse))
          as GetGiftTiersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetGiftTiersResponse() / GetGiftTiersResponse.new instead')
  static GetGiftTiersResponse create() => GetGiftTiersResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetGiftTiersResponse._();
  @$core.override
  GetGiftTiersResponse createEmptyInstance() => GetGiftTiersResponse._();
  @$core.pragma('dart2js:noInline')
  static GetGiftTiersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGiftTiersResponse>(
          GetGiftTiersResponse.$_createMessage);
  static GetGiftTiersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<GiftTier> get tiers => $_getList(0);

  /// Smallest and largest gift, in coins.
  @$pb.TagNumber(2)
  $fixnum.Int64 get minCoins => $_getI64(1);
  @$pb.TagNumber(2)
  set minCoins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMinCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearMinCoins() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get maxCoins => $_getI64(2);
  @$pb.TagNumber(3)
  set maxCoins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxCoins() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxCoins() => $_clearField(3);

  /// Share of a gift the platform keeps, in percent.
  @$pb.TagNumber(4)
  $core.int get platformFeePercent => $_getIZ(3);
  @$pb.TagNumber(4)
  set platformFeePercent($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlatformFeePercent() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlatformFeePercent() => $_clearField(4);
}

class Gift extends $pb.GeneratedMessage {
  factory Gift({
    $core.String? id,
    $core.String? streamId,
    $core.String? streamTitle,
    $0.ChannelSummary? channel,
    $0.UserSummary? sender,
    $fixnum.Int64? coins,
    $core.int? tier,
    $core.String? message,
    $1.Timestamp? createdAt,
    $fixnum.Int64? offsetMs,
    $fixnum.Int64? netCoins,
  }) {
    final result = Gift._();
    if (id != null) result.id = id;
    if (streamId != null) result.streamId = streamId;
    if (streamTitle != null) result.streamTitle = streamTitle;
    if (channel != null) result.channel = channel;
    if (sender != null) result.sender = sender;
    if (coins != null) result.coins = coins;
    if (tier != null) result.tier = tier;
    if (message != null) result.message = message;
    if (createdAt != null) result.createdAt = createdAt;
    if (offsetMs != null) result.offsetMs = offsetMs;
    if (netCoins != null) result.netCoins = netCoins;
    return result;
  }

  Gift._();

  factory Gift.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Gift()..mergeFromBuffer(data, registry);
  factory Gift.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Gift()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Gift',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Gift.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'streamId')
    ..aOS(3, _omitFieldNames ? '' : 'streamTitle')
    ..aOM<$0.ChannelSummary>(4, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'sender',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aInt64(6, _omitFieldNames ? '' : 'coins')
    ..aI(7, _omitFieldNames ? '' : 'tier')
    ..aOS(8, _omitFieldNames ? '' : 'message')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(10, _omitFieldNames ? '' : 'offsetMs')
    ..aInt64(11, _omitFieldNames ? '' : 'netCoins')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Gift clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Gift copyWith(void Function(Gift) updates) =>
      super.copyWith((message) => updates(message as Gift)) as Gift;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Gift() / Gift.new instead')
  static Gift create() => Gift._();
  static $pb.GeneratedMessage $_createMessage() => Gift._();
  @$core.override
  Gift createEmptyInstance() => Gift._();
  @$core.pragma('dart2js:noInline')
  static Gift getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Gift>(Gift.$_createMessage);
  static Gift? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get streamId => $_getSZ(1);
  @$pb.TagNumber(2)
  set streamId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreamId() => $_clearField(2);

  /// Title of the stream; empty once the stream was deleted.
  @$pb.TagNumber(3)
  $core.String get streamTitle => $_getSZ(2);
  @$pb.TagNumber(3)
  set streamTitle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStreamTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearStreamTitle() => $_clearField(3);

  /// The channel that received it.
  @$pb.TagNumber(4)
  $0.ChannelSummary get channel => $_getN(3);
  @$pb.TagNumber(4)
  set channel($0.ChannelSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasChannel() => $_has(3);
  @$pb.TagNumber(4)
  void clearChannel() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.ChannelSummary ensureChannel() => $_ensure(3);

  /// Unset when the sender's account was deleted.
  @$pb.TagNumber(5)
  $0.UserSummary get sender => $_getN(4);
  @$pb.TagNumber(5)
  set sender($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSender() => $_has(4);
  @$pb.TagNumber(5)
  void clearSender() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureSender() => $_ensure(4);

  @$pb.TagNumber(6)
  $fixnum.Int64 get coins => $_getI64(5);
  @$pb.TagNumber(6)
  set coins($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCoins() => $_has(5);
  @$pb.TagNumber(6)
  void clearCoins() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get tier => $_getIZ(6);
  @$pb.TagNumber(7)
  set tier($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTier() => $_has(6);
  @$pb.TagNumber(7)
  void clearTier() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get message => $_getSZ(7);
  @$pb.TagNumber(8)
  set message($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMessage() => $_has(7);
  @$pb.TagNumber(8)
  void clearMessage() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get createdAt => $_getN(8);
  @$pb.TagNumber(9)
  set createdAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureCreatedAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $fixnum.Int64 get offsetMs => $_getI64(9);
  @$pb.TagNumber(10)
  set offsetMs($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasOffsetMs() => $_has(9);
  @$pb.TagNumber(10)
  void clearOffsetMs() => $_clearField(10);

  /// What reached the streamer's earnings; only set for the streamer.
  @$pb.TagNumber(11)
  $fixnum.Int64 get netCoins => $_getI64(10);
  @$pb.TagNumber(11)
  set netCoins($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasNetCoins() => $_has(10);
  @$pb.TagNumber(11)
  void clearNetCoins() => $_clearField(11);
}

class SendGiftRequest extends $pb.GeneratedMessage {
  factory SendGiftRequest({
    $core.String? streamId,
    $fixnum.Int64? coins,
    $core.String? message,
    $core.String? idempotencyKey,
  }) {
    final result = SendGiftRequest._();
    if (streamId != null) result.streamId = streamId;
    if (coins != null) result.coins = coins;
    if (message != null) result.message = message;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  SendGiftRequest._();

  factory SendGiftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendGiftRequest()..mergeFromBuffer(data, registry);
  factory SendGiftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendGiftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendGiftRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendGiftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aInt64(2, _omitFieldNames ? '' : 'coins')
    ..aOS(3, _omitFieldNames ? '' : 'message')
    ..aOS(4, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendGiftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendGiftRequest copyWith(void Function(SendGiftRequest) updates) =>
      super.copyWith((message) => updates(message as SendGiftRequest))
          as SendGiftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SendGiftRequest() / SendGiftRequest.new instead')
  static SendGiftRequest create() => SendGiftRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendGiftRequest._();
  @$core.override
  SendGiftRequest createEmptyInstance() => SendGiftRequest._();
  @$core.pragma('dart2js:noInline')
  static SendGiftRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SendGiftRequest>(
          SendGiftRequest.$_createMessage);
  static SendGiftRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get coins => $_getI64(1);
  @$pb.TagNumber(2)
  set coins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearCoins() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get message => $_getSZ(2);
  @$pb.TagNumber(3)
  set message($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMessage() => $_has(2);
  @$pb.TagNumber(3)
  void clearMessage() => $_clearField(3);

  /// Chosen by the client per gift attempt (8-64 characters of
  /// letters, digits, '-' and '_').
  @$pb.TagNumber(4)
  $core.String get idempotencyKey => $_getSZ(3);
  @$pb.TagNumber(4)
  set idempotencyKey($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIdempotencyKey() => $_has(3);
  @$pb.TagNumber(4)
  void clearIdempotencyKey() => $_clearField(4);
}

class SendGiftResponse extends $pb.GeneratedMessage {
  factory SendGiftResponse({
    Gift? gift,
    ChatMessage? message,
    $fixnum.Int64? balance,
  }) {
    final result = SendGiftResponse._();
    if (gift != null) result.gift = gift;
    if (message != null) result.message = message;
    if (balance != null) result.balance = balance;
    return result;
  }

  SendGiftResponse._();

  factory SendGiftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendGiftResponse()..mergeFromBuffer(data, registry);
  factory SendGiftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendGiftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendGiftResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendGiftResponse.$_createMessage)
    ..aOM<Gift>(1, _omitFieldNames ? '' : 'gift',
        subBuilder: Gift.$_createMessage)
    ..aOM<ChatMessage>(2, _omitFieldNames ? '' : 'message',
        subBuilder: ChatMessage.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'balance')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendGiftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendGiftResponse copyWith(void Function(SendGiftResponse) updates) =>
      super.copyWith((message) => updates(message as SendGiftResponse))
          as SendGiftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SendGiftResponse() / SendGiftResponse.new instead')
  static SendGiftResponse create() => SendGiftResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendGiftResponse._();
  @$core.override
  SendGiftResponse createEmptyInstance() => SendGiftResponse._();
  @$core.pragma('dart2js:noInline')
  static SendGiftResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SendGiftResponse>(
          SendGiftResponse.$_createMessage);
  static SendGiftResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Gift get gift => $_getN(0);
  @$pb.TagNumber(1)
  set gift(Gift value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasGift() => $_has(0);
  @$pb.TagNumber(1)
  void clearGift() => $_clearField(1);
  @$pb.TagNumber(1)
  Gift ensureGift() => $_ensure(0);

  /// The chat line the gift produced; unset when a moderator has removed it.
  @$pb.TagNumber(2)
  ChatMessage get message => $_getN(1);
  @$pb.TagNumber(2)
  set message(ChatMessage value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);
  @$pb.TagNumber(2)
  ChatMessage ensureMessage() => $_ensure(1);

  /// The caller's coins after the gift.
  @$pb.TagNumber(3)
  $fixnum.Int64 get balance => $_getI64(2);
  @$pb.TagNumber(3)
  set balance($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBalance() => $_has(2);
  @$pb.TagNumber(3)
  void clearBalance() => $_clearField(3);
}

class ListSentGiftsRequest extends $pb.GeneratedMessage {
  factory ListSentGiftsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSentGiftsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSentGiftsRequest._();

  factory ListSentGiftsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSentGiftsRequest()..mergeFromBuffer(data, registry);
  factory ListSentGiftsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSentGiftsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSentGiftsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListSentGiftsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSentGiftsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSentGiftsRequest copyWith(void Function(ListSentGiftsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSentGiftsRequest))
          as ListSentGiftsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSentGiftsRequest() / ListSentGiftsRequest.new instead')
  static ListSentGiftsRequest create() => ListSentGiftsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSentGiftsRequest._();
  @$core.override
  ListSentGiftsRequest createEmptyInstance() => ListSentGiftsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSentGiftsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSentGiftsRequest>(
          ListSentGiftsRequest.$_createMessage);
  static ListSentGiftsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListSentGiftsResponse extends $pb.GeneratedMessage {
  factory ListSentGiftsResponse({
    $core.Iterable<Gift>? gifts,
    $0.PageInfo? page,
  }) {
    final result = ListSentGiftsResponse._();
    if (gifts != null) result.gifts.addAll(gifts);
    if (page != null) result.page = page;
    return result;
  }

  ListSentGiftsResponse._();

  factory ListSentGiftsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSentGiftsResponse()..mergeFromBuffer(data, registry);
  factory ListSentGiftsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSentGiftsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSentGiftsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListSentGiftsResponse.$_createMessage)
    ..pPM<Gift>(1, _omitFieldNames ? '' : 'gifts',
        subBuilder: Gift.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSentGiftsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSentGiftsResponse copyWith(
          void Function(ListSentGiftsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSentGiftsResponse))
          as ListSentGiftsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSentGiftsResponse() / ListSentGiftsResponse.new instead')
  static ListSentGiftsResponse create() => ListSentGiftsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSentGiftsResponse._();
  @$core.override
  ListSentGiftsResponse createEmptyInstance() => ListSentGiftsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSentGiftsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSentGiftsResponse>(
          ListSentGiftsResponse.$_createMessage);
  static ListSentGiftsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Gift> get gifts => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListReceivedGiftsRequest extends $pb.GeneratedMessage {
  factory ListReceivedGiftsRequest({
    $core.String? channelId,
    $core.String? streamId,
    $0.PageRequest? page,
  }) {
    final result = ListReceivedGiftsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (streamId != null) result.streamId = streamId;
    if (page != null) result.page = page;
    return result;
  }

  ListReceivedGiftsRequest._();

  factory ListReceivedGiftsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedGiftsRequest()..mergeFromBuffer(data, registry);
  factory ListReceivedGiftsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedGiftsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReceivedGiftsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListReceivedGiftsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'streamId')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedGiftsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedGiftsRequest copyWith(
          void Function(ListReceivedGiftsRequest) updates) =>
      super.copyWith((message) => updates(message as ListReceivedGiftsRequest))
          as ListReceivedGiftsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReceivedGiftsRequest() / ListReceivedGiftsRequest.new instead')
  static ListReceivedGiftsRequest create() => ListReceivedGiftsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListReceivedGiftsRequest._();
  @$core.override
  ListReceivedGiftsRequest createEmptyInstance() =>
      ListReceivedGiftsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListReceivedGiftsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReceivedGiftsRequest>(
          ListReceivedGiftsRequest.$_createMessage);
  static ListReceivedGiftsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// Only gifts of this stream; empty = all.
  @$pb.TagNumber(2)
  $core.String get streamId => $_getSZ(1);
  @$pb.TagNumber(2)
  set streamId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreamId() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreamId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListReceivedGiftsResponse extends $pb.GeneratedMessage {
  factory ListReceivedGiftsResponse({
    $core.Iterable<Gift>? gifts,
    $0.PageInfo? page,
    $fixnum.Int64? totalCoins,
    $fixnum.Int64? totalNetCoins,
  }) {
    final result = ListReceivedGiftsResponse._();
    if (gifts != null) result.gifts.addAll(gifts);
    if (page != null) result.page = page;
    if (totalCoins != null) result.totalCoins = totalCoins;
    if (totalNetCoins != null) result.totalNetCoins = totalNetCoins;
    return result;
  }

  ListReceivedGiftsResponse._();

  factory ListReceivedGiftsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedGiftsResponse()..mergeFromBuffer(data, registry);
  factory ListReceivedGiftsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedGiftsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReceivedGiftsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListReceivedGiftsResponse.$_createMessage)
    ..pPM<Gift>(1, _omitFieldNames ? '' : 'gifts',
        subBuilder: Gift.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'totalCoins')
    ..aInt64(4, _omitFieldNames ? '' : 'totalNetCoins')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedGiftsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedGiftsResponse copyWith(
          void Function(ListReceivedGiftsResponse) updates) =>
      super.copyWith((message) => updates(message as ListReceivedGiftsResponse))
          as ListReceivedGiftsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReceivedGiftsResponse() / ListReceivedGiftsResponse.new instead')
  static ListReceivedGiftsResponse create() => ListReceivedGiftsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListReceivedGiftsResponse._();
  @$core.override
  ListReceivedGiftsResponse createEmptyInstance() =>
      ListReceivedGiftsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListReceivedGiftsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReceivedGiftsResponse>(
          ListReceivedGiftsResponse.$_createMessage);
  static ListReceivedGiftsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Gift> get gifts => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);

  /// Totals over everything the request matches.
  @$pb.TagNumber(3)
  $fixnum.Int64 get totalCoins => $_getI64(2);
  @$pb.TagNumber(3)
  set totalCoins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotalCoins() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotalCoins() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get totalNetCoins => $_getI64(3);
  @$pb.TagNumber(4)
  set totalNetCoins($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTotalNetCoins() => $_has(3);
  @$pb.TagNumber(4)
  void clearTotalNetCoins() => $_clearField(4);
}

class Supporter extends $pb.GeneratedMessage {
  factory Supporter({
    $0.UserSummary? user,
    $fixnum.Int64? coins,
    $fixnum.Int64? giftCount,
  }) {
    final result = Supporter._();
    if (user != null) result.user = user;
    if (coins != null) result.coins = coins;
    if (giftCount != null) result.giftCount = giftCount;
    return result;
  }

  Supporter._();

  factory Supporter.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Supporter()..mergeFromBuffer(data, registry);
  factory Supporter.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Supporter()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Supporter',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Supporter.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'coins')
    ..aInt64(3, _omitFieldNames ? '' : 'giftCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Supporter clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Supporter copyWith(void Function(Supporter) updates) =>
      super.copyWith((message) => updates(message as Supporter)) as Supporter;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Supporter() / Supporter.new instead')
  static Supporter create() => Supporter._();
  static $pb.GeneratedMessage $_createMessage() => Supporter._();
  @$core.override
  Supporter createEmptyInstance() => Supporter._();
  @$core.pragma('dart2js:noInline')
  static Supporter getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Supporter>(Supporter.$_createMessage);
  static Supporter? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get coins => $_getI64(1);
  @$pb.TagNumber(2)
  set coins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearCoins() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get giftCount => $_getI64(2);
  @$pb.TagNumber(3)
  set giftCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasGiftCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearGiftCount() => $_clearField(3);
}

class ListTopSupportersRequest extends $pb.GeneratedMessage {
  factory ListTopSupportersRequest({
    $core.String? streamId,
    $core.int? limit,
  }) {
    final result = ListTopSupportersRequest._();
    if (streamId != null) result.streamId = streamId;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListTopSupportersRequest._();

  factory ListTopSupportersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTopSupportersRequest()..mergeFromBuffer(data, registry);
  factory ListTopSupportersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTopSupportersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTopSupportersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListTopSupportersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTopSupportersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTopSupportersRequest copyWith(
          void Function(ListTopSupportersRequest) updates) =>
      super.copyWith((message) => updates(message as ListTopSupportersRequest))
          as ListTopSupportersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTopSupportersRequest() / ListTopSupportersRequest.new instead')
  static ListTopSupportersRequest create() => ListTopSupportersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListTopSupportersRequest._();
  @$core.override
  ListTopSupportersRequest createEmptyInstance() =>
      ListTopSupportersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTopSupportersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTopSupportersRequest>(
          ListTopSupportersRequest.$_createMessage);
  static ListTopSupportersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  /// At most 50; 0 = 10.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListTopSupportersResponse extends $pb.GeneratedMessage {
  factory ListTopSupportersResponse({
    $core.Iterable<Supporter>? supporters,
  }) {
    final result = ListTopSupportersResponse._();
    if (supporters != null) result.supporters.addAll(supporters);
    return result;
  }

  ListTopSupportersResponse._();

  factory ListTopSupportersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTopSupportersResponse()..mergeFromBuffer(data, registry);
  factory ListTopSupportersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTopSupportersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTopSupportersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListTopSupportersResponse.$_createMessage)
    ..pPM<Supporter>(1, _omitFieldNames ? '' : 'supporters',
        subBuilder: Supporter.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTopSupportersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTopSupportersResponse copyWith(
          void Function(ListTopSupportersResponse) updates) =>
      super.copyWith((message) => updates(message as ListTopSupportersResponse))
          as ListTopSupportersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTopSupportersResponse() / ListTopSupportersResponse.new instead')
  static ListTopSupportersResponse create() => ListTopSupportersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTopSupportersResponse._();
  @$core.override
  ListTopSupportersResponse createEmptyInstance() =>
      ListTopSupportersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTopSupportersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTopSupportersResponse>(
          ListTopSupportersResponse.$_createMessage);
  static ListTopSupportersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Supporter> get supporters => $_getList(0);
}

class Clip extends $pb.GeneratedMessage {
  factory Clip({
    $core.String? id,
    $core.String? shortId,
    $core.String? title,
    $0.UserSummary? creator,
    $0.ChannelSummary? channel,
    $core.String? streamId,
    $core.String? videoId,
    $core.String? sourceTitle,
    $core.double? startSeconds,
    $core.double? durationSeconds,
    ClipStatus? status,
    $2.VideoInfo? playback,
    $0.Image? thumbnail,
    $0.Visibility? visibility,
    $fixnum.Int64? likeCount,
    $1.Timestamp? createdAt,
    $core.bool? canDelete,
    $core.String? assetId,
  }) {
    final result = Clip._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (title != null) result.title = title;
    if (creator != null) result.creator = creator;
    if (channel != null) result.channel = channel;
    if (streamId != null) result.streamId = streamId;
    if (videoId != null) result.videoId = videoId;
    if (sourceTitle != null) result.sourceTitle = sourceTitle;
    if (startSeconds != null) result.startSeconds = startSeconds;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (status != null) result.status = status;
    if (playback != null) result.playback = playback;
    if (thumbnail != null) result.thumbnail = thumbnail;
    if (visibility != null) result.visibility = visibility;
    if (likeCount != null) result.likeCount = likeCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (canDelete != null) result.canDelete = canDelete;
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  Clip._();

  factory Clip.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Clip()..mergeFromBuffer(data, registry);
  factory Clip.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Clip()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Clip',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Clip.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'creator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.ChannelSummary>(5, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'streamId')
    ..aOS(7, _omitFieldNames ? '' : 'videoId')
    ..aOS(8, _omitFieldNames ? '' : 'sourceTitle')
    ..aD(9, _omitFieldNames ? '' : 'startSeconds')
    ..aD(10, _omitFieldNames ? '' : 'durationSeconds')
    ..aE<ClipStatus>(11, _omitFieldNames ? '' : 'status',
        enumValues: ClipStatus.values)
    ..aOM<$2.VideoInfo>(12, _omitFieldNames ? '' : 'playback',
        subBuilder: $2.VideoInfo.$_createMessage)
    ..aOM<$0.Image>(13, _omitFieldNames ? '' : 'thumbnail',
        subBuilder: $0.Image.$_createMessage)
    ..aE<$0.Visibility>(14, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aInt64(15, _omitFieldNames ? '' : 'likeCount')
    ..aOM<$1.Timestamp>(16, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(17, _omitFieldNames ? '' : 'canDelete')
    ..aOS(18, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Clip clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Clip copyWith(void Function(Clip) updates) =>
      super.copyWith((message) => updates(message as Clip)) as Clip;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Clip() / Clip.new instead')
  static Clip create() => Clip._();
  static $pb.GeneratedMessage $_createMessage() => Clip._();
  @$core.override
  Clip createEmptyInstance() => Clip._();
  @$core.pragma('dart2js:noInline')
  static Clip getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Clip>(Clip.$_createMessage);
  static Clip? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get shortId => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortId() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// Who cut it.
  @$pb.TagNumber(4)
  $0.UserSummary get creator => $_getN(3);
  @$pb.TagNumber(4)
  set creator($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCreator() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreator() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureCreator() => $_ensure(3);

  /// The channel it was cut from.
  @$pb.TagNumber(5)
  $0.ChannelSummary get channel => $_getN(4);
  @$pb.TagNumber(5)
  set channel($0.ChannelSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasChannel() => $_has(4);
  @$pb.TagNumber(5)
  void clearChannel() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.ChannelSummary ensureChannel() => $_ensure(4);

  /// What it was cut from: a stream (short ID), a video (short ID), or
  /// both once a stream has its archive.
  @$pb.TagNumber(6)
  $core.String get streamId => $_getSZ(5);
  @$pb.TagNumber(6)
  set streamId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasStreamId() => $_has(5);
  @$pb.TagNumber(6)
  void clearStreamId() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get videoId => $_getSZ(6);
  @$pb.TagNumber(7)
  set videoId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasVideoId() => $_has(6);
  @$pb.TagNumber(7)
  void clearVideoId() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get sourceTitle => $_getSZ(7);
  @$pb.TagNumber(8)
  set sourceTitle($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSourceTitle() => $_has(7);
  @$pb.TagNumber(8)
  void clearSourceTitle() => $_clearField(8);

  /// Where the clip starts in its source, and how long it is.
  @$pb.TagNumber(9)
  $core.double get startSeconds => $_getN(8);
  @$pb.TagNumber(9)
  set startSeconds($core.double value) => $_setDouble(8, value);
  @$pb.TagNumber(9)
  $core.bool hasStartSeconds() => $_has(8);
  @$pb.TagNumber(9)
  void clearStartSeconds() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.double get durationSeconds => $_getN(9);
  @$pb.TagNumber(10)
  set durationSeconds($core.double value) => $_setDouble(9, value);
  @$pb.TagNumber(10)
  $core.bool hasDurationSeconds() => $_has(9);
  @$pb.TagNumber(10)
  void clearDurationSeconds() => $_clearField(10);

  @$pb.TagNumber(11)
  ClipStatus get status => $_getN(10);
  @$pb.TagNumber(11)
  set status(ClipStatus value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStatus() => $_has(10);
  @$pb.TagNumber(11)
  void clearStatus() => $_clearField(11);

  /// Set once READY.
  @$pb.TagNumber(12)
  $2.VideoInfo get playback => $_getN(11);
  @$pb.TagNumber(12)
  set playback($2.VideoInfo value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasPlayback() => $_has(11);
  @$pb.TagNumber(12)
  void clearPlayback() => $_clearField(12);
  @$pb.TagNumber(12)
  $2.VideoInfo ensurePlayback() => $_ensure(11);

  @$pb.TagNumber(13)
  $0.Image get thumbnail => $_getN(12);
  @$pb.TagNumber(13)
  set thumbnail($0.Image value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasThumbnail() => $_has(12);
  @$pb.TagNumber(13)
  void clearThumbnail() => $_clearField(13);
  @$pb.TagNumber(13)
  $0.Image ensureThumbnail() => $_ensure(12);

  /// The source's visibility: who can see the clip.
  @$pb.TagNumber(14)
  $0.Visibility get visibility => $_getN(13);
  @$pb.TagNumber(14)
  set visibility($0.Visibility value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasVisibility() => $_has(13);
  @$pb.TagNumber(14)
  void clearVisibility() => $_clearField(14);

  @$pb.TagNumber(15)
  $fixnum.Int64 get likeCount => $_getI64(14);
  @$pb.TagNumber(15)
  set likeCount($fixnum.Int64 value) => $_setInt64(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLikeCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearLikeCount() => $_clearField(15);

  @$pb.TagNumber(16)
  $1.Timestamp get createdAt => $_getN(15);
  @$pb.TagNumber(16)
  set createdAt($1.Timestamp value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasCreatedAt() => $_has(15);
  @$pb.TagNumber(16)
  void clearCreatedAt() => $_clearField(16);
  @$pb.TagNumber(16)
  $1.Timestamp ensureCreatedAt() => $_ensure(15);

  /// Whether the caller may delete it.
  @$pb.TagNumber(17)
  $core.bool get canDelete => $_getBF(16);
  @$pb.TagNumber(17)
  set canDelete($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasCanDelete() => $_has(16);
  @$pb.TagNumber(17)
  void clearCanDelete() => $_clearField(17);

  /// The clip's media asset (a video), for its creator once it is READY:
  /// what `tokuly.shorts.v1.CreateShortRequest.asset_id` takes to post the
  /// clip as a short (with `source` naming the clip). Empty for everyone
  /// else and before then.
  @$pb.TagNumber(18)
  $core.String get assetId => $_getSZ(17);
  @$pb.TagNumber(18)
  set assetId($core.String value) => $_setString(17, value);
  @$pb.TagNumber(18)
  $core.bool hasAssetId() => $_has(17);
  @$pb.TagNumber(18)
  void clearAssetId() => $_clearField(18);
}

class CreateClipRequest extends $pb.GeneratedMessage {
  factory CreateClipRequest({
    $core.String? streamId,
    $core.String? videoId,
    $core.String? title,
    $core.double? startSeconds,
    $core.double? durationSeconds,
  }) {
    final result = CreateClipRequest._();
    if (streamId != null) result.streamId = streamId;
    if (videoId != null) result.videoId = videoId;
    if (title != null) result.title = title;
    if (startSeconds != null) result.startSeconds = startSeconds;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  CreateClipRequest._();

  factory CreateClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateClipRequest()..mergeFromBuffer(data, registry);
  factory CreateClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateClipRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aD(4, _omitFieldNames ? '' : 'startSeconds')
    ..aD(5, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateClipRequest copyWith(void Function(CreateClipRequest) updates) =>
      super.copyWith((message) => updates(message as CreateClipRequest))
          as CreateClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateClipRequest() / CreateClipRequest.new instead')
  static CreateClipRequest create() => CreateClipRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateClipRequest._();
  @$core.override
  CreateClipRequest createEmptyInstance() => CreateClipRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateClipRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateClipRequest>(
          CreateClipRequest.$_createMessage);
  static CreateClipRequest? _defaultInstance;

  /// One of the two (UUID or short ID).
  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);

  /// 1-64 characters.
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// For a stream: seconds on its media timeline (as `offset_ms`); for a
  /// video: seconds from its start.
  @$pb.TagNumber(4)
  $core.double get startSeconds => $_getN(3);
  @$pb.TagNumber(4)
  set startSeconds($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStartSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartSeconds() => $_clearField(4);

  /// 0.1-60.
  @$pb.TagNumber(5)
  $core.double get durationSeconds => $_getN(4);
  @$pb.TagNumber(5)
  set durationSeconds($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDurationSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearDurationSeconds() => $_clearField(5);
}

class CreateClipResponse extends $pb.GeneratedMessage {
  factory CreateClipResponse({
    Clip? clip,
  }) {
    final result = CreateClipResponse._();
    if (clip != null) result.clip = clip;
    return result;
  }

  CreateClipResponse._();

  factory CreateClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateClipResponse()..mergeFromBuffer(data, registry);
  factory CreateClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateClipResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateClipResponse.$_createMessage)
    ..aOM<Clip>(1, _omitFieldNames ? '' : 'clip',
        subBuilder: Clip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateClipResponse copyWith(void Function(CreateClipResponse) updates) =>
      super.copyWith((message) => updates(message as CreateClipResponse))
          as CreateClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateClipResponse() / CreateClipResponse.new instead')
  static CreateClipResponse create() => CreateClipResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateClipResponse._();
  @$core.override
  CreateClipResponse createEmptyInstance() => CreateClipResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateClipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateClipResponse>(
          CreateClipResponse.$_createMessage);
  static CreateClipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Clip get clip => $_getN(0);
  @$pb.TagNumber(1)
  set clip(Clip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasClip() => $_has(0);
  @$pb.TagNumber(1)
  void clearClip() => $_clearField(1);
  @$pb.TagNumber(1)
  Clip ensureClip() => $_ensure(0);
}

class GetClipRequest extends $pb.GeneratedMessage {
  factory GetClipRequest({
    $core.String? clipId,
  }) {
    final result = GetClipRequest._();
    if (clipId != null) result.clipId = clipId;
    return result;
  }

  GetClipRequest._();

  factory GetClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipRequest()..mergeFromBuffer(data, registry);
  factory GetClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetClipRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipRequest copyWith(void Function(GetClipRequest) updates) =>
      super.copyWith((message) => updates(message as GetClipRequest))
          as GetClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetClipRequest() / GetClipRequest.new instead')
  static GetClipRequest create() => GetClipRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetClipRequest._();
  @$core.override
  GetClipRequest createEmptyInstance() => GetClipRequest._();
  @$core.pragma('dart2js:noInline')
  static GetClipRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetClipRequest>(
          GetClipRequest.$_createMessage);
  static GetClipRequest? _defaultInstance;

  /// UUID or short ID.
  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);
}

class GetClipResponse extends $pb.GeneratedMessage {
  factory GetClipResponse({
    Clip? clip,
  }) {
    final result = GetClipResponse._();
    if (clip != null) result.clip = clip;
    return result;
  }

  GetClipResponse._();

  factory GetClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipResponse()..mergeFromBuffer(data, registry);
  factory GetClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetClipResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetClipResponse.$_createMessage)
    ..aOM<Clip>(1, _omitFieldNames ? '' : 'clip',
        subBuilder: Clip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipResponse copyWith(void Function(GetClipResponse) updates) =>
      super.copyWith((message) => updates(message as GetClipResponse))
          as GetClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetClipResponse() / GetClipResponse.new instead')
  static GetClipResponse create() => GetClipResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetClipResponse._();
  @$core.override
  GetClipResponse createEmptyInstance() => GetClipResponse._();
  @$core.pragma('dart2js:noInline')
  static GetClipResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetClipResponse>(
          GetClipResponse.$_createMessage);
  static GetClipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Clip get clip => $_getN(0);
  @$pb.TagNumber(1)
  set clip(Clip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasClip() => $_has(0);
  @$pb.TagNumber(1)
  void clearClip() => $_clearField(1);
  @$pb.TagNumber(1)
  Clip ensureClip() => $_ensure(0);
}

class UpdateClipRequest extends $pb.GeneratedMessage {
  factory UpdateClipRequest({
    $core.String? clipId,
    $core.String? title,
  }) {
    final result = UpdateClipRequest._();
    if (clipId != null) result.clipId = clipId;
    if (title != null) result.title = title;
    return result;
  }

  UpdateClipRequest._();

  factory UpdateClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateClipRequest()..mergeFromBuffer(data, registry);
  factory UpdateClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateClipRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateClipRequest copyWith(void Function(UpdateClipRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateClipRequest))
          as UpdateClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateClipRequest() / UpdateClipRequest.new instead')
  static UpdateClipRequest create() => UpdateClipRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateClipRequest._();
  @$core.override
  UpdateClipRequest createEmptyInstance() => UpdateClipRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateClipRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateClipRequest>(
          UpdateClipRequest.$_createMessage);
  static UpdateClipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);
}

class UpdateClipResponse extends $pb.GeneratedMessage {
  factory UpdateClipResponse({
    Clip? clip,
  }) {
    final result = UpdateClipResponse._();
    if (clip != null) result.clip = clip;
    return result;
  }

  UpdateClipResponse._();

  factory UpdateClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateClipResponse()..mergeFromBuffer(data, registry);
  factory UpdateClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateClipResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateClipResponse.$_createMessage)
    ..aOM<Clip>(1, _omitFieldNames ? '' : 'clip',
        subBuilder: Clip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateClipResponse copyWith(void Function(UpdateClipResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateClipResponse))
          as UpdateClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateClipResponse() / UpdateClipResponse.new instead')
  static UpdateClipResponse create() => UpdateClipResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateClipResponse._();
  @$core.override
  UpdateClipResponse createEmptyInstance() => UpdateClipResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateClipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateClipResponse>(
          UpdateClipResponse.$_createMessage);
  static UpdateClipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Clip get clip => $_getN(0);
  @$pb.TagNumber(1)
  set clip(Clip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasClip() => $_has(0);
  @$pb.TagNumber(1)
  void clearClip() => $_clearField(1);
  @$pb.TagNumber(1)
  Clip ensureClip() => $_ensure(0);
}

class DeleteClipRequest extends $pb.GeneratedMessage {
  factory DeleteClipRequest({
    $core.String? clipId,
  }) {
    final result = DeleteClipRequest._();
    if (clipId != null) result.clipId = clipId;
    return result;
  }

  DeleteClipRequest._();

  factory DeleteClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteClipRequest()..mergeFromBuffer(data, registry);
  factory DeleteClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteClipRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteClipRequest copyWith(void Function(DeleteClipRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteClipRequest))
          as DeleteClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteClipRequest() / DeleteClipRequest.new instead')
  static DeleteClipRequest create() => DeleteClipRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteClipRequest._();
  @$core.override
  DeleteClipRequest createEmptyInstance() => DeleteClipRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteClipRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteClipRequest>(
          DeleteClipRequest.$_createMessage);
  static DeleteClipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);
}

class DeleteClipResponse extends $pb.GeneratedMessage {
  factory DeleteClipResponse() => DeleteClipResponse._();

  DeleteClipResponse._();

  factory DeleteClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteClipResponse()..mergeFromBuffer(data, registry);
  factory DeleteClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteClipResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteClipResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteClipResponse copyWith(void Function(DeleteClipResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteClipResponse))
          as DeleteClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteClipResponse() / DeleteClipResponse.new instead')
  static DeleteClipResponse create() => DeleteClipResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteClipResponse._();
  @$core.override
  DeleteClipResponse createEmptyInstance() => DeleteClipResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteClipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteClipResponse>(
          DeleteClipResponse.$_createMessage);
  static DeleteClipResponse? _defaultInstance;
}

enum ListClipsRequest_Filter { streamId, videoId, channelId, creatorId, notSet }

class ListClipsRequest extends $pb.GeneratedMessage {
  factory ListClipsRequest({
    $core.String? streamId,
    $core.String? videoId,
    $core.String? channelId,
    $core.String? creatorId,
    $0.PageRequest? page,
  }) {
    final result = ListClipsRequest._();
    if (streamId != null) result.streamId = streamId;
    if (videoId != null) result.videoId = videoId;
    if (channelId != null) result.channelId = channelId;
    if (creatorId != null) result.creatorId = creatorId;
    if (page != null) result.page = page;
    return result;
  }

  ListClipsRequest._();

  factory ListClipsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsRequest()..mergeFromBuffer(data, registry);
  factory ListClipsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ListClipsRequest_Filter>
      _ListClipsRequest_FilterByTag = {
    1: ListClipsRequest_Filter.streamId,
    2: ListClipsRequest_Filter.videoId,
    3: ListClipsRequest_Filter.channelId,
    4: ListClipsRequest_Filter.creatorId,
    0: ListClipsRequest_Filter.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListClipsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListClipsRequest.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..aOS(3, _omitFieldNames ? '' : 'channelId')
    ..aOS(4, _omitFieldNames ? '' : 'creatorId')
    ..aOM<$0.PageRequest>(5, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListClipsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListClipsRequest copyWith(void Function(ListClipsRequest) updates) =>
      super.copyWith((message) => updates(message as ListClipsRequest))
          as ListClipsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListClipsRequest() / ListClipsRequest.new instead')
  static ListClipsRequest create() => ListClipsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListClipsRequest._();
  @$core.override
  ListClipsRequest createEmptyInstance() => ListClipsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListClipsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListClipsRequest>(
          ListClipsRequest.$_createMessage);
  static ListClipsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  ListClipsRequest_Filter whichFilter() =>
      _ListClipsRequest_FilterByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearFilter() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get channelId => $_getSZ(2);
  @$pb.TagNumber(3)
  set channelId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasChannelId() => $_has(2);
  @$pb.TagNumber(3)
  void clearChannelId() => $_clearField(3);

  /// A user ID: the clips that user cut.
  @$pb.TagNumber(4)
  $core.String get creatorId => $_getSZ(3);
  @$pb.TagNumber(4)
  set creatorId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCreatorId() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreatorId() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.PageRequest get page => $_getN(4);
  @$pb.TagNumber(5)
  set page($0.PageRequest value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPage() => $_has(4);
  @$pb.TagNumber(5)
  void clearPage() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.PageRequest ensurePage() => $_ensure(4);
}

class ListClipsResponse extends $pb.GeneratedMessage {
  factory ListClipsResponse({
    $core.Iterable<Clip>? clips,
    $0.PageInfo? page,
  }) {
    final result = ListClipsResponse._();
    if (clips != null) result.clips.addAll(clips);
    if (page != null) result.page = page;
    return result;
  }

  ListClipsResponse._();

  factory ListClipsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsResponse()..mergeFromBuffer(data, registry);
  factory ListClipsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListClipsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListClipsResponse.$_createMessage)
    ..pPM<Clip>(1, _omitFieldNames ? '' : 'clips',
        subBuilder: Clip.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListClipsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListClipsResponse copyWith(void Function(ListClipsResponse) updates) =>
      super.copyWith((message) => updates(message as ListClipsResponse))
          as ListClipsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListClipsResponse() / ListClipsResponse.new instead')
  static ListClipsResponse create() => ListClipsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListClipsResponse._();
  @$core.override
  ListClipsResponse createEmptyInstance() => ListClipsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListClipsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListClipsResponse>(
          ListClipsResponse.$_createMessage);
  static ListClipsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Clip> get clips => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ChatBoxSettings extends $pb.GeneratedMessage {
  factory ChatBoxSettings({
    $core.int? maxMessages,
    $core.int? fadeSeconds,
    $core.bool? hideAvatars,
    $core.bool? hideBadges,
    $core.bool? hideStamps,
    $core.bool? hideGifts,
  }) {
    final result = ChatBoxSettings._();
    if (maxMessages != null) result.maxMessages = maxMessages;
    if (fadeSeconds != null) result.fadeSeconds = fadeSeconds;
    if (hideAvatars != null) result.hideAvatars = hideAvatars;
    if (hideBadges != null) result.hideBadges = hideBadges;
    if (hideStamps != null) result.hideStamps = hideStamps;
    if (hideGifts != null) result.hideGifts = hideGifts;
    return result;
  }

  ChatBoxSettings._();

  factory ChatBoxSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatBoxSettings()..mergeFromBuffer(data, registry);
  factory ChatBoxSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatBoxSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatBoxSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatBoxSettings.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'maxMessages')
    ..aI(2, _omitFieldNames ? '' : 'fadeSeconds')
    ..aOB(3, _omitFieldNames ? '' : 'hideAvatars')
    ..aOB(4, _omitFieldNames ? '' : 'hideBadges')
    ..aOB(5, _omitFieldNames ? '' : 'hideStamps')
    ..aOB(6, _omitFieldNames ? '' : 'hideGifts')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatBoxSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatBoxSettings copyWith(void Function(ChatBoxSettings) updates) =>
      super.copyWith((message) => updates(message as ChatBoxSettings))
          as ChatBoxSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatBoxSettings() / ChatBoxSettings.new instead')
  static ChatBoxSettings create() => ChatBoxSettings._();
  static $pb.GeneratedMessage $_createMessage() => ChatBoxSettings._();
  @$core.override
  ChatBoxSettings createEmptyInstance() => ChatBoxSettings._();
  @$core.pragma('dart2js:noInline')
  static ChatBoxSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatBoxSettings>(
          ChatBoxSettings.$_createMessage);
  static ChatBoxSettings? _defaultInstance;

  /// Lines kept on screen, 1-50; 0 = 20.
  @$pb.TagNumber(1)
  $core.int get maxMessages => $_getIZ(0);
  @$pb.TagNumber(1)
  set maxMessages($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMaxMessages() => $_has(0);
  @$pb.TagNumber(1)
  void clearMaxMessages() => $_clearField(1);

  /// Seconds after which a line fades out; 0 = never.
  @$pb.TagNumber(2)
  $core.int get fadeSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set fadeSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFadeSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearFadeSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get hideAvatars => $_getBF(2);
  @$pb.TagNumber(3)
  set hideAvatars($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHideAvatars() => $_has(2);
  @$pb.TagNumber(3)
  void clearHideAvatars() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get hideBadges => $_getBF(3);
  @$pb.TagNumber(4)
  set hideBadges($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHideBadges() => $_has(3);
  @$pb.TagNumber(4)
  void clearHideBadges() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get hideStamps => $_getBF(4);
  @$pb.TagNumber(5)
  set hideStamps($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHideStamps() => $_has(4);
  @$pb.TagNumber(5)
  void clearHideStamps() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get hideGifts => $_getBF(5);
  @$pb.TagNumber(6)
  set hideGifts($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasHideGifts() => $_has(5);
  @$pb.TagNumber(6)
  void clearHideGifts() => $_clearField(6);
}

class AlertBoxSettings extends $pb.GeneratedMessage {
  factory AlertBoxSettings({
    $core.bool? hideGifts,
    $fixnum.Int64? minGiftCoins,
    $core.bool? hideSubscribers,
    $core.bool? hideRaids,
    $core.int? durationSeconds,
    $core.String? giftTemplate,
    $core.String? subscriberTemplate,
    $core.String? raidTemplate,
  }) {
    final result = AlertBoxSettings._();
    if (hideGifts != null) result.hideGifts = hideGifts;
    if (minGiftCoins != null) result.minGiftCoins = minGiftCoins;
    if (hideSubscribers != null) result.hideSubscribers = hideSubscribers;
    if (hideRaids != null) result.hideRaids = hideRaids;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (giftTemplate != null) result.giftTemplate = giftTemplate;
    if (subscriberTemplate != null)
      result.subscriberTemplate = subscriberTemplate;
    if (raidTemplate != null) result.raidTemplate = raidTemplate;
    return result;
  }

  AlertBoxSettings._();

  factory AlertBoxSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AlertBoxSettings()..mergeFromBuffer(data, registry);
  factory AlertBoxSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AlertBoxSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AlertBoxSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: AlertBoxSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'hideGifts')
    ..aInt64(2, _omitFieldNames ? '' : 'minGiftCoins')
    ..aOB(3, _omitFieldNames ? '' : 'hideSubscribers')
    ..aOB(4, _omitFieldNames ? '' : 'hideRaids')
    ..aI(5, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(6, _omitFieldNames ? '' : 'giftTemplate')
    ..aOS(7, _omitFieldNames ? '' : 'subscriberTemplate')
    ..aOS(8, _omitFieldNames ? '' : 'raidTemplate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AlertBoxSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AlertBoxSettings copyWith(void Function(AlertBoxSettings) updates) =>
      super.copyWith((message) => updates(message as AlertBoxSettings))
          as AlertBoxSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AlertBoxSettings() / AlertBoxSettings.new instead')
  static AlertBoxSettings create() => AlertBoxSettings._();
  static $pb.GeneratedMessage $_createMessage() => AlertBoxSettings._();
  @$core.override
  AlertBoxSettings createEmptyInstance() => AlertBoxSettings._();
  @$core.pragma('dart2js:noInline')
  static AlertBoxSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AlertBoxSettings>(
          AlertBoxSettings.$_createMessage);
  static AlertBoxSettings? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get hideGifts => $_getBF(0);
  @$pb.TagNumber(1)
  set hideGifts($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHideGifts() => $_has(0);
  @$pb.TagNumber(1)
  void clearHideGifts() => $_clearField(1);

  /// Gifts below this many coins make no alert.
  @$pb.TagNumber(2)
  $fixnum.Int64 get minGiftCoins => $_getI64(1);
  @$pb.TagNumber(2)
  set minGiftCoins($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMinGiftCoins() => $_has(1);
  @$pb.TagNumber(2)
  void clearMinGiftCoins() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get hideSubscribers => $_getBF(2);
  @$pb.TagNumber(3)
  set hideSubscribers($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHideSubscribers() => $_has(2);
  @$pb.TagNumber(3)
  void clearHideSubscribers() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get hideRaids => $_getBF(3);
  @$pb.TagNumber(4)
  set hideRaids($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHideRaids() => $_has(3);
  @$pb.TagNumber(4)
  void clearHideRaids() => $_clearField(4);

  /// How long an alert stays, 2-30 s; 0 = 6.
  @$pb.TagNumber(5)
  $core.int get durationSeconds => $_getIZ(4);
  @$pb.TagNumber(5)
  set durationSeconds($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDurationSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearDurationSeconds() => $_clearField(5);

  /// Texts with the placeholders {name}, {coins}, {message}, {count}; empty
  /// = the built-in wording. Up to 200 characters each.
  @$pb.TagNumber(6)
  $core.String get giftTemplate => $_getSZ(5);
  @$pb.TagNumber(6)
  set giftTemplate($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasGiftTemplate() => $_has(5);
  @$pb.TagNumber(6)
  void clearGiftTemplate() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get subscriberTemplate => $_getSZ(6);
  @$pb.TagNumber(7)
  set subscriberTemplate($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSubscriberTemplate() => $_has(6);
  @$pb.TagNumber(7)
  void clearSubscriberTemplate() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get raidTemplate => $_getSZ(7);
  @$pb.TagNumber(8)
  set raidTemplate($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRaidTemplate() => $_has(7);
  @$pb.TagNumber(8)
  void clearRaidTemplate() => $_clearField(8);
}

class GoalSettings extends $pb.GeneratedMessage {
  factory GoalSettings({
    GoalKind? kind,
    $core.String? title,
    $fixnum.Int64? target,
    $1.Timestamp? startedAt,
    $core.bool? hideNumbers,
  }) {
    final result = GoalSettings._();
    if (kind != null) result.kind = kind;
    if (title != null) result.title = title;
    if (target != null) result.target = target;
    if (startedAt != null) result.startedAt = startedAt;
    if (hideNumbers != null) result.hideNumbers = hideNumbers;
    return result;
  }

  GoalSettings._();

  factory GoalSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GoalSettings()..mergeFromBuffer(data, registry);
  factory GoalSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GoalSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GoalSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GoalSettings.$_createMessage)
    ..aE<GoalKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: GoalKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aInt64(3, _omitFieldNames ? '' : 'target')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'hideNumbers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GoalSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GoalSettings copyWith(void Function(GoalSettings) updates) =>
      super.copyWith((message) => updates(message as GoalSettings))
          as GoalSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GoalSettings() / GoalSettings.new instead')
  static GoalSettings create() => GoalSettings._();
  static $pb.GeneratedMessage $_createMessage() => GoalSettings._();
  @$core.override
  GoalSettings createEmptyInstance() => GoalSettings._();
  @$core.pragma('dart2js:noInline')
  static GoalSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GoalSettings>(
          GoalSettings.$_createMessage);
  static GoalSettings? _defaultInstance;

  @$pb.TagNumber(1)
  GoalKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(GoalKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Up to 60 characters.
  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get target => $_getI64(2);
  @$pb.TagNumber(3)
  set target($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTarget() => $_has(2);
  @$pb.TagNumber(3)
  void clearTarget() => $_clearField(3);

  /// Counting starts here; set by the server when the goal is created or
  /// `reset_goal` is sent.
  @$pb.TagNumber(4)
  $1.Timestamp get startedAt => $_getN(3);
  @$pb.TagNumber(4)
  set startedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartedAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.bool get hideNumbers => $_getBF(4);
  @$pb.TagNumber(5)
  set hideNumbers($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHideNumbers() => $_has(4);
  @$pb.TagNumber(5)
  void clearHideNumbers() => $_clearField(5);
}

class PollWidgetSettings extends $pb.GeneratedMessage {
  factory PollWidgetSettings({
    $core.bool? hideWhenIdle,
    $core.bool? hideVoteCounts,
  }) {
    final result = PollWidgetSettings._();
    if (hideWhenIdle != null) result.hideWhenIdle = hideWhenIdle;
    if (hideVoteCounts != null) result.hideVoteCounts = hideVoteCounts;
    return result;
  }

  PollWidgetSettings._();

  factory PollWidgetSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollWidgetSettings()..mergeFromBuffer(data, registry);
  factory PollWidgetSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollWidgetSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollWidgetSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: PollWidgetSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'hideWhenIdle')
    ..aOB(2, _omitFieldNames ? '' : 'hideVoteCounts')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollWidgetSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollWidgetSettings copyWith(void Function(PollWidgetSettings) updates) =>
      super.copyWith((message) => updates(message as PollWidgetSettings))
          as PollWidgetSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollWidgetSettings() / PollWidgetSettings.new instead')
  static PollWidgetSettings create() => PollWidgetSettings._();
  static $pb.GeneratedMessage $_createMessage() => PollWidgetSettings._();
  @$core.override
  PollWidgetSettings createEmptyInstance() => PollWidgetSettings._();
  @$core.pragma('dart2js:noInline')
  static PollWidgetSettings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollWidgetSettings>(
          PollWidgetSettings.$_createMessage);
  static PollWidgetSettings? _defaultInstance;

  /// Show nothing while no poll is open (instead of the last result).
  @$pb.TagNumber(1)
  $core.bool get hideWhenIdle => $_getBF(0);
  @$pb.TagNumber(1)
  set hideWhenIdle($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHideWhenIdle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHideWhenIdle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get hideVoteCounts => $_getBF(1);
  @$pb.TagNumber(2)
  set hideVoteCounts($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHideVoteCounts() => $_has(1);
  @$pb.TagNumber(2)
  void clearHideVoteCounts() => $_clearField(2);
}

enum OverlaySettings_Widget { chatBox, alertBox, goal, poll, notSet }

class OverlaySettings extends $pb.GeneratedMessage {
  factory OverlaySettings({
    ChatBoxSettings? chatBox,
    AlertBoxSettings? alertBox,
    GoalSettings? goal,
    PollWidgetSettings? poll,
  }) {
    final result = OverlaySettings._();
    if (chatBox != null) result.chatBox = chatBox;
    if (alertBox != null) result.alertBox = alertBox;
    if (goal != null) result.goal = goal;
    if (poll != null) result.poll = poll;
    return result;
  }

  OverlaySettings._();

  factory OverlaySettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlaySettings()..mergeFromBuffer(data, registry);
  factory OverlaySettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlaySettings()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, OverlaySettings_Widget>
      _OverlaySettings_WidgetByTag = {
    1: OverlaySettings_Widget.chatBox,
    2: OverlaySettings_Widget.alertBox,
    3: OverlaySettings_Widget.goal,
    4: OverlaySettings_Widget.poll,
    0: OverlaySettings_Widget.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OverlaySettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: OverlaySettings.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOM<ChatBoxSettings>(1, _omitFieldNames ? '' : 'chatBox',
        subBuilder: ChatBoxSettings.$_createMessage)
    ..aOM<AlertBoxSettings>(2, _omitFieldNames ? '' : 'alertBox',
        subBuilder: AlertBoxSettings.$_createMessage)
    ..aOM<GoalSettings>(3, _omitFieldNames ? '' : 'goal',
        subBuilder: GoalSettings.$_createMessage)
    ..aOM<PollWidgetSettings>(4, _omitFieldNames ? '' : 'poll',
        subBuilder: PollWidgetSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlaySettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlaySettings copyWith(void Function(OverlaySettings) updates) =>
      super.copyWith((message) => updates(message as OverlaySettings))
          as OverlaySettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OverlaySettings() / OverlaySettings.new instead')
  static OverlaySettings create() => OverlaySettings._();
  static $pb.GeneratedMessage $_createMessage() => OverlaySettings._();
  @$core.override
  OverlaySettings createEmptyInstance() => OverlaySettings._();
  @$core.pragma('dart2js:noInline')
  static OverlaySettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<OverlaySettings>(
          OverlaySettings.$_createMessage);
  static OverlaySettings? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  OverlaySettings_Widget whichWidget() =>
      _OverlaySettings_WidgetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearWidget() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  ChatBoxSettings get chatBox => $_getN(0);
  @$pb.TagNumber(1)
  set chatBox(ChatBoxSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChatBox() => $_has(0);
  @$pb.TagNumber(1)
  void clearChatBox() => $_clearField(1);
  @$pb.TagNumber(1)
  ChatBoxSettings ensureChatBox() => $_ensure(0);

  @$pb.TagNumber(2)
  AlertBoxSettings get alertBox => $_getN(1);
  @$pb.TagNumber(2)
  set alertBox(AlertBoxSettings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAlertBox() => $_has(1);
  @$pb.TagNumber(2)
  void clearAlertBox() => $_clearField(2);
  @$pb.TagNumber(2)
  AlertBoxSettings ensureAlertBox() => $_ensure(1);

  @$pb.TagNumber(3)
  GoalSettings get goal => $_getN(2);
  @$pb.TagNumber(3)
  set goal(GoalSettings value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasGoal() => $_has(2);
  @$pb.TagNumber(3)
  void clearGoal() => $_clearField(3);
  @$pb.TagNumber(3)
  GoalSettings ensureGoal() => $_ensure(2);

  @$pb.TagNumber(4)
  PollWidgetSettings get poll => $_getN(3);
  @$pb.TagNumber(4)
  set poll(PollWidgetSettings value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPoll() => $_has(3);
  @$pb.TagNumber(4)
  void clearPoll() => $_clearField(4);
  @$pb.TagNumber(4)
  PollWidgetSettings ensurePoll() => $_ensure(3);
}

/// A widget as its owner manages it.
class Overlay extends $pb.GeneratedMessage {
  factory Overlay({
    $core.String? id,
    $core.String? channelId,
    OverlayKind? kind,
    $core.String? name,
    $core.String? preset,
    $core.String? customCss,
    OverlaySettings? settings,
    $core.String? token,
    $core.String? url,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = Overlay._();
    if (id != null) result.id = id;
    if (channelId != null) result.channelId = channelId;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (preset != null) result.preset = preset;
    if (customCss != null) result.customCss = customCss;
    if (settings != null) result.settings = settings;
    if (token != null) result.token = token;
    if (url != null) result.url = url;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Overlay._();

  factory Overlay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Overlay()..mergeFromBuffer(data, registry);
  factory Overlay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Overlay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Overlay',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Overlay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..aE<OverlayKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: OverlayKind.values)
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..aOS(5, _omitFieldNames ? '' : 'preset')
    ..aOS(6, _omitFieldNames ? '' : 'customCss')
    ..aOM<OverlaySettings>(7, _omitFieldNames ? '' : 'settings',
        subBuilder: OverlaySettings.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'token')
    ..aOS(9, _omitFieldNames ? '' : 'url')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Overlay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Overlay copyWith(void Function(Overlay) updates) =>
      super.copyWith((message) => updates(message as Overlay)) as Overlay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Overlay() / Overlay.new instead')
  static Overlay create() => Overlay._();
  static $pb.GeneratedMessage $_createMessage() => Overlay._();
  @$core.override
  Overlay createEmptyInstance() => Overlay._();
  @$core.pragma('dart2js:noInline')
  static Overlay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Overlay>(Overlay.$_createMessage);
  static Overlay? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);

  @$pb.TagNumber(3)
  OverlayKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(OverlayKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// The owner's label, e.g. "縦配信用チャット".
  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);

  /// ID of a built-in style (ListOverlayPresets).
  @$pb.TagNumber(5)
  $core.String get preset => $_getSZ(4);
  @$pb.TagNumber(5)
  set preset($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPreset() => $_has(4);
  @$pb.TagNumber(5)
  void clearPreset() => $_clearField(5);

  /// Appended after the preset's CSS; up to 50 000 characters. It may not
  /// load anything (`@import`, `url()`, fonts) or contain escapes.
  @$pb.TagNumber(6)
  $core.String get customCss => $_getSZ(5);
  @$pb.TagNumber(6)
  set customCss($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCustomCss() => $_has(5);
  @$pb.TagNumber(6)
  void clearCustomCss() => $_clearField(6);

  @$pb.TagNumber(7)
  OverlaySettings get settings => $_getN(6);
  @$pb.TagNumber(7)
  set settings(OverlaySettings value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasSettings() => $_has(6);
  @$pb.TagNumber(7)
  void clearSettings() => $_clearField(7);
  @$pb.TagNumber(7)
  OverlaySettings ensureSettings() => $_ensure(6);

  /// The secret, and the page to add to OBS as a browser source.
  @$pb.TagNumber(8)
  $core.String get token => $_getSZ(7);
  @$pb.TagNumber(8)
  set token($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasToken() => $_has(7);
  @$pb.TagNumber(8)
  void clearToken() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get url => $_getSZ(8);
  @$pb.TagNumber(9)
  set url($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasUrl() => $_has(8);
  @$pb.TagNumber(9)
  void clearUrl() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureCreatedAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get updatedAt => $_getN(10);
  @$pb.TagNumber(11)
  set updatedAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasUpdatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearUpdatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureUpdatedAt() => $_ensure(10);
}

class OverlayPreset extends $pb.GeneratedMessage {
  factory OverlayPreset({
    $core.String? id,
    OverlayKind? kind,
    $0.LocalizedText? name,
    $core.String? css,
  }) {
    final result = OverlayPreset._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (css != null) result.css = css;
    return result;
  }

  OverlayPreset._();

  factory OverlayPreset.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlayPreset()..mergeFromBuffer(data, registry);
  factory OverlayPreset.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlayPreset()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OverlayPreset',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: OverlayPreset.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<OverlayKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: OverlayKind.values)
    ..aOM<$0.LocalizedText>(3, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'css')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlayPreset clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlayPreset copyWith(void Function(OverlayPreset) updates) =>
      super.copyWith((message) => updates(message as OverlayPreset))
          as OverlayPreset;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OverlayPreset() / OverlayPreset.new instead')
  static OverlayPreset create() => OverlayPreset._();
  static $pb.GeneratedMessage $_createMessage() => OverlayPreset._();
  @$core.override
  OverlayPreset createEmptyInstance() => OverlayPreset._();
  @$core.pragma('dart2js:noInline')
  static OverlayPreset getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<OverlayPreset>(
          OverlayPreset.$_createMessage);
  static OverlayPreset? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  OverlayKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(OverlayKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.LocalizedText get name => $_getN(2);
  @$pb.TagNumber(3)
  set name($0.LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LocalizedText ensureName() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get css => $_getSZ(3);
  @$pb.TagNumber(4)
  set css($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCss() => $_has(3);
  @$pb.TagNumber(4)
  void clearCss() => $_clearField(4);
}

class ListOverlayPresetsRequest extends $pb.GeneratedMessage {
  factory ListOverlayPresetsRequest() => ListOverlayPresetsRequest._();

  ListOverlayPresetsRequest._();

  factory ListOverlayPresetsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlayPresetsRequest()..mergeFromBuffer(data, registry);
  factory ListOverlayPresetsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlayPresetsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListOverlayPresetsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListOverlayPresetsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlayPresetsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlayPresetsRequest copyWith(
          void Function(ListOverlayPresetsRequest) updates) =>
      super.copyWith((message) => updates(message as ListOverlayPresetsRequest))
          as ListOverlayPresetsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListOverlayPresetsRequest() / ListOverlayPresetsRequest.new instead')
  static ListOverlayPresetsRequest create() => ListOverlayPresetsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListOverlayPresetsRequest._();
  @$core.override
  ListOverlayPresetsRequest createEmptyInstance() =>
      ListOverlayPresetsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListOverlayPresetsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListOverlayPresetsRequest>(
          ListOverlayPresetsRequest.$_createMessage);
  static ListOverlayPresetsRequest? _defaultInstance;
}

class ListOverlayPresetsResponse extends $pb.GeneratedMessage {
  factory ListOverlayPresetsResponse({
    $core.Iterable<OverlayPreset>? presets,
  }) {
    final result = ListOverlayPresetsResponse._();
    if (presets != null) result.presets.addAll(presets);
    return result;
  }

  ListOverlayPresetsResponse._();

  factory ListOverlayPresetsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlayPresetsResponse()..mergeFromBuffer(data, registry);
  factory ListOverlayPresetsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlayPresetsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListOverlayPresetsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListOverlayPresetsResponse.$_createMessage)
    ..pPM<OverlayPreset>(1, _omitFieldNames ? '' : 'presets',
        subBuilder: OverlayPreset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlayPresetsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlayPresetsResponse copyWith(
          void Function(ListOverlayPresetsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListOverlayPresetsResponse))
          as ListOverlayPresetsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListOverlayPresetsResponse() / ListOverlayPresetsResponse.new instead')
  static ListOverlayPresetsResponse create() => ListOverlayPresetsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListOverlayPresetsResponse._();
  @$core.override
  ListOverlayPresetsResponse createEmptyInstance() =>
      ListOverlayPresetsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListOverlayPresetsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListOverlayPresetsResponse>(
          ListOverlayPresetsResponse.$_createMessage);
  static ListOverlayPresetsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<OverlayPreset> get presets => $_getList(0);
}

class ListOverlaysRequest extends $pb.GeneratedMessage {
  factory ListOverlaysRequest({
    $core.String? channelId,
  }) {
    final result = ListOverlaysRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  ListOverlaysRequest._();

  factory ListOverlaysRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlaysRequest()..mergeFromBuffer(data, registry);
  factory ListOverlaysRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlaysRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListOverlaysRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListOverlaysRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlaysRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlaysRequest copyWith(void Function(ListOverlaysRequest) updates) =>
      super.copyWith((message) => updates(message as ListOverlaysRequest))
          as ListOverlaysRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListOverlaysRequest() / ListOverlaysRequest.new instead')
  static ListOverlaysRequest create() => ListOverlaysRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListOverlaysRequest._();
  @$core.override
  ListOverlaysRequest createEmptyInstance() => ListOverlaysRequest._();
  @$core.pragma('dart2js:noInline')
  static ListOverlaysRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListOverlaysRequest>(
          ListOverlaysRequest.$_createMessage);
  static ListOverlaysRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class ListOverlaysResponse extends $pb.GeneratedMessage {
  factory ListOverlaysResponse({
    $core.Iterable<Overlay>? overlays,
  }) {
    final result = ListOverlaysResponse._();
    if (overlays != null) result.overlays.addAll(overlays);
    return result;
  }

  ListOverlaysResponse._();

  factory ListOverlaysResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlaysResponse()..mergeFromBuffer(data, registry);
  factory ListOverlaysResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListOverlaysResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListOverlaysResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListOverlaysResponse.$_createMessage)
    ..pPM<Overlay>(1, _omitFieldNames ? '' : 'overlays',
        subBuilder: Overlay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlaysResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListOverlaysResponse copyWith(void Function(ListOverlaysResponse) updates) =>
      super.copyWith((message) => updates(message as ListOverlaysResponse))
          as ListOverlaysResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListOverlaysResponse() / ListOverlaysResponse.new instead')
  static ListOverlaysResponse create() => ListOverlaysResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListOverlaysResponse._();
  @$core.override
  ListOverlaysResponse createEmptyInstance() => ListOverlaysResponse._();
  @$core.pragma('dart2js:noInline')
  static ListOverlaysResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListOverlaysResponse>(
          ListOverlaysResponse.$_createMessage);
  static ListOverlaysResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Overlay> get overlays => $_getList(0);
}

class CreateOverlayRequest extends $pb.GeneratedMessage {
  factory CreateOverlayRequest({
    $core.String? channelId,
    OverlayKind? kind,
    $core.String? name,
    $core.String? preset,
    $core.String? customCss,
    OverlaySettings? settings,
  }) {
    final result = CreateOverlayRequest._();
    if (channelId != null) result.channelId = channelId;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (preset != null) result.preset = preset;
    if (customCss != null) result.customCss = customCss;
    if (settings != null) result.settings = settings;
    return result;
  }

  CreateOverlayRequest._();

  factory CreateOverlayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateOverlayRequest()..mergeFromBuffer(data, registry);
  factory CreateOverlayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateOverlayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateOverlayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateOverlayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<OverlayKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: OverlayKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'preset')
    ..aOS(5, _omitFieldNames ? '' : 'customCss')
    ..aOM<OverlaySettings>(6, _omitFieldNames ? '' : 'settings',
        subBuilder: OverlaySettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateOverlayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateOverlayRequest copyWith(void Function(CreateOverlayRequest) updates) =>
      super.copyWith((message) => updates(message as CreateOverlayRequest))
          as CreateOverlayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateOverlayRequest() / CreateOverlayRequest.new instead')
  static CreateOverlayRequest create() => CreateOverlayRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateOverlayRequest._();
  @$core.override
  CreateOverlayRequest createEmptyInstance() => CreateOverlayRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateOverlayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateOverlayRequest>(
          CreateOverlayRequest.$_createMessage);
  static CreateOverlayRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  OverlayKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(OverlayKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// Empty = the first preset of the kind.
  @$pb.TagNumber(4)
  $core.String get preset => $_getSZ(3);
  @$pb.TagNumber(4)
  set preset($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPreset() => $_has(3);
  @$pb.TagNumber(4)
  void clearPreset() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get customCss => $_getSZ(4);
  @$pb.TagNumber(5)
  set customCss($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCustomCss() => $_has(4);
  @$pb.TagNumber(5)
  void clearCustomCss() => $_clearField(5);

  /// Unset = defaults.
  @$pb.TagNumber(6)
  OverlaySettings get settings => $_getN(5);
  @$pb.TagNumber(6)
  set settings(OverlaySettings value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSettings() => $_has(5);
  @$pb.TagNumber(6)
  void clearSettings() => $_clearField(6);
  @$pb.TagNumber(6)
  OverlaySettings ensureSettings() => $_ensure(5);
}

class CreateOverlayResponse extends $pb.GeneratedMessage {
  factory CreateOverlayResponse({
    Overlay? overlay,
  }) {
    final result = CreateOverlayResponse._();
    if (overlay != null) result.overlay = overlay;
    return result;
  }

  CreateOverlayResponse._();

  factory CreateOverlayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateOverlayResponse()..mergeFromBuffer(data, registry);
  factory CreateOverlayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateOverlayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateOverlayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: CreateOverlayResponse.$_createMessage)
    ..aOM<Overlay>(1, _omitFieldNames ? '' : 'overlay',
        subBuilder: Overlay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateOverlayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateOverlayResponse copyWith(
          void Function(CreateOverlayResponse) updates) =>
      super.copyWith((message) => updates(message as CreateOverlayResponse))
          as CreateOverlayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateOverlayResponse() / CreateOverlayResponse.new instead')
  static CreateOverlayResponse create() => CreateOverlayResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateOverlayResponse._();
  @$core.override
  CreateOverlayResponse createEmptyInstance() => CreateOverlayResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateOverlayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateOverlayResponse>(
          CreateOverlayResponse.$_createMessage);
  static CreateOverlayResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Overlay get overlay => $_getN(0);
  @$pb.TagNumber(1)
  set overlay(Overlay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlay() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlay() => $_clearField(1);
  @$pb.TagNumber(1)
  Overlay ensureOverlay() => $_ensure(0);
}

class UpdateOverlayRequest extends $pb.GeneratedMessage {
  factory UpdateOverlayRequest({
    $core.String? overlayId,
    $core.String? name,
    $core.String? preset,
    $core.String? customCss,
    OverlaySettings? settings,
    $core.bool? resetGoal,
  }) {
    final result = UpdateOverlayRequest._();
    if (overlayId != null) result.overlayId = overlayId;
    if (name != null) result.name = name;
    if (preset != null) result.preset = preset;
    if (customCss != null) result.customCss = customCss;
    if (settings != null) result.settings = settings;
    if (resetGoal != null) result.resetGoal = resetGoal;
    return result;
  }

  UpdateOverlayRequest._();

  factory UpdateOverlayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateOverlayRequest()..mergeFromBuffer(data, registry);
  factory UpdateOverlayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateOverlayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateOverlayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateOverlayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'overlayId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'preset')
    ..aOS(4, _omitFieldNames ? '' : 'customCss')
    ..aOM<OverlaySettings>(5, _omitFieldNames ? '' : 'settings',
        subBuilder: OverlaySettings.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'resetGoal')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateOverlayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateOverlayRequest copyWith(void Function(UpdateOverlayRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateOverlayRequest))
          as UpdateOverlayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateOverlayRequest() / UpdateOverlayRequest.new instead')
  static UpdateOverlayRequest create() => UpdateOverlayRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateOverlayRequest._();
  @$core.override
  UpdateOverlayRequest createEmptyInstance() => UpdateOverlayRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateOverlayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateOverlayRequest>(
          UpdateOverlayRequest.$_createMessage);
  static UpdateOverlayRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get overlayId => $_getSZ(0);
  @$pb.TagNumber(1)
  set overlayId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayId() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get preset => $_getSZ(2);
  @$pb.TagNumber(3)
  set preset($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPreset() => $_has(2);
  @$pb.TagNumber(3)
  void clearPreset() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get customCss => $_getSZ(3);
  @$pb.TagNumber(4)
  set customCss($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCustomCss() => $_has(3);
  @$pb.TagNumber(4)
  void clearCustomCss() => $_clearField(4);

  @$pb.TagNumber(5)
  OverlaySettings get settings => $_getN(4);
  @$pb.TagNumber(5)
  set settings(OverlaySettings value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSettings() => $_has(4);
  @$pb.TagNumber(5)
  void clearSettings() => $_clearField(5);
  @$pb.TagNumber(5)
  OverlaySettings ensureSettings() => $_ensure(4);

  /// For goals: start counting again from now.
  @$pb.TagNumber(6)
  $core.bool get resetGoal => $_getBF(5);
  @$pb.TagNumber(6)
  set resetGoal($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasResetGoal() => $_has(5);
  @$pb.TagNumber(6)
  void clearResetGoal() => $_clearField(6);
}

class UpdateOverlayResponse extends $pb.GeneratedMessage {
  factory UpdateOverlayResponse({
    Overlay? overlay,
  }) {
    final result = UpdateOverlayResponse._();
    if (overlay != null) result.overlay = overlay;
    return result;
  }

  UpdateOverlayResponse._();

  factory UpdateOverlayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateOverlayResponse()..mergeFromBuffer(data, registry);
  factory UpdateOverlayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateOverlayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateOverlayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: UpdateOverlayResponse.$_createMessage)
    ..aOM<Overlay>(1, _omitFieldNames ? '' : 'overlay',
        subBuilder: Overlay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateOverlayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateOverlayResponse copyWith(
          void Function(UpdateOverlayResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateOverlayResponse))
          as UpdateOverlayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateOverlayResponse() / UpdateOverlayResponse.new instead')
  static UpdateOverlayResponse create() => UpdateOverlayResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateOverlayResponse._();
  @$core.override
  UpdateOverlayResponse createEmptyInstance() => UpdateOverlayResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateOverlayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateOverlayResponse>(
          UpdateOverlayResponse.$_createMessage);
  static UpdateOverlayResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Overlay get overlay => $_getN(0);
  @$pb.TagNumber(1)
  set overlay(Overlay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlay() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlay() => $_clearField(1);
  @$pb.TagNumber(1)
  Overlay ensureOverlay() => $_ensure(0);
}

class DeleteOverlayRequest extends $pb.GeneratedMessage {
  factory DeleteOverlayRequest({
    $core.String? overlayId,
  }) {
    final result = DeleteOverlayRequest._();
    if (overlayId != null) result.overlayId = overlayId;
    return result;
  }

  DeleteOverlayRequest._();

  factory DeleteOverlayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteOverlayRequest()..mergeFromBuffer(data, registry);
  factory DeleteOverlayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteOverlayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteOverlayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteOverlayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'overlayId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteOverlayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteOverlayRequest copyWith(void Function(DeleteOverlayRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteOverlayRequest))
          as DeleteOverlayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteOverlayRequest() / DeleteOverlayRequest.new instead')
  static DeleteOverlayRequest create() => DeleteOverlayRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteOverlayRequest._();
  @$core.override
  DeleteOverlayRequest createEmptyInstance() => DeleteOverlayRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteOverlayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteOverlayRequest>(
          DeleteOverlayRequest.$_createMessage);
  static DeleteOverlayRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get overlayId => $_getSZ(0);
  @$pb.TagNumber(1)
  set overlayId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayId() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayId() => $_clearField(1);
}

class DeleteOverlayResponse extends $pb.GeneratedMessage {
  factory DeleteOverlayResponse() => DeleteOverlayResponse._();

  DeleteOverlayResponse._();

  factory DeleteOverlayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteOverlayResponse()..mergeFromBuffer(data, registry);
  factory DeleteOverlayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteOverlayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteOverlayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: DeleteOverlayResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteOverlayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteOverlayResponse copyWith(
          void Function(DeleteOverlayResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteOverlayResponse))
          as DeleteOverlayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteOverlayResponse() / DeleteOverlayResponse.new instead')
  static DeleteOverlayResponse create() => DeleteOverlayResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteOverlayResponse._();
  @$core.override
  DeleteOverlayResponse createEmptyInstance() => DeleteOverlayResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteOverlayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteOverlayResponse>(
          DeleteOverlayResponse.$_createMessage);
  static DeleteOverlayResponse? _defaultInstance;
}

class RotateOverlayTokenRequest extends $pb.GeneratedMessage {
  factory RotateOverlayTokenRequest({
    $core.String? overlayId,
  }) {
    final result = RotateOverlayTokenRequest._();
    if (overlayId != null) result.overlayId = overlayId;
    return result;
  }

  RotateOverlayTokenRequest._();

  factory RotateOverlayTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateOverlayTokenRequest()..mergeFromBuffer(data, registry);
  factory RotateOverlayTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateOverlayTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateOverlayTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RotateOverlayTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'overlayId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateOverlayTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateOverlayTokenRequest copyWith(
          void Function(RotateOverlayTokenRequest) updates) =>
      super.copyWith((message) => updates(message as RotateOverlayTokenRequest))
          as RotateOverlayTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateOverlayTokenRequest() / RotateOverlayTokenRequest.new instead')
  static RotateOverlayTokenRequest create() => RotateOverlayTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateOverlayTokenRequest._();
  @$core.override
  RotateOverlayTokenRequest createEmptyInstance() =>
      RotateOverlayTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static RotateOverlayTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateOverlayTokenRequest>(
          RotateOverlayTokenRequest.$_createMessage);
  static RotateOverlayTokenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get overlayId => $_getSZ(0);
  @$pb.TagNumber(1)
  set overlayId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayId() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayId() => $_clearField(1);
}

class RotateOverlayTokenResponse extends $pb.GeneratedMessage {
  factory RotateOverlayTokenResponse({
    Overlay? overlay,
  }) {
    final result = RotateOverlayTokenResponse._();
    if (overlay != null) result.overlay = overlay;
    return result;
  }

  RotateOverlayTokenResponse._();

  factory RotateOverlayTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateOverlayTokenResponse()..mergeFromBuffer(data, registry);
  factory RotateOverlayTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateOverlayTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateOverlayTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RotateOverlayTokenResponse.$_createMessage)
    ..aOM<Overlay>(1, _omitFieldNames ? '' : 'overlay',
        subBuilder: Overlay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateOverlayTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateOverlayTokenResponse copyWith(
          void Function(RotateOverlayTokenResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RotateOverlayTokenResponse))
          as RotateOverlayTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateOverlayTokenResponse() / RotateOverlayTokenResponse.new instead')
  static RotateOverlayTokenResponse create() => RotateOverlayTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateOverlayTokenResponse._();
  @$core.override
  RotateOverlayTokenResponse createEmptyInstance() =>
      RotateOverlayTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static RotateOverlayTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateOverlayTokenResponse>(
          RotateOverlayTokenResponse.$_createMessage);
  static RotateOverlayTokenResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Overlay get overlay => $_getN(0);
  @$pb.TagNumber(1)
  set overlay(Overlay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlay() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlay() => $_clearField(1);
  @$pb.TagNumber(1)
  Overlay ensureOverlay() => $_ensure(0);
}

/// How far a goal has come.
class GoalProgress extends $pb.GeneratedMessage {
  factory GoalProgress({
    $core.String? overlayId,
    GoalKind? kind,
    $core.String? title,
    $fixnum.Int64? current,
    $fixnum.Int64? target,
  }) {
    final result = GoalProgress._();
    if (overlayId != null) result.overlayId = overlayId;
    if (kind != null) result.kind = kind;
    if (title != null) result.title = title;
    if (current != null) result.current = current;
    if (target != null) result.target = target;
    return result;
  }

  GoalProgress._();

  factory GoalProgress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GoalProgress()..mergeFromBuffer(data, registry);
  factory GoalProgress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GoalProgress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GoalProgress',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GoalProgress.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'overlayId')
    ..aE<GoalKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: GoalKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aInt64(4, _omitFieldNames ? '' : 'current')
    ..aInt64(5, _omitFieldNames ? '' : 'target')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GoalProgress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GoalProgress copyWith(void Function(GoalProgress) updates) =>
      super.copyWith((message) => updates(message as GoalProgress))
          as GoalProgress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GoalProgress() / GoalProgress.new instead')
  static GoalProgress create() => GoalProgress._();
  static $pb.GeneratedMessage $_createMessage() => GoalProgress._();
  @$core.override
  GoalProgress createEmptyInstance() => GoalProgress._();
  @$core.pragma('dart2js:noInline')
  static GoalProgress getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GoalProgress>(
          GoalProgress.$_createMessage);
  static GoalProgress? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get overlayId => $_getSZ(0);
  @$pb.TagNumber(1)
  set overlayId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayId() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayId() => $_clearField(1);

  @$pb.TagNumber(2)
  GoalKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(GoalKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get current => $_getI64(3);
  @$pb.TagNumber(4)
  set current($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCurrent() => $_has(3);
  @$pb.TagNumber(4)
  void clearCurrent() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get target => $_getI64(4);
  @$pb.TagNumber(5)
  set target($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTarget() => $_has(4);
  @$pb.TagNumber(5)
  void clearTarget() => $_clearField(5);
}

class GetOverlayRequest extends $pb.GeneratedMessage {
  factory GetOverlayRequest({
    $core.String? token,
  }) {
    final result = GetOverlayRequest._();
    if (token != null) result.token = token;
    return result;
  }

  GetOverlayRequest._();

  factory GetOverlayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetOverlayRequest()..mergeFromBuffer(data, registry);
  factory GetOverlayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetOverlayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetOverlayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetOverlayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetOverlayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetOverlayRequest copyWith(void Function(GetOverlayRequest) updates) =>
      super.copyWith((message) => updates(message as GetOverlayRequest))
          as GetOverlayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetOverlayRequest() / GetOverlayRequest.new instead')
  static GetOverlayRequest create() => GetOverlayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetOverlayRequest._();
  @$core.override
  GetOverlayRequest createEmptyInstance() => GetOverlayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetOverlayRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetOverlayRequest>(
          GetOverlayRequest.$_createMessage);
  static GetOverlayRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
}

class GetOverlayResponse extends $pb.GeneratedMessage {
  factory GetOverlayResponse({
    Overlay? overlay,
    $core.String? css,
    $0.ChannelSummary? channel,
    StreamSummary? stream,
    $core.String? realtimeTopic,
    $core.Iterable<ChatMessage>? recentMessages,
    GoalProgress? goal,
    Poll? poll,
  }) {
    final result = GetOverlayResponse._();
    if (overlay != null) result.overlay = overlay;
    if (css != null) result.css = css;
    if (channel != null) result.channel = channel;
    if (stream != null) result.stream = stream;
    if (realtimeTopic != null) result.realtimeTopic = realtimeTopic;
    if (recentMessages != null) result.recentMessages.addAll(recentMessages);
    if (goal != null) result.goal = goal;
    if (poll != null) result.poll = poll;
    return result;
  }

  GetOverlayResponse._();

  factory GetOverlayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetOverlayResponse()..mergeFromBuffer(data, registry);
  factory GetOverlayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetOverlayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetOverlayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetOverlayResponse.$_createMessage)
    ..aOM<Overlay>(1, _omitFieldNames ? '' : 'overlay',
        subBuilder: Overlay.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'css')
    ..aOM<$0.ChannelSummary>(3, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOM<StreamSummary>(4, _omitFieldNames ? '' : 'stream',
        subBuilder: StreamSummary.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'realtimeTopic')
    ..pPM<ChatMessage>(6, _omitFieldNames ? '' : 'recentMessages',
        subBuilder: ChatMessage.$_createMessage)
    ..aOM<GoalProgress>(7, _omitFieldNames ? '' : 'goal',
        subBuilder: GoalProgress.$_createMessage)
    ..aOM<Poll>(8, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetOverlayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetOverlayResponse copyWith(void Function(GetOverlayResponse) updates) =>
      super.copyWith((message) => updates(message as GetOverlayResponse))
          as GetOverlayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetOverlayResponse() / GetOverlayResponse.new instead')
  static GetOverlayResponse create() => GetOverlayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetOverlayResponse._();
  @$core.override
  GetOverlayResponse createEmptyInstance() => GetOverlayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetOverlayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetOverlayResponse>(
          GetOverlayResponse.$_createMessage);
  static GetOverlayResponse? _defaultInstance;

  /// Without `token` and `url`.
  @$pb.TagNumber(1)
  Overlay get overlay => $_getN(0);
  @$pb.TagNumber(1)
  set overlay(Overlay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlay() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlay() => $_clearField(1);
  @$pb.TagNumber(1)
  Overlay ensureOverlay() => $_ensure(0);

  /// The preset's CSS followed by the custom CSS.
  @$pb.TagNumber(2)
  $core.String get css => $_getSZ(1);
  @$pb.TagNumber(2)
  set css($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCss() => $_has(1);
  @$pb.TagNumber(2)
  void clearCss() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.ChannelSummary get channel => $_getN(2);
  @$pb.TagNumber(3)
  set channel($0.ChannelSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasChannel() => $_has(2);
  @$pb.TagNumber(3)
  void clearChannel() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.ChannelSummary ensureChannel() => $_ensure(2);

  /// The channel's stream that is on air (or about to be), if any.
  @$pb.TagNumber(4)
  StreamSummary get stream => $_getN(3);
  @$pb.TagNumber(4)
  set stream(StreamSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStream() => $_has(3);
  @$pb.TagNumber(4)
  void clearStream() => $_clearField(4);
  @$pb.TagNumber(4)
  StreamSummary ensureStream() => $_ensure(3);

  /// Topic carrying this widget's `LiveEvent`s.
  @$pb.TagNumber(5)
  $core.String get realtimeTopic => $_getSZ(4);
  @$pb.TagNumber(5)
  set realtimeTopic($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRealtimeTopic() => $_has(4);
  @$pb.TagNumber(5)
  void clearRealtimeTopic() => $_clearField(5);

  /// Chat boxes: the latest lines of the stream, oldest first.
  @$pb.TagNumber(6)
  $pb.PbList<ChatMessage> get recentMessages => $_getList(5);

  /// Goals: where the goal stands.
  @$pb.TagNumber(7)
  GoalProgress get goal => $_getN(6);
  @$pb.TagNumber(7)
  set goal(GoalProgress value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasGoal() => $_has(6);
  @$pb.TagNumber(7)
  void clearGoal() => $_clearField(7);
  @$pb.TagNumber(7)
  GoalProgress ensureGoal() => $_ensure(6);

  /// Poll widgets: the open poll, or the last one.
  @$pb.TagNumber(8)
  Poll get poll => $_getN(7);
  @$pb.TagNumber(8)
  set poll(Poll value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPoll() => $_has(7);
  @$pb.TagNumber(8)
  void clearPoll() => $_clearField(8);
  @$pb.TagNumber(8)
  Poll ensurePoll() => $_ensure(7);
}

class SendTestAlertRequest extends $pb.GeneratedMessage {
  factory SendTestAlertRequest({
    $core.String? channelId,
    AlertKind? kind,
  }) {
    final result = SendTestAlertRequest._();
    if (channelId != null) result.channelId = channelId;
    if (kind != null) result.kind = kind;
    return result;
  }

  SendTestAlertRequest._();

  factory SendTestAlertRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestAlertRequest()..mergeFromBuffer(data, registry);
  factory SendTestAlertRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestAlertRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendTestAlertRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendTestAlertRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<AlertKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: AlertKind.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestAlertRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestAlertRequest copyWith(void Function(SendTestAlertRequest) updates) =>
      super.copyWith((message) => updates(message as SendTestAlertRequest))
          as SendTestAlertRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendTestAlertRequest() / SendTestAlertRequest.new instead')
  static SendTestAlertRequest create() => SendTestAlertRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendTestAlertRequest._();
  @$core.override
  SendTestAlertRequest createEmptyInstance() => SendTestAlertRequest._();
  @$core.pragma('dart2js:noInline')
  static SendTestAlertRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendTestAlertRequest>(
          SendTestAlertRequest.$_createMessage);
  static SendTestAlertRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// GIFT, SUBSCRIBER or RAID; UNSPECIFIED = GIFT.
  @$pb.TagNumber(2)
  AlertKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(AlertKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);
}

class SendTestAlertResponse extends $pb.GeneratedMessage {
  factory SendTestAlertResponse({
    $core.int? overlayCount,
  }) {
    final result = SendTestAlertResponse._();
    if (overlayCount != null) result.overlayCount = overlayCount;
    return result;
  }

  SendTestAlertResponse._();

  factory SendTestAlertResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestAlertResponse()..mergeFromBuffer(data, registry);
  factory SendTestAlertResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestAlertResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendTestAlertResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: SendTestAlertResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'overlayCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestAlertResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestAlertResponse copyWith(
          void Function(SendTestAlertResponse) updates) =>
      super.copyWith((message) => updates(message as SendTestAlertResponse))
          as SendTestAlertResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendTestAlertResponse() / SendTestAlertResponse.new instead')
  static SendTestAlertResponse create() => SendTestAlertResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendTestAlertResponse._();
  @$core.override
  SendTestAlertResponse createEmptyInstance() => SendTestAlertResponse._();
  @$core.pragma('dart2js:noInline')
  static SendTestAlertResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendTestAlertResponse>(
          SendTestAlertResponse.$_createMessage);
  static SendTestAlertResponse? _defaultInstance;

  /// Alert boxes the sample was sent to.
  @$pb.TagNumber(1)
  $core.int get overlayCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set overlayCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayCount() => $_clearField(1);
}

/// Something an alert box announces.
class Alert extends $pb.GeneratedMessage {
  factory Alert({
    AlertKind? kind,
    $core.String? name,
    $0.Image? avatar,
    $fixnum.Int64? coins,
    $core.int? tier,
    $core.String? message,
    $fixnum.Int64? viewerCount,
    $core.bool? test,
  }) {
    final result = Alert._();
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (avatar != null) result.avatar = avatar;
    if (coins != null) result.coins = coins;
    if (tier != null) result.tier = tier;
    if (message != null) result.message = message;
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (test != null) result.test = test;
    return result;
  }

  Alert._();

  factory Alert.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Alert()..mergeFromBuffer(data, registry);
  factory Alert.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Alert()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Alert',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Alert.$_createMessage)
    ..aE<AlertKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: AlertKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(3, _omitFieldNames ? '' : 'avatar',
        subBuilder: $0.Image.$_createMessage)
    ..aInt64(4, _omitFieldNames ? '' : 'coins')
    ..aI(5, _omitFieldNames ? '' : 'tier')
    ..aOS(6, _omitFieldNames ? '' : 'message')
    ..aInt64(7, _omitFieldNames ? '' : 'viewerCount')
    ..aOB(8, _omitFieldNames ? '' : 'test')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Alert clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Alert copyWith(void Function(Alert) updates) =>
      super.copyWith((message) => updates(message as Alert)) as Alert;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Alert() / Alert.new instead')
  static Alert create() => Alert._();
  static $pb.GeneratedMessage $_createMessage() => Alert._();
  @$core.override
  Alert createEmptyInstance() => Alert._();
  @$core.pragma('dart2js:noInline')
  static Alert getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Alert>(Alert.$_createMessage);
  static Alert? _defaultInstance;

  @$pb.TagNumber(1)
  AlertKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(AlertKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Who: the gift's sender, the new subscriber, or the raiding channel's name.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Image get avatar => $_getN(2);
  @$pb.TagNumber(3)
  set avatar($0.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAvatar() => $_has(2);
  @$pb.TagNumber(3)
  void clearAvatar() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Image ensureAvatar() => $_ensure(2);

  /// Gifts: coins, tier and message.
  @$pb.TagNumber(4)
  $fixnum.Int64 get coins => $_getI64(3);
  @$pb.TagNumber(4)
  set coins($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCoins() => $_has(3);
  @$pb.TagNumber(4)
  void clearCoins() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get tier => $_getIZ(4);
  @$pb.TagNumber(5)
  set tier($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTier() => $_has(4);
  @$pb.TagNumber(5)
  void clearTier() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get message => $_getSZ(5);
  @$pb.TagNumber(6)
  set message($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMessage() => $_has(5);
  @$pb.TagNumber(6)
  void clearMessage() => $_clearField(6);

  /// Raids: viewers that came along.
  @$pb.TagNumber(7)
  $fixnum.Int64 get viewerCount => $_getI64(6);
  @$pb.TagNumber(7)
  set viewerCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasViewerCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearViewerCount() => $_clearField(7);

  /// A sample sent with SendTestAlert.
  @$pb.TagNumber(8)
  $core.bool get test => $_getBF(7);
  @$pb.TagNumber(8)
  set test($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTest() => $_has(7);
  @$pb.TagNumber(8)
  void clearTest() => $_clearField(8);
}

/// Viewers at one moment.
class ViewerSample extends $pb.GeneratedMessage {
  factory ViewerSample({
    $1.Timestamp? at,
    $fixnum.Int64? viewers,
  }) {
    final result = ViewerSample._();
    if (at != null) result.at = at;
    if (viewers != null) result.viewers = viewers;
    return result;
  }

  ViewerSample._();

  factory ViewerSample.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ViewerSample()..mergeFromBuffer(data, registry);
  factory ViewerSample.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ViewerSample()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ViewerSample',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ViewerSample.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'at',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'viewers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ViewerSample clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ViewerSample copyWith(void Function(ViewerSample) updates) =>
      super.copyWith((message) => updates(message as ViewerSample))
          as ViewerSample;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ViewerSample() / ViewerSample.new instead')
  static ViewerSample create() => ViewerSample._();
  static $pb.GeneratedMessage $_createMessage() => ViewerSample._();
  @$core.override
  ViewerSample createEmptyInstance() => ViewerSample._();
  @$core.pragma('dart2js:noInline')
  static ViewerSample getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ViewerSample>(
          ViewerSample.$_createMessage);
  static ViewerSample? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get at => $_getN(0);
  @$pb.TagNumber(1)
  set at($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureAt() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get viewers => $_getI64(1);
  @$pb.TagNumber(2)
  set viewers($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewers() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewers() => $_clearField(2);
}

class RealtimeStats extends $pb.GeneratedMessage {
  factory RealtimeStats({
    StreamStatus? status,
    $core.bool? encoderConnected,
    $fixnum.Int64? viewers,
    $fixnum.Int64? peakViewers,
    $fixnum.Int64? uptimeSeconds,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? chatMessageCount,
    $fixnum.Int64? chatMessagesPerMinute,
    $fixnum.Int64? giftCoins,
    $fixnum.Int64? giftCount,
    $fixnum.Int64? newSubscribers,
    $core.Iterable<ViewerSample>? viewerSamples,
  }) {
    final result = RealtimeStats._();
    if (status != null) result.status = status;
    if (encoderConnected != null) result.encoderConnected = encoderConnected;
    if (viewers != null) result.viewers = viewers;
    if (peakViewers != null) result.peakViewers = peakViewers;
    if (uptimeSeconds != null) result.uptimeSeconds = uptimeSeconds;
    if (likeCount != null) result.likeCount = likeCount;
    if (chatMessageCount != null) result.chatMessageCount = chatMessageCount;
    if (chatMessagesPerMinute != null)
      result.chatMessagesPerMinute = chatMessagesPerMinute;
    if (giftCoins != null) result.giftCoins = giftCoins;
    if (giftCount != null) result.giftCount = giftCount;
    if (newSubscribers != null) result.newSubscribers = newSubscribers;
    if (viewerSamples != null) result.viewerSamples.addAll(viewerSamples);
    return result;
  }

  RealtimeStats._();

  factory RealtimeStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RealtimeStats()..mergeFromBuffer(data, registry);
  factory RealtimeStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RealtimeStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RealtimeStats',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: RealtimeStats.$_createMessage)
    ..aE<StreamStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: StreamStatus.values)
    ..aOB(2, _omitFieldNames ? '' : 'encoderConnected')
    ..aInt64(3, _omitFieldNames ? '' : 'viewers')
    ..aInt64(4, _omitFieldNames ? '' : 'peakViewers')
    ..aInt64(5, _omitFieldNames ? '' : 'uptimeSeconds')
    ..aInt64(6, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(7, _omitFieldNames ? '' : 'chatMessageCount')
    ..aInt64(8, _omitFieldNames ? '' : 'chatMessagesPerMinute')
    ..aInt64(9, _omitFieldNames ? '' : 'giftCoins')
    ..aInt64(10, _omitFieldNames ? '' : 'giftCount')
    ..aInt64(11, _omitFieldNames ? '' : 'newSubscribers')
    ..pPM<ViewerSample>(12, _omitFieldNames ? '' : 'viewerSamples',
        subBuilder: ViewerSample.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RealtimeStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RealtimeStats copyWith(void Function(RealtimeStats) updates) =>
      super.copyWith((message) => updates(message as RealtimeStats))
          as RealtimeStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RealtimeStats() / RealtimeStats.new instead')
  static RealtimeStats create() => RealtimeStats._();
  static $pb.GeneratedMessage $_createMessage() => RealtimeStats._();
  @$core.override
  RealtimeStats createEmptyInstance() => RealtimeStats._();
  @$core.pragma('dart2js:noInline')
  static RealtimeStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RealtimeStats>(
          RealtimeStats.$_createMessage);
  static RealtimeStats? _defaultInstance;

  @$pb.TagNumber(1)
  StreamStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(StreamStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get encoderConnected => $_getBF(1);
  @$pb.TagNumber(2)
  set encoderConnected($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEncoderConnected() => $_has(1);
  @$pb.TagNumber(2)
  void clearEncoderConnected() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get viewers => $_getI64(2);
  @$pb.TagNumber(3)
  set viewers($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewers() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewers() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get peakViewers => $_getI64(3);
  @$pb.TagNumber(4)
  set peakViewers($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPeakViewers() => $_has(3);
  @$pb.TagNumber(4)
  void clearPeakViewers() => $_clearField(4);

  /// Seconds on air so far.
  @$pb.TagNumber(5)
  $fixnum.Int64 get uptimeSeconds => $_getI64(4);
  @$pb.TagNumber(5)
  set uptimeSeconds($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasUptimeSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearUptimeSeconds() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get likeCount => $_getI64(5);
  @$pb.TagNumber(6)
  set likeCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLikeCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearLikeCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get chatMessageCount => $_getI64(6);
  @$pb.TagNumber(7)
  set chatMessageCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasChatMessageCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearChatMessageCount() => $_clearField(7);

  /// Messages in the last minute.
  @$pb.TagNumber(8)
  $fixnum.Int64 get chatMessagesPerMinute => $_getI64(7);
  @$pb.TagNumber(8)
  set chatMessagesPerMinute($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasChatMessagesPerMinute() => $_has(7);
  @$pb.TagNumber(8)
  void clearChatMessagesPerMinute() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get giftCoins => $_getI64(8);
  @$pb.TagNumber(9)
  set giftCoins($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasGiftCoins() => $_has(8);
  @$pb.TagNumber(9)
  void clearGiftCoins() => $_clearField(9);

  @$pb.TagNumber(10)
  $fixnum.Int64 get giftCount => $_getI64(9);
  @$pb.TagNumber(10)
  set giftCount($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasGiftCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearGiftCount() => $_clearField(10);

  @$pb.TagNumber(11)
  $fixnum.Int64 get newSubscribers => $_getI64(10);
  @$pb.TagNumber(11)
  set newSubscribers($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasNewSubscribers() => $_has(10);
  @$pb.TagNumber(11)
  void clearNewSubscribers() => $_clearField(11);

  /// One sample a minute, the last half hour.
  @$pb.TagNumber(12)
  $pb.PbList<ViewerSample> get viewerSamples => $_getList(11);
}

class GetRealtimeStatsRequest extends $pb.GeneratedMessage {
  factory GetRealtimeStatsRequest({
    $core.String? streamId,
  }) {
    final result = GetRealtimeStatsRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  GetRealtimeStatsRequest._();

  factory GetRealtimeStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeStatsRequest()..mergeFromBuffer(data, registry);
  factory GetRealtimeStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRealtimeStatsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetRealtimeStatsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeStatsRequest copyWith(
          void Function(GetRealtimeStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetRealtimeStatsRequest))
          as GetRealtimeStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRealtimeStatsRequest() / GetRealtimeStatsRequest.new instead')
  static GetRealtimeStatsRequest create() => GetRealtimeStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRealtimeStatsRequest._();
  @$core.override
  GetRealtimeStatsRequest createEmptyInstance() => GetRealtimeStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRealtimeStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRealtimeStatsRequest>(
          GetRealtimeStatsRequest.$_createMessage);
  static GetRealtimeStatsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class GetRealtimeStatsResponse extends $pb.GeneratedMessage {
  factory GetRealtimeStatsResponse({
    RealtimeStats? stats,
  }) {
    final result = GetRealtimeStatsResponse._();
    if (stats != null) result.stats = stats;
    return result;
  }

  GetRealtimeStatsResponse._();

  factory GetRealtimeStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeStatsResponse()..mergeFromBuffer(data, registry);
  factory GetRealtimeStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRealtimeStatsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetRealtimeStatsResponse.$_createMessage)
    ..aOM<RealtimeStats>(1, _omitFieldNames ? '' : 'stats',
        subBuilder: RealtimeStats.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeStatsResponse copyWith(
          void Function(GetRealtimeStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetRealtimeStatsResponse))
          as GetRealtimeStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRealtimeStatsResponse() / GetRealtimeStatsResponse.new instead')
  static GetRealtimeStatsResponse create() => GetRealtimeStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRealtimeStatsResponse._();
  @$core.override
  GetRealtimeStatsResponse createEmptyInstance() =>
      GetRealtimeStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRealtimeStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRealtimeStatsResponse>(
          GetRealtimeStatsResponse.$_createMessage);
  static GetRealtimeStatsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RealtimeStats get stats => $_getN(0);
  @$pb.TagNumber(1)
  set stats(RealtimeStats value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStats() => $_has(0);
  @$pb.TagNumber(1)
  void clearStats() => $_clearField(1);
  @$pb.TagNumber(1)
  RealtimeStats ensureStats() => $_ensure(0);
}

/// The headline numbers of a stream.
class StreamReport extends $pb.GeneratedMessage {
  factory StreamReport({
    StreamSummary? stream,
    $fixnum.Int64? durationSeconds,
    $fixnum.Int64? peakViewers,
    $core.double? averageViewers,
    $fixnum.Int64? chatMessageCount,
    $fixnum.Int64? newSubscribers,
    $fixnum.Int64? giftCoins,
    $fixnum.Int64? giftNetCoins,
    $fixnum.Int64? giftCount,
    $fixnum.Int64? likeCount,
  }) {
    final result = StreamReport._();
    if (stream != null) result.stream = stream;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (peakViewers != null) result.peakViewers = peakViewers;
    if (averageViewers != null) result.averageViewers = averageViewers;
    if (chatMessageCount != null) result.chatMessageCount = chatMessageCount;
    if (newSubscribers != null) result.newSubscribers = newSubscribers;
    if (giftCoins != null) result.giftCoins = giftCoins;
    if (giftNetCoins != null) result.giftNetCoins = giftNetCoins;
    if (giftCount != null) result.giftCount = giftCount;
    if (likeCount != null) result.likeCount = likeCount;
    return result;
  }

  StreamReport._();

  factory StreamReport.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamReport()..mergeFromBuffer(data, registry);
  factory StreamReport.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamReport()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamReport',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamReport.$_createMessage)
    ..aOM<StreamSummary>(1, _omitFieldNames ? '' : 'stream',
        subBuilder: StreamSummary.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'durationSeconds')
    ..aInt64(3, _omitFieldNames ? '' : 'peakViewers')
    ..aD(4, _omitFieldNames ? '' : 'averageViewers')
    ..aInt64(5, _omitFieldNames ? '' : 'chatMessageCount')
    ..aInt64(6, _omitFieldNames ? '' : 'newSubscribers')
    ..aInt64(7, _omitFieldNames ? '' : 'giftCoins')
    ..aInt64(8, _omitFieldNames ? '' : 'giftNetCoins')
    ..aInt64(9, _omitFieldNames ? '' : 'giftCount')
    ..aInt64(10, _omitFieldNames ? '' : 'likeCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamReport clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamReport copyWith(void Function(StreamReport) updates) =>
      super.copyWith((message) => updates(message as StreamReport))
          as StreamReport;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamReport() / StreamReport.new instead')
  static StreamReport create() => StreamReport._();
  static $pb.GeneratedMessage $_createMessage() => StreamReport._();
  @$core.override
  StreamReport createEmptyInstance() => StreamReport._();
  @$core.pragma('dart2js:noInline')
  static StreamReport getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamReport>(
          StreamReport.$_createMessage);
  static StreamReport? _defaultInstance;

  @$pb.TagNumber(1)
  StreamSummary get stream => $_getN(0);
  @$pb.TagNumber(1)
  set stream(StreamSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStream() => $_has(0);
  @$pb.TagNumber(1)
  void clearStream() => $_clearField(1);
  @$pb.TagNumber(1)
  StreamSummary ensureStream() => $_ensure(0);

  /// Seconds on air.
  @$pb.TagNumber(2)
  $fixnum.Int64 get durationSeconds => $_getI64(1);
  @$pb.TagNumber(2)
  set durationSeconds($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDurationSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearDurationSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get peakViewers => $_getI64(2);
  @$pb.TagNumber(3)
  set peakViewers($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPeakViewers() => $_has(2);
  @$pb.TagNumber(3)
  void clearPeakViewers() => $_clearField(3);

  /// Mean of the per-minute samples.
  @$pb.TagNumber(4)
  $core.double get averageViewers => $_getN(3);
  @$pb.TagNumber(4)
  set averageViewers($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAverageViewers() => $_has(3);
  @$pb.TagNumber(4)
  void clearAverageViewers() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get chatMessageCount => $_getI64(4);
  @$pb.TagNumber(5)
  set chatMessageCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasChatMessageCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearChatMessageCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get newSubscribers => $_getI64(5);
  @$pb.TagNumber(6)
  set newSubscribers($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNewSubscribers() => $_has(5);
  @$pb.TagNumber(6)
  void clearNewSubscribers() => $_clearField(6);

  /// Coins received in gifts, before and after the platform fee.
  @$pb.TagNumber(7)
  $fixnum.Int64 get giftCoins => $_getI64(6);
  @$pb.TagNumber(7)
  set giftCoins($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGiftCoins() => $_has(6);
  @$pb.TagNumber(7)
  void clearGiftCoins() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get giftNetCoins => $_getI64(7);
  @$pb.TagNumber(8)
  set giftNetCoins($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasGiftNetCoins() => $_has(7);
  @$pb.TagNumber(8)
  void clearGiftNetCoins() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get giftCount => $_getI64(8);
  @$pb.TagNumber(9)
  set giftCount($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasGiftCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearGiftCount() => $_clearField(9);

  @$pb.TagNumber(10)
  $fixnum.Int64 get likeCount => $_getI64(9);
  @$pb.TagNumber(10)
  set likeCount($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasLikeCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearLikeCount() => $_clearField(10);
}

class StreamAnalytics extends $pb.GeneratedMessage {
  factory StreamAnalytics({
    StreamReport? report,
    $fixnum.Int64? uniqueViewers,
    $fixnum.Int64? watchSeconds,
    $core.double? averageWatchSeconds,
    $fixnum.Int64? uniqueChatters,
    $core.Iterable<ViewerSample>? viewerSamples,
    $core.Iterable<Supporter>? topSupporters,
  }) {
    final result = StreamAnalytics._();
    if (report != null) result.report = report;
    if (uniqueViewers != null) result.uniqueViewers = uniqueViewers;
    if (watchSeconds != null) result.watchSeconds = watchSeconds;
    if (averageWatchSeconds != null)
      result.averageWatchSeconds = averageWatchSeconds;
    if (uniqueChatters != null) result.uniqueChatters = uniqueChatters;
    if (viewerSamples != null) result.viewerSamples.addAll(viewerSamples);
    if (topSupporters != null) result.topSupporters.addAll(topSupporters);
    return result;
  }

  StreamAnalytics._();

  factory StreamAnalytics.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamAnalytics()..mergeFromBuffer(data, registry);
  factory StreamAnalytics.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamAnalytics()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamAnalytics',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamAnalytics.$_createMessage)
    ..aOM<StreamReport>(1, _omitFieldNames ? '' : 'report',
        subBuilder: StreamReport.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'uniqueViewers')
    ..aInt64(3, _omitFieldNames ? '' : 'watchSeconds')
    ..aD(4, _omitFieldNames ? '' : 'averageWatchSeconds')
    ..aInt64(5, _omitFieldNames ? '' : 'uniqueChatters')
    ..pPM<ViewerSample>(6, _omitFieldNames ? '' : 'viewerSamples',
        subBuilder: ViewerSample.$_createMessage)
    ..pPM<Supporter>(7, _omitFieldNames ? '' : 'topSupporters',
        subBuilder: Supporter.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamAnalytics clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamAnalytics copyWith(void Function(StreamAnalytics) updates) =>
      super.copyWith((message) => updates(message as StreamAnalytics))
          as StreamAnalytics;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamAnalytics() / StreamAnalytics.new instead')
  static StreamAnalytics create() => StreamAnalytics._();
  static $pb.GeneratedMessage $_createMessage() => StreamAnalytics._();
  @$core.override
  StreamAnalytics createEmptyInstance() => StreamAnalytics._();
  @$core.pragma('dart2js:noInline')
  static StreamAnalytics getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamAnalytics>(
          StreamAnalytics.$_createMessage);
  static StreamAnalytics? _defaultInstance;

  @$pb.TagNumber(1)
  StreamReport get report => $_getN(0);
  @$pb.TagNumber(1)
  set report(StreamReport value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReport() => $_has(0);
  @$pb.TagNumber(1)
  void clearReport() => $_clearField(1);
  @$pb.TagNumber(1)
  StreamReport ensureReport() => $_ensure(0);

  /// Distinct viewers (accounts and anonymous clients) and what they
  /// watched in total, from the players' heartbeats.
  @$pb.TagNumber(2)
  $fixnum.Int64 get uniqueViewers => $_getI64(1);
  @$pb.TagNumber(2)
  set uniqueViewers($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUniqueViewers() => $_has(1);
  @$pb.TagNumber(2)
  void clearUniqueViewers() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get watchSeconds => $_getI64(2);
  @$pb.TagNumber(3)
  set watchSeconds($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchSeconds() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get averageWatchSeconds => $_getN(3);
  @$pb.TagNumber(4)
  set averageWatchSeconds($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAverageWatchSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearAverageWatchSeconds() => $_clearField(4);

  /// Distinct members who wrote in chat.
  @$pb.TagNumber(5)
  $fixnum.Int64 get uniqueChatters => $_getI64(4);
  @$pb.TagNumber(5)
  set uniqueChatters($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasUniqueChatters() => $_has(4);
  @$pb.TagNumber(5)
  void clearUniqueChatters() => $_clearField(5);

  /// One sample a minute over the whole stream.
  @$pb.TagNumber(6)
  $pb.PbList<ViewerSample> get viewerSamples => $_getList(5);

  /// The five biggest supporters.
  @$pb.TagNumber(7)
  $pb.PbList<Supporter> get topSupporters => $_getList(6);
}

class GetStreamAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetStreamAnalyticsRequest({
    $core.String? streamId,
  }) {
    final result = GetStreamAnalyticsRequest._();
    if (streamId != null) result.streamId = streamId;
    return result;
  }

  GetStreamAnalyticsRequest._();

  factory GetStreamAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetStreamAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreamAnalyticsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetStreamAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamAnalyticsRequest copyWith(
          void Function(GetStreamAnalyticsRequest) updates) =>
      super.copyWith((message) => updates(message as GetStreamAnalyticsRequest))
          as GetStreamAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStreamAnalyticsRequest() / GetStreamAnalyticsRequest.new instead')
  static GetStreamAnalyticsRequest create() => GetStreamAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetStreamAnalyticsRequest._();
  @$core.override
  GetStreamAnalyticsRequest createEmptyInstance() =>
      GetStreamAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStreamAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStreamAnalyticsRequest>(
          GetStreamAnalyticsRequest.$_createMessage);
  static GetStreamAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);
}

class GetStreamAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetStreamAnalyticsResponse({
    StreamAnalytics? analytics,
  }) {
    final result = GetStreamAnalyticsResponse._();
    if (analytics != null) result.analytics = analytics;
    return result;
  }

  GetStreamAnalyticsResponse._();

  factory GetStreamAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetStreamAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStreamAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStreamAnalyticsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: GetStreamAnalyticsResponse.$_createMessage)
    ..aOM<StreamAnalytics>(1, _omitFieldNames ? '' : 'analytics',
        subBuilder: StreamAnalytics.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStreamAnalyticsResponse copyWith(
          void Function(GetStreamAnalyticsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetStreamAnalyticsResponse))
          as GetStreamAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStreamAnalyticsResponse() / GetStreamAnalyticsResponse.new instead')
  static GetStreamAnalyticsResponse create() => GetStreamAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetStreamAnalyticsResponse._();
  @$core.override
  GetStreamAnalyticsResponse createEmptyInstance() =>
      GetStreamAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStreamAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStreamAnalyticsResponse>(
          GetStreamAnalyticsResponse.$_createMessage);
  static GetStreamAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  StreamAnalytics get analytics => $_getN(0);
  @$pb.TagNumber(1)
  set analytics(StreamAnalytics value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnalytics() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnalytics() => $_clearField(1);
  @$pb.TagNumber(1)
  StreamAnalytics ensureAnalytics() => $_ensure(0);
}

class ListStreamReportsRequest extends $pb.GeneratedMessage {
  factory ListStreamReportsRequest({
    $core.String? channelId,
    $0.PageRequest? page,
  }) {
    final result = ListStreamReportsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (page != null) result.page = page;
    return result;
  }

  ListStreamReportsRequest._();

  factory ListStreamReportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreamReportsRequest()..mergeFromBuffer(data, registry);
  factory ListStreamReportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreamReportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStreamReportsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListStreamReportsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreamReportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreamReportsRequest copyWith(
          void Function(ListStreamReportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListStreamReportsRequest))
          as ListStreamReportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStreamReportsRequest() / ListStreamReportsRequest.new instead')
  static ListStreamReportsRequest create() => ListStreamReportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStreamReportsRequest._();
  @$core.override
  ListStreamReportsRequest createEmptyInstance() =>
      ListStreamReportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStreamReportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStreamReportsRequest>(
          ListStreamReportsRequest.$_createMessage);
  static ListStreamReportsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListStreamReportsResponse extends $pb.GeneratedMessage {
  factory ListStreamReportsResponse({
    $core.Iterable<StreamReport>? reports,
    $0.PageInfo? page,
  }) {
    final result = ListStreamReportsResponse._();
    if (reports != null) result.reports.addAll(reports);
    if (page != null) result.page = page;
    return result;
  }

  ListStreamReportsResponse._();

  factory ListStreamReportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreamReportsResponse()..mergeFromBuffer(data, registry);
  factory ListStreamReportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStreamReportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStreamReportsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ListStreamReportsResponse.$_createMessage)
    ..pPM<StreamReport>(1, _omitFieldNames ? '' : 'reports',
        subBuilder: StreamReport.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreamReportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStreamReportsResponse copyWith(
          void Function(ListStreamReportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListStreamReportsResponse))
          as ListStreamReportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStreamReportsResponse() / ListStreamReportsResponse.new instead')
  static ListStreamReportsResponse create() => ListStreamReportsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListStreamReportsResponse._();
  @$core.override
  ListStreamReportsResponse createEmptyInstance() =>
      ListStreamReportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStreamReportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStreamReportsResponse>(
          ListStreamReportsResponse.$_createMessage);
  static ListStreamReportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StreamReport> get reports => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// Numbers that change while a stream is on air.
class StreamStats extends $pb.GeneratedMessage {
  factory StreamStats({
    $core.String? streamId,
    $fixnum.Int64? viewerCount,
    $fixnum.Int64? peakViewerCount,
    $fixnum.Int64? likeCount,
  }) {
    final result = StreamStats._();
    if (streamId != null) result.streamId = streamId;
    if (viewerCount != null) result.viewerCount = viewerCount;
    if (peakViewerCount != null) result.peakViewerCount = peakViewerCount;
    if (likeCount != null) result.likeCount = likeCount;
    return result;
  }

  StreamStats._();

  factory StreamStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStats()..mergeFromBuffer(data, registry);
  factory StreamStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamStats',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: StreamStats.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aInt64(2, _omitFieldNames ? '' : 'viewerCount')
    ..aInt64(3, _omitFieldNames ? '' : 'peakViewerCount')
    ..aInt64(4, _omitFieldNames ? '' : 'likeCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStats copyWith(void Function(StreamStats) updates) =>
      super.copyWith((message) => updates(message as StreamStats))
          as StreamStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamStats() / StreamStats.new instead')
  static StreamStats create() => StreamStats._();
  static $pb.GeneratedMessage $_createMessage() => StreamStats._();
  @$core.override
  StreamStats createEmptyInstance() => StreamStats._();
  @$core.pragma('dart2js:noInline')
  static StreamStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamStats>(
          StreamStats.$_createMessage);
  static StreamStats? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get viewerCount => $_getI64(1);
  @$pb.TagNumber(2)
  set viewerCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewerCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewerCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get peakViewerCount => $_getI64(2);
  @$pb.TagNumber(3)
  set peakViewerCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPeakViewerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPeakViewerCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get likeCount => $_getI64(3);
  @$pb.TagNumber(4)
  set likeCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLikeCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearLikeCount() => $_clearField(4);
}

class ChatMessageDeleted extends $pb.GeneratedMessage {
  factory ChatMessageDeleted({
    $core.String? streamId,
    $core.String? messageId,
  }) {
    final result = ChatMessageDeleted._();
    if (streamId != null) result.streamId = streamId;
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  ChatMessageDeleted._();

  factory ChatMessageDeleted.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatMessageDeleted()..mergeFromBuffer(data, registry);
  factory ChatMessageDeleted.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatMessageDeleted()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatMessageDeleted',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatMessageDeleted.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatMessageDeleted clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatMessageDeleted copyWith(void Function(ChatMessageDeleted) updates) =>
      super.copyWith((message) => updates(message as ChatMessageDeleted))
          as ChatMessageDeleted;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatMessageDeleted() / ChatMessageDeleted.new instead')
  static ChatMessageDeleted create() => ChatMessageDeleted._();
  static $pb.GeneratedMessage $_createMessage() => ChatMessageDeleted._();
  @$core.override
  ChatMessageDeleted createEmptyInstance() => ChatMessageDeleted._();
  @$core.pragma('dart2js:noInline')
  static ChatMessageDeleted getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatMessageDeleted>(
          ChatMessageDeleted.$_createMessage);
  static ChatMessageDeleted? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get messageId => $_getSZ(1);
  @$pb.TagNumber(2)
  set messageId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessageId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessageId() => $_clearField(2);
}

/// Every message of one user was removed (a ban with `delete_messages`).
class ChatUserCleared extends $pb.GeneratedMessage {
  factory ChatUserCleared({
    $core.String? streamId,
    $core.String? userId,
  }) {
    final result = ChatUserCleared._();
    if (streamId != null) result.streamId = streamId;
    if (userId != null) result.userId = userId;
    return result;
  }

  ChatUserCleared._();

  factory ChatUserCleared.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatUserCleared()..mergeFromBuffer(data, registry);
  factory ChatUserCleared.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatUserCleared()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatUserCleared',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatUserCleared.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatUserCleared clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatUserCleared copyWith(void Function(ChatUserCleared) updates) =>
      super.copyWith((message) => updates(message as ChatUserCleared))
          as ChatUserCleared;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatUserCleared() / ChatUserCleared.new instead')
  static ChatUserCleared create() => ChatUserCleared._();
  static $pb.GeneratedMessage $_createMessage() => ChatUserCleared._();
  @$core.override
  ChatUserCleared createEmptyInstance() => ChatUserCleared._();
  @$core.pragma('dart2js:noInline')
  static ChatUserCleared getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatUserCleared>(
          ChatUserCleared.$_createMessage);
  static ChatUserCleared? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class ChatPinChanged extends $pb.GeneratedMessage {
  factory ChatPinChanged({
    $core.String? streamId,
    ChatMessage? message,
  }) {
    final result = ChatPinChanged._();
    if (streamId != null) result.streamId = streamId;
    if (message != null) result.message = message;
    return result;
  }

  ChatPinChanged._();

  factory ChatPinChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatPinChanged()..mergeFromBuffer(data, registry);
  factory ChatPinChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatPinChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatPinChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatPinChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<ChatMessage>(2, _omitFieldNames ? '' : 'message',
        subBuilder: ChatMessage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatPinChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatPinChanged copyWith(void Function(ChatPinChanged) updates) =>
      super.copyWith((message) => updates(message as ChatPinChanged))
          as ChatPinChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatPinChanged() / ChatPinChanged.new instead')
  static ChatPinChanged create() => ChatPinChanged._();
  static $pb.GeneratedMessage $_createMessage() => ChatPinChanged._();
  @$core.override
  ChatPinChanged createEmptyInstance() => ChatPinChanged._();
  @$core.pragma('dart2js:noInline')
  static ChatPinChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChatPinChanged>(
          ChatPinChanged.$_createMessage);
  static ChatPinChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  /// Unset = nothing is pinned any more.
  @$pb.TagNumber(2)
  ChatMessage get message => $_getN(1);
  @$pb.TagNumber(2)
  set message(ChatMessage value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);
  @$pb.TagNumber(2)
  ChatMessage ensureMessage() => $_ensure(1);
}

class ChatSettingsChanged extends $pb.GeneratedMessage {
  factory ChatSettingsChanged({
    $core.String? streamId,
    ChatSettings? chat,
  }) {
    final result = ChatSettingsChanged._();
    if (streamId != null) result.streamId = streamId;
    if (chat != null) result.chat = chat;
    return result;
  }

  ChatSettingsChanged._();

  factory ChatSettingsChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatSettingsChanged()..mergeFromBuffer(data, registry);
  factory ChatSettingsChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatSettingsChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatSettingsChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatSettingsChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<ChatSettings>(2, _omitFieldNames ? '' : 'chat',
        subBuilder: ChatSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatSettingsChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatSettingsChanged copyWith(void Function(ChatSettingsChanged) updates) =>
      super.copyWith((message) => updates(message as ChatSettingsChanged))
          as ChatSettingsChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ChatSettingsChanged() / ChatSettingsChanged.new instead')
  static ChatSettingsChanged create() => ChatSettingsChanged._();
  static $pb.GeneratedMessage $_createMessage() => ChatSettingsChanged._();
  @$core.override
  ChatSettingsChanged createEmptyInstance() => ChatSettingsChanged._();
  @$core.pragma('dart2js:noInline')
  static ChatSettingsChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatSettingsChanged>(
          ChatSettingsChanged.$_createMessage);
  static ChatSettingsChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  ChatSettings get chat => $_getN(1);
  @$pb.TagNumber(2)
  set chat(ChatSettings value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChat() => $_has(1);
  @$pb.TagNumber(2)
  void clearChat() => $_clearField(2);
  @$pb.TagNumber(2)
  ChatSettings ensureChat() => $_ensure(1);
}

/// The recipient was timed out or banned, or the restriction was lifted.
class ChatRestrictionChanged extends $pb.GeneratedMessage {
  factory ChatRestrictionChanged({
    $core.String? channelId,
    $core.bool? restricted,
    $1.Timestamp? expiresAt,
  }) {
    final result = ChatRestrictionChanged._();
    if (channelId != null) result.channelId = channelId;
    if (restricted != null) result.restricted = restricted;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  ChatRestrictionChanged._();

  factory ChatRestrictionChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatRestrictionChanged()..mergeFromBuffer(data, registry);
  factory ChatRestrictionChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatRestrictionChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatRestrictionChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: ChatRestrictionChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOB(2, _omitFieldNames ? '' : 'restricted')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatRestrictionChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatRestrictionChanged copyWith(
          void Function(ChatRestrictionChanged) updates) =>
      super.copyWith((message) => updates(message as ChatRestrictionChanged))
          as ChatRestrictionChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChatRestrictionChanged() / ChatRestrictionChanged.new instead')
  static ChatRestrictionChanged create() => ChatRestrictionChanged._();
  static $pb.GeneratedMessage $_createMessage() => ChatRestrictionChanged._();
  @$core.override
  ChatRestrictionChanged createEmptyInstance() => ChatRestrictionChanged._();
  @$core.pragma('dart2js:noInline')
  static ChatRestrictionChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatRestrictionChanged>(
          ChatRestrictionChanged.$_createMessage);
  static ChatRestrictionChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get restricted => $_getBF(1);
  @$pb.TagNumber(2)
  set restricted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRestricted() => $_has(1);
  @$pb.TagNumber(2)
  void clearRestricted() => $_clearField(2);

  /// Unset = banned for good (when `restricted`).
  @$pb.TagNumber(3)
  $1.Timestamp get expiresAt => $_getN(2);
  @$pb.TagNumber(3)
  set expiresAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiresAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiresAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureExpiresAt() => $_ensure(2);
}

/// The stream ended with a raid: players move on to `target`.
class Raid extends $pb.GeneratedMessage {
  factory Raid({
    $core.String? streamId,
    StreamSummary? target,
    $fixnum.Int64? viewerCount,
  }) {
    final result = Raid._();
    if (streamId != null) result.streamId = streamId;
    if (target != null) result.target = target;
    if (viewerCount != null) result.viewerCount = viewerCount;
    return result;
  }

  Raid._();

  factory Raid.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Raid()..mergeFromBuffer(data, registry);
  factory Raid.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Raid()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Raid',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: Raid.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOM<StreamSummary>(2, _omitFieldNames ? '' : 'target',
        subBuilder: StreamSummary.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'viewerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Raid clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Raid copyWith(void Function(Raid) updates) =>
      super.copyWith((message) => updates(message as Raid)) as Raid;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Raid() / Raid.new instead')
  static Raid create() => Raid._();
  static $pb.GeneratedMessage $_createMessage() => Raid._();
  @$core.override
  Raid createEmptyInstance() => Raid._();
  @$core.pragma('dart2js:noInline')
  static Raid getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Raid>(Raid.$_createMessage);
  static Raid? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  StreamSummary get target => $_getN(1);
  @$pb.TagNumber(2)
  set target(StreamSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTarget() => $_has(1);
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField(2);
  @$pb.TagNumber(2)
  StreamSummary ensureTarget() => $_ensure(1);

  @$pb.TagNumber(3)
  $fixnum.Int64 get viewerCount => $_getI64(2);
  @$pb.TagNumber(3)
  set viewerCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewerCount() => $_clearField(3);
}

/// The encoder of the recipient's stream connected or disconnected.
class EncoderState extends $pb.GeneratedMessage {
  factory EncoderState({
    $core.String? streamId,
    $core.bool? connected,
    $core.String? protocol,
  }) {
    final result = EncoderState._();
    if (streamId != null) result.streamId = streamId;
    if (connected != null) result.connected = connected;
    if (protocol != null) result.protocol = protocol;
    return result;
  }

  EncoderState._();

  factory EncoderState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EncoderState()..mergeFromBuffer(data, registry);
  factory EncoderState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EncoderState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EncoderState',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: EncoderState.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'streamId')
    ..aOB(2, _omitFieldNames ? '' : 'connected')
    ..aOS(3, _omitFieldNames ? '' : 'protocol')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EncoderState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EncoderState copyWith(void Function(EncoderState) updates) =>
      super.copyWith((message) => updates(message as EncoderState))
          as EncoderState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EncoderState() / EncoderState.new instead')
  static EncoderState create() => EncoderState._();
  static $pb.GeneratedMessage $_createMessage() => EncoderState._();
  @$core.override
  EncoderState createEmptyInstance() => EncoderState._();
  @$core.pragma('dart2js:noInline')
  static EncoderState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EncoderState>(
          EncoderState.$_createMessage);
  static EncoderState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get streamId => $_getSZ(0);
  @$pb.TagNumber(1)
  set streamId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get connected => $_getBF(1);
  @$pb.TagNumber(2)
  set connected($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasConnected() => $_has(1);
  @$pb.TagNumber(2)
  void clearConnected() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get protocol => $_getSZ(2);
  @$pb.TagNumber(3)
  set protocol($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasProtocol() => $_has(2);
  @$pb.TagNumber(3)
  void clearProtocol() => $_clearField(3);
}

/// The widget's configuration changed (or its token was rotated: `revoked`):
/// reload with GetOverlay.
class OverlayChanged extends $pb.GeneratedMessage {
  factory OverlayChanged({
    $core.String? overlayId,
    $core.bool? revoked,
  }) {
    final result = OverlayChanged._();
    if (overlayId != null) result.overlayId = overlayId;
    if (revoked != null) result.revoked = revoked;
    return result;
  }

  OverlayChanged._();

  factory OverlayChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlayChanged()..mergeFromBuffer(data, registry);
  factory OverlayChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OverlayChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OverlayChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: OverlayChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'overlayId')
    ..aOB(2, _omitFieldNames ? '' : 'revoked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlayChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OverlayChanged copyWith(void Function(OverlayChanged) updates) =>
      super.copyWith((message) => updates(message as OverlayChanged))
          as OverlayChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OverlayChanged() / OverlayChanged.new instead')
  static OverlayChanged create() => OverlayChanged._();
  static $pb.GeneratedMessage $_createMessage() => OverlayChanged._();
  @$core.override
  OverlayChanged createEmptyInstance() => OverlayChanged._();
  @$core.pragma('dart2js:noInline')
  static OverlayChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<OverlayChanged>(
          OverlayChanged.$_createMessage);
  static OverlayChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get overlayId => $_getSZ(0);
  @$pb.TagNumber(1)
  set overlayId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOverlayId() => $_has(0);
  @$pb.TagNumber(1)
  void clearOverlayId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get revoked => $_getBF(1);
  @$pb.TagNumber(2)
  set revoked($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRevoked() => $_has(1);
  @$pb.TagNumber(2)
  void clearRevoked() => $_clearField(2);
}

enum LiveEvent_Event {
  streamUpdated,
  stats,
  chatMessage,
  chatMessageDeleted,
  chatUserCleared,
  chatPinChanged,
  chatSettingsChanged,
  chatRestrictionChanged,
  pollUpdated,
  raid,
  encoderState,
  clipUpdated,
  alert,
  goalProgress,
  overlayChanged,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// Topic `live:<stream id>`: stream_updated, stats, chat_message,
/// chat_message_deleted, chat_user_cleared, chat_pin_changed,
/// chat_settings_changed, poll_updated, raid.
/// To one user: chat_restriction_changed (the restricted user),
/// encoder_state and stream_updated (the streamer), clip_updated (the
/// clip's creator).
/// Topic `overlay:<token>` (one widget): chat_message, chat_message_deleted,
/// chat_user_cleared, alert, goal_progress, poll_updated, stream_updated,
/// overlay_changed, according to the widget's kind.
class LiveEvent extends $pb.GeneratedMessage {
  factory LiveEvent({
    StreamSummary? streamUpdated,
    StreamStats? stats,
    ChatMessage? chatMessage,
    ChatMessageDeleted? chatMessageDeleted,
    ChatUserCleared? chatUserCleared,
    ChatPinChanged? chatPinChanged,
    ChatSettingsChanged? chatSettingsChanged,
    ChatRestrictionChanged? chatRestrictionChanged,
    Poll? pollUpdated,
    Raid? raid,
    EncoderState? encoderState,
    Clip? clipUpdated,
    Alert? alert,
    GoalProgress? goalProgress,
    OverlayChanged? overlayChanged,
  }) {
    final result = LiveEvent._();
    if (streamUpdated != null) result.streamUpdated = streamUpdated;
    if (stats != null) result.stats = stats;
    if (chatMessage != null) result.chatMessage = chatMessage;
    if (chatMessageDeleted != null)
      result.chatMessageDeleted = chatMessageDeleted;
    if (chatUserCleared != null) result.chatUserCleared = chatUserCleared;
    if (chatPinChanged != null) result.chatPinChanged = chatPinChanged;
    if (chatSettingsChanged != null)
      result.chatSettingsChanged = chatSettingsChanged;
    if (chatRestrictionChanged != null)
      result.chatRestrictionChanged = chatRestrictionChanged;
    if (pollUpdated != null) result.pollUpdated = pollUpdated;
    if (raid != null) result.raid = raid;
    if (encoderState != null) result.encoderState = encoderState;
    if (clipUpdated != null) result.clipUpdated = clipUpdated;
    if (alert != null) result.alert = alert;
    if (goalProgress != null) result.goalProgress = goalProgress;
    if (overlayChanged != null) result.overlayChanged = overlayChanged;
    return result;
  }

  LiveEvent._();

  factory LiveEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LiveEvent()..mergeFromBuffer(data, registry);
  factory LiveEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LiveEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, LiveEvent_Event> _LiveEvent_EventByTag = {
    1: LiveEvent_Event.streamUpdated,
    2: LiveEvent_Event.stats,
    3: LiveEvent_Event.chatMessage,
    4: LiveEvent_Event.chatMessageDeleted,
    5: LiveEvent_Event.chatUserCleared,
    6: LiveEvent_Event.chatPinChanged,
    7: LiveEvent_Event.chatSettingsChanged,
    8: LiveEvent_Event.chatRestrictionChanged,
    9: LiveEvent_Event.pollUpdated,
    10: LiveEvent_Event.raid,
    11: LiveEvent_Event.encoderState,
    12: LiveEvent_Event.clipUpdated,
    13: LiveEvent_Event.alert,
    14: LiveEvent_Event.goalProgress,
    15: LiveEvent_Event.overlayChanged,
    0: LiveEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LiveEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.live.v1'),
      createEmptyInstance: LiveEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    ..aOM<StreamSummary>(1, _omitFieldNames ? '' : 'streamUpdated',
        subBuilder: StreamSummary.$_createMessage)
    ..aOM<StreamStats>(2, _omitFieldNames ? '' : 'stats',
        subBuilder: StreamStats.$_createMessage)
    ..aOM<ChatMessage>(3, _omitFieldNames ? '' : 'chatMessage',
        subBuilder: ChatMessage.$_createMessage)
    ..aOM<ChatMessageDeleted>(4, _omitFieldNames ? '' : 'chatMessageDeleted',
        subBuilder: ChatMessageDeleted.$_createMessage)
    ..aOM<ChatUserCleared>(5, _omitFieldNames ? '' : 'chatUserCleared',
        subBuilder: ChatUserCleared.$_createMessage)
    ..aOM<ChatPinChanged>(6, _omitFieldNames ? '' : 'chatPinChanged',
        subBuilder: ChatPinChanged.$_createMessage)
    ..aOM<ChatSettingsChanged>(7, _omitFieldNames ? '' : 'chatSettingsChanged',
        subBuilder: ChatSettingsChanged.$_createMessage)
    ..aOM<ChatRestrictionChanged>(
        8, _omitFieldNames ? '' : 'chatRestrictionChanged',
        subBuilder: ChatRestrictionChanged.$_createMessage)
    ..aOM<Poll>(9, _omitFieldNames ? '' : 'pollUpdated',
        subBuilder: Poll.$_createMessage)
    ..aOM<Raid>(10, _omitFieldNames ? '' : 'raid',
        subBuilder: Raid.$_createMessage)
    ..aOM<EncoderState>(11, _omitFieldNames ? '' : 'encoderState',
        subBuilder: EncoderState.$_createMessage)
    ..aOM<Clip>(12, _omitFieldNames ? '' : 'clipUpdated',
        subBuilder: Clip.$_createMessage)
    ..aOM<Alert>(13, _omitFieldNames ? '' : 'alert',
        subBuilder: Alert.$_createMessage)
    ..aOM<GoalProgress>(14, _omitFieldNames ? '' : 'goalProgress',
        subBuilder: GoalProgress.$_createMessage)
    ..aOM<OverlayChanged>(15, _omitFieldNames ? '' : 'overlayChanged',
        subBuilder: OverlayChanged.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LiveEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LiveEvent copyWith(void Function(LiveEvent) updates) =>
      super.copyWith((message) => updates(message as LiveEvent)) as LiveEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LiveEvent() / LiveEvent.new instead')
  static LiveEvent create() => LiveEvent._();
  static $pb.GeneratedMessage $_createMessage() => LiveEvent._();
  @$core.override
  LiveEvent createEmptyInstance() => LiveEvent._();
  @$core.pragma('dart2js:noInline')
  static LiveEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LiveEvent>(LiveEvent.$_createMessage);
  static LiveEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  LiveEvent_Event whichEvent() => _LiveEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  @$pb.TagNumber(13)
  @$pb.TagNumber(14)
  @$pb.TagNumber(15)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// The stream changed: went on air, ended, was edited.
  @$pb.TagNumber(1)
  StreamSummary get streamUpdated => $_getN(0);
  @$pb.TagNumber(1)
  set streamUpdated(StreamSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStreamUpdated() => $_has(0);
  @$pb.TagNumber(1)
  void clearStreamUpdated() => $_clearField(1);
  @$pb.TagNumber(1)
  StreamSummary ensureStreamUpdated() => $_ensure(0);

  @$pb.TagNumber(2)
  StreamStats get stats => $_getN(1);
  @$pb.TagNumber(2)
  set stats(StreamStats value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStats() => $_has(1);
  @$pb.TagNumber(2)
  void clearStats() => $_clearField(2);
  @$pb.TagNumber(2)
  StreamStats ensureStats() => $_ensure(1);

  @$pb.TagNumber(3)
  ChatMessage get chatMessage => $_getN(2);
  @$pb.TagNumber(3)
  set chatMessage(ChatMessage value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasChatMessage() => $_has(2);
  @$pb.TagNumber(3)
  void clearChatMessage() => $_clearField(3);
  @$pb.TagNumber(3)
  ChatMessage ensureChatMessage() => $_ensure(2);

  @$pb.TagNumber(4)
  ChatMessageDeleted get chatMessageDeleted => $_getN(3);
  @$pb.TagNumber(4)
  set chatMessageDeleted(ChatMessageDeleted value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasChatMessageDeleted() => $_has(3);
  @$pb.TagNumber(4)
  void clearChatMessageDeleted() => $_clearField(4);
  @$pb.TagNumber(4)
  ChatMessageDeleted ensureChatMessageDeleted() => $_ensure(3);

  @$pb.TagNumber(5)
  ChatUserCleared get chatUserCleared => $_getN(4);
  @$pb.TagNumber(5)
  set chatUserCleared(ChatUserCleared value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasChatUserCleared() => $_has(4);
  @$pb.TagNumber(5)
  void clearChatUserCleared() => $_clearField(5);
  @$pb.TagNumber(5)
  ChatUserCleared ensureChatUserCleared() => $_ensure(4);

  @$pb.TagNumber(6)
  ChatPinChanged get chatPinChanged => $_getN(5);
  @$pb.TagNumber(6)
  set chatPinChanged(ChatPinChanged value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasChatPinChanged() => $_has(5);
  @$pb.TagNumber(6)
  void clearChatPinChanged() => $_clearField(6);
  @$pb.TagNumber(6)
  ChatPinChanged ensureChatPinChanged() => $_ensure(5);

  @$pb.TagNumber(7)
  ChatSettingsChanged get chatSettingsChanged => $_getN(6);
  @$pb.TagNumber(7)
  set chatSettingsChanged(ChatSettingsChanged value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasChatSettingsChanged() => $_has(6);
  @$pb.TagNumber(7)
  void clearChatSettingsChanged() => $_clearField(7);
  @$pb.TagNumber(7)
  ChatSettingsChanged ensureChatSettingsChanged() => $_ensure(6);

  @$pb.TagNumber(8)
  ChatRestrictionChanged get chatRestrictionChanged => $_getN(7);
  @$pb.TagNumber(8)
  set chatRestrictionChanged(ChatRestrictionChanged value) =>
      $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasChatRestrictionChanged() => $_has(7);
  @$pb.TagNumber(8)
  void clearChatRestrictionChanged() => $_clearField(8);
  @$pb.TagNumber(8)
  ChatRestrictionChanged ensureChatRestrictionChanged() => $_ensure(7);

  /// A poll opened, got votes or closed (`ended_at` set).
  @$pb.TagNumber(9)
  Poll get pollUpdated => $_getN(8);
  @$pb.TagNumber(9)
  set pollUpdated(Poll value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasPollUpdated() => $_has(8);
  @$pb.TagNumber(9)
  void clearPollUpdated() => $_clearField(9);
  @$pb.TagNumber(9)
  Poll ensurePollUpdated() => $_ensure(8);

  @$pb.TagNumber(10)
  Raid get raid => $_getN(9);
  @$pb.TagNumber(10)
  set raid(Raid value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasRaid() => $_has(9);
  @$pb.TagNumber(10)
  void clearRaid() => $_clearField(10);
  @$pb.TagNumber(10)
  Raid ensureRaid() => $_ensure(9);

  @$pb.TagNumber(11)
  EncoderState get encoderState => $_getN(10);
  @$pb.TagNumber(11)
  set encoderState(EncoderState value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasEncoderState() => $_has(10);
  @$pb.TagNumber(11)
  void clearEncoderState() => $_clearField(11);
  @$pb.TagNumber(11)
  EncoderState ensureEncoderState() => $_ensure(10);

  /// A clip finished processing or failed.
  @$pb.TagNumber(12)
  Clip get clipUpdated => $_getN(11);
  @$pb.TagNumber(12)
  set clipUpdated(Clip value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasClipUpdated() => $_has(11);
  @$pb.TagNumber(12)
  void clearClipUpdated() => $_clearField(12);
  @$pb.TagNumber(12)
  Clip ensureClipUpdated() => $_ensure(11);

  @$pb.TagNumber(13)
  Alert get alert => $_getN(12);
  @$pb.TagNumber(13)
  set alert(Alert value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasAlert() => $_has(12);
  @$pb.TagNumber(13)
  void clearAlert() => $_clearField(13);
  @$pb.TagNumber(13)
  Alert ensureAlert() => $_ensure(12);

  @$pb.TagNumber(14)
  GoalProgress get goalProgress => $_getN(13);
  @$pb.TagNumber(14)
  set goalProgress(GoalProgress value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasGoalProgress() => $_has(13);
  @$pb.TagNumber(14)
  void clearGoalProgress() => $_clearField(14);
  @$pb.TagNumber(14)
  GoalProgress ensureGoalProgress() => $_ensure(13);

  @$pb.TagNumber(15)
  OverlayChanged get overlayChanged => $_getN(14);
  @$pb.TagNumber(15)
  set overlayChanged(OverlayChanged value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasOverlayChanged() => $_has(14);
  @$pb.TagNumber(15)
  void clearOverlayChanged() => $_clearField(15);
  @$pb.TagNumber(15)
  OverlayChanged ensureOverlayChanged() => $_ensure(14);
}

/// Creating, running, finding and watching live streams.
class LiveStreamServiceApi {
  final $pb.RpcClient _client;

  LiveStreamServiceApi(this._client);

  /// Creates a stream on one of the caller's channels (their default channel
  /// when `channel_id` is empty).
  /// Errors: CHANNEL_NOT_FOUND, CHANNEL_REQUIRED (the caller has no channel
  /// yet), STREAM_LIMIT_REACHED, TITLE_INVALID, DESCRIPTION_TOO_LONG,
  /// TAGS_INVALID, GAME_INVALID, CATEGORY_INVALID, VISIBILITY_INVALID,
  /// SCHEDULE_INVALID, CHAT_SETTINGS_INVALID, ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY, ASSET_NOT_IMAGE.
  $async.Future<CreateStreamResponse> createStream(
          $pb.ClientContext? ctx, CreateStreamRequest request) =>
      _client.invoke<CreateStreamResponse>(ctx, 'LiveStreamService',
          'CreateStream', request, CreateStreamResponse());

  /// Changes a stream of the caller. Unset fields stay as they are. The
  /// schedule and `auto_start` can only change before the stream is on air;
  /// an ended stream keeps accepting title, description and visibility.
  /// Errors: STREAM_NOT_FOUND, STREAM_ALREADY_STARTED, plus the validation
  /// errors of CreateStream.
  $async.Future<UpdateStreamResponse> updateStream(
          $pb.ClientContext? ctx, UpdateStreamRequest request) =>
      _client.invoke<UpdateStreamResponse>(ctx, 'LiveStreamService',
          'UpdateStream', request, UpdateStreamResponse());

  /// Deletes a stream of the caller: it is gone for everyone at once, with
  /// its recording. A stream that is on air is ended first. Its archive
  /// video and the clips made from that video stay. The server keeps the
  /// chat for a retention period so that it can still be reported.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<DeleteStreamResponse> deleteStream(
          $pb.ClientContext? ctx, DeleteStreamRequest request) =>
      _client.invoke<DeleteStreamResponse>(ctx, 'LiveStreamService',
          'DeleteStream', request, DeleteStreamResponse());

  /// One stream as the caller sees it, with playback URLs while it can be
  /// watched. Anonymous callers allowed.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<GetStreamResponse> getStream(
          $pb.ClientContext? ctx, GetStreamRequest request) =>
      _client.invoke<GetStreamResponse>(
          ctx, 'LiveStreamService', 'GetStream', request, GetStreamResponse());

  /// Streams of a channel, newest first. The owner sees all of them; everyone
  /// else what is listed for them. Anonymous callers allowed.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListChannelStreamsResponse> listChannelStreams(
          $pb.ClientContext? ctx, ListChannelStreamsRequest request) =>
      _client.invoke<ListChannelStreamsResponse>(ctx, 'LiveStreamService',
          'ListChannelStreams', request, ListChannelStreamsResponse());

  /// Public streams that are on air, most signed-in viewers first (guests
  /// do not move the ranking). Anonymous callers allowed.
  $async.Future<ListLiveStreamsResponse> listLiveStreams(
          $pb.ClientContext? ctx, ListLiveStreamsRequest request) =>
      _client.invoke<ListLiveStreamsResponse>(ctx, 'LiveStreamService',
          'ListLiveStreams', request, ListLiveStreamsResponse());

  /// Public streams that are scheduled, soonest first. Anonymous callers
  /// allowed.
  $async.Future<ListUpcomingStreamsResponse> listUpcomingStreams(
          $pb.ClientContext? ctx, ListUpcomingStreamsRequest request) =>
      _client.invoke<ListUpcomingStreamsResponse>(ctx, 'LiveStreamService',
          'ListUpcomingStreams', request, ListUpcomingStreamsResponse());

  /// Streams of the channels the caller subscribes to: on air first (most
  /// viewers first), then the scheduled ones (soonest first).
  $async.Future<ListSubscribedStreamsResponse> listSubscribedStreams(
          $pb.ClientContext? ctx, ListSubscribedStreamsRequest request) =>
      _client.invoke<ListSubscribedStreamsResponse>(ctx, 'LiveStreamService',
          'ListSubscribedStreams', request, ListSubscribedStreamsResponse());

  /// Streams of the caller's friends, friends-only ones included: on air
  /// first, then the scheduled ones.
  $async.Future<ListFriendStreamsResponse> listFriendStreams(
          $pb.ClientContext? ctx, ListFriendStreamsRequest request) =>
      _client.invoke<ListFriendStreamsResponse>(ctx, 'LiveStreamService',
          'ListFriendStreams', request, ListFriendStreamsResponse());

  /// Where and with which key the encoder of a stream of the caller
  /// publishes.
  /// Errors: STREAM_NOT_FOUND, STREAM_ENDED, MEDIA_SERVER_NOT_CONFIGURED
  /// (unavailable).
  $async.Future<GetIngestInfoResponse> getIngestInfo(
          $pb.ClientContext? ctx, GetIngestInfoRequest request) =>
      _client.invoke<GetIngestInfoResponse>(ctx, 'LiveStreamService',
          'GetIngestInfo', request, GetIngestInfoResponse());

  /// Replaces the stream key; an encoder publishing with the old one is
  /// disconnected.
  /// Errors: STREAM_NOT_FOUND, STREAM_ENDED.
  $async.Future<RotateStreamKeyResponse> rotateStreamKey(
          $pb.ClientContext? ctx, RotateStreamKeyRequest request) =>
      _client.invoke<RotateStreamKeyResponse>(ctx, 'LiveStreamService',
          'RotateStreamKey', request, RotateStreamKeyResponse());

  /// Puts a stream on air whose encoder is connected (needed with
  /// `auto_start` off; a no-op when it already is live).
  /// Errors: STREAM_NOT_FOUND, STREAM_ENDED, ENCODER_NOT_CONNECTED,
  /// MEDIA_SERVER_NOT_CONFIGURED (unavailable).
  $async.Future<StartStreamResponse> startStream(
          $pb.ClientContext? ctx, StartStreamRequest request) =>
      _client.invoke<StartStreamResponse>(ctx, 'LiveStreamService',
          'StartStream', request, StartStreamResponse());

  /// Ends a stream of the caller: viewers are told, the encoder is
  /// disconnected and, with `auto_archive`, the archive is produced. Ending
  /// a stream that never went on air cancels it.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<EndStreamResponse> endStream(
          $pb.ClientContext? ctx, EndStreamRequest request) =>
      _client.invoke<EndStreamResponse>(
          ctx, 'LiveStreamService', 'EndStream', request, EndStreamResponse());

  /// Asks for (or cancels) a `live.reminder` notification when the stream
  /// starts.
  /// Errors: STREAM_NOT_FOUND, STREAM_ALREADY_STARTED.
  $async.Future<SetReminderResponse> setReminder(
          $pb.ClientContext? ctx, SetReminderRequest request) =>
      _client.invoke<SetReminderResponse>(ctx, 'LiveStreamService',
          'SetReminder', request, SetReminderResponse());

  /// Heartbeat of a viewer's player, every `report_interval_seconds`: keeps
  /// the viewer in the audience (viewer count, the streamer's viewer list),
  /// measures watch time and renews the playback token. Anonymous callers
  /// allowed (pass a stable `client_id`); only a few guests per network
  /// address are counted.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<ReportWatchingResponse> reportWatching(
          $pb.ClientContext? ctx, ReportWatchingRequest request) =>
      _client.invoke<ReportWatchingResponse>(ctx, 'LiveStreamService',
          'ReportWatching', request, ReportWatchingResponse());

  /// Signed-in viewers watching right now, for the streamer and the
  /// channel's moderators.
  /// Errors: STREAM_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<ListViewersResponse> listViewers(
          $pb.ClientContext? ctx, ListViewersRequest request) =>
      _client.invoke<ListViewersResponse>(ctx, 'LiveStreamService',
          'ListViewers', request, ListViewersResponse());

  /// Sends the audience of the caller's live stream to another stream that
  /// is on air: viewers receive `LiveEvent.raid` with the target, the target
  /// chat a system message, and the caller's stream ends. Viewers in a block
  /// with the target's streamer are neither told nor moved.
  /// Errors: STREAM_NOT_FOUND, STREAM_NOT_LIVE, RAID_TARGET_NOT_FOUND,
  /// RAID_TARGET_NOT_LIVE, RAID_SELF, RAID_REFUSED (the target's channel takes
  /// no raids from the caller, see `RaidSettings`), RAID_LIMIT_REACHED (the
  /// target's channel was raided as often as the server allows in an hour).
  $async.Future<RaidStreamResponse> raidStream(
          $pb.ClientContext? ctx, RaidStreamRequest request) =>
      _client.invoke<RaidStreamResponse>(ctx, 'LiveStreamService', 'RaidStream',
          request, RaidStreamResponse());

  /// Who may raid a channel of the caller.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<GetRaidSettingsResponse> getRaidSettings(
          $pb.ClientContext? ctx, GetRaidSettingsRequest request) =>
      _client.invoke<GetRaidSettingsResponse>(ctx, 'LiveStreamService',
          'GetRaidSettings', request, GetRaidSettingsResponse());

  /// Changes who may raid a channel of the caller.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<SetRaidSettingsResponse> setRaidSettings(
          $pb.ClientContext? ctx, SetRaidSettingsRequest request) =>
      _client.invoke<SetRaidSettingsResponse>(ctx, 'LiveStreamService',
          'SetRaidSettings', request, SetRaidSettingsResponse());
}

/// Live chat and its moderation. Guests read; members write.
class LiveChatServiceApi {
  final $pb.RpcClient _client;

  LiveChatServiceApi(this._client);

  /// Posts a text message (1-200 characters) or a stamp to a stream that is
  /// upcoming or on air.
  /// Errors: STREAM_NOT_FOUND, STREAM_ENDED, CHAT_DISABLED, CHAT_NOT_ALLOWED (a
  /// block between caller and streamer), CHAT_BANNED, CHAT_TIMED_OUT,
  /// MEMBERS_ONLY, SUBSCRIBERS_ONLY, MESSAGE_INVALID, MESSAGE_BLOCKED (banned
  /// word), LINKS_NOT_ALLOWED, STAMPS_DISABLED, STAMP_NOT_USABLE, SLOW_MODE.
  $async.Future<SendChatMessageResponse> sendChatMessage(
          $pb.ClientContext? ctx, SendChatMessageRequest request) =>
      _client.invoke<SendChatMessageResponse>(ctx, 'LiveChatService',
          'SendChatMessage', request, SendChatMessageResponse());

  /// Chat history of a stream, newest first. Anonymous callers allowed.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<ListChatMessagesResponse> listChatMessages(
          $pb.ClientContext? ctx, ListChatMessagesRequest request) =>
      _client.invoke<ListChatMessagesResponse>(ctx, 'LiveChatService',
          'ListChatMessages', request, ListChatMessagesResponse());

  /// Chat replay for an archive: the messages whose offset lies in
  /// `[from_offset_ms, to_offset_ms)`, in order. Name the stream or its
  /// archive video. Anonymous callers allowed.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<ListChatReplayResponse> listChatReplay(
          $pb.ClientContext? ctx, ListChatReplayRequest request) =>
      _client.invoke<ListChatReplayResponse>(ctx, 'LiveChatService',
          'ListChatReplay', request, ListChatReplayResponse());

  /// Deletes a message: its author, the streamer or a moderator. Gift
  /// messages can only be removed by the streamer or a moderator, and the
  /// streamer's own messages only by the streamer. A deleted message leaves
  /// the chat but can still be reported.
  /// Errors: MESSAGE_NOT_FOUND, NOT_A_MODERATOR, CANNOT_MODERATE_STREAMER.
  $async.Future<DeleteChatMessageResponse> deleteChatMessage(
          $pb.ClientContext? ctx, DeleteChatMessageRequest request) =>
      _client.invoke<DeleteChatMessageResponse>(ctx, 'LiveChatService',
          'DeleteChatMessage', request, DeleteChatMessageResponse());

  /// Pins a message at the top of the chat (replacing the pinned one).
  /// Streamer and moderators.
  /// Errors: MESSAGE_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<PinChatMessageResponse> pinChatMessage(
          $pb.ClientContext? ctx, PinChatMessageRequest request) =>
      _client.invoke<PinChatMessageResponse>(ctx, 'LiveChatService',
          'PinChatMessage', request, PinChatMessageResponse());

  /// Removes the pinned message.
  /// Errors: STREAM_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<UnpinChatMessageResponse> unpinChatMessage(
          $pb.ClientContext? ctx, UnpinChatMessageRequest request) =>
      _client.invoke<UnpinChatMessageResponse>(ctx, 'LiveChatService',
          'UnpinChatMessage', request, UnpinChatMessageResponse());

  /// Changes the chat rules of a stream (closing it included). Streamer
  /// only.
  /// Errors: STREAM_NOT_FOUND, NOT_THE_STREAMER, CHAT_SETTINGS_INVALID.
  $async.Future<UpdateChatSettingsResponse> updateChatSettings(
          $pb.ClientContext? ctx, UpdateChatSettingsRequest request) =>
      _client.invoke<UpdateChatSettingsResponse>(ctx, 'LiveChatService',
          'UpdateChatSettings', request, UpdateChatSettingsResponse());

  /// The words that may not appear in the chat of a channel's streams.
  /// Streamer and moderators.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<GetBannedWordsResponse> getBannedWords(
          $pb.ClientContext? ctx, GetBannedWordsRequest request) =>
      _client.invoke<GetBannedWordsResponse>(ctx, 'LiveChatService',
          'GetBannedWords', request, GetBannedWordsResponse());

  /// Replaces a channel's banned words (at most 200, each up to 30
  /// characters). Streamer only.
  /// Errors: CHANNEL_NOT_FOUND, BANNED_WORDS_INVALID.
  $async.Future<SetBannedWordsResponse> setBannedWords(
          $pb.ClientContext? ctx, SetBannedWordsRequest request) =>
      _client.invoke<SetBannedWordsResponse>(ctx, 'LiveChatService',
          'SetBannedWords', request, SetBannedWordsResponse());

  /// Keeps a user out of the chat of a channel's streams: for
  /// `duration_seconds` (a timeout, 10 s to 14 days) or for good (0 = ban).
  /// Streamer and moderators; moderators cannot restrict each other or the
  /// streamer.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MODERATOR, USER_NOT_FOUND,
  /// CANNOT_RESTRICT, RESTRICTION_INVALID.
  $async.Future<RestrictChatUserResponse> restrictChatUser(
          $pb.ClientContext? ctx, RestrictChatUserRequest request) =>
      _client.invoke<RestrictChatUserResponse>(ctx, 'LiveChatService',
          'RestrictChatUser', request, RestrictChatUserResponse());

  /// Lifts a timeout or ban.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<UnrestrictChatUserResponse> unrestrictChatUser(
          $pb.ClientContext? ctx, UnrestrictChatUserRequest request) =>
      _client.invoke<UnrestrictChatUserResponse>(ctx, 'LiveChatService',
          'UnrestrictChatUser', request, UnrestrictChatUserResponse());

  /// Timeouts and bans in force on a channel, newest first. Streamer and
  /// moderators.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<ListChatRestrictionsResponse> listChatRestrictions(
          $pb.ClientContext? ctx, ListChatRestrictionsRequest request) =>
      _client.invoke<ListChatRestrictionsResponse>(ctx, 'LiveChatService',
          'ListChatRestrictions', request, ListChatRestrictionsResponse());

  /// Appoints a moderator of a channel's chats (at most 50): a subscriber
  /// of the channel or a friend of the streamer. Streamer only. The user is
  /// notified (`live.moderator`).
  /// Errors: CHANNEL_NOT_FOUND, USER_NOT_FOUND, MODERATOR_NOT_ELIGIBLE,
  /// MODERATOR_LIMIT_REACHED, CANNOT_MODERATE_SELF.
  $async.Future<AddModeratorResponse> addModerator(
          $pb.ClientContext? ctx, AddModeratorRequest request) =>
      _client.invoke<AddModeratorResponse>(ctx, 'LiveChatService',
          'AddModerator', request, AddModeratorResponse());

  /// Dismisses a moderator. Streamer, or the moderator stepping down.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<RemoveModeratorResponse> removeModerator(
          $pb.ClientContext? ctx, RemoveModeratorRequest request) =>
      _client.invoke<RemoveModeratorResponse>(ctx, 'LiveChatService',
          'RemoveModerator', request, RemoveModeratorResponse());

  /// A channel's moderators. Streamer and moderators.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<ListModeratorsResponse> listModerators(
          $pb.ClientContext? ctx, ListModeratorsRequest request) =>
      _client.invoke<ListModeratorsResponse>(ctx, 'LiveChatService',
          'ListModerators', request, ListModeratorsResponse());
}

/// Polls the streamer or a moderator runs in a stream.
class LivePollServiceApi {
  final $pb.RpcClient _client;

  LivePollServiceApi(this._client);

  /// Opens a poll: a question (1-100 characters), 2 to 5 options (1-50
  /// characters each) and a duration of 15 s to 30 min. One poll per stream
  /// is open at a time.
  /// Errors: STREAM_NOT_FOUND, STREAM_ENDED, NOT_A_MODERATOR, POLL_INVALID,
  /// POLL_ALREADY_OPEN.
  $async.Future<CreatePollResponse> createPoll(
          $pb.ClientContext? ctx, CreatePollRequest request) =>
      _client.invoke<CreatePollResponse>(
          ctx, 'LivePollService', 'CreatePoll', request, CreatePollResponse());

  /// Casts the caller's one vote.
  /// Errors: POLL_NOT_FOUND, POLL_CLOSED, POLL_OPTION_INVALID, ALREADY_VOTED.
  $async.Future<VotePollResponse> votePoll(
          $pb.ClientContext? ctx, VotePollRequest request) =>
      _client.invoke<VotePollResponse>(
          ctx, 'LivePollService', 'VotePoll', request, VotePollResponse());

  /// Closes a poll before its time. Streamer and moderators.
  /// Errors: POLL_NOT_FOUND, NOT_A_MODERATOR.
  $async.Future<EndPollResponse> endPoll(
          $pb.ClientContext? ctx, EndPollRequest request) =>
      _client.invoke<EndPollResponse>(
          ctx, 'LivePollService', 'EndPoll', request, EndPollResponse());

  /// Polls of a stream, newest first. Anonymous callers allowed.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<ListPollsResponse> listPolls(
          $pb.ClientContext? ctx, ListPollsRequest request) =>
      _client.invoke<ListPollsResponse>(
          ctx, 'LivePollService', 'ListPolls', request, ListPollsResponse());
}

/// Gifts (super chat): coins sent to the streamer with a highlighted message.
class LiveGiftServiceApi {
  final $pb.RpcClient _client;

  LiveGiftServiceApi(this._client);

  /// The twelve tiers: what a gift of how many coins looks like and may
  /// say. Anonymous callers allowed.
  $async.Future<GetGiftTiersResponse> getGiftTiers(
          $pb.ClientContext? ctx, GetGiftTiersRequest request) =>
      _client.invoke<GetGiftTiersResponse>(ctx, 'LiveGiftService',
          'GetGiftTiers', request, GetGiftTiersResponse());

  /// Sends coins to the streamer of a stream that is on air, with a message
  /// shown highlighted in chat. The coins move from the caller's wallet to
  /// the streamer's earnings (minus the platform fee), exactly once per
  /// `idempotency_key`: repeating a call with the same key returns the
  /// first gift and moves nothing, and a call that was cut off is finished
  /// by repeating it.
  ///
  /// The caller's wallet history shows the payment without naming the account
  /// behind the channel (`LedgerEntry.counterpart_hidden`). If the stream is
  /// deleted while the gift is being paid, the coins return to the wallet and
  /// there is no gift (GIFT_RETURNED).
  ///
  /// Errors: STREAM_NOT_FOUND, STREAM_NOT_LIVE, GIFTS_DISABLED (the stream takes
  /// no gifts, `Stream.gifts_enabled`: the streamer turned them off or cannot
  /// receive any), GIFT_OWN_STREAM, GIFT_AMOUNT_INVALID, GIFT_MESSAGE_TOO_LONG,
  /// GIFT_MESSAGE_INVALID, MESSAGE_BLOCKED, IDEMPOTENCY_KEY_INVALID,
  /// LINKS_NOT_ALLOWED, CHAT_NOT_ALLOWED, CHAT_BANNED, CHAT_TIMED_OUT,
  /// INSUFFICIENT_COINS, GIFT_RETURNED.
  $async.Future<SendGiftResponse> sendGift(
          $pb.ClientContext? ctx, SendGiftRequest request) =>
      _client.invoke<SendGiftResponse>(
          ctx, 'LiveGiftService', 'SendGift', request, SendGiftResponse());

  /// Gifts the caller sent, newest first.
  $async.Future<ListSentGiftsResponse> listSentGifts(
          $pb.ClientContext? ctx, ListSentGiftsRequest request) =>
      _client.invoke<ListSentGiftsResponse>(ctx, 'LiveGiftService',
          'ListSentGifts', request, ListSentGiftsResponse());

  /// Gifts received on a channel of the caller (optionally one stream),
  /// newest first.
  /// Errors: CHANNEL_NOT_FOUND, STREAM_NOT_FOUND.
  $async.Future<ListReceivedGiftsResponse> listReceivedGifts(
          $pb.ClientContext? ctx, ListReceivedGiftsRequest request) =>
      _client.invoke<ListReceivedGiftsResponse>(ctx, 'LiveGiftService',
          'ListReceivedGifts', request, ListReceivedGiftsResponse());

  /// Who gave the most on a stream. Anonymous callers allowed.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<ListTopSupportersResponse> listTopSupporters(
          $pb.ClientContext? ctx, ListTopSupportersRequest request) =>
      _client.invoke<ListTopSupportersResponse>(ctx, 'LiveGiftService',
          'ListTopSupporters', request, ListTopSupportersResponse());
}

/// Short cuts of streams and videos.
class ClipServiceApi {
  final $pb.RpcClient _client;

  ClipServiceApi(this._client);

  /// Cuts 0.1-60 s out of a stream that is on air (within its DVR window)
  /// or out of a video (an archive included) that anyone with the link may
  /// watch. The clip
  /// is produced in the background: PROCESSING → READY or FAILED, announced
  /// to the creator with `LiveEvent.clip_updated`.
  /// Errors: STREAM_NOT_FOUND, VIDEO_NOT_FOUND, CLIP_SOURCE_REQUIRED,
  /// CLIP_SOURCE_NOT_READY, CLIP_SOURCE_NOT_PUBLIC (friends-only and private
  /// sources cannot be clipped), CLIP_RANGE_INVALID, CLIP_TITLE_INVALID,
  /// DVR_DISABLED.
  $async.Future<CreateClipResponse> createClip(
          $pb.ClientContext? ctx, CreateClipRequest request) =>
      _client.invoke<CreateClipResponse>(
          ctx, 'ClipService', 'CreateClip', request, CreateClipResponse());

  /// One clip. Its visibility follows its source. Anonymous callers
  /// allowed.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<GetClipResponse> getClip(
          $pb.ClientContext? ctx, GetClipRequest request) =>
      _client.invoke<GetClipResponse>(
          ctx, 'ClipService', 'GetClip', request, GetClipResponse());

  /// Renames a clip of the caller.
  /// Errors: CLIP_NOT_FOUND, CLIP_TITLE_INVALID.
  $async.Future<UpdateClipResponse> updateClip(
          $pb.ClientContext? ctx, UpdateClipRequest request) =>
      _client.invoke<UpdateClipResponse>(
          ctx, 'ClipService', 'UpdateClip', request, UpdateClipResponse());

  /// Deletes a clip: its creator, or the owner of the channel it was cut
  /// from.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<DeleteClipResponse> deleteClip(
          $pb.ClientContext? ctx, DeleteClipRequest request) =>
      _client.invoke<DeleteClipResponse>(
          ctx, 'ClipService', 'DeleteClip', request, DeleteClipResponse());

  /// Clips of a stream, a video, a channel (everything cut from it) or a
  /// creator, newest first; exactly one filter. Only READY clips of sources
  /// the caller may see, except for the caller's own. Anonymous callers
  /// allowed.
  /// Errors: CLIP_FILTER_REQUIRED, STREAM_NOT_FOUND, VIDEO_NOT_FOUND,
  /// CHANNEL_NOT_FOUND.
  $async.Future<ListClipsResponse> listClips(
          $pb.ClientContext? ctx, ListClipsRequest request) =>
      _client.invoke<ListClipsResponse>(
          ctx, 'ClipService', 'ListClips', request, ListClipsResponse());
}

/// Widgets for OBS: browser sources that show the chat, alerts, a goal or
/// the open poll on top of the broadcast. Each widget is opened with an
/// unguessable token instead of a sign-in.
class OverlayServiceApi {
  final $pb.RpcClient _client;

  OverlayServiceApi(this._client);

  /// The built-in styles per kind of widget. Anonymous callers allowed.
  $async.Future<ListOverlayPresetsResponse> listOverlayPresets(
          $pb.ClientContext? ctx, ListOverlayPresetsRequest request) =>
      _client.invoke<ListOverlayPresetsResponse>(ctx, 'OverlayService',
          'ListOverlayPresets', request, ListOverlayPresetsResponse());

  /// Widgets of a channel of the caller.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListOverlaysResponse> listOverlays(
          $pb.ClientContext? ctx, ListOverlaysRequest request) =>
      _client.invoke<ListOverlaysResponse>(ctx, 'OverlayService',
          'ListOverlays', request, ListOverlaysResponse());

  /// Adds a widget (at most 20 per channel).
  /// Errors: CHANNEL_NOT_FOUND, OVERLAY_LIMIT_REACHED, OVERLAY_KIND_INVALID,
  /// OVERLAY_NAME_INVALID, OVERLAY_PRESET_UNKNOWN, OVERLAY_CSS_TOO_LONG,
  /// OVERLAY_CSS_UNSAFE (custom CSS that would load images, fonts or
  /// stylesheets, or uses escapes), OVERLAY_SETTINGS_INVALID.
  $async.Future<CreateOverlayResponse> createOverlay(
          $pb.ClientContext? ctx, CreateOverlayRequest request) =>
      _client.invoke<CreateOverlayResponse>(ctx, 'OverlayService',
          'CreateOverlay', request, CreateOverlayResponse());

  /// Changes a widget; open widgets reload. Unset fields stay.
  /// Errors: OVERLAY_NOT_FOUND, plus the validation errors of CreateOverlay.
  $async.Future<UpdateOverlayResponse> updateOverlay(
          $pb.ClientContext? ctx, UpdateOverlayRequest request) =>
      _client.invoke<UpdateOverlayResponse>(ctx, 'OverlayService',
          'UpdateOverlay', request, UpdateOverlayResponse());

  /// Deletes a widget of the caller; its URL stops working.
  /// Errors: OVERLAY_NOT_FOUND.
  $async.Future<DeleteOverlayResponse> deleteOverlay(
          $pb.ClientContext? ctx, DeleteOverlayRequest request) =>
      _client.invoke<DeleteOverlayResponse>(ctx, 'OverlayService',
          'DeleteOverlay', request, DeleteOverlayResponse());

  /// Gives a widget a new token: its old URL stops working.
  /// Errors: OVERLAY_NOT_FOUND.
  $async.Future<RotateOverlayTokenResponse> rotateOverlayToken(
          $pb.ClientContext? ctx, RotateOverlayTokenRequest request) =>
      _client.invoke<RotateOverlayTokenResponse>(ctx, 'OverlayService',
          'RotateOverlayToken', request, RotateOverlayTokenResponse());

  /// What an open widget needs, by its token: configuration, resolved CSS,
  /// the channel, its stream that is on air and the topic to subscribe to.
  /// No sign-in.
  /// Errors: OVERLAY_NOT_FOUND.
  $async.Future<GetOverlayResponse> getOverlay(
          $pb.ClientContext? ctx, GetOverlayRequest request) =>
      _client.invoke<GetOverlayResponse>(
          ctx, 'OverlayService', 'GetOverlay', request, GetOverlayResponse());

  /// Plays a sample alert on the channel's alert boxes, to position them.
  /// Errors: CHANNEL_NOT_FOUND, ALERT_KIND_INVALID.
  $async.Future<SendTestAlertResponse> sendTestAlert(
          $pb.ClientContext? ctx, SendTestAlertRequest request) =>
      _client.invoke<SendTestAlertResponse>(ctx, 'OverlayService',
          'SendTestAlert', request, SendTestAlertResponse());
}

/// Numbers for the streamer.
class LiveAnalyticsServiceApi {
  final $pb.RpcClient _client;

  LiveAnalyticsServiceApi(this._client);

  /// The dashboard of a stream of the caller while it is on air.
  /// Errors: STREAM_NOT_FOUND.
  $async.Future<GetRealtimeStatsResponse> getRealtimeStats(
          $pb.ClientContext? ctx, GetRealtimeStatsRequest request) =>
      _client.invoke<GetRealtimeStatsResponse>(ctx, 'LiveAnalyticsService',
          'GetRealtimeStats', request, GetRealtimeStatsResponse());

  /// The report of a stream of the caller, complete once it ended.
  /// Errors: STREAM_NOT_FOUND, ANALYTICS_UNAVAILABLE.
  $async.Future<GetStreamAnalyticsResponse> getStreamAnalytics(
          $pb.ClientContext? ctx, GetStreamAnalyticsRequest request) =>
      _client.invoke<GetStreamAnalyticsResponse>(ctx, 'LiveAnalyticsService',
          'GetStreamAnalytics', request, GetStreamAnalyticsResponse());

  /// The streams of a channel of the caller that went on air, newest first,
  /// with their headline numbers.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListStreamReportsResponse> listStreamReports(
          $pb.ClientContext? ctx, ListStreamReportsRequest request) =>
      _client.invoke<ListStreamReportsResponse>(ctx, 'LiveAnalyticsService',
          'ListStreamReports', request, ListStreamReportsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
