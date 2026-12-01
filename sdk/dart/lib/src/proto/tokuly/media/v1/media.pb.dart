// This is a generated file - do not edit.
//
// Generated from tokuly/media/v1/media.proto.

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
    as $0;

import '../../common/v1/common.pb.dart' as $1;
import 'media.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'media.pbenum.dart';

class Asset extends $pb.GeneratedMessage {
  factory Asset({
    $core.String? id,
    $core.String? ownerId,
    AssetPurpose? purpose,
    AssetKind? kind,
    AssetStatus? status,
    $core.String? contentType,
    $fixnum.Int64? sizeBytes,
    $core.String? fileName,
    $0.Timestamp? createdAt,
    $core.int? progress,
    $core.String? error,
    $core.String? url,
    $1.Image? image,
    VideoInfo? video,
    $core.List<$core.int>? waveform,
    $core.int? maxDurationSeconds,
  }) {
    final result = Asset._();
    if (id != null) result.id = id;
    if (ownerId != null) result.ownerId = ownerId;
    if (purpose != null) result.purpose = purpose;
    if (kind != null) result.kind = kind;
    if (status != null) result.status = status;
    if (contentType != null) result.contentType = contentType;
    if (sizeBytes != null) result.sizeBytes = sizeBytes;
    if (fileName != null) result.fileName = fileName;
    if (createdAt != null) result.createdAt = createdAt;
    if (progress != null) result.progress = progress;
    if (error != null) result.error = error;
    if (url != null) result.url = url;
    if (image != null) result.image = image;
    if (video != null) result.video = video;
    if (waveform != null) result.waveform = waveform;
    if (maxDurationSeconds != null)
      result.maxDurationSeconds = maxDurationSeconds;
    return result;
  }

  Asset._();

