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

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $0;

import 'common.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'common.pbenum.dart';

/// Cursor pagination request. `limit` 0 means the server default (usually 30);
/// the server clamps to a per-RPC maximum. `cursor` is opaque: empty for the
/// first page, otherwise the `next_cursor` of the previous one.
class PageRequest extends $pb.GeneratedMessage {
  factory PageRequest({
    $core.int? limit,
    $core.String? cursor,
  }) {
    final result = PageRequest._();
    if (limit != null) result.limit = limit;
    if (cursor != null) result.cursor = cursor;
    return result;
  }

  PageRequest._();

  factory PageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PageRequest()..mergeFromBuffer(data, registry);
  factory PageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PageRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: PageRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..aOS(2, _omitFieldNames ? '' : 'cursor')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PageRequest copyWith(void Function(PageRequest) updates) =>
      super.copyWith((message) => updates(message as PageRequest))
          as PageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PageRequest() / PageRequest.new instead')
  static PageRequest create() => PageRequest._();
  static $pb.GeneratedMessage $_createMessage() => PageRequest._();
  @$core.override
  PageRequest createEmptyInstance() => PageRequest._();
  @$core.pragma('dart2js:noInline')
  static PageRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PageRequest>(
          PageRequest.$_createMessage);
  static PageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get cursor => $_getSZ(1);
  @$pb.TagNumber(2)
  set cursor($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCursor() => $_has(1);
  @$pb.TagNumber(2)
  void clearCursor() => $_clearField(2);
}

/// Cursor pagination result. `next_cursor` is empty when there is no more data.
class PageInfo extends $pb.GeneratedMessage {
  factory PageInfo({
    $core.String? nextCursor,
    $core.bool? hasMore,
  }) {
    final result = PageInfo._();
    if (nextCursor != null) result.nextCursor = nextCursor;
    if (hasMore != null) result.hasMore = hasMore;
    return result;
  }

  PageInfo._();

