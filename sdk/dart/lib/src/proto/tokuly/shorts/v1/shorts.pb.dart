// This is a generated file - do not edit.
//
// Generated from tokuly/shorts/v1/shorts.proto.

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
    as $2;

import '../../common/v1/common.pb.dart' as $0;
import '../../media/v1/media.pb.dart' as $1;
import 'shorts.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'shorts.pbenum.dart';

/// An `@handle` in a caption that names an account.
class Mention extends $pb.GeneratedMessage {
  factory Mention({
    $core.String? handle,
    $core.String? userId,
  }) {
    final result = Mention._();
    if (handle != null) result.handle = handle;
    if (userId != null) result.userId = userId;
    return result;
  }

  Mention._();

  factory Mention.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Mention()..mergeFromBuffer(data, registry);
  factory Mention.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Mention()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Mention',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: Mention.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Mention clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Mention copyWith(void Function(Mention) updates) =>
      super.copyWith((message) => updates(message as Mention)) as Mention;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Mention() / Mention.new instead')
  static Mention create() => Mention._();
  static $pb.GeneratedMessage $_createMessage() => Mention._();
  @$core.override
  Mention createEmptyInstance() => Mention._();
  @$core.pragma('dart2js:noInline')
  static Mention getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Mention>(Mention.$_createMessage);
  static Mention? _defaultInstance;

  /// Without the leading '@', lowercase.
  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

/// A sound: what a short is set to, and the page listing the shorts using it.
class Sound extends $pb.GeneratedMessage {
  factory Sound({
    $core.String? id,
    SoundKind? kind,
    $core.String? title,
    $core.String? artist,
    $0.ChannelSummary? channel,
    $core.String? originShortId,
    $fixnum.Int64? useCount,
    $0.Image? cover,
    $core.bool? reusable,
  }) {
    final result = Sound._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (title != null) result.title = title;
    if (artist != null) result.artist = artist;
    if (channel != null) result.channel = channel;
    if (originShortId != null) result.originShortId = originShortId;
    if (useCount != null) result.useCount = useCount;
    if (cover != null) result.cover = cover;
    if (reusable != null) result.reusable = reusable;
    return result;
  }

  Sound._();

