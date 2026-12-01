// This is a generated file - do not edit.
//
// Generated from tokuly/media/v1/media.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// What an upload is for. Determines size limits and the processing recipe.
class AssetPurpose extends $pb.ProtobufEnum {
  static const AssetPurpose ASSET_PURPOSE_UNSPECIFIED =
      AssetPurpose._(0, _omitEnumNames ? '' : 'ASSET_PURPOSE_UNSPECIFIED');
  static const AssetPurpose ASSET_PURPOSE_AVATAR =
      AssetPurpose._(1, _omitEnumNames ? '' : 'ASSET_PURPOSE_AVATAR');
  static const AssetPurpose ASSET_PURPOSE_AVATAR_VIDEO =
      AssetPurpose._(2, _omitEnumNames ? '' : 'ASSET_PURPOSE_AVATAR_VIDEO');
  static const AssetPurpose ASSET_PURPOSE_BANNER =
      AssetPurpose._(3, _omitEnumNames ? '' : 'ASSET_PURPOSE_BANNER');
  static const AssetPurpose ASSET_PURPOSE_CHAT_IMAGE =
      AssetPurpose._(4, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHAT_IMAGE');
  static const AssetPurpose ASSET_PURPOSE_CHAT_VIDEO =
      AssetPurpose._(5, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHAT_VIDEO');
  static const AssetPurpose ASSET_PURPOSE_CHAT_AUDIO =
      AssetPurpose._(6, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHAT_AUDIO');
  static const AssetPurpose ASSET_PURPOSE_CHAT_FILE =
      AssetPurpose._(7, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHAT_FILE');
  static const AssetPurpose ASSET_PURPOSE_NOTE_IMAGE =
      AssetPurpose._(8, _omitEnumNames ? '' : 'ASSET_PURPOSE_NOTE_IMAGE');
  static const AssetPurpose ASSET_PURPOSE_NOTE_VIDEO =
      AssetPurpose._(9, _omitEnumNames ? '' : 'ASSET_PURPOSE_NOTE_VIDEO');
  static const AssetPurpose ASSET_PURPOSE_STORY =
      AssetPurpose._(10, _omitEnumNames ? '' : 'ASSET_PURPOSE_STORY');
  static const AssetPurpose ASSET_PURPOSE_STAMP =
      AssetPurpose._(11, _omitEnumNames ? '' : 'ASSET_PURPOSE_STAMP');
  static const AssetPurpose ASSET_PURPOSE_VIDEO =
      AssetPurpose._(12, _omitEnumNames ? '' : 'ASSET_PURPOSE_VIDEO');
  static const AssetPurpose ASSET_PURPOSE_SHORT =
      AssetPurpose._(13, _omitEnumNames ? '' : 'ASSET_PURPOSE_SHORT');
  static const AssetPurpose ASSET_PURPOSE_THUMBNAIL =
      AssetPurpose._(14, _omitEnumNames ? '' : 'ASSET_PURPOSE_THUMBNAIL');
  static const AssetPurpose ASSET_PURPOSE_SUBTITLE =
      AssetPurpose._(15, _omitEnumNames ? '' : 'ASSET_PURPOSE_SUBTITLE');
  static const AssetPurpose ASSET_PURPOSE_PLACE_PHOTO =
      AssetPurpose._(16, _omitEnumNames ? '' : 'ASSET_PURPOSE_PLACE_PHOTO');
  static const AssetPurpose ASSET_PURPOSE_DAY_MEMO =
      AssetPurpose._(17, _omitEnumNames ? '' : 'ASSET_PURPOSE_DAY_MEMO');
  static const AssetPurpose ASSET_PURPOSE_CHANNEL_ICON =
      AssetPurpose._(18, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHANNEL_ICON');
  static const AssetPurpose ASSET_PURPOSE_CHANNEL_BANNER =
      AssetPurpose._(19, _omitEnumNames ? '' : 'ASSET_PURPOSE_CHANNEL_BANNER');
  static const AssetPurpose ASSET_PURPOSE_LIVE_ARCHIVE =
      AssetPurpose._(20, _omitEnumNames ? '' : 'ASSET_PURPOSE_LIVE_ARCHIVE');

  /// A picture in a comment: still or animated, with a size limit of its own
  /// (`TOKULY_MEDIA_MAX_COMMENT_IMAGE_MB`), rendered up to 1024 px.
  static const AssetPurpose ASSET_PURPOSE_COMMENT_IMAGE =
      AssetPurpose._(21, _omitEnumNames ? '' : 'ASSET_PURPOSE_COMMENT_IMAGE');

  /// The picture of a custom emoji: still or animated, small
  /// (`TOKULY_MEDIA_MAX_EMOJI_MB`), rendered up to 256 px.
  static const AssetPurpose ASSET_PURPOSE_CUSTOM_EMOJI =
      AssetPurpose._(22, _omitEnumNames ? '' : 'ASSET_PURPOSE_CUSTOM_EMOJI');

  /// A community's icon: still or animated, rendered up to 512 px.
  static const AssetPurpose ASSET_PURPOSE_COMMUNITY_ICON =
      AssetPurpose._(23, _omitEnumNames ? '' : 'ASSET_PURPOSE_COMMUNITY_ICON');

  /// A community's banner: a still image.
  static const AssetPurpose ASSET_PURPOSE_COMMUNITY_BANNER = AssetPurpose._(
      24, _omitEnumNames ? '' : 'ASSET_PURPOSE_COMMUNITY_BANNER');

  /// One picture of a moment's pair (back or front camera): a still image.
  static const AssetPurpose ASSET_PURPOSE_MOMENT =
      AssetPurpose._(25, _omitEnumNames ? '' : 'ASSET_PURPOSE_MOMENT');

  /// A selfie reaction to a moment (RealMoji): a still image, small
  /// (`TOKULY_MEDIA_MAX_EMOJI_MB`), rendered up to 256 px.
  static const AssetPurpose ASSET_PURPOSE_REALMOJI =
      AssetPurpose._(26, _omitEnumNames ? '' : 'ASSET_PURPOSE_REALMOJI');

  /// Location history to import (tokuly.geo.v1.ImportService): a Google
  /// Takeout ZIP, a Google Maps Timeline JSON or a GPX file, at most
  /// `TOKULY_MEDIA_MAX_LOCATION_IMPORT_MB`. Private and stored untouched;
  /// geo deletes it once it has been read.
  static const AssetPurpose ASSET_PURPOSE_LOCATION_IMPORT =
      AssetPurpose._(27, _omitEnumNames ? '' : 'ASSET_PURPOSE_LOCATION_IMPORT');

  static const $core.List<AssetPurpose> values = <AssetPurpose>[
    ASSET_PURPOSE_UNSPECIFIED,
    ASSET_PURPOSE_AVATAR,
    ASSET_PURPOSE_AVATAR_VIDEO,
    ASSET_PURPOSE_BANNER,
    ASSET_PURPOSE_CHAT_IMAGE,
    ASSET_PURPOSE_CHAT_VIDEO,
    ASSET_PURPOSE_CHAT_AUDIO,
    ASSET_PURPOSE_CHAT_FILE,
    ASSET_PURPOSE_NOTE_IMAGE,
    ASSET_PURPOSE_NOTE_VIDEO,
    ASSET_PURPOSE_STORY,
    ASSET_PURPOSE_STAMP,
    ASSET_PURPOSE_VIDEO,
    ASSET_PURPOSE_SHORT,
    ASSET_PURPOSE_THUMBNAIL,
    ASSET_PURPOSE_SUBTITLE,
    ASSET_PURPOSE_PLACE_PHOTO,
    ASSET_PURPOSE_DAY_MEMO,
    ASSET_PURPOSE_CHANNEL_ICON,
    ASSET_PURPOSE_CHANNEL_BANNER,
    ASSET_PURPOSE_LIVE_ARCHIVE,
    ASSET_PURPOSE_COMMENT_IMAGE,
    ASSET_PURPOSE_CUSTOM_EMOJI,
    ASSET_PURPOSE_COMMUNITY_ICON,
    ASSET_PURPOSE_COMMUNITY_BANNER,
    ASSET_PURPOSE_MOMENT,
    ASSET_PURPOSE_REALMOJI,
    ASSET_PURPOSE_LOCATION_IMPORT,
  ];

  static final $core.List<AssetPurpose?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 27);
  static AssetPurpose? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssetPurpose._(super.value, super.name);
}

/// What the uploaded bytes turned out to be (detected, never taken from the client).
class AssetKind extends $pb.ProtobufEnum {
  static const AssetKind ASSET_KIND_UNSPECIFIED =
      AssetKind._(0, _omitEnumNames ? '' : 'ASSET_KIND_UNSPECIFIED');

  /// Still image; served as WebP variants.
  static const AssetKind ASSET_KIND_IMAGE =
      AssetKind._(1, _omitEnumNames ? '' : 'ASSET_KIND_IMAGE');

  /// Video; served as HLS plus poster, storyboard and preview.
  static const AssetKind ASSET_KIND_VIDEO =
      AssetKind._(2, _omitEnumNames ? '' : 'ASSET_KIND_VIDEO');

  /// Audio (voice messages); served as AAC and Opus with waveform peaks.
  static const AssetKind ASSET_KIND_AUDIO =
      AssetKind._(3, _omitEnumNames ? '' : 'ASSET_KIND_AUDIO');

  /// Stored untouched: chat files and subtitles (private, presigned URL) and
  /// dotLottie stamps (public URL). Byte for byte, metadata included: a
  /// photo sent as a chat file keeps its EXIF and GPS position, so clients
  /// send photos as images (re-encoded, metadata stripped), converting
  /// formats the server cannot decode (HEIC, AVIF) to JPEG first.
  static const AssetKind ASSET_KIND_FILE =
      AssetKind._(4, _omitEnumNames ? '' : 'ASSET_KIND_FILE');

  /// Animated GIF / WebP / APNG; served as an animated WebP plus a still poster.
  static const AssetKind ASSET_KIND_ANIMATION =
      AssetKind._(5, _omitEnumNames ? '' : 'ASSET_KIND_ANIMATION');

  static const $core.List<AssetKind> values = <AssetKind>[
    ASSET_KIND_UNSPECIFIED,
    ASSET_KIND_IMAGE,
    ASSET_KIND_VIDEO,
    ASSET_KIND_AUDIO,
    ASSET_KIND_FILE,
    ASSET_KIND_ANIMATION,
  ];

  static final $core.List<AssetKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static AssetKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssetKind._(super.value, super.name);
}

class AssetStatus extends $pb.ProtobufEnum {
  static const AssetStatus ASSET_STATUS_UNSPECIFIED =
      AssetStatus._(0, _omitEnumNames ? '' : 'ASSET_STATUS_UNSPECIFIED');

  /// Upload created, bytes not complete yet.
  static const AssetStatus ASSET_STATUS_UPLOADING =
      AssetStatus._(1, _omitEnumNames ? '' : 'ASSET_STATUS_UPLOADING');

  /// Bytes stored; waiting for or undergoing processing.
  static const AssetStatus ASSET_STATUS_PROCESSING =
      AssetStatus._(2, _omitEnumNames ? '' : 'ASSET_STATUS_PROCESSING');
  static const AssetStatus ASSET_STATUS_READY =
      AssetStatus._(3, _omitEnumNames ? '' : 'ASSET_STATUS_READY');
  static const AssetStatus ASSET_STATUS_FAILED =
      AssetStatus._(4, _omitEnumNames ? '' : 'ASSET_STATUS_FAILED');

  static const $core.List<AssetStatus> values = <AssetStatus>[
    ASSET_STATUS_UNSPECIFIED,
    ASSET_STATUS_UPLOADING,
    ASSET_STATUS_PROCESSING,
    ASSET_STATUS_READY,
    ASSET_STATUS_FAILED,
  ];

  static final $core.List<AssetStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static AssetStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssetStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