  factory PageInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PageInfo()..mergeFromBuffer(data, registry);
  factory PageInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PageInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PageInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: PageInfo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'nextCursor')
    ..aOB(2, _omitFieldNames ? '' : 'hasMore')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PageInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PageInfo copyWith(void Function(PageInfo) updates) =>
      super.copyWith((message) => updates(message as PageInfo)) as PageInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PageInfo() / PageInfo.new instead')
  static PageInfo create() => PageInfo._();
  static $pb.GeneratedMessage $_createMessage() => PageInfo._();
  @$core.override
  PageInfo createEmptyInstance() => PageInfo._();
  @$core.pragma('dart2js:noInline')
  static PageInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PageInfo>(PageInfo.$_createMessage);
  static PageInfo? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get nextCursor => $_getSZ(0);
  @$pb.TagNumber(1)
  set nextCursor($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNextCursor() => $_has(0);
  @$pb.TagNumber(1)
  void clearNextCursor() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get hasMore => $_getBF(1);
  @$pb.TagNumber(2)
  set hasMore($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHasMore() => $_has(1);
  @$pb.TagNumber(2)
  void clearHasMore() => $_clearField(2);
}

/// WGS84 coordinate.
class LatLng extends $pb.GeneratedMessage {
  factory LatLng({
    $core.double? lat,
    $core.double? lng,
  }) {
    final result = LatLng._();
    if (lat != null) result.lat = lat;
    if (lng != null) result.lng = lng;
    return result;
  }

  LatLng._();

  factory LatLng.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LatLng()..mergeFromBuffer(data, registry);
  factory LatLng.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LatLng()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LatLng',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: LatLng.$_createMessage)
    ..aD(1, _omitFieldNames ? '' : 'lat')
    ..aD(2, _omitFieldNames ? '' : 'lng')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LatLng clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LatLng copyWith(void Function(LatLng) updates) =>
      super.copyWith((message) => updates(message as LatLng)) as LatLng;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LatLng() / LatLng.new instead')
  static LatLng create() => LatLng._();
  static $pb.GeneratedMessage $_createMessage() => LatLng._();
  @$core.override
  LatLng createEmptyInstance() => LatLng._();
  @$core.pragma('dart2js:noInline')
  static LatLng getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LatLng>(LatLng.$_createMessage);
  static LatLng? _defaultInstance;

  @$pb.TagNumber(1)
  $core.double get lat => $_getN(0);
  @$pb.TagNumber(1)
  set lat($core.double value) => $_setDouble(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLat() => $_has(0);
  @$pb.TagNumber(1)
  void clearLat() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.double get lng => $_getN(1);
  @$pb.TagNumber(2)
  set lng($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLng() => $_has(1);
  @$pb.TagNumber(2)
  void clearLng() => $_clearField(2);
}

/// A rectangle on the map, given by two opposite corners.
class BoundingBox extends $pb.GeneratedMessage {
  factory BoundingBox({
    LatLng? southWest,
    LatLng? northEast,
  }) {
    final result = BoundingBox._();
    if (southWest != null) result.southWest = southWest;
    if (northEast != null) result.northEast = northEast;
    return result;
  }

  BoundingBox._();

  factory BoundingBox.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BoundingBox()..mergeFromBuffer(data, registry);
  factory BoundingBox.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BoundingBox()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BoundingBox',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: BoundingBox.$_createMessage)
    ..aOM<LatLng>(1, _omitFieldNames ? '' : 'southWest',
        subBuilder: LatLng.$_createMessage)
    ..aOM<LatLng>(2, _omitFieldNames ? '' : 'northEast',
        subBuilder: LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BoundingBox clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BoundingBox copyWith(void Function(BoundingBox) updates) =>
      super.copyWith((message) => updates(message as BoundingBox))
          as BoundingBox;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BoundingBox() / BoundingBox.new instead')
  static BoundingBox create() => BoundingBox._();
  static $pb.GeneratedMessage $_createMessage() => BoundingBox._();
  @$core.override
  BoundingBox createEmptyInstance() => BoundingBox._();
  @$core.pragma('dart2js:noInline')
  static BoundingBox getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BoundingBox>(
          BoundingBox.$_createMessage);
  static BoundingBox? _defaultInstance;

  @$pb.TagNumber(1)
  LatLng get southWest => $_getN(0);
  @$pb.TagNumber(1)
  set southWest(LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSouthWest() => $_has(0);
  @$pb.TagNumber(1)
  void clearSouthWest() => $_clearField(1);
  @$pb.TagNumber(1)
  LatLng ensureSouthWest() => $_ensure(0);

  @$pb.TagNumber(2)
  LatLng get northEast => $_getN(1);
  @$pb.TagNumber(2)
  set northEast(LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNorthEast() => $_has(1);
  @$pb.TagNumber(2)
  void clearNorthEast() => $_clearField(2);
  @$pb.TagNumber(2)
  LatLng ensureNorthEast() => $_ensure(1);
}

/// A processed image with responsive variants.
class Image extends $pb.GeneratedMessage {
  factory Image({
    $core.String? assetId,
    $core.String? url,
    $core.int? width,
    $core.int? height,
    $core.String? thumbhash,
    $core.String? dominantColor,
    $core.Iterable<ImageVariant>? variants,
  }) {
    final result = Image._();
    if (assetId != null) result.assetId = assetId;
    if (url != null) result.url = url;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    if (thumbhash != null) result.thumbhash = thumbhash;
    if (dominantColor != null) result.dominantColor = dominantColor;
    if (variants != null) result.variants.addAll(variants);
    return result;
  }

  Image._();

  factory Image.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Image()..mergeFromBuffer(data, registry);
  factory Image.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Image()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Image',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: Image.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..aI(3, _omitFieldNames ? '' : 'width')
    ..aI(4, _omitFieldNames ? '' : 'height')
    ..aOS(5, _omitFieldNames ? '' : 'thumbhash')
    ..aOS(6, _omitFieldNames ? '' : 'dominantColor')
    ..pPM<ImageVariant>(7, _omitFieldNames ? '' : 'variants',
        subBuilder: ImageVariant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Image clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Image copyWith(void Function(Image) updates) =>
      super.copyWith((message) => updates(message as Image)) as Image;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Image() / Image.new instead')
  static Image create() => Image._();
  static $pb.GeneratedMessage $_createMessage() => Image._();
  @$core.override
  Image createEmptyInstance() => Image._();
  @$core.pragma('dart2js:noInline')
  static Image getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Image>(Image.$_createMessage);
  static Image? _defaultInstance;

  /// Media asset ID (tokuly.media.v1). Empty for external images.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// Canonical URL (largest variant).
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get width => $_getIZ(2);
  @$pb.TagNumber(3)
  set width($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWidth() => $_has(2);
  @$pb.TagNumber(3)
  void clearWidth() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get height => $_getIZ(3);
  @$pb.TagNumber(4)
  set height($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHeight() => $_has(3);
  @$pb.TagNumber(4)
  void clearHeight() => $_clearField(4);

  /// ThumbHash placeholder (base64) for instant blurry previews.
  @$pb.TagNumber(5)
  $core.String get thumbhash => $_getSZ(4);
  @$pb.TagNumber(5)
  set thumbhash($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasThumbhash() => $_has(4);
  @$pb.TagNumber(5)
  void clearThumbhash() => $_clearField(5);

  /// Dominant color as #rrggbb, used for tinted cards and banners.
  @$pb.TagNumber(6)
  $core.String get dominantColor => $_getSZ(5);
  @$pb.TagNumber(6)
  set dominantColor($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDominantColor() => $_has(5);
  @$pb.TagNumber(6)
  void clearDominantColor() => $_clearField(6);

  /// Smaller renditions keyed by longest-edge size.
  @$pb.TagNumber(7)
  $pb.PbList<ImageVariant> get variants => $_getList(6);
}

/// One rendition of an `Image`.
class ImageVariant extends $pb.GeneratedMessage {
  factory ImageVariant({
    $core.int? size,
    $core.String? url,
  }) {
    final result = ImageVariant._();
    if (size != null) result.size = size;
    if (url != null) result.url = url;
    return result;
  }

  ImageVariant._();

  factory ImageVariant.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ImageVariant()..mergeFromBuffer(data, registry);
  factory ImageVariant.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ImageVariant()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ImageVariant',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: ImageVariant.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'size')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ImageVariant clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ImageVariant copyWith(void Function(ImageVariant) updates) =>
      super.copyWith((message) => updates(message as ImageVariant))
          as ImageVariant;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ImageVariant() / ImageVariant.new instead')
  static ImageVariant create() => ImageVariant._();
  static $pb.GeneratedMessage $_createMessage() => ImageVariant._();
  @$core.override
  ImageVariant createEmptyInstance() => ImageVariant._();
  @$core.pragma('dart2js:noInline')
  static ImageVariant getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ImageVariant>(
          ImageVariant.$_createMessage);
  static ImageVariant? _defaultInstance;

  /// Longest edge in pixels.
  @$pb.TagNumber(1)
  $core.int get size => $_getIZ(0);
  @$pb.TagNumber(1)
  set size($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSize() => $_has(0);
  @$pb.TagNumber(1)
  void clearSize() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);
}

/// Compact user representation embedded in other messages.
class UserSummary extends $pb.GeneratedMessage {
  factory UserSummary({
    $core.String? id,
    $core.String? handle,
    $core.String? displayName,
    Image? avatar,
    $core.String? avatarVideoUrl,
    $core.bool? verified,
    $core.bool? deleted,
    $core.bool? bot,
  }) {
    final result = UserSummary._();
    if (id != null) result.id = id;
    if (handle != null) result.handle = handle;
    if (displayName != null) result.displayName = displayName;
    if (avatar != null) result.avatar = avatar;
    if (avatarVideoUrl != null) result.avatarVideoUrl = avatarVideoUrl;
    if (verified != null) result.verified = verified;
    if (deleted != null) result.deleted = deleted;
    if (bot != null) result.bot = bot;
    return result;
  }

  UserSummary._();

  factory UserSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserSummary()..mergeFromBuffer(data, registry);
  factory UserSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UserSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: UserSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'displayName')
    ..aOM<Image>(4, _omitFieldNames ? '' : 'avatar',
        subBuilder: Image.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'avatarVideoUrl')
    ..aOB(6, _omitFieldNames ? '' : 'verified')
    ..aOB(7, _omitFieldNames ? '' : 'deleted')
    ..aOB(8, _omitFieldNames ? '' : 'bot')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserSummary copyWith(void Function(UserSummary) updates) =>
      super.copyWith((message) => updates(message as UserSummary))
          as UserSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UserSummary() / UserSummary.new instead')
  static UserSummary create() => UserSummary._();
  static $pb.GeneratedMessage $_createMessage() => UserSummary._();
  @$core.override
  UserSummary createEmptyInstance() => UserSummary._();
  @$core.pragma('dart2js:noInline')
  static UserSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UserSummary>(
          UserSummary.$_createMessage);
  static UserSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Unique handle without the leading '@'.
  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get displayName => $_getSZ(2);
  @$pb.TagNumber(3)
  set displayName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDisplayName() => $_has(2);
  @$pb.TagNumber(3)
  void clearDisplayName() => $_clearField(3);

  @$pb.TagNumber(4)
  Image get avatar => $_getN(3);
  @$pb.TagNumber(4)
  set avatar(Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAvatar() => $_has(3);
  @$pb.TagNumber(4)
  void clearAvatar() => $_clearField(4);
  @$pb.TagNumber(4)
  Image ensureAvatar() => $_ensure(3);

  /// Optional short looping face video used as an animated avatar.
  @$pb.TagNumber(5)
  $core.String get avatarVideoUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set avatarVideoUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAvatarVideoUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearAvatarVideoUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get verified => $_getBF(5);
  @$pb.TagNumber(6)
  set verified($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasVerified() => $_has(5);
  @$pb.TagNumber(6)
  void clearVerified() => $_clearField(6);

  /// True when the account is deactivated/deleted; other fields are placeholders.
  @$pb.TagNumber(7)
  $core.bool get deleted => $_getBF(6);
  @$pb.TagNumber(7)
  set deleted($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDeleted() => $_has(6);
  @$pb.TagNumber(7)
  void clearDeleted() => $_clearField(7);

  /// A bot account, never a person: clients show the bot badge next to the
  /// name (Tokuly Bot, bots of the developer platform).
  @$pb.TagNumber(8)
  $core.bool get bot => $_getBF(7);
  @$pb.TagNumber(8)
  set bot($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBot() => $_has(7);
  @$pb.TagNumber(8)
  void clearBot() => $_clearField(8);
}

/// A creator identity. One account owns a limited number of channels and can
/// act as any of them when publishing, commenting, chatting or sending gifts.
class ChannelSummary extends $pb.GeneratedMessage {
  factory ChannelSummary({
    $core.String? id,
    $core.String? handle,
    $core.String? name,
    Image? icon,
    $core.bool? verified,
    $fixnum.Int64? subscriberCount,
  }) {
    final result = ChannelSummary._();
    if (id != null) result.id = id;
    if (handle != null) result.handle = handle;
    if (name != null) result.name = name;
    if (icon != null) result.icon = icon;
    if (verified != null) result.verified = verified;
    if (subscriberCount != null) result.subscriberCount = subscriberCount;
    return result;
  }

  ChannelSummary._();

  factory ChannelSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelSummary()..mergeFromBuffer(data, registry);
  factory ChannelSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: ChannelSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOM<Image>(4, _omitFieldNames ? '' : 'icon',
        subBuilder: Image.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'verified')
    ..aInt64(6, _omitFieldNames ? '' : 'subscriberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelSummary copyWith(void Function(ChannelSummary) updates) =>
      super.copyWith((message) => updates(message as ChannelSummary))
          as ChannelSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelSummary() / ChannelSummary.new instead')
  static ChannelSummary create() => ChannelSummary._();
  static $pb.GeneratedMessage $_createMessage() => ChannelSummary._();
  @$core.override
  ChannelSummary createEmptyInstance() => ChannelSummary._();
  @$core.pragma('dart2js:noInline')
  static ChannelSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChannelSummary>(
          ChannelSummary.$_createMessage);
  static ChannelSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);

  /// Display name (not unique, unlike `handle`).
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  Image get icon => $_getN(3);
  @$pb.TagNumber(4)
  set icon(Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasIcon() => $_has(3);
  @$pb.TagNumber(4)
  void clearIcon() => $_clearField(4);
  @$pb.TagNumber(4)
  Image ensureIcon() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.bool get verified => $_getBF(4);
  @$pb.TagNumber(5)
  set verified($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasVerified() => $_has(4);
  @$pb.TagNumber(5)
  void clearVerified() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get subscriberCount => $_getI64(5);
  @$pb.TagNumber(6)
  set subscriberCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSubscriberCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubscriberCount() => $_clearField(6);
}

/// Who performed an action: always a user, optionally acting as a channel.
class Author extends $pb.GeneratedMessage {
  factory Author({
    UserSummary? user,
    ChannelSummary? channel,
  }) {
    final result = Author._();
    if (user != null) result.user = user;
    if (channel != null) result.channel = channel;
    return result;
  }

  Author._();

  factory Author.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Author()..mergeFromBuffer(data, registry);
  factory Author.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Author()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Author',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: Author.$_createMessage)
    ..aOM<UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: UserSummary.$_createMessage)
    ..aOM<ChannelSummary>(2, _omitFieldNames ? '' : 'channel',
        subBuilder: ChannelSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Author clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Author copyWith(void Function(Author) updates) =>
      super.copyWith((message) => updates(message as Author)) as Author;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Author() / Author.new instead')
  static Author create() => Author._();
  static $pb.GeneratedMessage $_createMessage() => Author._();
  @$core.override
  Author createEmptyInstance() => Author._();
  @$core.pragma('dart2js:noInline')
  static Author getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Author>(Author.$_createMessage);
  static Author? _defaultInstance;

  @$pb.TagNumber(1)
  UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  UserSummary ensureUser() => $_ensure(0);

  /// Set when the user acted with a channel identity.
  @$pb.TagNumber(2)
  ChannelSummary get channel => $_getN(1);
  @$pb.TagNumber(2)
  set channel(ChannelSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChannel() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannel() => $_clearField(2);
  @$pb.TagNumber(2)
  ChannelSummary ensureChannel() => $_ensure(1);
}

/// An audience as a visibility plus, for VISIBILITY_CIRCLE, which circle of
/// the owner (tokuly.social.v1.Circle.id). A circle that is not the owner's,
/// or a missing one, reaches nobody but the owner.
class AudienceRef extends $pb.GeneratedMessage {
  factory AudienceRef({
    Visibility? visibility,
    $core.String? circleId,
  }) {
    final result = AudienceRef._();
    if (visibility != null) result.visibility = visibility;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  AudienceRef._();

  factory AudienceRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AudienceRef()..mergeFromBuffer(data, registry);
  factory AudienceRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AudienceRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AudienceRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: AudienceRef.$_createMessage)
    ..aE<Visibility>(1, _omitFieldNames ? '' : 'visibility',
        enumValues: Visibility.values)
    ..aOS(2, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AudienceRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AudienceRef copyWith(void Function(AudienceRef) updates) =>
      super.copyWith((message) => updates(message as AudienceRef))
          as AudienceRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AudienceRef() / AudienceRef.new instead')
  static AudienceRef create() => AudienceRef._();
  static $pb.GeneratedMessage $_createMessage() => AudienceRef._();
  @$core.override
  AudienceRef createEmptyInstance() => AudienceRef._();
  @$core.pragma('dart2js:noInline')
  static AudienceRef getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AudienceRef>(
          AudienceRef.$_createMessage);
  static AudienceRef? _defaultInstance;

  @$pb.TagNumber(1)
  Visibility get visibility => $_getN(0);
  @$pb.TagNumber(1)
  set visibility(Visibility value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVisibility() => $_has(0);
  @$pb.TagNumber(1)
  void clearVisibility() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get circleId => $_getSZ(1);
  @$pb.TagNumber(2)
  set circleId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCircleId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCircleId() => $_clearField(2);
}

/// Server-written text in both languages of the app; clients show the one
/// matching their language.
class LocalizedText extends $pb.GeneratedMessage {
  factory LocalizedText({
    $core.String? ja,
    $core.String? en,
  }) {
    final result = LocalizedText._();
    if (ja != null) result.ja = ja;
    if (en != null) result.en = en;
    return result;
  }

  LocalizedText._();

  factory LocalizedText.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocalizedText()..mergeFromBuffer(data, registry);
  factory LocalizedText.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocalizedText()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LocalizedText',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: LocalizedText.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'ja')
    ..aOS(2, _omitFieldNames ? '' : 'en')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocalizedText clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocalizedText copyWith(void Function(LocalizedText) updates) =>
      super.copyWith((message) => updates(message as LocalizedText))
          as LocalizedText;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LocalizedText() / LocalizedText.new instead')
  static LocalizedText create() => LocalizedText._();
  static $pb.GeneratedMessage $_createMessage() => LocalizedText._();
  @$core.override
  LocalizedText createEmptyInstance() => LocalizedText._();
  @$core.pragma('dart2js:noInline')
  static LocalizedText getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LocalizedText>(
          LocalizedText.$_createMessage);
  static LocalizedText? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get ja => $_getSZ(0);
  @$pb.TagNumber(1)
  set ja($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasJa() => $_has(0);
  @$pb.TagNumber(1)
  void clearJa() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get en => $_getSZ(1);
  @$pb.TagNumber(2)
  set en($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEn() => $_has(1);
  @$pb.TagNumber(2)
  void clearEn() => $_clearField(2);
}

/// Polymorphic reference to a subject.
class SubjectRef extends $pb.GeneratedMessage {
  factory SubjectRef({
    SubjectType? type,
    $core.String? id,
  }) {
    final result = SubjectRef._();
    if (type != null) result.type = type;
    if (id != null) result.id = id;
    return result;
  }

  SubjectRef._();

  factory SubjectRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectRef()..mergeFromBuffer(data, registry);
  factory SubjectRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubjectRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: SubjectRef.$_createMessage)
    ..aE<SubjectType>(1, _omitFieldNames ? '' : 'type',
        enumValues: SubjectType.values)
    ..aOS(2, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectRef copyWith(void Function(SubjectRef) updates) =>
      super.copyWith((message) => updates(message as SubjectRef)) as SubjectRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubjectRef() / SubjectRef.new instead')
  static SubjectRef create() => SubjectRef._();
  static $pb.GeneratedMessage $_createMessage() => SubjectRef._();
  @$core.override
  SubjectRef createEmptyInstance() => SubjectRef._();
  @$core.pragma('dart2js:noInline')
  static SubjectRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubjectRef>(SubjectRef.$_createMessage);
  static SubjectRef? _defaultInstance;

  @$pb.TagNumber(1)
  SubjectType get type => $_getN(0);
  @$pb.TagNumber(1)
  set type(SubjectType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get id => $_getSZ(1);
  @$pb.TagNumber(2)
  set id($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasId() => $_has(1);
  @$pb.TagNumber(2)
  void clearId() => $_clearField(2);
}

/// A stamp (sticker) as embedded in messages, comments, notes and map reactions.
class StampRef extends $pb.GeneratedMessage {
  factory StampRef({
    $core.String? id,
    $core.String? packId,
    $core.String? name,
    $core.String? imageUrl,
    $core.String? animationUrl,
    StampFormat? format,
    $core.int? width,
    $core.int? height,
  }) {
    final result = StampRef._();
    if (id != null) result.id = id;
    if (packId != null) result.packId = packId;
    if (name != null) result.name = name;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (animationUrl != null) result.animationUrl = animationUrl;
    if (format != null) result.format = format;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    return result;
  }

  StampRef._();

  factory StampRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StampRef()..mergeFromBuffer(data, registry);
  factory StampRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StampRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StampRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: StampRef.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'packId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'imageUrl')
    ..aOS(5, _omitFieldNames ? '' : 'animationUrl')
    ..aE<StampFormat>(6, _omitFieldNames ? '' : 'format',
        enumValues: StampFormat.values)
    ..aI(7, _omitFieldNames ? '' : 'width')
    ..aI(8, _omitFieldNames ? '' : 'height')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StampRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StampRef copyWith(void Function(StampRef) updates) =>
      super.copyWith((message) => updates(message as StampRef)) as StampRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StampRef() / StampRef.new instead')
  static StampRef create() => StampRef._();
  static $pb.GeneratedMessage $_createMessage() => StampRef._();
  @$core.override
  StampRef createEmptyInstance() => StampRef._();
  @$core.pragma('dart2js:noInline')
  static StampRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StampRef>(StampRef.$_createMessage);
  static StampRef? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get packId => $_getSZ(1);
  @$pb.TagNumber(2)
  set packId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPackId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPackId() => $_clearField(2);

  /// Display name / alt text.
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// Static preview (WebP).
  @$pb.TagNumber(4)
  $core.String get imageUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set imageUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasImageUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearImageUrl() => $_clearField(4);

  /// Animated source when `format` is not STATIC.
  @$pb.TagNumber(5)
  $core.String get animationUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set animationUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAnimationUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearAnimationUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  StampFormat get format => $_getN(5);
  @$pb.TagNumber(6)
  set format(StampFormat value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasFormat() => $_has(5);
  @$pb.TagNumber(6)
  void clearFormat() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get width => $_getIZ(6);
  @$pb.TagNumber(7)
  set width($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWidth() => $_has(6);
  @$pb.TagNumber(7)
  void clearWidth() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get height => $_getIZ(7);
  @$pb.TagNumber(8)
  set height($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasHeight() => $_has(7);
  @$pb.TagNumber(8)
  void clearHeight() => $_clearField(8);
}

/// When a record was created and last changed.
class Timestamps extends $pb.GeneratedMessage {
  factory Timestamps({
    $0.Timestamp? createdAt,
    $0.Timestamp? updatedAt,
  }) {
    final result = Timestamps._();
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Timestamps._();

  factory Timestamps.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Timestamps()..mergeFromBuffer(data, registry);
  factory Timestamps.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Timestamps()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Timestamps',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: Timestamps.$_createMessage)
    ..aOM<$0.Timestamp>(1, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Timestamps clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Timestamps copyWith(void Function(Timestamps) updates) =>
      super.copyWith((message) => updates(message as Timestamps)) as Timestamps;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Timestamps() / Timestamps.new instead')
  static Timestamps create() => Timestamps._();
  static $pb.GeneratedMessage $_createMessage() => Timestamps._();
  @$core.override
  Timestamps createEmptyInstance() => Timestamps._();
  @$core.pragma('dart2js:noInline')
  static Timestamps getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Timestamps>(Timestamps.$_createMessage);
  static Timestamps? _defaultInstance;

  @$pb.TagNumber(1)
  $0.Timestamp get createdAt => $_getN(0);
  @$pb.TagNumber(1)
  set createdAt($0.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCreatedAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearCreatedAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.Timestamp ensureCreatedAt() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get updatedAt => $_getN(1);
  @$pb.TagNumber(2)
  set updatedAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUpdatedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearUpdatedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureUpdatedAt() => $_ensure(1);
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