  factory Sound.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Sound()..mergeFromBuffer(data, registry);
  factory Sound.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Sound()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Sound',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: Sound.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<SoundKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: SoundKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'artist')
    ..aOM<$0.ChannelSummary>(5, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'originShortId')
    ..aInt64(7, _omitFieldNames ? '' : 'useCount')
    ..aOM<$0.Image>(8, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'reusable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Sound clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Sound copyWith(void Function(Sound) updates) =>
      super.copyWith((message) => updates(message as Sound)) as Sound;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Sound() / Sound.new instead')
  static Sound create() => Sound._();
  static $pb.GeneratedMessage $_createMessage() => Sound._();
  @$core.override
  Sound createEmptyInstance() => Sound._();
  @$core.pragma('dart2js:noInline')
  static Sound getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Sound>(Sound.$_createMessage);
  static Sound? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  SoundKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(SoundKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// EXTERNAL: the track's title. ORIGINAL: the name its creator gave it;
  /// may be empty, clients then show 「オリジナル音源」 with the channel name.
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// EXTERNAL: the artist; may be empty.
  @$pb.TagNumber(4)
  $core.String get artist => $_getSZ(3);
  @$pb.TagNumber(4)
  set artist($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasArtist() => $_has(3);
  @$pb.TagNumber(4)
  void clearArtist() => $_clearField(4);

  /// ORIGINAL: the channel whose short the sound comes from. Unset once that
  /// short is gone.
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

  /// ORIGINAL: short ID of the short it comes from; empty when that short is
  /// gone or the caller may not see it.
  @$pb.TagNumber(6)
  $core.String get originShortId => $_getSZ(5);
  @$pb.TagNumber(6)
  set originShortId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasOriginShortId() => $_has(5);
  @$pb.TagNumber(6)
  void clearOriginShortId() => $_clearField(6);

  /// Public shorts using the sound, as far as the caller may see them.
  @$pb.TagNumber(7)
  $fixnum.Int64 get useCount => $_getI64(6);
  @$pb.TagNumber(7)
  set useCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasUseCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearUseCount() => $_clearField(7);

  /// ORIGINAL: the cover of the short it comes from, under the same condition
  /// as `origin_short_id`.
  @$pb.TagNumber(8)
  $0.Image get cover => $_getN(7);
  @$pb.TagNumber(8)
  set cover($0.Image value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCover() => $_has(7);
  @$pb.TagNumber(8)
  void clearCover() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.Image ensureCover() => $_ensure(7);

  /// The caller may create shorts with this sound (`SoundInput.sound_id`).
  @$pb.TagNumber(9)
  $core.bool get reusable => $_getBF(8);
  @$pb.TagNumber(9)
  set reusable($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasReusable() => $_has(8);
  @$pb.TagNumber(9)
  void clearReusable() => $_clearField(9);
}

/// The short another short was made from, as far as the caller may see it.
class RemixSource extends $pb.GeneratedMessage {
  factory RemixSource({
    RemixKind? kind,
    $core.String? shortId,
    $0.ChannelSummary? channel,
    $0.Image? cover,
  }) {
    final result = RemixSource._();
    if (kind != null) result.kind = kind;
    if (shortId != null) result.shortId = shortId;
    if (channel != null) result.channel = channel;
    if (cover != null) result.cover = cover;
    return result;
  }

  RemixSource._();

  factory RemixSource.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemixSource()..mergeFromBuffer(data, registry);
  factory RemixSource.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemixSource()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemixSource',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: RemixSource.$_createMessage)
    ..aE<RemixKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: RemixKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOM<$0.ChannelSummary>(3, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemixSource clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemixSource copyWith(void Function(RemixSource) updates) =>
      super.copyWith((message) => updates(message as RemixSource))
          as RemixSource;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemixSource() / RemixSource.new instead')
  static RemixSource create() => RemixSource._();
  static $pb.GeneratedMessage $_createMessage() => RemixSource._();
  @$core.override
  RemixSource createEmptyInstance() => RemixSource._();
  @$core.pragma('dart2js:noInline')
  static RemixSource getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemixSource>(
          RemixSource.$_createMessage);
  static RemixSource? _defaultInstance;

  @$pb.TagNumber(1)
  RemixKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(RemixKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Empty when the original is gone or the caller may not see it.
  @$pb.TagNumber(2)
  $core.String get shortId => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortId() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortId() => $_clearField(2);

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

  @$pb.TagNumber(4)
  $0.Image get cover => $_getN(3);
  @$pb.TagNumber(4)
  set cover($0.Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCover() => $_has(3);
  @$pb.TagNumber(4)
  void clearCover() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Image ensureCover() => $_ensure(3);
}

/// What the caller has to do with a short. Unset for anonymous callers.
class ShortViewerState extends $pb.GeneratedMessage {
  factory ShortViewerState({
    $core.bool? isOwner,
    $core.bool? liked,
    $core.bool? saved,
    $core.bool? subscribed,
    $core.bool? seen,
    $core.bool? notInterested,
  }) {
    final result = ShortViewerState._();
    if (isOwner != null) result.isOwner = isOwner;
    if (liked != null) result.liked = liked;
    if (saved != null) result.saved = saved;
    if (subscribed != null) result.subscribed = subscribed;
    if (seen != null) result.seen = seen;
    if (notInterested != null) result.notInterested = notInterested;
    return result;
  }

  ShortViewerState._();

  factory ShortViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortViewerState()..mergeFromBuffer(data, registry);
  factory ShortViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShortViewerState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShortViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'isOwner')
    ..aOB(2, _omitFieldNames ? '' : 'liked')
    ..aOB(3, _omitFieldNames ? '' : 'saved')
    ..aOB(4, _omitFieldNames ? '' : 'subscribed')
    ..aOB(5, _omitFieldNames ? '' : 'seen')
    ..aOB(6, _omitFieldNames ? '' : 'notInterested')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortViewerState copyWith(void Function(ShortViewerState) updates) =>
      super.copyWith((message) => updates(message as ShortViewerState))
          as ShortViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShortViewerState() / ShortViewerState.new instead')
  static ShortViewerState create() => ShortViewerState._();
  static $pb.GeneratedMessage $_createMessage() => ShortViewerState._();
  @$core.override
  ShortViewerState createEmptyInstance() => ShortViewerState._();
  @$core.pragma('dart2js:noInline')
  static ShortViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ShortViewerState>(
          ShortViewerState.$_createMessage);
  static ShortViewerState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get isOwner => $_getBF(0);
  @$pb.TagNumber(1)
  set isOwner($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIsOwner() => $_has(0);
  @$pb.TagNumber(1)
  void clearIsOwner() => $_clearField(1);

  /// Follows the engagement service with a short delay; clients that just
  /// sent a like show their own state.
  @$pb.TagNumber(2)
  $core.bool get liked => $_getBF(1);
  @$pb.TagNumber(2)
  set liked($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLiked() => $_has(1);
  @$pb.TagNumber(2)
  void clearLiked() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get saved => $_getBF(2);
  @$pb.TagNumber(3)
  set saved($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSaved() => $_has(2);
  @$pb.TagNumber(3)
  void clearSaved() => $_clearField(3);

  /// The caller subscribes to the short's channel.
  @$pb.TagNumber(4)
  $core.bool get subscribed => $_getBF(3);
  @$pb.TagNumber(4)
  set subscribed($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubscribed() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubscribed() => $_clearField(4);

  /// The caller played it before (as far as the seen list reaches back).
  @$pb.TagNumber(5)
  $core.bool get seen => $_getBF(4);
  @$pb.TagNumber(5)
  set seen($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSeen() => $_has(4);
  @$pb.TagNumber(5)
  void clearSeen() => $_clearField(5);

  /// The caller marked it "not interested".
  @$pb.TagNumber(6)
  $core.bool get notInterested => $_getBF(5);
  @$pb.TagNumber(6)
  set notInterested($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNotInterested() => $_has(5);
  @$pb.TagNumber(6)
  void clearNotInterested() => $_clearField(6);
}

/// Details only the owner sees.
class ShortStudioInfo extends $pb.GeneratedMessage {
  factory ShortStudioInfo({
    $core.String? assetId,
    $core.String? processingError,
    $core.int? coverOffsetMs,
    $core.bool? coverPending,
    $core.bool? notifySubscribers,
    $core.String? circleId,
  }) {
    final result = ShortStudioInfo._();
    if (assetId != null) result.assetId = assetId;
    if (processingError != null) result.processingError = processingError;
    if (coverOffsetMs != null) result.coverOffsetMs = coverOffsetMs;
    if (coverPending != null) result.coverPending = coverPending;
    if (notifySubscribers != null) result.notifySubscribers = notifySubscribers;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  ShortStudioInfo._();

  factory ShortStudioInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortStudioInfo()..mergeFromBuffer(data, registry);
  factory ShortStudioInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortStudioInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShortStudioInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShortStudioInfo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'processingError')
    ..aI(3, _omitFieldNames ? '' : 'coverOffsetMs')
    ..aOB(4, _omitFieldNames ? '' : 'coverPending')
    ..aOB(5, _omitFieldNames ? '' : 'notifySubscribers')
    ..aOS(8, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortStudioInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortStudioInfo copyWith(void Function(ShortStudioInfo) updates) =>
      super.copyWith((message) => updates(message as ShortStudioInfo))
          as ShortStudioInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShortStudioInfo() / ShortStudioInfo.new instead')
  static ShortStudioInfo create() => ShortStudioInfo._();
  static $pb.GeneratedMessage $_createMessage() => ShortStudioInfo._();
  @$core.override
  ShortStudioInfo createEmptyInstance() => ShortStudioInfo._();
  @$core.pragma('dart2js:noInline')
  static ShortStudioInfo getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ShortStudioInfo>(
          ShortStudioInfo.$_createMessage);
  static ShortStudioInfo? _defaultInstance;

  /// The media asset the short plays.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// While FAILED: the media failure reason (e.g. CORRUPT_MEDIA),
  /// SHORT_TOO_LONG or SHORT_NOT_VERTICAL.
  @$pb.TagNumber(2)
  $core.String get processingError => $_getSZ(1);
  @$pb.TagNumber(2)
  set processingError($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasProcessingError() => $_has(1);
  @$pb.TagNumber(2)
  void clearProcessingError() => $_clearField(2);

  /// The offset of a FRAME cover, in milliseconds.
  @$pb.TagNumber(3)
  $core.int get coverOffsetMs => $_getIZ(2);
  @$pb.TagNumber(3)
  set coverOffsetMs($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCoverOffsetMs() => $_has(2);
  @$pb.TagNumber(3)
  void clearCoverOffsetMs() => $_clearField(3);

  /// A FRAME cover was asked for and is still being made; `Short.cover` shows
  /// the previous cover until then.
  @$pb.TagNumber(4)
  $core.bool get coverPending => $_getBF(3);
  @$pb.TagNumber(4)
  set coverPending($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCoverPending() => $_has(3);
  @$pb.TagNumber(4)
  void clearCoverPending() => $_clearField(4);

  /// Subscribers are told when the short first goes public.
  @$pb.TagNumber(5)
  $core.bool get notifySubscribers => $_getBF(4);
  @$pb.TagNumber(5)
  set notifySubscribers($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasNotifySubscribers() => $_has(4);
  @$pb.TagNumber(5)
  void clearNotifySubscribers() => $_clearField(5);

  /// VISIBILITY_CIRCLE: the caller's circle the short is shared with.
  @$pb.TagNumber(8)
  $core.String get circleId => $_getSZ(5);
  @$pb.TagNumber(8)
  set circleId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(8)
  $core.bool hasCircleId() => $_has(5);
  @$pb.TagNumber(8)
  void clearCircleId() => $_clearField(8);
}

/// A short with everything the player and the cards around it show.
class Short extends $pb.GeneratedMessage {
  factory Short({
    $core.String? id,
    $core.String? shortId,
    $0.ChannelSummary? channel,
    $core.String? caption,
    $core.Iterable<$core.String>? hashtags,
    $core.Iterable<Mention>? mentions,
    $0.Image? cover,
    CoverKind? coverKind,
    $1.VideoInfo? playback,
    $core.double? durationSeconds,
    $core.int? width,
    $core.int? height,
    $0.Visibility? visibility,
    ShortStatus? status,
    $core.bool? commentsEnabled,
    $core.bool? allowRemix,
    $core.bool? allowDuet,
    Sound? sound,
    RemixSource? remixOf,
    $0.SubjectRef? source,
    $fixnum.Int64? viewCount,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? commentCount,
    $fixnum.Int64? shareCount,
    $fixnum.Int64? saveCount,
    $core.bool? pinned,
    $2.Timestamp? createdAt,
    $2.Timestamp? publishedAt,
    ShortViewerState? viewer,
    ShortStudioInfo? studio,
    $core.String? shareUrl,
    $fixnum.Int64? remixCount,
  }) {
    final result = Short._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (channel != null) result.channel = channel;
    if (caption != null) result.caption = caption;
    if (hashtags != null) result.hashtags.addAll(hashtags);
    if (mentions != null) result.mentions.addAll(mentions);
    if (cover != null) result.cover = cover;
    if (coverKind != null) result.coverKind = coverKind;
    if (playback != null) result.playback = playback;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    if (visibility != null) result.visibility = visibility;
    if (status != null) result.status = status;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (allowRemix != null) result.allowRemix = allowRemix;
    if (allowDuet != null) result.allowDuet = allowDuet;
    if (sound != null) result.sound = sound;
    if (remixOf != null) result.remixOf = remixOf;
    if (source != null) result.source = source;
    if (viewCount != null) result.viewCount = viewCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (shareCount != null) result.shareCount = shareCount;
    if (saveCount != null) result.saveCount = saveCount;
    if (pinned != null) result.pinned = pinned;
    if (createdAt != null) result.createdAt = createdAt;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (viewer != null) result.viewer = viewer;
    if (studio != null) result.studio = studio;
    if (shareUrl != null) result.shareUrl = shareUrl;
    if (remixCount != null) result.remixCount = remixCount;
    return result;
  }

  Short._();

  factory Short.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Short()..mergeFromBuffer(data, registry);
  factory Short.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Short()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Short',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: Short.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOM<$0.ChannelSummary>(3, _omitFieldNames ? '' : 'channel',
        subBuilder: $0.ChannelSummary.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'caption')
    ..pPS(5, _omitFieldNames ? '' : 'hashtags')
    ..pPM<Mention>(6, _omitFieldNames ? '' : 'mentions',
        subBuilder: Mention.$_createMessage)
    ..aOM<$0.Image>(7, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..aE<CoverKind>(8, _omitFieldNames ? '' : 'coverKind',
        enumValues: CoverKind.values)
    ..aOM<$1.VideoInfo>(9, _omitFieldNames ? '' : 'playback',
        subBuilder: $1.VideoInfo.$_createMessage)
    ..aD(10, _omitFieldNames ? '' : 'durationSeconds')
    ..aI(11, _omitFieldNames ? '' : 'width')
    ..aI(12, _omitFieldNames ? '' : 'height')
    ..aE<$0.Visibility>(13, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aE<ShortStatus>(14, _omitFieldNames ? '' : 'status',
        enumValues: ShortStatus.values)
    ..aOB(15, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(16, _omitFieldNames ? '' : 'allowRemix')
    ..aOB(17, _omitFieldNames ? '' : 'allowDuet')
    ..aOM<Sound>(18, _omitFieldNames ? '' : 'sound',
        subBuilder: Sound.$_createMessage)
    ..aOM<RemixSource>(19, _omitFieldNames ? '' : 'remixOf',
        subBuilder: RemixSource.$_createMessage)
    ..aOM<$0.SubjectRef>(20, _omitFieldNames ? '' : 'source',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aInt64(21, _omitFieldNames ? '' : 'viewCount')
    ..aInt64(22, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(23, _omitFieldNames ? '' : 'commentCount')
    ..aInt64(24, _omitFieldNames ? '' : 'shareCount')
    ..aInt64(25, _omitFieldNames ? '' : 'saveCount')
    ..aOB(26, _omitFieldNames ? '' : 'pinned')
    ..aOM<$2.Timestamp>(27, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(28, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<ShortViewerState>(29, _omitFieldNames ? '' : 'viewer',
        subBuilder: ShortViewerState.$_createMessage)
    ..aOM<ShortStudioInfo>(30, _omitFieldNames ? '' : 'studio',
        subBuilder: ShortStudioInfo.$_createMessage)
    ..aOS(31, _omitFieldNames ? '' : 'shareUrl')
    ..aInt64(32, _omitFieldNames ? '' : 'remixCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Short clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Short copyWith(void Function(Short) updates) =>
      super.copyWith((message) => updates(message as Short)) as Short;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Short() / Short.new instead')
  static Short create() => Short._();
  static $pb.GeneratedMessage $_createMessage() => Short._();
  @$core.override
  Short createEmptyInstance() => Short._();
  @$core.pragma('dart2js:noInline')
  static Short getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Short>(Short.$_createMessage);
  static Short? _defaultInstance;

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
  $0.ChannelSummary get channel => $_getN(2);
  @$pb.TagNumber(3)
  set channel($0.ChannelSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasChannel() => $_has(2);
  @$pb.TagNumber(3)
  void clearChannel() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.ChannelSummary ensureChannel() => $_ensure(2);

  /// At most 500 characters.
  @$pb.TagNumber(4)
  $core.String get caption => $_getSZ(3);
  @$pb.TagNumber(4)
  set caption($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCaption() => $_has(3);
  @$pb.TagNumber(4)
  void clearCaption() => $_clearField(4);

  /// The caption's hashtags: lowercase, without '#', in order of appearance.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get hashtags => $_getList(4);

  /// The caption's mentions that name an account.
  @$pb.TagNumber(6)
  $pb.PbList<Mention> get mentions => $_getList(5);

  /// Unset while PROCESSING without a custom cover.
  @$pb.TagNumber(7)
  $0.Image get cover => $_getN(6);
  @$pb.TagNumber(7)
  set cover($0.Image value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCover() => $_has(6);
  @$pb.TagNumber(7)
  void clearCover() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.Image ensureCover() => $_ensure(6);

  @$pb.TagNumber(8)
  CoverKind get coverKind => $_getN(7);
  @$pb.TagNumber(8)
  set coverKind(CoverKind value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCoverKind() => $_has(7);
  @$pb.TagNumber(8)
  void clearCoverKind() => $_clearField(8);

  /// Streams and preview of the processed upload. Unset until PUBLISHED.
  @$pb.TagNumber(9)
  $1.VideoInfo get playback => $_getN(8);
  @$pb.TagNumber(9)
  set playback($1.VideoInfo value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasPlayback() => $_has(8);
  @$pb.TagNumber(9)
  void clearPlayback() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.VideoInfo ensurePlayback() => $_ensure(8);

  @$pb.TagNumber(10)
  $core.double get durationSeconds => $_getN(9);
  @$pb.TagNumber(10)
  set durationSeconds($core.double value) => $_setDouble(9, value);
  @$pb.TagNumber(10)
  $core.bool hasDurationSeconds() => $_has(9);
  @$pb.TagNumber(10)
  void clearDurationSeconds() => $_clearField(10);

  /// Pixel size of the video. Portrait and square videos fill the player;
  /// landscape ones (at most 16:9) are centre-cropped by clients.
  @$pb.TagNumber(11)
  $core.int get width => $_getIZ(10);
  @$pb.TagNumber(11)
  set width($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasWidth() => $_has(10);
  @$pb.TagNumber(11)
  void clearWidth() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.int get height => $_getIZ(11);
  @$pb.TagNumber(12)
  set height($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasHeight() => $_has(11);
  @$pb.TagNumber(12)
  void clearHeight() => $_clearField(12);

  /// See the file comment. To anyone but the owner a CIRCLE short reads as
  /// FOLLOWERS.
  @$pb.TagNumber(13)
  $0.Visibility get visibility => $_getN(12);
  @$pb.TagNumber(13)
  set visibility($0.Visibility value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasVisibility() => $_has(12);
  @$pb.TagNumber(13)
  void clearVisibility() => $_clearField(13);

  @$pb.TagNumber(14)
  ShortStatus get status => $_getN(13);
  @$pb.TagNumber(14)
  set status(ShortStatus value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasStatus() => $_has(13);
  @$pb.TagNumber(14)
  void clearStatus() => $_clearField(14);

  /// Comments are accepted (engagement service, `SUBJECT_TYPE_SHORT`). The
  /// engagement service has one switch per subject for comments and
  /// reactions alike, so a short with comments off takes no new likes either.
  @$pb.TagNumber(15)
  $core.bool get commentsEnabled => $_getBF(14);
  @$pb.TagNumber(15)
  set commentsEnabled($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasCommentsEnabled() => $_has(14);
  @$pb.TagNumber(15)
  void clearCommentsEnabled() => $_clearField(15);

  /// Others may make remixes of it and use its original sound.
  @$pb.TagNumber(16)
  $core.bool get allowRemix => $_getBF(15);
  @$pb.TagNumber(16)
  set allowRemix($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasAllowRemix() => $_has(15);
  @$pb.TagNumber(16)
  void clearAllowRemix() => $_clearField(16);

  /// Others may make duets with it.
  @$pb.TagNumber(17)
  $core.bool get allowDuet => $_getBF(16);
  @$pb.TagNumber(17)
  set allowDuet($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasAllowDuet() => $_has(16);
  @$pb.TagNumber(17)
  void clearAllowDuet() => $_clearField(17);

  /// Unset when the short has no sound attribution (e.g. a silent video).
  @$pb.TagNumber(18)
  Sound get sound => $_getN(17);
  @$pb.TagNumber(18)
  set sound(Sound value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasSound() => $_has(17);
  @$pb.TagNumber(18)
  void clearSound() => $_clearField(18);
  @$pb.TagNumber(18)
  Sound ensureSound() => $_ensure(17);

  /// Set when the short is a remix or duet.
  @$pb.TagNumber(19)
  RemixSource get remixOf => $_getN(18);
  @$pb.TagNumber(19)
  set remixOf(RemixSource value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasRemixOf() => $_has(18);
  @$pb.TagNumber(19)
  void clearRemixOf() => $_clearField(19);
  @$pb.TagNumber(19)
  RemixSource ensureRemixOf() => $_ensure(18);

  /// What the short was made from (a clip, a video, a live stream); unset
  /// for plain uploads.
  @$pb.TagNumber(20)
  $0.SubjectRef get source => $_getN(19);
  @$pb.TagNumber(20)
  set source($0.SubjectRef value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasSource() => $_has(19);
  @$pb.TagNumber(20)
  void clearSource() => $_clearField(20);
  @$pb.TagNumber(20)
  $0.SubjectRef ensureSource() => $_ensure(19);

  @$pb.TagNumber(21)
  $fixnum.Int64 get viewCount => $_getI64(20);
  @$pb.TagNumber(21)
  set viewCount($fixnum.Int64 value) => $_setInt64(20, value);
  @$pb.TagNumber(21)
  $core.bool hasViewCount() => $_has(20);
  @$pb.TagNumber(21)
  void clearViewCount() => $_clearField(21);

  @$pb.TagNumber(22)
  $fixnum.Int64 get likeCount => $_getI64(21);
  @$pb.TagNumber(22)
  set likeCount($fixnum.Int64 value) => $_setInt64(21, value);
  @$pb.TagNumber(22)
  $core.bool hasLikeCount() => $_has(21);
  @$pb.TagNumber(22)
  void clearLikeCount() => $_clearField(22);

  @$pb.TagNumber(23)
  $fixnum.Int64 get commentCount => $_getI64(22);
  @$pb.TagNumber(23)
  set commentCount($fixnum.Int64 value) => $_setInt64(22, value);
  @$pb.TagNumber(23)
  $core.bool hasCommentCount() => $_has(22);
  @$pb.TagNumber(23)
  void clearCommentCount() => $_clearField(23);

  @$pb.TagNumber(24)
  $fixnum.Int64 get shareCount => $_getI64(23);
  @$pb.TagNumber(24)
  set shareCount($fixnum.Int64 value) => $_setInt64(23, value);
  @$pb.TagNumber(24)
  $core.bool hasShareCount() => $_has(23);
  @$pb.TagNumber(24)
  void clearShareCount() => $_clearField(24);

  @$pb.TagNumber(25)
  $fixnum.Int64 get saveCount => $_getI64(24);
  @$pb.TagNumber(25)
  set saveCount($fixnum.Int64 value) => $_setInt64(24, value);
  @$pb.TagNumber(25)
  $core.bool hasSaveCount() => $_has(24);
  @$pb.TagNumber(25)
  void clearSaveCount() => $_clearField(25);

  /// Pinned to the top of its channel's grid.
  @$pb.TagNumber(26)
  $core.bool get pinned => $_getBF(25);
  @$pb.TagNumber(26)
  set pinned($core.bool value) => $_setBool(25, value);
  @$pb.TagNumber(26)
  $core.bool hasPinned() => $_has(25);
  @$pb.TagNumber(26)
  void clearPinned() => $_clearField(26);

  @$pb.TagNumber(27)
  $2.Timestamp get createdAt => $_getN(26);
  @$pb.TagNumber(27)
  set createdAt($2.Timestamp value) => $_setField(27, value);
  @$pb.TagNumber(27)
  $core.bool hasCreatedAt() => $_has(26);
  @$pb.TagNumber(27)
  void clearCreatedAt() => $_clearField(27);
  @$pb.TagNumber(27)
  $2.Timestamp ensureCreatedAt() => $_ensure(26);

  /// When it went live. Unset for drafts.
  @$pb.TagNumber(28)
  $2.Timestamp get publishedAt => $_getN(27);
  @$pb.TagNumber(28)
  set publishedAt($2.Timestamp value) => $_setField(28, value);
  @$pb.TagNumber(28)
  $core.bool hasPublishedAt() => $_has(27);
  @$pb.TagNumber(28)
  void clearPublishedAt() => $_clearField(28);
  @$pb.TagNumber(28)
  $2.Timestamp ensurePublishedAt() => $_ensure(27);

  @$pb.TagNumber(29)
  ShortViewerState get viewer => $_getN(28);
  @$pb.TagNumber(29)
  set viewer(ShortViewerState value) => $_setField(29, value);
  @$pb.TagNumber(29)
  $core.bool hasViewer() => $_has(28);
  @$pb.TagNumber(29)
  void clearViewer() => $_clearField(29);
  @$pb.TagNumber(29)
  ShortViewerState ensureViewer() => $_ensure(28);

  /// Only set for the owner.
  @$pb.TagNumber(30)
  ShortStudioInfo get studio => $_getN(29);
  @$pb.TagNumber(30)
  set studio(ShortStudioInfo value) => $_setField(30, value);
  @$pb.TagNumber(30)
  $core.bool hasStudio() => $_has(29);
  @$pb.TagNumber(30)
  void clearStudio() => $_clearField(30);
  @$pb.TagNumber(30)
  ShortStudioInfo ensureStudio() => $_ensure(29);

  /// Link to the short in the web app.
  @$pb.TagNumber(31)
  $core.String get shareUrl => $_getSZ(30);
  @$pb.TagNumber(31)
  set shareUrl($core.String value) => $_setString(30, value);
  @$pb.TagNumber(31)
  $core.bool hasShareUrl() => $_has(30);
  @$pb.TagNumber(31)
  void clearShareUrl() => $_clearField(31);

  /// Public remixes and duets made of it, as far as the caller may see them.
  @$pb.TagNumber(32)
  $fixnum.Int64 get remixCount => $_getI64(31);
  @$pb.TagNumber(32)
  set remixCount($fixnum.Int64 value) => $_setInt64(31, value);
  @$pb.TagNumber(32)
  $core.bool hasRemixCount() => $_has(31);
  @$pb.TagNumber(32)
  void clearRemixCount() => $_clearField(32);
}

enum CoverInput_Cover { offsetMs, assetId, poster, notSet }

/// Which picture stands for a short in grids and before playback starts.
class CoverInput extends $pb.GeneratedMessage {
  factory CoverInput({
    $core.int? offsetMs,
    $core.String? assetId,
    $core.bool? poster,
  }) {
    final result = CoverInput._();
    if (offsetMs != null) result.offsetMs = offsetMs;
    if (assetId != null) result.assetId = assetId;
    if (poster != null) result.poster = poster;
    return result;
  }

  CoverInput._();

  factory CoverInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CoverInput()..mergeFromBuffer(data, registry);
  factory CoverInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CoverInput()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, CoverInput_Cover> _CoverInput_CoverByTag = {
    1: CoverInput_Cover.offsetMs,
    2: CoverInput_Cover.assetId,
    3: CoverInput_Cover.poster,
    0: CoverInput_Cover.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CoverInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: CoverInput.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aI(1, _omitFieldNames ? '' : 'offsetMs')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOB(3, _omitFieldNames ? '' : 'poster')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CoverInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CoverInput copyWith(void Function(CoverInput) updates) =>
      super.copyWith((message) => updates(message as CoverInput)) as CoverInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CoverInput() / CoverInput.new instead')
  static CoverInput create() => CoverInput._();
  static $pb.GeneratedMessage $_createMessage() => CoverInput._();
  @$core.override
  CoverInput createEmptyInstance() => CoverInput._();
  @$core.pragma('dart2js:noInline')
  static CoverInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CoverInput>(CoverInput.$_createMessage);
  static CoverInput? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  CoverInput_Cover whichCover() => _CoverInput_CoverByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearCover() => $_clearField($_whichOneof(0));

  /// The frame at this offset from the start, in milliseconds. Made once
  /// the upload is processed; an offset past the end means the last frame.
  @$pb.TagNumber(1)
  $core.int get offsetMs => $_getIZ(0);
  @$pb.TagNumber(1)
  set offsetMs($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOffsetMs() => $_has(0);
  @$pb.TagNumber(1)
  void clearOffsetMs() => $_clearField(1);

  /// A READY image upload of the caller with `ASSET_PURPOSE_THUMBNAIL`.
  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  /// The poster frame of the media pipeline (the default).
  @$pb.TagNumber(3)
  $core.bool get poster => $_getBF(2);
  @$pb.TagNumber(3)
  set poster($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPoster() => $_has(2);
  @$pb.TagNumber(3)
  void clearPoster() => $_clearField(3);
}

/// A track from outside Tokuly.
class ExternalTrack extends $pb.GeneratedMessage {
  factory ExternalTrack({
    $core.String? title,
    $core.String? artist,
  }) {
    final result = ExternalTrack._();
    if (title != null) result.title = title;
    if (artist != null) result.artist = artist;
    return result;
  }

  ExternalTrack._();

  factory ExternalTrack.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExternalTrack()..mergeFromBuffer(data, registry);
  factory ExternalTrack.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExternalTrack()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExternalTrack',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ExternalTrack.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'artist')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExternalTrack clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExternalTrack copyWith(void Function(ExternalTrack) updates) =>
      super.copyWith((message) => updates(message as ExternalTrack))
          as ExternalTrack;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ExternalTrack() / ExternalTrack.new instead')
  static ExternalTrack create() => ExternalTrack._();
  static $pb.GeneratedMessage $_createMessage() => ExternalTrack._();
  @$core.override
  ExternalTrack createEmptyInstance() => ExternalTrack._();
  @$core.pragma('dart2js:noInline')
  static ExternalTrack getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ExternalTrack>(
          ExternalTrack.$_createMessage);
  static ExternalTrack? _defaultInstance;

  /// 1-100 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// At most 100 characters; may be empty.
  @$pb.TagNumber(2)
  $core.String get artist => $_getSZ(1);
  @$pb.TagNumber(2)
  set artist($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasArtist() => $_has(1);
  @$pb.TagNumber(2)
  void clearArtist() => $_clearField(2);
}

enum SoundInput_Sound { soundId, external, originalTitle, notSet }

/// What a new short is set to. Without one, a short whose video has audio
/// gets an original sound of its own.
class SoundInput extends $pb.GeneratedMessage {
  factory SoundInput({
    $core.String? soundId,
    ExternalTrack? external,
    $core.String? originalTitle,
  }) {
    final result = SoundInput._();
    if (soundId != null) result.soundId = soundId;
    if (external != null) result.external = external;
    if (originalTitle != null) result.originalTitle = originalTitle;
    return result;
  }

  SoundInput._();

  factory SoundInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SoundInput()..mergeFromBuffer(data, registry);
  factory SoundInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SoundInput()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, SoundInput_Sound> _SoundInput_SoundByTag = {
    1: SoundInput_Sound.soundId,
    2: SoundInput_Sound.external,
    3: SoundInput_Sound.originalTitle,
    0: SoundInput_Sound.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SoundInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SoundInput.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'soundId')
    ..aOM<ExternalTrack>(2, _omitFieldNames ? '' : 'external',
        subBuilder: ExternalTrack.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'originalTitle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SoundInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SoundInput copyWith(void Function(SoundInput) updates) =>
      super.copyWith((message) => updates(message as SoundInput)) as SoundInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SoundInput() / SoundInput.new instead')
  static SoundInput create() => SoundInput._();
  static $pb.GeneratedMessage $_createMessage() => SoundInput._();
  @$core.override
  SoundInput createEmptyInstance() => SoundInput._();
  @$core.pragma('dart2js:noInline')
  static SoundInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SoundInput>(SoundInput.$_createMessage);
  static SoundInput? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  SoundInput_Sound whichSound() => _SoundInput_SoundByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearSound() => $_clearField($_whichOneof(0));

  /// An existing sound: another short's original sound (that short must
  /// allow remixes) or an external track.
  @$pb.TagNumber(1)
  $core.String get soundId => $_getSZ(0);
  @$pb.TagNumber(1)
  set soundId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSoundId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSoundId() => $_clearField(1);

  /// A named track; shorts naming the same title and artist share a sound.
  @$pb.TagNumber(2)
  ExternalTrack get external => $_getN(1);
  @$pb.TagNumber(2)
  set external(ExternalTrack value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExternal() => $_has(1);
  @$pb.TagNumber(2)
  void clearExternal() => $_clearField(2);
  @$pb.TagNumber(2)
  ExternalTrack ensureExternal() => $_ensure(1);

  /// A name for this short's own original sound (at most 100 characters).
  @$pb.TagNumber(3)
  $core.String get originalTitle => $_getSZ(2);
  @$pb.TagNumber(3)
  set originalTitle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOriginalTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearOriginalTitle() => $_clearField(3);
}

/// The short a new short builds on.
class RemixInput extends $pb.GeneratedMessage {
  factory RemixInput({
    $core.String? shortId,
    RemixKind? kind,
  }) {
    final result = RemixInput._();
    if (shortId != null) result.shortId = shortId;
    if (kind != null) result.kind = kind;
    return result;
  }

  RemixInput._();

  factory RemixInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemixInput()..mergeFromBuffer(data, registry);
  factory RemixInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemixInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemixInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: RemixInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aE<RemixKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: RemixKind.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemixInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemixInput copyWith(void Function(RemixInput) updates) =>
      super.copyWith((message) => updates(message as RemixInput)) as RemixInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemixInput() / RemixInput.new instead')
  static RemixInput create() => RemixInput._();
  static $pb.GeneratedMessage $_createMessage() => RemixInput._();
  @$core.override
  RemixInput createEmptyInstance() => RemixInput._();
  @$core.pragma('dart2js:noInline')
  static RemixInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemixInput>(RemixInput.$_createMessage);
  static RemixInput? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

  @$pb.TagNumber(2)
  RemixKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(RemixKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);
}

class CreateShortRequest extends $pb.GeneratedMessage {
  factory CreateShortRequest({
    $core.String? channelId,
    $core.String? assetId,
    $core.String? caption,
    $0.Visibility? visibility,
    $core.bool? commentsEnabled,
    $core.bool? allowRemix,
    $core.bool? allowDuet,
    CoverInput? cover,
    SoundInput? sound,
    $0.SubjectRef? source,
    RemixInput? remix,
    $core.bool? notifySubscribers,
    $core.String? circleId,
  }) {
    final result = CreateShortRequest._();
    if (channelId != null) result.channelId = channelId;
    if (assetId != null) result.assetId = assetId;
    if (caption != null) result.caption = caption;
    if (visibility != null) result.visibility = visibility;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (allowRemix != null) result.allowRemix = allowRemix;
    if (allowDuet != null) result.allowDuet = allowDuet;
    if (cover != null) result.cover = cover;
    if (sound != null) result.sound = sound;
    if (source != null) result.source = source;
    if (remix != null) result.remix = remix;
    if (notifySubscribers != null) result.notifySubscribers = notifySubscribers;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  CreateShortRequest._();

  factory CreateShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateShortRequest()..mergeFromBuffer(data, registry);
  factory CreateShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: CreateShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOS(3, _omitFieldNames ? '' : 'caption')
    ..aE<$0.Visibility>(4, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOB(5, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(6, _omitFieldNames ? '' : 'allowRemix')
    ..aOB(7, _omitFieldNames ? '' : 'allowDuet')
    ..aOM<CoverInput>(8, _omitFieldNames ? '' : 'cover',
        subBuilder: CoverInput.$_createMessage)
    ..aOM<SoundInput>(9, _omitFieldNames ? '' : 'sound',
        subBuilder: SoundInput.$_createMessage)
    ..aOM<$0.SubjectRef>(10, _omitFieldNames ? '' : 'source',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOM<RemixInput>(11, _omitFieldNames ? '' : 'remix',
        subBuilder: RemixInput.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'notifySubscribers')
    ..aOS(13, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateShortRequest copyWith(void Function(CreateShortRequest) updates) =>
      super.copyWith((message) => updates(message as CreateShortRequest))
          as CreateShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateShortRequest() / CreateShortRequest.new instead')
  static CreateShortRequest create() => CreateShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateShortRequest._();
  @$core.override
  CreateShortRequest createEmptyInstance() => CreateShortRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateShortRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateShortRequest>(
          CreateShortRequest.$_createMessage);
  static CreateShortRequest? _defaultInstance;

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
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  /// At most 500 characters. `#hashtags` (up to 30) and `@mentions` (up to
  /// 20) are read out of it.
  @$pb.TagNumber(3)
  $core.String get caption => $_getSZ(2);
  @$pb.TagNumber(3)
  set caption($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCaption() => $_has(2);
  @$pb.TagNumber(3)
  void clearCaption() => $_clearField(3);

  /// Unspecified = FRIENDS.
  @$pb.TagNumber(4)
  $0.Visibility get visibility => $_getN(3);
  @$pb.TagNumber(4)
  set visibility($0.Visibility value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasVisibility() => $_has(3);
  @$pb.TagNumber(4)
  void clearVisibility() => $_clearField(4);

  /// Unset = comments enabled.
  @$pb.TagNumber(5)
  $core.bool get commentsEnabled => $_getBF(4);
  @$pb.TagNumber(5)
  set commentsEnabled($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCommentsEnabled() => $_has(4);
  @$pb.TagNumber(5)
  void clearCommentsEnabled() => $_clearField(5);

  /// Unset = remixes allowed.
  @$pb.TagNumber(6)
  $core.bool get allowRemix => $_getBF(5);
  @$pb.TagNumber(6)
  set allowRemix($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAllowRemix() => $_has(5);
  @$pb.TagNumber(6)
  void clearAllowRemix() => $_clearField(6);

  /// Unset = duets allowed.
  @$pb.TagNumber(7)
  $core.bool get allowDuet => $_getBF(6);
  @$pb.TagNumber(7)
  set allowDuet($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAllowDuet() => $_has(6);
  @$pb.TagNumber(7)
  void clearAllowDuet() => $_clearField(7);

  /// Unset = the poster frame.
  @$pb.TagNumber(8)
  CoverInput get cover => $_getN(7);
  @$pb.TagNumber(8)
  set cover(CoverInput value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCover() => $_has(7);
  @$pb.TagNumber(8)
  void clearCover() => $_clearField(8);
  @$pb.TagNumber(8)
  CoverInput ensureCover() => $_ensure(7);

  @$pb.TagNumber(9)
  SoundInput get sound => $_getN(8);
  @$pb.TagNumber(9)
  set sound(SoundInput value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasSound() => $_has(8);
  @$pb.TagNumber(9)
  void clearSound() => $_clearField(9);
  @$pb.TagNumber(9)
  SoundInput ensureSound() => $_ensure(8);

  /// What the short was made from, for attribution: a clip
  /// (`SUBJECT_TYPE_CLIP`), a video or a live stream the caller may see.
  /// Required when `asset_id` is the media of a clip.
  @$pb.TagNumber(10)
  $0.SubjectRef get source => $_getN(9);
  @$pb.TagNumber(10)
  set source($0.SubjectRef value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasSource() => $_has(9);
  @$pb.TagNumber(10)
  void clearSource() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.SubjectRef ensureSource() => $_ensure(9);

  /// Set to make the short a remix or duet of another one.
  @$pb.TagNumber(11)
  RemixInput get remix => $_getN(10);
  @$pb.TagNumber(11)
  set remix(RemixInput value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasRemix() => $_has(10);
  @$pb.TagNumber(11)
  void clearRemix() => $_clearField(11);
  @$pb.TagNumber(11)
  RemixInput ensureRemix() => $_ensure(10);

  /// Unset = subscribers are told when the short first goes public.
  @$pb.TagNumber(12)
  $core.bool get notifySubscribers => $_getBF(11);
  @$pb.TagNumber(12)
  set notifySubscribers($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasNotifySubscribers() => $_has(11);
  @$pb.TagNumber(12)
  void clearNotifySubscribers() => $_clearField(12);

  /// For `VISIBILITY_CIRCLE`: one of the caller's circles.
  @$pb.TagNumber(13)
  $core.String get circleId => $_getSZ(12);
  @$pb.TagNumber(13)
  set circleId($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasCircleId() => $_has(12);
  @$pb.TagNumber(13)
  void clearCircleId() => $_clearField(13);
}

class CreateShortResponse extends $pb.GeneratedMessage {
  factory CreateShortResponse({
    Short? short,
  }) {
    final result = CreateShortResponse._();
    if (short != null) result.short = short;
    return result;
  }

  CreateShortResponse._();

  factory CreateShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateShortResponse()..mergeFromBuffer(data, registry);
  factory CreateShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: CreateShortResponse.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateShortResponse copyWith(void Function(CreateShortResponse) updates) =>
      super.copyWith((message) => updates(message as CreateShortResponse))
          as CreateShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateShortResponse() / CreateShortResponse.new instead')
  static CreateShortResponse create() => CreateShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateShortResponse._();
  @$core.override
  CreateShortResponse createEmptyInstance() => CreateShortResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateShortResponse>(
          CreateShortResponse.$_createMessage);
  static CreateShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);
}

class UpdateShortRequest extends $pb.GeneratedMessage {
  factory UpdateShortRequest({
    $core.String? shortId,
    $core.String? caption,
    $0.Visibility? visibility,
    $core.bool? commentsEnabled,
    $core.bool? allowRemix,
    $core.bool? allowDuet,
    CoverInput? cover,
    $core.String? circleId,
  }) {
    final result = UpdateShortRequest._();
    if (shortId != null) result.shortId = shortId;
    if (caption != null) result.caption = caption;
    if (visibility != null) result.visibility = visibility;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (allowRemix != null) result.allowRemix = allowRemix;
    if (allowDuet != null) result.allowDuet = allowDuet;
    if (cover != null) result.cover = cover;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  UpdateShortRequest._();

  factory UpdateShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateShortRequest()..mergeFromBuffer(data, registry);
  factory UpdateShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UpdateShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aOS(2, _omitFieldNames ? '' : 'caption')
    ..aE<$0.Visibility>(3, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOB(4, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(5, _omitFieldNames ? '' : 'allowRemix')
    ..aOB(6, _omitFieldNames ? '' : 'allowDuet')
    ..aOM<CoverInput>(7, _omitFieldNames ? '' : 'cover',
        subBuilder: CoverInput.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateShortRequest copyWith(void Function(UpdateShortRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateShortRequest))
          as UpdateShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateShortRequest() / UpdateShortRequest.new instead')
  static UpdateShortRequest create() => UpdateShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateShortRequest._();
  @$core.override
  UpdateShortRequest createEmptyInstance() => UpdateShortRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateShortRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateShortRequest>(
          UpdateShortRequest.$_createMessage);
  static UpdateShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get caption => $_getSZ(1);
  @$pb.TagNumber(2)
  set caption($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCaption() => $_has(1);
  @$pb.TagNumber(2)
  void clearCaption() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Visibility get visibility => $_getN(2);
  @$pb.TagNumber(3)
  set visibility($0.Visibility value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasVisibility() => $_has(2);
  @$pb.TagNumber(3)
  void clearVisibility() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get commentsEnabled => $_getBF(3);
  @$pb.TagNumber(4)
  set commentsEnabled($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCommentsEnabled() => $_has(3);
  @$pb.TagNumber(4)
  void clearCommentsEnabled() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get allowRemix => $_getBF(4);
  @$pb.TagNumber(5)
  set allowRemix($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAllowRemix() => $_has(4);
  @$pb.TagNumber(5)
  void clearAllowRemix() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get allowDuet => $_getBF(5);
  @$pb.TagNumber(6)
  set allowDuet($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAllowDuet() => $_has(5);
  @$pb.TagNumber(6)
  void clearAllowDuet() => $_clearField(6);

  /// Unset = keep the cover.
  @$pb.TagNumber(7)
  CoverInput get cover => $_getN(6);
  @$pb.TagNumber(7)
  set cover(CoverInput value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCover() => $_has(6);
  @$pb.TagNumber(7)
  void clearCover() => $_clearField(7);
  @$pb.TagNumber(7)
  CoverInput ensureCover() => $_ensure(6);

  /// With `visibility` = VISIBILITY_CIRCLE: one of the caller's circles.
  @$pb.TagNumber(8)
  $core.String get circleId => $_getSZ(7);
  @$pb.TagNumber(8)
  set circleId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCircleId() => $_has(7);
  @$pb.TagNumber(8)
  void clearCircleId() => $_clearField(8);
}

class UpdateShortResponse extends $pb.GeneratedMessage {
  factory UpdateShortResponse({
    Short? short,
  }) {
    final result = UpdateShortResponse._();
    if (short != null) result.short = short;
    return result;
  }

  UpdateShortResponse._();

  factory UpdateShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateShortResponse()..mergeFromBuffer(data, registry);
  factory UpdateShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UpdateShortResponse.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateShortResponse copyWith(void Function(UpdateShortResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateShortResponse))
          as UpdateShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateShortResponse() / UpdateShortResponse.new instead')
  static UpdateShortResponse create() => UpdateShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateShortResponse._();
  @$core.override
  UpdateShortResponse createEmptyInstance() => UpdateShortResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateShortResponse>(
          UpdateShortResponse.$_createMessage);
  static UpdateShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);
}

class DeleteShortRequest extends $pb.GeneratedMessage {
  factory DeleteShortRequest({
    $core.String? shortId,
  }) {
    final result = DeleteShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  DeleteShortRequest._();

  factory DeleteShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteShortRequest()..mergeFromBuffer(data, registry);
  factory DeleteShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: DeleteShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteShortRequest copyWith(void Function(DeleteShortRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteShortRequest))
          as DeleteShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteShortRequest() / DeleteShortRequest.new instead')
  static DeleteShortRequest create() => DeleteShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteShortRequest._();
  @$core.override
  DeleteShortRequest createEmptyInstance() => DeleteShortRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteShortRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteShortRequest>(
          DeleteShortRequest.$_createMessage);
  static DeleteShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class DeleteShortResponse extends $pb.GeneratedMessage {
  factory DeleteShortResponse() => DeleteShortResponse._();

  DeleteShortResponse._();

  factory DeleteShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteShortResponse()..mergeFromBuffer(data, registry);
  factory DeleteShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: DeleteShortResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteShortResponse copyWith(void Function(DeleteShortResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteShortResponse))
          as DeleteShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteShortResponse() / DeleteShortResponse.new instead')
  static DeleteShortResponse create() => DeleteShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteShortResponse._();
  @$core.override
  DeleteShortResponse createEmptyInstance() => DeleteShortResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteShortResponse>(
          DeleteShortResponse.$_createMessage);
  static DeleteShortResponse? _defaultInstance;
}

class GetShortRequest extends $pb.GeneratedMessage {
  factory GetShortRequest({
    $core.String? shortId,
  }) {
    final result = GetShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  GetShortRequest._();

  factory GetShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortRequest()..mergeFromBuffer(data, registry);
  factory GetShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortRequest copyWith(void Function(GetShortRequest) updates) =>
      super.copyWith((message) => updates(message as GetShortRequest))
          as GetShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetShortRequest() / GetShortRequest.new instead')
  static GetShortRequest create() => GetShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetShortRequest._();
  @$core.override
  GetShortRequest createEmptyInstance() => GetShortRequest._();
  @$core.pragma('dart2js:noInline')
  static GetShortRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetShortRequest>(
          GetShortRequest.$_createMessage);
  static GetShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class GetShortResponse extends $pb.GeneratedMessage {
  factory GetShortResponse({
    Short? short,
  }) {
    final result = GetShortResponse._();
    if (short != null) result.short = short;
    return result;
  }

  GetShortResponse._();

  factory GetShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortResponse()..mergeFromBuffer(data, registry);
  factory GetShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetShortResponse.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortResponse copyWith(void Function(GetShortResponse) updates) =>
      super.copyWith((message) => updates(message as GetShortResponse))
          as GetShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetShortResponse() / GetShortResponse.new instead')
  static GetShortResponse create() => GetShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetShortResponse._();
  @$core.override
  GetShortResponse createEmptyInstance() => GetShortResponse._();
  @$core.pragma('dart2js:noInline')
  static GetShortResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetShortResponse>(
          GetShortResponse.$_createMessage);
  static GetShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);
}

class BatchGetShortsRequest extends $pb.GeneratedMessage {
  factory BatchGetShortsRequest({
    $core.Iterable<$core.String>? shortIds,
  }) {
    final result = BatchGetShortsRequest._();
    if (shortIds != null) result.shortIds.addAll(shortIds);
    return result;
  }

  BatchGetShortsRequest._();

  factory BatchGetShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetShortsRequest()..mergeFromBuffer(data, registry);
  factory BatchGetShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: BatchGetShortsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'shortIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetShortsRequest copyWith(
          void Function(BatchGetShortsRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetShortsRequest))
          as BatchGetShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetShortsRequest() / BatchGetShortsRequest.new instead')
  static BatchGetShortsRequest create() => BatchGetShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetShortsRequest._();
  @$core.override
  BatchGetShortsRequest createEmptyInstance() => BatchGetShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetShortsRequest>(
          BatchGetShortsRequest.$_createMessage);
  static BatchGetShortsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get shortIds => $_getList(0);
}

class BatchGetShortsResponse extends $pb.GeneratedMessage {
  factory BatchGetShortsResponse({
    $core.Iterable<Short>? shorts,
  }) {
    final result = BatchGetShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    return result;
  }

  BatchGetShortsResponse._();

  factory BatchGetShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetShortsResponse()..mergeFromBuffer(data, registry);
  factory BatchGetShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: BatchGetShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetShortsResponse copyWith(
          void Function(BatchGetShortsResponse) updates) =>
      super.copyWith((message) => updates(message as BatchGetShortsResponse))
          as BatchGetShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetShortsResponse() / BatchGetShortsResponse.new instead')
  static BatchGetShortsResponse create() => BatchGetShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetShortsResponse._();
  @$core.override
  BatchGetShortsResponse createEmptyInstance() => BatchGetShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetShortsResponse>(
          BatchGetShortsResponse.$_createMessage);
  static BatchGetShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);
}

class ListMyShortsRequest extends $pb.GeneratedMessage {
  factory ListMyShortsRequest({
    $core.String? channelId,
    ShortStatus? status,
    $0.PageRequest? page,
  }) {
    final result = ListMyShortsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (status != null) result.status = status;
    if (page != null) result.page = page;
    return result;
  }

  ListMyShortsRequest._();

  factory ListMyShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyShortsRequest()..mergeFromBuffer(data, registry);
  factory ListMyShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListMyShortsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<ShortStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: ShortStatus.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyShortsRequest copyWith(void Function(ListMyShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyShortsRequest))
          as ListMyShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMyShortsRequest() / ListMyShortsRequest.new instead')
  static ListMyShortsRequest create() => ListMyShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyShortsRequest._();
  @$core.override
  ListMyShortsRequest createEmptyInstance() => ListMyShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyShortsRequest>(
          ListMyShortsRequest.$_createMessage);
  static ListMyShortsRequest? _defaultInstance;

  /// Empty = all channels of the caller.
  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// Unspecified = every state.
  @$pb.TagNumber(2)
  ShortStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(ShortStatus value) => $_setField(2, value);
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

class ListMyShortsResponse extends $pb.GeneratedMessage {
  factory ListMyShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListMyShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListMyShortsResponse._();

  factory ListMyShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyShortsResponse()..mergeFromBuffer(data, registry);
  factory ListMyShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListMyShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyShortsResponse copyWith(void Function(ListMyShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyShortsResponse))
          as ListMyShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyShortsResponse() / ListMyShortsResponse.new instead')
  static ListMyShortsResponse create() => ListMyShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyShortsResponse._();
  @$core.override
  ListMyShortsResponse createEmptyInstance() => ListMyShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyShortsResponse>(
          ListMyShortsResponse.$_createMessage);
  static ListMyShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class PinShortRequest extends $pb.GeneratedMessage {
  factory PinShortRequest({
    $core.String? shortId,
  }) {
    final result = PinShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  PinShortRequest._();

  factory PinShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinShortRequest()..mergeFromBuffer(data, registry);
  factory PinShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: PinShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinShortRequest copyWith(void Function(PinShortRequest) updates) =>
      super.copyWith((message) => updates(message as PinShortRequest))
          as PinShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinShortRequest() / PinShortRequest.new instead')
  static PinShortRequest create() => PinShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinShortRequest._();
  @$core.override
  PinShortRequest createEmptyInstance() => PinShortRequest._();
  @$core.pragma('dart2js:noInline')
  static PinShortRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinShortRequest>(
          PinShortRequest.$_createMessage);
  static PinShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class PinShortResponse extends $pb.GeneratedMessage {
  factory PinShortResponse({
    Short? short,
  }) {
    final result = PinShortResponse._();
    if (short != null) result.short = short;
    return result;
  }

  PinShortResponse._();

  factory PinShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinShortResponse()..mergeFromBuffer(data, registry);
  factory PinShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: PinShortResponse.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinShortResponse copyWith(void Function(PinShortResponse) updates) =>
      super.copyWith((message) => updates(message as PinShortResponse))
          as PinShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinShortResponse() / PinShortResponse.new instead')
  static PinShortResponse create() => PinShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinShortResponse._();
  @$core.override
  PinShortResponse createEmptyInstance() => PinShortResponse._();
  @$core.pragma('dart2js:noInline')
  static PinShortResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinShortResponse>(
          PinShortResponse.$_createMessage);
  static PinShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);
}

class UnpinShortRequest extends $pb.GeneratedMessage {
  factory UnpinShortRequest({
    $core.String? shortId,
  }) {
    final result = UnpinShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  UnpinShortRequest._();

  factory UnpinShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinShortRequest()..mergeFromBuffer(data, registry);
  factory UnpinShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UnpinShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinShortRequest copyWith(void Function(UnpinShortRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinShortRequest))
          as UnpinShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnpinShortRequest() / UnpinShortRequest.new instead')
  static UnpinShortRequest create() => UnpinShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinShortRequest._();
  @$core.override
  UnpinShortRequest createEmptyInstance() => UnpinShortRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinShortRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnpinShortRequest>(
          UnpinShortRequest.$_createMessage);
  static UnpinShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class UnpinShortResponse extends $pb.GeneratedMessage {
  factory UnpinShortResponse({
    Short? short,
  }) {
    final result = UnpinShortResponse._();
    if (short != null) result.short = short;
    return result;
  }

  UnpinShortResponse._();

  factory UnpinShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinShortResponse()..mergeFromBuffer(data, registry);
  factory UnpinShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UnpinShortResponse.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinShortResponse copyWith(void Function(UnpinShortResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinShortResponse))
          as UnpinShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnpinShortResponse() / UnpinShortResponse.new instead')
  static UnpinShortResponse create() => UnpinShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinShortResponse._();
  @$core.override
  UnpinShortResponse createEmptyInstance() => UnpinShortResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinShortResponse>(
          UnpinShortResponse.$_createMessage);
  static UnpinShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);
}

class SaveShortRequest extends $pb.GeneratedMessage {
  factory SaveShortRequest({
    $core.String? shortId,
  }) {
    final result = SaveShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  SaveShortRequest._();

  factory SaveShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveShortRequest()..mergeFromBuffer(data, registry);
  factory SaveShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SaveShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveShortRequest copyWith(void Function(SaveShortRequest) updates) =>
      super.copyWith((message) => updates(message as SaveShortRequest))
          as SaveShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveShortRequest() / SaveShortRequest.new instead')
  static SaveShortRequest create() => SaveShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => SaveShortRequest._();
  @$core.override
  SaveShortRequest createEmptyInstance() => SaveShortRequest._();
  @$core.pragma('dart2js:noInline')
  static SaveShortRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveShortRequest>(
          SaveShortRequest.$_createMessage);
  static SaveShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class SaveShortResponse extends $pb.GeneratedMessage {
  factory SaveShortResponse({
    $fixnum.Int64? saveCount,
  }) {
    final result = SaveShortResponse._();
    if (saveCount != null) result.saveCount = saveCount;
    return result;
  }

  SaveShortResponse._();

  factory SaveShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveShortResponse()..mergeFromBuffer(data, registry);
  factory SaveShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SaveShortResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'saveCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveShortResponse copyWith(void Function(SaveShortResponse) updates) =>
      super.copyWith((message) => updates(message as SaveShortResponse))
          as SaveShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveShortResponse() / SaveShortResponse.new instead')
  static SaveShortResponse create() => SaveShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => SaveShortResponse._();
  @$core.override
  SaveShortResponse createEmptyInstance() => SaveShortResponse._();
  @$core.pragma('dart2js:noInline')
  static SaveShortResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveShortResponse>(
          SaveShortResponse.$_createMessage);
  static SaveShortResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get saveCount => $_getI64(0);
  @$pb.TagNumber(1)
  set saveCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSaveCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearSaveCount() => $_clearField(1);
}

class UnsaveShortRequest extends $pb.GeneratedMessage {
  factory UnsaveShortRequest({
    $core.String? shortId,
  }) {
    final result = UnsaveShortRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  UnsaveShortRequest._();

  factory UnsaveShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsaveShortRequest()..mergeFromBuffer(data, registry);
  factory UnsaveShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsaveShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsaveShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UnsaveShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsaveShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsaveShortRequest copyWith(void Function(UnsaveShortRequest) updates) =>
      super.copyWith((message) => updates(message as UnsaveShortRequest))
          as UnsaveShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnsaveShortRequest() / UnsaveShortRequest.new instead')
  static UnsaveShortRequest create() => UnsaveShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnsaveShortRequest._();
  @$core.override
  UnsaveShortRequest createEmptyInstance() => UnsaveShortRequest._();
  @$core.pragma('dart2js:noInline')
  static UnsaveShortRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsaveShortRequest>(
          UnsaveShortRequest.$_createMessage);
  static UnsaveShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class UnsaveShortResponse extends $pb.GeneratedMessage {
  factory UnsaveShortResponse({
    $fixnum.Int64? saveCount,
  }) {
    final result = UnsaveShortResponse._();
    if (saveCount != null) result.saveCount = saveCount;
    return result;
  }

  UnsaveShortResponse._();

  factory UnsaveShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsaveShortResponse()..mergeFromBuffer(data, registry);
  factory UnsaveShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsaveShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsaveShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UnsaveShortResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'saveCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsaveShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsaveShortResponse copyWith(void Function(UnsaveShortResponse) updates) =>
      super.copyWith((message) => updates(message as UnsaveShortResponse))
          as UnsaveShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnsaveShortResponse() / UnsaveShortResponse.new instead')
  static UnsaveShortResponse create() => UnsaveShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnsaveShortResponse._();
  @$core.override
  UnsaveShortResponse createEmptyInstance() => UnsaveShortResponse._();
  @$core.pragma('dart2js:noInline')
  static UnsaveShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsaveShortResponse>(
          UnsaveShortResponse.$_createMessage);
  static UnsaveShortResponse? _defaultInstance;

  /// 0 when the short is gone or the caller may not see it.
  @$pb.TagNumber(1)
  $fixnum.Int64 get saveCount => $_getI64(0);
  @$pb.TagNumber(1)
  set saveCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSaveCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearSaveCount() => $_clearField(1);
}

class ListSavedShortsRequest extends $pb.GeneratedMessage {
  factory ListSavedShortsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSavedShortsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSavedShortsRequest._();

  factory ListSavedShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedShortsRequest()..mergeFromBuffer(data, registry);
  factory ListSavedShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSavedShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListSavedShortsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedShortsRequest copyWith(
          void Function(ListSavedShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSavedShortsRequest))
          as ListSavedShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSavedShortsRequest() / ListSavedShortsRequest.new instead')
  static ListSavedShortsRequest create() => ListSavedShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSavedShortsRequest._();
  @$core.override
  ListSavedShortsRequest createEmptyInstance() => ListSavedShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSavedShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSavedShortsRequest>(
          ListSavedShortsRequest.$_createMessage);
  static ListSavedShortsRequest? _defaultInstance;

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

class ListSavedShortsResponse extends $pb.GeneratedMessage {
  factory ListSavedShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListSavedShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListSavedShortsResponse._();

  factory ListSavedShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedShortsResponse()..mergeFromBuffer(data, registry);
  factory ListSavedShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSavedShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListSavedShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedShortsResponse copyWith(
          void Function(ListSavedShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSavedShortsResponse))
          as ListSavedShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSavedShortsResponse() / ListSavedShortsResponse.new instead')
  static ListSavedShortsResponse create() => ListSavedShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSavedShortsResponse._();
  @$core.override
  ListSavedShortsResponse createEmptyInstance() => ListSavedShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSavedShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSavedShortsResponse>(
          ListSavedShortsResponse.$_createMessage);
  static ListSavedShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class ListLikedShortsRequest extends $pb.GeneratedMessage {
  factory ListLikedShortsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListLikedShortsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListLikedShortsRequest._();

  factory ListLikedShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLikedShortsRequest()..mergeFromBuffer(data, registry);
  factory ListLikedShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLikedShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLikedShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListLikedShortsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLikedShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLikedShortsRequest copyWith(
          void Function(ListLikedShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListLikedShortsRequest))
          as ListLikedShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLikedShortsRequest() / ListLikedShortsRequest.new instead')
  static ListLikedShortsRequest create() => ListLikedShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLikedShortsRequest._();
  @$core.override
  ListLikedShortsRequest createEmptyInstance() => ListLikedShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLikedShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLikedShortsRequest>(
          ListLikedShortsRequest.$_createMessage);
  static ListLikedShortsRequest? _defaultInstance;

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

class ListLikedShortsResponse extends $pb.GeneratedMessage {
  factory ListLikedShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListLikedShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListLikedShortsResponse._();

  factory ListLikedShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLikedShortsResponse()..mergeFromBuffer(data, registry);
  factory ListLikedShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLikedShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLikedShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListLikedShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLikedShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLikedShortsResponse copyWith(
          void Function(ListLikedShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListLikedShortsResponse))
          as ListLikedShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLikedShortsResponse() / ListLikedShortsResponse.new instead')
  static ListLikedShortsResponse create() => ListLikedShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListLikedShortsResponse._();
  @$core.override
  ListLikedShortsResponse createEmptyInstance() => ListLikedShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLikedShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLikedShortsResponse>(
          ListLikedShortsResponse.$_createMessage);
  static ListLikedShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class ShareShortRequest extends $pb.GeneratedMessage {
  factory ShareShortRequest({
    $core.String? shortId,
    ShareTarget? target,
  }) {
    final result = ShareShortRequest._();
    if (shortId != null) result.shortId = shortId;
    if (target != null) result.target = target;
    return result;
  }

  ShareShortRequest._();

  factory ShareShortRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareShortRequest()..mergeFromBuffer(data, registry);
  factory ShareShortRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareShortRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShareShortRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShareShortRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aE<ShareTarget>(2, _omitFieldNames ? '' : 'target',
        enumValues: ShareTarget.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareShortRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareShortRequest copyWith(void Function(ShareShortRequest) updates) =>
      super.copyWith((message) => updates(message as ShareShortRequest))
          as ShareShortRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShareShortRequest() / ShareShortRequest.new instead')
  static ShareShortRequest create() => ShareShortRequest._();
  static $pb.GeneratedMessage $_createMessage() => ShareShortRequest._();
  @$core.override
  ShareShortRequest createEmptyInstance() => ShareShortRequest._();
  @$core.pragma('dart2js:noInline')
  static ShareShortRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ShareShortRequest>(
          ShareShortRequest.$_createMessage);
  static ShareShortRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

  /// Unspecified = OTHER.
  @$pb.TagNumber(2)
  ShareTarget get target => $_getN(1);
  @$pb.TagNumber(2)
  set target(ShareTarget value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTarget() => $_has(1);
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField(2);
}

class ShareShortResponse extends $pb.GeneratedMessage {
  factory ShareShortResponse({
    $core.String? url,
    $fixnum.Int64? shareCount,
  }) {
    final result = ShareShortResponse._();
    if (url != null) result.url = url;
    if (shareCount != null) result.shareCount = shareCount;
    return result;
  }

  ShareShortResponse._();

  factory ShareShortResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareShortResponse()..mergeFromBuffer(data, registry);
  factory ShareShortResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareShortResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShareShortResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShareShortResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aInt64(2, _omitFieldNames ? '' : 'shareCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareShortResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareShortResponse copyWith(void Function(ShareShortResponse) updates) =>
      super.copyWith((message) => updates(message as ShareShortResponse))
          as ShareShortResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShareShortResponse() / ShareShortResponse.new instead')
  static ShareShortResponse create() => ShareShortResponse._();
  static $pb.GeneratedMessage $_createMessage() => ShareShortResponse._();
  @$core.override
  ShareShortResponse createEmptyInstance() => ShareShortResponse._();
  @$core.pragma('dart2js:noInline')
  static ShareShortResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShareShortResponse>(
          ShareShortResponse.$_createMessage);
  static ShareShortResponse? _defaultInstance;

  /// Link to the short in the web app; opening it plays the short with
  /// `PLAYBACK_SOURCE_SHARE_LINK`.
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get shareCount => $_getI64(1);
  @$pb.TagNumber(2)
  set shareCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShareCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearShareCount() => $_clearField(2);
}

class ListRemixesRequest extends $pb.GeneratedMessage {
  factory ListRemixesRequest({
    $core.String? shortId,
    $0.PageRequest? page,
  }) {
    final result = ListRemixesRequest._();
    if (shortId != null) result.shortId = shortId;
    if (page != null) result.page = page;
    return result;
  }

  ListRemixesRequest._();

  factory ListRemixesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemixesRequest()..mergeFromBuffer(data, registry);
  factory ListRemixesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemixesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemixesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListRemixesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemixesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemixesRequest copyWith(void Function(ListRemixesRequest) updates) =>
      super.copyWith((message) => updates(message as ListRemixesRequest))
          as ListRemixesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListRemixesRequest() / ListRemixesRequest.new instead')
  static ListRemixesRequest create() => ListRemixesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRemixesRequest._();
  @$core.override
  ListRemixesRequest createEmptyInstance() => ListRemixesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRemixesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemixesRequest>(
          ListRemixesRequest.$_createMessage);
  static ListRemixesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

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

class ListRemixesResponse extends $pb.GeneratedMessage {
  factory ListRemixesResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListRemixesResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListRemixesResponse._();

  factory ListRemixesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemixesResponse()..mergeFromBuffer(data, registry);
  factory ListRemixesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRemixesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRemixesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListRemixesResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemixesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRemixesResponse copyWith(void Function(ListRemixesResponse) updates) =>
      super.copyWith((message) => updates(message as ListRemixesResponse))
          as ListRemixesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListRemixesResponse() / ListRemixesResponse.new instead')
  static ListRemixesResponse create() => ListRemixesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListRemixesResponse._();
  @$core.override
  ListRemixesResponse createEmptyInstance() => ListRemixesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRemixesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRemixesResponse>(
          ListRemixesResponse.$_createMessage);
  static ListRemixesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class FeedItem extends $pb.GeneratedMessage {
  factory FeedItem({
    Short? short,
    FeedReason? reason,
    $core.String? hashtag,
    $0.UserSummary? friend,
    $core.bool? repeat,
  }) {
    final result = FeedItem._();
    if (short != null) result.short = short;
    if (reason != null) result.reason = reason;
    if (hashtag != null) result.hashtag = hashtag;
    if (friend != null) result.friend = friend;
    if (repeat != null) result.repeat = repeat;
    return result;
  }

  FeedItem._();

  factory FeedItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FeedItem()..mergeFromBuffer(data, registry);
  factory FeedItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FeedItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FeedItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: FeedItem.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..aE<FeedReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: FeedReason.values)
    ..aOS(3, _omitFieldNames ? '' : 'hashtag')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'friend',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'repeat')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FeedItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FeedItem copyWith(void Function(FeedItem) updates) =>
      super.copyWith((message) => updates(message as FeedItem)) as FeedItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FeedItem() / FeedItem.new instead')
  static FeedItem create() => FeedItem._();
  static $pb.GeneratedMessage $_createMessage() => FeedItem._();
  @$core.override
  FeedItem createEmptyInstance() => FeedItem._();
  @$core.pragma('dart2js:noInline')
  static FeedItem getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FeedItem>(FeedItem.$_createMessage);
  static FeedItem? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);

  /// For-you feed only.
  @$pb.TagNumber(2)
  FeedReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(FeedReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// `FEED_REASON_HASHTAG`: the hashtag that matched.
  @$pb.TagNumber(3)
  $core.String get hashtag => $_getSZ(2);
  @$pb.TagNumber(3)
  set hashtag($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHashtag() => $_has(2);
  @$pb.TagNumber(3)
  void clearHashtag() => $_clearField(3);

  /// The friend who owns the channel. Only ever set for friends of the
  /// owner: in the friends feed, and in the for-you feed with
  /// `FEED_REASON_FRIEND`.
  @$pb.TagNumber(4)
  $0.UserSummary get friend => $_getN(3);
  @$pb.TagNumber(4)
  set friend($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasFriend() => $_has(3);
  @$pb.TagNumber(4)
  void clearFriend() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureFriend() => $_ensure(3);

  /// For-you feed: the caller has seen this short before; it is shown again
  /// because nothing unseen is left.
  @$pb.TagNumber(5)
  $core.bool get repeat => $_getBF(4);
  @$pb.TagNumber(5)
  set repeat($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRepeat() => $_has(4);
  @$pb.TagNumber(5)
  void clearRepeat() => $_clearField(5);
}

class GetForYouFeedRequest extends $pb.GeneratedMessage {
  factory GetForYouFeedRequest({
    $0.PageRequest? page,
  }) {
    final result = GetForYouFeedRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetForYouFeedRequest._();

  factory GetForYouFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetForYouFeedRequest()..mergeFromBuffer(data, registry);
  factory GetForYouFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetForYouFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetForYouFeedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetForYouFeedRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetForYouFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetForYouFeedRequest copyWith(void Function(GetForYouFeedRequest) updates) =>
      super.copyWith((message) => updates(message as GetForYouFeedRequest))
          as GetForYouFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetForYouFeedRequest() / GetForYouFeedRequest.new instead')
  static GetForYouFeedRequest create() => GetForYouFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetForYouFeedRequest._();
  @$core.override
  GetForYouFeedRequest createEmptyInstance() => GetForYouFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static GetForYouFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetForYouFeedRequest>(
          GetForYouFeedRequest.$_createMessage);
  static GetForYouFeedRequest? _defaultInstance;

  /// Up to 30 per page; 10 by default.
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

class GetForYouFeedResponse extends $pb.GeneratedMessage {
  factory GetForYouFeedResponse({
    $core.Iterable<FeedItem>? items,
    $0.PageInfo? page,
  }) {
    final result = GetForYouFeedResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    return result;
  }

  GetForYouFeedResponse._();

  factory GetForYouFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetForYouFeedResponse()..mergeFromBuffer(data, registry);
  factory GetForYouFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetForYouFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetForYouFeedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetForYouFeedResponse.$_createMessage)
    ..pPM<FeedItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: FeedItem.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetForYouFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetForYouFeedResponse copyWith(
          void Function(GetForYouFeedResponse) updates) =>
      super.copyWith((message) => updates(message as GetForYouFeedResponse))
          as GetForYouFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetForYouFeedResponse() / GetForYouFeedResponse.new instead')
  static GetForYouFeedResponse create() => GetForYouFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetForYouFeedResponse._();
  @$core.override
  GetForYouFeedResponse createEmptyInstance() => GetForYouFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static GetForYouFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetForYouFeedResponse>(
          GetForYouFeedResponse.$_createMessage);
  static GetForYouFeedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FeedItem> get items => $_getList(0);

  /// `has_more` is true as long as there is anything to show at all.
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

class GetFollowingFeedRequest extends $pb.GeneratedMessage {
  factory GetFollowingFeedRequest({
    $0.PageRequest? page,
    $core.bool? skipSeen,
  }) {
    final result = GetFollowingFeedRequest._();
    if (page != null) result.page = page;
    if (skipSeen != null) result.skipSeen = skipSeen;
    return result;
  }

  GetFollowingFeedRequest._();

  factory GetFollowingFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingFeedRequest()..mergeFromBuffer(data, registry);
  factory GetFollowingFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowingFeedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetFollowingFeedRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'skipSeen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingFeedRequest copyWith(
          void Function(GetFollowingFeedRequest) updates) =>
      super.copyWith((message) => updates(message as GetFollowingFeedRequest))
          as GetFollowingFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowingFeedRequest() / GetFollowingFeedRequest.new instead')
  static GetFollowingFeedRequest create() => GetFollowingFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFollowingFeedRequest._();
  @$core.override
  GetFollowingFeedRequest createEmptyInstance() => GetFollowingFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFollowingFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowingFeedRequest>(
          GetFollowingFeedRequest.$_createMessage);
  static GetFollowingFeedRequest? _defaultInstance;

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

  /// Leave out shorts the caller has seen.
  @$pb.TagNumber(2)
  $core.bool get skipSeen => $_getBF(1);
  @$pb.TagNumber(2)
  set skipSeen($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSkipSeen() => $_has(1);
  @$pb.TagNumber(2)
  void clearSkipSeen() => $_clearField(2);
}

class GetFollowingFeedResponse extends $pb.GeneratedMessage {
  factory GetFollowingFeedResponse({
    $core.Iterable<FeedItem>? items,
    $0.PageInfo? page,
  }) {
    final result = GetFollowingFeedResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    return result;
  }

  GetFollowingFeedResponse._();

  factory GetFollowingFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingFeedResponse()..mergeFromBuffer(data, registry);
  factory GetFollowingFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowingFeedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetFollowingFeedResponse.$_createMessage)
    ..pPM<FeedItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: FeedItem.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingFeedResponse copyWith(
          void Function(GetFollowingFeedResponse) updates) =>
      super.copyWith((message) => updates(message as GetFollowingFeedResponse))
          as GetFollowingFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowingFeedResponse() / GetFollowingFeedResponse.new instead')
  static GetFollowingFeedResponse create() => GetFollowingFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFollowingFeedResponse._();
  @$core.override
  GetFollowingFeedResponse createEmptyInstance() =>
      GetFollowingFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFollowingFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowingFeedResponse>(
          GetFollowingFeedResponse.$_createMessage);
  static GetFollowingFeedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FeedItem> get items => $_getList(0);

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

class GetFriendsFeedRequest extends $pb.GeneratedMessage {
  factory GetFriendsFeedRequest({
    $0.PageRequest? page,
    $core.bool? skipSeen,
  }) {
    final result = GetFriendsFeedRequest._();
    if (page != null) result.page = page;
    if (skipSeen != null) result.skipSeen = skipSeen;
    return result;
  }

  GetFriendsFeedRequest._();

  factory GetFriendsFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendsFeedRequest()..mergeFromBuffer(data, registry);
  factory GetFriendsFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendsFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendsFeedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetFriendsFeedRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'skipSeen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendsFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendsFeedRequest copyWith(
          void Function(GetFriendsFeedRequest) updates) =>
      super.copyWith((message) => updates(message as GetFriendsFeedRequest))
          as GetFriendsFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendsFeedRequest() / GetFriendsFeedRequest.new instead')
  static GetFriendsFeedRequest create() => GetFriendsFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFriendsFeedRequest._();
  @$core.override
  GetFriendsFeedRequest createEmptyInstance() => GetFriendsFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFriendsFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendsFeedRequest>(
          GetFriendsFeedRequest.$_createMessage);
  static GetFriendsFeedRequest? _defaultInstance;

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

  /// Leave out shorts the caller has seen.
  @$pb.TagNumber(2)
  $core.bool get skipSeen => $_getBF(1);
  @$pb.TagNumber(2)
  set skipSeen($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSkipSeen() => $_has(1);
  @$pb.TagNumber(2)
  void clearSkipSeen() => $_clearField(2);
}

class GetFriendsFeedResponse extends $pb.GeneratedMessage {
  factory GetFriendsFeedResponse({
    $core.Iterable<FeedItem>? items,
    $0.PageInfo? page,
  }) {
    final result = GetFriendsFeedResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    return result;
  }

  GetFriendsFeedResponse._();

  factory GetFriendsFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendsFeedResponse()..mergeFromBuffer(data, registry);
  factory GetFriendsFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFriendsFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFriendsFeedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetFriendsFeedResponse.$_createMessage)
    ..pPM<FeedItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: FeedItem.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendsFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFriendsFeedResponse copyWith(
          void Function(GetFriendsFeedResponse) updates) =>
      super.copyWith((message) => updates(message as GetFriendsFeedResponse))
          as GetFriendsFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFriendsFeedResponse() / GetFriendsFeedResponse.new instead')
  static GetFriendsFeedResponse create() => GetFriendsFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFriendsFeedResponse._();
  @$core.override
  GetFriendsFeedResponse createEmptyInstance() => GetFriendsFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFriendsFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFriendsFeedResponse>(
          GetFriendsFeedResponse.$_createMessage);
  static GetFriendsFeedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FeedItem> get items => $_getList(0);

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

/// One stay on one short.
class PlaybackReport extends $pb.GeneratedMessage {
  factory PlaybackReport({
    $core.String? shortId,
    PlaybackSource? source,
    $fixnum.Int64? watchedMs,
    $core.int? completions,
  }) {
    final result = PlaybackReport._();
    if (shortId != null) result.shortId = shortId;
    if (source != null) result.source = source;
    if (watchedMs != null) result.watchedMs = watchedMs;
    if (completions != null) result.completions = completions;
    return result;
  }

  PlaybackReport._();

  factory PlaybackReport.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaybackReport()..mergeFromBuffer(data, registry);
  factory PlaybackReport.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaybackReport()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaybackReport',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: PlaybackReport.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aE<PlaybackSource>(2, _omitFieldNames ? '' : 'source',
        enumValues: PlaybackSource.values)
    ..aInt64(3, _omitFieldNames ? '' : 'watchedMs')
    ..aI(4, _omitFieldNames ? '' : 'completions')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaybackReport clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaybackReport copyWith(void Function(PlaybackReport) updates) =>
      super.copyWith((message) => updates(message as PlaybackReport))
          as PlaybackReport;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaybackReport() / PlaybackReport.new instead')
  static PlaybackReport create() => PlaybackReport._();
  static $pb.GeneratedMessage $_createMessage() => PlaybackReport._();
  @$core.override
  PlaybackReport createEmptyInstance() => PlaybackReport._();
  @$core.pragma('dart2js:noInline')
  static PlaybackReport getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaybackReport>(
          PlaybackReport.$_createMessage);
  static PlaybackReport? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

  @$pb.TagNumber(2)
  PlaybackSource get source => $_getN(1);
  @$pb.TagNumber(2)
  set source(PlaybackSource value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  /// Milliseconds of playback during the stay, replays included.
  @$pb.TagNumber(3)
  $fixnum.Int64 get watchedMs => $_getI64(2);
  @$pb.TagNumber(3)
  set watchedMs($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchedMs() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchedMs() => $_clearField(3);

  /// Times playback reached the end of the short (2 = it looped once).
  @$pb.TagNumber(4)
  $core.int get completions => $_getIZ(3);
  @$pb.TagNumber(4)
  set completions($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCompletions() => $_has(3);
  @$pb.TagNumber(4)
  void clearCompletions() => $_clearField(4);
}

class ReportPlaybackRequest extends $pb.GeneratedMessage {
  factory ReportPlaybackRequest({
    $core.Iterable<PlaybackReport>? reports,
  }) {
    final result = ReportPlaybackRequest._();
    if (reports != null) result.reports.addAll(reports);
    return result;
  }

  ReportPlaybackRequest._();

  factory ReportPlaybackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackRequest()..mergeFromBuffer(data, registry);
  factory ReportPlaybackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportPlaybackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ReportPlaybackRequest.$_createMessage)
    ..pPM<PlaybackReport>(1, _omitFieldNames ? '' : 'reports',
        subBuilder: PlaybackReport.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackRequest copyWith(
          void Function(ReportPlaybackRequest) updates) =>
      super.copyWith((message) => updates(message as ReportPlaybackRequest))
          as ReportPlaybackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportPlaybackRequest() / ReportPlaybackRequest.new instead')
  static ReportPlaybackRequest create() => ReportPlaybackRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReportPlaybackRequest._();
  @$core.override
  ReportPlaybackRequest createEmptyInstance() => ReportPlaybackRequest._();
  @$core.pragma('dart2js:noInline')
  static ReportPlaybackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportPlaybackRequest>(
          ReportPlaybackRequest.$_createMessage);
  static ReportPlaybackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PlaybackReport> get reports => $_getList(0);
}

class ReportPlaybackResponse extends $pb.GeneratedMessage {
  factory ReportPlaybackResponse({
    $core.int? accepted,
    $core.int? viewsCounted,
  }) {
    final result = ReportPlaybackResponse._();
    if (accepted != null) result.accepted = accepted;
    if (viewsCounted != null) result.viewsCounted = viewsCounted;
    return result;
  }

  ReportPlaybackResponse._();

  factory ReportPlaybackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackResponse()..mergeFromBuffer(data, registry);
  factory ReportPlaybackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportPlaybackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ReportPlaybackResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'accepted')
    ..aI(2, _omitFieldNames ? '' : 'viewsCounted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackResponse copyWith(
          void Function(ReportPlaybackResponse) updates) =>
      super.copyWith((message) => updates(message as ReportPlaybackResponse))
          as ReportPlaybackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportPlaybackResponse() / ReportPlaybackResponse.new instead')
  static ReportPlaybackResponse create() => ReportPlaybackResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReportPlaybackResponse._();
  @$core.override
  ReportPlaybackResponse createEmptyInstance() => ReportPlaybackResponse._();
  @$core.pragma('dart2js:noInline')
  static ReportPlaybackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportPlaybackResponse>(
          ReportPlaybackResponse.$_createMessage);
  static ReportPlaybackResponse? _defaultInstance;

  /// Reports that were taken into account.
  @$pb.TagNumber(1)
  $core.int get accepted => $_getIZ(0);
  @$pb.TagNumber(1)
  set accepted($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAccepted() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccepted() => $_clearField(1);

  /// Of those, the ones that counted as a new view.
  @$pb.TagNumber(2)
  $core.int get viewsCounted => $_getIZ(1);
  @$pb.TagNumber(2)
  set viewsCounted($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewsCounted() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewsCounted() => $_clearField(2);
}

class MarkNotInterestedRequest extends $pb.GeneratedMessage {
  factory MarkNotInterestedRequest({
    $core.String? shortId,
  }) {
    final result = MarkNotInterestedRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  MarkNotInterestedRequest._();

  factory MarkNotInterestedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedRequest()..mergeFromBuffer(data, registry);
  factory MarkNotInterestedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkNotInterestedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: MarkNotInterestedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedRequest copyWith(
          void Function(MarkNotInterestedRequest) updates) =>
      super.copyWith((message) => updates(message as MarkNotInterestedRequest))
          as MarkNotInterestedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkNotInterestedRequest() / MarkNotInterestedRequest.new instead')
  static MarkNotInterestedRequest create() => MarkNotInterestedRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkNotInterestedRequest._();
  @$core.override
  MarkNotInterestedRequest createEmptyInstance() =>
      MarkNotInterestedRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkNotInterestedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkNotInterestedRequest>(
          MarkNotInterestedRequest.$_createMessage);
  static MarkNotInterestedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class MarkNotInterestedResponse extends $pb.GeneratedMessage {
  factory MarkNotInterestedResponse() => MarkNotInterestedResponse._();

  MarkNotInterestedResponse._();

  factory MarkNotInterestedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedResponse()..mergeFromBuffer(data, registry);
  factory MarkNotInterestedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkNotInterestedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: MarkNotInterestedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedResponse copyWith(
          void Function(MarkNotInterestedResponse) updates) =>
      super.copyWith((message) => updates(message as MarkNotInterestedResponse))
          as MarkNotInterestedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkNotInterestedResponse() / MarkNotInterestedResponse.new instead')
  static MarkNotInterestedResponse create() => MarkNotInterestedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      MarkNotInterestedResponse._();
  @$core.override
  MarkNotInterestedResponse createEmptyInstance() =>
      MarkNotInterestedResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkNotInterestedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkNotInterestedResponse>(
          MarkNotInterestedResponse.$_createMessage);
  static MarkNotInterestedResponse? _defaultInstance;
}

class UndoNotInterestedRequest extends $pb.GeneratedMessage {
  factory UndoNotInterestedRequest({
    $core.String? shortId,
  }) {
    final result = UndoNotInterestedRequest._();
    if (shortId != null) result.shortId = shortId;
    return result;
  }

  UndoNotInterestedRequest._();

  factory UndoNotInterestedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedRequest()..mergeFromBuffer(data, registry);
  factory UndoNotInterestedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoNotInterestedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UndoNotInterestedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedRequest copyWith(
          void Function(UndoNotInterestedRequest) updates) =>
      super.copyWith((message) => updates(message as UndoNotInterestedRequest))
          as UndoNotInterestedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UndoNotInterestedRequest() / UndoNotInterestedRequest.new instead')
  static UndoNotInterestedRequest create() => UndoNotInterestedRequest._();
  static $pb.GeneratedMessage $_createMessage() => UndoNotInterestedRequest._();
  @$core.override
  UndoNotInterestedRequest createEmptyInstance() =>
      UndoNotInterestedRequest._();
  @$core.pragma('dart2js:noInline')
  static UndoNotInterestedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoNotInterestedRequest>(
          UndoNotInterestedRequest.$_createMessage);
  static UndoNotInterestedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);
}

class UndoNotInterestedResponse extends $pb.GeneratedMessage {
  factory UndoNotInterestedResponse() => UndoNotInterestedResponse._();

  UndoNotInterestedResponse._();

  factory UndoNotInterestedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedResponse()..mergeFromBuffer(data, registry);
  factory UndoNotInterestedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoNotInterestedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: UndoNotInterestedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedResponse copyWith(
          void Function(UndoNotInterestedResponse) updates) =>
      super.copyWith((message) => updates(message as UndoNotInterestedResponse))
          as UndoNotInterestedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UndoNotInterestedResponse() / UndoNotInterestedResponse.new instead')
  static UndoNotInterestedResponse create() => UndoNotInterestedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UndoNotInterestedResponse._();
  @$core.override
  UndoNotInterestedResponse createEmptyInstance() =>
      UndoNotInterestedResponse._();
  @$core.pragma('dart2js:noInline')
  static UndoNotInterestedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoNotInterestedResponse>(
          UndoNotInterestedResponse.$_createMessage);
  static UndoNotInterestedResponse? _defaultInstance;
}

class ListChannelShortsRequest extends $pb.GeneratedMessage {
  factory ListChannelShortsRequest({
    $core.String? channelId,
    ChannelShortSort? sort,
    $0.PageRequest? page,
  }) {
    final result = ListChannelShortsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (sort != null) result.sort = sort;
    if (page != null) result.page = page;
    return result;
  }

  ListChannelShortsRequest._();

  factory ListChannelShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelShortsRequest()..mergeFromBuffer(data, registry);
  factory ListChannelShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListChannelShortsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<ChannelShortSort>(2, _omitFieldNames ? '' : 'sort',
        enumValues: ChannelShortSort.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelShortsRequest copyWith(
          void Function(ListChannelShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListChannelShortsRequest))
          as ListChannelShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelShortsRequest() / ListChannelShortsRequest.new instead')
  static ListChannelShortsRequest create() => ListChannelShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListChannelShortsRequest._();
  @$core.override
  ListChannelShortsRequest createEmptyInstance() =>
      ListChannelShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelShortsRequest>(
          ListChannelShortsRequest.$_createMessage);
  static ListChannelShortsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  ChannelShortSort get sort => $_getN(1);
  @$pb.TagNumber(2)
  set sort(ChannelShortSort value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSort() => $_has(1);
  @$pb.TagNumber(2)
  void clearSort() => $_clearField(2);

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

class ListChannelShortsResponse extends $pb.GeneratedMessage {
  factory ListChannelShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListChannelShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListChannelShortsResponse._();

  factory ListChannelShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelShortsResponse()..mergeFromBuffer(data, registry);
  factory ListChannelShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListChannelShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelShortsResponse copyWith(
          void Function(ListChannelShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListChannelShortsResponse))
          as ListChannelShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelShortsResponse() / ListChannelShortsResponse.new instead')
  static ListChannelShortsResponse create() => ListChannelShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelShortsResponse._();
  @$core.override
  ListChannelShortsResponse createEmptyInstance() =>
      ListChannelShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelShortsResponse>(
          ListChannelShortsResponse.$_createMessage);
  static ListChannelShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class ListUserShortsRequest extends $pb.GeneratedMessage {
  factory ListUserShortsRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListUserShortsRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListUserShortsRequest._();

  factory ListUserShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserShortsRequest()..mergeFromBuffer(data, registry);
  factory ListUserShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListUserShortsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserShortsRequest copyWith(
          void Function(ListUserShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListUserShortsRequest))
          as ListUserShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserShortsRequest() / ListUserShortsRequest.new instead')
  static ListUserShortsRequest create() => ListUserShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListUserShortsRequest._();
  @$core.override
  ListUserShortsRequest createEmptyInstance() => ListUserShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserShortsRequest>(
          ListUserShortsRequest.$_createMessage);
  static ListUserShortsRequest? _defaultInstance;

  /// The person's UUID.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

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

class ListUserShortsResponse extends $pb.GeneratedMessage {
  factory ListUserShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListUserShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListUserShortsResponse._();

  factory ListUserShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserShortsResponse()..mergeFromBuffer(data, registry);
  factory ListUserShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListUserShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserShortsResponse copyWith(
          void Function(ListUserShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListUserShortsResponse))
          as ListUserShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserShortsResponse() / ListUserShortsResponse.new instead')
  static ListUserShortsResponse create() => ListUserShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListUserShortsResponse._();
  @$core.override
  ListUserShortsResponse createEmptyInstance() => ListUserShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserShortsResponse>(
          ListUserShortsResponse.$_createMessage);
  static ListUserShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class Hashtag extends $pb.GeneratedMessage {
  factory Hashtag({
    $core.String? tag,
    $fixnum.Int64? shortCount,
    $fixnum.Int64? viewCount,
    $core.int? trendingRank,
  }) {
    final result = Hashtag._();
    if (tag != null) result.tag = tag;
    if (shortCount != null) result.shortCount = shortCount;
    if (viewCount != null) result.viewCount = viewCount;
    if (trendingRank != null) result.trendingRank = trendingRank;
    return result;
  }

  Hashtag._();

  factory Hashtag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hashtag()..mergeFromBuffer(data, registry);
  factory Hashtag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hashtag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Hashtag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: Hashtag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aInt64(2, _omitFieldNames ? '' : 'shortCount')
    ..aInt64(3, _omitFieldNames ? '' : 'viewCount')
    ..aI(4, _omitFieldNames ? '' : 'trendingRank')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hashtag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hashtag copyWith(void Function(Hashtag) updates) =>
      super.copyWith((message) => updates(message as Hashtag)) as Hashtag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Hashtag() / Hashtag.new instead')
  static Hashtag create() => Hashtag._();
  static $pb.GeneratedMessage $_createMessage() => Hashtag._();
  @$core.override
  Hashtag createEmptyInstance() => Hashtag._();
  @$core.pragma('dart2js:noInline')
  static Hashtag getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Hashtag>(Hashtag.$_createMessage);
  static Hashtag? _defaultInstance;

  /// Lowercase, without '#'.
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Public shorts carrying it, as far as the caller may see them.
  @$pb.TagNumber(2)
  $fixnum.Int64 get shortCount => $_getI64(1);
  @$pb.TagNumber(2)
  set shortCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortCount() => $_clearField(2);

  /// Views of those shorts, as of the last ranking run.
  @$pb.TagNumber(3)
  $fixnum.Int64 get viewCount => $_getI64(2);
  @$pb.TagNumber(3)
  set viewCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewCount() => $_clearField(3);

  /// 1-based position among the trending hashtags; 0 when it is not trending.
  @$pb.TagNumber(4)
  $core.int get trendingRank => $_getIZ(3);
  @$pb.TagNumber(4)
  set trendingRank($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTrendingRank() => $_has(3);
  @$pb.TagNumber(4)
  void clearTrendingRank() => $_clearField(4);
}

class GetHashtagRequest extends $pb.GeneratedMessage {
  factory GetHashtagRequest({
    $core.String? tag,
  }) {
    final result = GetHashtagRequest._();
    if (tag != null) result.tag = tag;
    return result;
  }

  GetHashtagRequest._();

  factory GetHashtagRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagRequest()..mergeFromBuffer(data, registry);
  factory GetHashtagRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHashtagRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetHashtagRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagRequest copyWith(void Function(GetHashtagRequest) updates) =>
      super.copyWith((message) => updates(message as GetHashtagRequest))
          as GetHashtagRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetHashtagRequest() / GetHashtagRequest.new instead')
  static GetHashtagRequest create() => GetHashtagRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetHashtagRequest._();
  @$core.override
  GetHashtagRequest createEmptyInstance() => GetHashtagRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHashtagRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetHashtagRequest>(
          GetHashtagRequest.$_createMessage);
  static GetHashtagRequest? _defaultInstance;

  /// With or without '#'.
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);
}

class GetHashtagResponse extends $pb.GeneratedMessage {
  factory GetHashtagResponse({
    Hashtag? hashtag,
  }) {
    final result = GetHashtagResponse._();
    if (hashtag != null) result.hashtag = hashtag;
    return result;
  }

  GetHashtagResponse._();

  factory GetHashtagResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagResponse()..mergeFromBuffer(data, registry);
  factory GetHashtagResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHashtagResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetHashtagResponse.$_createMessage)
    ..aOM<Hashtag>(1, _omitFieldNames ? '' : 'hashtag',
        subBuilder: Hashtag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagResponse copyWith(void Function(GetHashtagResponse) updates) =>
      super.copyWith((message) => updates(message as GetHashtagResponse))
          as GetHashtagResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetHashtagResponse() / GetHashtagResponse.new instead')
  static GetHashtagResponse create() => GetHashtagResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetHashtagResponse._();
  @$core.override
  GetHashtagResponse createEmptyInstance() => GetHashtagResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHashtagResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHashtagResponse>(
          GetHashtagResponse.$_createMessage);
  static GetHashtagResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hashtag get hashtag => $_getN(0);
  @$pb.TagNumber(1)
  set hashtag(Hashtag value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHashtag() => $_has(0);
  @$pb.TagNumber(1)
  void clearHashtag() => $_clearField(1);
  @$pb.TagNumber(1)
  Hashtag ensureHashtag() => $_ensure(0);
}

class ListHashtagShortsRequest extends $pb.GeneratedMessage {
  factory ListHashtagShortsRequest({
    $core.String? tag,
    HashtagSort? sort,
    $0.PageRequest? page,
  }) {
    final result = ListHashtagShortsRequest._();
    if (tag != null) result.tag = tag;
    if (sort != null) result.sort = sort;
    if (page != null) result.page = page;
    return result;
  }

  ListHashtagShortsRequest._();

  factory ListHashtagShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHashtagShortsRequest()..mergeFromBuffer(data, registry);
  factory ListHashtagShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHashtagShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHashtagShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListHashtagShortsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aE<HashtagSort>(2, _omitFieldNames ? '' : 'sort',
        enumValues: HashtagSort.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHashtagShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHashtagShortsRequest copyWith(
          void Function(ListHashtagShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListHashtagShortsRequest))
          as ListHashtagShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHashtagShortsRequest() / ListHashtagShortsRequest.new instead')
  static ListHashtagShortsRequest create() => ListHashtagShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListHashtagShortsRequest._();
  @$core.override
  ListHashtagShortsRequest createEmptyInstance() =>
      ListHashtagShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListHashtagShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHashtagShortsRequest>(
          ListHashtagShortsRequest.$_createMessage);
  static ListHashtagShortsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  @$pb.TagNumber(2)
  HashtagSort get sort => $_getN(1);
  @$pb.TagNumber(2)
  set sort(HashtagSort value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSort() => $_has(1);
  @$pb.TagNumber(2)
  void clearSort() => $_clearField(2);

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

class ListHashtagShortsResponse extends $pb.GeneratedMessage {
  factory ListHashtagShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListHashtagShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListHashtagShortsResponse._();

  factory ListHashtagShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHashtagShortsResponse()..mergeFromBuffer(data, registry);
  factory ListHashtagShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHashtagShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHashtagShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListHashtagShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHashtagShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHashtagShortsResponse copyWith(
          void Function(ListHashtagShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListHashtagShortsResponse))
          as ListHashtagShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHashtagShortsResponse() / ListHashtagShortsResponse.new instead')
  static ListHashtagShortsResponse create() => ListHashtagShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListHashtagShortsResponse._();
  @$core.override
  ListHashtagShortsResponse createEmptyInstance() =>
      ListHashtagShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListHashtagShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHashtagShortsResponse>(
          ListHashtagShortsResponse.$_createMessage);
  static ListHashtagShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class ListTrendingHashtagsRequest extends $pb.GeneratedMessage {
  factory ListTrendingHashtagsRequest({
    $core.int? limit,
  }) {
    final result = ListTrendingHashtagsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListTrendingHashtagsRequest._();

  factory ListTrendingHashtagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingHashtagsRequest()..mergeFromBuffer(data, registry);
  factory ListTrendingHashtagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingHashtagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingHashtagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListTrendingHashtagsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingHashtagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingHashtagsRequest copyWith(
          void Function(ListTrendingHashtagsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListTrendingHashtagsRequest))
          as ListTrendingHashtagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrendingHashtagsRequest() / ListTrendingHashtagsRequest.new instead')
  static ListTrendingHashtagsRequest create() =>
      ListTrendingHashtagsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTrendingHashtagsRequest._();
  @$core.override
  ListTrendingHashtagsRequest createEmptyInstance() =>
      ListTrendingHashtagsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingHashtagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingHashtagsRequest>(
          ListTrendingHashtagsRequest.$_createMessage);
  static ListTrendingHashtagsRequest? _defaultInstance;

  /// Up to 50; 20 by default.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListTrendingHashtagsResponse extends $pb.GeneratedMessage {
  factory ListTrendingHashtagsResponse({
    $core.Iterable<Hashtag>? hashtags,
  }) {
    final result = ListTrendingHashtagsResponse._();
    if (hashtags != null) result.hashtags.addAll(hashtags);
    return result;
  }

  ListTrendingHashtagsResponse._();

  factory ListTrendingHashtagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingHashtagsResponse()..mergeFromBuffer(data, registry);
  factory ListTrendingHashtagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingHashtagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingHashtagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListTrendingHashtagsResponse.$_createMessage)
    ..pPM<Hashtag>(1, _omitFieldNames ? '' : 'hashtags',
        subBuilder: Hashtag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingHashtagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingHashtagsResponse copyWith(
          void Function(ListTrendingHashtagsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListTrendingHashtagsResponse))
          as ListTrendingHashtagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrendingHashtagsResponse() / ListTrendingHashtagsResponse.new instead')
  static ListTrendingHashtagsResponse create() =>
      ListTrendingHashtagsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTrendingHashtagsResponse._();
  @$core.override
  ListTrendingHashtagsResponse createEmptyInstance() =>
      ListTrendingHashtagsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingHashtagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingHashtagsResponse>(
          ListTrendingHashtagsResponse.$_createMessage);
  static ListTrendingHashtagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Hashtag> get hashtags => $_getList(0);
}

class SuggestHashtagsRequest extends $pb.GeneratedMessage {
  factory SuggestHashtagsRequest({
    $core.String? prefix,
    $core.int? limit,
  }) {
    final result = SuggestHashtagsRequest._();
    if (prefix != null) result.prefix = prefix;
    if (limit != null) result.limit = limit;
    return result;
  }

  SuggestHashtagsRequest._();

  factory SuggestHashtagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestHashtagsRequest()..mergeFromBuffer(data, registry);
  factory SuggestHashtagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestHashtagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestHashtagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SuggestHashtagsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'prefix')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestHashtagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestHashtagsRequest copyWith(
          void Function(SuggestHashtagsRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestHashtagsRequest))
          as SuggestHashtagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestHashtagsRequest() / SuggestHashtagsRequest.new instead')
  static SuggestHashtagsRequest create() => SuggestHashtagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuggestHashtagsRequest._();
  @$core.override
  SuggestHashtagsRequest createEmptyInstance() => SuggestHashtagsRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestHashtagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestHashtagsRequest>(
          SuggestHashtagsRequest.$_createMessage);
  static SuggestHashtagsRequest? _defaultInstance;

  /// With or without '#'; at least one character.
  @$pb.TagNumber(1)
  $core.String get prefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set prefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrefix() => $_clearField(1);

  /// Up to 20; 10 by default.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SuggestHashtagsResponse extends $pb.GeneratedMessage {
  factory SuggestHashtagsResponse({
    $core.Iterable<Hashtag>? hashtags,
  }) {
    final result = SuggestHashtagsResponse._();
    if (hashtags != null) result.hashtags.addAll(hashtags);
    return result;
  }

  SuggestHashtagsResponse._();

  factory SuggestHashtagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestHashtagsResponse()..mergeFromBuffer(data, registry);
  factory SuggestHashtagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestHashtagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestHashtagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SuggestHashtagsResponse.$_createMessage)
    ..pPM<Hashtag>(1, _omitFieldNames ? '' : 'hashtags',
        subBuilder: Hashtag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestHashtagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestHashtagsResponse copyWith(
          void Function(SuggestHashtagsResponse) updates) =>
      super.copyWith((message) => updates(message as SuggestHashtagsResponse))
          as SuggestHashtagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestHashtagsResponse() / SuggestHashtagsResponse.new instead')
  static SuggestHashtagsResponse create() => SuggestHashtagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuggestHashtagsResponse._();
  @$core.override
  SuggestHashtagsResponse createEmptyInstance() => SuggestHashtagsResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestHashtagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestHashtagsResponse>(
          SuggestHashtagsResponse.$_createMessage);
  static SuggestHashtagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Hashtag> get hashtags => $_getList(0);
}

class GetSoundRequest extends $pb.GeneratedMessage {
  factory GetSoundRequest({
    $core.String? soundId,
  }) {
    final result = GetSoundRequest._();
    if (soundId != null) result.soundId = soundId;
    return result;
  }

  GetSoundRequest._();

  factory GetSoundRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSoundRequest()..mergeFromBuffer(data, registry);
  factory GetSoundRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSoundRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSoundRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetSoundRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'soundId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSoundRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSoundRequest copyWith(void Function(GetSoundRequest) updates) =>
      super.copyWith((message) => updates(message as GetSoundRequest))
          as GetSoundRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSoundRequest() / GetSoundRequest.new instead')
  static GetSoundRequest create() => GetSoundRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSoundRequest._();
  @$core.override
  GetSoundRequest createEmptyInstance() => GetSoundRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSoundRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSoundRequest>(
          GetSoundRequest.$_createMessage);
  static GetSoundRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get soundId => $_getSZ(0);
  @$pb.TagNumber(1)
  set soundId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSoundId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSoundId() => $_clearField(1);
}

class GetSoundResponse extends $pb.GeneratedMessage {
  factory GetSoundResponse({
    Sound? sound,
  }) {
    final result = GetSoundResponse._();
    if (sound != null) result.sound = sound;
    return result;
  }

  GetSoundResponse._();

  factory GetSoundResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSoundResponse()..mergeFromBuffer(data, registry);
  factory GetSoundResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSoundResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSoundResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetSoundResponse.$_createMessage)
    ..aOM<Sound>(1, _omitFieldNames ? '' : 'sound',
        subBuilder: Sound.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSoundResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSoundResponse copyWith(void Function(GetSoundResponse) updates) =>
      super.copyWith((message) => updates(message as GetSoundResponse))
          as GetSoundResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSoundResponse() / GetSoundResponse.new instead')
  static GetSoundResponse create() => GetSoundResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSoundResponse._();
  @$core.override
  GetSoundResponse createEmptyInstance() => GetSoundResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSoundResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSoundResponse>(
          GetSoundResponse.$_createMessage);
  static GetSoundResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Sound get sound => $_getN(0);
  @$pb.TagNumber(1)
  set sound(Sound value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSound() => $_has(0);
  @$pb.TagNumber(1)
  void clearSound() => $_clearField(1);
  @$pb.TagNumber(1)
  Sound ensureSound() => $_ensure(0);
}

class ListSoundShortsRequest extends $pb.GeneratedMessage {
  factory ListSoundShortsRequest({
    $core.String? soundId,
    $0.PageRequest? page,
  }) {
    final result = ListSoundShortsRequest._();
    if (soundId != null) result.soundId = soundId;
    if (page != null) result.page = page;
    return result;
  }

  ListSoundShortsRequest._();

  factory ListSoundShortsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSoundShortsRequest()..mergeFromBuffer(data, registry);
  factory ListSoundShortsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSoundShortsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSoundShortsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListSoundShortsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'soundId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSoundShortsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSoundShortsRequest copyWith(
          void Function(ListSoundShortsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSoundShortsRequest))
          as ListSoundShortsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSoundShortsRequest() / ListSoundShortsRequest.new instead')
  static ListSoundShortsRequest create() => ListSoundShortsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSoundShortsRequest._();
  @$core.override
  ListSoundShortsRequest createEmptyInstance() => ListSoundShortsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSoundShortsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSoundShortsRequest>(
          ListSoundShortsRequest.$_createMessage);
  static ListSoundShortsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get soundId => $_getSZ(0);
  @$pb.TagNumber(1)
  set soundId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSoundId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSoundId() => $_clearField(1);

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

class ListSoundShortsResponse extends $pb.GeneratedMessage {
  factory ListSoundShortsResponse({
    $core.Iterable<Short>? shorts,
    $0.PageInfo? page,
  }) {
    final result = ListSoundShortsResponse._();
    if (shorts != null) result.shorts.addAll(shorts);
    if (page != null) result.page = page;
    return result;
  }

  ListSoundShortsResponse._();

  factory ListSoundShortsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSoundShortsResponse()..mergeFromBuffer(data, registry);
  factory ListSoundShortsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSoundShortsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSoundShortsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ListSoundShortsResponse.$_createMessage)
    ..pPM<Short>(1, _omitFieldNames ? '' : 'shorts',
        subBuilder: Short.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSoundShortsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSoundShortsResponse copyWith(
          void Function(ListSoundShortsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSoundShortsResponse))
          as ListSoundShortsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSoundShortsResponse() / ListSoundShortsResponse.new instead')
  static ListSoundShortsResponse create() => ListSoundShortsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSoundShortsResponse._();
  @$core.override
  ListSoundShortsResponse createEmptyInstance() => ListSoundShortsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSoundShortsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSoundShortsResponse>(
          ListSoundShortsResponse.$_createMessage);
  static ListSoundShortsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Short> get shorts => $_getList(0);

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

class SuggestSoundsRequest extends $pb.GeneratedMessage {
  factory SuggestSoundsRequest({
    $core.String? query,
    $core.int? limit,
  }) {
    final result = SuggestSoundsRequest._();
    if (query != null) result.query = query;
    if (limit != null) result.limit = limit;
    return result;
  }

  SuggestSoundsRequest._();

  factory SuggestSoundsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestSoundsRequest()..mergeFromBuffer(data, registry);
  factory SuggestSoundsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestSoundsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestSoundsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SuggestSoundsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestSoundsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestSoundsRequest copyWith(void Function(SuggestSoundsRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestSoundsRequest))
          as SuggestSoundsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestSoundsRequest() / SuggestSoundsRequest.new instead')
  static SuggestSoundsRequest create() => SuggestSoundsRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuggestSoundsRequest._();
  @$core.override
  SuggestSoundsRequest createEmptyInstance() => SuggestSoundsRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestSoundsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestSoundsRequest>(
          SuggestSoundsRequest.$_createMessage);
  static SuggestSoundsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// Up to 20; 10 by default.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SuggestSoundsResponse extends $pb.GeneratedMessage {
  factory SuggestSoundsResponse({
    $core.Iterable<Sound>? sounds,
  }) {
    final result = SuggestSoundsResponse._();
    if (sounds != null) result.sounds.addAll(sounds);
    return result;
  }

  SuggestSoundsResponse._();

  factory SuggestSoundsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestSoundsResponse()..mergeFromBuffer(data, registry);
  factory SuggestSoundsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestSoundsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestSoundsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: SuggestSoundsResponse.$_createMessage)
    ..pPM<Sound>(1, _omitFieldNames ? '' : 'sounds',
        subBuilder: Sound.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestSoundsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestSoundsResponse copyWith(
          void Function(SuggestSoundsResponse) updates) =>
      super.copyWith((message) => updates(message as SuggestSoundsResponse))
          as SuggestSoundsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestSoundsResponse() / SuggestSoundsResponse.new instead')
  static SuggestSoundsResponse create() => SuggestSoundsResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuggestSoundsResponse._();
  @$core.override
  SuggestSoundsResponse createEmptyInstance() => SuggestSoundsResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestSoundsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestSoundsResponse>(
          SuggestSoundsResponse.$_createMessage);
  static SuggestSoundsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Sound> get sounds => $_getList(0);
}

/// An inclusive range of calendar days in the channel owner's time zone.
class DateRange extends $pb.GeneratedMessage {
  factory DateRange({
    $core.String? startDate,
    $core.String? endDate,
  }) {
    final result = DateRange._();
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    return result;
  }

  DateRange._();

  factory DateRange.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DateRange()..mergeFromBuffer(data, registry);
  factory DateRange.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DateRange()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DateRange',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: DateRange.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DateRange clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DateRange copyWith(void Function(DateRange) updates) =>
      super.copyWith((message) => updates(message as DateRange)) as DateRange;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DateRange() / DateRange.new instead')
  static DateRange create() => DateRange._();
  static $pb.GeneratedMessage $_createMessage() => DateRange._();
  @$core.override
  DateRange createEmptyInstance() => DateRange._();
  @$core.pragma('dart2js:noInline')
  static DateRange getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DateRange>(DateRange.$_createMessage);
  static DateRange? _defaultInstance;

  /// `YYYY-MM-DD`.
  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  /// `YYYY-MM-DD`; at most 366 days after `start_date`.
  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);
}

class ShortAnalyticsTotals extends $pb.GeneratedMessage {
  factory ShortAnalyticsTotals({
    $fixnum.Int64? views,
    $fixnum.Int64? uniqueViewers,
    $core.double? averageWatchRatio,
    $fixnum.Int64? loops,
    $fixnum.Int64? likes,
    $fixnum.Int64? comments,
    $fixnum.Int64? shares,
    $fixnum.Int64? saves,
    $fixnum.Int64? followersGained,
    $core.double? watchTimeSeconds,
    $fixnum.Int64? plays,
  }) {
    final result = ShortAnalyticsTotals._();
    if (views != null) result.views = views;
    if (uniqueViewers != null) result.uniqueViewers = uniqueViewers;
    if (averageWatchRatio != null) result.averageWatchRatio = averageWatchRatio;
    if (loops != null) result.loops = loops;
    if (likes != null) result.likes = likes;
    if (comments != null) result.comments = comments;
    if (shares != null) result.shares = shares;
    if (saves != null) result.saves = saves;
    if (followersGained != null) result.followersGained = followersGained;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    if (plays != null) result.plays = plays;
    return result;
  }

  ShortAnalyticsTotals._();

  factory ShortAnalyticsTotals.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortAnalyticsTotals()..mergeFromBuffer(data, registry);
  factory ShortAnalyticsTotals.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortAnalyticsTotals()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShortAnalyticsTotals',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShortAnalyticsTotals.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'views')
    ..aInt64(2, _omitFieldNames ? '' : 'uniqueViewers')
    ..aD(3, _omitFieldNames ? '' : 'averageWatchRatio')
    ..aInt64(4, _omitFieldNames ? '' : 'loops')
    ..aInt64(5, _omitFieldNames ? '' : 'likes')
    ..aInt64(6, _omitFieldNames ? '' : 'comments')
    ..aInt64(7, _omitFieldNames ? '' : 'shares')
    ..aInt64(8, _omitFieldNames ? '' : 'saves')
    ..aInt64(9, _omitFieldNames ? '' : 'followersGained')
    ..aD(10, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..aInt64(11, _omitFieldNames ? '' : 'plays')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortAnalyticsTotals clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortAnalyticsTotals copyWith(void Function(ShortAnalyticsTotals) updates) =>
      super.copyWith((message) => updates(message as ShortAnalyticsTotals))
          as ShortAnalyticsTotals;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ShortAnalyticsTotals() / ShortAnalyticsTotals.new instead')
  static ShortAnalyticsTotals create() => ShortAnalyticsTotals._();
  static $pb.GeneratedMessage $_createMessage() => ShortAnalyticsTotals._();
  @$core.override
  ShortAnalyticsTotals createEmptyInstance() => ShortAnalyticsTotals._();
  @$core.pragma('dart2js:noInline')
  static ShortAnalyticsTotals getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShortAnalyticsTotals>(
          ShortAnalyticsTotals.$_createMessage);
  static ShortAnalyticsTotals? _defaultInstance;

  /// Counted views.
  @$pb.TagNumber(1)
  $fixnum.Int64 get views => $_getI64(0);
  @$pb.TagNumber(1)
  set views($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasViews() => $_has(0);
  @$pb.TagNumber(1)
  void clearViews() => $_clearField(1);

  /// Distinct viewers among them (accounts, and networks of visitors).
  @$pb.TagNumber(2)
  $fixnum.Int64 get uniqueViewers => $_getI64(1);
  @$pb.TagNumber(2)
  set uniqueViewers($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUniqueViewers() => $_has(1);
  @$pb.TagNumber(2)
  void clearUniqueViewers() => $_clearField(2);

  /// Average share of a short that was watched per play (0-1), to two
  /// decimals. This and `loops`, `watch_time_seconds` and `plays` cover
  /// finished days and audiences of five accounts or more only.
  @$pb.TagNumber(3)
  $core.double get averageWatchRatio => $_getN(2);
  @$pb.TagNumber(3)
  set averageWatchRatio($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAverageWatchRatio() => $_has(2);
  @$pb.TagNumber(3)
  void clearAverageWatchRatio() => $_clearField(3);

  /// Replays past the end.
  @$pb.TagNumber(4)
  $fixnum.Int64 get loops => $_getI64(3);
  @$pb.TagNumber(4)
  set loops($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLoops() => $_has(3);
  @$pb.TagNumber(4)
  void clearLoops() => $_clearField(4);

  /// Likes minus likes taken back.
  @$pb.TagNumber(5)
  $fixnum.Int64 get likes => $_getI64(4);
  @$pb.TagNumber(5)
  set likes($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLikes() => $_has(4);
  @$pb.TagNumber(5)
  void clearLikes() => $_clearField(5);

  /// Comments minus comments removed.
  @$pb.TagNumber(6)
  $fixnum.Int64 get comments => $_getI64(5);
  @$pb.TagNumber(6)
  set comments($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasComments() => $_has(5);
  @$pb.TagNumber(6)
  void clearComments() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get shares => $_getI64(6);
  @$pb.TagNumber(7)
  set shares($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasShares() => $_has(6);
  @$pb.TagNumber(7)
  void clearShares() => $_clearField(7);

  /// Saves minus saves taken back.
  @$pb.TagNumber(8)
  $fixnum.Int64 get saves => $_getI64(7);
  @$pb.TagNumber(8)
  set saves($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSaves() => $_has(7);
  @$pb.TagNumber(8)
  void clearSaves() => $_clearField(8);

  /// Subscriptions to the channel made within an hour of watching one of
  /// its shorts.
  @$pb.TagNumber(9)
  $fixnum.Int64 get followersGained => $_getI64(8);
  @$pb.TagNumber(9)
  set followersGained($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasFollowersGained() => $_has(8);
  @$pb.TagNumber(9)
  void clearFollowersGained() => $_clearField(9);

  /// Whole seconds.
  @$pb.TagNumber(10)
  $core.double get watchTimeSeconds => $_getN(9);
  @$pb.TagNumber(10)
  set watchTimeSeconds($core.double value) => $_setDouble(9, value);
  @$pb.TagNumber(10)
  $core.bool hasWatchTimeSeconds() => $_has(9);
  @$pb.TagNumber(10)
  void clearWatchTimeSeconds() => $_clearField(10);

  /// First plays of accounts, counted views or not.
  @$pb.TagNumber(11)
  $fixnum.Int64 get plays => $_getI64(10);
  @$pb.TagNumber(11)
  set plays($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasPlays() => $_has(10);
  @$pb.TagNumber(11)
  void clearPlays() => $_clearField(11);
}

class DailyShortAnalytics extends $pb.GeneratedMessage {
  factory DailyShortAnalytics({
    $core.String? date,
    $fixnum.Int64? views,
    $fixnum.Int64? uniqueViewers,
    $core.double? averageWatchRatio,
    $fixnum.Int64? loops,
    $fixnum.Int64? likes,
    $fixnum.Int64? comments,
    $fixnum.Int64? shares,
    $fixnum.Int64? saves,
    $fixnum.Int64? followersGained,
    $core.double? watchTimeSeconds,
    $fixnum.Int64? plays,
  }) {
    final result = DailyShortAnalytics._();
    if (date != null) result.date = date;
    if (views != null) result.views = views;
    if (uniqueViewers != null) result.uniqueViewers = uniqueViewers;
    if (averageWatchRatio != null) result.averageWatchRatio = averageWatchRatio;
    if (loops != null) result.loops = loops;
    if (likes != null) result.likes = likes;
    if (comments != null) result.comments = comments;
    if (shares != null) result.shares = shares;
    if (saves != null) result.saves = saves;
    if (followersGained != null) result.followersGained = followersGained;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    if (plays != null) result.plays = plays;
    return result;
  }

  DailyShortAnalytics._();

  factory DailyShortAnalytics.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyShortAnalytics()..mergeFromBuffer(data, registry);
  factory DailyShortAnalytics.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyShortAnalytics()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DailyShortAnalytics',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: DailyShortAnalytics.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..aInt64(3, _omitFieldNames ? '' : 'uniqueViewers')
    ..aD(4, _omitFieldNames ? '' : 'averageWatchRatio')
    ..aInt64(5, _omitFieldNames ? '' : 'loops')
    ..aInt64(6, _omitFieldNames ? '' : 'likes')
    ..aInt64(7, _omitFieldNames ? '' : 'comments')
    ..aInt64(8, _omitFieldNames ? '' : 'shares')
    ..aInt64(9, _omitFieldNames ? '' : 'saves')
    ..aInt64(10, _omitFieldNames ? '' : 'followersGained')
    ..aD(11, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..aInt64(12, _omitFieldNames ? '' : 'plays')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyShortAnalytics clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyShortAnalytics copyWith(void Function(DailyShortAnalytics) updates) =>
      super.copyWith((message) => updates(message as DailyShortAnalytics))
          as DailyShortAnalytics;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DailyShortAnalytics() / DailyShortAnalytics.new instead')
  static DailyShortAnalytics create() => DailyShortAnalytics._();
  static $pb.GeneratedMessage $_createMessage() => DailyShortAnalytics._();
  @$core.override
  DailyShortAnalytics createEmptyInstance() => DailyShortAnalytics._();
  @$core.pragma('dart2js:noInline')
  static DailyShortAnalytics getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DailyShortAnalytics>(
          DailyShortAnalytics.$_createMessage);
  static DailyShortAnalytics? _defaultInstance;

  /// `YYYY-MM-DD` in the channel owner's time zone.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get uniqueViewers => $_getI64(2);
  @$pb.TagNumber(3)
  set uniqueViewers($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUniqueViewers() => $_has(2);
  @$pb.TagNumber(3)
  void clearUniqueViewers() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get averageWatchRatio => $_getN(3);
  @$pb.TagNumber(4)
  set averageWatchRatio($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAverageWatchRatio() => $_has(3);
  @$pb.TagNumber(4)
  void clearAverageWatchRatio() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get loops => $_getI64(4);
  @$pb.TagNumber(5)
  set loops($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLoops() => $_has(4);
  @$pb.TagNumber(5)
  void clearLoops() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get likes => $_getI64(5);
  @$pb.TagNumber(6)
  set likes($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLikes() => $_has(5);
  @$pb.TagNumber(6)
  void clearLikes() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get comments => $_getI64(6);
  @$pb.TagNumber(7)
  set comments($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasComments() => $_has(6);
  @$pb.TagNumber(7)
  void clearComments() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get shares => $_getI64(7);
  @$pb.TagNumber(8)
  set shares($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasShares() => $_has(7);
  @$pb.TagNumber(8)
  void clearShares() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get saves => $_getI64(8);
  @$pb.TagNumber(9)
  set saves($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasSaves() => $_has(8);
  @$pb.TagNumber(9)
  void clearSaves() => $_clearField(9);

  @$pb.TagNumber(10)
  $fixnum.Int64 get followersGained => $_getI64(9);
  @$pb.TagNumber(10)
  set followersGained($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasFollowersGained() => $_has(9);
  @$pb.TagNumber(10)
  void clearFollowersGained() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.double get watchTimeSeconds => $_getN(10);
  @$pb.TagNumber(11)
  set watchTimeSeconds($core.double value) => $_setDouble(10, value);
  @$pb.TagNumber(11)
  $core.bool hasWatchTimeSeconds() => $_has(10);
  @$pb.TagNumber(11)
  void clearWatchTimeSeconds() => $_clearField(11);

  /// Reported plays, counted views or not.
  @$pb.TagNumber(12)
  $fixnum.Int64 get plays => $_getI64(11);
  @$pb.TagNumber(12)
  set plays($fixnum.Int64 value) => $_setInt64(11, value);
  @$pb.TagNumber(12)
  $core.bool hasPlays() => $_has(11);
  @$pb.TagNumber(12)
  void clearPlays() => $_clearField(12);
}

class PlaybackSourceStats extends $pb.GeneratedMessage {
  factory PlaybackSourceStats({
    PlaybackSource? source,
    $fixnum.Int64? views,
  }) {
    final result = PlaybackSourceStats._();
    if (source != null) result.source = source;
    if (views != null) result.views = views;
    return result;
  }

  PlaybackSourceStats._();

  factory PlaybackSourceStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaybackSourceStats()..mergeFromBuffer(data, registry);
  factory PlaybackSourceStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaybackSourceStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaybackSourceStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: PlaybackSourceStats.$_createMessage)
    ..aE<PlaybackSource>(1, _omitFieldNames ? '' : 'source',
        enumValues: PlaybackSource.values)
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaybackSourceStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaybackSourceStats copyWith(void Function(PlaybackSourceStats) updates) =>
      super.copyWith((message) => updates(message as PlaybackSourceStats))
          as PlaybackSourceStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PlaybackSourceStats() / PlaybackSourceStats.new instead')
  static PlaybackSourceStats create() => PlaybackSourceStats._();
  static $pb.GeneratedMessage $_createMessage() => PlaybackSourceStats._();
  @$core.override
  PlaybackSourceStats createEmptyInstance() => PlaybackSourceStats._();
  @$core.pragma('dart2js:noInline')
  static PlaybackSourceStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlaybackSourceStats>(
          PlaybackSourceStats.$_createMessage);
  static PlaybackSourceStats? _defaultInstance;

  @$pb.TagNumber(1)
  PlaybackSource get source => $_getN(0);
  @$pb.TagNumber(1)
  set source(PlaybackSource value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);
}

class ShortStats extends $pb.GeneratedMessage {
  factory ShortStats({
    Short? short,
    $fixnum.Int64? views,
  }) {
    final result = ShortStats._();
    if (short != null) result.short = short;
    if (views != null) result.views = views;
    return result;
  }

  ShortStats._();

  factory ShortStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortStats()..mergeFromBuffer(data, registry);
  factory ShortStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShortStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShortStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: ShortStats.$_createMessage)
    ..aOM<Short>(1, _omitFieldNames ? '' : 'short',
        subBuilder: Short.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShortStats copyWith(void Function(ShortStats) updates) =>
      super.copyWith((message) => updates(message as ShortStats)) as ShortStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShortStats() / ShortStats.new instead')
  static ShortStats create() => ShortStats._();
  static $pb.GeneratedMessage $_createMessage() => ShortStats._();
  @$core.override
  ShortStats createEmptyInstance() => ShortStats._();
  @$core.pragma('dart2js:noInline')
  static ShortStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShortStats>(ShortStats.$_createMessage);
  static ShortStats? _defaultInstance;

  @$pb.TagNumber(1)
  Short get short => $_getN(0);
  @$pb.TagNumber(1)
  set short(Short value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShort() => $_has(0);
  @$pb.TagNumber(1)
  void clearShort() => $_clearField(1);
  @$pb.TagNumber(1)
  Short ensureShort() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);
}

class GetShortAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetShortAnalyticsRequest({
    $core.String? shortId,
    DateRange? range,
  }) {
    final result = GetShortAnalyticsRequest._();
    if (shortId != null) result.shortId = shortId;
    if (range != null) result.range = range;
    return result;
  }

  GetShortAnalyticsRequest._();

  factory GetShortAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetShortAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShortAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetShortAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shortId')
    ..aOM<DateRange>(2, _omitFieldNames ? '' : 'range',
        subBuilder: DateRange.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortAnalyticsRequest copyWith(
          void Function(GetShortAnalyticsRequest) updates) =>
      super.copyWith((message) => updates(message as GetShortAnalyticsRequest))
          as GetShortAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetShortAnalyticsRequest() / GetShortAnalyticsRequest.new instead')
  static GetShortAnalyticsRequest create() => GetShortAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetShortAnalyticsRequest._();
  @$core.override
  GetShortAnalyticsRequest createEmptyInstance() =>
      GetShortAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetShortAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetShortAnalyticsRequest>(
          GetShortAnalyticsRequest.$_createMessage);
  static GetShortAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shortId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shortId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShortId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShortId() => $_clearField(1);

  @$pb.TagNumber(2)
  DateRange get range => $_getN(1);
  @$pb.TagNumber(2)
  set range(DateRange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRange() => $_has(1);
  @$pb.TagNumber(2)
  void clearRange() => $_clearField(2);
  @$pb.TagNumber(2)
  DateRange ensureRange() => $_ensure(1);
}

class GetShortAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetShortAnalyticsResponse({
    ShortAnalyticsTotals? totals,
    $core.Iterable<DailyShortAnalytics>? daily,
    $core.Iterable<PlaybackSourceStats>? trafficSources,
  }) {
    final result = GetShortAnalyticsResponse._();
    if (totals != null) result.totals = totals;
    if (daily != null) result.daily.addAll(daily);
    if (trafficSources != null) result.trafficSources.addAll(trafficSources);
    return result;
  }

  GetShortAnalyticsResponse._();

  factory GetShortAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetShortAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShortAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShortAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetShortAnalyticsResponse.$_createMessage)
    ..aOM<ShortAnalyticsTotals>(1, _omitFieldNames ? '' : 'totals',
        subBuilder: ShortAnalyticsTotals.$_createMessage)
    ..pPM<DailyShortAnalytics>(2, _omitFieldNames ? '' : 'daily',
        subBuilder: DailyShortAnalytics.$_createMessage)
    ..pPM<PlaybackSourceStats>(3, _omitFieldNames ? '' : 'trafficSources',
        subBuilder: PlaybackSourceStats.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShortAnalyticsResponse copyWith(
          void Function(GetShortAnalyticsResponse) updates) =>
      super.copyWith((message) => updates(message as GetShortAnalyticsResponse))
          as GetShortAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetShortAnalyticsResponse() / GetShortAnalyticsResponse.new instead')
  static GetShortAnalyticsResponse create() => GetShortAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetShortAnalyticsResponse._();
  @$core.override
  GetShortAnalyticsResponse createEmptyInstance() =>
      GetShortAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetShortAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetShortAnalyticsResponse>(
          GetShortAnalyticsResponse.$_createMessage);
  static GetShortAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ShortAnalyticsTotals get totals => $_getN(0);
  @$pb.TagNumber(1)
  set totals(ShortAnalyticsTotals value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTotals() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotals() => $_clearField(1);
  @$pb.TagNumber(1)
  ShortAnalyticsTotals ensureTotals() => $_ensure(0);

  /// One entry per day of the range, including days without activity.
  @$pb.TagNumber(2)
  $pb.PbList<DailyShortAnalytics> get daily => $_getList(1);

  /// Sources with at least one view, the largest first.
  @$pb.TagNumber(3)
  $pb.PbList<PlaybackSourceStats> get trafficSources => $_getList(2);
}

class GetChannelShortsAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetChannelShortsAnalyticsRequest({
    $core.String? channelId,
    DateRange? range,
  }) {
    final result = GetChannelShortsAnalyticsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (range != null) result.range = range;
    return result;
  }

  GetChannelShortsAnalyticsRequest._();

  factory GetChannelShortsAnalyticsRequest.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelShortsAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetChannelShortsAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelShortsAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelShortsAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetChannelShortsAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<DateRange>(2, _omitFieldNames ? '' : 'range',
        subBuilder: DateRange.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelShortsAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelShortsAnalyticsRequest copyWith(
          void Function(GetChannelShortsAnalyticsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetChannelShortsAnalyticsRequest))
          as GetChannelShortsAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelShortsAnalyticsRequest() / GetChannelShortsAnalyticsRequest.new instead')
  static GetChannelShortsAnalyticsRequest create() =>
      GetChannelShortsAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelShortsAnalyticsRequest._();
  @$core.override
  GetChannelShortsAnalyticsRequest createEmptyInstance() =>
      GetChannelShortsAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetChannelShortsAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelShortsAnalyticsRequest>(
          GetChannelShortsAnalyticsRequest.$_createMessage);
  static GetChannelShortsAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  DateRange get range => $_getN(1);
  @$pb.TagNumber(2)
  set range(DateRange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRange() => $_has(1);
  @$pb.TagNumber(2)
  void clearRange() => $_clearField(2);
  @$pb.TagNumber(2)
  DateRange ensureRange() => $_ensure(1);
}

class GetChannelShortsAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetChannelShortsAnalyticsResponse({
    ShortAnalyticsTotals? totals,
    $core.Iterable<DailyShortAnalytics>? daily,
    $core.Iterable<PlaybackSourceStats>? trafficSources,
    $core.Iterable<ShortStats>? topShorts,
    $fixnum.Int64? shortCount,
  }) {
    final result = GetChannelShortsAnalyticsResponse._();
    if (totals != null) result.totals = totals;
    if (daily != null) result.daily.addAll(daily);
    if (trafficSources != null) result.trafficSources.addAll(trafficSources);
    if (topShorts != null) result.topShorts.addAll(topShorts);
    if (shortCount != null) result.shortCount = shortCount;
    return result;
  }

  GetChannelShortsAnalyticsResponse._();

  factory GetChannelShortsAnalyticsResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelShortsAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetChannelShortsAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelShortsAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelShortsAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.shorts.v1'),
      createEmptyInstance: GetChannelShortsAnalyticsResponse.$_createMessage)
    ..aOM<ShortAnalyticsTotals>(1, _omitFieldNames ? '' : 'totals',
        subBuilder: ShortAnalyticsTotals.$_createMessage)
    ..pPM<DailyShortAnalytics>(2, _omitFieldNames ? '' : 'daily',
        subBuilder: DailyShortAnalytics.$_createMessage)
    ..pPM<PlaybackSourceStats>(3, _omitFieldNames ? '' : 'trafficSources',
        subBuilder: PlaybackSourceStats.$_createMessage)
    ..pPM<ShortStats>(4, _omitFieldNames ? '' : 'topShorts',
        subBuilder: ShortStats.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'shortCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelShortsAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelShortsAnalyticsResponse copyWith(
          void Function(GetChannelShortsAnalyticsResponse) updates) =>
      super.copyWith((message) =>
              updates(message as GetChannelShortsAnalyticsResponse))
          as GetChannelShortsAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelShortsAnalyticsResponse() / GetChannelShortsAnalyticsResponse.new instead')
  static GetChannelShortsAnalyticsResponse create() =>
      GetChannelShortsAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelShortsAnalyticsResponse._();
  @$core.override
  GetChannelShortsAnalyticsResponse createEmptyInstance() =>
      GetChannelShortsAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetChannelShortsAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelShortsAnalyticsResponse>(
          GetChannelShortsAnalyticsResponse.$_createMessage);
  static GetChannelShortsAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ShortAnalyticsTotals get totals => $_getN(0);
  @$pb.TagNumber(1)
  set totals(ShortAnalyticsTotals value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTotals() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotals() => $_clearField(1);
  @$pb.TagNumber(1)
  ShortAnalyticsTotals ensureTotals() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<DailyShortAnalytics> get daily => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<PlaybackSourceStats> get trafficSources => $_getList(2);

  /// The ten most viewed shorts of the range.
  @$pb.TagNumber(4)
  $pb.PbList<ShortStats> get topShorts => $_getList(3);

  /// Shorts on the channel that are published right now.
  @$pb.TagNumber(5)
  $fixnum.Int64 get shortCount => $_getI64(4);
  @$pb.TagNumber(5)
  set shortCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasShortCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearShortCount() => $_clearField(5);
}

/// Creating, editing and reading shorts, and what one viewer does with one
/// short: save, share, list what they saved and liked.
class ShortServiceApi {
  final $pb.RpcClient _client;

  ShortServiceApi(this._client);

  /// Creates a short on a channel of the caller.
  ///
  /// From an upload: `asset_id` is an upload of the caller with
  /// `ASSET_PURPOSE_SHORT`, READY or still processing. The short is a draft
  /// (PROCESSING) until the upload is READY and goes live by itself then.
  ///
  /// From a clip: `asset_id` is the media of a clip the caller created and
  /// `source` names the clip. The asset must be READY.
  ///
  /// Errors: CHANNEL_REQUIRED (the caller has no channel), CHANNEL_NOT_FOUND,
  /// ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_READY (the upload is not
  /// complete, or a clip's media is not READY), ASSET_FAILED,
  /// ASSET_ALREADY_USED, SHORT_TOO_LONG, SHORT_NOT_VERTICAL, CAPTION_TOO_LONG,
  /// VISIBILITY_INVALID, COVER_OFFSET_INVALID, ASSET_NOT_IMAGE (cover),
  /// SOUND_NOT_FOUND, SOUND_NOT_REUSABLE, SOUND_TITLE_INVALID, SOURCE_INVALID,
  /// SOURCE_NOT_FOUND, REMIX_NOT_FOUND, REMIX_NOT_ALLOWED, REMIX_KIND_INVALID,
  /// CIRCLE_REQUIRED, CIRCLE_NOT_FOUND (the two for `VISIBILITY_CIRCLE`).
  $async.Future<CreateShortResponse> createShort(
          $pb.ClientContext? ctx, CreateShortRequest request) =>
      _client.invoke<CreateShortResponse>(
          ctx, 'ShortService', 'CreateShort', request, CreateShortResponse());

  /// Changes a short of the caller. Unset fields stay as they are. Hashtags
  /// and mentions follow the caption; people mentioned for the first time
  /// are notified (nobody is notified twice about one short).
  ///
  /// Errors: SHORT_NOT_FOUND, plus the caption, visibility, circle and cover
  /// errors of CreateShort.
  $async.Future<UpdateShortResponse> updateShort(
          $pb.ClientContext? ctx, UpdateShortRequest request) =>
      _client.invoke<UpdateShortResponse>(
          ctx, 'ShortService', 'UpdateShort', request, UpdateShortResponse());

  /// Deletes a short of the caller, with its upload: it is gone for everyone
  /// at once. A short that has been reported, or that notified someone of
  /// a mention, is kept out of sight for a retention period first
  /// (WITHDRAWN), so that it can still be reported and reviewed, and is
  /// deleted for good after it.
  /// Errors: SHORT_NOT_FOUND.
  $async.Future<DeleteShortResponse> deleteShort(
          $pb.ClientContext? ctx, DeleteShortRequest request) =>
      _client.invoke<DeleteShortResponse>(
          ctx, 'ShortService', 'DeleteShort', request, DeleteShortResponse());

  /// One short as the caller may see it. Callable without signing in.
  /// Moderators also see shorts that were reported or withdrawn, whoever
  /// may watch them, except their own.
  /// Errors: SHORT_NOT_FOUND.
  $async.Future<GetShortResponse> getShort(
          $pb.ClientContext? ctx, GetShortRequest request) =>
      _client.invoke<GetShortResponse>(
          ctx, 'ShortService', 'GetShort', request, GetShortResponse());

  /// Up to 50 shorts, in request order; unknown or invisible ones are
  /// skipped. Callable without signing in.
  $async.Future<BatchGetShortsResponse> batchGetShorts(
          $pb.ClientContext? ctx, BatchGetShortsRequest request) =>
      _client.invoke<BatchGetShortsResponse>(ctx, 'ShortService',
          'BatchGetShorts', request, BatchGetShortsResponse());

  /// The caller's own shorts in every state, newest first (the studio list).
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListMyShortsResponse> listMyShorts(
          $pb.ClientContext? ctx, ListMyShortsRequest request) =>
      _client.invoke<ListMyShortsResponse>(
          ctx, 'ShortService', 'ListMyShorts', request, ListMyShortsResponse());

  /// Pins a published short to the top of its channel's grid. A channel has
  /// at most three pins; the newest pin comes first. Pinning a pinned short
  /// changes nothing.
  /// Errors: SHORT_NOT_FOUND, SHORT_NOT_PUBLISHED, PIN_LIMIT_REACHED.
  $async.Future<PinShortResponse> pinShort(
          $pb.ClientContext? ctx, PinShortRequest request) =>
      _client.invoke<PinShortResponse>(
          ctx, 'ShortService', 'PinShort', request, PinShortResponse());

  /// Removes a pin.
  /// Errors: SHORT_NOT_FOUND.
  $async.Future<UnpinShortResponse> unpinShort(
          $pb.ClientContext? ctx, UnpinShortRequest request) =>
      _client.invoke<UnpinShortResponse>(
          ctx, 'ShortService', 'UnpinShort', request, UnpinShortResponse());

  /// Adds a short to the caller's saved list (private: only the count is
  /// public). Saving a saved short changes nothing.
  /// Errors: SHORT_NOT_FOUND, SAVE_LIMIT_REACHED.
  $async.Future<SaveShortResponse> saveShort(
          $pb.ClientContext? ctx, SaveShortRequest request) =>
      _client.invoke<SaveShortResponse>(
          ctx, 'ShortService', 'SaveShort', request, SaveShortResponse());

  /// Removes a short from the caller's saved list. Succeeds whether or not
  /// the short was saved, still exists or is still visible to the caller.
  $async.Future<UnsaveShortResponse> unsaveShort(
          $pb.ClientContext? ctx, UnsaveShortRequest request) =>
      _client.invoke<UnsaveShortResponse>(
          ctx, 'ShortService', 'UnsaveShort', request, UnsaveShortResponse());

  /// The caller's saved shorts, most recently saved first. Shorts that are
  /// gone or no longer visible to the caller are left out.
  $async.Future<ListSavedShortsResponse> listSavedShorts(
          $pb.ClientContext? ctx, ListSavedShortsRequest request) =>
      _client.invoke<ListSavedShortsResponse>(ctx, 'ShortService',
          'ListSavedShorts', request, ListSavedShortsResponse());

  /// The shorts the caller liked (through the engagement service), most
  /// recently liked first. Follows likes with a short delay.
  $async.Future<ListLikedShortsResponse> listLikedShorts(
          $pb.ClientContext? ctx, ListLikedShortsRequest request) =>
      _client.invoke<ListLikedShortsResponse>(ctx, 'ShortService',
          'ListLikedShorts', request, ListLikedShortsResponse());

  /// Records a share and returns the link to pass on. Callable without
  /// signing in. An account's shares of one short count once a week; a
  /// visitor's do not count. The link is returned every time.
  /// Errors: SHORT_NOT_FOUND, SHARE_TARGET_INVALID.
  $async.Future<ShareShortResponse> shareShort(
          $pb.ClientContext? ctx, ShareShortRequest request) =>
      _client.invoke<ShareShortResponse>(
          ctx, 'ShortService', 'ShareShort', request, ShareShortResponse());

  /// Public remixes and duets of a short, newest first. Callable without
  /// signing in.
  /// Errors: SHORT_NOT_FOUND.
  $async.Future<ListRemixesResponse> listRemixes(
          $pb.ClientContext? ctx, ListRemixesRequest request) =>
      _client.invoke<ListRemixesResponse>(
          ctx, 'ShortService', 'ListRemixes', request, ListRemixesResponse());
}

/// The swipe feeds and the signals that come back from them.
///
/// All three feeds are paged with cursors that stay valid while shorts are
/// published and deleted around them: a page never repeats or skips a short
/// because something new arrived.
///
/// Seen-tracking: every short a signed-in viewer reports through
/// ReportPlayback is remembered (the most recent few thousand). The for-you
/// feed leaves those out; the other two flag them (`ShortViewerState.seen`)
/// and can leave them out on request.
class ShortFeedServiceApi {
  final $pb.RpcClient _client;

  ShortFeedServiceApi(this._client);

  /// The ranked feed (おすすめ). Never ends: when every candidate has been
  /// seen, shorts come round again, flagged `repeat`. Without signing in it
  /// is the same feed without anything personal. The caller's own shorts,
  /// shorts marked "not interested" and friends-only shorts of people who
  /// are not friends never appear.
  ///
  /// A call with an empty cursor ranks a batch of candidates and keeps it
  /// for half an hour (one batch per viewer); pages are read off that batch,
  /// and a new batch starts when it is used up or expired. A new batch
  /// leaves out what the viewer watched and what earlier pages already
  /// returned to them. Visitors share one batch, and their feed ends with it.
  $async.Future<GetForYouFeedResponse> getForYouFeed(
          $pb.ClientContext? ctx, GetForYouFeedRequest request) =>
      _client.invoke<GetForYouFeedResponse>(ctx, 'ShortFeedService',
          'GetForYouFeed', request, GetForYouFeedResponse());

  /// Shorts of the channels the caller subscribes to, newest first: public
  /// ones, and friends-only ones when the channel's owner is a friend.
  $async.Future<GetFollowingFeedResponse> getFollowingFeed(
          $pb.ClientContext? ctx, GetFollowingFeedRequest request) =>
      _client.invoke<GetFollowingFeedResponse>(ctx, 'ShortFeedService',
          'GetFollowingFeed', request, GetFollowingFeedResponse());

  /// Shorts of channels owned by the caller's friends, newest first,
  /// friends-only ones included. Each item names the friend.
  $async.Future<GetFriendsFeedResponse> getFriendsFeed(
          $pb.ClientContext? ctx, GetFriendsFeedRequest request) =>
      _client.invoke<GetFriendsFeedResponse>(ctx, 'ShortFeedService',
          'GetFriendsFeed', request, GetFriendsFeedResponse());

  /// Reports what happened to shorts on screen, in batches (up to 50 per
  /// call): one report per short each time the viewer leaves it. Callable
  /// without signing in.
  ///
  /// Every stay marks the short as seen. What it adds to the short's numbers
  /// is bounded per viewer, so that nobody moves a ranking by reporting
  /// more: per viewer, short and six hours, one view is counted (for a stay
  /// of at least one second, or of the whole short if it is shorter), and
  /// the watch-through ratio and replays of the first stay are taken as
  /// ranking signals. Visitors, and accounts younger than a day, add to the
  /// view count that is shown and to nothing the ranking reads. Reports
  /// about shorts the caller may not see, and about the caller's own shorts,
  /// are ignored.
  $async.Future<ReportPlaybackResponse> reportPlayback(
          $pb.ClientContext? ctx, ReportPlaybackRequest request) =>
      _client.invoke<ReportPlaybackResponse>(ctx, 'ShortFeedService',
          'ReportPlayback', request, ReportPlaybackResponse());

  /// "Not interested" (興味なし): hides the short from the caller's feeds and
  /// makes its channel and hashtags rank lower in their for-you feed.
  /// Errors: SHORT_NOT_FOUND.
  $async.Future<MarkNotInterestedResponse> markNotInterested(
          $pb.ClientContext? ctx, MarkNotInterestedRequest request) =>
      _client.invoke<MarkNotInterestedResponse>(ctx, 'ShortFeedService',
          'MarkNotInterested', request, MarkNotInterestedResponse());

  /// Takes a "not interested" back, with everything that followed from it.
  /// Succeeds whether or not there was one.
  $async.Future<UndoNotInterestedResponse> undoNotInterested(
          $pb.ClientContext? ctx, UndoNotInterestedRequest request) =>
      _client.invoke<UndoNotInterestedResponse>(ctx, 'ShortFeedService',
          'UndoNotInterested', request, UndoNotInterestedResponse());
}

/// The creator grid, hashtag pages and sound pages. Every RPC is callable
/// without signing in.
class ShortDiscoveryServiceApi {
  final $pb.RpcClient _client;

  ShortDiscoveryServiceApi(this._client);

  /// A channel's shorts as the caller may see them listed: public and
  /// feed-hidden ones, plus friends-only ones for friends of the owner; the
  /// owner sees every published short of theirs. Sorted LATEST, the pinned
  /// shorts open the first page.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListChannelShortsResponse> listChannelShorts(
          $pb.ClientContext? ctx, ListChannelShortsRequest request) =>
      _client.invoke<ListChannelShortsResponse>(ctx, 'ShortDiscoveryService',
          'ListChannelShorts', request, ListChannelShortsResponse());

  /// A person's shorts across their channels, as the caller may see them
  /// listed (the rules of ListChannelShorts: public and feed-hidden ones,
  /// friends-only ones for friends, everything published for the person
  /// themselves), newest first, without pins. For a profile.
  /// Errors: USER_NOT_FOUND (also for a suspended account and for someone in a
  /// block relation with the caller).
  $async.Future<ListUserShortsResponse> listUserShorts(
          $pb.ClientContext? ctx, ListUserShortsRequest request) =>
      _client.invoke<ListUserShortsResponse>(ctx, 'ShortDiscoveryService',
          'ListUserShorts', request, ListUserShortsResponse());

  /// A hashtag with the number of public shorts carrying it.
  /// Errors: HASHTAG_INVALID, HASHTAG_NOT_FOUND (nothing public carries it).
  $async.Future<GetHashtagResponse> getHashtag(
          $pb.ClientContext? ctx, GetHashtagRequest request) =>
      _client.invoke<GetHashtagResponse>(ctx, 'ShortDiscoveryService',
          'GetHashtag', request, GetHashtagResponse());

  /// Public shorts carrying a hashtag: the best ranked first (TOP) or the
  /// newest first (RECENT).
  /// Errors: HASHTAG_INVALID.
  $async.Future<ListHashtagShortsResponse> listHashtagShorts(
          $pb.ClientContext? ctx, ListHashtagShortsRequest request) =>
      _client.invoke<ListHashtagShortsResponse>(ctx, 'ShortDiscoveryService',
          'ListHashtagShorts', request, ListHashtagShortsResponse());

  /// Hashtags that are being used and watched most right now.
  $async.Future<ListTrendingHashtagsResponse> listTrendingHashtags(
          $pb.ClientContext? ctx, ListTrendingHashtagsRequest request) =>
      _client.invoke<ListTrendingHashtagsResponse>(ctx, 'ShortDiscoveryService',
          'ListTrendingHashtags', request, ListTrendingHashtagsResponse());

  /// Hashtags starting with what the caller typed, the most used first, for
  /// completion while writing a caption.
  $async.Future<SuggestHashtagsResponse> suggestHashtags(
          $pb.ClientContext? ctx, SuggestHashtagsRequest request) =>
      _client.invoke<SuggestHashtagsResponse>(ctx, 'ShortDiscoveryService',
          'SuggestHashtags', request, SuggestHashtagsResponse());

  /// A sound. A sound outlives the short it came from: when that short is
  /// gone or not visible to the caller, the sound is still here, without its
  /// origin.
  /// Errors: SOUND_NOT_FOUND.
  $async.Future<GetSoundResponse> getSound(
          $pb.ClientContext? ctx, GetSoundRequest request) =>
      _client.invoke<GetSoundResponse>(ctx, 'ShortDiscoveryService', 'GetSound',
          request, GetSoundResponse());

  /// Public shorts using a sound, newest first.
  /// Errors: SOUND_NOT_FOUND.
  $async.Future<ListSoundShortsResponse> listSoundShorts(
          $pb.ClientContext? ctx, ListSoundShortsRequest request) =>
      _client.invoke<ListSoundShortsResponse>(ctx, 'ShortDiscoveryService',
          'ListSoundShorts', request, ListSoundShortsResponse());

  /// Sounds whose title or artist contains what the caller typed, the most
  /// used first; with an empty query, the most used sounds. For picking a
  /// sound while creating a short.
  $async.Future<SuggestSoundsResponse> suggestSounds(
          $pb.ClientContext? ctx, SuggestSoundsRequest request) =>
      _client.invoke<SuggestSoundsResponse>(ctx, 'ShortDiscoveryService',
          'SuggestSounds', request, SuggestSoundsResponse());
}

/// Numbers for creators, over a range of days. Only the owner of the short
/// or channel may ask.
///
/// Days are calendar days in the time zone of the channel owner's account.
///
/// Counts (views, likes, comments, shares, saves, followers) are reported
/// as they are, up to now.
///
/// How people watched (the watch-through ratio, replays, watch time, plays)
/// is never reported for a single viewer or a handful. These numbers are
/// put together from whole building blocks only: one short on one finished
/// day, watched by at least five accounts that day. A block with fewer
/// accounts, and the day that is still running, are left out of every
/// total, so no two reports differ by one person's viewing; and the results
/// are rounded.
class ShortAnalyticsServiceApi {
  final $pb.RpcClient _client;

  ShortAnalyticsServiceApi(this._client);

  /// Totals, a daily series and traffic sources of one short.
  /// Errors: SHORT_NOT_FOUND, DATE_RANGE_INVALID, ANALYTICS_UNAVAILABLE.
  $async.Future<GetShortAnalyticsResponse> getShortAnalytics(
          $pb.ClientContext? ctx, GetShortAnalyticsRequest request) =>
      _client.invoke<GetShortAnalyticsResponse>(ctx, 'ShortAnalyticsService',
          'GetShortAnalytics', request, GetShortAnalyticsResponse());

  /// The same over all shorts of a channel, plus its most viewed shorts.
  /// Errors: CHANNEL_NOT_FOUND, DATE_RANGE_INVALID, ANALYTICS_UNAVAILABLE.
  $async.Future<GetChannelShortsAnalyticsResponse> getChannelShortsAnalytics(
          $pb.ClientContext? ctx, GetChannelShortsAnalyticsRequest request) =>
      _client.invoke<GetChannelShortsAnalyticsResponse>(
          ctx,
          'ShortAnalyticsService',
          'GetChannelShortsAnalytics',
          request,
          GetChannelShortsAnalyticsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