  factory Asset.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Asset()..mergeFromBuffer(data, registry);
  factory Asset.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Asset()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Asset',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: Asset.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'ownerId')
    ..aE<AssetPurpose>(3, _omitFieldNames ? '' : 'purpose',
        enumValues: AssetPurpose.values)
    ..aE<AssetKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: AssetKind.values)
    ..aE<AssetStatus>(5, _omitFieldNames ? '' : 'status',
        enumValues: AssetStatus.values)
    ..aOS(6, _omitFieldNames ? '' : 'contentType')
    ..aInt64(7, _omitFieldNames ? '' : 'sizeBytes')
    ..aOS(8, _omitFieldNames ? '' : 'fileName')
    ..aOM<$0.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aI(10, _omitFieldNames ? '' : 'progress')
    ..aOS(11, _omitFieldNames ? '' : 'error')
    ..aOS(12, _omitFieldNames ? '' : 'url')
    ..aOM<$1.Image>(13, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<VideoInfo>(14, _omitFieldNames ? '' : 'video',
        subBuilder: VideoInfo.$_createMessage)
    ..a<$core.List<$core.int>>(
        15, _omitFieldNames ? '' : 'waveform', $pb.PbFieldType.OY)
    ..aI(16, _omitFieldNames ? '' : 'maxDurationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Asset clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Asset copyWith(void Function(Asset) updates) =>
      super.copyWith((message) => updates(message as Asset)) as Asset;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Asset() / Asset.new instead')
  static Asset create() => Asset._();
  static $pb.GeneratedMessage $_createMessage() => Asset._();
  @$core.override
  Asset createEmptyInstance() => Asset._();
  @$core.pragma('dart2js:noInline')
  static Asset getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Asset>(Asset.$_createMessage);
  static Asset? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Who uploaded it. Only the owner is told; empty for everyone else.
  @$pb.TagNumber(2)
  $core.String get ownerId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ownerId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnerId() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnerId() => $_clearField(2);

  @$pb.TagNumber(3)
  AssetPurpose get purpose => $_getN(2);
  @$pb.TagNumber(3)
  set purpose(AssetPurpose value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPurpose() => $_has(2);
  @$pb.TagNumber(3)
  void clearPurpose() => $_clearField(3);

  @$pb.TagNumber(4)
  AssetKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(AssetKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  @$pb.TagNumber(5)
  AssetStatus get status => $_getN(4);
  @$pb.TagNumber(5)
  set status(AssetStatus value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get contentType => $_getSZ(5);
  @$pb.TagNumber(6)
  set contentType($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasContentType() => $_has(5);
  @$pb.TagNumber(6)
  void clearContentType() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get sizeBytes => $_getI64(6);
  @$pb.TagNumber(7)
  set sizeBytes($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSizeBytes() => $_has(6);
  @$pb.TagNumber(7)
  void clearSizeBytes() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get fileName => $_getSZ(7);
  @$pb.TagNumber(8)
  set fileName($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFileName() => $_has(7);
  @$pb.TagNumber(8)
  void clearFileName() => $_clearField(8);

  @$pb.TagNumber(9)
  $0.Timestamp get createdAt => $_getN(8);
  @$pb.TagNumber(9)
  set createdAt($0.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.Timestamp ensureCreatedAt() => $_ensure(8);

  /// Processing progress 0-100 while PROCESSING.
  @$pb.TagNumber(10)
  $core.int get progress => $_getIZ(9);
  @$pb.TagNumber(10)
  set progress($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasProgress() => $_has(9);
  @$pb.TagNumber(10)
  void clearProgress() => $_clearField(10);

  /// Machine-readable failure reason when FAILED: UNSUPPORTED_CONTENT,
  /// CORRUPT_MEDIA, NOT_A_VIDEO, NO_AUDIO, IMAGE_TOO_LARGE, ANIMATION_TOO_LARGE,
  /// VIDEO_TOO_LARGE, MEDIA_TOO_LONG (longer than `max_duration_seconds`),
  /// DAILY_TRANSCODE_LIMIT_EXCEEDED (the owner had as many minutes of video
  /// transcoded as one account may in 24 hours), SIZE_MISMATCH,
  /// CHECKSUM_MISMATCH, or PROCESSING_FAILED (our fault, after retries).
  @$pb.TagNumber(11)
  $core.String get error => $_getSZ(10);
  @$pb.TagNumber(11)
  set error($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasError() => $_has(10);
  @$pb.TagNumber(11)
  void clearError() => $_clearField(11);

  /// Main rendition: the largest image variant, the animated WebP, the MP4 of
  /// a short clip (else the HLS playlist), the AAC file of a voice message.
  /// For private files (chat files, subtitles) a presigned download URL valid
  /// for about an hour, issued on every read and only to the owner.
  @$pb.TagNumber(12)
  $core.String get url => $_getSZ(11);
  @$pb.TagNumber(12)
  set url($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasUrl() => $_has(11);
  @$pb.TagNumber(12)
  void clearUrl() => $_clearField(12);

  /// Set for images, video posters and animation previews.
  @$pb.TagNumber(13)
  $1.Image get image => $_getN(12);
  @$pb.TagNumber(13)
  set image($1.Image value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasImage() => $_has(12);
  @$pb.TagNumber(13)
  void clearImage() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Image ensureImage() => $_ensure(12);

  /// Set for video and audio.
  @$pb.TagNumber(14)
  VideoInfo get video => $_getN(13);
  @$pb.TagNumber(14)
  set video(VideoInfo value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasVideo() => $_has(13);
  @$pb.TagNumber(14)
  void clearVideo() => $_clearField(14);
  @$pb.TagNumber(14)
  VideoInfo ensureVideo() => $_ensure(13);

  /// Audio waveform peaks (0-255), ~64 samples; set for audio.
  @$pb.TagNumber(15)
  $core.List<$core.int> get waveform => $_getN(14);
  @$pb.TagNumber(15)
  set waveform($core.List<$core.int> value) => $_setBytes(14, value);
  @$pb.TagNumber(15)
  $core.bool hasWaveform() => $_has(14);
  @$pb.TagNumber(15)
  void clearWaveform() => $_clearField(15);

  /// The longest recording the asset's purpose takes, in seconds: voice
  /// messages 300, chat and note videos 600, stories 60, shorts 180, avatar
  /// videos 15, long-form videos 3 hours unless the server says otherwise.
  /// Longer ones fail with MEDIA_TOO_LONG. 0 when there is no such limit
  /// (images, files, live archives).
  @$pb.TagNumber(16)
  $core.int get maxDurationSeconds => $_getIZ(15);
  @$pb.TagNumber(16)
  set maxDurationSeconds($core.int value) => $_setSignedInt32(15, value);
  @$pb.TagNumber(16)
  $core.bool hasMaxDurationSeconds() => $_has(15);
  @$pb.TagNumber(16)
  void clearMaxDurationSeconds() => $_clearField(16);
}

class VideoInfo extends $pb.GeneratedMessage {
  factory VideoInfo({
    $core.double? durationSeconds,
    $core.int? width,
    $core.int? height,
    $core.double? frameRate,
    $core.String? hlsUrl,
    $core.String? mp4Url,
    $1.Image? poster,
    $core.String? storyboardUrl,
    $core.Iterable<Rendition>? renditions,
    $core.bool? hasAudio,
    $core.String? previewUrl,
    $core.double? loudnessLufs,
  }) {
    final result = VideoInfo._();
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    if (frameRate != null) result.frameRate = frameRate;
    if (hlsUrl != null) result.hlsUrl = hlsUrl;
    if (mp4Url != null) result.mp4Url = mp4Url;
    if (poster != null) result.poster = poster;
    if (storyboardUrl != null) result.storyboardUrl = storyboardUrl;
    if (renditions != null) result.renditions.addAll(renditions);
    if (hasAudio != null) result.hasAudio = hasAudio;
    if (previewUrl != null) result.previewUrl = previewUrl;
    if (loudnessLufs != null) result.loudnessLufs = loudnessLufs;
    return result;
  }

  VideoInfo._();

  factory VideoInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoInfo()..mergeFromBuffer(data, registry);
  factory VideoInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: VideoInfo.$_createMessage)
    ..aD(1, _omitFieldNames ? '' : 'durationSeconds')
    ..aI(2, _omitFieldNames ? '' : 'width')
    ..aI(3, _omitFieldNames ? '' : 'height')
    ..aD(4, _omitFieldNames ? '' : 'frameRate')
    ..aOS(5, _omitFieldNames ? '' : 'hlsUrl')
    ..aOS(6, _omitFieldNames ? '' : 'mp4Url')
    ..aOM<$1.Image>(7, _omitFieldNames ? '' : 'poster',
        subBuilder: $1.Image.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'storyboardUrl')
    ..pPM<Rendition>(9, _omitFieldNames ? '' : 'renditions',
        subBuilder: Rendition.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'hasAudio')
    ..aOS(11, _omitFieldNames ? '' : 'previewUrl')
    ..aD(12, _omitFieldNames ? '' : 'loudnessLufs')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoInfo copyWith(void Function(VideoInfo) updates) =>
      super.copyWith((message) => updates(message as VideoInfo)) as VideoInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoInfo() / VideoInfo.new instead')
  static VideoInfo create() => VideoInfo._();
  static $pb.GeneratedMessage $_createMessage() => VideoInfo._();
  @$core.override
  VideoInfo createEmptyInstance() => VideoInfo._();
  @$core.pragma('dart2js:noInline')
  static VideoInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VideoInfo>(VideoInfo.$_createMessage);
  static VideoInfo? _defaultInstance;

  @$pb.TagNumber(1)
  $core.double get durationSeconds => $_getN(0);
  @$pb.TagNumber(1)
  set durationSeconds($core.double value) => $_setDouble(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDurationSeconds() => $_has(0);
  @$pb.TagNumber(1)
  void clearDurationSeconds() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get width => $_getIZ(1);
  @$pb.TagNumber(2)
  set width($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasWidth() => $_has(1);
  @$pb.TagNumber(2)
  void clearWidth() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get height => $_getIZ(2);
  @$pb.TagNumber(3)
  set height($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHeight() => $_has(2);
  @$pb.TagNumber(3)
  void clearHeight() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get frameRate => $_getN(3);
  @$pb.TagNumber(4)
  set frameRate($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasFrameRate() => $_has(3);
  @$pb.TagNumber(4)
  void clearFrameRate() => $_clearField(4);

  /// Adaptive HLS (CMAF) master playlist.
  @$pb.TagNumber(5)
  $core.String get hlsUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set hlsUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHlsUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearHlsUrl() => $_clearField(5);

  /// Progressive MP4 (fast start) for short clips and downloads.
  @$pb.TagNumber(6)
  $core.String get mp4Url => $_getSZ(5);
  @$pb.TagNumber(6)
  set mp4Url($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMp4Url() => $_has(5);
  @$pb.TagNumber(6)
  void clearMp4Url() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Image get poster => $_getN(6);
  @$pb.TagNumber(7)
  set poster($1.Image value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPoster() => $_has(6);
  @$pb.TagNumber(7)
  void clearPoster() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Image ensurePoster() => $_ensure(6);

  /// WebVTT thumbnail track (sprite sheets) for seek previews.
  @$pb.TagNumber(8)
  $core.String get storyboardUrl => $_getSZ(7);
  @$pb.TagNumber(8)
  set storyboardUrl($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasStoryboardUrl() => $_has(7);
  @$pb.TagNumber(8)
  void clearStoryboardUrl() => $_clearField(8);

  @$pb.TagNumber(9)
  $pb.PbList<Rendition> get renditions => $_getList(8);

  @$pb.TagNumber(10)
  $core.bool get hasAudio => $_getBF(9);
  @$pb.TagNumber(10)
  set hasAudio($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasHasAudio() => $_has(9);
  @$pb.TagNumber(10)
  void clearHasAudio() => $_clearField(10);

  /// Short muted looping preview (animated WebP) for hover/feed cards.
  @$pb.TagNumber(11)
  $core.String get previewUrl => $_getSZ(10);
  @$pb.TagNumber(11)
  set previewUrl($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasPreviewUrl() => $_has(10);
  @$pb.TagNumber(11)
  void clearPreviewUrl() => $_clearField(11);

  /// Integrated loudness in LUFS, for normalization.
  @$pb.TagNumber(12)
  $core.double get loudnessLufs => $_getN(11);
  @$pb.TagNumber(12)
  set loudnessLufs($core.double value) => $_setDouble(11, value);
  @$pb.TagNumber(12)
  $core.bool hasLoudnessLufs() => $_has(11);
  @$pb.TagNumber(12)
  void clearLoudnessLufs() => $_clearField(12);
}

class Rendition extends $pb.GeneratedMessage {
  factory Rendition({
    $core.String? name,
    $core.int? width,
    $core.int? height,
    $core.int? bitrateKbps,
    $core.String? codec,
    $core.String? url,
  }) {
    final result = Rendition._();
    if (name != null) result.name = name;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    if (bitrateKbps != null) result.bitrateKbps = bitrateKbps;
    if (codec != null) result.codec = codec;
    if (url != null) result.url = url;
    return result;
  }

  Rendition._();

  factory Rendition.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Rendition()..mergeFromBuffer(data, registry);
  factory Rendition.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Rendition()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Rendition',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: Rendition.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aI(2, _omitFieldNames ? '' : 'width')
    ..aI(3, _omitFieldNames ? '' : 'height')
    ..aI(4, _omitFieldNames ? '' : 'bitrateKbps')
    ..aOS(5, _omitFieldNames ? '' : 'codec')
    ..aOS(6, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Rendition clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Rendition copyWith(void Function(Rendition) updates) =>
      super.copyWith((message) => updates(message as Rendition)) as Rendition;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Rendition() / Rendition.new instead')
  static Rendition create() => Rendition._();
  static $pb.GeneratedMessage $_createMessage() => Rendition._();
  @$core.override
  Rendition createEmptyInstance() => Rendition._();
  @$core.pragma('dart2js:noInline')
  static Rendition getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Rendition>(Rendition.$_createMessage);
  static Rendition? _defaultInstance;

  /// e.g. "1080p", "720p", "audio".
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get width => $_getIZ(1);
  @$pb.TagNumber(2)
  set width($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasWidth() => $_has(1);
  @$pb.TagNumber(2)
  void clearWidth() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get height => $_getIZ(2);
  @$pb.TagNumber(3)
  set height($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHeight() => $_has(2);
  @$pb.TagNumber(3)
  void clearHeight() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get bitrateKbps => $_getIZ(3);
  @$pb.TagNumber(4)
  set bitrateKbps($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBitrateKbps() => $_has(3);
  @$pb.TagNumber(4)
  void clearBitrateKbps() => $_clearField(4);

  /// "h264", "av1", "hevc", "aac", "opus".
  @$pb.TagNumber(5)
  $core.String get codec => $_getSZ(4);
  @$pb.TagNumber(5)
  set codec($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCodec() => $_has(4);
  @$pb.TagNumber(5)
  void clearCodec() => $_clearField(5);

  /// The rendition on its own: an HLS media playlist for video rungs, the
  /// file itself for audio renditions.
  @$pb.TagNumber(6)
  $core.String get url => $_getSZ(5);
  @$pb.TagNumber(6)
  set url($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearUrl() => $_clearField(6);
}

class CreateUploadRequest extends $pb.GeneratedMessage {
  factory CreateUploadRequest({
    AssetPurpose? purpose,
    $core.String? fileName,
    $core.String? contentType,
    $fixnum.Int64? sizeBytes,
    $core.String? sha256,
  }) {
    final result = CreateUploadRequest._();
    if (purpose != null) result.purpose = purpose;
    if (fileName != null) result.fileName = fileName;
    if (contentType != null) result.contentType = contentType;
    if (sizeBytes != null) result.sizeBytes = sizeBytes;
    if (sha256 != null) result.sha256 = sha256;
    return result;
  }

  CreateUploadRequest._();

  factory CreateUploadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateUploadRequest()..mergeFromBuffer(data, registry);
  factory CreateUploadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateUploadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateUploadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: CreateUploadRequest.$_createMessage)
    ..aE<AssetPurpose>(1, _omitFieldNames ? '' : 'purpose',
        enumValues: AssetPurpose.values)
    ..aOS(2, _omitFieldNames ? '' : 'fileName')
    ..aOS(3, _omitFieldNames ? '' : 'contentType')
    ..aInt64(4, _omitFieldNames ? '' : 'sizeBytes')
    ..aOS(5, _omitFieldNames ? '' : 'sha256')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateUploadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateUploadRequest copyWith(void Function(CreateUploadRequest) updates) =>
      super.copyWith((message) => updates(message as CreateUploadRequest))
          as CreateUploadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateUploadRequest() / CreateUploadRequest.new instead')
  static CreateUploadRequest create() => CreateUploadRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateUploadRequest._();
  @$core.override
  CreateUploadRequest createEmptyInstance() => CreateUploadRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateUploadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateUploadRequest>(
          CreateUploadRequest.$_createMessage);
  static CreateUploadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AssetPurpose get purpose => $_getN(0);
  @$pb.TagNumber(1)
  set purpose(AssetPurpose value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPurpose() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurpose() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get fileName => $_getSZ(1);
  @$pb.TagNumber(2)
  set fileName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFileName() => $_has(1);
  @$pb.TagNumber(2)
  void clearFileName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get contentType => $_getSZ(2);
  @$pb.TagNumber(3)
  set contentType($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasContentType() => $_has(2);
  @$pb.TagNumber(3)
  void clearContentType() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get sizeBytes => $_getI64(3);
  @$pb.TagNumber(4)
  set sizeBytes($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSizeBytes() => $_has(3);
  @$pb.TagNumber(4)
  void clearSizeBytes() => $_clearField(4);

  /// Optional hex SHA-256 of the whole file, verified after upload.
  @$pb.TagNumber(5)
  $core.String get sha256 => $_getSZ(4);
  @$pb.TagNumber(5)
  set sha256($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSha256() => $_has(4);
  @$pb.TagNumber(5)
  void clearSha256() => $_clearField(5);
}

class CreateUploadResponse extends $pb.GeneratedMessage {
  factory CreateUploadResponse({
    $core.String? assetId,
    $core.String? uploadId,
    $core.String? putUrl,
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? putHeaders,
    $fixnum.Int64? partSizeBytes,
    $core.int? partCount,
    $0.Timestamp? expiresAt,
    $core.int? maxDurationSeconds,
  }) {
    final result = CreateUploadResponse._();
    if (assetId != null) result.assetId = assetId;
    if (uploadId != null) result.uploadId = uploadId;
    if (putUrl != null) result.putUrl = putUrl;
    if (putHeaders != null) result.putHeaders.addEntries(putHeaders);
    if (partSizeBytes != null) result.partSizeBytes = partSizeBytes;
    if (partCount != null) result.partCount = partCount;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (maxDurationSeconds != null)
      result.maxDurationSeconds = maxDurationSeconds;
    return result;
  }

  CreateUploadResponse._();

  factory CreateUploadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateUploadResponse()..mergeFromBuffer(data, registry);
  factory CreateUploadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateUploadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateUploadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: CreateUploadResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'uploadId')
    ..aOS(3, _omitFieldNames ? '' : 'putUrl')
    ..m<$core.String, $core.String>(4, _omitFieldNames ? '' : 'putHeaders',
        entryClassName: 'CreateUploadResponse.PutHeadersEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.media.v1'))
    ..aInt64(5, _omitFieldNames ? '' : 'partSizeBytes')
    ..aI(6, _omitFieldNames ? '' : 'partCount')
    ..aOM<$0.Timestamp>(7, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aI(8, _omitFieldNames ? '' : 'maxDurationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateUploadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateUploadResponse copyWith(void Function(CreateUploadResponse) updates) =>
      super.copyWith((message) => updates(message as CreateUploadResponse))
          as CreateUploadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateUploadResponse() / CreateUploadResponse.new instead')
  static CreateUploadResponse create() => CreateUploadResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateUploadResponse._();
  @$core.override
  CreateUploadResponse createEmptyInstance() => CreateUploadResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateUploadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateUploadResponse>(
          CreateUploadResponse.$_createMessage);
  static CreateUploadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get uploadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set uploadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUploadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUploadId() => $_clearField(2);

  /// Single-request upload: PUT exactly `size_bytes` bytes here. Empty for
  /// multipart uploads.
  @$pb.TagNumber(3)
  $core.String get putUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set putUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPutUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearPutUrl() => $_clearField(3);

  /// Headers that must accompany the PUT (the signature covers them).
  @$pb.TagNumber(4)
  $pb.PbMap<$core.String, $core.String> get putHeaders => $_getMap(3);

  /// Multipart upload: part size in bytes and total number of parts. Every
  /// part is exactly `part_size_bytes` long except the last, which holds the
  /// remainder; the store rejects parts of any other length.
  @$pb.TagNumber(5)
  $fixnum.Int64 get partSizeBytes => $_getI64(4);
  @$pb.TagNumber(5)
  set partSizeBytes($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPartSizeBytes() => $_has(4);
  @$pb.TagNumber(5)
  void clearPartSizeBytes() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get partCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set partCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPartCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearPartCount() => $_clearField(6);

  /// After this the unfinished upload is discarded.
  @$pb.TagNumber(7)
  $0.Timestamp get expiresAt => $_getN(6);
  @$pb.TagNumber(7)
  set expiresAt($0.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasExpiresAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearExpiresAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.Timestamp ensureExpiresAt() => $_ensure(6);

  /// The longest video or audio this upload may hold, in seconds (see
  /// `Asset.max_duration_seconds`); 0 when the content has no duration.
  /// Checked once the upload is processed; clients can warn earlier.
  @$pb.TagNumber(8)
  $core.int get maxDurationSeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set maxDurationSeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMaxDurationSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearMaxDurationSeconds() => $_clearField(8);
}

class GetUploadPartsRequest extends $pb.GeneratedMessage {
  factory GetUploadPartsRequest({
    $core.String? uploadId,
    $core.Iterable<$core.int>? partNumbers,
  }) {
    final result = GetUploadPartsRequest._();
    if (uploadId != null) result.uploadId = uploadId;
    if (partNumbers != null) result.partNumbers.addAll(partNumbers);
    return result;
  }

  GetUploadPartsRequest._();

  factory GetUploadPartsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUploadPartsRequest()..mergeFromBuffer(data, registry);
  factory GetUploadPartsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUploadPartsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUploadPartsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetUploadPartsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'uploadId')
    ..p<$core.int>(2, _omitFieldNames ? '' : 'partNumbers', $pb.PbFieldType.K3)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUploadPartsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUploadPartsRequest copyWith(
          void Function(GetUploadPartsRequest) updates) =>
      super.copyWith((message) => updates(message as GetUploadPartsRequest))
          as GetUploadPartsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUploadPartsRequest() / GetUploadPartsRequest.new instead')
  static GetUploadPartsRequest create() => GetUploadPartsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUploadPartsRequest._();
  @$core.override
  GetUploadPartsRequest createEmptyInstance() => GetUploadPartsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUploadPartsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUploadPartsRequest>(
          GetUploadPartsRequest.$_createMessage);
  static GetUploadPartsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get uploadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set uploadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUploadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUploadId() => $_clearField(1);

  /// 1-based part numbers to (re)sign. Up to 100 per call; may be empty to
  /// only ask which parts are already stored.
  @$pb.TagNumber(2)
  $pb.PbList<$core.int> get partNumbers => $_getList(1);
}

class GetUploadPartsResponse extends $pb.GeneratedMessage {
  factory GetUploadPartsResponse({
    $core.Iterable<UploadPart>? parts,
    $core.Iterable<$core.int>? completedPartNumbers,
  }) {
    final result = GetUploadPartsResponse._();
    if (parts != null) result.parts.addAll(parts);
    if (completedPartNumbers != null)
      result.completedPartNumbers.addAll(completedPartNumbers);
    return result;
  }

  GetUploadPartsResponse._();

  factory GetUploadPartsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUploadPartsResponse()..mergeFromBuffer(data, registry);
  factory GetUploadPartsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUploadPartsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUploadPartsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetUploadPartsResponse.$_createMessage)
    ..pPM<UploadPart>(1, _omitFieldNames ? '' : 'parts',
        subBuilder: UploadPart.$_createMessage)
    ..p<$core.int>(
        2, _omitFieldNames ? '' : 'completedPartNumbers', $pb.PbFieldType.K3)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUploadPartsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUploadPartsResponse copyWith(
          void Function(GetUploadPartsResponse) updates) =>
      super.copyWith((message) => updates(message as GetUploadPartsResponse))
          as GetUploadPartsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUploadPartsResponse() / GetUploadPartsResponse.new instead')
  static GetUploadPartsResponse create() => GetUploadPartsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUploadPartsResponse._();
  @$core.override
  GetUploadPartsResponse createEmptyInstance() => GetUploadPartsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUploadPartsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUploadPartsResponse>(
          GetUploadPartsResponse.$_createMessage);
  static GetUploadPartsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<UploadPart> get parts => $_getList(0);

  /// Parts the server already has (for resuming).
  @$pb.TagNumber(2)
  $pb.PbList<$core.int> get completedPartNumbers => $_getList(1);
}

class UploadPart extends $pb.GeneratedMessage {
  factory UploadPart({
    $core.int? partNumber,
    $core.String? putUrl,
  }) {
    final result = UploadPart._();
    if (partNumber != null) result.partNumber = partNumber;
    if (putUrl != null) result.putUrl = putUrl;
    return result;
  }

  UploadPart._();

  factory UploadPart.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UploadPart()..mergeFromBuffer(data, registry);
  factory UploadPart.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UploadPart()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UploadPart',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: UploadPart.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'partNumber')
    ..aOS(2, _omitFieldNames ? '' : 'putUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UploadPart clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UploadPart copyWith(void Function(UploadPart) updates) =>
      super.copyWith((message) => updates(message as UploadPart)) as UploadPart;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UploadPart() / UploadPart.new instead')
  static UploadPart create() => UploadPart._();
  static $pb.GeneratedMessage $_createMessage() => UploadPart._();
  @$core.override
  UploadPart createEmptyInstance() => UploadPart._();
  @$core.pragma('dart2js:noInline')
  static UploadPart getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UploadPart>(UploadPart.$_createMessage);
  static UploadPart? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get partNumber => $_getIZ(0);
  @$pb.TagNumber(1)
  set partNumber($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartNumber() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartNumber() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get putUrl => $_getSZ(1);
  @$pb.TagNumber(2)
  set putUrl($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPutUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearPutUrl() => $_clearField(2);
}

class CompletedPart extends $pb.GeneratedMessage {
  factory CompletedPart({
    $core.int? partNumber,
    $core.String? etag,
  }) {
    final result = CompletedPart._();
    if (partNumber != null) result.partNumber = partNumber;
    if (etag != null) result.etag = etag;
    return result;
  }

  CompletedPart._();

  factory CompletedPart.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompletedPart()..mergeFromBuffer(data, registry);
  factory CompletedPart.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompletedPart()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CompletedPart',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: CompletedPart.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'partNumber')
    ..aOS(2, _omitFieldNames ? '' : 'etag')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompletedPart clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompletedPart copyWith(void Function(CompletedPart) updates) =>
      super.copyWith((message) => updates(message as CompletedPart))
          as CompletedPart;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CompletedPart() / CompletedPart.new instead')
  static CompletedPart create() => CompletedPart._();
  static $pb.GeneratedMessage $_createMessage() => CompletedPart._();
  @$core.override
  CompletedPart createEmptyInstance() => CompletedPart._();
  @$core.pragma('dart2js:noInline')
  static CompletedPart getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CompletedPart>(
          CompletedPart.$_createMessage);
  static CompletedPart? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get partNumber => $_getIZ(0);
  @$pb.TagNumber(1)
  set partNumber($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartNumber() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartNumber() => $_clearField(1);

  /// ETag returned by the storage PUT.
  @$pb.TagNumber(2)
  $core.String get etag => $_getSZ(1);
  @$pb.TagNumber(2)
  set etag($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEtag() => $_has(1);
  @$pb.TagNumber(2)
  void clearEtag() => $_clearField(2);
}

class CompleteUploadRequest extends $pb.GeneratedMessage {
  factory CompleteUploadRequest({
    $core.String? uploadId,
    $core.Iterable<CompletedPart>? parts,
  }) {
    final result = CompleteUploadRequest._();
    if (uploadId != null) result.uploadId = uploadId;
    if (parts != null) result.parts.addAll(parts);
    return result;
  }

  CompleteUploadRequest._();

  factory CompleteUploadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompleteUploadRequest()..mergeFromBuffer(data, registry);
  factory CompleteUploadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompleteUploadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CompleteUploadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: CompleteUploadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'uploadId')
    ..pPM<CompletedPart>(2, _omitFieldNames ? '' : 'parts',
        subBuilder: CompletedPart.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompleteUploadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompleteUploadRequest copyWith(
          void Function(CompleteUploadRequest) updates) =>
      super.copyWith((message) => updates(message as CompleteUploadRequest))
          as CompleteUploadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CompleteUploadRequest() / CompleteUploadRequest.new instead')
  static CompleteUploadRequest create() => CompleteUploadRequest._();
  static $pb.GeneratedMessage $_createMessage() => CompleteUploadRequest._();
  @$core.override
  CompleteUploadRequest createEmptyInstance() => CompleteUploadRequest._();
  @$core.pragma('dart2js:noInline')
  static CompleteUploadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CompleteUploadRequest>(
          CompleteUploadRequest.$_createMessage);
  static CompleteUploadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get uploadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set uploadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUploadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUploadId() => $_clearField(1);

  /// Multipart uploads: the parts as the client saw them stored. Optional (the
  /// server asks the store, so a resumed upload needs no remembered ETags);
  /// when given, each ETag is checked against the stored part.
  @$pb.TagNumber(2)
  $pb.PbList<CompletedPart> get parts => $_getList(1);
}

class CompleteUploadResponse extends $pb.GeneratedMessage {
  factory CompleteUploadResponse({
    Asset? asset,
  }) {
    final result = CompleteUploadResponse._();
    if (asset != null) result.asset = asset;
    return result;
  }

  CompleteUploadResponse._();

  factory CompleteUploadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompleteUploadResponse()..mergeFromBuffer(data, registry);
  factory CompleteUploadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CompleteUploadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CompleteUploadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: CompleteUploadResponse.$_createMessage)
    ..aOM<Asset>(1, _omitFieldNames ? '' : 'asset',
        subBuilder: Asset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompleteUploadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CompleteUploadResponse copyWith(
          void Function(CompleteUploadResponse) updates) =>
      super.copyWith((message) => updates(message as CompleteUploadResponse))
          as CompleteUploadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CompleteUploadResponse() / CompleteUploadResponse.new instead')
  static CompleteUploadResponse create() => CompleteUploadResponse._();
  static $pb.GeneratedMessage $_createMessage() => CompleteUploadResponse._();
  @$core.override
  CompleteUploadResponse createEmptyInstance() => CompleteUploadResponse._();
  @$core.pragma('dart2js:noInline')
  static CompleteUploadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CompleteUploadResponse>(
          CompleteUploadResponse.$_createMessage);
  static CompleteUploadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Asset get asset => $_getN(0);
  @$pb.TagNumber(1)
  set asset(Asset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAsset() => $_has(0);
  @$pb.TagNumber(1)
  void clearAsset() => $_clearField(1);
  @$pb.TagNumber(1)
  Asset ensureAsset() => $_ensure(0);
}

class AbortUploadRequest extends $pb.GeneratedMessage {
  factory AbortUploadRequest({
    $core.String? uploadId,
  }) {
    final result = AbortUploadRequest._();
    if (uploadId != null) result.uploadId = uploadId;
    return result;
  }

  AbortUploadRequest._();

  factory AbortUploadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AbortUploadRequest()..mergeFromBuffer(data, registry);
  factory AbortUploadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AbortUploadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AbortUploadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: AbortUploadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'uploadId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AbortUploadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AbortUploadRequest copyWith(void Function(AbortUploadRequest) updates) =>
      super.copyWith((message) => updates(message as AbortUploadRequest))
          as AbortUploadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AbortUploadRequest() / AbortUploadRequest.new instead')
  static AbortUploadRequest create() => AbortUploadRequest._();
  static $pb.GeneratedMessage $_createMessage() => AbortUploadRequest._();
  @$core.override
  AbortUploadRequest createEmptyInstance() => AbortUploadRequest._();
  @$core.pragma('dart2js:noInline')
  static AbortUploadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AbortUploadRequest>(
          AbortUploadRequest.$_createMessage);
  static AbortUploadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get uploadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set uploadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUploadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUploadId() => $_clearField(1);
}

class AbortUploadResponse extends $pb.GeneratedMessage {
  factory AbortUploadResponse() => AbortUploadResponse._();

  AbortUploadResponse._();

  factory AbortUploadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AbortUploadResponse()..mergeFromBuffer(data, registry);
  factory AbortUploadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AbortUploadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AbortUploadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: AbortUploadResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AbortUploadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AbortUploadResponse copyWith(void Function(AbortUploadResponse) updates) =>
      super.copyWith((message) => updates(message as AbortUploadResponse))
          as AbortUploadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AbortUploadResponse() / AbortUploadResponse.new instead')
  static AbortUploadResponse create() => AbortUploadResponse._();
  static $pb.GeneratedMessage $_createMessage() => AbortUploadResponse._();
  @$core.override
  AbortUploadResponse createEmptyInstance() => AbortUploadResponse._();
  @$core.pragma('dart2js:noInline')
  static AbortUploadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AbortUploadResponse>(
          AbortUploadResponse.$_createMessage);
  static AbortUploadResponse? _defaultInstance;
}

class GetAssetRequest extends $pb.GeneratedMessage {
  factory GetAssetRequest({
    $core.String? assetId,
  }) {
    final result = GetAssetRequest._();
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  GetAssetRequest._();

  factory GetAssetRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssetRequest()..mergeFromBuffer(data, registry);
  factory GetAssetRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssetRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssetRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetAssetRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssetRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssetRequest copyWith(void Function(GetAssetRequest) updates) =>
      super.copyWith((message) => updates(message as GetAssetRequest))
          as GetAssetRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAssetRequest() / GetAssetRequest.new instead')
  static GetAssetRequest create() => GetAssetRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAssetRequest._();
  @$core.override
  GetAssetRequest createEmptyInstance() => GetAssetRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAssetRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetAssetRequest>(
          GetAssetRequest.$_createMessage);
  static GetAssetRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);
}

class GetAssetResponse extends $pb.GeneratedMessage {
  factory GetAssetResponse({
    Asset? asset,
  }) {
    final result = GetAssetResponse._();
    if (asset != null) result.asset = asset;
    return result;
  }

  GetAssetResponse._();

  factory GetAssetResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssetResponse()..mergeFromBuffer(data, registry);
  factory GetAssetResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssetResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssetResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetAssetResponse.$_createMessage)
    ..aOM<Asset>(1, _omitFieldNames ? '' : 'asset',
        subBuilder: Asset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssetResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssetResponse copyWith(void Function(GetAssetResponse) updates) =>
      super.copyWith((message) => updates(message as GetAssetResponse))
          as GetAssetResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAssetResponse() / GetAssetResponse.new instead')
  static GetAssetResponse create() => GetAssetResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetAssetResponse._();
  @$core.override
  GetAssetResponse createEmptyInstance() => GetAssetResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAssetResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetAssetResponse>(
          GetAssetResponse.$_createMessage);
  static GetAssetResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Asset get asset => $_getN(0);
  @$pb.TagNumber(1)
  set asset(Asset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAsset() => $_has(0);
  @$pb.TagNumber(1)
  void clearAsset() => $_clearField(1);
  @$pb.TagNumber(1)
  Asset ensureAsset() => $_ensure(0);
}

class BatchGetAssetsRequest extends $pb.GeneratedMessage {
  factory BatchGetAssetsRequest({
    $core.Iterable<$core.String>? assetIds,
  }) {
    final result = BatchGetAssetsRequest._();
    if (assetIds != null) result.assetIds.addAll(assetIds);
    return result;
  }

  BatchGetAssetsRequest._();

  factory BatchGetAssetsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetAssetsRequest()..mergeFromBuffer(data, registry);
  factory BatchGetAssetsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetAssetsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetAssetsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: BatchGetAssetsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'assetIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetAssetsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetAssetsRequest copyWith(
          void Function(BatchGetAssetsRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetAssetsRequest))
          as BatchGetAssetsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetAssetsRequest() / BatchGetAssetsRequest.new instead')
  static BatchGetAssetsRequest create() => BatchGetAssetsRequest._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetAssetsRequest._();
  @$core.override
  BatchGetAssetsRequest createEmptyInstance() => BatchGetAssetsRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetAssetsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetAssetsRequest>(
          BatchGetAssetsRequest.$_createMessage);
  static BatchGetAssetsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get assetIds => $_getList(0);
}

class BatchGetAssetsResponse extends $pb.GeneratedMessage {
  factory BatchGetAssetsResponse({
    $core.Iterable<Asset>? assets,
  }) {
    final result = BatchGetAssetsResponse._();
    if (assets != null) result.assets.addAll(assets);
    return result;
  }

  BatchGetAssetsResponse._();

  factory BatchGetAssetsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetAssetsResponse()..mergeFromBuffer(data, registry);
  factory BatchGetAssetsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetAssetsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetAssetsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: BatchGetAssetsResponse.$_createMessage)
    ..pPM<Asset>(1, _omitFieldNames ? '' : 'assets',
        subBuilder: Asset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetAssetsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetAssetsResponse copyWith(
          void Function(BatchGetAssetsResponse) updates) =>
      super.copyWith((message) => updates(message as BatchGetAssetsResponse))
          as BatchGetAssetsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetAssetsResponse() / BatchGetAssetsResponse.new instead')
  static BatchGetAssetsResponse create() => BatchGetAssetsResponse._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetAssetsResponse._();
  @$core.override
  BatchGetAssetsResponse createEmptyInstance() => BatchGetAssetsResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetAssetsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetAssetsResponse>(
          BatchGetAssetsResponse.$_createMessage);
  static BatchGetAssetsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Asset> get assets => $_getList(0);
}

class WatchAssetRequest extends $pb.GeneratedMessage {
  factory WatchAssetRequest({
    $core.String? assetId,
  }) {
    final result = WatchAssetRequest._();
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  WatchAssetRequest._();

  factory WatchAssetRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchAssetRequest()..mergeFromBuffer(data, registry);
  factory WatchAssetRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchAssetRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchAssetRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: WatchAssetRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchAssetRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchAssetRequest copyWith(void Function(WatchAssetRequest) updates) =>
      super.copyWith((message) => updates(message as WatchAssetRequest))
          as WatchAssetRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WatchAssetRequest() / WatchAssetRequest.new instead')
  static WatchAssetRequest create() => WatchAssetRequest._();
  static $pb.GeneratedMessage $_createMessage() => WatchAssetRequest._();
  @$core.override
  WatchAssetRequest createEmptyInstance() => WatchAssetRequest._();
  @$core.pragma('dart2js:noInline')
  static WatchAssetRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WatchAssetRequest>(
          WatchAssetRequest.$_createMessage);
  static WatchAssetRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);
}

class WatchAssetResponse extends $pb.GeneratedMessage {
  factory WatchAssetResponse({
    Asset? asset,
  }) {
    final result = WatchAssetResponse._();
    if (asset != null) result.asset = asset;
    return result;
  }

  WatchAssetResponse._();

  factory WatchAssetResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchAssetResponse()..mergeFromBuffer(data, registry);
  factory WatchAssetResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchAssetResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchAssetResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: WatchAssetResponse.$_createMessage)
    ..aOM<Asset>(1, _omitFieldNames ? '' : 'asset',
        subBuilder: Asset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchAssetResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchAssetResponse copyWith(void Function(WatchAssetResponse) updates) =>
      super.copyWith((message) => updates(message as WatchAssetResponse))
          as WatchAssetResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WatchAssetResponse() / WatchAssetResponse.new instead')
  static WatchAssetResponse create() => WatchAssetResponse._();
  static $pb.GeneratedMessage $_createMessage() => WatchAssetResponse._();
  @$core.override
  WatchAssetResponse createEmptyInstance() => WatchAssetResponse._();
  @$core.pragma('dart2js:noInline')
  static WatchAssetResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchAssetResponse>(
          WatchAssetResponse.$_createMessage);
  static WatchAssetResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Asset get asset => $_getN(0);
  @$pb.TagNumber(1)
  set asset(Asset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAsset() => $_has(0);
  @$pb.TagNumber(1)
  void clearAsset() => $_clearField(1);
  @$pb.TagNumber(1)
  Asset ensureAsset() => $_ensure(0);
}

class DeleteAssetRequest extends $pb.GeneratedMessage {
  factory DeleteAssetRequest({
    $core.String? assetId,
  }) {
    final result = DeleteAssetRequest._();
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  DeleteAssetRequest._();

  factory DeleteAssetRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssetRequest()..mergeFromBuffer(data, registry);
  factory DeleteAssetRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssetRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAssetRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: DeleteAssetRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssetRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssetRequest copyWith(void Function(DeleteAssetRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAssetRequest))
          as DeleteAssetRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteAssetRequest() / DeleteAssetRequest.new instead')
  static DeleteAssetRequest create() => DeleteAssetRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAssetRequest._();
  @$core.override
  DeleteAssetRequest createEmptyInstance() => DeleteAssetRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAssetRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAssetRequest>(
          DeleteAssetRequest.$_createMessage);
  static DeleteAssetRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);
}

class DeleteAssetResponse extends $pb.GeneratedMessage {
  factory DeleteAssetResponse() => DeleteAssetResponse._();

  DeleteAssetResponse._();

  factory DeleteAssetResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssetResponse()..mergeFromBuffer(data, registry);
  factory DeleteAssetResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAssetResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAssetResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: DeleteAssetResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssetResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAssetResponse copyWith(void Function(DeleteAssetResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAssetResponse))
          as DeleteAssetResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteAssetResponse() / DeleteAssetResponse.new instead')
  static DeleteAssetResponse create() => DeleteAssetResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAssetResponse._();
  @$core.override
  DeleteAssetResponse createEmptyInstance() => DeleteAssetResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAssetResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAssetResponse>(
          DeleteAssetResponse.$_createMessage);
  static DeleteAssetResponse? _defaultInstance;
}

class GetLinkPreviewRequest extends $pb.GeneratedMessage {
  factory GetLinkPreviewRequest({
    $core.String? url,
  }) {
    final result = GetLinkPreviewRequest._();
    if (url != null) result.url = url;
    return result;
  }

  GetLinkPreviewRequest._();

  factory GetLinkPreviewRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLinkPreviewRequest()..mergeFromBuffer(data, registry);
  factory GetLinkPreviewRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLinkPreviewRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLinkPreviewRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetLinkPreviewRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLinkPreviewRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLinkPreviewRequest copyWith(
          void Function(GetLinkPreviewRequest) updates) =>
      super.copyWith((message) => updates(message as GetLinkPreviewRequest))
          as GetLinkPreviewRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLinkPreviewRequest() / GetLinkPreviewRequest.new instead')
  static GetLinkPreviewRequest create() => GetLinkPreviewRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetLinkPreviewRequest._();
  @$core.override
  GetLinkPreviewRequest createEmptyInstance() => GetLinkPreviewRequest._();
  @$core.pragma('dart2js:noInline')
  static GetLinkPreviewRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLinkPreviewRequest>(
          GetLinkPreviewRequest.$_createMessage);
  static GetLinkPreviewRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);
}

class GetLinkPreviewResponse extends $pb.GeneratedMessage {
  factory GetLinkPreviewResponse({
    LinkPreview? preview,
  }) {
    final result = GetLinkPreviewResponse._();
    if (preview != null) result.preview = preview;
    return result;
  }

  GetLinkPreviewResponse._();

  factory GetLinkPreviewResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLinkPreviewResponse()..mergeFromBuffer(data, registry);
  factory GetLinkPreviewResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLinkPreviewResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLinkPreviewResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: GetLinkPreviewResponse.$_createMessage)
    ..aOM<LinkPreview>(1, _omitFieldNames ? '' : 'preview',
        subBuilder: LinkPreview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLinkPreviewResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLinkPreviewResponse copyWith(
          void Function(GetLinkPreviewResponse) updates) =>
      super.copyWith((message) => updates(message as GetLinkPreviewResponse))
          as GetLinkPreviewResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLinkPreviewResponse() / GetLinkPreviewResponse.new instead')
  static GetLinkPreviewResponse create() => GetLinkPreviewResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetLinkPreviewResponse._();
  @$core.override
  GetLinkPreviewResponse createEmptyInstance() => GetLinkPreviewResponse._();
  @$core.pragma('dart2js:noInline')
  static GetLinkPreviewResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLinkPreviewResponse>(
          GetLinkPreviewResponse.$_createMessage);
  static GetLinkPreviewResponse? _defaultInstance;

  @$pb.TagNumber(1)
  LinkPreview get preview => $_getN(0);
  @$pb.TagNumber(1)
  set preview(LinkPreview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreview() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreview() => $_clearField(1);
  @$pb.TagNumber(1)
  LinkPreview ensurePreview() => $_ensure(0);
}

/// Open Graph style preview of a web page. Also embedded in chat messages and notes.
class LinkPreview extends $pb.GeneratedMessage {
  factory LinkPreview({
    $core.String? url,
    $core.String? title,
    $core.String? description,
    $core.String? siteName,
    $core.String? imageUrl,
    $core.String? faviconUrl,
    $core.String? embedProvider,
    $core.String? embedId,
    $core.int? imageWidth,
    $core.int? imageHeight,
  }) {
    final result = LinkPreview._();
    if (url != null) result.url = url;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (siteName != null) result.siteName = siteName;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (faviconUrl != null) result.faviconUrl = faviconUrl;
    if (embedProvider != null) result.embedProvider = embedProvider;
    if (embedId != null) result.embedId = embedId;
    if (imageWidth != null) result.imageWidth = imageWidth;
    if (imageHeight != null) result.imageHeight = imageHeight;
    return result;
  }

  LinkPreview._();

  factory LinkPreview.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LinkPreview()..mergeFromBuffer(data, registry);
  factory LinkPreview.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LinkPreview()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LinkPreview',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: LinkPreview.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'siteName')
    ..aOS(5, _omitFieldNames ? '' : 'imageUrl')
    ..aOS(6, _omitFieldNames ? '' : 'faviconUrl')
    ..aOS(7, _omitFieldNames ? '' : 'embedProvider')
    ..aOS(8, _omitFieldNames ? '' : 'embedId')
    ..aI(9, _omitFieldNames ? '' : 'imageWidth')
    ..aI(10, _omitFieldNames ? '' : 'imageHeight')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LinkPreview clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LinkPreview copyWith(void Function(LinkPreview) updates) =>
      super.copyWith((message) => updates(message as LinkPreview))
          as LinkPreview;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LinkPreview() / LinkPreview.new instead')
  static LinkPreview create() => LinkPreview._();
  static $pb.GeneratedMessage $_createMessage() => LinkPreview._();
  @$core.override
  LinkPreview createEmptyInstance() => LinkPreview._();
  @$core.pragma('dart2js:noInline')
  static LinkPreview getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LinkPreview>(
          LinkPreview.$_createMessage);
  static LinkPreview? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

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
  $core.String get siteName => $_getSZ(3);
  @$pb.TagNumber(4)
  set siteName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSiteName() => $_has(3);
  @$pb.TagNumber(4)
  void clearSiteName() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get imageUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set imageUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasImageUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearImageUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get faviconUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set faviconUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasFaviconUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearFaviconUrl() => $_clearField(6);

  /// "youtube" | "spotify" | "tokuly" | "" — known providers get rich inline embeds.
  @$pb.TagNumber(7)
  $core.String get embedProvider => $_getSZ(6);
  @$pb.TagNumber(7)
  set embedProvider($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEmbedProvider() => $_has(6);
  @$pb.TagNumber(7)
  void clearEmbedProvider() => $_clearField(7);

  /// Provider-specific embed ID: the YouTube video ID; `{type}/{id}` for
  /// Spotify (`track/…`, `album/…`, `playlist/…`, `episode/…`, `show/…`,
  /// `artist/…`) and for this instance's own pages (`video/…`, `short/…`,
  /// `live/…`, `clip/…`, `note/…`, `playlist/…`, `stamps/…`, `user/…`,
  /// `channel/…`, `community/<handle>`, `community_thread/…`,
  /// `community_event/…`), which clients render natively through the API
  /// with the viewer's own permissions: the server resolves nothing of them,
  /// so a preview says nothing about content the viewer may not see.
  @$pb.TagNumber(8)
  $core.String get embedId => $_getSZ(7);
  @$pb.TagNumber(8)
  set embedId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasEmbedId() => $_has(7);
  @$pb.TagNumber(8)
  void clearEmbedId() => $_clearField(8);

  /// Pixel size of `image_url` when the page declares it; 0 when unknown.
  @$pb.TagNumber(9)
  $core.int get imageWidth => $_getIZ(8);
  @$pb.TagNumber(9)
  set imageWidth($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasImageWidth() => $_has(8);
  @$pb.TagNumber(9)
  void clearImageWidth() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get imageHeight => $_getIZ(9);
  @$pb.TagNumber(10)
  set imageHeight($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasImageHeight() => $_has(9);
  @$pb.TagNumber(10)
  void clearImageHeight() => $_clearField(10);
}

/// Attachment as embedded in messages, notes and stories.
class Attachment extends $pb.GeneratedMessage {
  factory Attachment({
    $core.String? assetId,
    AssetKind? kind,
    $core.String? url,
    $core.String? contentType,
    $fixnum.Int64? sizeBytes,
    $core.String? fileName,
    $1.Image? image,
    VideoInfo? video,
    $core.List<$core.int>? waveform,
    AssetStatus? status,
  }) {
    final result = Attachment._();
    if (assetId != null) result.assetId = assetId;
    if (kind != null) result.kind = kind;
    if (url != null) result.url = url;
    if (contentType != null) result.contentType = contentType;
    if (sizeBytes != null) result.sizeBytes = sizeBytes;
    if (fileName != null) result.fileName = fileName;
    if (image != null) result.image = image;
    if (video != null) result.video = video;
    if (waveform != null) result.waveform = waveform;
    if (status != null) result.status = status;
    return result;
  }

  Attachment._();

  factory Attachment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Attachment()..mergeFromBuffer(data, registry);
  factory Attachment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Attachment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Attachment',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: Attachment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aE<AssetKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: AssetKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOS(4, _omitFieldNames ? '' : 'contentType')
    ..aInt64(5, _omitFieldNames ? '' : 'sizeBytes')
    ..aOS(6, _omitFieldNames ? '' : 'fileName')
    ..aOM<$1.Image>(7, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<VideoInfo>(8, _omitFieldNames ? '' : 'video',
        subBuilder: VideoInfo.$_createMessage)
    ..a<$core.List<$core.int>>(
        9, _omitFieldNames ? '' : 'waveform', $pb.PbFieldType.OY)
    ..aE<AssetStatus>(10, _omitFieldNames ? '' : 'status',
        enumValues: AssetStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Attachment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Attachment copyWith(void Function(Attachment) updates) =>
      super.copyWith((message) => updates(message as Attachment)) as Attachment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Attachment() / Attachment.new instead')
  static Attachment create() => Attachment._();
  static $pb.GeneratedMessage $_createMessage() => Attachment._();
  @$core.override
  Attachment createEmptyInstance() => Attachment._();
  @$core.pragma('dart2js:noInline')
  static Attachment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Attachment>(Attachment.$_createMessage);
  static Attachment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  AssetKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(AssetKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get contentType => $_getSZ(3);
  @$pb.TagNumber(4)
  set contentType($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasContentType() => $_has(3);
  @$pb.TagNumber(4)
  void clearContentType() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get sizeBytes => $_getI64(4);
  @$pb.TagNumber(5)
  set sizeBytes($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSizeBytes() => $_has(4);
  @$pb.TagNumber(5)
  void clearSizeBytes() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get fileName => $_getSZ(5);
  @$pb.TagNumber(6)
  set fileName($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasFileName() => $_has(5);
  @$pb.TagNumber(6)
  void clearFileName() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Image get image => $_getN(6);
  @$pb.TagNumber(7)
  set image($1.Image value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasImage() => $_has(6);
  @$pb.TagNumber(7)
  void clearImage() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Image ensureImage() => $_ensure(6);

  @$pb.TagNumber(8)
  VideoInfo get video => $_getN(7);
  @$pb.TagNumber(8)
  set video(VideoInfo value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasVideo() => $_has(7);
  @$pb.TagNumber(8)
  void clearVideo() => $_clearField(8);
  @$pb.TagNumber(8)
  VideoInfo ensureVideo() => $_ensure(7);

  /// Audio waveform peaks (0-255), ~64 samples, for voice messages.
  @$pb.TagNumber(9)
  $core.List<$core.int> get waveform => $_getN(8);
  @$pb.TagNumber(9)
  set waveform($core.List<$core.int> value) => $_setBytes(8, value);
  @$pb.TagNumber(9)
  $core.bool hasWaveform() => $_has(8);
  @$pb.TagNumber(9)
  void clearWaveform() => $_clearField(9);

  @$pb.TagNumber(10)
  AssetStatus get status => $_getN(9);
  @$pb.TagNumber(10)
  set status(AssetStatus value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasStatus() => $_has(9);
  @$pb.TagNumber(10)
  void clearStatus() => $_clearField(10);
}

enum MediaEvent_Event { assetUpdated, notSet }

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
class MediaEvent extends $pb.GeneratedMessage {
  factory MediaEvent({
    Asset? assetUpdated,
  }) {
    final result = MediaEvent._();
    if (assetUpdated != null) result.assetUpdated = assetUpdated;
    return result;
  }

  MediaEvent._();

  factory MediaEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MediaEvent()..mergeFromBuffer(data, registry);
  factory MediaEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MediaEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, MediaEvent_Event> _MediaEvent_EventByTag = {
    1: MediaEvent_Event.assetUpdated,
    0: MediaEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MediaEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.media.v1'),
      createEmptyInstance: MediaEvent.$_createMessage)
    ..oo(0, [1])
    ..aOM<Asset>(1, _omitFieldNames ? '' : 'assetUpdated',
        subBuilder: Asset.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MediaEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MediaEvent copyWith(void Function(MediaEvent) updates) =>
      super.copyWith((message) => updates(message as MediaEvent)) as MediaEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MediaEvent() / MediaEvent.new instead')
  static MediaEvent create() => MediaEvent._();
  static $pb.GeneratedMessage $_createMessage() => MediaEvent._();
  @$core.override
  MediaEvent createEmptyInstance() => MediaEvent._();
  @$core.pragma('dart2js:noInline')
  static MediaEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MediaEvent>(MediaEvent.$_createMessage);
  static MediaEvent? _defaultInstance;

  @$pb.TagNumber(1)
  MediaEvent_Event whichEvent() => _MediaEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// Processing progress or completion of one of the recipient's assets.
  @$pb.TagNumber(1)
  Asset get assetUpdated => $_getN(0);
  @$pb.TagNumber(1)
  set assetUpdated(Asset value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetUpdated() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetUpdated() => $_clearField(1);
  @$pb.TagNumber(1)
  Asset ensureAssetUpdated() => $_ensure(0);
}

/// Upload flow: CreateUpload -> PUT the bytes straight to object storage (one
/// request, or part by part) -> CompleteUpload -> wait for READY through
/// WatchAsset, the realtime `MediaEvent`, or the `asset:{asset_id}` topic.
class MediaServiceApi {
  final $pb.RpcClient _client;

  MediaServiceApi(this._client);

  /// Starts an upload. Small files get a single presigned PUT; large files a
  /// multipart upload whose parts are requested with GetUploadParts.
  ///
  /// The declared content type only selects the upload recipe; the real type
  /// is detected from the bytes when the upload completes.
  ///
  /// Errors: PURPOSE_INVALID, PURPOSE_NOT_ALLOWED (purposes only the server
  /// creates, e.g. live archives), FILE_EMPTY, FILE_TOO_LARGE,
  /// UNSUPPORTED_CONTENT_TYPE, SHA256_INVALID, TOO_MANY_UPLOADS (too many
  /// unfinished uploads), UNUSED_QUOTA_EXCEEDED (the caller's uploads that
  /// nothing uses yet, this one included, would exceed the per-account
  /// allowance: attach or delete some first), DAILY_UPLOAD_LIMIT_EXCEEDED
  /// (the caller uploaded as many bytes as one account may in 24 hours,
  /// used or not), RATE_LIMITED.
  $async.Future<CreateUploadResponse> createUpload(
          $pb.ClientContext? ctx, CreateUploadRequest request) =>
      _client.invoke<CreateUploadResponse>(
          ctx, 'MediaService', 'CreateUpload', request, CreateUploadResponse());

  /// Signs part URLs of a multipart upload and reports which parts the store
  /// already holds, so an interrupted upload resumes where it stopped.
  ///
  /// Errors: UPLOAD_NOT_FOUND, UPLOAD_NOT_ACTIVE (already completed),
  /// UPLOAD_NOT_MULTIPART, PART_NUMBER_INVALID, TOO_MANY_PARTS.
  $async.Future<GetUploadPartsResponse> getUploadParts(
          $pb.ClientContext? ctx, GetUploadPartsRequest request) =>
      _client.invoke<GetUploadPartsResponse>(ctx, 'MediaService',
          'GetUploadParts', request, GetUploadPartsResponse());

  /// Finalizes the upload and queues processing. Idempotent: completing an
  /// upload again returns the asset in its current state.
  ///
  /// Errors: UPLOAD_NOT_FOUND, UPLOAD_INCOMPLETE (bytes or parts missing),
  /// PART_ETAG_MISMATCH, SIZE_MISMATCH, CHECKSUM_MISMATCH and
  /// UNSUPPORTED_CONTENT (the bytes are not what the purpose accepts). The
  /// last three also mark the asset FAILED. RATE_LIMITED when one unfinished
  /// upload is completed too often (more than 10 attempts a minute).
  $async.Future<CompleteUploadResponse> completeUpload(
          $pb.ClientContext? ctx, CompleteUploadRequest request) =>
      _client.invoke<CompleteUploadResponse>(ctx, 'MediaService',
          'CompleteUpload', request, CompleteUploadResponse());

  /// Cancels an unfinished upload and discards its bytes. Idempotent.
  ///
  /// Errors: UPLOAD_NOT_FOUND, UPLOAD_NOT_ACTIVE (use DeleteAsset instead),
  /// ASSET_IN_USE (something already refers to the upload).
  $async.Future<AbortUploadResponse> abortUpload(
          $pb.ClientContext? ctx, AbortUploadRequest request) =>
      _client.invoke<AbortUploadResponse>(
          ctx, 'MediaService', 'AbortUpload', request, AbortUploadResponse());

  /// One asset. The owner sees it in every state; everyone else only once it
  /// is READY, without the file name and without the URL of private files.
  ///
  /// Errors: ASSET_NOT_FOUND.
  $async.Future<GetAssetResponse> getAsset(
          $pb.ClientContext? ctx, GetAssetRequest request) =>
      _client.invoke<GetAssetResponse>(
          ctx, 'MediaService', 'GetAsset', request, GetAssetResponse());

  /// Up to 100 assets, in request order; unknown or invisible IDs are skipped.
  ///
  /// Errors: TOO_MANY_ASSETS.
  $async.Future<BatchGetAssetsResponse> batchGetAssets(
          $pb.ClientContext? ctx, BatchGetAssetsRequest request) =>
      _client.invoke<BatchGetAssetsResponse>(ctx, 'MediaService',
          'BatchGetAssets', request, BatchGetAssetsResponse());

  /// Stream of processing progress for one of the caller's assets: the current
  /// state first, then every change until it is READY or FAILED.
  ///
  /// Errors: ASSET_NOT_FOUND.
  $async.Future<WatchAssetResponse> watchAsset(
          $pb.ClientContext? ctx, WatchAssetRequest request) =>
      _client.invoke<WatchAssetResponse>(
          ctx, 'MediaService', 'WatchAsset', request, WatchAssetResponse());

  /// Deletes one of the caller's assets and every stored rendition of it.
  /// Only assets that nothing uses can be deleted: one that is somebody's
  /// avatar, in a message, part of a stamp pack… is released by removing or
  /// replacing that. Uploads that are never used are deleted automatically
  /// after a while, so clients need not clean up after abandoned uploads.
  ///
  /// Errors: ASSET_NOT_FOUND, ASSET_IN_USE (failed precondition).
  $async.Future<DeleteAssetResponse> deleteAsset(
          $pb.ClientContext? ctx, DeleteAssetRequest request) =>
      _client.invoke<DeleteAssetResponse>(
          ctx, 'MediaService', 'DeleteAsset', request, DeleteAssetResponse());

  /// Fetches Open Graph metadata for a URL (link previews in chat and notes).
  /// `preview` is unset when the page offers nothing to show or cannot be
  /// reached; both outcomes are cached.
  ///
  /// Errors: URL_INVALID, RATE_LIMITED.
  $async.Future<GetLinkPreviewResponse> getLinkPreview(
          $pb.ClientContext? ctx, GetLinkPreviewRequest request) =>
      _client.invoke<GetLinkPreviewResponse>(ctx, 'MediaService',
          'GetLinkPreview', request, GetLinkPreviewResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
