// This is a generated file - do not edit.
//
// Generated from tokuly/stamp/v1/stamp.proto.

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
import 'stamp.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'stamp.pbenum.dart';

/// A stamp with everything a picker or a pack page shows.
class Stamp extends $pb.GeneratedMessage {
  factory Stamp({
    $0.StampRef? stampRef,
    $0.Image? image,
    $core.String? emoji,
    $core.Iterable<$core.String>? keywords,
    $core.bool? personal,
    $core.bool? favorited,
    $core.bool? usable,
    $core.bool? pendingReview,
    $1.Timestamp? createdAt,
  }) {
    final result = Stamp._();
    if (stampRef != null) result.stampRef = stampRef;
    if (image != null) result.image = image;
    if (emoji != null) result.emoji = emoji;
    if (keywords != null) result.keywords.addAll(keywords);
    if (personal != null) result.personal = personal;
    if (favorited != null) result.favorited = favorited;
    if (usable != null) result.usable = usable;
    if (pendingReview != null) result.pendingReview = pendingReview;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  Stamp._();

  factory Stamp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Stamp()..mergeFromBuffer(data, registry);
  factory Stamp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Stamp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Stamp',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: Stamp.$_createMessage)
    ..aOM<$0.StampRef>(1, _omitFieldNames ? '' : 'stampRef',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<$0.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..pPS(4, _omitFieldNames ? '' : 'keywords')
    ..aOB(5, _omitFieldNames ? '' : 'personal')
    ..aOB(6, _omitFieldNames ? '' : 'favorited')
    ..aOB(7, _omitFieldNames ? '' : 'usable')
    ..aOB(8, _omitFieldNames ? '' : 'pendingReview')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Stamp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Stamp copyWith(void Function(Stamp) updates) =>
      super.copyWith((message) => updates(message as Stamp)) as Stamp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Stamp() / Stamp.new instead')
  static Stamp create() => Stamp._();
  static $pb.GeneratedMessage $_createMessage() => Stamp._();
  @$core.override
  Stamp createEmptyInstance() => Stamp._();
  @$core.pragma('dart2js:noInline')
  static Stamp getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Stamp>(Stamp.$_createMessage);
  static Stamp? _defaultInstance;

  /// The compact form other domains embed: ID, pack, name, URLs, format, size.
  /// `stamp_ref.pack_id` is empty for personal stamps.
  @$pb.TagNumber(1)
  $0.StampRef get stampRef => $_getN(0);
  @$pb.TagNumber(1)
  set stampRef($0.StampRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStampRef() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampRef() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.StampRef ensureStampRef() => $_ensure(0);

  /// The processed image: smaller variants for grids and a thumbhash placeholder.
  @$pb.TagNumber(2)
  $0.Image get image => $_getN(1);
  @$pb.TagNumber(2)
  set image($0.Image value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasImage() => $_has(1);
  @$pb.TagNumber(2)
  void clearImage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Image ensureImage() => $_ensure(1);

  /// One emoji this stamp stands for. Pickers suggest the stamp when the user
  /// types it. May be empty.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// Search words, lowercase, at most 10.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get keywords => $_getList(3);

  /// True for a personal stamp.
  @$pb.TagNumber(5)
  $core.bool get personal => $_getBF(4);
  @$pb.TagNumber(5)
  set personal($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPersonal() => $_has(4);
  @$pb.TagNumber(5)
  void clearPersonal() => $_clearField(5);

  /// The caller marked it as a favourite.
  @$pb.TagNumber(6)
  $core.bool get favorited => $_getBF(5);
  @$pb.TagNumber(6)
  set favorited($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasFavorited() => $_has(5);
  @$pb.TagNumber(6)
  void clearFavorited() => $_clearField(6);

  /// The caller may send it right now.
  @$pb.TagNumber(7)
  $core.bool get usable => $_getBF(6);
  @$pb.TagNumber(7)
  set usable($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasUsable() => $_has(6);
  @$pb.TagNumber(7)
  void clearUsable() => $_clearField(7);

  /// Added after the last review: only the creator and moderators see it until
  /// the pack is approved.
  @$pb.TagNumber(8)
  $core.bool get pendingReview => $_getBF(7);
  @$pb.TagNumber(8)
  set pendingReview($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPendingReview() => $_has(7);
  @$pb.TagNumber(8)
  void clearPendingReview() => $_clearField(8);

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
}

/// What the caller has to do with a pack.
class PackViewerState extends $pb.GeneratedMessage {
  factory PackViewerState({
    $core.bool? installed,
    $core.bool? owned,
    $core.bool? canManage,
    $core.bool? usable,
  }) {
    final result = PackViewerState._();
    if (installed != null) result.installed = installed;
    if (owned != null) result.owned = owned;
    if (canManage != null) result.canManage = canManage;
    if (usable != null) result.usable = usable;
    return result;
  }

  PackViewerState._();

  factory PackViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackViewerState()..mergeFromBuffer(data, registry);
  factory PackViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PackViewerState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: PackViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'installed')
    ..aOB(2, _omitFieldNames ? '' : 'owned')
    ..aOB(3, _omitFieldNames ? '' : 'canManage')
    ..aOB(4, _omitFieldNames ? '' : 'usable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackViewerState copyWith(void Function(PackViewerState) updates) =>
      super.copyWith((message) => updates(message as PackViewerState))
          as PackViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PackViewerState() / PackViewerState.new instead')
  static PackViewerState create() => PackViewerState._();
  static $pb.GeneratedMessage $_createMessage() => PackViewerState._();
  @$core.override
  PackViewerState createEmptyInstance() => PackViewerState._();
  @$core.pragma('dart2js:noInline')
  static PackViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PackViewerState>(
          PackViewerState.$_createMessage);
  static PackViewerState? _defaultInstance;

  /// In the caller's library (shown in their picker).
  @$pb.TagNumber(1)
  $core.bool get installed => $_getBF(0);
  @$pb.TagNumber(1)
  set installed($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInstalled() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstalled() => $_clearField(1);

  /// Bought with coins. Stays true after uninstalling.
  @$pb.TagNumber(2)
  $core.bool get owned => $_getBF(1);
  @$pb.TagNumber(2)
  set owned($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwned() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwned() => $_clearField(2);

  /// The caller may edit the pack: its creator, or an admin for official packs.
  @$pb.TagNumber(3)
  $core.bool get canManage => $_getBF(2);
  @$pb.TagNumber(3)
  set canManage($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCanManage() => $_has(2);
  @$pb.TagNumber(3)
  void clearCanManage() => $_clearField(3);

  /// The caller may send the pack's stamps.
  @$pb.TagNumber(4)
  $core.bool get usable => $_getBF(3);
  @$pb.TagNumber(4)
  set usable($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUsable() => $_has(3);
  @$pb.TagNumber(4)
  void clearUsable() => $_clearField(4);
}

/// A pack as shown on store shelves, in search results and in the library.
class PackSummary extends $pb.GeneratedMessage {
  factory PackSummary({
    $core.String? id,
    $core.String? shortId,
    $core.String? name,
    $0.Image? cover,
    $0.UserSummary? creator,
    $core.bool? official,
    $core.int? price,
    $core.int? stampCount,
    $core.bool? animated,
    $core.Iterable<$core.String>? tags,
    PackStatus? status,
    $core.bool? featured,
    $fixnum.Int64? installCount,
    $fixnum.Int64? sendCount,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? commentCount,
    $1.Timestamp? publishedAt,
    $core.Iterable<$0.StampRef>? previews,
    PackViewerState? viewer,
  }) {
    final result = PackSummary._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (name != null) result.name = name;
    if (cover != null) result.cover = cover;
    if (creator != null) result.creator = creator;
    if (official != null) result.official = official;
    if (price != null) result.price = price;
    if (stampCount != null) result.stampCount = stampCount;
    if (animated != null) result.animated = animated;
    if (tags != null) result.tags.addAll(tags);
    if (status != null) result.status = status;
    if (featured != null) result.featured = featured;
    if (installCount != null) result.installCount = installCount;
    if (sendCount != null) result.sendCount = sendCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (previews != null) result.previews.addAll(previews);
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  PackSummary._();

  factory PackSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackSummary()..mergeFromBuffer(data, registry);
  factory PackSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PackSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: PackSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'creator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'official')
    ..aI(7, _omitFieldNames ? '' : 'price')
    ..aI(8, _omitFieldNames ? '' : 'stampCount')
    ..aOB(9, _omitFieldNames ? '' : 'animated')
    ..pPS(10, _omitFieldNames ? '' : 'tags')
    ..aE<PackStatus>(11, _omitFieldNames ? '' : 'status',
        enumValues: PackStatus.values)
    ..aOB(12, _omitFieldNames ? '' : 'featured')
    ..aInt64(13, _omitFieldNames ? '' : 'installCount')
    ..aInt64(14, _omitFieldNames ? '' : 'sendCount')
    ..aInt64(15, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(16, _omitFieldNames ? '' : 'commentCount')
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<$0.StampRef>(18, _omitFieldNames ? '' : 'previews',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<PackViewerState>(19, _omitFieldNames ? '' : 'viewer',
        subBuilder: PackViewerState.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackSummary copyWith(void Function(PackSummary) updates) =>
      super.copyWith((message) => updates(message as PackSummary))
          as PackSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PackSummary() / PackSummary.new instead')
  static PackSummary create() => PackSummary._();
  static $pb.GeneratedMessage $_createMessage() => PackSummary._();
  @$core.override
  PackSummary createEmptyInstance() => PackSummary._();
  @$core.pragma('dart2js:noInline')
  static PackSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PackSummary>(
          PackSummary.$_createMessage);
  static PackSummary? _defaultInstance;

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
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// The cover stamp's image (the creator's pick, otherwise the first stamp).
  /// Unset while the pack has no stamps.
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

  /// Unset for official packs.
  @$pb.TagNumber(5)
  $0.UserSummary get creator => $_getN(4);
  @$pb.TagNumber(5)
  set creator($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreator() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreator() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureCreator() => $_ensure(4);

  /// Made by the Tokuly team.
  @$pb.TagNumber(6)
  $core.bool get official => $_getBF(5);
  @$pb.TagNumber(6)
  set official($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasOfficial() => $_has(5);
  @$pb.TagNumber(6)
  void clearOfficial() => $_clearField(6);

  /// Price in coins; 0 = free.
  @$pb.TagNumber(7)
  $core.int get price => $_getIZ(6);
  @$pb.TagNumber(7)
  set price($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPrice() => $_has(6);
  @$pb.TagNumber(7)
  void clearPrice() => $_clearField(7);

  /// Stamps the caller can see (creators also count stamps awaiting review).
  @$pb.TagNumber(8)
  $core.int get stampCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set stampCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasStampCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearStampCount() => $_clearField(8);

  /// At least one stamp is animated or Lottie.
  @$pb.TagNumber(9)
  $core.bool get animated => $_getBF(8);
  @$pb.TagNumber(9)
  set animated($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAnimated() => $_has(8);
  @$pb.TagNumber(9)
  void clearAnimated() => $_clearField(9);

  /// Lowercase tags without '#'.
  @$pb.TagNumber(10)
  $pb.PbList<$core.String> get tags => $_getList(9);

  @$pb.TagNumber(11)
  PackStatus get status => $_getN(10);
  @$pb.TagNumber(11)
  set status(PackStatus value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStatus() => $_has(10);
  @$pb.TagNumber(11)
  void clearStatus() => $_clearField(11);

  /// Picked by the team for the store's featured shelf.
  @$pb.TagNumber(12)
  $core.bool get featured => $_getBF(11);
  @$pb.TagNumber(12)
  set featured($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasFeatured() => $_has(11);
  @$pb.TagNumber(12)
  void clearFeatured() => $_clearField(12);

  /// People who currently have the pack installed (the creator is not counted).
  @$pb.TagNumber(13)
  $fixnum.Int64 get installCount => $_getI64(12);
  @$pb.TagNumber(13)
  set installCount($fixnum.Int64 value) => $_setInt64(12, value);
  @$pb.TagNumber(13)
  $core.bool hasInstallCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearInstallCount() => $_clearField(13);

  /// Times its stamps were sent by people other than its creator. Refreshed
  /// every few minutes.
  @$pb.TagNumber(14)
  $fixnum.Int64 get sendCount => $_getI64(13);
  @$pb.TagNumber(14)
  set sendCount($fixnum.Int64 value) => $_setInt64(13, value);
  @$pb.TagNumber(14)
  $core.bool hasSendCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearSendCount() => $_clearField(14);

  @$pb.TagNumber(15)
  $fixnum.Int64 get likeCount => $_getI64(14);
  @$pb.TagNumber(15)
  set likeCount($fixnum.Int64 value) => $_setInt64(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLikeCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearLikeCount() => $_clearField(15);

  @$pb.TagNumber(16)
  $fixnum.Int64 get commentCount => $_getI64(15);
  @$pb.TagNumber(16)
  set commentCount($fixnum.Int64 value) => $_setInt64(15, value);
  @$pb.TagNumber(16)
  $core.bool hasCommentCount() => $_has(15);
  @$pb.TagNumber(16)
  void clearCommentCount() => $_clearField(16);

  /// When it last went live in the store. Unset if it never did.
  @$pb.TagNumber(17)
  $1.Timestamp get publishedAt => $_getN(16);
  @$pb.TagNumber(17)
  set publishedAt($1.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasPublishedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearPublishedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $1.Timestamp ensurePublishedAt() => $_ensure(16);

  /// The first few stamps, for cards.
  @$pb.TagNumber(18)
  $pb.PbList<$0.StampRef> get previews => $_getList(17);

  /// Unset for anonymous callers.
  @$pb.TagNumber(19)
  PackViewerState get viewer => $_getN(18);
  @$pb.TagNumber(19)
  set viewer(PackViewerState value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasViewer() => $_has(18);
  @$pb.TagNumber(19)
  void clearViewer() => $_clearField(19);
  @$pb.TagNumber(19)
  PackViewerState ensureViewer() => $_ensure(18);
}

/// Review state of a pack. Only sent to people who may manage the pack and to moderators.
class PackReview extends $pb.GeneratedMessage {
  factory PackReview({
    $1.Timestamp? submittedAt,
    $1.Timestamp? reviewedAt,
    $core.String? note,
    $core.int? pendingStampCount,
    $core.bool? needsReview,
  }) {
    final result = PackReview._();
    if (submittedAt != null) result.submittedAt = submittedAt;
    if (reviewedAt != null) result.reviewedAt = reviewedAt;
    if (note != null) result.note = note;
    if (pendingStampCount != null) result.pendingStampCount = pendingStampCount;
    if (needsReview != null) result.needsReview = needsReview;
    return result;
  }

  PackReview._();

  factory PackReview.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackReview()..mergeFromBuffer(data, registry);
  factory PackReview.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PackReview()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PackReview',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: PackReview.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'submittedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'reviewedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..aI(4, _omitFieldNames ? '' : 'pendingStampCount')
    ..aOB(5, _omitFieldNames ? '' : 'needsReview')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackReview clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PackReview copyWith(void Function(PackReview) updates) =>
      super.copyWith((message) => updates(message as PackReview)) as PackReview;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PackReview() / PackReview.new instead')
  static PackReview create() => PackReview._();
  static $pb.GeneratedMessage $_createMessage() => PackReview._();
  @$core.override
  PackReview createEmptyInstance() => PackReview._();
  @$core.pragma('dart2js:noInline')
  static PackReview getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PackReview>(PackReview.$_createMessage);
  static PackReview? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get submittedAt => $_getN(0);
  @$pb.TagNumber(1)
  set submittedAt($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubmittedAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubmittedAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureSubmittedAt() => $_ensure(0);

  /// When a moderator last decided on it.
  @$pb.TagNumber(2)
  $1.Timestamp get reviewedAt => $_getN(1);
  @$pb.TagNumber(2)
  set reviewedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReviewedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearReviewedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureReviewedAt() => $_ensure(1);

  /// The moderator's reason when the pack is REJECTED or REMOVED; empty otherwise.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);

  /// Stamps not yet approved.
  @$pb.TagNumber(4)
  $core.int get pendingStampCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set pendingStampCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPendingStampCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearPendingStampCount() => $_clearField(4);

  /// Submitting will send the pack to a moderator (false: it publishes immediately).
  @$pb.TagNumber(5)
  $core.bool get needsReview => $_getBF(4);
  @$pb.TagNumber(5)
  set needsReview($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasNeedsReview() => $_has(4);
  @$pb.TagNumber(5)
  void clearNeedsReview() => $_clearField(5);
}

/// A pack with its stamps.
class Pack extends $pb.GeneratedMessage {
  factory Pack({
    PackSummary? summary,
    $core.String? description,
    $core.Iterable<Stamp>? stamps,
    $core.String? coverStampId,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    PackReview? review,
  }) {
    final result = Pack._();
    if (summary != null) result.summary = summary;
    if (description != null) result.description = description;
    if (stamps != null) result.stamps.addAll(stamps);
    if (coverStampId != null) result.coverStampId = coverStampId;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (review != null) result.review = review;
    return result;
  }

  Pack._();

  factory Pack.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pack()..mergeFromBuffer(data, registry);
  factory Pack.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pack()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Pack',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: Pack.$_createMessage)
    ..aOM<PackSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: PackSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPM<Stamp>(3, _omitFieldNames ? '' : 'stamps',
        subBuilder: Stamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'coverStampId')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<PackReview>(7, _omitFieldNames ? '' : 'review',
        subBuilder: PackReview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pack clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pack copyWith(void Function(Pack) updates) =>
      super.copyWith((message) => updates(message as Pack)) as Pack;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Pack() / Pack.new instead')
  static Pack create() => Pack._();
  static $pb.GeneratedMessage $_createMessage() => Pack._();
  @$core.override
  Pack createEmptyInstance() => Pack._();
  @$core.pragma('dart2js:noInline')
  static Pack getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Pack>(Pack.$_createMessage);
  static Pack? _defaultInstance;

  @$pb.TagNumber(1)
  PackSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(PackSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  PackSummary ensureSummary() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// In the creator's order. People who cannot manage the pack only get approved stamps.
  @$pb.TagNumber(3)
  $pb.PbList<Stamp> get stamps => $_getList(2);

  /// The stamp chosen as cover; empty when the first stamp is used.
  @$pb.TagNumber(4)
  $core.String get coverStampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set coverStampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCoverStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearCoverStampId() => $_clearField(4);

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

  @$pb.TagNumber(6)
  $1.Timestamp get updatedAt => $_getN(5);
  @$pb.TagNumber(6)
  set updatedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasUpdatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearUpdatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureUpdatedAt() => $_ensure(5);

  /// Unset for ordinary viewers.
  @$pb.TagNumber(7)
  PackReview get review => $_getN(6);
  @$pb.TagNumber(7)
  set review(PackReview value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasReview() => $_has(6);
  @$pb.TagNumber(7)
  void clearReview() => $_clearField(7);
  @$pb.TagNumber(7)
  PackReview ensureReview() => $_ensure(6);
}

/// A list of tags, as a message so that "not sent" differs from "empty".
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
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

/// A list of stamp keywords, as a message so that "not sent" differs from "empty".
class KeywordList extends $pb.GeneratedMessage {
  factory KeywordList({
    $core.Iterable<$core.String>? keywords,
  }) {
    final result = KeywordList._();
    if (keywords != null) result.keywords.addAll(keywords);
    return result;
  }

  KeywordList._();

  factory KeywordList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KeywordList()..mergeFromBuffer(data, registry);
  factory KeywordList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KeywordList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KeywordList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: KeywordList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'keywords')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KeywordList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KeywordList copyWith(void Function(KeywordList) updates) =>
      super.copyWith((message) => updates(message as KeywordList))
          as KeywordList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KeywordList() / KeywordList.new instead')
  static KeywordList create() => KeywordList._();
  static $pb.GeneratedMessage $_createMessage() => KeywordList._();
  @$core.override
  KeywordList createEmptyInstance() => KeywordList._();
  @$core.pragma('dart2js:noInline')
  static KeywordList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<KeywordList>(
          KeywordList.$_createMessage);
  static KeywordList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get keywords => $_getList(0);
}

class TagCount extends $pb.GeneratedMessage {
  factory TagCount({
    $core.String? tag,
    $core.int? packCount,
  }) {
    final result = TagCount._();
    if (tag != null) result.tag = tag;
    if (packCount != null) result.packCount = packCount;
    return result;
  }

  TagCount._();

  factory TagCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagCount()..mergeFromBuffer(data, registry);
  factory TagCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TagCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TagCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: TagCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aI(2, _omitFieldNames ? '' : 'packCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TagCount copyWith(void Function(TagCount) updates) =>
      super.copyWith((message) => updates(message as TagCount)) as TagCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TagCount() / TagCount.new instead')
  static TagCount create() => TagCount._();
  static $pb.GeneratedMessage $_createMessage() => TagCount._();
  @$core.override
  TagCount createEmptyInstance() => TagCount._();
  @$core.pragma('dart2js:noInline')
  static TagCount getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TagCount>(TagCount.$_createMessage);
  static TagCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Published packs carrying the tag.
  @$pb.TagNumber(2)
  $core.int get packCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set packCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPackCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPackCount() => $_clearField(2);
}

class GetStoreHomeRequest extends $pb.GeneratedMessage {
  factory GetStoreHomeRequest() => GetStoreHomeRequest._();

  GetStoreHomeRequest._();

  factory GetStoreHomeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoreHomeRequest()..mergeFromBuffer(data, registry);
  factory GetStoreHomeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoreHomeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoreHomeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetStoreHomeRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoreHomeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoreHomeRequest copyWith(void Function(GetStoreHomeRequest) updates) =>
      super.copyWith((message) => updates(message as GetStoreHomeRequest))
          as GetStoreHomeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetStoreHomeRequest() / GetStoreHomeRequest.new instead')
  static GetStoreHomeRequest create() => GetStoreHomeRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStoreHomeRequest._();
  @$core.override
  GetStoreHomeRequest createEmptyInstance() => GetStoreHomeRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStoreHomeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoreHomeRequest>(
          GetStoreHomeRequest.$_createMessage);
  static GetStoreHomeRequest? _defaultInstance;
}

class GetStoreHomeResponse extends $pb.GeneratedMessage {
  factory GetStoreHomeResponse({
    $core.Iterable<PackSummary>? featured,
    $core.Iterable<PackSummary>? popular,
    $core.Iterable<PackSummary>? newest,
    $core.Iterable<TagCount>? tags,
  }) {
    final result = GetStoreHomeResponse._();
    if (featured != null) result.featured.addAll(featured);
    if (popular != null) result.popular.addAll(popular);
    if (newest != null) result.newest.addAll(newest);
    if (tags != null) result.tags.addAll(tags);
    return result;
  }

  GetStoreHomeResponse._();

  factory GetStoreHomeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoreHomeResponse()..mergeFromBuffer(data, registry);
  factory GetStoreHomeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoreHomeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoreHomeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetStoreHomeResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'featured',
        subBuilder: PackSummary.$_createMessage)
    ..pPM<PackSummary>(2, _omitFieldNames ? '' : 'popular',
        subBuilder: PackSummary.$_createMessage)
    ..pPM<PackSummary>(3, _omitFieldNames ? '' : 'newest',
        subBuilder: PackSummary.$_createMessage)
    ..pPM<TagCount>(4, _omitFieldNames ? '' : 'tags',
        subBuilder: TagCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoreHomeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoreHomeResponse copyWith(void Function(GetStoreHomeResponse) updates) =>
      super.copyWith((message) => updates(message as GetStoreHomeResponse))
          as GetStoreHomeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStoreHomeResponse() / GetStoreHomeResponse.new instead')
  static GetStoreHomeResponse create() => GetStoreHomeResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStoreHomeResponse._();
  @$core.override
  GetStoreHomeResponse createEmptyInstance() => GetStoreHomeResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStoreHomeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoreHomeResponse>(
          GetStoreHomeResponse.$_createMessage);
  static GetStoreHomeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get featured => $_getList(0);

  @$pb.TagNumber(2)
  $pb.PbList<PackSummary> get popular => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<PackSummary> get newest => $_getList(2);

  @$pb.TagNumber(4)
  $pb.PbList<TagCount> get tags => $_getList(3);
}

class ListStorePacksRequest extends $pb.GeneratedMessage {
  factory ListStorePacksRequest({
    StoreSection? section,
    $core.String? tag,
    PriceFilter? price,
    $0.PageRequest? page,
  }) {
    final result = ListStorePacksRequest._();
    if (section != null) result.section = section;
    if (tag != null) result.tag = tag;
    if (price != null) result.price = price;
    if (page != null) result.page = page;
    return result;
  }

  ListStorePacksRequest._();

  factory ListStorePacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStorePacksRequest()..mergeFromBuffer(data, registry);
  factory ListStorePacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStorePacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStorePacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListStorePacksRequest.$_createMessage)
    ..aE<StoreSection>(1, _omitFieldNames ? '' : 'section',
        enumValues: StoreSection.values)
    ..aOS(2, _omitFieldNames ? '' : 'tag')
    ..aE<PriceFilter>(3, _omitFieldNames ? '' : 'price',
        enumValues: PriceFilter.values)
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStorePacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStorePacksRequest copyWith(
          void Function(ListStorePacksRequest) updates) =>
      super.copyWith((message) => updates(message as ListStorePacksRequest))
          as ListStorePacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStorePacksRequest() / ListStorePacksRequest.new instead')
  static ListStorePacksRequest create() => ListStorePacksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStorePacksRequest._();
  @$core.override
  ListStorePacksRequest createEmptyInstance() => ListStorePacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStorePacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStorePacksRequest>(
          ListStorePacksRequest.$_createMessage);
  static ListStorePacksRequest? _defaultInstance;

  @$pb.TagNumber(1)
  StoreSection get section => $_getN(0);
  @$pb.TagNumber(1)
  set section(StoreSection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSection() => $_has(0);
  @$pb.TagNumber(1)
  void clearSection() => $_clearField(1);

  /// Only packs with this tag. Empty = all.
  @$pb.TagNumber(2)
  $core.String get tag => $_getSZ(1);
  @$pb.TagNumber(2)
  set tag($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTag() => $_has(1);
  @$pb.TagNumber(2)
  void clearTag() => $_clearField(2);

  @$pb.TagNumber(3)
  PriceFilter get price => $_getN(2);
  @$pb.TagNumber(3)
  set price(PriceFilter value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPrice() => $_has(2);
  @$pb.TagNumber(3)
  void clearPrice() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.PageRequest get page => $_getN(3);
  @$pb.TagNumber(4)
  set page($0.PageRequest value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPage() => $_has(3);
  @$pb.TagNumber(4)
  void clearPage() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.PageRequest ensurePage() => $_ensure(3);
}

class ListStorePacksResponse extends $pb.GeneratedMessage {
  factory ListStorePacksResponse({
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = ListStorePacksResponse._();
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  ListStorePacksResponse._();

  factory ListStorePacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStorePacksResponse()..mergeFromBuffer(data, registry);
  factory ListStorePacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStorePacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStorePacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListStorePacksResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStorePacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStorePacksResponse copyWith(
          void Function(ListStorePacksResponse) updates) =>
      super.copyWith((message) => updates(message as ListStorePacksResponse))
          as ListStorePacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStorePacksResponse() / ListStorePacksResponse.new instead')
  static ListStorePacksResponse create() => ListStorePacksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStorePacksResponse._();
  @$core.override
  ListStorePacksResponse createEmptyInstance() => ListStorePacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStorePacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStorePacksResponse>(
          ListStorePacksResponse.$_createMessage);
  static ListStorePacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get packs => $_getList(0);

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

class SearchPacksRequest extends $pb.GeneratedMessage {
  factory SearchPacksRequest({
    $core.String? query,
    PriceFilter? price,
    $0.PageRequest? page,
  }) {
    final result = SearchPacksRequest._();
    if (query != null) result.query = query;
    if (price != null) result.price = price;
    if (page != null) result.page = page;
    return result;
  }

  SearchPacksRequest._();

  factory SearchPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPacksRequest()..mergeFromBuffer(data, registry);
  factory SearchPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SearchPacksRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aE<PriceFilter>(2, _omitFieldNames ? '' : 'price',
        enumValues: PriceFilter.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPacksRequest copyWith(void Function(SearchPacksRequest) updates) =>
      super.copyWith((message) => updates(message as SearchPacksRequest))
          as SearchPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchPacksRequest() / SearchPacksRequest.new instead')
  static SearchPacksRequest create() => SearchPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchPacksRequest._();
  @$core.override
  SearchPacksRequest createEmptyInstance() => SearchPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchPacksRequest>(
          SearchPacksRequest.$_createMessage);
  static SearchPacksRequest? _defaultInstance;

  /// 1-64 characters. A leading '#' searches tags only.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  @$pb.TagNumber(2)
  PriceFilter get price => $_getN(1);
  @$pb.TagNumber(2)
  set price(PriceFilter value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPrice() => $_has(1);
  @$pb.TagNumber(2)
  void clearPrice() => $_clearField(2);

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

class SearchPacksResponse extends $pb.GeneratedMessage {
  factory SearchPacksResponse({
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = SearchPacksResponse._();
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  SearchPacksResponse._();

  factory SearchPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPacksResponse()..mergeFromBuffer(data, registry);
  factory SearchPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SearchPacksResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPacksResponse copyWith(void Function(SearchPacksResponse) updates) =>
      super.copyWith((message) => updates(message as SearchPacksResponse))
          as SearchPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SearchPacksResponse() / SearchPacksResponse.new instead')
  static SearchPacksResponse create() => SearchPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchPacksResponse._();
  @$core.override
  SearchPacksResponse createEmptyInstance() => SearchPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchPacksResponse>(
          SearchPacksResponse.$_createMessage);
  static SearchPacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get packs => $_getList(0);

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

class ListPopularTagsRequest extends $pb.GeneratedMessage {
  factory ListPopularTagsRequest({
    $core.int? limit,
  }) {
    final result = ListPopularTagsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListPopularTagsRequest._();

  factory ListPopularTagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularTagsRequest()..mergeFromBuffer(data, registry);
  factory ListPopularTagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularTagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPopularTagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPopularTagsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularTagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularTagsRequest copyWith(
          void Function(ListPopularTagsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPopularTagsRequest))
          as ListPopularTagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPopularTagsRequest() / ListPopularTagsRequest.new instead')
  static ListPopularTagsRequest create() => ListPopularTagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPopularTagsRequest._();
  @$core.override
  ListPopularTagsRequest createEmptyInstance() => ListPopularTagsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPopularTagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPopularTagsRequest>(
          ListPopularTagsRequest.$_createMessage);
  static ListPopularTagsRequest? _defaultInstance;

  /// 0 = 30; at most 100.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListPopularTagsResponse extends $pb.GeneratedMessage {
  factory ListPopularTagsResponse({
    $core.Iterable<TagCount>? tags,
  }) {
    final result = ListPopularTagsResponse._();
    if (tags != null) result.tags.addAll(tags);
    return result;
  }

  ListPopularTagsResponse._();

  factory ListPopularTagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularTagsResponse()..mergeFromBuffer(data, registry);
  factory ListPopularTagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularTagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPopularTagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPopularTagsResponse.$_createMessage)
    ..pPM<TagCount>(1, _omitFieldNames ? '' : 'tags',
        subBuilder: TagCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularTagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularTagsResponse copyWith(
          void Function(ListPopularTagsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPopularTagsResponse))
          as ListPopularTagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPopularTagsResponse() / ListPopularTagsResponse.new instead')
  static ListPopularTagsResponse create() => ListPopularTagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPopularTagsResponse._();
  @$core.override
  ListPopularTagsResponse createEmptyInstance() => ListPopularTagsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPopularTagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPopularTagsResponse>(
          ListPopularTagsResponse.$_createMessage);
  static ListPopularTagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TagCount> get tags => $_getList(0);
}

class ListCreatorPacksRequest extends $pb.GeneratedMessage {
  factory ListCreatorPacksRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListCreatorPacksRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListCreatorPacksRequest._();

  factory ListCreatorPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCreatorPacksRequest()..mergeFromBuffer(data, registry);
  factory ListCreatorPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCreatorPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCreatorPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListCreatorPacksRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCreatorPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCreatorPacksRequest copyWith(
          void Function(ListCreatorPacksRequest) updates) =>
      super.copyWith((message) => updates(message as ListCreatorPacksRequest))
          as ListCreatorPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCreatorPacksRequest() / ListCreatorPacksRequest.new instead')
  static ListCreatorPacksRequest create() => ListCreatorPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCreatorPacksRequest._();
  @$core.override
  ListCreatorPacksRequest createEmptyInstance() => ListCreatorPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCreatorPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCreatorPacksRequest>(
          ListCreatorPacksRequest.$_createMessage);
  static ListCreatorPacksRequest? _defaultInstance;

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

class ListCreatorPacksResponse extends $pb.GeneratedMessage {
  factory ListCreatorPacksResponse({
    $0.UserSummary? creator,
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = ListCreatorPacksResponse._();
    if (creator != null) result.creator = creator;
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  ListCreatorPacksResponse._();

  factory ListCreatorPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCreatorPacksResponse()..mergeFromBuffer(data, registry);
  factory ListCreatorPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCreatorPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCreatorPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListCreatorPacksResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'creator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPM<PackSummary>(2, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCreatorPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCreatorPacksResponse copyWith(
          void Function(ListCreatorPacksResponse) updates) =>
      super.copyWith((message) => updates(message as ListCreatorPacksResponse))
          as ListCreatorPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCreatorPacksResponse() / ListCreatorPacksResponse.new instead')
  static ListCreatorPacksResponse create() => ListCreatorPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCreatorPacksResponse._();
  @$core.override
  ListCreatorPacksResponse createEmptyInstance() =>
      ListCreatorPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCreatorPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCreatorPacksResponse>(
          ListCreatorPacksResponse.$_createMessage);
  static ListCreatorPacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get creator => $_getN(0);
  @$pb.TagNumber(1)
  set creator($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCreator() => $_has(0);
  @$pb.TagNumber(1)
  void clearCreator() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureCreator() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<PackSummary> get packs => $_getList(1);

  @$pb.TagNumber(3)
  $0.PageInfo get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageInfo value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageInfo ensurePage() => $_ensure(2);
}

class GetPackRequest extends $pb.GeneratedMessage {
  factory GetPackRequest({
    $core.String? packId,
  }) {
    final result = GetPackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  GetPackRequest._();

  factory GetPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackRequest()..mergeFromBuffer(data, registry);
  factory GetPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackRequest copyWith(void Function(GetPackRequest) updates) =>
      super.copyWith((message) => updates(message as GetPackRequest))
          as GetPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPackRequest() / GetPackRequest.new instead')
  static GetPackRequest create() => GetPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPackRequest._();
  @$core.override
  GetPackRequest createEmptyInstance() => GetPackRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPackRequest>(
          GetPackRequest.$_createMessage);
  static GetPackRequest? _defaultInstance;

  /// UUID or short ID.
  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class GetPackResponse extends $pb.GeneratedMessage {
  factory GetPackResponse({
    Pack? pack,
  }) {
    final result = GetPackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  GetPackResponse._();

  factory GetPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackResponse()..mergeFromBuffer(data, registry);
  factory GetPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetPackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackResponse copyWith(void Function(GetPackResponse) updates) =>
      super.copyWith((message) => updates(message as GetPackResponse))
          as GetPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPackResponse() / GetPackResponse.new instead')
  static GetPackResponse create() => GetPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPackResponse._();
  @$core.override
  GetPackResponse createEmptyInstance() => GetPackResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPackResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPackResponse>(
          GetPackResponse.$_createMessage);
  static GetPackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class GetStampRequest extends $pb.GeneratedMessage {
  factory GetStampRequest({
    $core.String? stampId,
  }) {
    final result = GetStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  GetStampRequest._();

  factory GetStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStampRequest()..mergeFromBuffer(data, registry);
  factory GetStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStampRequest copyWith(void Function(GetStampRequest) updates) =>
      super.copyWith((message) => updates(message as GetStampRequest))
          as GetStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStampRequest() / GetStampRequest.new instead')
  static GetStampRequest create() => GetStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStampRequest._();
  @$core.override
  GetStampRequest createEmptyInstance() => GetStampRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStampRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStampRequest>(
          GetStampRequest.$_createMessage);
  static GetStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class GetStampResponse extends $pb.GeneratedMessage {
  factory GetStampResponse({
    Stamp? stamp,
    PackSummary? pack,
    $core.bool? canSave,
  }) {
    final result = GetStampResponse._();
    if (stamp != null) result.stamp = stamp;
    if (pack != null) result.pack = pack;
    if (canSave != null) result.canSave = canSave;
    return result;
  }

  GetStampResponse._();

  factory GetStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStampResponse()..mergeFromBuffer(data, registry);
  factory GetStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetStampResponse.$_createMessage)
    ..aOM<Stamp>(1, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..aOM<PackSummary>(2, _omitFieldNames ? '' : 'pack',
        subBuilder: PackSummary.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'canSave')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStampResponse copyWith(void Function(GetStampResponse) updates) =>
      super.copyWith((message) => updates(message as GetStampResponse))
          as GetStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStampResponse() / GetStampResponse.new instead')
  static GetStampResponse create() => GetStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStampResponse._();
  @$core.override
  GetStampResponse createEmptyInstance() => GetStampResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStampResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStampResponse>(
          GetStampResponse.$_createMessage);
  static GetStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stamp get stamp => $_getN(0);
  @$pb.TagNumber(1)
  set stamp(Stamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStamp() => $_has(0);
  @$pb.TagNumber(1)
  void clearStamp() => $_clearField(1);
  @$pb.TagNumber(1)
  Stamp ensureStamp() => $_ensure(0);

  /// Unset for personal stamps.
  @$pb.TagNumber(2)
  PackSummary get pack => $_getN(1);
  @$pb.TagNumber(2)
  set pack(PackSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPack() => $_has(1);
  @$pb.TagNumber(2)
  void clearPack() => $_clearField(2);
  @$pb.TagNumber(2)
  PackSummary ensurePack() => $_ensure(1);

  /// SaveStamp would add something to the caller's library (false when they
  /// already have it, when it would need a purchase first, or when signed out).
  @$pb.TagNumber(3)
  $core.bool get canSave => $_getBF(2);
  @$pb.TagNumber(3)
  set canSave($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCanSave() => $_has(2);
  @$pb.TagNumber(3)
  void clearCanSave() => $_clearField(3);
}

class CutOutSubjectRequest extends $pb.GeneratedMessage {
  factory CutOutSubjectRequest({
    $core.List<$core.int>? image,
  }) {
    final result = CutOutSubjectRequest._();
    if (image != null) result.image = image;
    return result;
  }

  CutOutSubjectRequest._();

  factory CutOutSubjectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CutOutSubjectRequest()..mergeFromBuffer(data, registry);
  factory CutOutSubjectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CutOutSubjectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CutOutSubjectRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CutOutSubjectRequest.$_createMessage)
    ..a<$core.List<$core.int>>(
        1, _omitFieldNames ? '' : 'image', $pb.PbFieldType.OY)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CutOutSubjectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CutOutSubjectRequest copyWith(void Function(CutOutSubjectRequest) updates) =>
      super.copyWith((message) => updates(message as CutOutSubjectRequest))
          as CutOutSubjectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CutOutSubjectRequest() / CutOutSubjectRequest.new instead')
  static CutOutSubjectRequest create() => CutOutSubjectRequest._();
  static $pb.GeneratedMessage $_createMessage() => CutOutSubjectRequest._();
  @$core.override
  CutOutSubjectRequest createEmptyInstance() => CutOutSubjectRequest._();
  @$core.pragma('dart2js:noInline')
  static CutOutSubjectRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CutOutSubjectRequest>(
          CutOutSubjectRequest.$_createMessage);
  static CutOutSubjectRequest? _defaultInstance;

  /// The picture being made into a stamp, as JPEG, PNG or WebP, at most 1024
  /// pixels on a side (the editor's working size).
  @$pb.TagNumber(1)
  $core.List<$core.int> get image => $_getN(0);
  @$pb.TagNumber(1)
  set image($core.List<$core.int> value) => $_setBytes(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImage() => $_has(0);
  @$pb.TagNumber(1)
  void clearImage() => $_clearField(1);
}

class CutOutSubjectResponse extends $pb.GeneratedMessage {
  factory CutOutSubjectResponse({
    $core.List<$core.int>? mask,
  }) {
    final result = CutOutSubjectResponse._();
    if (mask != null) result.mask = mask;
    return result;
  }

  CutOutSubjectResponse._();

  factory CutOutSubjectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CutOutSubjectResponse()..mergeFromBuffer(data, registry);
  factory CutOutSubjectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CutOutSubjectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CutOutSubjectResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CutOutSubjectResponse.$_createMessage)
    ..a<$core.List<$core.int>>(
        1, _omitFieldNames ? '' : 'mask', $pb.PbFieldType.OY)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CutOutSubjectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CutOutSubjectResponse copyWith(
          void Function(CutOutSubjectResponse) updates) =>
      super.copyWith((message) => updates(message as CutOutSubjectResponse))
          as CutOutSubjectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CutOutSubjectResponse() / CutOutSubjectResponse.new instead')
  static CutOutSubjectResponse create() => CutOutSubjectResponse._();
  static $pb.GeneratedMessage $_createMessage() => CutOutSubjectResponse._();
  @$core.override
  CutOutSubjectResponse createEmptyInstance() => CutOutSubjectResponse._();
  @$core.pragma('dart2js:noInline')
  static CutOutSubjectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CutOutSubjectResponse>(
          CutOutSubjectResponse.$_createMessage);
  static CutOutSubjectResponse? _defaultInstance;

  /// The subject as an 8-bit greyscale PNG the size of the picture: 255 where
  /// the subject is, 0 for the background, in between along soft edges (hair, fur).
  @$pb.TagNumber(1)
  $core.List<$core.int> get mask => $_getN(0);
  @$pb.TagNumber(1)
  set mask($core.List<$core.int> value) => $_setBytes(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMask() => $_has(0);
  @$pb.TagNumber(1)
  void clearMask() => $_clearField(1);
}

class GetLibraryRequest extends $pb.GeneratedMessage {
  factory GetLibraryRequest() => GetLibraryRequest._();

  GetLibraryRequest._();

  factory GetLibraryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLibraryRequest()..mergeFromBuffer(data, registry);
  factory GetLibraryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLibraryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLibraryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetLibraryRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLibraryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLibraryRequest copyWith(void Function(GetLibraryRequest) updates) =>
      super.copyWith((message) => updates(message as GetLibraryRequest))
          as GetLibraryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetLibraryRequest() / GetLibraryRequest.new instead')
  static GetLibraryRequest create() => GetLibraryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetLibraryRequest._();
  @$core.override
  GetLibraryRequest createEmptyInstance() => GetLibraryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetLibraryRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetLibraryRequest>(
          GetLibraryRequest.$_createMessage);
  static GetLibraryRequest? _defaultInstance;
}

class GetLibraryResponse extends $pb.GeneratedMessage {
  factory GetLibraryResponse({
    $core.Iterable<PackSummary>? installed,
    $core.Iterable<Stamp>? recents,
    $core.Iterable<Stamp>? favorites,
    $core.Iterable<Stamp>? personal,
    $core.bool? moreInstalled,
    $core.bool? moreFavorites,
    $core.bool? morePersonal,
  }) {
    final result = GetLibraryResponse._();
    if (installed != null) result.installed.addAll(installed);
    if (recents != null) result.recents.addAll(recents);
    if (favorites != null) result.favorites.addAll(favorites);
    if (personal != null) result.personal.addAll(personal);
    if (moreInstalled != null) result.moreInstalled = moreInstalled;
    if (moreFavorites != null) result.moreFavorites = moreFavorites;
    if (morePersonal != null) result.morePersonal = morePersonal;
    return result;
  }

  GetLibraryResponse._();

  factory GetLibraryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLibraryResponse()..mergeFromBuffer(data, registry);
  factory GetLibraryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLibraryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLibraryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetLibraryResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'installed',
        subBuilder: PackSummary.$_createMessage)
    ..pPM<Stamp>(2, _omitFieldNames ? '' : 'recents',
        subBuilder: Stamp.$_createMessage)
    ..pPM<Stamp>(3, _omitFieldNames ? '' : 'favorites',
        subBuilder: Stamp.$_createMessage)
    ..pPM<Stamp>(4, _omitFieldNames ? '' : 'personal',
        subBuilder: Stamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'moreInstalled')
    ..aOB(6, _omitFieldNames ? '' : 'moreFavorites')
    ..aOB(7, _omitFieldNames ? '' : 'morePersonal')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLibraryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLibraryResponse copyWith(void Function(GetLibraryResponse) updates) =>
      super.copyWith((message) => updates(message as GetLibraryResponse))
          as GetLibraryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetLibraryResponse() / GetLibraryResponse.new instead')
  static GetLibraryResponse create() => GetLibraryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetLibraryResponse._();
  @$core.override
  GetLibraryResponse createEmptyInstance() => GetLibraryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetLibraryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLibraryResponse>(
          GetLibraryResponse.$_createMessage);
  static GetLibraryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get installed => $_getList(0);

  @$pb.TagNumber(2)
  $pb.PbList<Stamp> get recents => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<Stamp> get favorites => $_getList(2);

  @$pb.TagNumber(4)
  $pb.PbList<Stamp> get personal => $_getList(3);

  /// True when the corresponding list has more than was returned here.
  @$pb.TagNumber(5)
  $core.bool get moreInstalled => $_getBF(4);
  @$pb.TagNumber(5)
  set moreInstalled($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMoreInstalled() => $_has(4);
  @$pb.TagNumber(5)
  void clearMoreInstalled() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get moreFavorites => $_getBF(5);
  @$pb.TagNumber(6)
  set moreFavorites($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMoreFavorites() => $_has(5);
  @$pb.TagNumber(6)
  void clearMoreFavorites() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get morePersonal => $_getBF(6);
  @$pb.TagNumber(7)
  set morePersonal($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMorePersonal() => $_has(6);
  @$pb.TagNumber(7)
  void clearMorePersonal() => $_clearField(7);
}

class ListInstalledPacksRequest extends $pb.GeneratedMessage {
  factory ListInstalledPacksRequest({
    $0.PageRequest? page,
  }) {
    final result = ListInstalledPacksRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListInstalledPacksRequest._();

  factory ListInstalledPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstalledPacksRequest()..mergeFromBuffer(data, registry);
  factory ListInstalledPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstalledPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstalledPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListInstalledPacksRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstalledPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstalledPacksRequest copyWith(
          void Function(ListInstalledPacksRequest) updates) =>
      super.copyWith((message) => updates(message as ListInstalledPacksRequest))
          as ListInstalledPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstalledPacksRequest() / ListInstalledPacksRequest.new instead')
  static ListInstalledPacksRequest create() => ListInstalledPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListInstalledPacksRequest._();
  @$core.override
  ListInstalledPacksRequest createEmptyInstance() =>
      ListInstalledPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListInstalledPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstalledPacksRequest>(
          ListInstalledPacksRequest.$_createMessage);
  static ListInstalledPacksRequest? _defaultInstance;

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

class ListInstalledPacksResponse extends $pb.GeneratedMessage {
  factory ListInstalledPacksResponse({
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = ListInstalledPacksResponse._();
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  ListInstalledPacksResponse._();

  factory ListInstalledPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstalledPacksResponse()..mergeFromBuffer(data, registry);
  factory ListInstalledPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInstalledPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInstalledPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListInstalledPacksResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstalledPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInstalledPacksResponse copyWith(
          void Function(ListInstalledPacksResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListInstalledPacksResponse))
          as ListInstalledPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListInstalledPacksResponse() / ListInstalledPacksResponse.new instead')
  static ListInstalledPacksResponse create() => ListInstalledPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListInstalledPacksResponse._();
  @$core.override
  ListInstalledPacksResponse createEmptyInstance() =>
      ListInstalledPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListInstalledPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInstalledPacksResponse>(
          ListInstalledPacksResponse.$_createMessage);
  static ListInstalledPacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get packs => $_getList(0);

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

class InstallPackRequest extends $pb.GeneratedMessage {
  factory InstallPackRequest({
    $core.String? packId,
  }) {
    final result = InstallPackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  InstallPackRequest._();

  factory InstallPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstallPackRequest()..mergeFromBuffer(data, registry);
  factory InstallPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstallPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InstallPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: InstallPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstallPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstallPackRequest copyWith(void Function(InstallPackRequest) updates) =>
      super.copyWith((message) => updates(message as InstallPackRequest))
          as InstallPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use InstallPackRequest() / InstallPackRequest.new instead')
  static InstallPackRequest create() => InstallPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => InstallPackRequest._();
  @$core.override
  InstallPackRequest createEmptyInstance() => InstallPackRequest._();
  @$core.pragma('dart2js:noInline')
  static InstallPackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InstallPackRequest>(
          InstallPackRequest.$_createMessage);
  static InstallPackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class InstallPackResponse extends $pb.GeneratedMessage {
  factory InstallPackResponse({
    PackSummary? pack,
  }) {
    final result = InstallPackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  InstallPackResponse._();

  factory InstallPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstallPackResponse()..mergeFromBuffer(data, registry);
  factory InstallPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InstallPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InstallPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: InstallPackResponse.$_createMessage)
    ..aOM<PackSummary>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: PackSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstallPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InstallPackResponse copyWith(void Function(InstallPackResponse) updates) =>
      super.copyWith((message) => updates(message as InstallPackResponse))
          as InstallPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use InstallPackResponse() / InstallPackResponse.new instead')
  static InstallPackResponse create() => InstallPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => InstallPackResponse._();
  @$core.override
  InstallPackResponse createEmptyInstance() => InstallPackResponse._();
  @$core.pragma('dart2js:noInline')
  static InstallPackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InstallPackResponse>(
          InstallPackResponse.$_createMessage);
  static InstallPackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PackSummary get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(PackSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  PackSummary ensurePack() => $_ensure(0);
}

class UninstallPackRequest extends $pb.GeneratedMessage {
  factory UninstallPackRequest({
    $core.String? packId,
  }) {
    final result = UninstallPackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  UninstallPackRequest._();

  factory UninstallPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninstallPackRequest()..mergeFromBuffer(data, registry);
  factory UninstallPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninstallPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UninstallPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UninstallPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninstallPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninstallPackRequest copyWith(void Function(UninstallPackRequest) updates) =>
      super.copyWith((message) => updates(message as UninstallPackRequest))
          as UninstallPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UninstallPackRequest() / UninstallPackRequest.new instead')
  static UninstallPackRequest create() => UninstallPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => UninstallPackRequest._();
  @$core.override
  UninstallPackRequest createEmptyInstance() => UninstallPackRequest._();
  @$core.pragma('dart2js:noInline')
  static UninstallPackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UninstallPackRequest>(
          UninstallPackRequest.$_createMessage);
  static UninstallPackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class UninstallPackResponse extends $pb.GeneratedMessage {
  factory UninstallPackResponse() => UninstallPackResponse._();

  UninstallPackResponse._();

  factory UninstallPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninstallPackResponse()..mergeFromBuffer(data, registry);
  factory UninstallPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UninstallPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UninstallPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UninstallPackResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninstallPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UninstallPackResponse copyWith(
          void Function(UninstallPackResponse) updates) =>
      super.copyWith((message) => updates(message as UninstallPackResponse))
          as UninstallPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UninstallPackResponse() / UninstallPackResponse.new instead')
  static UninstallPackResponse create() => UninstallPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => UninstallPackResponse._();
  @$core.override
  UninstallPackResponse createEmptyInstance() => UninstallPackResponse._();
  @$core.pragma('dart2js:noInline')
  static UninstallPackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UninstallPackResponse>(
          UninstallPackResponse.$_createMessage);
  static UninstallPackResponse? _defaultInstance;
}

class ReorderInstalledPacksRequest extends $pb.GeneratedMessage {
  factory ReorderInstalledPacksRequest({
    $core.Iterable<$core.String>? packIds,
  }) {
    final result = ReorderInstalledPacksRequest._();
    if (packIds != null) result.packIds.addAll(packIds);
    return result;
  }

  ReorderInstalledPacksRequest._();

  factory ReorderInstalledPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderInstalledPacksRequest()..mergeFromBuffer(data, registry);
  factory ReorderInstalledPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderInstalledPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderInstalledPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderInstalledPacksRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'packIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderInstalledPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderInstalledPacksRequest copyWith(
          void Function(ReorderInstalledPacksRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ReorderInstalledPacksRequest))
          as ReorderInstalledPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderInstalledPacksRequest() / ReorderInstalledPacksRequest.new instead')
  static ReorderInstalledPacksRequest create() =>
      ReorderInstalledPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderInstalledPacksRequest._();
  @$core.override
  ReorderInstalledPacksRequest createEmptyInstance() =>
      ReorderInstalledPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderInstalledPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderInstalledPacksRequest>(
          ReorderInstalledPacksRequest.$_createMessage);
  static ReorderInstalledPacksRequest? _defaultInstance;

  /// Pack UUIDs (not short IDs).
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get packIds => $_getList(0);
}

class ReorderInstalledPacksResponse extends $pb.GeneratedMessage {
  factory ReorderInstalledPacksResponse() => ReorderInstalledPacksResponse._();

  ReorderInstalledPacksResponse._();

  factory ReorderInstalledPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderInstalledPacksResponse()..mergeFromBuffer(data, registry);
  factory ReorderInstalledPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderInstalledPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderInstalledPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderInstalledPacksResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderInstalledPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderInstalledPacksResponse copyWith(
          void Function(ReorderInstalledPacksResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ReorderInstalledPacksResponse))
          as ReorderInstalledPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderInstalledPacksResponse() / ReorderInstalledPacksResponse.new instead')
  static ReorderInstalledPacksResponse create() =>
      ReorderInstalledPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderInstalledPacksResponse._();
  @$core.override
  ReorderInstalledPacksResponse createEmptyInstance() =>
      ReorderInstalledPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderInstalledPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderInstalledPacksResponse>(
          ReorderInstalledPacksResponse.$_createMessage);
  static ReorderInstalledPacksResponse? _defaultInstance;
}

class PurchasePackRequest extends $pb.GeneratedMessage {
  factory PurchasePackRequest({
    $core.String? packId,
    $core.int? expectedPrice,
  }) {
    final result = PurchasePackRequest._();
    if (packId != null) result.packId = packId;
    if (expectedPrice != null) result.expectedPrice = expectedPrice;
    return result;
  }

  PurchasePackRequest._();

  factory PurchasePackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PurchasePackRequest()..mergeFromBuffer(data, registry);
  factory PurchasePackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PurchasePackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PurchasePackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: PurchasePackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..aI(2, _omitFieldNames ? '' : 'expectedPrice')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PurchasePackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PurchasePackRequest copyWith(void Function(PurchasePackRequest) updates) =>
      super.copyWith((message) => updates(message as PurchasePackRequest))
          as PurchasePackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PurchasePackRequest() / PurchasePackRequest.new instead')
  static PurchasePackRequest create() => PurchasePackRequest._();
  static $pb.GeneratedMessage $_createMessage() => PurchasePackRequest._();
  @$core.override
  PurchasePackRequest createEmptyInstance() => PurchasePackRequest._();
  @$core.pragma('dart2js:noInline')
  static PurchasePackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PurchasePackRequest>(
          PurchasePackRequest.$_createMessage);
  static PurchasePackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  /// The price the user was shown and agreed to.
  @$pb.TagNumber(2)
  $core.int get expectedPrice => $_getIZ(1);
  @$pb.TagNumber(2)
  set expectedPrice($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasExpectedPrice() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpectedPrice() => $_clearField(2);
}

class PurchasePackResponse extends $pb.GeneratedMessage {
  factory PurchasePackResponse({
    PackSummary? pack,
    $core.int? charged,
  }) {
    final result = PurchasePackResponse._();
    if (pack != null) result.pack = pack;
    if (charged != null) result.charged = charged;
    return result;
  }

  PurchasePackResponse._();

  factory PurchasePackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PurchasePackResponse()..mergeFromBuffer(data, registry);
  factory PurchasePackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PurchasePackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PurchasePackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: PurchasePackResponse.$_createMessage)
    ..aOM<PackSummary>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: PackSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'charged')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PurchasePackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PurchasePackResponse copyWith(void Function(PurchasePackResponse) updates) =>
      super.copyWith((message) => updates(message as PurchasePackResponse))
          as PurchasePackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PurchasePackResponse() / PurchasePackResponse.new instead')
  static PurchasePackResponse create() => PurchasePackResponse._();
  static $pb.GeneratedMessage $_createMessage() => PurchasePackResponse._();
  @$core.override
  PurchasePackResponse createEmptyInstance() => PurchasePackResponse._();
  @$core.pragma('dart2js:noInline')
  static PurchasePackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PurchasePackResponse>(
          PurchasePackResponse.$_createMessage);
  static PurchasePackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PackSummary get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(PackSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  PackSummary ensurePack() => $_ensure(0);

  /// Coins charged by this call; 0 when the pack was already owned.
  @$pb.TagNumber(2)
  $core.int get charged => $_getIZ(1);
  @$pb.TagNumber(2)
  set charged($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCharged() => $_has(1);
  @$pb.TagNumber(2)
  void clearCharged() => $_clearField(2);
}

class ListPurchasedPacksRequest extends $pb.GeneratedMessage {
  factory ListPurchasedPacksRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPurchasedPacksRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPurchasedPacksRequest._();

  factory ListPurchasedPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasedPacksRequest()..mergeFromBuffer(data, registry);
  factory ListPurchasedPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasedPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPurchasedPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPurchasedPacksRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasedPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasedPacksRequest copyWith(
          void Function(ListPurchasedPacksRequest) updates) =>
      super.copyWith((message) => updates(message as ListPurchasedPacksRequest))
          as ListPurchasedPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPurchasedPacksRequest() / ListPurchasedPacksRequest.new instead')
  static ListPurchasedPacksRequest create() => ListPurchasedPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPurchasedPacksRequest._();
  @$core.override
  ListPurchasedPacksRequest createEmptyInstance() =>
      ListPurchasedPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPurchasedPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPurchasedPacksRequest>(
          ListPurchasedPacksRequest.$_createMessage);
  static ListPurchasedPacksRequest? _defaultInstance;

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

class ListPurchasedPacksResponse extends $pb.GeneratedMessage {
  factory ListPurchasedPacksResponse({
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = ListPurchasedPacksResponse._();
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  ListPurchasedPacksResponse._();

  factory ListPurchasedPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasedPacksResponse()..mergeFromBuffer(data, registry);
  factory ListPurchasedPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasedPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPurchasedPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPurchasedPacksResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasedPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasedPacksResponse copyWith(
          void Function(ListPurchasedPacksResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPurchasedPacksResponse))
          as ListPurchasedPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPurchasedPacksResponse() / ListPurchasedPacksResponse.new instead')
  static ListPurchasedPacksResponse create() => ListPurchasedPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPurchasedPacksResponse._();
  @$core.override
  ListPurchasedPacksResponse createEmptyInstance() =>
      ListPurchasedPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPurchasedPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPurchasedPacksResponse>(
          ListPurchasedPacksResponse.$_createMessage);
  static ListPurchasedPacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get packs => $_getList(0);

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

class ListFavoriteStampsRequest extends $pb.GeneratedMessage {
  factory ListFavoriteStampsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFavoriteStampsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFavoriteStampsRequest._();

  factory ListFavoriteStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFavoriteStampsRequest()..mergeFromBuffer(data, registry);
  factory ListFavoriteStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFavoriteStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFavoriteStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListFavoriteStampsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFavoriteStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFavoriteStampsRequest copyWith(
          void Function(ListFavoriteStampsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFavoriteStampsRequest))
          as ListFavoriteStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFavoriteStampsRequest() / ListFavoriteStampsRequest.new instead')
  static ListFavoriteStampsRequest create() => ListFavoriteStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFavoriteStampsRequest._();
  @$core.override
  ListFavoriteStampsRequest createEmptyInstance() =>
      ListFavoriteStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFavoriteStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFavoriteStampsRequest>(
          ListFavoriteStampsRequest.$_createMessage);
  static ListFavoriteStampsRequest? _defaultInstance;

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

class ListFavoriteStampsResponse extends $pb.GeneratedMessage {
  factory ListFavoriteStampsResponse({
    $core.Iterable<Stamp>? stamps,
    $0.PageInfo? page,
  }) {
    final result = ListFavoriteStampsResponse._();
    if (stamps != null) result.stamps.addAll(stamps);
    if (page != null) result.page = page;
    return result;
  }

  ListFavoriteStampsResponse._();

  factory ListFavoriteStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFavoriteStampsResponse()..mergeFromBuffer(data, registry);
  factory ListFavoriteStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFavoriteStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFavoriteStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListFavoriteStampsResponse.$_createMessage)
    ..pPM<Stamp>(1, _omitFieldNames ? '' : 'stamps',
        subBuilder: Stamp.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFavoriteStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFavoriteStampsResponse copyWith(
          void Function(ListFavoriteStampsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFavoriteStampsResponse))
          as ListFavoriteStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFavoriteStampsResponse() / ListFavoriteStampsResponse.new instead')
  static ListFavoriteStampsResponse create() => ListFavoriteStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFavoriteStampsResponse._();
  @$core.override
  ListFavoriteStampsResponse createEmptyInstance() =>
      ListFavoriteStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFavoriteStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFavoriteStampsResponse>(
          ListFavoriteStampsResponse.$_createMessage);
  static ListFavoriteStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Stamp> get stamps => $_getList(0);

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

class FavoriteStampRequest extends $pb.GeneratedMessage {
  factory FavoriteStampRequest({
    $core.String? stampId,
  }) {
    final result = FavoriteStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  FavoriteStampRequest._();

  factory FavoriteStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FavoriteStampRequest()..mergeFromBuffer(data, registry);
  factory FavoriteStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FavoriteStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FavoriteStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: FavoriteStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FavoriteStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FavoriteStampRequest copyWith(void Function(FavoriteStampRequest) updates) =>
      super.copyWith((message) => updates(message as FavoriteStampRequest))
          as FavoriteStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FavoriteStampRequest() / FavoriteStampRequest.new instead')
  static FavoriteStampRequest create() => FavoriteStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => FavoriteStampRequest._();
  @$core.override
  FavoriteStampRequest createEmptyInstance() => FavoriteStampRequest._();
  @$core.pragma('dart2js:noInline')
  static FavoriteStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FavoriteStampRequest>(
          FavoriteStampRequest.$_createMessage);
  static FavoriteStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class FavoriteStampResponse extends $pb.GeneratedMessage {
  factory FavoriteStampResponse() => FavoriteStampResponse._();

  FavoriteStampResponse._();

  factory FavoriteStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FavoriteStampResponse()..mergeFromBuffer(data, registry);
  factory FavoriteStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FavoriteStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FavoriteStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: FavoriteStampResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FavoriteStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FavoriteStampResponse copyWith(
          void Function(FavoriteStampResponse) updates) =>
      super.copyWith((message) => updates(message as FavoriteStampResponse))
          as FavoriteStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FavoriteStampResponse() / FavoriteStampResponse.new instead')
  static FavoriteStampResponse create() => FavoriteStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => FavoriteStampResponse._();
  @$core.override
  FavoriteStampResponse createEmptyInstance() => FavoriteStampResponse._();
  @$core.pragma('dart2js:noInline')
  static FavoriteStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FavoriteStampResponse>(
          FavoriteStampResponse.$_createMessage);
  static FavoriteStampResponse? _defaultInstance;
}

class UnfavoriteStampRequest extends $pb.GeneratedMessage {
  factory UnfavoriteStampRequest({
    $core.String? stampId,
  }) {
    final result = UnfavoriteStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  UnfavoriteStampRequest._();

  factory UnfavoriteStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfavoriteStampRequest()..mergeFromBuffer(data, registry);
  factory UnfavoriteStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfavoriteStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfavoriteStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UnfavoriteStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfavoriteStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfavoriteStampRequest copyWith(
          void Function(UnfavoriteStampRequest) updates) =>
      super.copyWith((message) => updates(message as UnfavoriteStampRequest))
          as UnfavoriteStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfavoriteStampRequest() / UnfavoriteStampRequest.new instead')
  static UnfavoriteStampRequest create() => UnfavoriteStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnfavoriteStampRequest._();
  @$core.override
  UnfavoriteStampRequest createEmptyInstance() => UnfavoriteStampRequest._();
  @$core.pragma('dart2js:noInline')
  static UnfavoriteStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfavoriteStampRequest>(
          UnfavoriteStampRequest.$_createMessage);
  static UnfavoriteStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class UnfavoriteStampResponse extends $pb.GeneratedMessage {
  factory UnfavoriteStampResponse() => UnfavoriteStampResponse._();

  UnfavoriteStampResponse._();

  factory UnfavoriteStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfavoriteStampResponse()..mergeFromBuffer(data, registry);
  factory UnfavoriteStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfavoriteStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfavoriteStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UnfavoriteStampResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfavoriteStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfavoriteStampResponse copyWith(
          void Function(UnfavoriteStampResponse) updates) =>
      super.copyWith((message) => updates(message as UnfavoriteStampResponse))
          as UnfavoriteStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfavoriteStampResponse() / UnfavoriteStampResponse.new instead')
  static UnfavoriteStampResponse create() => UnfavoriteStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnfavoriteStampResponse._();
  @$core.override
  UnfavoriteStampResponse createEmptyInstance() => UnfavoriteStampResponse._();
  @$core.pragma('dart2js:noInline')
  static UnfavoriteStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfavoriteStampResponse>(
          UnfavoriteStampResponse.$_createMessage);
  static UnfavoriteStampResponse? _defaultInstance;
}

class ListRecentStampsRequest extends $pb.GeneratedMessage {
  factory ListRecentStampsRequest({
    RecentOrder? order,
    $core.int? limit,
  }) {
    final result = ListRecentStampsRequest._();
    if (order != null) result.order = order;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListRecentStampsRequest._();

  factory ListRecentStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentStampsRequest()..mergeFromBuffer(data, registry);
  factory ListRecentStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListRecentStampsRequest.$_createMessage)
    ..aE<RecentOrder>(1, _omitFieldNames ? '' : 'order',
        enumValues: RecentOrder.values)
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentStampsRequest copyWith(
          void Function(ListRecentStampsRequest) updates) =>
      super.copyWith((message) => updates(message as ListRecentStampsRequest))
          as ListRecentStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentStampsRequest() / ListRecentStampsRequest.new instead')
  static ListRecentStampsRequest create() => ListRecentStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRecentStampsRequest._();
  @$core.override
  ListRecentStampsRequest createEmptyInstance() => ListRecentStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRecentStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentStampsRequest>(
          ListRecentStampsRequest.$_createMessage);
  static ListRecentStampsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RecentOrder get order => $_getN(0);
  @$pb.TagNumber(1)
  set order(RecentOrder value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOrder() => $_has(0);
  @$pb.TagNumber(1)
  void clearOrder() => $_clearField(1);

  /// 0 = 40; at most 64.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListRecentStampsResponse extends $pb.GeneratedMessage {
  factory ListRecentStampsResponse({
    $core.Iterable<Stamp>? stamps,
  }) {
    final result = ListRecentStampsResponse._();
    if (stamps != null) result.stamps.addAll(stamps);
    return result;
  }

  ListRecentStampsResponse._();

  factory ListRecentStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentStampsResponse()..mergeFromBuffer(data, registry);
  factory ListRecentStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListRecentStampsResponse.$_createMessage)
    ..pPM<Stamp>(1, _omitFieldNames ? '' : 'stamps',
        subBuilder: Stamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentStampsResponse copyWith(
          void Function(ListRecentStampsResponse) updates) =>
      super.copyWith((message) => updates(message as ListRecentStampsResponse))
          as ListRecentStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentStampsResponse() / ListRecentStampsResponse.new instead')
  static ListRecentStampsResponse create() => ListRecentStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListRecentStampsResponse._();
  @$core.override
  ListRecentStampsResponse createEmptyInstance() =>
      ListRecentStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRecentStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentStampsResponse>(
          ListRecentStampsResponse.$_createMessage);
  static ListRecentStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Stamp> get stamps => $_getList(0);
}

class ClearRecentStampsRequest extends $pb.GeneratedMessage {
  factory ClearRecentStampsRequest({
    $core.String? stampId,
  }) {
    final result = ClearRecentStampsRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  ClearRecentStampsRequest._();

  factory ClearRecentStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentStampsRequest()..mergeFromBuffer(data, registry);
  factory ClearRecentStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ClearRecentStampsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentStampsRequest copyWith(
          void Function(ClearRecentStampsRequest) updates) =>
      super.copyWith((message) => updates(message as ClearRecentStampsRequest))
          as ClearRecentStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentStampsRequest() / ClearRecentStampsRequest.new instead')
  static ClearRecentStampsRequest create() => ClearRecentStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearRecentStampsRequest._();
  @$core.override
  ClearRecentStampsRequest createEmptyInstance() =>
      ClearRecentStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentStampsRequest>(
          ClearRecentStampsRequest.$_createMessage);
  static ClearRecentStampsRequest? _defaultInstance;

  /// The stamp to forget. Empty = forget all.
  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class ClearRecentStampsResponse extends $pb.GeneratedMessage {
  factory ClearRecentStampsResponse() => ClearRecentStampsResponse._();

  ClearRecentStampsResponse._();

  factory ClearRecentStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentStampsResponse()..mergeFromBuffer(data, registry);
  factory ClearRecentStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ClearRecentStampsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentStampsResponse copyWith(
          void Function(ClearRecentStampsResponse) updates) =>
      super.copyWith((message) => updates(message as ClearRecentStampsResponse))
          as ClearRecentStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentStampsResponse() / ClearRecentStampsResponse.new instead')
  static ClearRecentStampsResponse create() => ClearRecentStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearRecentStampsResponse._();
  @$core.override
  ClearRecentStampsResponse createEmptyInstance() =>
      ClearRecentStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentStampsResponse>(
          ClearRecentStampsResponse.$_createMessage);
  static ClearRecentStampsResponse? _defaultInstance;
}

class SaveStampRequest extends $pb.GeneratedMessage {
  factory SaveStampRequest({
    $core.String? stampId,
  }) {
    final result = SaveStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  SaveStampRequest._();

  factory SaveStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveStampRequest()..mergeFromBuffer(data, registry);
  factory SaveStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SaveStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveStampRequest copyWith(void Function(SaveStampRequest) updates) =>
      super.copyWith((message) => updates(message as SaveStampRequest))
          as SaveStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveStampRequest() / SaveStampRequest.new instead')
  static SaveStampRequest create() => SaveStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => SaveStampRequest._();
  @$core.override
  SaveStampRequest createEmptyInstance() => SaveStampRequest._();
  @$core.pragma('dart2js:noInline')
  static SaveStampRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveStampRequest>(
          SaveStampRequest.$_createMessage);
  static SaveStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class SaveStampResponse extends $pb.GeneratedMessage {
  factory SaveStampResponse({
    SaveOutcome? outcome,
    Stamp? stamp,
    PackSummary? pack,
  }) {
    final result = SaveStampResponse._();
    if (outcome != null) result.outcome = outcome;
    if (stamp != null) result.stamp = stamp;
    if (pack != null) result.pack = pack;
    return result;
  }

  SaveStampResponse._();

  factory SaveStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveStampResponse()..mergeFromBuffer(data, registry);
  factory SaveStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SaveStampResponse.$_createMessage)
    ..aE<SaveOutcome>(1, _omitFieldNames ? '' : 'outcome',
        enumValues: SaveOutcome.values)
    ..aOM<Stamp>(2, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..aOM<PackSummary>(3, _omitFieldNames ? '' : 'pack',
        subBuilder: PackSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveStampResponse copyWith(void Function(SaveStampResponse) updates) =>
      super.copyWith((message) => updates(message as SaveStampResponse))
          as SaveStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveStampResponse() / SaveStampResponse.new instead')
  static SaveStampResponse create() => SaveStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => SaveStampResponse._();
  @$core.override
  SaveStampResponse createEmptyInstance() => SaveStampResponse._();
  @$core.pragma('dart2js:noInline')
  static SaveStampResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveStampResponse>(
          SaveStampResponse.$_createMessage);
  static SaveStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SaveOutcome get outcome => $_getN(0);
  @$pb.TagNumber(1)
  set outcome(SaveOutcome value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOutcome() => $_has(0);
  @$pb.TagNumber(1)
  void clearOutcome() => $_clearField(1);

  /// The stamp as the caller now has it (for SAVED_AS_PERSONAL: the new copy).
  @$pb.TagNumber(2)
  Stamp get stamp => $_getN(1);
  @$pb.TagNumber(2)
  set stamp(Stamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStamp() => $_has(1);
  @$pb.TagNumber(2)
  void clearStamp() => $_clearField(2);
  @$pb.TagNumber(2)
  Stamp ensureStamp() => $_ensure(1);

  /// The stamp's pack; unset for personal stamps.
  @$pb.TagNumber(3)
  PackSummary get pack => $_getN(2);
  @$pb.TagNumber(3)
  set pack(PackSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPack() => $_has(2);
  @$pb.TagNumber(3)
  void clearPack() => $_clearField(3);
  @$pb.TagNumber(3)
  PackSummary ensurePack() => $_ensure(2);
}

class CreatePersonalStampRequest extends $pb.GeneratedMessage {
  factory CreatePersonalStampRequest({
    $core.String? assetId,
    $core.String? name,
    $core.String? emoji,
    $core.Iterable<$core.String>? keywords,
  }) {
    final result = CreatePersonalStampRequest._();
    if (assetId != null) result.assetId = assetId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (keywords != null) result.keywords.addAll(keywords);
    return result;
  }

  CreatePersonalStampRequest._();

  factory CreatePersonalStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePersonalStampRequest()..mergeFromBuffer(data, registry);
  factory CreatePersonalStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePersonalStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePersonalStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CreatePersonalStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..pPS(4, _omitFieldNames ? '' : 'keywords')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePersonalStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePersonalStampRequest copyWith(
          void Function(CreatePersonalStampRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CreatePersonalStampRequest))
          as CreatePersonalStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePersonalStampRequest() / CreatePersonalStampRequest.new instead')
  static CreatePersonalStampRequest create() => CreatePersonalStampRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreatePersonalStampRequest._();
  @$core.override
  CreatePersonalStampRequest createEmptyInstance() =>
      CreatePersonalStampRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePersonalStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePersonalStampRequest>(
          CreatePersonalStampRequest.$_createMessage);
  static CreatePersonalStampRequest? _defaultInstance;

  /// A READY upload with `ASSET_PURPOSE_STAMP` owned by the caller: a still
  /// image, an animated WebP/APNG/GIF or a dotLottie file.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// Alt text, at most 40 characters. May be empty.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// At most one emoji. May be empty.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// At most 10 words of at most 24 characters.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get keywords => $_getList(3);
}

class CreatePersonalStampResponse extends $pb.GeneratedMessage {
  factory CreatePersonalStampResponse({
    Stamp? stamp,
  }) {
    final result = CreatePersonalStampResponse._();
    if (stamp != null) result.stamp = stamp;
    return result;
  }

  CreatePersonalStampResponse._();

  factory CreatePersonalStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePersonalStampResponse()..mergeFromBuffer(data, registry);
  factory CreatePersonalStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePersonalStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePersonalStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CreatePersonalStampResponse.$_createMessage)
    ..aOM<Stamp>(1, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePersonalStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePersonalStampResponse copyWith(
          void Function(CreatePersonalStampResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CreatePersonalStampResponse))
          as CreatePersonalStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePersonalStampResponse() / CreatePersonalStampResponse.new instead')
  static CreatePersonalStampResponse create() =>
      CreatePersonalStampResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreatePersonalStampResponse._();
  @$core.override
  CreatePersonalStampResponse createEmptyInstance() =>
      CreatePersonalStampResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePersonalStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePersonalStampResponse>(
          CreatePersonalStampResponse.$_createMessage);
  static CreatePersonalStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stamp get stamp => $_getN(0);
  @$pb.TagNumber(1)
  set stamp(Stamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStamp() => $_has(0);
  @$pb.TagNumber(1)
  void clearStamp() => $_clearField(1);
  @$pb.TagNumber(1)
  Stamp ensureStamp() => $_ensure(0);
}

class ListPersonalStampsRequest extends $pb.GeneratedMessage {
  factory ListPersonalStampsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPersonalStampsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPersonalStampsRequest._();

  factory ListPersonalStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPersonalStampsRequest()..mergeFromBuffer(data, registry);
  factory ListPersonalStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPersonalStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPersonalStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPersonalStampsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPersonalStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPersonalStampsRequest copyWith(
          void Function(ListPersonalStampsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPersonalStampsRequest))
          as ListPersonalStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPersonalStampsRequest() / ListPersonalStampsRequest.new instead')
  static ListPersonalStampsRequest create() => ListPersonalStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPersonalStampsRequest._();
  @$core.override
  ListPersonalStampsRequest createEmptyInstance() =>
      ListPersonalStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPersonalStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPersonalStampsRequest>(
          ListPersonalStampsRequest.$_createMessage);
  static ListPersonalStampsRequest? _defaultInstance;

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

class ListPersonalStampsResponse extends $pb.GeneratedMessage {
  factory ListPersonalStampsResponse({
    $core.Iterable<Stamp>? stamps,
    $0.PageInfo? page,
  }) {
    final result = ListPersonalStampsResponse._();
    if (stamps != null) result.stamps.addAll(stamps);
    if (page != null) result.page = page;
    return result;
  }

  ListPersonalStampsResponse._();

  factory ListPersonalStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPersonalStampsResponse()..mergeFromBuffer(data, registry);
  factory ListPersonalStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPersonalStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPersonalStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListPersonalStampsResponse.$_createMessage)
    ..pPM<Stamp>(1, _omitFieldNames ? '' : 'stamps',
        subBuilder: Stamp.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPersonalStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPersonalStampsResponse copyWith(
          void Function(ListPersonalStampsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPersonalStampsResponse))
          as ListPersonalStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPersonalStampsResponse() / ListPersonalStampsResponse.new instead')
  static ListPersonalStampsResponse create() => ListPersonalStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPersonalStampsResponse._();
  @$core.override
  ListPersonalStampsResponse createEmptyInstance() =>
      ListPersonalStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPersonalStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPersonalStampsResponse>(
          ListPersonalStampsResponse.$_createMessage);
  static ListPersonalStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Stamp> get stamps => $_getList(0);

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

class UpdatePersonalStampRequest extends $pb.GeneratedMessage {
  factory UpdatePersonalStampRequest({
    $core.String? stampId,
    $core.String? name,
    $core.String? emoji,
    KeywordList? keywords,
  }) {
    final result = UpdatePersonalStampRequest._();
    if (stampId != null) result.stampId = stampId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (keywords != null) result.keywords = keywords;
    return result;
  }

  UpdatePersonalStampRequest._();

  factory UpdatePersonalStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePersonalStampRequest()..mergeFromBuffer(data, registry);
  factory UpdatePersonalStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePersonalStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePersonalStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdatePersonalStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<KeywordList>(4, _omitFieldNames ? '' : 'keywords',
        subBuilder: KeywordList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePersonalStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePersonalStampRequest copyWith(
          void Function(UpdatePersonalStampRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdatePersonalStampRequest))
          as UpdatePersonalStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePersonalStampRequest() / UpdatePersonalStampRequest.new instead')
  static UpdatePersonalStampRequest create() => UpdatePersonalStampRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePersonalStampRequest._();
  @$core.override
  UpdatePersonalStampRequest createEmptyInstance() =>
      UpdatePersonalStampRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePersonalStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePersonalStampRequest>(
          UpdatePersonalStampRequest.$_createMessage);
  static UpdatePersonalStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);

  /// Fields that are not set stay as they are.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  KeywordList get keywords => $_getN(3);
  @$pb.TagNumber(4)
  set keywords(KeywordList value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKeywords() => $_has(3);
  @$pb.TagNumber(4)
  void clearKeywords() => $_clearField(4);
  @$pb.TagNumber(4)
  KeywordList ensureKeywords() => $_ensure(3);
}

class UpdatePersonalStampResponse extends $pb.GeneratedMessage {
  factory UpdatePersonalStampResponse({
    Stamp? stamp,
  }) {
    final result = UpdatePersonalStampResponse._();
    if (stamp != null) result.stamp = stamp;
    return result;
  }

  UpdatePersonalStampResponse._();

  factory UpdatePersonalStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePersonalStampResponse()..mergeFromBuffer(data, registry);
  factory UpdatePersonalStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePersonalStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePersonalStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdatePersonalStampResponse.$_createMessage)
    ..aOM<Stamp>(1, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePersonalStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePersonalStampResponse copyWith(
          void Function(UpdatePersonalStampResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdatePersonalStampResponse))
          as UpdatePersonalStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePersonalStampResponse() / UpdatePersonalStampResponse.new instead')
  static UpdatePersonalStampResponse create() =>
      UpdatePersonalStampResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePersonalStampResponse._();
  @$core.override
  UpdatePersonalStampResponse createEmptyInstance() =>
      UpdatePersonalStampResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePersonalStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePersonalStampResponse>(
          UpdatePersonalStampResponse.$_createMessage);
  static UpdatePersonalStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stamp get stamp => $_getN(0);
  @$pb.TagNumber(1)
  set stamp(Stamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStamp() => $_has(0);
  @$pb.TagNumber(1)
  void clearStamp() => $_clearField(1);
  @$pb.TagNumber(1)
  Stamp ensureStamp() => $_ensure(0);
}

class DeletePersonalStampRequest extends $pb.GeneratedMessage {
  factory DeletePersonalStampRequest({
    $core.String? stampId,
  }) {
    final result = DeletePersonalStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  DeletePersonalStampRequest._();

  factory DeletePersonalStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePersonalStampRequest()..mergeFromBuffer(data, registry);
  factory DeletePersonalStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePersonalStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePersonalStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: DeletePersonalStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePersonalStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePersonalStampRequest copyWith(
          void Function(DeletePersonalStampRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DeletePersonalStampRequest))
          as DeletePersonalStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePersonalStampRequest() / DeletePersonalStampRequest.new instead')
  static DeletePersonalStampRequest create() => DeletePersonalStampRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeletePersonalStampRequest._();
  @$core.override
  DeletePersonalStampRequest createEmptyInstance() =>
      DeletePersonalStampRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePersonalStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePersonalStampRequest>(
          DeletePersonalStampRequest.$_createMessage);
  static DeletePersonalStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class DeletePersonalStampResponse extends $pb.GeneratedMessage {
  factory DeletePersonalStampResponse() => DeletePersonalStampResponse._();

  DeletePersonalStampResponse._();

  factory DeletePersonalStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePersonalStampResponse()..mergeFromBuffer(data, registry);
  factory DeletePersonalStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePersonalStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePersonalStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: DeletePersonalStampResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePersonalStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePersonalStampResponse copyWith(
          void Function(DeletePersonalStampResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeletePersonalStampResponse))
          as DeletePersonalStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePersonalStampResponse() / DeletePersonalStampResponse.new instead')
  static DeletePersonalStampResponse create() =>
      DeletePersonalStampResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeletePersonalStampResponse._();
  @$core.override
  DeletePersonalStampResponse createEmptyInstance() =>
      DeletePersonalStampResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePersonalStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePersonalStampResponse>(
          DeletePersonalStampResponse.$_createMessage);
  static DeletePersonalStampResponse? _defaultInstance;
}

class ReorderPersonalStampsRequest extends $pb.GeneratedMessage {
  factory ReorderPersonalStampsRequest({
    $core.Iterable<$core.String>? stampIds,
  }) {
    final result = ReorderPersonalStampsRequest._();
    if (stampIds != null) result.stampIds.addAll(stampIds);
    return result;
  }

  ReorderPersonalStampsRequest._();

  factory ReorderPersonalStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderPersonalStampsRequest()..mergeFromBuffer(data, registry);
  factory ReorderPersonalStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderPersonalStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderPersonalStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderPersonalStampsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'stampIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderPersonalStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderPersonalStampsRequest copyWith(
          void Function(ReorderPersonalStampsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ReorderPersonalStampsRequest))
          as ReorderPersonalStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderPersonalStampsRequest() / ReorderPersonalStampsRequest.new instead')
  static ReorderPersonalStampsRequest create() =>
      ReorderPersonalStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderPersonalStampsRequest._();
  @$core.override
  ReorderPersonalStampsRequest createEmptyInstance() =>
      ReorderPersonalStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderPersonalStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderPersonalStampsRequest>(
          ReorderPersonalStampsRequest.$_createMessage);
  static ReorderPersonalStampsRequest? _defaultInstance;

  /// Every personal stamp of the user, in the new order.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get stampIds => $_getList(0);
}

class ReorderPersonalStampsResponse extends $pb.GeneratedMessage {
  factory ReorderPersonalStampsResponse() => ReorderPersonalStampsResponse._();

  ReorderPersonalStampsResponse._();

  factory ReorderPersonalStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderPersonalStampsResponse()..mergeFromBuffer(data, registry);
  factory ReorderPersonalStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderPersonalStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderPersonalStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderPersonalStampsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderPersonalStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderPersonalStampsResponse copyWith(
          void Function(ReorderPersonalStampsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ReorderPersonalStampsResponse))
          as ReorderPersonalStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderPersonalStampsResponse() / ReorderPersonalStampsResponse.new instead')
  static ReorderPersonalStampsResponse create() =>
      ReorderPersonalStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderPersonalStampsResponse._();
  @$core.override
  ReorderPersonalStampsResponse createEmptyInstance() =>
      ReorderPersonalStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderPersonalStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderPersonalStampsResponse>(
          ReorderPersonalStampsResponse.$_createMessage);
  static ReorderPersonalStampsResponse? _defaultInstance;
}

class SearchLibraryStampsRequest extends $pb.GeneratedMessage {
  factory SearchLibraryStampsRequest({
    $core.String? query,
    $core.int? limit,
  }) {
    final result = SearchLibraryStampsRequest._();
    if (query != null) result.query = query;
    if (limit != null) result.limit = limit;
    return result;
  }

  SearchLibraryStampsRequest._();

  factory SearchLibraryStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchLibraryStampsRequest()..mergeFromBuffer(data, registry);
  factory SearchLibraryStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchLibraryStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchLibraryStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SearchLibraryStampsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchLibraryStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchLibraryStampsRequest copyWith(
          void Function(SearchLibraryStampsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SearchLibraryStampsRequest))
          as SearchLibraryStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchLibraryStampsRequest() / SearchLibraryStampsRequest.new instead')
  static SearchLibraryStampsRequest create() => SearchLibraryStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SearchLibraryStampsRequest._();
  @$core.override
  SearchLibraryStampsRequest createEmptyInstance() =>
      SearchLibraryStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchLibraryStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchLibraryStampsRequest>(
          SearchLibraryStampsRequest.$_createMessage);
  static SearchLibraryStampsRequest? _defaultInstance;

  /// A word (matches names and keywords) or an emoji. 1-64 characters; empty returns nothing.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// 0 = 30; at most 60.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SearchLibraryStampsResponse extends $pb.GeneratedMessage {
  factory SearchLibraryStampsResponse({
    $core.Iterable<Stamp>? stamps,
  }) {
    final result = SearchLibraryStampsResponse._();
    if (stamps != null) result.stamps.addAll(stamps);
    return result;
  }

  SearchLibraryStampsResponse._();

  factory SearchLibraryStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchLibraryStampsResponse()..mergeFromBuffer(data, registry);
  factory SearchLibraryStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchLibraryStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchLibraryStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SearchLibraryStampsResponse.$_createMessage)
    ..pPM<Stamp>(1, _omitFieldNames ? '' : 'stamps',
        subBuilder: Stamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchLibraryStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchLibraryStampsResponse copyWith(
          void Function(SearchLibraryStampsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SearchLibraryStampsResponse))
          as SearchLibraryStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchLibraryStampsResponse() / SearchLibraryStampsResponse.new instead')
  static SearchLibraryStampsResponse create() =>
      SearchLibraryStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SearchLibraryStampsResponse._();
  @$core.override
  SearchLibraryStampsResponse createEmptyInstance() =>
      SearchLibraryStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchLibraryStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchLibraryStampsResponse>(
          SearchLibraryStampsResponse.$_createMessage);
  static SearchLibraryStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Stamp> get stamps => $_getList(0);
}

/// One send recorded in the usage log.
class UsageEntry extends $pb.GeneratedMessage {
  factory UsageEntry({
    $core.String? id,
    Stamp? stamp,
    UsageContext? context,
    $1.Timestamp? sentAt,
  }) {
    final result = UsageEntry._();
    if (id != null) result.id = id;
    if (stamp != null) result.stamp = stamp;
    if (context != null) result.context = context;
    if (sentAt != null) result.sentAt = sentAt;
    return result;
  }

  UsageEntry._();

  factory UsageEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageEntry()..mergeFromBuffer(data, registry);
  factory UsageEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UsageEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UsageEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<Stamp>(2, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..aE<UsageContext>(3, _omitFieldNames ? '' : 'context',
        enumValues: UsageContext.values)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'sentAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageEntry copyWith(void Function(UsageEntry) updates) =>
      super.copyWith((message) => updates(message as UsageEntry)) as UsageEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UsageEntry() / UsageEntry.new instead')
  static UsageEntry create() => UsageEntry._();
  static $pb.GeneratedMessage $_createMessage() => UsageEntry._();
  @$core.override
  UsageEntry createEmptyInstance() => UsageEntry._();
  @$core.pragma('dart2js:noInline')
  static UsageEntry getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UsageEntry>(UsageEntry.$_createMessage);
  static UsageEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  Stamp get stamp => $_getN(1);
  @$pb.TagNumber(2)
  set stamp(Stamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStamp() => $_has(1);
  @$pb.TagNumber(2)
  void clearStamp() => $_clearField(2);
  @$pb.TagNumber(2)
  Stamp ensureStamp() => $_ensure(1);

  @$pb.TagNumber(3)
  UsageContext get context => $_getN(2);
  @$pb.TagNumber(3)
  set context(UsageContext value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasContext() => $_has(2);
  @$pb.TagNumber(3)
  void clearContext() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get sentAt => $_getN(3);
  @$pb.TagNumber(4)
  set sentAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSentAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearSentAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureSentAt() => $_ensure(3);
}

class ListUsageLogRequest extends $pb.GeneratedMessage {
  factory ListUsageLogRequest({
    $0.PageRequest? page,
  }) {
    final result = ListUsageLogRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListUsageLogRequest._();

  factory ListUsageLogRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUsageLogRequest()..mergeFromBuffer(data, registry);
  factory ListUsageLogRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUsageLogRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUsageLogRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListUsageLogRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUsageLogRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUsageLogRequest copyWith(void Function(ListUsageLogRequest) updates) =>
      super.copyWith((message) => updates(message as ListUsageLogRequest))
          as ListUsageLogRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListUsageLogRequest() / ListUsageLogRequest.new instead')
  static ListUsageLogRequest create() => ListUsageLogRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListUsageLogRequest._();
  @$core.override
  ListUsageLogRequest createEmptyInstance() => ListUsageLogRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUsageLogRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUsageLogRequest>(
          ListUsageLogRequest.$_createMessage);
  static ListUsageLogRequest? _defaultInstance;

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

class ListUsageLogResponse extends $pb.GeneratedMessage {
  factory ListUsageLogResponse({
    $core.Iterable<UsageEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = ListUsageLogResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  ListUsageLogResponse._();

  factory ListUsageLogResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUsageLogResponse()..mergeFromBuffer(data, registry);
  factory ListUsageLogResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUsageLogResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUsageLogResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListUsageLogResponse.$_createMessage)
    ..pPM<UsageEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: UsageEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUsageLogResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUsageLogResponse copyWith(void Function(ListUsageLogResponse) updates) =>
      super.copyWith((message) => updates(message as ListUsageLogResponse))
          as ListUsageLogResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUsageLogResponse() / ListUsageLogResponse.new instead')
  static ListUsageLogResponse create() => ListUsageLogResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListUsageLogResponse._();
  @$core.override
  ListUsageLogResponse createEmptyInstance() => ListUsageLogResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUsageLogResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUsageLogResponse>(
          ListUsageLogResponse.$_createMessage);
  static ListUsageLogResponse? _defaultInstance;

  /// Sends of deleted stamps are left out.
  @$pb.TagNumber(1)
  $pb.PbList<UsageEntry> get entries => $_getList(0);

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

/// The caller as a stamp creator.
class CreatorProfile extends $pb.GeneratedMessage {
  factory CreatorProfile({
    $core.bool? trusted,
    $core.int? packCount,
    $core.int? publishedPackCount,
    $fixnum.Int64? installCount,
    $fixnum.Int64? sendCount,
    $fixnum.Int64? saleCount,
    $fixnum.Int64? earnings,
    $core.int? feePercent,
    $core.int? maxPacks,
    $core.int? maxStampsPerPack,
    $core.int? minPrice,
    $core.int? maxPrice,
  }) {
    final result = CreatorProfile._();
    if (trusted != null) result.trusted = trusted;
    if (packCount != null) result.packCount = packCount;
    if (publishedPackCount != null)
      result.publishedPackCount = publishedPackCount;
    if (installCount != null) result.installCount = installCount;
    if (sendCount != null) result.sendCount = sendCount;
    if (saleCount != null) result.saleCount = saleCount;
    if (earnings != null) result.earnings = earnings;
    if (feePercent != null) result.feePercent = feePercent;
    if (maxPacks != null) result.maxPacks = maxPacks;
    if (maxStampsPerPack != null) result.maxStampsPerPack = maxStampsPerPack;
    if (minPrice != null) result.minPrice = minPrice;
    if (maxPrice != null) result.maxPrice = maxPrice;
    return result;
  }

  CreatorProfile._();

  factory CreatorProfile.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatorProfile()..mergeFromBuffer(data, registry);
  factory CreatorProfile.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatorProfile()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatorProfile',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CreatorProfile.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'trusted')
    ..aI(2, _omitFieldNames ? '' : 'packCount')
    ..aI(3, _omitFieldNames ? '' : 'publishedPackCount')
    ..aInt64(4, _omitFieldNames ? '' : 'installCount')
    ..aInt64(5, _omitFieldNames ? '' : 'sendCount')
    ..aInt64(6, _omitFieldNames ? '' : 'saleCount')
    ..aInt64(7, _omitFieldNames ? '' : 'earnings')
    ..aI(8, _omitFieldNames ? '' : 'feePercent')
    ..aI(9, _omitFieldNames ? '' : 'maxPacks')
    ..aI(10, _omitFieldNames ? '' : 'maxStampsPerPack')
    ..aI(11, _omitFieldNames ? '' : 'minPrice')
    ..aI(12, _omitFieldNames ? '' : 'maxPrice')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatorProfile clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatorProfile copyWith(void Function(CreatorProfile) updates) =>
      super.copyWith((message) => updates(message as CreatorProfile))
          as CreatorProfile;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatorProfile() / CreatorProfile.new instead')
  static CreatorProfile create() => CreatorProfile._();
  static $pb.GeneratedMessage $_createMessage() => CreatorProfile._();
  @$core.override
  CreatorProfile createEmptyInstance() => CreatorProfile._();
  @$core.pragma('dart2js:noInline')
  static CreatorProfile getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreatorProfile>(
          CreatorProfile.$_createMessage);
  static CreatorProfile? _defaultInstance;

  /// Packs are published without review.
  @$pb.TagNumber(1)
  $core.bool get trusted => $_getBF(0);
  @$pb.TagNumber(1)
  set trusted($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTrusted() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrusted() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get packCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set packCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPackCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPackCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get publishedPackCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set publishedPackCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPublishedPackCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPublishedPackCount() => $_clearField(3);

  /// Current installs across all packs.
  @$pb.TagNumber(4)
  $fixnum.Int64 get installCount => $_getI64(3);
  @$pb.TagNumber(4)
  set installCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasInstallCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearInstallCount() => $_clearField(4);

  /// Sends across all packs.
  @$pb.TagNumber(5)
  $fixnum.Int64 get sendCount => $_getI64(4);
  @$pb.TagNumber(5)
  set sendCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSendCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearSendCount() => $_clearField(5);

  /// Packs sold.
  @$pb.TagNumber(6)
  $fixnum.Int64 get saleCount => $_getI64(5);
  @$pb.TagNumber(6)
  set saleCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSaleCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearSaleCount() => $_clearField(6);

  /// Coins earned from sales, after the platform fee.
  @$pb.TagNumber(7)
  $fixnum.Int64 get earnings => $_getI64(6);
  @$pb.TagNumber(7)
  set earnings($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEarnings() => $_has(6);
  @$pb.TagNumber(7)
  void clearEarnings() => $_clearField(7);

  /// Share of each sale kept by the platform, in percent.
  @$pb.TagNumber(8)
  $core.int get feePercent => $_getIZ(7);
  @$pb.TagNumber(8)
  set feePercent($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFeePercent() => $_has(7);
  @$pb.TagNumber(8)
  void clearFeePercent() => $_clearField(8);

  /// Limits the studio should show.
  @$pb.TagNumber(9)
  $core.int get maxPacks => $_getIZ(8);
  @$pb.TagNumber(9)
  set maxPacks($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMaxPacks() => $_has(8);
  @$pb.TagNumber(9)
  void clearMaxPacks() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get maxStampsPerPack => $_getIZ(9);
  @$pb.TagNumber(10)
  set maxStampsPerPack($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMaxStampsPerPack() => $_has(9);
  @$pb.TagNumber(10)
  void clearMaxStampsPerPack() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.int get minPrice => $_getIZ(10);
  @$pb.TagNumber(11)
  set minPrice($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasMinPrice() => $_has(10);
  @$pb.TagNumber(11)
  void clearMinPrice() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.int get maxPrice => $_getIZ(11);
  @$pb.TagNumber(12)
  set maxPrice($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasMaxPrice() => $_has(11);
  @$pb.TagNumber(12)
  void clearMaxPrice() => $_clearField(12);
}

class GetCreatorProfileRequest extends $pb.GeneratedMessage {
  factory GetCreatorProfileRequest() => GetCreatorProfileRequest._();

  GetCreatorProfileRequest._();

  factory GetCreatorProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCreatorProfileRequest()..mergeFromBuffer(data, registry);
  factory GetCreatorProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCreatorProfileRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCreatorProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetCreatorProfileRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCreatorProfileRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCreatorProfileRequest copyWith(
          void Function(GetCreatorProfileRequest) updates) =>
      super.copyWith((message) => updates(message as GetCreatorProfileRequest))
          as GetCreatorProfileRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCreatorProfileRequest() / GetCreatorProfileRequest.new instead')
  static GetCreatorProfileRequest create() => GetCreatorProfileRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCreatorProfileRequest._();
  @$core.override
  GetCreatorProfileRequest createEmptyInstance() =>
      GetCreatorProfileRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCreatorProfileRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCreatorProfileRequest>(
          GetCreatorProfileRequest.$_createMessage);
  static GetCreatorProfileRequest? _defaultInstance;
}

class GetCreatorProfileResponse extends $pb.GeneratedMessage {
  factory GetCreatorProfileResponse({
    CreatorProfile? profile,
  }) {
    final result = GetCreatorProfileResponse._();
    if (profile != null) result.profile = profile;
    return result;
  }

  GetCreatorProfileResponse._();

  factory GetCreatorProfileResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCreatorProfileResponse()..mergeFromBuffer(data, registry);
  factory GetCreatorProfileResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCreatorProfileResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCreatorProfileResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetCreatorProfileResponse.$_createMessage)
    ..aOM<CreatorProfile>(1, _omitFieldNames ? '' : 'profile',
        subBuilder: CreatorProfile.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCreatorProfileResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCreatorProfileResponse copyWith(
          void Function(GetCreatorProfileResponse) updates) =>
      super.copyWith((message) => updates(message as GetCreatorProfileResponse))
          as GetCreatorProfileResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCreatorProfileResponse() / GetCreatorProfileResponse.new instead')
  static GetCreatorProfileResponse create() => GetCreatorProfileResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetCreatorProfileResponse._();
  @$core.override
  GetCreatorProfileResponse createEmptyInstance() =>
      GetCreatorProfileResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCreatorProfileResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCreatorProfileResponse>(
          GetCreatorProfileResponse.$_createMessage);
  static GetCreatorProfileResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CreatorProfile get profile => $_getN(0);
  @$pb.TagNumber(1)
  set profile(CreatorProfile value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProfile() => $_has(0);
  @$pb.TagNumber(1)
  void clearProfile() => $_clearField(1);
  @$pb.TagNumber(1)
  CreatorProfile ensureProfile() => $_ensure(0);
}

class ListMyPacksRequest extends $pb.GeneratedMessage {
  factory ListMyPacksRequest({
    PackStatus? status,
    $0.PageRequest? page,
    $core.bool? official,
  }) {
    final result = ListMyPacksRequest._();
    if (status != null) result.status = status;
    if (page != null) result.page = page;
    if (official != null) result.official = official;
    return result;
  }

  ListMyPacksRequest._();

  factory ListMyPacksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPacksRequest()..mergeFromBuffer(data, registry);
  factory ListMyPacksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPacksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPacksRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListMyPacksRequest.$_createMessage)
    ..aE<PackStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: PackStatus.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'official')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPacksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPacksRequest copyWith(void Function(ListMyPacksRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyPacksRequest))
          as ListMyPacksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListMyPacksRequest() / ListMyPacksRequest.new instead')
  static ListMyPacksRequest create() => ListMyPacksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPacksRequest._();
  @$core.override
  ListMyPacksRequest createEmptyInstance() => ListMyPacksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyPacksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPacksRequest>(
          ListMyPacksRequest.$_createMessage);
  static ListMyPacksRequest? _defaultInstance;

  /// Only packs in this status. UNSPECIFIED = all.
  @$pb.TagNumber(1)
  PackStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(PackStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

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

  /// List the official packs instead of the caller's own (admins only).
  @$pb.TagNumber(3)
  $core.bool get official => $_getBF(2);
  @$pb.TagNumber(3)
  set official($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOfficial() => $_has(2);
  @$pb.TagNumber(3)
  void clearOfficial() => $_clearField(3);
}

class ListMyPacksResponse extends $pb.GeneratedMessage {
  factory ListMyPacksResponse({
    $core.Iterable<PackSummary>? packs,
    $0.PageInfo? page,
  }) {
    final result = ListMyPacksResponse._();
    if (packs != null) result.packs.addAll(packs);
    if (page != null) result.page = page;
    return result;
  }

  ListMyPacksResponse._();

  factory ListMyPacksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPacksResponse()..mergeFromBuffer(data, registry);
  factory ListMyPacksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPacksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPacksResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListMyPacksResponse.$_createMessage)
    ..pPM<PackSummary>(1, _omitFieldNames ? '' : 'packs',
        subBuilder: PackSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPacksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPacksResponse copyWith(void Function(ListMyPacksResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyPacksResponse))
          as ListMyPacksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMyPacksResponse() / ListMyPacksResponse.new instead')
  static ListMyPacksResponse create() => ListMyPacksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPacksResponse._();
  @$core.override
  ListMyPacksResponse createEmptyInstance() => ListMyPacksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyPacksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPacksResponse>(
          ListMyPacksResponse.$_createMessage);
  static ListMyPacksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PackSummary> get packs => $_getList(0);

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

class CreatePackRequest extends $pb.GeneratedMessage {
  factory CreatePackRequest({
    $core.String? name,
    $core.String? description,
    $core.Iterable<$core.String>? tags,
    $core.int? price,
    $core.bool? official,
  }) {
    final result = CreatePackRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (tags != null) result.tags.addAll(tags);
    if (price != null) result.price = price;
    if (official != null) result.official = official;
    return result;
  }

  CreatePackRequest._();

  factory CreatePackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePackRequest()..mergeFromBuffer(data, registry);
  factory CreatePackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CreatePackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPS(3, _omitFieldNames ? '' : 'tags')
    ..aI(4, _omitFieldNames ? '' : 'price')
    ..aOB(5, _omitFieldNames ? '' : 'official')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePackRequest copyWith(void Function(CreatePackRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePackRequest))
          as CreatePackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePackRequest() / CreatePackRequest.new instead')
  static CreatePackRequest create() => CreatePackRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePackRequest._();
  @$core.override
  CreatePackRequest createEmptyInstance() => CreatePackRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreatePackRequest>(
          CreatePackRequest.$_createMessage);
  static CreatePackRequest? _defaultInstance;

  /// 1-40 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// At most 500 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// At most 10 tags of at most 24 characters; '#' and case are ignored.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get tags => $_getList(2);

  /// Coins; 0 = free, otherwise between `min_price` and `max_price`.
  @$pb.TagNumber(4)
  $core.int get price => $_getIZ(3);
  @$pb.TagNumber(4)
  set price($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPrice() => $_has(3);
  @$pb.TagNumber(4)
  void clearPrice() => $_clearField(4);

  /// Create an official pack (admins only).
  @$pb.TagNumber(5)
  $core.bool get official => $_getBF(4);
  @$pb.TagNumber(5)
  set official($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOfficial() => $_has(4);
  @$pb.TagNumber(5)
  void clearOfficial() => $_clearField(5);
}

class CreatePackResponse extends $pb.GeneratedMessage {
  factory CreatePackResponse({
    Pack? pack,
  }) {
    final result = CreatePackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  CreatePackResponse._();

  factory CreatePackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePackResponse()..mergeFromBuffer(data, registry);
  factory CreatePackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: CreatePackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePackResponse copyWith(void Function(CreatePackResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePackResponse))
          as CreatePackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePackResponse() / CreatePackResponse.new instead')
  static CreatePackResponse create() => CreatePackResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePackResponse._();
  @$core.override
  CreatePackResponse createEmptyInstance() => CreatePackResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePackResponse>(
          CreatePackResponse.$_createMessage);
  static CreatePackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class UpdatePackRequest extends $pb.GeneratedMessage {
  factory UpdatePackRequest({
    $core.String? packId,
    $core.String? name,
    $core.String? description,
    TagList? tags,
    $core.int? price,
    $core.String? coverStampId,
  }) {
    final result = UpdatePackRequest._();
    if (packId != null) result.packId = packId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (tags != null) result.tags = tags;
    if (price != null) result.price = price;
    if (coverStampId != null) result.coverStampId = coverStampId;
    return result;
  }

  UpdatePackRequest._();

  factory UpdatePackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePackRequest()..mergeFromBuffer(data, registry);
  factory UpdatePackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdatePackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<TagList>(4, _omitFieldNames ? '' : 'tags',
        subBuilder: TagList.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'price')
    ..aOS(6, _omitFieldNames ? '' : 'coverStampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePackRequest copyWith(void Function(UpdatePackRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePackRequest))
          as UpdatePackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePackRequest() / UpdatePackRequest.new instead')
  static UpdatePackRequest create() => UpdatePackRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePackRequest._();
  @$core.override
  UpdatePackRequest createEmptyInstance() => UpdatePackRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdatePackRequest>(
          UpdatePackRequest.$_createMessage);
  static UpdatePackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  /// Fields that are not set stay as they are.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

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
  $core.int get price => $_getIZ(4);
  @$pb.TagNumber(5)
  set price($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPrice() => $_has(4);
  @$pb.TagNumber(5)
  void clearPrice() => $_clearField(5);

  /// A stamp of this pack to use as cover; empty string = the first stamp.
  @$pb.TagNumber(6)
  $core.String get coverStampId => $_getSZ(5);
  @$pb.TagNumber(6)
  set coverStampId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCoverStampId() => $_has(5);
  @$pb.TagNumber(6)
  void clearCoverStampId() => $_clearField(6);
}

class UpdatePackResponse extends $pb.GeneratedMessage {
  factory UpdatePackResponse({
    Pack? pack,
  }) {
    final result = UpdatePackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  UpdatePackResponse._();

  factory UpdatePackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePackResponse()..mergeFromBuffer(data, registry);
  factory UpdatePackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdatePackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePackResponse copyWith(void Function(UpdatePackResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePackResponse))
          as UpdatePackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePackResponse() / UpdatePackResponse.new instead')
  static UpdatePackResponse create() => UpdatePackResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePackResponse._();
  @$core.override
  UpdatePackResponse createEmptyInstance() => UpdatePackResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePackResponse>(
          UpdatePackResponse.$_createMessage);
  static UpdatePackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class DeletePackRequest extends $pb.GeneratedMessage {
  factory DeletePackRequest({
    $core.String? packId,
  }) {
    final result = DeletePackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  DeletePackRequest._();

  factory DeletePackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePackRequest()..mergeFromBuffer(data, registry);
  factory DeletePackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: DeletePackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePackRequest copyWith(void Function(DeletePackRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePackRequest))
          as DeletePackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeletePackRequest() / DeletePackRequest.new instead')
  static DeletePackRequest create() => DeletePackRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePackRequest._();
  @$core.override
  DeletePackRequest createEmptyInstance() => DeletePackRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeletePackRequest>(
          DeletePackRequest.$_createMessage);
  static DeletePackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class DeletePackResponse extends $pb.GeneratedMessage {
  factory DeletePackResponse() => DeletePackResponse._();

  DeletePackResponse._();

  factory DeletePackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePackResponse()..mergeFromBuffer(data, registry);
  factory DeletePackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: DeletePackResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePackResponse copyWith(void Function(DeletePackResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePackResponse))
          as DeletePackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeletePackResponse() / DeletePackResponse.new instead')
  static DeletePackResponse create() => DeletePackResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePackResponse._();
  @$core.override
  DeletePackResponse createEmptyInstance() => DeletePackResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePackResponse>(
          DeletePackResponse.$_createMessage);
  static DeletePackResponse? _defaultInstance;
}

/// A stamp to add to a pack.
class NewStamp extends $pb.GeneratedMessage {
  factory NewStamp({
    $core.String? assetId,
    $core.String? name,
    $core.String? emoji,
    $core.Iterable<$core.String>? keywords,
  }) {
    final result = NewStamp._();
    if (assetId != null) result.assetId = assetId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (keywords != null) result.keywords.addAll(keywords);
    return result;
  }

  NewStamp._();

  factory NewStamp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewStamp()..mergeFromBuffer(data, registry);
  factory NewStamp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewStamp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewStamp',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: NewStamp.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..pPS(4, _omitFieldNames ? '' : 'keywords')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewStamp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewStamp copyWith(void Function(NewStamp) updates) =>
      super.copyWith((message) => updates(message as NewStamp)) as NewStamp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewStamp() / NewStamp.new instead')
  static NewStamp create() => NewStamp._();
  static $pb.GeneratedMessage $_createMessage() => NewStamp._();
  @$core.override
  NewStamp createEmptyInstance() => NewStamp._();
  @$core.pragma('dart2js:noInline')
  static NewStamp getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NewStamp>(NewStamp.$_createMessage);
  static NewStamp? _defaultInstance;

  /// A READY upload with `ASSET_PURPOSE_STAMP` owned by the caller: a still
  /// image, an animated WebP/APNG/GIF or a dotLottie file.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// Alt text, at most 40 characters. May be empty.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// At most one emoji. May be empty.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// At most 10 words of at most 24 characters.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get keywords => $_getList(3);
}

class AddStampsRequest extends $pb.GeneratedMessage {
  factory AddStampsRequest({
    $core.String? packId,
    $core.Iterable<NewStamp>? stamps,
  }) {
    final result = AddStampsRequest._();
    if (packId != null) result.packId = packId;
    if (stamps != null) result.stamps.addAll(stamps);
    return result;
  }

  AddStampsRequest._();

  factory AddStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddStampsRequest()..mergeFromBuffer(data, registry);
  factory AddStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: AddStampsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..pPM<NewStamp>(2, _omitFieldNames ? '' : 'stamps',
        subBuilder: NewStamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddStampsRequest copyWith(void Function(AddStampsRequest) updates) =>
      super.copyWith((message) => updates(message as AddStampsRequest))
          as AddStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddStampsRequest() / AddStampsRequest.new instead')
  static AddStampsRequest create() => AddStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddStampsRequest._();
  @$core.override
  AddStampsRequest createEmptyInstance() => AddStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static AddStampsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddStampsRequest>(
          AddStampsRequest.$_createMessage);
  static AddStampsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<NewStamp> get stamps => $_getList(1);
}

class AddStampsResponse extends $pb.GeneratedMessage {
  factory AddStampsResponse({
    Pack? pack,
  }) {
    final result = AddStampsResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  AddStampsResponse._();

  factory AddStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddStampsResponse()..mergeFromBuffer(data, registry);
  factory AddStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: AddStampsResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddStampsResponse copyWith(void Function(AddStampsResponse) updates) =>
      super.copyWith((message) => updates(message as AddStampsResponse))
          as AddStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddStampsResponse() / AddStampsResponse.new instead')
  static AddStampsResponse create() => AddStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddStampsResponse._();
  @$core.override
  AddStampsResponse createEmptyInstance() => AddStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static AddStampsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddStampsResponse>(
          AddStampsResponse.$_createMessage);
  static AddStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class UpdateStampRequest extends $pb.GeneratedMessage {
  factory UpdateStampRequest({
    $core.String? stampId,
    $core.String? name,
    $core.String? emoji,
    KeywordList? keywords,
  }) {
    final result = UpdateStampRequest._();
    if (stampId != null) result.stampId = stampId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (keywords != null) result.keywords = keywords;
    return result;
  }

  UpdateStampRequest._();

  factory UpdateStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStampRequest()..mergeFromBuffer(data, registry);
  factory UpdateStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdateStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<KeywordList>(4, _omitFieldNames ? '' : 'keywords',
        subBuilder: KeywordList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStampRequest copyWith(void Function(UpdateStampRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateStampRequest))
          as UpdateStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateStampRequest() / UpdateStampRequest.new instead')
  static UpdateStampRequest create() => UpdateStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStampRequest._();
  @$core.override
  UpdateStampRequest createEmptyInstance() => UpdateStampRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStampRequest>(
          UpdateStampRequest.$_createMessage);
  static UpdateStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);

  /// Fields that are not set stay as they are.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  KeywordList get keywords => $_getN(3);
  @$pb.TagNumber(4)
  set keywords(KeywordList value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKeywords() => $_has(3);
  @$pb.TagNumber(4)
  void clearKeywords() => $_clearField(4);
  @$pb.TagNumber(4)
  KeywordList ensureKeywords() => $_ensure(3);
}

class UpdateStampResponse extends $pb.GeneratedMessage {
  factory UpdateStampResponse({
    Stamp? stamp,
  }) {
    final result = UpdateStampResponse._();
    if (stamp != null) result.stamp = stamp;
    return result;
  }

  UpdateStampResponse._();

  factory UpdateStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStampResponse()..mergeFromBuffer(data, registry);
  factory UpdateStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UpdateStampResponse.$_createMessage)
    ..aOM<Stamp>(1, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateStampResponse copyWith(void Function(UpdateStampResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateStampResponse))
          as UpdateStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateStampResponse() / UpdateStampResponse.new instead')
  static UpdateStampResponse create() => UpdateStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateStampResponse._();
  @$core.override
  UpdateStampResponse createEmptyInstance() => UpdateStampResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateStampResponse>(
          UpdateStampResponse.$_createMessage);
  static UpdateStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Stamp get stamp => $_getN(0);
  @$pb.TagNumber(1)
  set stamp(Stamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStamp() => $_has(0);
  @$pb.TagNumber(1)
  void clearStamp() => $_clearField(1);
  @$pb.TagNumber(1)
  Stamp ensureStamp() => $_ensure(0);
}

class RemoveStampRequest extends $pb.GeneratedMessage {
  factory RemoveStampRequest({
    $core.String? stampId,
  }) {
    final result = RemoveStampRequest._();
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  RemoveStampRequest._();

  factory RemoveStampRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStampRequest()..mergeFromBuffer(data, registry);
  factory RemoveStampRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStampRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStampRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: RemoveStampRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStampRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStampRequest copyWith(void Function(RemoveStampRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveStampRequest))
          as RemoveStampRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoveStampRequest() / RemoveStampRequest.new instead')
  static RemoveStampRequest create() => RemoveStampRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveStampRequest._();
  @$core.override
  RemoveStampRequest createEmptyInstance() => RemoveStampRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveStampRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStampRequest>(
          RemoveStampRequest.$_createMessage);
  static RemoveStampRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get stampId => $_getSZ(0);
  @$pb.TagNumber(1)
  set stampId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStampId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStampId() => $_clearField(1);
}

class RemoveStampResponse extends $pb.GeneratedMessage {
  factory RemoveStampResponse({
    Pack? pack,
  }) {
    final result = RemoveStampResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  RemoveStampResponse._();

  factory RemoveStampResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStampResponse()..mergeFromBuffer(data, registry);
  factory RemoveStampResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStampResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStampResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: RemoveStampResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStampResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStampResponse copyWith(void Function(RemoveStampResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveStampResponse))
          as RemoveStampResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RemoveStampResponse() / RemoveStampResponse.new instead')
  static RemoveStampResponse create() => RemoveStampResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveStampResponse._();
  @$core.override
  RemoveStampResponse createEmptyInstance() => RemoveStampResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveStampResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStampResponse>(
          RemoveStampResponse.$_createMessage);
  static RemoveStampResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class ReorderStampsRequest extends $pb.GeneratedMessage {
  factory ReorderStampsRequest({
    $core.String? packId,
    $core.Iterable<$core.String>? stampIds,
  }) {
    final result = ReorderStampsRequest._();
    if (packId != null) result.packId = packId;
    if (stampIds != null) result.stampIds.addAll(stampIds);
    return result;
  }

  ReorderStampsRequest._();

  factory ReorderStampsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderStampsRequest()..mergeFromBuffer(data, registry);
  factory ReorderStampsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderStampsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderStampsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderStampsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..pPS(2, _omitFieldNames ? '' : 'stampIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderStampsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderStampsRequest copyWith(void Function(ReorderStampsRequest) updates) =>
      super.copyWith((message) => updates(message as ReorderStampsRequest))
          as ReorderStampsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderStampsRequest() / ReorderStampsRequest.new instead')
  static ReorderStampsRequest create() => ReorderStampsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReorderStampsRequest._();
  @$core.override
  ReorderStampsRequest createEmptyInstance() => ReorderStampsRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderStampsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderStampsRequest>(
          ReorderStampsRequest.$_createMessage);
  static ReorderStampsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  /// Every stamp of the pack, in the new order.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get stampIds => $_getList(1);
}

class ReorderStampsResponse extends $pb.GeneratedMessage {
  factory ReorderStampsResponse({
    Pack? pack,
  }) {
    final result = ReorderStampsResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  ReorderStampsResponse._();

  factory ReorderStampsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderStampsResponse()..mergeFromBuffer(data, registry);
  factory ReorderStampsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderStampsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderStampsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReorderStampsResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderStampsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderStampsResponse copyWith(
          void Function(ReorderStampsResponse) updates) =>
      super.copyWith((message) => updates(message as ReorderStampsResponse))
          as ReorderStampsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderStampsResponse() / ReorderStampsResponse.new instead')
  static ReorderStampsResponse create() => ReorderStampsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReorderStampsResponse._();
  @$core.override
  ReorderStampsResponse createEmptyInstance() => ReorderStampsResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderStampsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderStampsResponse>(
          ReorderStampsResponse.$_createMessage);
  static ReorderStampsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class SubmitPackRequest extends $pb.GeneratedMessage {
  factory SubmitPackRequest({
    $core.String? packId,
  }) {
    final result = SubmitPackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  SubmitPackRequest._();

  factory SubmitPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitPackRequest()..mergeFromBuffer(data, registry);
  factory SubmitPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SubmitPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitPackRequest copyWith(void Function(SubmitPackRequest) updates) =>
      super.copyWith((message) => updates(message as SubmitPackRequest))
          as SubmitPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubmitPackRequest() / SubmitPackRequest.new instead')
  static SubmitPackRequest create() => SubmitPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => SubmitPackRequest._();
  @$core.override
  SubmitPackRequest createEmptyInstance() => SubmitPackRequest._();
  @$core.pragma('dart2js:noInline')
  static SubmitPackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubmitPackRequest>(
          SubmitPackRequest.$_createMessage);
  static SubmitPackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class SubmitPackResponse extends $pb.GeneratedMessage {
  factory SubmitPackResponse({
    Pack? pack,
  }) {
    final result = SubmitPackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  SubmitPackResponse._();

  factory SubmitPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitPackResponse()..mergeFromBuffer(data, registry);
  factory SubmitPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SubmitPackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitPackResponse copyWith(void Function(SubmitPackResponse) updates) =>
      super.copyWith((message) => updates(message as SubmitPackResponse))
          as SubmitPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubmitPackResponse() / SubmitPackResponse.new instead')
  static SubmitPackResponse create() => SubmitPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => SubmitPackResponse._();
  @$core.override
  SubmitPackResponse createEmptyInstance() => SubmitPackResponse._();
  @$core.pragma('dart2js:noInline')
  static SubmitPackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubmitPackResponse>(
          SubmitPackResponse.$_createMessage);
  static SubmitPackResponse? _defaultInstance;

  /// IN_REVIEW, or PUBLISHED when no review was needed.
  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class UnpublishPackRequest extends $pb.GeneratedMessage {
  factory UnpublishPackRequest({
    $core.String? packId,
  }) {
    final result = UnpublishPackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  UnpublishPackRequest._();

  factory UnpublishPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishPackRequest()..mergeFromBuffer(data, registry);
  factory UnpublishPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UnpublishPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishPackRequest copyWith(void Function(UnpublishPackRequest) updates) =>
      super.copyWith((message) => updates(message as UnpublishPackRequest))
          as UnpublishPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishPackRequest() / UnpublishPackRequest.new instead')
  static UnpublishPackRequest create() => UnpublishPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpublishPackRequest._();
  @$core.override
  UnpublishPackRequest createEmptyInstance() => UnpublishPackRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpublishPackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishPackRequest>(
          UnpublishPackRequest.$_createMessage);
  static UnpublishPackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class UnpublishPackResponse extends $pb.GeneratedMessage {
  factory UnpublishPackResponse({
    Pack? pack,
  }) {
    final result = UnpublishPackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  UnpublishPackResponse._();

  factory UnpublishPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishPackResponse()..mergeFromBuffer(data, registry);
  factory UnpublishPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: UnpublishPackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishPackResponse copyWith(
          void Function(UnpublishPackResponse) updates) =>
      super.copyWith((message) => updates(message as UnpublishPackResponse))
          as UnpublishPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishPackResponse() / UnpublishPackResponse.new instead')
  static UnpublishPackResponse create() => UnpublishPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpublishPackResponse._();
  @$core.override
  UnpublishPackResponse createEmptyInstance() => UnpublishPackResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpublishPackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishPackResponse>(
          UnpublishPackResponse.$_createMessage);
  static UnpublishPackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

/// Numbers of one pack on one day (days are counted in Japan time). The
/// creator's own sends and installs are never counted.
class DailyPackStats extends $pb.GeneratedMessage {
  factory DailyPackStats({
    $core.String? date,
    $fixnum.Int64? sends,
    $fixnum.Int64? installs,
    $fixnum.Int64? sales,
    $fixnum.Int64? earnings,
  }) {
    final result = DailyPackStats._();
    if (date != null) result.date = date;
    if (sends != null) result.sends = sends;
    if (installs != null) result.installs = installs;
    if (sales != null) result.sales = sales;
    if (earnings != null) result.earnings = earnings;
    return result;
  }

  DailyPackStats._();

  factory DailyPackStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyPackStats()..mergeFromBuffer(data, registry);
  factory DailyPackStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyPackStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DailyPackStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: DailyPackStats.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aInt64(2, _omitFieldNames ? '' : 'sends')
    ..aInt64(3, _omitFieldNames ? '' : 'installs')
    ..aInt64(4, _omitFieldNames ? '' : 'sales')
    ..aInt64(5, _omitFieldNames ? '' : 'earnings')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyPackStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyPackStats copyWith(void Function(DailyPackStats) updates) =>
      super.copyWith((message) => updates(message as DailyPackStats))
          as DailyPackStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DailyPackStats() / DailyPackStats.new instead')
  static DailyPackStats create() => DailyPackStats._();
  static $pb.GeneratedMessage $_createMessage() => DailyPackStats._();
  @$core.override
  DailyPackStats createEmptyInstance() => DailyPackStats._();
  @$core.pragma('dart2js:noInline')
  static DailyPackStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DailyPackStats>(
          DailyPackStats.$_createMessage);
  static DailyPackStats? _defaultInstance;

  /// ISO date, YYYY-MM-DD.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get sends => $_getI64(1);
  @$pb.TagNumber(2)
  set sends($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSends() => $_has(1);
  @$pb.TagNumber(2)
  void clearSends() => $_clearField(2);

  /// New installs, net of installs undone the same day.
  @$pb.TagNumber(3)
  $fixnum.Int64 get installs => $_getI64(2);
  @$pb.TagNumber(3)
  set installs($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasInstalls() => $_has(2);
  @$pb.TagNumber(3)
  void clearInstalls() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get sales => $_getI64(3);
  @$pb.TagNumber(4)
  set sales($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSales() => $_has(3);
  @$pb.TagNumber(4)
  void clearSales() => $_clearField(4);

  /// Coins earned that day, after the platform fee.
  @$pb.TagNumber(5)
  $fixnum.Int64 get earnings => $_getI64(4);
  @$pb.TagNumber(5)
  set earnings($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEarnings() => $_has(4);
  @$pb.TagNumber(5)
  void clearEarnings() => $_clearField(5);
}

/// How often a pack's stamps were sent in one place.
class ContextSends extends $pb.GeneratedMessage {
  factory ContextSends({
    UsageContext? context,
    $fixnum.Int64? sends,
  }) {
    final result = ContextSends._();
    if (context != null) result.context = context;
    if (sends != null) result.sends = sends;
    return result;
  }

  ContextSends._();

  factory ContextSends.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContextSends()..mergeFromBuffer(data, registry);
  factory ContextSends.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContextSends()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ContextSends',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ContextSends.$_createMessage)
    ..aE<UsageContext>(1, _omitFieldNames ? '' : 'context',
        enumValues: UsageContext.values)
    ..aInt64(2, _omitFieldNames ? '' : 'sends')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContextSends clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContextSends copyWith(void Function(ContextSends) updates) =>
      super.copyWith((message) => updates(message as ContextSends))
          as ContextSends;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ContextSends() / ContextSends.new instead')
  static ContextSends create() => ContextSends._();
  static $pb.GeneratedMessage $_createMessage() => ContextSends._();
  @$core.override
  ContextSends createEmptyInstance() => ContextSends._();
  @$core.pragma('dart2js:noInline')
  static ContextSends getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ContextSends>(
          ContextSends.$_createMessage);
  static ContextSends? _defaultInstance;

  @$pb.TagNumber(1)
  UsageContext get context => $_getN(0);
  @$pb.TagNumber(1)
  set context(UsageContext value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasContext() => $_has(0);
  @$pb.TagNumber(1)
  void clearContext() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get sends => $_getI64(1);
  @$pb.TagNumber(2)
  set sends($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSends() => $_has(1);
  @$pb.TagNumber(2)
  void clearSends() => $_clearField(2);
}

/// How often one stamp was sent.
class StampSends extends $pb.GeneratedMessage {
  factory StampSends({
    Stamp? stamp,
    $fixnum.Int64? sends,
  }) {
    final result = StampSends._();
    if (stamp != null) result.stamp = stamp;
    if (sends != null) result.sends = sends;
    return result;
  }

  StampSends._();

  factory StampSends.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StampSends()..mergeFromBuffer(data, registry);
  factory StampSends.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StampSends()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StampSends',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: StampSends.$_createMessage)
    ..aOM<Stamp>(1, _omitFieldNames ? '' : 'stamp',
        subBuilder: Stamp.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'sends')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StampSends clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StampSends copyWith(void Function(StampSends) updates) =>
      super.copyWith((message) => updates(message as StampSends)) as StampSends;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StampSends() / StampSends.new instead')
  static StampSends create() => StampSends._();
  static $pb.GeneratedMessage $_createMessage() => StampSends._();
  @$core.override
  StampSends createEmptyInstance() => StampSends._();
  @$core.pragma('dart2js:noInline')
  static StampSends getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StampSends>(StampSends.$_createMessage);
  static StampSends? _defaultInstance;

  @$pb.TagNumber(1)
  Stamp get stamp => $_getN(0);
  @$pb.TagNumber(1)
  set stamp(Stamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStamp() => $_has(0);
  @$pb.TagNumber(1)
  void clearStamp() => $_clearField(1);
  @$pb.TagNumber(1)
  Stamp ensureStamp() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get sends => $_getI64(1);
  @$pb.TagNumber(2)
  set sends($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSends() => $_has(1);
  @$pb.TagNumber(2)
  void clearSends() => $_clearField(2);
}

class GetPackStatsRequest extends $pb.GeneratedMessage {
  factory GetPackStatsRequest({
    $core.String? packId,
    $core.int? days,
  }) {
    final result = GetPackStatsRequest._();
    if (packId != null) result.packId = packId;
    if (days != null) result.days = days;
    return result;
  }

  GetPackStatsRequest._();

  factory GetPackStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackStatsRequest()..mergeFromBuffer(data, registry);
  factory GetPackStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPackStatsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetPackStatsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..aI(2, _omitFieldNames ? '' : 'days')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackStatsRequest copyWith(void Function(GetPackStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetPackStatsRequest))
          as GetPackStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetPackStatsRequest() / GetPackStatsRequest.new instead')
  static GetPackStatsRequest create() => GetPackStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPackStatsRequest._();
  @$core.override
  GetPackStatsRequest createEmptyInstance() => GetPackStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPackStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPackStatsRequest>(
          GetPackStatsRequest.$_createMessage);
  static GetPackStatsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  /// Length of the daily series, ending today. 0 = 30; at most 90.
  @$pb.TagNumber(2)
  $core.int get days => $_getIZ(1);
  @$pb.TagNumber(2)
  set days($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDays() => $_has(1);
  @$pb.TagNumber(2)
  void clearDays() => $_clearField(2);
}

class GetPackStatsResponse extends $pb.GeneratedMessage {
  factory GetPackStatsResponse({
    $fixnum.Int64? installCount,
    $fixnum.Int64? sendCount,
    $fixnum.Int64? saleCount,
    $fixnum.Int64? earnings,
    $fixnum.Int64? likeCount,
    $core.Iterable<DailyPackStats>? daily,
    $core.Iterable<ContextSends>? contexts,
    $core.Iterable<StampSends>? topStamps,
  }) {
    final result = GetPackStatsResponse._();
    if (installCount != null) result.installCount = installCount;
    if (sendCount != null) result.sendCount = sendCount;
    if (saleCount != null) result.saleCount = saleCount;
    if (earnings != null) result.earnings = earnings;
    if (likeCount != null) result.likeCount = likeCount;
    if (daily != null) result.daily.addAll(daily);
    if (contexts != null) result.contexts.addAll(contexts);
    if (topStamps != null) result.topStamps.addAll(topStamps);
    return result;
  }

  GetPackStatsResponse._();

  factory GetPackStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackStatsResponse()..mergeFromBuffer(data, registry);
  factory GetPackStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPackStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPackStatsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: GetPackStatsResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'installCount')
    ..aInt64(2, _omitFieldNames ? '' : 'sendCount')
    ..aInt64(3, _omitFieldNames ? '' : 'saleCount')
    ..aInt64(4, _omitFieldNames ? '' : 'earnings')
    ..aInt64(5, _omitFieldNames ? '' : 'likeCount')
    ..pPM<DailyPackStats>(6, _omitFieldNames ? '' : 'daily',
        subBuilder: DailyPackStats.$_createMessage)
    ..pPM<ContextSends>(7, _omitFieldNames ? '' : 'contexts',
        subBuilder: ContextSends.$_createMessage)
    ..pPM<StampSends>(8, _omitFieldNames ? '' : 'topStamps',
        subBuilder: StampSends.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPackStatsResponse copyWith(void Function(GetPackStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetPackStatsResponse))
          as GetPackStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPackStatsResponse() / GetPackStatsResponse.new instead')
  static GetPackStatsResponse create() => GetPackStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPackStatsResponse._();
  @$core.override
  GetPackStatsResponse createEmptyInstance() => GetPackStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPackStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPackStatsResponse>(
          GetPackStatsResponse.$_createMessage);
  static GetPackStatsResponse? _defaultInstance;

  /// All-time totals.
  @$pb.TagNumber(1)
  $fixnum.Int64 get installCount => $_getI64(0);
  @$pb.TagNumber(1)
  set installCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInstallCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstallCount() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get sendCount => $_getI64(1);
  @$pb.TagNumber(2)
  set sendCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSendCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearSendCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get saleCount => $_getI64(2);
  @$pb.TagNumber(3)
  set saleCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSaleCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearSaleCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get earnings => $_getI64(3);
  @$pb.TagNumber(4)
  set earnings($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEarnings() => $_has(3);
  @$pb.TagNumber(4)
  void clearEarnings() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get likeCount => $_getI64(4);
  @$pb.TagNumber(5)
  set likeCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLikeCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearLikeCount() => $_clearField(5);

  /// One entry per day, oldest first, including days without activity.
  @$pb.TagNumber(6)
  $pb.PbList<DailyPackStats> get daily => $_getList(5);

  /// All-time sends by place.
  @$pb.TagNumber(7)
  $pb.PbList<ContextSends> get contexts => $_getList(6);

  /// The 10 most sent stamps.
  @$pb.TagNumber(8)
  $pb.PbList<StampSends> get topStamps => $_getList(7);
}

/// An earlier moderation decision on a pack.
class ReviewRecord extends $pb.GeneratedMessage {
  factory ReviewRecord({
    ReviewDecision? decision,
    $core.String? note,
    $0.UserSummary? moderator,
    $1.Timestamp? decidedAt,
  }) {
    final result = ReviewRecord._();
    if (decision != null) result.decision = decision;
    if (note != null) result.note = note;
    if (moderator != null) result.moderator = moderator;
    if (decidedAt != null) result.decidedAt = decidedAt;
    return result;
  }

  ReviewRecord._();

  factory ReviewRecord.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewRecord()..mergeFromBuffer(data, registry);
  factory ReviewRecord.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewRecord()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewRecord',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReviewRecord.$_createMessage)
    ..aE<ReviewDecision>(1, _omitFieldNames ? '' : 'decision',
        enumValues: ReviewDecision.values)
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'moderator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'decidedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewRecord clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewRecord copyWith(void Function(ReviewRecord) updates) =>
      super.copyWith((message) => updates(message as ReviewRecord))
          as ReviewRecord;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReviewRecord() / ReviewRecord.new instead')
  static ReviewRecord create() => ReviewRecord._();
  static $pb.GeneratedMessage $_createMessage() => ReviewRecord._();
  @$core.override
  ReviewRecord createEmptyInstance() => ReviewRecord._();
  @$core.pragma('dart2js:noInline')
  static ReviewRecord getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReviewRecord>(
          ReviewRecord.$_createMessage);
  static ReviewRecord? _defaultInstance;

  @$pb.TagNumber(1)
  ReviewDecision get decision => $_getN(0);
  @$pb.TagNumber(1)
  set decision(ReviewDecision value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDecision() => $_has(0);
  @$pb.TagNumber(1)
  void clearDecision() => $_clearField(1);

  /// The reason given to the creator; empty for approvals.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);

  /// Unset when the moderator's account is gone.
  @$pb.TagNumber(3)
  $0.UserSummary get moderator => $_getN(2);
  @$pb.TagNumber(3)
  set moderator($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasModerator() => $_has(2);
  @$pb.TagNumber(3)
  void clearModerator() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureModerator() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get decidedAt => $_getN(3);
  @$pb.TagNumber(4)
  set decidedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasDecidedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearDecidedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureDecidedAt() => $_ensure(3);
}

/// A pack in the review queue.
class ReviewItem extends $pb.GeneratedMessage {
  factory ReviewItem({
    Pack? pack,
    $core.Iterable<ReviewRecord>? history,
  }) {
    final result = ReviewItem._();
    if (pack != null) result.pack = pack;
    if (history != null) result.history.addAll(history);
    return result;
  }

  ReviewItem._();

  factory ReviewItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewItem()..mergeFromBuffer(data, registry);
  factory ReviewItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ReviewItem.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..pPM<ReviewRecord>(2, _omitFieldNames ? '' : 'history',
        subBuilder: ReviewRecord.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewItem copyWith(void Function(ReviewItem) updates) =>
      super.copyWith((message) => updates(message as ReviewItem)) as ReviewItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReviewItem() / ReviewItem.new instead')
  static ReviewItem create() => ReviewItem._();
  static $pb.GeneratedMessage $_createMessage() => ReviewItem._();
  @$core.override
  ReviewItem createEmptyInstance() => ReviewItem._();
  @$core.pragma('dart2js:noInline')
  static ReviewItem getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReviewItem>(ReviewItem.$_createMessage);
  static ReviewItem? _defaultInstance;

  /// With every stamp; the ones to look at have `pending_review` set.
  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);

  /// Earlier decisions on this pack, newest first.
  @$pb.TagNumber(2)
  $pb.PbList<ReviewRecord> get history => $_getList(1);
}

class ListReviewQueueRequest extends $pb.GeneratedMessage {
  factory ListReviewQueueRequest({
    $0.PageRequest? page,
  }) {
    final result = ListReviewQueueRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListReviewQueueRequest._();

  factory ListReviewQueueRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReviewQueueRequest()..mergeFromBuffer(data, registry);
  factory ListReviewQueueRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReviewQueueRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReviewQueueRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListReviewQueueRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReviewQueueRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReviewQueueRequest copyWith(
          void Function(ListReviewQueueRequest) updates) =>
      super.copyWith((message) => updates(message as ListReviewQueueRequest))
          as ListReviewQueueRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReviewQueueRequest() / ListReviewQueueRequest.new instead')
  static ListReviewQueueRequest create() => ListReviewQueueRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListReviewQueueRequest._();
  @$core.override
  ListReviewQueueRequest createEmptyInstance() => ListReviewQueueRequest._();
  @$core.pragma('dart2js:noInline')
  static ListReviewQueueRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReviewQueueRequest>(
          ListReviewQueueRequest.$_createMessage);
  static ListReviewQueueRequest? _defaultInstance;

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

class ListReviewQueueResponse extends $pb.GeneratedMessage {
  factory ListReviewQueueResponse({
    $core.Iterable<ReviewItem>? items,
    $0.PageInfo? page,
    $core.int? pendingCount,
  }) {
    final result = ListReviewQueueResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    if (pendingCount != null) result.pendingCount = pendingCount;
    return result;
  }

  ListReviewQueueResponse._();

  factory ListReviewQueueResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReviewQueueResponse()..mergeFromBuffer(data, registry);
  factory ListReviewQueueResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReviewQueueResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReviewQueueResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ListReviewQueueResponse.$_createMessage)
    ..pPM<ReviewItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: ReviewItem.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'pendingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReviewQueueResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReviewQueueResponse copyWith(
          void Function(ListReviewQueueResponse) updates) =>
      super.copyWith((message) => updates(message as ListReviewQueueResponse))
          as ListReviewQueueResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReviewQueueResponse() / ListReviewQueueResponse.new instead')
  static ListReviewQueueResponse create() => ListReviewQueueResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListReviewQueueResponse._();
  @$core.override
  ListReviewQueueResponse createEmptyInstance() => ListReviewQueueResponse._();
  @$core.pragma('dart2js:noInline')
  static ListReviewQueueResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReviewQueueResponse>(
          ListReviewQueueResponse.$_createMessage);
  static ListReviewQueueResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ReviewItem> get items => $_getList(0);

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

  /// Packs waiting in total.
  @$pb.TagNumber(3)
  $core.int get pendingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set pendingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPendingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPendingCount() => $_clearField(3);
}

class ApprovePackRequest extends $pb.GeneratedMessage {
  factory ApprovePackRequest({
    $core.String? packId,
  }) {
    final result = ApprovePackRequest._();
    if (packId != null) result.packId = packId;
    return result;
  }

  ApprovePackRequest._();

  factory ApprovePackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePackRequest()..mergeFromBuffer(data, registry);
  factory ApprovePackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApprovePackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ApprovePackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePackRequest copyWith(void Function(ApprovePackRequest) updates) =>
      super.copyWith((message) => updates(message as ApprovePackRequest))
          as ApprovePackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ApprovePackRequest() / ApprovePackRequest.new instead')
  static ApprovePackRequest create() => ApprovePackRequest._();
  static $pb.GeneratedMessage $_createMessage() => ApprovePackRequest._();
  @$core.override
  ApprovePackRequest createEmptyInstance() => ApprovePackRequest._();
  @$core.pragma('dart2js:noInline')
  static ApprovePackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApprovePackRequest>(
          ApprovePackRequest.$_createMessage);
  static ApprovePackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);
}

class ApprovePackResponse extends $pb.GeneratedMessage {
  factory ApprovePackResponse({
    Pack? pack,
  }) {
    final result = ApprovePackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  ApprovePackResponse._();

  factory ApprovePackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePackResponse()..mergeFromBuffer(data, registry);
  factory ApprovePackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApprovePackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: ApprovePackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePackResponse copyWith(void Function(ApprovePackResponse) updates) =>
      super.copyWith((message) => updates(message as ApprovePackResponse))
          as ApprovePackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ApprovePackResponse() / ApprovePackResponse.new instead')
  static ApprovePackResponse create() => ApprovePackResponse._();
  static $pb.GeneratedMessage $_createMessage() => ApprovePackResponse._();
  @$core.override
  ApprovePackResponse createEmptyInstance() => ApprovePackResponse._();
  @$core.pragma('dart2js:noInline')
  static ApprovePackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApprovePackResponse>(
          ApprovePackResponse.$_createMessage);
  static ApprovePackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class RejectPackRequest extends $pb.GeneratedMessage {
  factory RejectPackRequest({
    $core.String? packId,
    $core.String? reason,
  }) {
    final result = RejectPackRequest._();
    if (packId != null) result.packId = packId;
    if (reason != null) result.reason = reason;
    return result;
  }

  RejectPackRequest._();

  factory RejectPackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPackRequest()..mergeFromBuffer(data, registry);
  factory RejectPackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectPackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: RejectPackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPackRequest copyWith(void Function(RejectPackRequest) updates) =>
      super.copyWith((message) => updates(message as RejectPackRequest))
          as RejectPackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RejectPackRequest() / RejectPackRequest.new instead')
  static RejectPackRequest create() => RejectPackRequest._();
  static $pb.GeneratedMessage $_createMessage() => RejectPackRequest._();
  @$core.override
  RejectPackRequest createEmptyInstance() => RejectPackRequest._();
  @$core.pragma('dart2js:noInline')
  static RejectPackRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RejectPackRequest>(
          RejectPackRequest.$_createMessage);
  static RejectPackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  /// Shown to the creator. 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class RejectPackResponse extends $pb.GeneratedMessage {
  factory RejectPackResponse({
    Pack? pack,
  }) {
    final result = RejectPackResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  RejectPackResponse._();

  factory RejectPackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPackResponse()..mergeFromBuffer(data, registry);
  factory RejectPackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectPackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: RejectPackResponse.$_createMessage)
    ..aOM<Pack>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: Pack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPackResponse copyWith(void Function(RejectPackResponse) updates) =>
      super.copyWith((message) => updates(message as RejectPackResponse))
          as RejectPackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RejectPackResponse() / RejectPackResponse.new instead')
  static RejectPackResponse create() => RejectPackResponse._();
  static $pb.GeneratedMessage $_createMessage() => RejectPackResponse._();
  @$core.override
  RejectPackResponse createEmptyInstance() => RejectPackResponse._();
  @$core.pragma('dart2js:noInline')
  static RejectPackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RejectPackResponse>(
          RejectPackResponse.$_createMessage);
  static RejectPackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Pack get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(Pack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  Pack ensurePack() => $_ensure(0);
}

class SetCreatorTrustedRequest extends $pb.GeneratedMessage {
  factory SetCreatorTrustedRequest({
    $core.String? userId,
    $core.bool? trusted,
  }) {
    final result = SetCreatorTrustedRequest._();
    if (userId != null) result.userId = userId;
    if (trusted != null) result.trusted = trusted;
    return result;
  }

  SetCreatorTrustedRequest._();

  factory SetCreatorTrustedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCreatorTrustedRequest()..mergeFromBuffer(data, registry);
  factory SetCreatorTrustedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCreatorTrustedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCreatorTrustedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SetCreatorTrustedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'trusted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCreatorTrustedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCreatorTrustedRequest copyWith(
          void Function(SetCreatorTrustedRequest) updates) =>
      super.copyWith((message) => updates(message as SetCreatorTrustedRequest))
          as SetCreatorTrustedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetCreatorTrustedRequest() / SetCreatorTrustedRequest.new instead')
  static SetCreatorTrustedRequest create() => SetCreatorTrustedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetCreatorTrustedRequest._();
  @$core.override
  SetCreatorTrustedRequest createEmptyInstance() =>
      SetCreatorTrustedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetCreatorTrustedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetCreatorTrustedRequest>(
          SetCreatorTrustedRequest.$_createMessage);
  static SetCreatorTrustedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get trusted => $_getBF(1);
  @$pb.TagNumber(2)
  set trusted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTrusted() => $_has(1);
  @$pb.TagNumber(2)
  void clearTrusted() => $_clearField(2);
}

class SetCreatorTrustedResponse extends $pb.GeneratedMessage {
  factory SetCreatorTrustedResponse() => SetCreatorTrustedResponse._();

  SetCreatorTrustedResponse._();

  factory SetCreatorTrustedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCreatorTrustedResponse()..mergeFromBuffer(data, registry);
  factory SetCreatorTrustedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCreatorTrustedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCreatorTrustedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SetCreatorTrustedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCreatorTrustedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCreatorTrustedResponse copyWith(
          void Function(SetCreatorTrustedResponse) updates) =>
      super.copyWith((message) => updates(message as SetCreatorTrustedResponse))
          as SetCreatorTrustedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetCreatorTrustedResponse() / SetCreatorTrustedResponse.new instead')
  static SetCreatorTrustedResponse create() => SetCreatorTrustedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetCreatorTrustedResponse._();
  @$core.override
  SetCreatorTrustedResponse createEmptyInstance() =>
      SetCreatorTrustedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetCreatorTrustedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetCreatorTrustedResponse>(
          SetCreatorTrustedResponse.$_createMessage);
  static SetCreatorTrustedResponse? _defaultInstance;
}

class SetPackFeaturedRequest extends $pb.GeneratedMessage {
  factory SetPackFeaturedRequest({
    $core.String? packId,
    $core.bool? featured,
  }) {
    final result = SetPackFeaturedRequest._();
    if (packId != null) result.packId = packId;
    if (featured != null) result.featured = featured;
    return result;
  }

  SetPackFeaturedRequest._();

  factory SetPackFeaturedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPackFeaturedRequest()..mergeFromBuffer(data, registry);
  factory SetPackFeaturedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPackFeaturedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPackFeaturedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SetPackFeaturedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packId')
    ..aOB(2, _omitFieldNames ? '' : 'featured')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPackFeaturedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPackFeaturedRequest copyWith(
          void Function(SetPackFeaturedRequest) updates) =>
      super.copyWith((message) => updates(message as SetPackFeaturedRequest))
          as SetPackFeaturedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPackFeaturedRequest() / SetPackFeaturedRequest.new instead')
  static SetPackFeaturedRequest create() => SetPackFeaturedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetPackFeaturedRequest._();
  @$core.override
  SetPackFeaturedRequest createEmptyInstance() => SetPackFeaturedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPackFeaturedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPackFeaturedRequest>(
          SetPackFeaturedRequest.$_createMessage);
  static SetPackFeaturedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get featured => $_getBF(1);
  @$pb.TagNumber(2)
  set featured($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFeatured() => $_has(1);
  @$pb.TagNumber(2)
  void clearFeatured() => $_clearField(2);
}

class SetPackFeaturedResponse extends $pb.GeneratedMessage {
  factory SetPackFeaturedResponse({
    PackSummary? pack,
  }) {
    final result = SetPackFeaturedResponse._();
    if (pack != null) result.pack = pack;
    return result;
  }

  SetPackFeaturedResponse._();

  factory SetPackFeaturedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPackFeaturedResponse()..mergeFromBuffer(data, registry);
  factory SetPackFeaturedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPackFeaturedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPackFeaturedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.stamp.v1'),
      createEmptyInstance: SetPackFeaturedResponse.$_createMessage)
    ..aOM<PackSummary>(1, _omitFieldNames ? '' : 'pack',
        subBuilder: PackSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPackFeaturedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPackFeaturedResponse copyWith(
          void Function(SetPackFeaturedResponse) updates) =>
      super.copyWith((message) => updates(message as SetPackFeaturedResponse))
          as SetPackFeaturedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPackFeaturedResponse() / SetPackFeaturedResponse.new instead')
  static SetPackFeaturedResponse create() => SetPackFeaturedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetPackFeaturedResponse._();
  @$core.override
  SetPackFeaturedResponse createEmptyInstance() => SetPackFeaturedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPackFeaturedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPackFeaturedResponse>(
          SetPackFeaturedResponse.$_createMessage);
  static SetPackFeaturedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PackSummary get pack => $_getN(0);
  @$pb.TagNumber(1)
  set pack(PackSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPack() => $_has(0);
  @$pb.TagNumber(1)
  void clearPack() => $_clearField(1);
  @$pb.TagNumber(1)
  PackSummary ensurePack() => $_ensure(0);
}

/// Browsing the stamp store. Every RPC is public; signed-in callers
/// additionally get their `viewer` state on each pack.
class StampStoreServiceApi {
  final $pb.RpcClient _client;

  StampStoreServiceApi(this._client);

  /// The store's landing page in one call: featured, popular and new packs
  /// plus the most used tags.
  $async.Future<GetStoreHomeResponse> getStoreHome(
          $pb.ClientContext? ctx, GetStoreHomeRequest request) =>
      _client.invoke<GetStoreHomeResponse>(ctx, 'StampStoreService',
          'GetStoreHome', request, GetStoreHomeResponse());

  /// One store shelf, paginated. Errors: TAGS_INVALID.
  $async.Future<ListStorePacksResponse> listStorePacks(
          $pb.ClientContext? ctx, ListStorePacksRequest request) =>
      _client.invoke<ListStorePacksResponse>(ctx, 'StampStoreService',
          'ListStorePacks', request, ListStorePacksResponse());

  /// Searches published packs by name, description and tag. An empty query
  /// returns nothing. Errors: QUERY_TOO_LONG, RATE_LIMITED.
  $async.Future<SearchPacksResponse> searchPacks(
          $pb.ClientContext? ctx, SearchPacksRequest request) =>
      _client.invoke<SearchPacksResponse>(ctx, 'StampStoreService',
          'SearchPacks', request, SearchPacksResponse());

  /// The tags used by the most published packs.
  $async.Future<ListPopularTagsResponse> listPopularTags(
          $pb.ClientContext? ctx, ListPopularTagsRequest request) =>
      _client.invoke<ListPopularTagsResponse>(ctx, 'StampStoreService',
          'ListPopularTags', request, ListPopularTagsResponse());

  /// Published packs of one creator, newest first. Errors: USER_NOT_FOUND
  /// (also when the creator blocked the caller).
  $async.Future<ListCreatorPacksResponse> listCreatorPacks(
          $pb.ClientContext? ctx, ListCreatorPacksRequest request) =>
      _client.invoke<ListCreatorPacksResponse>(ctx, 'StampStoreService',
          'ListCreatorPacks', request, ListCreatorPacksResponse());

  /// A pack with its stamps. Published packs are public; other packs are
  /// visible to people who manage, installed or bought them, and to
  /// moderators. Errors: PACK_NOT_FOUND.
  $async.Future<GetPackResponse> getPack(
          $pb.ClientContext? ctx, GetPackRequest request) =>
      _client.invoke<GetPackResponse>(
          ctx, 'StampStoreService', 'GetPack', request, GetPackResponse());

  /// One stamp and the pack it belongs to — what a client shows when a
  /// received stamp is tapped. Errors: STAMP_NOT_FOUND (also for stamps of
  /// a pack that was taken down, and for stamps that are not reviewed yet).
  $async.Future<GetStampResponse> getStamp(
          $pb.ClientContext? ctx, GetStampRequest request) =>
      _client.invoke<GetStampResponse>(
          ctx, 'StampStoreService', 'GetStamp', request, GetStampResponse());
}

/// The signed-in user's own stamps: installed packs, purchases, favourites,
/// recently used, personal stamps and the history of what they sent.
/// Every RPC requires sign-in.
class StampLibraryServiceApi {
  final $pb.RpcClient _client;

  StampLibraryServiceApi(this._client);

  /// Everything a stamp picker needs when it opens, in one call: installed
  /// packs (in the user's order), recently used stamps, favourites and personal
  /// stamps, each cut off after the first few; the `more_*` flags say which.
  /// The paginated RPCs below continue each list.
  $async.Future<GetLibraryResponse> getLibrary(
          $pb.ClientContext? ctx, GetLibraryRequest request) =>
      _client.invoke<GetLibraryResponse>(ctx, 'StampLibraryService',
          'GetLibrary', request, GetLibraryResponse());

  /// Installed packs in the user's order (new installs go first).
  $async.Future<ListInstalledPacksResponse> listInstalledPacks(
          $pb.ClientContext? ctx, ListInstalledPacksRequest request) =>
      _client.invoke<ListInstalledPacksResponse>(ctx, 'StampLibraryService',
          'ListInstalledPacks', request, ListInstalledPacksResponse());

  /// Adds a pack to the library. Idempotent. Paid packs must be bought first.
  /// Errors: PACK_NOT_FOUND, PURCHASE_REQUIRED, INSTALL_LIMIT_REACHED,
  /// RATE_LIMITED (installs and uninstalls are limited together).
  $async.Future<InstallPackResponse> installPack(
          $pb.ClientContext? ctx, InstallPackRequest request) =>
      _client.invoke<InstallPackResponse>(ctx, 'StampLibraryService',
          'InstallPack', request, InstallPackResponse());

  /// Removes a pack from the library; a purchase stays valid. Idempotent.
  /// Errors: RATE_LIMITED (see `InstallPack`).
  $async.Future<UninstallPackResponse> uninstallPack(
          $pb.ClientContext? ctx, UninstallPackRequest request) =>
      _client.invoke<UninstallPackResponse>(ctx, 'StampLibraryService',
          'UninstallPack', request, UninstallPackResponse());

  /// Puts the listed packs first, in the given order; packs not listed keep
  /// their relative order after them. Errors: ORDER_MISMATCH (a listed pack
  /// is not installed, or one is listed twice).
  $async.Future<ReorderInstalledPacksResponse> reorderInstalledPacks(
          $pb.ClientContext? ctx, ReorderInstalledPacksRequest request) =>
      _client.invoke<ReorderInstalledPacksResponse>(ctx, 'StampLibraryService',
          'ReorderInstalledPacks', request, ReorderInstalledPacksResponse());

  /// Buys a paid pack with coins and installs it. Safe to retry: a pack is
  /// never charged twice, and buying a pack that is already owned succeeds
  /// without charging. An earlier purchase that was paid but not recorded is
  /// finished at the price paid (`charged` 0), also when the pack's price
  /// changed or it left the store afterwards (a pack moderators took down is
  /// refunded instead); one that was not paid ends, and the call is a new
  /// purchase. Errors: PURCHASE_IN_PROGRESS (another call is settling the
  /// same purchase; retry), PACK_NOT_FOUND, PACK_NOT_FOR_SALE (free or
  /// the caller's own), PRICE_CHANGED (`expected_price` is stale),
  /// INSUFFICIENT_COINS, INSTALL_LIMIT_REACHED, RATE_LIMITED.
  $async.Future<PurchasePackResponse> purchasePack(
          $pb.ClientContext? ctx, PurchasePackRequest request) =>
      _client.invoke<PurchasePackResponse>(ctx, 'StampLibraryService',
          'PurchasePack', request, PurchasePackResponse());

  /// Packs the user bought, most recent first (including uninstalled ones, so
  /// they can be installed again).
  $async.Future<ListPurchasedPacksResponse> listPurchasedPacks(
          $pb.ClientContext? ctx, ListPurchasedPacksRequest request) =>
      _client.invoke<ListPurchasedPacksResponse>(ctx, 'StampLibraryService',
          'ListPurchasedPacks', request, ListPurchasedPacksResponse());

  /// Favourite stamps, most recently added first.
  $async.Future<ListFavoriteStampsResponse> listFavoriteStamps(
          $pb.ClientContext? ctx, ListFavoriteStampsRequest request) =>
      _client.invoke<ListFavoriteStampsResponse>(ctx, 'StampLibraryService',
          'ListFavoriteStamps', request, ListFavoriteStampsResponse());

  /// Marks a stamp the user may send as a favourite. Idempotent.
  /// Errors: STAMP_NOT_FOUND, STAMP_NOT_USABLE, FAVORITE_LIMIT_REACHED.
  $async.Future<FavoriteStampResponse> favoriteStamp(
          $pb.ClientContext? ctx, FavoriteStampRequest request) =>
      _client.invoke<FavoriteStampResponse>(ctx, 'StampLibraryService',
          'FavoriteStamp', request, FavoriteStampResponse());

  /// Idempotent.
  $async.Future<UnfavoriteStampResponse> unfavoriteStamp(
          $pb.ClientContext? ctx, UnfavoriteStampRequest request) =>
      _client.invoke<UnfavoriteStampResponse>(ctx, 'StampLibraryService',
          'UnfavoriteStamp', request, UnfavoriteStampResponse());

  /// Stamps the user sent lately (the most recent are remembered), skipping
  /// ones they cannot send now.
  $async.Future<ListRecentStampsResponse> listRecentStamps(
          $pb.ClientContext? ctx, ListRecentStampsRequest request) =>
      _client.invoke<ListRecentStampsResponse>(ctx, 'StampLibraryService',
          'ListRecentStamps', request, ListRecentStampsResponse());

  /// Forgets one recently used stamp, or all of them.
  $async.Future<ClearRecentStampsResponse> clearRecentStamps(
          $pb.ClientContext? ctx, ClearRecentStampsRequest request) =>
      _client.invoke<ClearRecentStampsResponse>(ctx, 'StampLibraryService',
          'ClearRecentStamps', request, ClearRecentStampsResponse());

  /// Saves a stamp the caller received. A stamp from a pack installs that pack
  /// (or reports that it has to be bought first); someone else's personal stamp
  /// is copied into the caller's personal stamps. The response says what
  /// happened.
  /// A copy is the caller's own: it stays when the original stamp is deleted,
  /// and when the account it came from is.
  /// Errors: STAMP_NOT_FOUND, STAMP_NOT_SAVABLE (its pack is not in the
  /// store), INSTALL_LIMIT_REACHED, PERSONAL_STAMP_LIMIT_REACHED,
  /// RATE_LIMITED.
  $async.Future<SaveStampResponse> saveStamp(
          $pb.ClientContext? ctx, SaveStampRequest request) =>
      _client.invoke<SaveStampResponse>(ctx, 'StampLibraryService', 'SaveStamp',
          request, SaveStampResponse());

  /// Finds the subject of a photo (a person, a pet, a dish, a thing) and
  /// returns its mask, which the stamp editor applies and the person touches
  /// up. Errors: IMAGE_INVALID (not a JPEG, PNG or WebP picture),
  /// IMAGE_TOO_LARGE (over 1024 pixels on a side), CUTOUT_UNAVAILABLE (the
  /// server does not cut out; the editor keeps its own tools), RATE_LIMITED.
  $async.Future<CutOutSubjectResponse> cutOutSubject(
          $pb.ClientContext? ctx, CutOutSubjectRequest request) =>
      _client.invoke<CutOutSubjectResponse>(ctx, 'StampLibraryService',
          'CutOutSubject', request, CutOutSubjectResponse());

  /// Turns an uploaded image (`ASSET_PURPOSE_STAMP`, cut out on the client)
  /// into a personal stamp. Errors: ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE,
  /// ASSET_NOT_READY, ASSET_FAILED, STAMP_ASSET_INVALID,
  /// STAMP_NAME_INVALID, STAMP_EMOJI_INVALID, KEYWORDS_INVALID,
  /// PERSONAL_STAMP_LIMIT_REACHED, RATE_LIMITED.
  $async.Future<CreatePersonalStampResponse> createPersonalStamp(
          $pb.ClientContext? ctx, CreatePersonalStampRequest request) =>
      _client.invoke<CreatePersonalStampResponse>(ctx, 'StampLibraryService',
          'CreatePersonalStamp', request, CreatePersonalStampResponse());

  /// Personal stamps in the user's order (new ones go first).
  $async.Future<ListPersonalStampsResponse> listPersonalStamps(
          $pb.ClientContext? ctx, ListPersonalStampsRequest request) =>
      _client.invoke<ListPersonalStampsResponse>(ctx, 'StampLibraryService',
          'ListPersonalStamps', request, ListPersonalStampsResponse());

  /// Errors: STAMP_NOT_FOUND, STAMP_NAME_INVALID, STAMP_EMOJI_INVALID, KEYWORDS_INVALID.
  $async.Future<UpdatePersonalStampResponse> updatePersonalStamp(
          $pb.ClientContext? ctx, UpdatePersonalStampRequest request) =>
      _client.invoke<UpdatePersonalStampResponse>(ctx, 'StampLibraryService',
          'UpdatePersonalStamp', request, UpdatePersonalStampResponse());

  /// Deletes a personal stamp; messages that used it lose the picture. Copies
  /// other people saved are not affected. Errors: STAMP_NOT_FOUND.
  $async.Future<DeletePersonalStampResponse> deletePersonalStamp(
          $pb.ClientContext? ctx, DeletePersonalStampRequest request) =>
      _client.invoke<DeletePersonalStampResponse>(ctx, 'StampLibraryService',
          'DeletePersonalStamp', request, DeletePersonalStampResponse());

  /// Sets the order of all personal stamps. Errors: ORDER_MISMATCH (the list
  /// is not exactly the user's personal stamps).
  $async.Future<ReorderPersonalStampsResponse> reorderPersonalStamps(
          $pb.ClientContext? ctx, ReorderPersonalStampsRequest request) =>
      _client.invoke<ReorderPersonalStampsResponse>(ctx, 'StampLibraryService',
          'ReorderPersonalStamps', request, ReorderPersonalStampsResponse());

  /// Finds stamps the user can send (personal, installed and own packs) by
  /// name, keyword or emoji, most recently used first. Meant to be called
  /// while typing. Errors: QUERY_TOO_LONG, RATE_LIMITED.
  $async.Future<SearchLibraryStampsResponse> searchLibraryStamps(
          $pb.ClientContext? ctx, SearchLibraryStampsRequest request) =>
      _client.invoke<SearchLibraryStampsResponse>(ctx, 'StampLibraryService',
          'SearchLibraryStamps', request, SearchLibraryStampsResponse());

  /// The user's own sending history, newest first.
  $async.Future<ListUsageLogResponse> listUsageLog(
          $pb.ClientContext? ctx, ListUsageLogRequest request) =>
      _client.invoke<ListUsageLogResponse>(ctx, 'StampLibraryService',
          'ListUsageLog', request, ListUsageLogResponse());
}

/// The creator studio: making packs and following how they do. Every RPC
/// requires sign-in and, for a specific pack, the right to manage it (its
/// creator; an admin for official packs) — anyone else gets PACK_NOT_FOUND.
///
/// Editing rules:
/// - while a pack is IN_REVIEW nothing can be changed (PACK_LOCKED);
///   UnpublishPack withdraws it first;
/// - stamps can be added to a PUBLISHED pack only by trusted creators and for
///   official packs (they go live immediately); everyone else unpublishes,
///   edits and submits again (PACK_LOCKED);
/// - a pack somebody bought can lose neither stamps nor itself (PACK_HAS_BUYERS).
class StampStudioServiceApi {
  final $pb.RpcClient _client;

  StampStudioServiceApi(this._client);

  /// The caller as a creator: trust flag, totals and the limits that apply.
  $async.Future<GetCreatorProfileResponse> getCreatorProfile(
          $pb.ClientContext? ctx, GetCreatorProfileRequest request) =>
      _client.invoke<GetCreatorProfileResponse>(ctx, 'StampStudioService',
          'GetCreatorProfile', request, GetCreatorProfileResponse());

  /// The caller's packs in every status, newest first. Admins can list the
  /// official packs instead. Errors: FORBIDDEN.
  $async.Future<ListMyPacksResponse> listMyPacks(
          $pb.ClientContext? ctx, ListMyPacksRequest request) =>
      _client.invoke<ListMyPacksResponse>(ctx, 'StampStudioService',
          'ListMyPacks', request, ListMyPacksResponse());

  /// Creates an empty draft and installs it for the creator so they can try
  /// the stamps while working on it. Official packs need the admin role.
  /// Errors: PACK_NAME_INVALID, PACK_DESCRIPTION_INVALID, TAGS_INVALID,
  /// PRICE_INVALID, PACK_LIMIT_REACHED, FORBIDDEN, RATE_LIMITED.
  $async.Future<CreatePackResponse> createPack(
          $pb.ClientContext? ctx, CreatePackRequest request) =>
      _client.invoke<CreatePackResponse>(ctx, 'StampStudioService',
          'CreatePack', request, CreatePackResponse());

  /// Changes the listing: name, description, tags, price, cover. Allowed in
  /// every status but IN_REVIEW. People who installed the pack while it was
  /// free keep it when a price is set.
  /// Errors: PACK_NOT_FOUND, PACK_LOCKED, PACK_NAME_INVALID,
  /// PACK_DESCRIPTION_INVALID, TAGS_INVALID, PRICE_INVALID, COVER_INVALID.
  $async.Future<UpdatePackResponse> updatePack(
          $pb.ClientContext? ctx, UpdatePackRequest request) =>
      _client.invoke<UpdatePackResponse>(ctx, 'StampStudioService',
          'UpdatePack', request, UpdatePackResponse());

  /// Deletes a pack and its stamps for everyone.
  /// Errors: PACK_NOT_FOUND, PACK_HAS_BUYERS.
  $async.Future<DeletePackResponse> deletePack(
          $pb.ClientContext? ctx, DeletePackRequest request) =>
      _client.invoke<DeletePackResponse>(ctx, 'StampStudioService',
          'DeletePack', request, DeletePackResponse());

  /// Adds stamps from uploads (`ASSET_PURPOSE_STAMP`) to the end of the pack.
  /// Errors: PACK_NOT_FOUND, PACK_LOCKED, PACK_FULL, the ASSET_*
  /// reasons, STAMP_ASSET_INVALID, STAMP_NAME_INVALID, STAMP_EMOJI_INVALID,
  /// KEYWORDS_INVALID, RATE_LIMITED.
  $async.Future<AddStampsResponse> addStamps(
          $pb.ClientContext? ctx, AddStampsRequest request) =>
      _client.invoke<AddStampsResponse>(
          ctx, 'StampStudioService', 'AddStamps', request, AddStampsResponse());

  /// Changes a pack stamp's name, emoji or keywords (never its picture).
  /// Errors: STAMP_NOT_FOUND, PACK_LOCKED, STAMP_NAME_INVALID,
  /// STAMP_EMOJI_INVALID, KEYWORDS_INVALID.
  $async.Future<UpdateStampResponse> updateStamp(
          $pb.ClientContext? ctx, UpdateStampRequest request) =>
      _client.invoke<UpdateStampResponse>(ctx, 'StampStudioService',
          'UpdateStamp', request, UpdateStampResponse());

  /// Deletes a stamp from its pack, everywhere. Errors: STAMP_NOT_FOUND,
  /// PACK_LOCKED, PACK_HAS_BUYERS, PACK_EMPTY (the last stamp of a
  /// published pack: unpublish or delete the pack instead).
  $async.Future<RemoveStampResponse> removeStamp(
          $pb.ClientContext? ctx, RemoveStampRequest request) =>
      _client.invoke<RemoveStampResponse>(ctx, 'StampStudioService',
          'RemoveStamp', request, RemoveStampResponse());

  /// Sets the order of all stamps in the pack. Errors: PACK_NOT_FOUND,
  /// PACK_LOCKED, ORDER_MISMATCH (the list is not exactly the pack's stamps).
  $async.Future<ReorderStampsResponse> reorderStamps(
          $pb.ClientContext? ctx, ReorderStampsRequest request) =>
      _client.invoke<ReorderStampsResponse>(ctx, 'StampStudioService',
          'ReorderStamps', request, ReorderStampsResponse());

  /// Sends a DRAFT, REJECTED or REMOVED pack to review, or publishes it right
  /// away when no review is needed (`Pack.review.needs_review`).
  /// Errors: PACK_NOT_FOUND, PACK_NOT_SUBMITTABLE (already in review or
  /// published), PACK_EMPTY, RATE_LIMITED.
  $async.Future<SubmitPackResponse> submitPack(
          $pb.ClientContext? ctx, SubmitPackRequest request) =>
      _client.invoke<SubmitPackResponse>(ctx, 'StampStudioService',
          'SubmitPack', request, SubmitPackResponse());

  /// Takes a PUBLISHED pack out of the store, or withdraws one that is
  /// IN_REVIEW; either way it becomes a DRAFT again. People who installed or
  /// bought it keep it. Errors: PACK_NOT_FOUND, PACK_NOT_PUBLISHED.
  $async.Future<UnpublishPackResponse> unpublishPack(
          $pb.ClientContext? ctx, UnpublishPackRequest request) =>
      _client.invoke<UnpublishPackResponse>(ctx, 'StampStudioService',
          'UnpublishPack', request, UnpublishPackResponse());

  /// Numbers for one pack: totals, a day-by-day series and its most sent
  /// stamps. Errors: PACK_NOT_FOUND.
  $async.Future<GetPackStatsResponse> getPackStats(
          $pb.ClientContext? ctx, GetPackStatsRequest request) =>
      _client.invoke<GetPackStatsResponse>(ctx, 'StampStudioService',
          'GetPackStats', request, GetPackStatsResponse());
}

/// Moderation of the store. Every RPC requires the `moderator` role
/// (FORBIDDEN otherwise).
class StampReviewServiceApi {
  final $pb.RpcClient _client;

  StampReviewServiceApi(this._client);

  /// Packs waiting for review, oldest submission first, with their stamps.
  $async.Future<ListReviewQueueResponse> listReviewQueue(
          $pb.ClientContext? ctx, ListReviewQueueRequest request) =>
      _client.invoke<ListReviewQueueResponse>(ctx, 'StampReviewService',
          'ListReviewQueue', request, ListReviewQueueResponse());

  /// Publishes a pack that is IN_REVIEW and tells its creator.
  /// Errors: PACK_NOT_FOUND, PACK_NOT_IN_REVIEW.
  $async.Future<ApprovePackResponse> approvePack(
          $pb.ClientContext? ctx, ApprovePackRequest request) =>
      _client.invoke<ApprovePackResponse>(ctx, 'StampReviewService',
          'ApprovePack', request, ApprovePackResponse());

  /// Declines a pack that is IN_REVIEW and tells its creator why.
  /// Errors: PACK_NOT_FOUND, PACK_NOT_IN_REVIEW, REASON_REQUIRED.
  $async.Future<RejectPackResponse> rejectPack(
          $pb.ClientContext? ctx, RejectPackRequest request) =>
      _client.invoke<RejectPackResponse>(ctx, 'StampReviewService',
          'RejectPack', request, RejectPackResponse());

  /// Flags a creator as trusted (their packs publish without review) or
  /// removes the flag. Errors: USER_NOT_FOUND.
  $async.Future<SetCreatorTrustedResponse> setCreatorTrusted(
          $pb.ClientContext? ctx, SetCreatorTrustedRequest request) =>
      _client.invoke<SetCreatorTrustedResponse>(ctx, 'StampReviewService',
          'SetCreatorTrusted', request, SetCreatorTrustedResponse());

  /// Puts a published pack on the store's featured shelf or takes it off.
  /// Errors: PACK_NOT_FOUND, PACK_NOT_PUBLISHED.
  $async.Future<SetPackFeaturedResponse> setPackFeatured(
          $pb.ClientContext? ctx, SetPackFeaturedRequest request) =>
      _client.invoke<SetPackFeaturedResponse>(ctx, 'StampReviewService',
          'SetPackFeatured', request, SetPackFeaturedResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
