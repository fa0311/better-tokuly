// This is a generated file - do not edit.
//
// Generated from tokuly/emoji/v1/emoji.proto.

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
import 'emoji.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'emoji.pbenum.dart';

/// A custom emoji as clients keep it in their copy of the catalogue.
class CustomEmoji extends $pb.GeneratedMessage {
  factory CustomEmoji({
    $core.String? id,
    $core.String? name,
    $0.Image? image,
    $core.bool? animated,
    $core.String? category,
    $core.Iterable<$core.String>? aliases,
    $core.bool? sensitive,
    $core.bool? localOnly,
    $1.Timestamp? addedAt,
  }) {
    final result = CustomEmoji._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (image != null) result.image = image;
    if (animated != null) result.animated = animated;
    if (category != null) result.category = category;
    if (aliases != null) result.aliases.addAll(aliases);
    if (sensitive != null) result.sensitive = sensitive;
    if (localOnly != null) result.localOnly = localOnly;
    if (addedAt != null) result.addedAt = addedAt;
    return result;
  }

  CustomEmoji._();

  factory CustomEmoji.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CustomEmoji()..mergeFromBuffer(data, registry);
  factory CustomEmoji.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CustomEmoji()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CustomEmoji',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CustomEmoji.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(3, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'animated')
    ..aOS(5, _omitFieldNames ? '' : 'category')
    ..pPS(6, _omitFieldNames ? '' : 'aliases')
    ..aOB(7, _omitFieldNames ? '' : 'sensitive')
    ..aOB(8, _omitFieldNames ? '' : 'localOnly')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'addedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CustomEmoji clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CustomEmoji copyWith(void Function(CustomEmoji) updates) =>
      super.copyWith((message) => updates(message as CustomEmoji))
          as CustomEmoji;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CustomEmoji() / CustomEmoji.new instead')
  static CustomEmoji create() => CustomEmoji._();
  static $pb.GeneratedMessage $_createMessage() => CustomEmoji._();
  @$core.override
  CustomEmoji createEmptyInstance() => CustomEmoji._();
  @$core.pragma('dart2js:noInline')
  static CustomEmoji getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CustomEmoji>(
          CustomEmoji.$_createMessage);
  static CustomEmoji? _defaultInstance;

  /// Stable for the life of the emoji; a rename keeps it.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The shortcode without colons, lowercase.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// See "Images" at the top of this file.
  @$pb.TagNumber(3)
  $0.Image get image => $_getN(2);
  @$pb.TagNumber(3)
  set image($0.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasImage() => $_has(2);
  @$pb.TagNumber(3)
  void clearImage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Image ensureImage() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.bool get animated => $_getBF(3);
  @$pb.TagNumber(4)
  set animated($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnimated() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnimated() => $_clearField(4);

  /// Name of its category; empty when it has none.
  @$pb.TagNumber(5)
  $core.String get category => $_getSZ(4);
  @$pb.TagNumber(5)
  set category($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  /// Search words, lowercase.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get aliases => $_getList(5);

  /// Not for every eye: clients blur or hide it unless the user asked for
  /// sensitive content.
  @$pb.TagNumber(7)
  $core.bool get sensitive => $_getBF(6);
  @$pb.TagNumber(7)
  set sensitive($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSensitive() => $_has(6);
  @$pb.TagNumber(7)
  void clearSensitive() => $_clearField(7);

  /// Must not leave this server (it is not attached to federated posts).
  @$pb.TagNumber(8)
  $core.bool get localOnly => $_getBF(7);
  @$pb.TagNumber(8)
  set localOnly($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLocalOnly() => $_has(7);
  @$pb.TagNumber(8)
  void clearLocalOnly() => $_clearField(8);

  /// When it joined the catalogue. Unset while it never has.
  @$pb.TagNumber(9)
  $1.Timestamp get addedAt => $_getN(8);
  @$pb.TagNumber(9)
  set addedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasAddedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearAddedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureAddedAt() => $_ensure(8);
}

/// One entry of an emoji's moderation history.
class ReviewRecord extends $pb.GeneratedMessage {
  factory ReviewRecord({
    ReviewAction? action,
    $core.String? note,
    $0.UserSummary? actor,
    $1.Timestamp? createdAt,
  }) {
    final result = ReviewRecord._();
    if (action != null) result.action = action;
    if (note != null) result.note = note;
    if (actor != null) result.actor = actor;
    if (createdAt != null) result.createdAt = createdAt;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ReviewRecord.$_createMessage)
    ..aE<ReviewAction>(1, _omitFieldNames ? '' : 'action',
        enumValues: ReviewAction.values)
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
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
  ReviewAction get action => $_getN(0);
  @$pb.TagNumber(1)
  set action(ReviewAction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAction() => $_has(0);
  @$pb.TagNumber(1)
  void clearAction() => $_clearField(1);

  /// The reason of a rejection, disabling or takedown; the changed fields of
  /// an edit; empty otherwise.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);

  /// Who did it. Unset when the account is gone.
  @$pb.TagNumber(3)
  $0.UserSummary get actor => $_getN(2);
  @$pb.TagNumber(3)
  set actor($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasActor() => $_has(2);
  @$pb.TagNumber(3)
  void clearActor() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureActor() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get createdAt => $_getN(3);
  @$pb.TagNumber(4)
  set createdAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCreatedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreatedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureCreatedAt() => $_ensure(3);
}

/// An emoji with everything its page, its author and moderators see.
class EmojiDetail extends $pb.GeneratedMessage {
  factory EmojiDetail({
    CustomEmoji? emoji,
    EmojiState? state,
    $0.UserSummary? author,
    $core.String? license,
    $fixnum.Int64? useCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    $core.String? reviewNote,
    $1.Timestamp? reviewedAt,
    $core.Iterable<ReviewRecord>? history,
    $core.bool? canEdit,
  }) {
    final result = EmojiDetail._();
    if (emoji != null) result.emoji = emoji;
    if (state != null) result.state = state;
    if (author != null) result.author = author;
    if (license != null) result.license = license;
    if (useCount != null) result.useCount = useCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (reviewNote != null) result.reviewNote = reviewNote;
    if (reviewedAt != null) result.reviewedAt = reviewedAt;
    if (history != null) result.history.addAll(history);
    if (canEdit != null) result.canEdit = canEdit;
    return result;
  }

  EmojiDetail._();

  factory EmojiDetail.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiDetail()..mergeFromBuffer(data, registry);
  factory EmojiDetail.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiDetail()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EmojiDetail',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: EmojiDetail.$_createMessage)
    ..aOM<CustomEmoji>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: CustomEmoji.$_createMessage)
    ..aE<EmojiState>(2, _omitFieldNames ? '' : 'state',
        enumValues: EmojiState.values)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'license')
    ..aInt64(5, _omitFieldNames ? '' : 'useCount')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'reviewNote')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'reviewedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<ReviewRecord>(10, _omitFieldNames ? '' : 'history',
        subBuilder: ReviewRecord.$_createMessage)
    ..aOB(11, _omitFieldNames ? '' : 'canEdit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiDetail clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiDetail copyWith(void Function(EmojiDetail) updates) =>
      super.copyWith((message) => updates(message as EmojiDetail))
          as EmojiDetail;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EmojiDetail() / EmojiDetail.new instead')
  static EmojiDetail create() => EmojiDetail._();
  static $pb.GeneratedMessage $_createMessage() => EmojiDetail._();
  @$core.override
  EmojiDetail createEmptyInstance() => EmojiDetail._();
  @$core.pragma('dart2js:noInline')
  static EmojiDetail getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EmojiDetail>(
          EmojiDetail.$_createMessage);
  static EmojiDetail? _defaultInstance;

  @$pb.TagNumber(1)
  CustomEmoji get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(CustomEmoji value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  CustomEmoji ensureEmoji() => $_ensure(0);

  @$pb.TagNumber(2)
  EmojiState get state => $_getN(1);
  @$pb.TagNumber(2)
  set state(EmojiState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);

  /// The user credited for it: whoever submitted it, or the user a moderator
  /// named. Unset for imported emoji, uncredited additions and deleted accounts.
  @$pb.TagNumber(3)
  $0.UserSummary get author => $_getN(2);
  @$pb.TagNumber(3)
  set author($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAuthor() => $_has(2);
  @$pb.TagNumber(3)
  void clearAuthor() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureAuthor() => $_ensure(2);

  /// Licence and credits, as free text.
  @$pb.TagNumber(4)
  $core.String get license => $_getSZ(3);
  @$pb.TagNumber(4)
  set license($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLicense() => $_has(3);
  @$pb.TagNumber(4)
  void clearLicense() => $_clearField(4);

  /// Times it was used, all time; refreshed about once a minute. Only for
  /// moderators (0 for everyone else): emoji are used in private chats, and
  /// an exact count would let people watch each other's use.
  @$pb.TagNumber(5)
  $fixnum.Int64 get useCount => $_getI64(4);
  @$pb.TagNumber(5)
  set useCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasUseCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearUseCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureCreatedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get updatedAt => $_getN(6);
  @$pb.TagNumber(7)
  set updatedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasUpdatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearUpdatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureUpdatedAt() => $_ensure(6);

  /// Why it was rejected or disabled. Only for its author and moderators.
  @$pb.TagNumber(8)
  $core.String get reviewNote => $_getSZ(7);
  @$pb.TagNumber(8)
  set reviewNote($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasReviewNote() => $_has(7);
  @$pb.TagNumber(8)
  void clearReviewNote() => $_clearField(8);

  /// When a moderator last decided on it. Only for its author and moderators.
  @$pb.TagNumber(9)
  $1.Timestamp get reviewedAt => $_getN(8);
  @$pb.TagNumber(9)
  set reviewedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasReviewedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearReviewedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureReviewedAt() => $_ensure(8);

  /// Newest first. Only for moderators, and never for the emoji's own
  /// author: who decided on an emoji is not for its author to know.
  @$pb.TagNumber(10)
  $pb.PbList<ReviewRecord> get history => $_getList(9);

  /// The caller may change it with `UpdateSubmission` and remove it with
  /// `WithdrawSubmission`: its author, while it is PENDING or REJECTED.
  @$pb.TagNumber(11)
  $core.bool get canEdit => $_getBF(10);
  @$pb.TagNumber(11)
  set canEdit($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasCanEdit() => $_has(10);
  @$pb.TagNumber(11)
  void clearCanEdit() => $_clearField(11);
}

/// A category of the picker.
class Category extends $pb.GeneratedMessage {
  factory Category({
    $core.String? name,
    $core.int? emojiCount,
  }) {
    final result = Category._();
    if (name != null) result.name = name;
    if (emojiCount != null) result.emojiCount = emojiCount;
    return result;
  }

  Category._();

  factory Category.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Category()..mergeFromBuffer(data, registry);
  factory Category.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Category()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Category',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: Category.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aI(2, _omitFieldNames ? '' : 'emojiCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Category clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Category copyWith(void Function(Category) updates) =>
      super.copyWith((message) => updates(message as Category)) as Category;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Category() / Category.new instead')
  static Category create() => Category._();
  static $pb.GeneratedMessage $_createMessage() => Category._();
  @$core.override
  Category createEmptyInstance() => Category._();
  @$core.pragma('dart2js:noInline')
  static Category getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Category>(Category.$_createMessage);
  static Category? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Approved emoji in it.
  @$pb.TagNumber(2)
  $core.int get emojiCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set emojiCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmojiCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmojiCount() => $_clearField(2);
}

/// An emoji in a deck or a recently used list: custom or Unicode.
class PickerItem extends $pb.GeneratedMessage {
  factory PickerItem({
    $core.String? emoji,
    CustomEmoji? custom,
  }) {
    final result = PickerItem._();
    if (emoji != null) result.emoji = emoji;
    if (custom != null) result.custom = custom;
    return result;
  }

  PickerItem._();

  factory PickerItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PickerItem()..mergeFromBuffer(data, registry);
  factory PickerItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PickerItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PickerItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: PickerItem.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..aOM<CustomEmoji>(2, _omitFieldNames ? '' : 'custom',
        subBuilder: CustomEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PickerItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PickerItem copyWith(void Function(PickerItem) updates) =>
      super.copyWith((message) => updates(message as PickerItem)) as PickerItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PickerItem() / PickerItem.new instead')
  static PickerItem create() => PickerItem._();
  static $pb.GeneratedMessage $_createMessage() => PickerItem._();
  @$core.override
  PickerItem createEmptyInstance() => PickerItem._();
  @$core.pragma('dart2js:noInline')
  static PickerItem getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PickerItem>(PickerItem.$_createMessage);
  static PickerItem? _defaultInstance;

  /// `:name:` for a custom emoji, otherwise the Unicode emoji itself.
  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  /// The custom emoji. Unset for Unicode emoji, and for a custom emoji that
  /// is not in the catalogue (any more): clients skip those.
  @$pb.TagNumber(2)
  CustomEmoji get custom => $_getN(1);
  @$pb.TagNumber(2)
  set custom(CustomEmoji value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCustom() => $_has(1);
  @$pb.TagNumber(2)
  void clearCustom() => $_clearField(2);
  @$pb.TagNumber(2)
  CustomEmoji ensureCustom() => $_ensure(1);
}

/// A list of aliases, as a message so that "not set" differs from "empty".
class AliasList extends $pb.GeneratedMessage {
  factory AliasList({
    $core.Iterable<$core.String>? aliases,
  }) {
    final result = AliasList._();
    if (aliases != null) result.aliases.addAll(aliases);
    return result;
  }

  AliasList._();

  factory AliasList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AliasList()..mergeFromBuffer(data, registry);
  factory AliasList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AliasList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AliasList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: AliasList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'aliases')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AliasList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AliasList copyWith(void Function(AliasList) updates) =>
      super.copyWith((message) => updates(message as AliasList)) as AliasList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AliasList() / AliasList.new instead')
  static AliasList create() => AliasList._();
  static $pb.GeneratedMessage $_createMessage() => AliasList._();
  @$core.override
  AliasList createEmptyInstance() => AliasList._();
  @$core.pragma('dart2js:noInline')
  static AliasList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AliasList>(AliasList.$_createMessage);
  static AliasList? _defaultInstance;

  /// At most 16, each 1-32 characters. Stored lowercase, without duplicates.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get aliases => $_getList(0);
}

class GetCatalogRequest extends $pb.GeneratedMessage {
  factory GetCatalogRequest() => GetCatalogRequest._();

  GetCatalogRequest._();

  factory GetCatalogRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogRequest()..mergeFromBuffer(data, registry);
  factory GetCatalogRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCatalogRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetCatalogRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogRequest copyWith(void Function(GetCatalogRequest) updates) =>
      super.copyWith((message) => updates(message as GetCatalogRequest))
          as GetCatalogRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCatalogRequest() / GetCatalogRequest.new instead')
  static GetCatalogRequest create() => GetCatalogRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCatalogRequest._();
  @$core.override
  GetCatalogRequest createEmptyInstance() => GetCatalogRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCatalogRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCatalogRequest>(
          GetCatalogRequest.$_createMessage);
  static GetCatalogRequest? _defaultInstance;
}

class GetCatalogResponse extends $pb.GeneratedMessage {
  factory GetCatalogResponse({
    $fixnum.Int64? version,
    $core.Iterable<CustomEmoji>? emojis,
    $core.Iterable<Category>? categories,
  }) {
    final result = GetCatalogResponse._();
    if (version != null) result.version = version;
    if (emojis != null) result.emojis.addAll(emojis);
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  GetCatalogResponse._();

  factory GetCatalogResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogResponse()..mergeFromBuffer(data, registry);
  factory GetCatalogResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCatalogResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetCatalogResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'version')
    ..pPM<CustomEmoji>(2, _omitFieldNames ? '' : 'emojis',
        subBuilder: CustomEmoji.$_createMessage)
    ..pPM<Category>(3, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogResponse copyWith(void Function(GetCatalogResponse) updates) =>
      super.copyWith((message) => updates(message as GetCatalogResponse))
          as GetCatalogResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCatalogResponse() / GetCatalogResponse.new instead')
  static GetCatalogResponse create() => GetCatalogResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCatalogResponse._();
  @$core.override
  GetCatalogResponse createEmptyInstance() => GetCatalogResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCatalogResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCatalogResponse>(
          GetCatalogResponse.$_createMessage);
  static GetCatalogResponse? _defaultInstance;

  /// Remember this and pass it to `GetCatalogChanges`.
  @$pb.TagNumber(1)
  $fixnum.Int64 get version => $_getI64(0);
  @$pb.TagNumber(1)
  set version($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<CustomEmoji> get emojis => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<Category> get categories => $_getList(2);
}

class GetCatalogChangesRequest extends $pb.GeneratedMessage {
  factory GetCatalogChangesRequest({
    $fixnum.Int64? sinceVersion,
  }) {
    final result = GetCatalogChangesRequest._();
    if (sinceVersion != null) result.sinceVersion = sinceVersion;
    return result;
  }

  GetCatalogChangesRequest._();

  factory GetCatalogChangesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogChangesRequest()..mergeFromBuffer(data, registry);
  factory GetCatalogChangesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogChangesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCatalogChangesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetCatalogChangesRequest.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'sinceVersion')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogChangesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogChangesRequest copyWith(
          void Function(GetCatalogChangesRequest) updates) =>
      super.copyWith((message) => updates(message as GetCatalogChangesRequest))
          as GetCatalogChangesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCatalogChangesRequest() / GetCatalogChangesRequest.new instead')
  static GetCatalogChangesRequest create() => GetCatalogChangesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCatalogChangesRequest._();
  @$core.override
  GetCatalogChangesRequest createEmptyInstance() =>
      GetCatalogChangesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCatalogChangesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCatalogChangesRequest>(
          GetCatalogChangesRequest.$_createMessage);
  static GetCatalogChangesRequest? _defaultInstance;

  /// The `version` of the copy the client holds.
  @$pb.TagNumber(1)
  $fixnum.Int64 get sinceVersion => $_getI64(0);
  @$pb.TagNumber(1)
  set sinceVersion($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSinceVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearSinceVersion() => $_clearField(1);
}

class GetCatalogChangesResponse extends $pb.GeneratedMessage {
  factory GetCatalogChangesResponse({
    $fixnum.Int64? version,
    $core.bool? full,
    $core.Iterable<CustomEmoji>? upserted,
    $core.Iterable<$core.String>? removedIds,
    $core.Iterable<Category>? categories,
  }) {
    final result = GetCatalogChangesResponse._();
    if (version != null) result.version = version;
    if (full != null) result.full = full;
    if (upserted != null) result.upserted.addAll(upserted);
    if (removedIds != null) result.removedIds.addAll(removedIds);
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  GetCatalogChangesResponse._();

  factory GetCatalogChangesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogChangesResponse()..mergeFromBuffer(data, registry);
  factory GetCatalogChangesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCatalogChangesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCatalogChangesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetCatalogChangesResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'version')
    ..aOB(2, _omitFieldNames ? '' : 'full')
    ..pPM<CustomEmoji>(3, _omitFieldNames ? '' : 'upserted',
        subBuilder: CustomEmoji.$_createMessage)
    ..pPS(4, _omitFieldNames ? '' : 'removedIds')
    ..pPM<Category>(5, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogChangesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCatalogChangesResponse copyWith(
          void Function(GetCatalogChangesResponse) updates) =>
      super.copyWith((message) => updates(message as GetCatalogChangesResponse))
          as GetCatalogChangesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCatalogChangesResponse() / GetCatalogChangesResponse.new instead')
  static GetCatalogChangesResponse create() => GetCatalogChangesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetCatalogChangesResponse._();
  @$core.override
  GetCatalogChangesResponse createEmptyInstance() =>
      GetCatalogChangesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCatalogChangesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCatalogChangesResponse>(
          GetCatalogChangesResponse.$_createMessage);
  static GetCatalogChangesResponse? _defaultInstance;

  /// The version the client holds after applying this response.
  @$pb.TagNumber(1)
  $fixnum.Int64 get version => $_getI64(0);
  @$pb.TagNumber(1)
  set version($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);

  /// True when `upserted` is the whole catalogue: drop the local copy first.
  @$pb.TagNumber(2)
  $core.bool get full => $_getBF(1);
  @$pb.TagNumber(2)
  set full($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFull() => $_has(1);
  @$pb.TagNumber(2)
  void clearFull() => $_clearField(2);

  /// Emoji that were added or changed: replace by `id`.
  @$pb.TagNumber(3)
  $pb.PbList<CustomEmoji> get upserted => $_getList(2);

  /// IDs of emoji that left the catalogue (disabled or deleted).
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get removedIds => $_getList(3);

  /// All categories in display order, whenever `version` differs from
  /// `since_version`; empty when nothing changed.
  @$pb.TagNumber(5)
  $pb.PbList<Category> get categories => $_getList(4);
}

class SearchEmojiRequest extends $pb.GeneratedMessage {
  factory SearchEmojiRequest({
    $core.String? query,
    $core.String? category,
    $core.int? limit,
  }) {
    final result = SearchEmojiRequest._();
    if (query != null) result.query = query;
    if (category != null) result.category = category;
    if (limit != null) result.limit = limit;
    return result;
  }

  SearchEmojiRequest._();

  factory SearchEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchEmojiRequest()..mergeFromBuffer(data, registry);
  factory SearchEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SearchEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aOS(2, _omitFieldNames ? '' : 'category')
    ..aI(3, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchEmojiRequest copyWith(void Function(SearchEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as SearchEmojiRequest))
          as SearchEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchEmojiRequest() / SearchEmojiRequest.new instead')
  static SearchEmojiRequest create() => SearchEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchEmojiRequest._();
  @$core.override
  SearchEmojiRequest createEmptyInstance() => SearchEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchEmojiRequest>(
          SearchEmojiRequest.$_createMessage);
  static SearchEmojiRequest? _defaultInstance;

  /// Part of a name or an alias, with or without colons. At most 64 characters.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// Only emoji of this category; the empty string means emoji without one.
  @$pb.TagNumber(2)
  $core.String get category => $_getSZ(1);
  @$pb.TagNumber(2)
  set category($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  /// Default 30, at most 100.
  @$pb.TagNumber(3)
  $core.int get limit => $_getIZ(2);
  @$pb.TagNumber(3)
  set limit($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLimit() => $_has(2);
  @$pb.TagNumber(3)
  void clearLimit() => $_clearField(3);
}

class SearchEmojiResponse extends $pb.GeneratedMessage {
  factory SearchEmojiResponse({
    $core.Iterable<CustomEmoji>? emojis,
  }) {
    final result = SearchEmojiResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    return result;
  }

  SearchEmojiResponse._();

  factory SearchEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchEmojiResponse()..mergeFromBuffer(data, registry);
  factory SearchEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SearchEmojiResponse.$_createMessage)
    ..pPM<CustomEmoji>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: CustomEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchEmojiResponse copyWith(void Function(SearchEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as SearchEmojiResponse))
          as SearchEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SearchEmojiResponse() / SearchEmojiResponse.new instead')
  static SearchEmojiResponse create() => SearchEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchEmojiResponse._();
  @$core.override
  SearchEmojiResponse createEmptyInstance() => SearchEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchEmojiResponse>(
          SearchEmojiResponse.$_createMessage);
  static SearchEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CustomEmoji> get emojis => $_getList(0);
}

class ListPopularEmojiRequest extends $pb.GeneratedMessage {
  factory ListPopularEmojiRequest({
    $core.int? limit,
  }) {
    final result = ListPopularEmojiRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListPopularEmojiRequest._();

  factory ListPopularEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularEmojiRequest()..mergeFromBuffer(data, registry);
  factory ListPopularEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPopularEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListPopularEmojiRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularEmojiRequest copyWith(
          void Function(ListPopularEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ListPopularEmojiRequest))
          as ListPopularEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPopularEmojiRequest() / ListPopularEmojiRequest.new instead')
  static ListPopularEmojiRequest create() => ListPopularEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPopularEmojiRequest._();
  @$core.override
  ListPopularEmojiRequest createEmptyInstance() => ListPopularEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPopularEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPopularEmojiRequest>(
          ListPopularEmojiRequest.$_createMessage);
  static ListPopularEmojiRequest? _defaultInstance;

  /// Default 30, at most 100.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListPopularEmojiResponse extends $pb.GeneratedMessage {
  factory ListPopularEmojiResponse({
    $core.Iterable<CustomEmoji>? emojis,
  }) {
    final result = ListPopularEmojiResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    return result;
  }

  ListPopularEmojiResponse._();

  factory ListPopularEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularEmojiResponse()..mergeFromBuffer(data, registry);
  factory ListPopularEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPopularEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPopularEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListPopularEmojiResponse.$_createMessage)
    ..pPM<CustomEmoji>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: CustomEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPopularEmojiResponse copyWith(
          void Function(ListPopularEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ListPopularEmojiResponse))
          as ListPopularEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPopularEmojiResponse() / ListPopularEmojiResponse.new instead')
  static ListPopularEmojiResponse create() => ListPopularEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPopularEmojiResponse._();
  @$core.override
  ListPopularEmojiResponse createEmptyInstance() =>
      ListPopularEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPopularEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPopularEmojiResponse>(
          ListPopularEmojiResponse.$_createMessage);
  static ListPopularEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CustomEmoji> get emojis => $_getList(0);
}

class ListNewestEmojiRequest extends $pb.GeneratedMessage {
  factory ListNewestEmojiRequest({
    $0.PageRequest? page,
  }) {
    final result = ListNewestEmojiRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListNewestEmojiRequest._();

  factory ListNewestEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewestEmojiRequest()..mergeFromBuffer(data, registry);
  factory ListNewestEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewestEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewestEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListNewestEmojiRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewestEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewestEmojiRequest copyWith(
          void Function(ListNewestEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ListNewestEmojiRequest))
          as ListNewestEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNewestEmojiRequest() / ListNewestEmojiRequest.new instead')
  static ListNewestEmojiRequest create() => ListNewestEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNewestEmojiRequest._();
  @$core.override
  ListNewestEmojiRequest createEmptyInstance() => ListNewestEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNewestEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewestEmojiRequest>(
          ListNewestEmojiRequest.$_createMessage);
  static ListNewestEmojiRequest? _defaultInstance;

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

class ListNewestEmojiResponse extends $pb.GeneratedMessage {
  factory ListNewestEmojiResponse({
    $core.Iterable<CustomEmoji>? emojis,
    $0.PageInfo? page,
  }) {
    final result = ListNewestEmojiResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    if (page != null) result.page = page;
    return result;
  }

  ListNewestEmojiResponse._();

  factory ListNewestEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewestEmojiResponse()..mergeFromBuffer(data, registry);
  factory ListNewestEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewestEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewestEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListNewestEmojiResponse.$_createMessage)
    ..pPM<CustomEmoji>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: CustomEmoji.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewestEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewestEmojiResponse copyWith(
          void Function(ListNewestEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ListNewestEmojiResponse))
          as ListNewestEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNewestEmojiResponse() / ListNewestEmojiResponse.new instead')
  static ListNewestEmojiResponse create() => ListNewestEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNewestEmojiResponse._();
  @$core.override
  ListNewestEmojiResponse createEmptyInstance() => ListNewestEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNewestEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewestEmojiResponse>(
          ListNewestEmojiResponse.$_createMessage);
  static ListNewestEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CustomEmoji> get emojis => $_getList(0);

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

class GetEmojiRequest extends $pb.GeneratedMessage {
  factory GetEmojiRequest({
    $core.String? emoji,
  }) {
    final result = GetEmojiRequest._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  GetEmojiRequest._();

  factory GetEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmojiRequest()..mergeFromBuffer(data, registry);
  factory GetEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmojiRequest copyWith(void Function(GetEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as GetEmojiRequest))
          as GetEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetEmojiRequest() / GetEmojiRequest.new instead')
  static GetEmojiRequest create() => GetEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetEmojiRequest._();
  @$core.override
  GetEmojiRequest createEmptyInstance() => GetEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEmojiRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetEmojiRequest>(
          GetEmojiRequest.$_createMessage);
  static GetEmojiRequest? _defaultInstance;

  /// An emoji ID, or a name (with or without colons).
  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
}

class GetEmojiResponse extends $pb.GeneratedMessage {
  factory GetEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = GetEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  GetEmojiResponse._();

  factory GetEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmojiResponse()..mergeFromBuffer(data, registry);
  factory GetEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEmojiResponse copyWith(void Function(GetEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as GetEmojiResponse))
          as GetEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetEmojiResponse() / GetEmojiResponse.new instead')
  static GetEmojiResponse create() => GetEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetEmojiResponse._();
  @$core.override
  GetEmojiResponse createEmptyInstance() => GetEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEmojiResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetEmojiResponse>(
          GetEmojiResponse.$_createMessage);
  static GetEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class ListCategoriesRequest extends $pb.GeneratedMessage {
  factory ListCategoriesRequest() => ListCategoriesRequest._();

  ListCategoriesRequest._();

  factory ListCategoriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCategoriesRequest()..mergeFromBuffer(data, registry);
  factory ListCategoriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCategoriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCategoriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListCategoriesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCategoriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCategoriesRequest copyWith(
          void Function(ListCategoriesRequest) updates) =>
      super.copyWith((message) => updates(message as ListCategoriesRequest))
          as ListCategoriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCategoriesRequest() / ListCategoriesRequest.new instead')
  static ListCategoriesRequest create() => ListCategoriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCategoriesRequest._();
  @$core.override
  ListCategoriesRequest createEmptyInstance() => ListCategoriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCategoriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCategoriesRequest>(
          ListCategoriesRequest.$_createMessage);
  static ListCategoriesRequest? _defaultInstance;
}

class ListCategoriesResponse extends $pb.GeneratedMessage {
  factory ListCategoriesResponse({
    $core.Iterable<Category>? categories,
    $core.int? uncategorizedCount,
  }) {
    final result = ListCategoriesResponse._();
    if (categories != null) result.categories.addAll(categories);
    if (uncategorizedCount != null)
      result.uncategorizedCount = uncategorizedCount;
    return result;
  }

  ListCategoriesResponse._();

  factory ListCategoriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCategoriesResponse()..mergeFromBuffer(data, registry);
  factory ListCategoriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCategoriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCategoriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListCategoriesResponse.$_createMessage)
    ..pPM<Category>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'uncategorizedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCategoriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCategoriesResponse copyWith(
          void Function(ListCategoriesResponse) updates) =>
      super.copyWith((message) => updates(message as ListCategoriesResponse))
          as ListCategoriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCategoriesResponse() / ListCategoriesResponse.new instead')
  static ListCategoriesResponse create() => ListCategoriesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCategoriesResponse._();
  @$core.override
  ListCategoriesResponse createEmptyInstance() => ListCategoriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCategoriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCategoriesResponse>(
          ListCategoriesResponse.$_createMessage);
  static ListCategoriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Category> get categories => $_getList(0);

  /// Approved emoji without a category.
  @$pb.TagNumber(2)
  $core.int get uncategorizedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set uncategorizedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUncategorizedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearUncategorizedCount() => $_clearField(2);
}

class ListAuthorEmojiRequest extends $pb.GeneratedMessage {
  factory ListAuthorEmojiRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListAuthorEmojiRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListAuthorEmojiRequest._();

  factory ListAuthorEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorEmojiRequest()..mergeFromBuffer(data, registry);
  factory ListAuthorEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuthorEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListAuthorEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorEmojiRequest copyWith(
          void Function(ListAuthorEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ListAuthorEmojiRequest))
          as ListAuthorEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAuthorEmojiRequest() / ListAuthorEmojiRequest.new instead')
  static ListAuthorEmojiRequest create() => ListAuthorEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAuthorEmojiRequest._();
  @$core.override
  ListAuthorEmojiRequest createEmptyInstance() => ListAuthorEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAuthorEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuthorEmojiRequest>(
          ListAuthorEmojiRequest.$_createMessage);
  static ListAuthorEmojiRequest? _defaultInstance;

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

class ListAuthorEmojiResponse extends $pb.GeneratedMessage {
  factory ListAuthorEmojiResponse({
    $core.Iterable<CustomEmoji>? emojis,
    $0.PageInfo? page,
  }) {
    final result = ListAuthorEmojiResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    if (page != null) result.page = page;
    return result;
  }

  ListAuthorEmojiResponse._();

  factory ListAuthorEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorEmojiResponse()..mergeFromBuffer(data, registry);
  factory ListAuthorEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuthorEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListAuthorEmojiResponse.$_createMessage)
    ..pPM<CustomEmoji>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: CustomEmoji.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorEmojiResponse copyWith(
          void Function(ListAuthorEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ListAuthorEmojiResponse))
          as ListAuthorEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAuthorEmojiResponse() / ListAuthorEmojiResponse.new instead')
  static ListAuthorEmojiResponse create() => ListAuthorEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAuthorEmojiResponse._();
  @$core.override
  ListAuthorEmojiResponse createEmptyInstance() => ListAuthorEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAuthorEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuthorEmojiResponse>(
          ListAuthorEmojiResponse.$_createMessage);
  static ListAuthorEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CustomEmoji> get emojis => $_getList(0);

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

class GetDeckRequest extends $pb.GeneratedMessage {
  factory GetDeckRequest() => GetDeckRequest._();

  GetDeckRequest._();

  factory GetDeckRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeckRequest()..mergeFromBuffer(data, registry);
  factory GetDeckRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeckRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeckRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetDeckRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeckRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeckRequest copyWith(void Function(GetDeckRequest) updates) =>
      super.copyWith((message) => updates(message as GetDeckRequest))
          as GetDeckRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDeckRequest() / GetDeckRequest.new instead')
  static GetDeckRequest create() => GetDeckRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDeckRequest._();
  @$core.override
  GetDeckRequest createEmptyInstance() => GetDeckRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDeckRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDeckRequest>(
          GetDeckRequest.$_createMessage);
  static GetDeckRequest? _defaultInstance;
}

class GetDeckResponse extends $pb.GeneratedMessage {
  factory GetDeckResponse({
    $core.Iterable<PickerItem>? items,
    $core.bool? isDefault,
  }) {
    final result = GetDeckResponse._();
    if (items != null) result.items.addAll(items);
    if (isDefault != null) result.isDefault = isDefault;
    return result;
  }

  GetDeckResponse._();

  factory GetDeckResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeckResponse()..mergeFromBuffer(data, registry);
  factory GetDeckResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeckResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeckResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetDeckResponse.$_createMessage)
    ..pPM<PickerItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: PickerItem.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'isDefault')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeckResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeckResponse copyWith(void Function(GetDeckResponse) updates) =>
      super.copyWith((message) => updates(message as GetDeckResponse))
          as GetDeckResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDeckResponse() / GetDeckResponse.new instead')
  static GetDeckResponse create() => GetDeckResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDeckResponse._();
  @$core.override
  GetDeckResponse createEmptyInstance() => GetDeckResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDeckResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDeckResponse>(
          GetDeckResponse.$_createMessage);
  static GetDeckResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PickerItem> get items => $_getList(0);

  /// The caller has no deck of their own: this is the server's default.
  @$pb.TagNumber(2)
  $core.bool get isDefault => $_getBF(1);
  @$pb.TagNumber(2)
  set isDefault($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIsDefault() => $_has(1);
  @$pb.TagNumber(2)
  void clearIsDefault() => $_clearField(2);
}

class SetDeckRequest extends $pb.GeneratedMessage {
  factory SetDeckRequest({
    $core.Iterable<$core.String>? emojis,
  }) {
    final result = SetDeckRequest._();
    if (emojis != null) result.emojis.addAll(emojis);
    return result;
  }

  SetDeckRequest._();

  factory SetDeckRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDeckRequest()..mergeFromBuffer(data, registry);
  factory SetDeckRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDeckRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDeckRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SetDeckRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'emojis')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDeckRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDeckRequest copyWith(void Function(SetDeckRequest) updates) =>
      super.copyWith((message) => updates(message as SetDeckRequest))
          as SetDeckRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetDeckRequest() / SetDeckRequest.new instead')
  static SetDeckRequest create() => SetDeckRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetDeckRequest._();
  @$core.override
  SetDeckRequest createEmptyInstance() => SetDeckRequest._();
  @$core.pragma('dart2js:noInline')
  static SetDeckRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetDeckRequest>(
          SetDeckRequest.$_createMessage);
  static SetDeckRequest? _defaultInstance;

  /// `:name:` or a Unicode emoji each, in the order to show them.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get emojis => $_getList(0);
}

class SetDeckResponse extends $pb.GeneratedMessage {
  factory SetDeckResponse({
    $core.Iterable<PickerItem>? items,
  }) {
    final result = SetDeckResponse._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  SetDeckResponse._();

  factory SetDeckResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDeckResponse()..mergeFromBuffer(data, registry);
  factory SetDeckResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDeckResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDeckResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SetDeckResponse.$_createMessage)
    ..pPM<PickerItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: PickerItem.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDeckResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDeckResponse copyWith(void Function(SetDeckResponse) updates) =>
      super.copyWith((message) => updates(message as SetDeckResponse))
          as SetDeckResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetDeckResponse() / SetDeckResponse.new instead')
  static SetDeckResponse create() => SetDeckResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetDeckResponse._();
  @$core.override
  SetDeckResponse createEmptyInstance() => SetDeckResponse._();
  @$core.pragma('dart2js:noInline')
  static SetDeckResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetDeckResponse>(
          SetDeckResponse.$_createMessage);
  static SetDeckResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PickerItem> get items => $_getList(0);
}

class ResetDeckRequest extends $pb.GeneratedMessage {
  factory ResetDeckRequest() => ResetDeckRequest._();

  ResetDeckRequest._();

  factory ResetDeckRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetDeckRequest()..mergeFromBuffer(data, registry);
  factory ResetDeckRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetDeckRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetDeckRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ResetDeckRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetDeckRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetDeckRequest copyWith(void Function(ResetDeckRequest) updates) =>
      super.copyWith((message) => updates(message as ResetDeckRequest))
          as ResetDeckRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResetDeckRequest() / ResetDeckRequest.new instead')
  static ResetDeckRequest create() => ResetDeckRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResetDeckRequest._();
  @$core.override
  ResetDeckRequest createEmptyInstance() => ResetDeckRequest._();
  @$core.pragma('dart2js:noInline')
  static ResetDeckRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ResetDeckRequest>(
          ResetDeckRequest.$_createMessage);
  static ResetDeckRequest? _defaultInstance;
}

class ResetDeckResponse extends $pb.GeneratedMessage {
  factory ResetDeckResponse({
    $core.Iterable<PickerItem>? items,
  }) {
    final result = ResetDeckResponse._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  ResetDeckResponse._();

  factory ResetDeckResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetDeckResponse()..mergeFromBuffer(data, registry);
  factory ResetDeckResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetDeckResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetDeckResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ResetDeckResponse.$_createMessage)
    ..pPM<PickerItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: PickerItem.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetDeckResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetDeckResponse copyWith(void Function(ResetDeckResponse) updates) =>
      super.copyWith((message) => updates(message as ResetDeckResponse))
          as ResetDeckResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResetDeckResponse() / ResetDeckResponse.new instead')
  static ResetDeckResponse create() => ResetDeckResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResetDeckResponse._();
  @$core.override
  ResetDeckResponse createEmptyInstance() => ResetDeckResponse._();
  @$core.pragma('dart2js:noInline')
  static ResetDeckResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ResetDeckResponse>(
          ResetDeckResponse.$_createMessage);
  static ResetDeckResponse? _defaultInstance;

  /// The default deck.
  @$pb.TagNumber(1)
  $pb.PbList<PickerItem> get items => $_getList(0);
}

class RecordUseRequest extends $pb.GeneratedMessage {
  factory RecordUseRequest({
    $core.Iterable<$core.String>? emojis,
  }) {
    final result = RecordUseRequest._();
    if (emojis != null) result.emojis.addAll(emojis);
    return result;
  }

  RecordUseRequest._();

  factory RecordUseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordUseRequest()..mergeFromBuffer(data, registry);
  factory RecordUseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordUseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordUseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RecordUseRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'emojis')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordUseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordUseRequest copyWith(void Function(RecordUseRequest) updates) =>
      super.copyWith((message) => updates(message as RecordUseRequest))
          as RecordUseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecordUseRequest() / RecordUseRequest.new instead')
  static RecordUseRequest create() => RecordUseRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordUseRequest._();
  @$core.override
  RecordUseRequest createEmptyInstance() => RecordUseRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordUseRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecordUseRequest>(
          RecordUseRequest.$_createMessage);
  static RecordUseRequest? _defaultInstance;

  /// `:name:` or a Unicode emoji each. An emoji used several times is listed
  /// once.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get emojis => $_getList(0);
}

class RecordUseResponse extends $pb.GeneratedMessage {
  factory RecordUseResponse() => RecordUseResponse._();

  RecordUseResponse._();

  factory RecordUseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordUseResponse()..mergeFromBuffer(data, registry);
  factory RecordUseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordUseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordUseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RecordUseResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordUseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordUseResponse copyWith(void Function(RecordUseResponse) updates) =>
      super.copyWith((message) => updates(message as RecordUseResponse))
          as RecordUseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecordUseResponse() / RecordUseResponse.new instead')
  static RecordUseResponse create() => RecordUseResponse._();
  static $pb.GeneratedMessage $_createMessage() => RecordUseResponse._();
  @$core.override
  RecordUseResponse createEmptyInstance() => RecordUseResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordUseResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecordUseResponse>(
          RecordUseResponse.$_createMessage);
  static RecordUseResponse? _defaultInstance;
}

class ListRecentEmojiRequest extends $pb.GeneratedMessage {
  factory ListRecentEmojiRequest({
    $core.int? limit,
  }) {
    final result = ListRecentEmojiRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListRecentEmojiRequest._();

  factory ListRecentEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentEmojiRequest()..mergeFromBuffer(data, registry);
  factory ListRecentEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListRecentEmojiRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentEmojiRequest copyWith(
          void Function(ListRecentEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ListRecentEmojiRequest))
          as ListRecentEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentEmojiRequest() / ListRecentEmojiRequest.new instead')
  static ListRecentEmojiRequest create() => ListRecentEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRecentEmojiRequest._();
  @$core.override
  ListRecentEmojiRequest createEmptyInstance() => ListRecentEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRecentEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentEmojiRequest>(
          ListRecentEmojiRequest.$_createMessage);
  static ListRecentEmojiRequest? _defaultInstance;

  /// Default and maximum 64.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListRecentEmojiResponse extends $pb.GeneratedMessage {
  factory ListRecentEmojiResponse({
    $core.Iterable<PickerItem>? items,
  }) {
    final result = ListRecentEmojiResponse._();
    if (items != null) result.items.addAll(items);
    return result;
  }

  ListRecentEmojiResponse._();

  factory ListRecentEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentEmojiResponse()..mergeFromBuffer(data, registry);
  factory ListRecentEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListRecentEmojiResponse.$_createMessage)
    ..pPM<PickerItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: PickerItem.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentEmojiResponse copyWith(
          void Function(ListRecentEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ListRecentEmojiResponse))
          as ListRecentEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentEmojiResponse() / ListRecentEmojiResponse.new instead')
  static ListRecentEmojiResponse create() => ListRecentEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListRecentEmojiResponse._();
  @$core.override
  ListRecentEmojiResponse createEmptyInstance() => ListRecentEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRecentEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentEmojiResponse>(
          ListRecentEmojiResponse.$_createMessage);
  static ListRecentEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PickerItem> get items => $_getList(0);
}

class ClearRecentEmojiRequest extends $pb.GeneratedMessage {
  factory ClearRecentEmojiRequest() => ClearRecentEmojiRequest._();

  ClearRecentEmojiRequest._();

  factory ClearRecentEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentEmojiRequest()..mergeFromBuffer(data, registry);
  factory ClearRecentEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ClearRecentEmojiRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentEmojiRequest copyWith(
          void Function(ClearRecentEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ClearRecentEmojiRequest))
          as ClearRecentEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentEmojiRequest() / ClearRecentEmojiRequest.new instead')
  static ClearRecentEmojiRequest create() => ClearRecentEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearRecentEmojiRequest._();
  @$core.override
  ClearRecentEmojiRequest createEmptyInstance() => ClearRecentEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentEmojiRequest>(
          ClearRecentEmojiRequest.$_createMessage);
  static ClearRecentEmojiRequest? _defaultInstance;
}

class ClearRecentEmojiResponse extends $pb.GeneratedMessage {
  factory ClearRecentEmojiResponse() => ClearRecentEmojiResponse._();

  ClearRecentEmojiResponse._();

  factory ClearRecentEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentEmojiResponse()..mergeFromBuffer(data, registry);
  factory ClearRecentEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ClearRecentEmojiResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentEmojiResponse copyWith(
          void Function(ClearRecentEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ClearRecentEmojiResponse))
          as ClearRecentEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentEmojiResponse() / ClearRecentEmojiResponse.new instead')
  static ClearRecentEmojiResponse create() => ClearRecentEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClearRecentEmojiResponse._();
  @$core.override
  ClearRecentEmojiResponse createEmptyInstance() =>
      ClearRecentEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentEmojiResponse>(
          ClearRecentEmojiResponse.$_createMessage);
  static ClearRecentEmojiResponse? _defaultInstance;
}

/// The caller as a submitter of emoji.
class SubmitterProfile extends $pb.GeneratedMessage {
  factory SubmitterProfile({
    $core.bool? trusted,
    $core.int? pendingCount,
    $core.int? maxPending,
    $core.int? approvedCount,
    $fixnum.Int64? maxImageBytes,
    $core.int? minImageEdge,
    $core.int? maxAliases,
  }) {
    final result = SubmitterProfile._();
    if (trusted != null) result.trusted = trusted;
    if (pendingCount != null) result.pendingCount = pendingCount;
    if (maxPending != null) result.maxPending = maxPending;
    if (approvedCount != null) result.approvedCount = approvedCount;
    if (maxImageBytes != null) result.maxImageBytes = maxImageBytes;
    if (minImageEdge != null) result.minImageEdge = minImageEdge;
    if (maxAliases != null) result.maxAliases = maxAliases;
    return result;
  }

  SubmitterProfile._();

  factory SubmitterProfile.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitterProfile()..mergeFromBuffer(data, registry);
  factory SubmitterProfile.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitterProfile()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitterProfile',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SubmitterProfile.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'trusted')
    ..aI(2, _omitFieldNames ? '' : 'pendingCount')
    ..aI(3, _omitFieldNames ? '' : 'maxPending')
    ..aI(4, _omitFieldNames ? '' : 'approvedCount')
    ..aInt64(5, _omitFieldNames ? '' : 'maxImageBytes')
    ..aI(6, _omitFieldNames ? '' : 'minImageEdge')
    ..aI(7, _omitFieldNames ? '' : 'maxAliases')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitterProfile clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitterProfile copyWith(void Function(SubmitterProfile) updates) =>
      super.copyWith((message) => updates(message as SubmitterProfile))
          as SubmitterProfile;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubmitterProfile() / SubmitterProfile.new instead')
  static SubmitterProfile create() => SubmitterProfile._();
  static $pb.GeneratedMessage $_createMessage() => SubmitterProfile._();
  @$core.override
  SubmitterProfile createEmptyInstance() => SubmitterProfile._();
  @$core.pragma('dart2js:noInline')
  static SubmitterProfile getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubmitterProfile>(
          SubmitterProfile.$_createMessage);
  static SubmitterProfile? _defaultInstance;

  /// Submissions are approved without review.
  @$pb.TagNumber(1)
  $core.bool get trusted => $_getBF(0);
  @$pb.TagNumber(1)
  set trusted($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTrusted() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrusted() => $_clearField(1);

  /// Emoji of the caller waiting for review.
  @$pb.TagNumber(2)
  $core.int get pendingCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set pendingCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPendingCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPendingCount() => $_clearField(2);

  /// Submissions that may wait at the same time.
  @$pb.TagNumber(3)
  $core.int get maxPending => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxPending($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxPending() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxPending() => $_clearField(3);

  /// Emoji of the caller in the catalogue.
  @$pb.TagNumber(4)
  $core.int get approvedCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set approvedCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasApprovedCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearApprovedCount() => $_clearField(4);

  /// Largest upload accepted as an emoji picture.
  @$pb.TagNumber(5)
  $fixnum.Int64 get maxImageBytes => $_getI64(4);
  @$pb.TagNumber(5)
  set maxImageBytes($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMaxImageBytes() => $_has(4);
  @$pb.TagNumber(5)
  void clearMaxImageBytes() => $_clearField(5);

  /// Shortest edge an emoji picture's longer side may have, in pixels.
  @$pb.TagNumber(6)
  $core.int get minImageEdge => $_getIZ(5);
  @$pb.TagNumber(6)
  set minImageEdge($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMinImageEdge() => $_has(5);
  @$pb.TagNumber(6)
  void clearMinImageEdge() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get maxAliases => $_getIZ(6);
  @$pb.TagNumber(7)
  set maxAliases($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMaxAliases() => $_has(6);
  @$pb.TagNumber(7)
  void clearMaxAliases() => $_clearField(7);
}

class GetSubmitterProfileRequest extends $pb.GeneratedMessage {
  factory GetSubmitterProfileRequest() => GetSubmitterProfileRequest._();

  GetSubmitterProfileRequest._();

  factory GetSubmitterProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubmitterProfileRequest()..mergeFromBuffer(data, registry);
  factory GetSubmitterProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubmitterProfileRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSubmitterProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetSubmitterProfileRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubmitterProfileRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubmitterProfileRequest copyWith(
          void Function(GetSubmitterProfileRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetSubmitterProfileRequest))
          as GetSubmitterProfileRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSubmitterProfileRequest() / GetSubmitterProfileRequest.new instead')
  static GetSubmitterProfileRequest create() => GetSubmitterProfileRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSubmitterProfileRequest._();
  @$core.override
  GetSubmitterProfileRequest createEmptyInstance() =>
      GetSubmitterProfileRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSubmitterProfileRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSubmitterProfileRequest>(
          GetSubmitterProfileRequest.$_createMessage);
  static GetSubmitterProfileRequest? _defaultInstance;
}

class GetSubmitterProfileResponse extends $pb.GeneratedMessage {
  factory GetSubmitterProfileResponse({
    SubmitterProfile? profile,
  }) {
    final result = GetSubmitterProfileResponse._();
    if (profile != null) result.profile = profile;
    return result;
  }

  GetSubmitterProfileResponse._();

  factory GetSubmitterProfileResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubmitterProfileResponse()..mergeFromBuffer(data, registry);
  factory GetSubmitterProfileResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubmitterProfileResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSubmitterProfileResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetSubmitterProfileResponse.$_createMessage)
    ..aOM<SubmitterProfile>(1, _omitFieldNames ? '' : 'profile',
        subBuilder: SubmitterProfile.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubmitterProfileResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubmitterProfileResponse copyWith(
          void Function(GetSubmitterProfileResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetSubmitterProfileResponse))
          as GetSubmitterProfileResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSubmitterProfileResponse() / GetSubmitterProfileResponse.new instead')
  static GetSubmitterProfileResponse create() =>
      GetSubmitterProfileResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSubmitterProfileResponse._();
  @$core.override
  GetSubmitterProfileResponse createEmptyInstance() =>
      GetSubmitterProfileResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSubmitterProfileResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSubmitterProfileResponse>(
          GetSubmitterProfileResponse.$_createMessage);
  static GetSubmitterProfileResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SubmitterProfile get profile => $_getN(0);
  @$pb.TagNumber(1)
  set profile(SubmitterProfile value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProfile() => $_has(0);
  @$pb.TagNumber(1)
  void clearProfile() => $_clearField(1);
  @$pb.TagNumber(1)
  SubmitterProfile ensureProfile() => $_ensure(0);
}

class CheckNameRequest extends $pb.GeneratedMessage {
  factory CheckNameRequest({
    $core.String? name,
  }) {
    final result = CheckNameRequest._();
    if (name != null) result.name = name;
    return result;
  }

  CheckNameRequest._();

  factory CheckNameRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckNameRequest()..mergeFromBuffer(data, registry);
  factory CheckNameRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckNameRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckNameRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CheckNameRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckNameRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckNameRequest copyWith(void Function(CheckNameRequest) updates) =>
      super.copyWith((message) => updates(message as CheckNameRequest))
          as CheckNameRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckNameRequest() / CheckNameRequest.new instead')
  static CheckNameRequest create() => CheckNameRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckNameRequest._();
  @$core.override
  CheckNameRequest createEmptyInstance() => CheckNameRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckNameRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckNameRequest>(
          CheckNameRequest.$_createMessage);
  static CheckNameRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);
}

class CheckNameResponse extends $pb.GeneratedMessage {
  factory CheckNameResponse({
    $core.bool? available,
    $core.String? name,
    $core.String? reason,
  }) {
    final result = CheckNameResponse._();
    if (available != null) result.available = available;
    if (name != null) result.name = name;
    if (reason != null) result.reason = reason;
    return result;
  }

  CheckNameResponse._();

  factory CheckNameResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckNameResponse()..mergeFromBuffer(data, registry);
  factory CheckNameResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckNameResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckNameResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CheckNameResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'available')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckNameResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckNameResponse copyWith(void Function(CheckNameResponse) updates) =>
      super.copyWith((message) => updates(message as CheckNameResponse))
          as CheckNameResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckNameResponse() / CheckNameResponse.new instead')
  static CheckNameResponse create() => CheckNameResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckNameResponse._();
  @$core.override
  CheckNameResponse createEmptyInstance() => CheckNameResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckNameResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckNameResponse>(
          CheckNameResponse.$_createMessage);
  static CheckNameResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get available => $_getBF(0);
  @$pb.TagNumber(1)
  set available($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearAvailable() => $_clearField(1);

  /// The name as it would be stored (lowercase).
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Why not, when `available` is false: NAME_INVALID, NAME_RESERVED or
  /// NAME_TAKEN.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class SubmitEmojiRequest extends $pb.GeneratedMessage {
  factory SubmitEmojiRequest({
    $core.String? name,
    $core.String? assetId,
    $core.String? category,
    $core.Iterable<$core.String>? aliases,
    $core.String? license,
    $core.bool? sensitive,
  }) {
    final result = SubmitEmojiRequest._();
    if (name != null) result.name = name;
    if (assetId != null) result.assetId = assetId;
    if (category != null) result.category = category;
    if (aliases != null) result.aliases.addAll(aliases);
    if (license != null) result.license = license;
    if (sensitive != null) result.sensitive = sensitive;
    return result;
  }

  SubmitEmojiRequest._();

  factory SubmitEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitEmojiRequest()..mergeFromBuffer(data, registry);
  factory SubmitEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SubmitEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOS(3, _omitFieldNames ? '' : 'category')
    ..pPS(4, _omitFieldNames ? '' : 'aliases')
    ..aOS(5, _omitFieldNames ? '' : 'license')
    ..aOB(6, _omitFieldNames ? '' : 'sensitive')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitEmojiRequest copyWith(void Function(SubmitEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as SubmitEmojiRequest))
          as SubmitEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubmitEmojiRequest() / SubmitEmojiRequest.new instead')
  static SubmitEmojiRequest create() => SubmitEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => SubmitEmojiRequest._();
  @$core.override
  SubmitEmojiRequest createEmptyInstance() => SubmitEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static SubmitEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubmitEmojiRequest>(
          SubmitEmojiRequest.$_createMessage);
  static SubmitEmojiRequest? _defaultInstance;

  /// The name rules are at the top of this file, plus at least one letter or
  /// digit. Capitals are accepted and lowered.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// A READY upload owned by the caller, with `ASSET_PURPOSE_CUSTOM_EMOJI` or
  /// `ASSET_PURPOSE_STAMP`.
  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  /// A category from `ListCategories`, or empty.
  @$pb.TagNumber(3)
  $core.String get category => $_getSZ(2);
  @$pb.TagNumber(3)
  set category($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);

  /// Search words, as in `AliasList`.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get aliases => $_getList(3);

  /// Licence and credits. At most 1024 characters.
  @$pb.TagNumber(5)
  $core.String get license => $_getSZ(4);
  @$pb.TagNumber(5)
  set license($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLicense() => $_has(4);
  @$pb.TagNumber(5)
  void clearLicense() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get sensitive => $_getBF(5);
  @$pb.TagNumber(6)
  set sensitive($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSensitive() => $_has(5);
  @$pb.TagNumber(6)
  void clearSensitive() => $_clearField(6);
}

class SubmitEmojiResponse extends $pb.GeneratedMessage {
  factory SubmitEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = SubmitEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  SubmitEmojiResponse._();

  factory SubmitEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitEmojiResponse()..mergeFromBuffer(data, registry);
  factory SubmitEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SubmitEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitEmojiResponse copyWith(void Function(SubmitEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as SubmitEmojiResponse))
          as SubmitEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SubmitEmojiResponse() / SubmitEmojiResponse.new instead')
  static SubmitEmojiResponse create() => SubmitEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => SubmitEmojiResponse._();
  @$core.override
  SubmitEmojiResponse createEmptyInstance() => SubmitEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static SubmitEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubmitEmojiResponse>(
          SubmitEmojiResponse.$_createMessage);
  static SubmitEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class UpdateSubmissionRequest extends $pb.GeneratedMessage {
  factory UpdateSubmissionRequest({
    $core.String? emojiId,
    $core.String? name,
    $core.String? assetId,
    $core.String? category,
    AliasList? aliases,
    $core.String? license,
    $core.bool? sensitive,
  }) {
    final result = UpdateSubmissionRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    if (name != null) result.name = name;
    if (assetId != null) result.assetId = assetId;
    if (category != null) result.category = category;
    if (aliases != null) result.aliases = aliases;
    if (license != null) result.license = license;
    if (sensitive != null) result.sensitive = sensitive;
    return result;
  }

  UpdateSubmissionRequest._();

  factory UpdateSubmissionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubmissionRequest()..mergeFromBuffer(data, registry);
  factory UpdateSubmissionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubmissionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubmissionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: UpdateSubmissionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'assetId')
    ..aOS(4, _omitFieldNames ? '' : 'category')
    ..aOM<AliasList>(5, _omitFieldNames ? '' : 'aliases',
        subBuilder: AliasList.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'license')
    ..aOB(7, _omitFieldNames ? '' : 'sensitive')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubmissionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubmissionRequest copyWith(
          void Function(UpdateSubmissionRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSubmissionRequest))
          as UpdateSubmissionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubmissionRequest() / UpdateSubmissionRequest.new instead')
  static UpdateSubmissionRequest create() => UpdateSubmissionRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubmissionRequest._();
  @$core.override
  UpdateSubmissionRequest createEmptyInstance() => UpdateSubmissionRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubmissionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubmissionRequest>(
          UpdateSubmissionRequest.$_createMessage);
  static UpdateSubmissionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);

  /// Fields that are not set stay as they are.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// A new picture; the old upload is released.
  @$pb.TagNumber(3)
  $core.String get assetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set assetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearAssetId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get category => $_getSZ(3);
  @$pb.TagNumber(4)
  set category($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);

  @$pb.TagNumber(5)
  AliasList get aliases => $_getN(4);
  @$pb.TagNumber(5)
  set aliases(AliasList value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAliases() => $_has(4);
  @$pb.TagNumber(5)
  void clearAliases() => $_clearField(5);
  @$pb.TagNumber(5)
  AliasList ensureAliases() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.String get license => $_getSZ(5);
  @$pb.TagNumber(6)
  set license($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLicense() => $_has(5);
  @$pb.TagNumber(6)
  void clearLicense() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get sensitive => $_getBF(6);
  @$pb.TagNumber(7)
  set sensitive($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSensitive() => $_has(6);
  @$pb.TagNumber(7)
  void clearSensitive() => $_clearField(7);
}

class UpdateSubmissionResponse extends $pb.GeneratedMessage {
  factory UpdateSubmissionResponse({
    EmojiDetail? emoji,
  }) {
    final result = UpdateSubmissionResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  UpdateSubmissionResponse._();

  factory UpdateSubmissionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubmissionResponse()..mergeFromBuffer(data, registry);
  factory UpdateSubmissionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubmissionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubmissionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: UpdateSubmissionResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubmissionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubmissionResponse copyWith(
          void Function(UpdateSubmissionResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSubmissionResponse))
          as UpdateSubmissionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubmissionResponse() / UpdateSubmissionResponse.new instead')
  static UpdateSubmissionResponse create() => UpdateSubmissionResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubmissionResponse._();
  @$core.override
  UpdateSubmissionResponse createEmptyInstance() =>
      UpdateSubmissionResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubmissionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubmissionResponse>(
          UpdateSubmissionResponse.$_createMessage);
  static UpdateSubmissionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class WithdrawSubmissionRequest extends $pb.GeneratedMessage {
  factory WithdrawSubmissionRequest({
    $core.String? emojiId,
  }) {
    final result = WithdrawSubmissionRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    return result;
  }

  WithdrawSubmissionRequest._();

  factory WithdrawSubmissionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawSubmissionRequest()..mergeFromBuffer(data, registry);
  factory WithdrawSubmissionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawSubmissionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WithdrawSubmissionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: WithdrawSubmissionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawSubmissionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawSubmissionRequest copyWith(
          void Function(WithdrawSubmissionRequest) updates) =>
      super.copyWith((message) => updates(message as WithdrawSubmissionRequest))
          as WithdrawSubmissionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WithdrawSubmissionRequest() / WithdrawSubmissionRequest.new instead')
  static WithdrawSubmissionRequest create() => WithdrawSubmissionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      WithdrawSubmissionRequest._();
  @$core.override
  WithdrawSubmissionRequest createEmptyInstance() =>
      WithdrawSubmissionRequest._();
  @$core.pragma('dart2js:noInline')
  static WithdrawSubmissionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WithdrawSubmissionRequest>(
          WithdrawSubmissionRequest.$_createMessage);
  static WithdrawSubmissionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);
}

class WithdrawSubmissionResponse extends $pb.GeneratedMessage {
  factory WithdrawSubmissionResponse() => WithdrawSubmissionResponse._();

  WithdrawSubmissionResponse._();

  factory WithdrawSubmissionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawSubmissionResponse()..mergeFromBuffer(data, registry);
  factory WithdrawSubmissionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawSubmissionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WithdrawSubmissionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: WithdrawSubmissionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawSubmissionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawSubmissionResponse copyWith(
          void Function(WithdrawSubmissionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as WithdrawSubmissionResponse))
          as WithdrawSubmissionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WithdrawSubmissionResponse() / WithdrawSubmissionResponse.new instead')
  static WithdrawSubmissionResponse create() => WithdrawSubmissionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      WithdrawSubmissionResponse._();
  @$core.override
  WithdrawSubmissionResponse createEmptyInstance() =>
      WithdrawSubmissionResponse._();
  @$core.pragma('dart2js:noInline')
  static WithdrawSubmissionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WithdrawSubmissionResponse>(
          WithdrawSubmissionResponse.$_createMessage);
  static WithdrawSubmissionResponse? _defaultInstance;
}

class ListMySubmissionsRequest extends $pb.GeneratedMessage {
  factory ListMySubmissionsRequest({
    EmojiState? state,
    $0.PageRequest? page,
  }) {
    final result = ListMySubmissionsRequest._();
    if (state != null) result.state = state;
    if (page != null) result.page = page;
    return result;
  }

  ListMySubmissionsRequest._();

  factory ListMySubmissionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySubmissionsRequest()..mergeFromBuffer(data, registry);
  factory ListMySubmissionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySubmissionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMySubmissionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListMySubmissionsRequest.$_createMessage)
    ..aE<EmojiState>(1, _omitFieldNames ? '' : 'state',
        enumValues: EmojiState.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySubmissionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySubmissionsRequest copyWith(
          void Function(ListMySubmissionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMySubmissionsRequest))
          as ListMySubmissionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMySubmissionsRequest() / ListMySubmissionsRequest.new instead')
  static ListMySubmissionsRequest create() => ListMySubmissionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMySubmissionsRequest._();
  @$core.override
  ListMySubmissionsRequest createEmptyInstance() =>
      ListMySubmissionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMySubmissionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMySubmissionsRequest>(
          ListMySubmissionsRequest.$_createMessage);
  static ListMySubmissionsRequest? _defaultInstance;

  /// Only emoji in this state; unspecified lists all.
  @$pb.TagNumber(1)
  EmojiState get state => $_getN(0);
  @$pb.TagNumber(1)
  set state(EmojiState value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasState() => $_has(0);
  @$pb.TagNumber(1)
  void clearState() => $_clearField(1);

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

class ListMySubmissionsResponse extends $pb.GeneratedMessage {
  factory ListMySubmissionsResponse({
    $core.Iterable<EmojiDetail>? emojis,
    $0.PageInfo? page,
  }) {
    final result = ListMySubmissionsResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    if (page != null) result.page = page;
    return result;
  }

  ListMySubmissionsResponse._();

  factory ListMySubmissionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySubmissionsResponse()..mergeFromBuffer(data, registry);
  factory ListMySubmissionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySubmissionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMySubmissionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListMySubmissionsResponse.$_createMessage)
    ..pPM<EmojiDetail>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: EmojiDetail.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySubmissionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySubmissionsResponse copyWith(
          void Function(ListMySubmissionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMySubmissionsResponse))
          as ListMySubmissionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMySubmissionsResponse() / ListMySubmissionsResponse.new instead')
  static ListMySubmissionsResponse create() => ListMySubmissionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListMySubmissionsResponse._();
  @$core.override
  ListMySubmissionsResponse createEmptyInstance() =>
      ListMySubmissionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMySubmissionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMySubmissionsResponse>(
          ListMySubmissionsResponse.$_createMessage);
  static ListMySubmissionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<EmojiDetail> get emojis => $_getList(0);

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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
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
    $core.Iterable<EmojiDetail>? emojis,
    $0.PageInfo? page,
    $core.int? pendingCount,
  }) {
    final result = ListReviewQueueResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListReviewQueueResponse.$_createMessage)
    ..pPM<EmojiDetail>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: EmojiDetail.$_createMessage)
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
  $pb.PbList<EmojiDetail> get emojis => $_getList(0);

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

  /// Emoji waiting in total.
  @$pb.TagNumber(3)
  $core.int get pendingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set pendingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPendingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPendingCount() => $_clearField(3);
}

class ApproveEmojiRequest extends $pb.GeneratedMessage {
  factory ApproveEmojiRequest({
    $core.String? emojiId,
  }) {
    final result = ApproveEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    return result;
  }

  ApproveEmojiRequest._();

  factory ApproveEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveEmojiRequest()..mergeFromBuffer(data, registry);
  factory ApproveEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ApproveEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveEmojiRequest copyWith(void Function(ApproveEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ApproveEmojiRequest))
          as ApproveEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ApproveEmojiRequest() / ApproveEmojiRequest.new instead')
  static ApproveEmojiRequest create() => ApproveEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ApproveEmojiRequest._();
  @$core.override
  ApproveEmojiRequest createEmptyInstance() => ApproveEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ApproveEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveEmojiRequest>(
          ApproveEmojiRequest.$_createMessage);
  static ApproveEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);
}

class ApproveEmojiResponse extends $pb.GeneratedMessage {
  factory ApproveEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = ApproveEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  ApproveEmojiResponse._();

  factory ApproveEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveEmojiResponse()..mergeFromBuffer(data, registry);
  factory ApproveEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ApproveEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveEmojiResponse copyWith(void Function(ApproveEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ApproveEmojiResponse))
          as ApproveEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveEmojiResponse() / ApproveEmojiResponse.new instead')
  static ApproveEmojiResponse create() => ApproveEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ApproveEmojiResponse._();
  @$core.override
  ApproveEmojiResponse createEmptyInstance() => ApproveEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ApproveEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveEmojiResponse>(
          ApproveEmojiResponse.$_createMessage);
  static ApproveEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class RejectEmojiRequest extends $pb.GeneratedMessage {
  factory RejectEmojiRequest({
    $core.String? emojiId,
    $core.String? reason,
  }) {
    final result = RejectEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    if (reason != null) result.reason = reason;
    return result;
  }

  RejectEmojiRequest._();

  factory RejectEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectEmojiRequest()..mergeFromBuffer(data, registry);
  factory RejectEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RejectEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectEmojiRequest copyWith(void Function(RejectEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as RejectEmojiRequest))
          as RejectEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RejectEmojiRequest() / RejectEmojiRequest.new instead')
  static RejectEmojiRequest create() => RejectEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => RejectEmojiRequest._();
  @$core.override
  RejectEmojiRequest createEmptyInstance() => RejectEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static RejectEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RejectEmojiRequest>(
          RejectEmojiRequest.$_createMessage);
  static RejectEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);

  /// Shown to the author. 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class RejectEmojiResponse extends $pb.GeneratedMessage {
  factory RejectEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = RejectEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  RejectEmojiResponse._();

  factory RejectEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectEmojiResponse()..mergeFromBuffer(data, registry);
  factory RejectEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RejectEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectEmojiResponse copyWith(void Function(RejectEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as RejectEmojiResponse))
          as RejectEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RejectEmojiResponse() / RejectEmojiResponse.new instead')
  static RejectEmojiResponse create() => RejectEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => RejectEmojiResponse._();
  @$core.override
  RejectEmojiResponse createEmptyInstance() => RejectEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static RejectEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RejectEmojiResponse>(
          RejectEmojiResponse.$_createMessage);
  static RejectEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class ListEmojiRequest extends $pb.GeneratedMessage {
  factory ListEmojiRequest({
    EmojiState? state,
    $core.String? query,
    $core.String? category,
    $core.String? authorId,
    $0.PageRequest? page,
  }) {
    final result = ListEmojiRequest._();
    if (state != null) result.state = state;
    if (query != null) result.query = query;
    if (category != null) result.category = category;
    if (authorId != null) result.authorId = authorId;
    if (page != null) result.page = page;
    return result;
  }

  ListEmojiRequest._();

  factory ListEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmojiRequest()..mergeFromBuffer(data, registry);
  factory ListEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListEmojiRequest.$_createMessage)
    ..aE<EmojiState>(1, _omitFieldNames ? '' : 'state',
        enumValues: EmojiState.values)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOS(3, _omitFieldNames ? '' : 'category')
    ..aOS(4, _omitFieldNames ? '' : 'authorId')
    ..aOM<$0.PageRequest>(5, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmojiRequest copyWith(void Function(ListEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as ListEmojiRequest))
          as ListEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListEmojiRequest() / ListEmojiRequest.new instead')
  static ListEmojiRequest create() => ListEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListEmojiRequest._();
  @$core.override
  ListEmojiRequest createEmptyInstance() => ListEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static ListEmojiRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListEmojiRequest>(
          ListEmojiRequest.$_createMessage);
  static ListEmojiRequest? _defaultInstance;

  /// Only emoji in this state; unspecified lists all.
  @$pb.TagNumber(1)
  EmojiState get state => $_getN(0);
  @$pb.TagNumber(1)
  set state(EmojiState value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasState() => $_has(0);
  @$pb.TagNumber(1)
  void clearState() => $_clearField(1);

  /// Part of a name or an alias.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  /// Only emoji of this category; the empty string means emoji without one.
  @$pb.TagNumber(3)
  $core.String get category => $_getSZ(2);
  @$pb.TagNumber(3)
  set category($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);

  /// Only emoji credited to this user.
  @$pb.TagNumber(4)
  $core.String get authorId => $_getSZ(3);
  @$pb.TagNumber(4)
  set authorId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAuthorId() => $_has(3);
  @$pb.TagNumber(4)
  void clearAuthorId() => $_clearField(4);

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

class ListEmojiResponse extends $pb.GeneratedMessage {
  factory ListEmojiResponse({
    $core.Iterable<EmojiDetail>? emojis,
    $0.PageInfo? page,
  }) {
    final result = ListEmojiResponse._();
    if (emojis != null) result.emojis.addAll(emojis);
    if (page != null) result.page = page;
    return result;
  }

  ListEmojiResponse._();

  factory ListEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmojiResponse()..mergeFromBuffer(data, registry);
  factory ListEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListEmojiResponse.$_createMessage)
    ..pPM<EmojiDetail>(1, _omitFieldNames ? '' : 'emojis',
        subBuilder: EmojiDetail.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEmojiResponse copyWith(void Function(ListEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as ListEmojiResponse))
          as ListEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListEmojiResponse() / ListEmojiResponse.new instead')
  static ListEmojiResponse create() => ListEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListEmojiResponse._();
  @$core.override
  ListEmojiResponse createEmptyInstance() => ListEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static ListEmojiResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListEmojiResponse>(
          ListEmojiResponse.$_createMessage);
  static ListEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<EmojiDetail> get emojis => $_getList(0);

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

class AddEmojiRequest extends $pb.GeneratedMessage {
  factory AddEmojiRequest({
    $core.String? name,
    $core.String? assetId,
    $core.String? category,
    $core.Iterable<$core.String>? aliases,
    $core.String? license,
    $core.bool? sensitive,
    $core.bool? localOnly,
    $core.String? authorId,
  }) {
    final result = AddEmojiRequest._();
    if (name != null) result.name = name;
    if (assetId != null) result.assetId = assetId;
    if (category != null) result.category = category;
    if (aliases != null) result.aliases.addAll(aliases);
    if (license != null) result.license = license;
    if (sensitive != null) result.sensitive = sensitive;
    if (localOnly != null) result.localOnly = localOnly;
    if (authorId != null) result.authorId = authorId;
    return result;
  }

  AddEmojiRequest._();

  factory AddEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddEmojiRequest()..mergeFromBuffer(data, registry);
  factory AddEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: AddEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOS(3, _omitFieldNames ? '' : 'category')
    ..pPS(4, _omitFieldNames ? '' : 'aliases')
    ..aOS(5, _omitFieldNames ? '' : 'license')
    ..aOB(6, _omitFieldNames ? '' : 'sensitive')
    ..aOB(7, _omitFieldNames ? '' : 'localOnly')
    ..aOS(8, _omitFieldNames ? '' : 'authorId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddEmojiRequest copyWith(void Function(AddEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as AddEmojiRequest))
          as AddEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddEmojiRequest() / AddEmojiRequest.new instead')
  static AddEmojiRequest create() => AddEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddEmojiRequest._();
  @$core.override
  AddEmojiRequest createEmptyInstance() => AddEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static AddEmojiRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddEmojiRequest>(
          AddEmojiRequest.$_createMessage);
  static AddEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// A READY upload owned by the caller, with `ASSET_PURPOSE_CUSTOM_EMOJI` or
  /// `ASSET_PURPOSE_STAMP`.
  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get category => $_getSZ(2);
  @$pb.TagNumber(3)
  set category($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get aliases => $_getList(3);

  @$pb.TagNumber(5)
  $core.String get license => $_getSZ(4);
  @$pb.TagNumber(5)
  set license($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLicense() => $_has(4);
  @$pb.TagNumber(5)
  void clearLicense() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get sensitive => $_getBF(5);
  @$pb.TagNumber(6)
  set sensitive($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSensitive() => $_has(5);
  @$pb.TagNumber(6)
  void clearSensitive() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get localOnly => $_getBF(6);
  @$pb.TagNumber(7)
  set localOnly($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLocalOnly() => $_has(6);
  @$pb.TagNumber(7)
  void clearLocalOnly() => $_clearField(7);

  /// The user to credit; empty for none.
  @$pb.TagNumber(8)
  $core.String get authorId => $_getSZ(7);
  @$pb.TagNumber(8)
  set authorId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAuthorId() => $_has(7);
  @$pb.TagNumber(8)
  void clearAuthorId() => $_clearField(8);
}

class AddEmojiResponse extends $pb.GeneratedMessage {
  factory AddEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = AddEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  AddEmojiResponse._();

  factory AddEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddEmojiResponse()..mergeFromBuffer(data, registry);
  factory AddEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: AddEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddEmojiResponse copyWith(void Function(AddEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as AddEmojiResponse))
          as AddEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddEmojiResponse() / AddEmojiResponse.new instead')
  static AddEmojiResponse create() => AddEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddEmojiResponse._();
  @$core.override
  AddEmojiResponse createEmptyInstance() => AddEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static AddEmojiResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddEmojiResponse>(
          AddEmojiResponse.$_createMessage);
  static AddEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class UpdateEmojiRequest extends $pb.GeneratedMessage {
  factory UpdateEmojiRequest({
    $core.String? emojiId,
    $core.String? name,
    $core.String? assetId,
    $core.String? category,
    AliasList? aliases,
    $core.String? license,
    $core.bool? sensitive,
    $core.bool? localOnly,
    $core.String? authorId,
  }) {
    final result = UpdateEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    if (name != null) result.name = name;
    if (assetId != null) result.assetId = assetId;
    if (category != null) result.category = category;
    if (aliases != null) result.aliases = aliases;
    if (license != null) result.license = license;
    if (sensitive != null) result.sensitive = sensitive;
    if (localOnly != null) result.localOnly = localOnly;
    if (authorId != null) result.authorId = authorId;
    return result;
  }

  UpdateEmojiRequest._();

  factory UpdateEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmojiRequest()..mergeFromBuffer(data, registry);
  factory UpdateEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: UpdateEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'assetId')
    ..aOS(4, _omitFieldNames ? '' : 'category')
    ..aOM<AliasList>(5, _omitFieldNames ? '' : 'aliases',
        subBuilder: AliasList.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'license')
    ..aOB(7, _omitFieldNames ? '' : 'sensitive')
    ..aOB(8, _omitFieldNames ? '' : 'localOnly')
    ..aOS(9, _omitFieldNames ? '' : 'authorId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmojiRequest copyWith(void Function(UpdateEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateEmojiRequest))
          as UpdateEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateEmojiRequest() / UpdateEmojiRequest.new instead')
  static UpdateEmojiRequest create() => UpdateEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateEmojiRequest._();
  @$core.override
  UpdateEmojiRequest createEmptyInstance() => UpdateEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEmojiRequest>(
          UpdateEmojiRequest.$_createMessage);
  static UpdateEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);

  /// Fields that are not set stay as they are.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// A new picture, from a READY upload of the caller.
  @$pb.TagNumber(3)
  $core.String get assetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set assetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearAssetId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get category => $_getSZ(3);
  @$pb.TagNumber(4)
  set category($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);

  @$pb.TagNumber(5)
  AliasList get aliases => $_getN(4);
  @$pb.TagNumber(5)
  set aliases(AliasList value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAliases() => $_has(4);
  @$pb.TagNumber(5)
  void clearAliases() => $_clearField(5);
  @$pb.TagNumber(5)
  AliasList ensureAliases() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.String get license => $_getSZ(5);
  @$pb.TagNumber(6)
  set license($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLicense() => $_has(5);
  @$pb.TagNumber(6)
  void clearLicense() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get sensitive => $_getBF(6);
  @$pb.TagNumber(7)
  set sensitive($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSensitive() => $_has(6);
  @$pb.TagNumber(7)
  void clearSensitive() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get localOnly => $_getBF(7);
  @$pb.TagNumber(8)
  set localOnly($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLocalOnly() => $_has(7);
  @$pb.TagNumber(8)
  void clearLocalOnly() => $_clearField(8);

  /// The user to credit; the empty string removes the credit.
  @$pb.TagNumber(9)
  $core.String get authorId => $_getSZ(8);
  @$pb.TagNumber(9)
  set authorId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAuthorId() => $_has(8);
  @$pb.TagNumber(9)
  void clearAuthorId() => $_clearField(9);
}

class UpdateEmojiResponse extends $pb.GeneratedMessage {
  factory UpdateEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = UpdateEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  UpdateEmojiResponse._();

  factory UpdateEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmojiResponse()..mergeFromBuffer(data, registry);
  factory UpdateEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: UpdateEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEmojiResponse copyWith(void Function(UpdateEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateEmojiResponse))
          as UpdateEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateEmojiResponse() / UpdateEmojiResponse.new instead')
  static UpdateEmojiResponse create() => UpdateEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateEmojiResponse._();
  @$core.override
  UpdateEmojiResponse createEmptyInstance() => UpdateEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEmojiResponse>(
          UpdateEmojiResponse.$_createMessage);
  static UpdateEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class DisableEmojiRequest extends $pb.GeneratedMessage {
  factory DisableEmojiRequest({
    $core.String? emojiId,
    $core.String? reason,
  }) {
    final result = DisableEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    if (reason != null) result.reason = reason;
    return result;
  }

  DisableEmojiRequest._();

  factory DisableEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableEmojiRequest()..mergeFromBuffer(data, registry);
  factory DisableEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DisableEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DisableEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableEmojiRequest copyWith(void Function(DisableEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as DisableEmojiRequest))
          as DisableEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DisableEmojiRequest() / DisableEmojiRequest.new instead')
  static DisableEmojiRequest create() => DisableEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => DisableEmojiRequest._();
  @$core.override
  DisableEmojiRequest createEmptyInstance() => DisableEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static DisableEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DisableEmojiRequest>(
          DisableEmojiRequest.$_createMessage);
  static DisableEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);

  /// Kept in the history and shown to the author. 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class DisableEmojiResponse extends $pb.GeneratedMessage {
  factory DisableEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = DisableEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  DisableEmojiResponse._();

  factory DisableEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableEmojiResponse()..mergeFromBuffer(data, registry);
  factory DisableEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DisableEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DisableEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DisableEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DisableEmojiResponse copyWith(void Function(DisableEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as DisableEmojiResponse))
          as DisableEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DisableEmojiResponse() / DisableEmojiResponse.new instead')
  static DisableEmojiResponse create() => DisableEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => DisableEmojiResponse._();
  @$core.override
  DisableEmojiResponse createEmptyInstance() => DisableEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static DisableEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DisableEmojiResponse>(
          DisableEmojiResponse.$_createMessage);
  static DisableEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class EnableEmojiRequest extends $pb.GeneratedMessage {
  factory EnableEmojiRequest({
    $core.String? emojiId,
  }) {
    final result = EnableEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    return result;
  }

  EnableEmojiRequest._();

  factory EnableEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableEmojiRequest()..mergeFromBuffer(data, registry);
  factory EnableEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EnableEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: EnableEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableEmojiRequest copyWith(void Function(EnableEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as EnableEmojiRequest))
          as EnableEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EnableEmojiRequest() / EnableEmojiRequest.new instead')
  static EnableEmojiRequest create() => EnableEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => EnableEmojiRequest._();
  @$core.override
  EnableEmojiRequest createEmptyInstance() => EnableEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static EnableEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EnableEmojiRequest>(
          EnableEmojiRequest.$_createMessage);
  static EnableEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);
}

class EnableEmojiResponse extends $pb.GeneratedMessage {
  factory EnableEmojiResponse({
    EmojiDetail? emoji,
  }) {
    final result = EnableEmojiResponse._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  EnableEmojiResponse._();

  factory EnableEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableEmojiResponse()..mergeFromBuffer(data, registry);
  factory EnableEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EnableEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EnableEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: EnableEmojiResponse.$_createMessage)
    ..aOM<EmojiDetail>(1, _omitFieldNames ? '' : 'emoji',
        subBuilder: EmojiDetail.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EnableEmojiResponse copyWith(void Function(EnableEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as EnableEmojiResponse))
          as EnableEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use EnableEmojiResponse() / EnableEmojiResponse.new instead')
  static EnableEmojiResponse create() => EnableEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => EnableEmojiResponse._();
  @$core.override
  EnableEmojiResponse createEmptyInstance() => EnableEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static EnableEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EnableEmojiResponse>(
          EnableEmojiResponse.$_createMessage);
  static EnableEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  EmojiDetail get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(EmojiDetail value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  EmojiDetail ensureEmoji() => $_ensure(0);
}

class DeleteEmojiRequest extends $pb.GeneratedMessage {
  factory DeleteEmojiRequest({
    $core.String? emojiId,
  }) {
    final result = DeleteEmojiRequest._();
    if (emojiId != null) result.emojiId = emojiId;
    return result;
  }

  DeleteEmojiRequest._();

  factory DeleteEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEmojiRequest()..mergeFromBuffer(data, registry);
  factory DeleteEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DeleteEmojiRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emojiId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEmojiRequest copyWith(void Function(DeleteEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteEmojiRequest))
          as DeleteEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteEmojiRequest() / DeleteEmojiRequest.new instead')
  static DeleteEmojiRequest create() => DeleteEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteEmojiRequest._();
  @$core.override
  DeleteEmojiRequest createEmptyInstance() => DeleteEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteEmojiRequest>(
          DeleteEmojiRequest.$_createMessage);
  static DeleteEmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emojiId => $_getSZ(0);
  @$pb.TagNumber(1)
  set emojiId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmojiId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmojiId() => $_clearField(1);
}

class DeleteEmojiResponse extends $pb.GeneratedMessage {
  factory DeleteEmojiResponse() => DeleteEmojiResponse._();

  DeleteEmojiResponse._();

  factory DeleteEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEmojiResponse()..mergeFromBuffer(data, registry);
  factory DeleteEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DeleteEmojiResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEmojiResponse copyWith(void Function(DeleteEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteEmojiResponse))
          as DeleteEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteEmojiResponse() / DeleteEmojiResponse.new instead')
  static DeleteEmojiResponse create() => DeleteEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteEmojiResponse._();
  @$core.override
  DeleteEmojiResponse createEmptyInstance() => DeleteEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteEmojiResponse>(
          DeleteEmojiResponse.$_createMessage);
  static DeleteEmojiResponse? _defaultInstance;
}

enum BulkUpdateEmojiRequest_Change {
  setCategory,
  addAliases,
  removeAliases,
  setAliases,
  setLicense,
  setSensitive,
  setLocalOnly,
  notSet
}

class BulkUpdateEmojiRequest extends $pb.GeneratedMessage {
  factory BulkUpdateEmojiRequest({
    $core.Iterable<$core.String>? emojiIds,
    $core.String? setCategory,
    AliasList? addAliases,
    AliasList? removeAliases,
    AliasList? setAliases,
    $core.String? setLicense,
    $core.bool? setSensitive,
    $core.bool? setLocalOnly,
  }) {
    final result = BulkUpdateEmojiRequest._();
    if (emojiIds != null) result.emojiIds.addAll(emojiIds);
    if (setCategory != null) result.setCategory = setCategory;
    if (addAliases != null) result.addAliases = addAliases;
    if (removeAliases != null) result.removeAliases = removeAliases;
    if (setAliases != null) result.setAliases = setAliases;
    if (setLicense != null) result.setLicense = setLicense;
    if (setSensitive != null) result.setSensitive = setSensitive;
    if (setLocalOnly != null) result.setLocalOnly = setLocalOnly;
    return result;
  }

  BulkUpdateEmojiRequest._();

  factory BulkUpdateEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkUpdateEmojiRequest()..mergeFromBuffer(data, registry);
  factory BulkUpdateEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkUpdateEmojiRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, BulkUpdateEmojiRequest_Change>
      _BulkUpdateEmojiRequest_ChangeByTag = {
    2: BulkUpdateEmojiRequest_Change.setCategory,
    3: BulkUpdateEmojiRequest_Change.addAliases,
    4: BulkUpdateEmojiRequest_Change.removeAliases,
    5: BulkUpdateEmojiRequest_Change.setAliases,
    6: BulkUpdateEmojiRequest_Change.setLicense,
    7: BulkUpdateEmojiRequest_Change.setSensitive,
    8: BulkUpdateEmojiRequest_Change.setLocalOnly,
    0: BulkUpdateEmojiRequest_Change.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BulkUpdateEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: BulkUpdateEmojiRequest.$_createMessage)
    ..oo(0, [2, 3, 4, 5, 6, 7, 8])
    ..pPS(1, _omitFieldNames ? '' : 'emojiIds')
    ..aOS(2, _omitFieldNames ? '' : 'setCategory')
    ..aOM<AliasList>(3, _omitFieldNames ? '' : 'addAliases',
        subBuilder: AliasList.$_createMessage)
    ..aOM<AliasList>(4, _omitFieldNames ? '' : 'removeAliases',
        subBuilder: AliasList.$_createMessage)
    ..aOM<AliasList>(5, _omitFieldNames ? '' : 'setAliases',
        subBuilder: AliasList.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'setLicense')
    ..aOB(7, _omitFieldNames ? '' : 'setSensitive')
    ..aOB(8, _omitFieldNames ? '' : 'setLocalOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkUpdateEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkUpdateEmojiRequest copyWith(
          void Function(BulkUpdateEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as BulkUpdateEmojiRequest))
          as BulkUpdateEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BulkUpdateEmojiRequest() / BulkUpdateEmojiRequest.new instead')
  static BulkUpdateEmojiRequest create() => BulkUpdateEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => BulkUpdateEmojiRequest._();
  @$core.override
  BulkUpdateEmojiRequest createEmptyInstance() => BulkUpdateEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static BulkUpdateEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BulkUpdateEmojiRequest>(
          BulkUpdateEmojiRequest.$_createMessage);
  static BulkUpdateEmojiRequest? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  BulkUpdateEmojiRequest_Change whichChange() =>
      _BulkUpdateEmojiRequest_ChangeByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  void clearChange() => $_clearField($_whichOneof(0));

  /// 1-200 emoji IDs.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get emojiIds => $_getList(0);

  /// Moves them to this category; the empty string removes theirs.
  @$pb.TagNumber(2)
  $core.String get setCategory => $_getSZ(1);
  @$pb.TagNumber(2)
  set setCategory($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSetCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearSetCategory() => $_clearField(2);

  /// Adds these aliases to the ones each emoji has (16 in total at most;
  /// what does not fit is left out).
  @$pb.TagNumber(3)
  AliasList get addAliases => $_getN(2);
  @$pb.TagNumber(3)
  set addAliases(AliasList value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAddAliases() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddAliases() => $_clearField(3);
  @$pb.TagNumber(3)
  AliasList ensureAddAliases() => $_ensure(2);

  @$pb.TagNumber(4)
  AliasList get removeAliases => $_getN(3);
  @$pb.TagNumber(4)
  set removeAliases(AliasList value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasRemoveAliases() => $_has(3);
  @$pb.TagNumber(4)
  void clearRemoveAliases() => $_clearField(4);
  @$pb.TagNumber(4)
  AliasList ensureRemoveAliases() => $_ensure(3);

  /// Replaces the aliases of each.
  @$pb.TagNumber(5)
  AliasList get setAliases => $_getN(4);
  @$pb.TagNumber(5)
  set setAliases(AliasList value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSetAliases() => $_has(4);
  @$pb.TagNumber(5)
  void clearSetAliases() => $_clearField(5);
  @$pb.TagNumber(5)
  AliasList ensureSetAliases() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.String get setLicense => $_getSZ(5);
  @$pb.TagNumber(6)
  set setLicense($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSetLicense() => $_has(5);
  @$pb.TagNumber(6)
  void clearSetLicense() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get setSensitive => $_getBF(6);
  @$pb.TagNumber(7)
  set setSensitive($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasSetSensitive() => $_has(6);
  @$pb.TagNumber(7)
  void clearSetSensitive() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get setLocalOnly => $_getBF(7);
  @$pb.TagNumber(8)
  set setLocalOnly($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSetLocalOnly() => $_has(7);
  @$pb.TagNumber(8)
  void clearSetLocalOnly() => $_clearField(8);
}

class BulkUpdateEmojiResponse extends $pb.GeneratedMessage {
  factory BulkUpdateEmojiResponse({
    $core.int? updatedCount,
  }) {
    final result = BulkUpdateEmojiResponse._();
    if (updatedCount != null) result.updatedCount = updatedCount;
    return result;
  }

  BulkUpdateEmojiResponse._();

  factory BulkUpdateEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkUpdateEmojiResponse()..mergeFromBuffer(data, registry);
  factory BulkUpdateEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkUpdateEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BulkUpdateEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: BulkUpdateEmojiResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'updatedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkUpdateEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkUpdateEmojiResponse copyWith(
          void Function(BulkUpdateEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as BulkUpdateEmojiResponse))
          as BulkUpdateEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BulkUpdateEmojiResponse() / BulkUpdateEmojiResponse.new instead')
  static BulkUpdateEmojiResponse create() => BulkUpdateEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => BulkUpdateEmojiResponse._();
  @$core.override
  BulkUpdateEmojiResponse createEmptyInstance() => BulkUpdateEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static BulkUpdateEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BulkUpdateEmojiResponse>(
          BulkUpdateEmojiResponse.$_createMessage);
  static BulkUpdateEmojiResponse? _defaultInstance;

  /// Emoji the change was applied to.
  @$pb.TagNumber(1)
  $core.int get updatedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set updatedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUpdatedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearUpdatedCount() => $_clearField(1);
}

class BulkDeleteEmojiRequest extends $pb.GeneratedMessage {
  factory BulkDeleteEmojiRequest({
    $core.Iterable<$core.String>? emojiIds,
  }) {
    final result = BulkDeleteEmojiRequest._();
    if (emojiIds != null) result.emojiIds.addAll(emojiIds);
    return result;
  }

  BulkDeleteEmojiRequest._();

  factory BulkDeleteEmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkDeleteEmojiRequest()..mergeFromBuffer(data, registry);
  factory BulkDeleteEmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkDeleteEmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BulkDeleteEmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: BulkDeleteEmojiRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'emojiIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkDeleteEmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkDeleteEmojiRequest copyWith(
          void Function(BulkDeleteEmojiRequest) updates) =>
      super.copyWith((message) => updates(message as BulkDeleteEmojiRequest))
          as BulkDeleteEmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BulkDeleteEmojiRequest() / BulkDeleteEmojiRequest.new instead')
  static BulkDeleteEmojiRequest create() => BulkDeleteEmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => BulkDeleteEmojiRequest._();
  @$core.override
  BulkDeleteEmojiRequest createEmptyInstance() => BulkDeleteEmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static BulkDeleteEmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BulkDeleteEmojiRequest>(
          BulkDeleteEmojiRequest.$_createMessage);
  static BulkDeleteEmojiRequest? _defaultInstance;

  /// 1-200 emoji IDs.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get emojiIds => $_getList(0);
}

class BulkDeleteEmojiResponse extends $pb.GeneratedMessage {
  factory BulkDeleteEmojiResponse({
    $core.int? deletedCount,
  }) {
    final result = BulkDeleteEmojiResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    return result;
  }

  BulkDeleteEmojiResponse._();

  factory BulkDeleteEmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkDeleteEmojiResponse()..mergeFromBuffer(data, registry);
  factory BulkDeleteEmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BulkDeleteEmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BulkDeleteEmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: BulkDeleteEmojiResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkDeleteEmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BulkDeleteEmojiResponse copyWith(
          void Function(BulkDeleteEmojiResponse) updates) =>
      super.copyWith((message) => updates(message as BulkDeleteEmojiResponse))
          as BulkDeleteEmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BulkDeleteEmojiResponse() / BulkDeleteEmojiResponse.new instead')
  static BulkDeleteEmojiResponse create() => BulkDeleteEmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => BulkDeleteEmojiResponse._();
  @$core.override
  BulkDeleteEmojiResponse createEmptyInstance() => BulkDeleteEmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static BulkDeleteEmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BulkDeleteEmojiResponse>(
          BulkDeleteEmojiResponse.$_createMessage);
  static BulkDeleteEmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);
}

class SetSubmitterTrustedRequest extends $pb.GeneratedMessage {
  factory SetSubmitterTrustedRequest({
    $core.String? userId,
    $core.bool? trusted,
  }) {
    final result = SetSubmitterTrustedRequest._();
    if (userId != null) result.userId = userId;
    if (trusted != null) result.trusted = trusted;
    return result;
  }

  SetSubmitterTrustedRequest._();

  factory SetSubmitterTrustedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSubmitterTrustedRequest()..mergeFromBuffer(data, registry);
  factory SetSubmitterTrustedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSubmitterTrustedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSubmitterTrustedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SetSubmitterTrustedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'trusted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSubmitterTrustedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSubmitterTrustedRequest copyWith(
          void Function(SetSubmitterTrustedRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetSubmitterTrustedRequest))
          as SetSubmitterTrustedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetSubmitterTrustedRequest() / SetSubmitterTrustedRequest.new instead')
  static SetSubmitterTrustedRequest create() => SetSubmitterTrustedRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetSubmitterTrustedRequest._();
  @$core.override
  SetSubmitterTrustedRequest createEmptyInstance() =>
      SetSubmitterTrustedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetSubmitterTrustedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSubmitterTrustedRequest>(
          SetSubmitterTrustedRequest.$_createMessage);
  static SetSubmitterTrustedRequest? _defaultInstance;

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

class SetSubmitterTrustedResponse extends $pb.GeneratedMessage {
  factory SetSubmitterTrustedResponse() => SetSubmitterTrustedResponse._();

  SetSubmitterTrustedResponse._();

  factory SetSubmitterTrustedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSubmitterTrustedResponse()..mergeFromBuffer(data, registry);
  factory SetSubmitterTrustedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSubmitterTrustedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSubmitterTrustedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: SetSubmitterTrustedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSubmitterTrustedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSubmitterTrustedResponse copyWith(
          void Function(SetSubmitterTrustedResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetSubmitterTrustedResponse))
          as SetSubmitterTrustedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetSubmitterTrustedResponse() / SetSubmitterTrustedResponse.new instead')
  static SetSubmitterTrustedResponse create() =>
      SetSubmitterTrustedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetSubmitterTrustedResponse._();
  @$core.override
  SetSubmitterTrustedResponse createEmptyInstance() =>
      SetSubmitterTrustedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetSubmitterTrustedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSubmitterTrustedResponse>(
          SetSubmitterTrustedResponse.$_createMessage);
  static SetSubmitterTrustedResponse? _defaultInstance;
}

/// A user whose emoji skip review.
class TrustedSubmitter extends $pb.GeneratedMessage {
  factory TrustedSubmitter({
    $0.UserSummary? user,
    $1.Timestamp? trustedAt,
    $0.UserSummary? trustedBy,
    $core.int? approvedCount,
  }) {
    final result = TrustedSubmitter._();
    if (user != null) result.user = user;
    if (trustedAt != null) result.trustedAt = trustedAt;
    if (trustedBy != null) result.trustedBy = trustedBy;
    if (approvedCount != null) result.approvedCount = approvedCount;
    return result;
  }

  TrustedSubmitter._();

  factory TrustedSubmitter.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrustedSubmitter()..mergeFromBuffer(data, registry);
  factory TrustedSubmitter.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrustedSubmitter()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TrustedSubmitter',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: TrustedSubmitter.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'trustedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'trustedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'approvedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrustedSubmitter clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrustedSubmitter copyWith(void Function(TrustedSubmitter) updates) =>
      super.copyWith((message) => updates(message as TrustedSubmitter))
          as TrustedSubmitter;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TrustedSubmitter() / TrustedSubmitter.new instead')
  static TrustedSubmitter create() => TrustedSubmitter._();
  static $pb.GeneratedMessage $_createMessage() => TrustedSubmitter._();
  @$core.override
  TrustedSubmitter createEmptyInstance() => TrustedSubmitter._();
  @$core.pragma('dart2js:noInline')
  static TrustedSubmitter getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TrustedSubmitter>(
          TrustedSubmitter.$_createMessage);
  static TrustedSubmitter? _defaultInstance;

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
  $1.Timestamp get trustedAt => $_getN(1);
  @$pb.TagNumber(2)
  set trustedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTrustedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearTrustedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTrustedAt() => $_ensure(1);

  /// The moderator who trusted them. Unset when that account is gone.
  @$pb.TagNumber(3)
  $0.UserSummary get trustedBy => $_getN(2);
  @$pb.TagNumber(3)
  set trustedBy($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTrustedBy() => $_has(2);
  @$pb.TagNumber(3)
  void clearTrustedBy() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureTrustedBy() => $_ensure(2);

  /// Their emoji in the catalogue.
  @$pb.TagNumber(4)
  $core.int get approvedCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set approvedCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasApprovedCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearApprovedCount() => $_clearField(4);
}

class ListTrustedSubmittersRequest extends $pb.GeneratedMessage {
  factory ListTrustedSubmittersRequest({
    $0.PageRequest? page,
  }) {
    final result = ListTrustedSubmittersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListTrustedSubmittersRequest._();

  factory ListTrustedSubmittersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrustedSubmittersRequest()..mergeFromBuffer(data, registry);
  factory ListTrustedSubmittersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrustedSubmittersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrustedSubmittersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListTrustedSubmittersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrustedSubmittersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrustedSubmittersRequest copyWith(
          void Function(ListTrustedSubmittersRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListTrustedSubmittersRequest))
          as ListTrustedSubmittersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrustedSubmittersRequest() / ListTrustedSubmittersRequest.new instead')
  static ListTrustedSubmittersRequest create() =>
      ListTrustedSubmittersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTrustedSubmittersRequest._();
  @$core.override
  ListTrustedSubmittersRequest createEmptyInstance() =>
      ListTrustedSubmittersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTrustedSubmittersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrustedSubmittersRequest>(
          ListTrustedSubmittersRequest.$_createMessage);
  static ListTrustedSubmittersRequest? _defaultInstance;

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

class ListTrustedSubmittersResponse extends $pb.GeneratedMessage {
  factory ListTrustedSubmittersResponse({
    $core.Iterable<TrustedSubmitter>? submitters,
    $0.PageInfo? page,
  }) {
    final result = ListTrustedSubmittersResponse._();
    if (submitters != null) result.submitters.addAll(submitters);
    if (page != null) result.page = page;
    return result;
  }

  ListTrustedSubmittersResponse._();

  factory ListTrustedSubmittersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrustedSubmittersResponse()..mergeFromBuffer(data, registry);
  factory ListTrustedSubmittersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrustedSubmittersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrustedSubmittersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListTrustedSubmittersResponse.$_createMessage)
    ..pPM<TrustedSubmitter>(1, _omitFieldNames ? '' : 'submitters',
        subBuilder: TrustedSubmitter.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrustedSubmittersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrustedSubmittersResponse copyWith(
          void Function(ListTrustedSubmittersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListTrustedSubmittersResponse))
          as ListTrustedSubmittersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrustedSubmittersResponse() / ListTrustedSubmittersResponse.new instead')
  static ListTrustedSubmittersResponse create() =>
      ListTrustedSubmittersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTrustedSubmittersResponse._();
  @$core.override
  ListTrustedSubmittersResponse createEmptyInstance() =>
      ListTrustedSubmittersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTrustedSubmittersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrustedSubmittersResponse>(
          ListTrustedSubmittersResponse.$_createMessage);
  static ListTrustedSubmittersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TrustedSubmitter> get submitters => $_getList(0);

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

class CreateCategoryRequest extends $pb.GeneratedMessage {
  factory CreateCategoryRequest({
    $core.String? name,
  }) {
    final result = CreateCategoryRequest._();
    if (name != null) result.name = name;
    return result;
  }

  CreateCategoryRequest._();

  factory CreateCategoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCategoryRequest()..mergeFromBuffer(data, registry);
  factory CreateCategoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCategoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCategoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CreateCategoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCategoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCategoryRequest copyWith(
          void Function(CreateCategoryRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCategoryRequest))
          as CreateCategoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCategoryRequest() / CreateCategoryRequest.new instead')
  static CreateCategoryRequest create() => CreateCategoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCategoryRequest._();
  @$core.override
  CreateCategoryRequest createEmptyInstance() => CreateCategoryRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCategoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCategoryRequest>(
          CreateCategoryRequest.$_createMessage);
  static CreateCategoryRequest? _defaultInstance;

  /// 1-32 characters. Names differing only in case are the same category.
  /// A `/` may be used to show categories as groups ("Animals/Cats").
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);
}

class CreateCategoryResponse extends $pb.GeneratedMessage {
  factory CreateCategoryResponse({
    $core.Iterable<Category>? categories,
  }) {
    final result = CreateCategoryResponse._();
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  CreateCategoryResponse._();

  factory CreateCategoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCategoryResponse()..mergeFromBuffer(data, registry);
  factory CreateCategoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCategoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCategoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CreateCategoryResponse.$_createMessage)
    ..pPM<Category>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCategoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCategoryResponse copyWith(
          void Function(CreateCategoryResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCategoryResponse))
          as CreateCategoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCategoryResponse() / CreateCategoryResponse.new instead')
  static CreateCategoryResponse create() => CreateCategoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCategoryResponse._();
  @$core.override
  CreateCategoryResponse createEmptyInstance() => CreateCategoryResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCategoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCategoryResponse>(
          CreateCategoryResponse.$_createMessage);
  static CreateCategoryResponse? _defaultInstance;

  /// All categories in display order.
  @$pb.TagNumber(1)
  $pb.PbList<Category> get categories => $_getList(0);
}

class RenameCategoryRequest extends $pb.GeneratedMessage {
  factory RenameCategoryRequest({
    $core.String? name,
    $core.String? newName,
  }) {
    final result = RenameCategoryRequest._();
    if (name != null) result.name = name;
    if (newName != null) result.newName = newName;
    return result;
  }

  RenameCategoryRequest._();

  factory RenameCategoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenameCategoryRequest()..mergeFromBuffer(data, registry);
  factory RenameCategoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenameCategoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RenameCategoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RenameCategoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'newName')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenameCategoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenameCategoryRequest copyWith(
          void Function(RenameCategoryRequest) updates) =>
      super.copyWith((message) => updates(message as RenameCategoryRequest))
          as RenameCategoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RenameCategoryRequest() / RenameCategoryRequest.new instead')
  static RenameCategoryRequest create() => RenameCategoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => RenameCategoryRequest._();
  @$core.override
  RenameCategoryRequest createEmptyInstance() => RenameCategoryRequest._();
  @$core.pragma('dart2js:noInline')
  static RenameCategoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RenameCategoryRequest>(
          RenameCategoryRequest.$_createMessage);
  static RenameCategoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get newName => $_getSZ(1);
  @$pb.TagNumber(2)
  set newName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewName() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewName() => $_clearField(2);
}

class RenameCategoryResponse extends $pb.GeneratedMessage {
  factory RenameCategoryResponse({
    $core.Iterable<Category>? categories,
  }) {
    final result = RenameCategoryResponse._();
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  RenameCategoryResponse._();

  factory RenameCategoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenameCategoryResponse()..mergeFromBuffer(data, registry);
  factory RenameCategoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenameCategoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RenameCategoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: RenameCategoryResponse.$_createMessage)
    ..pPM<Category>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenameCategoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenameCategoryResponse copyWith(
          void Function(RenameCategoryResponse) updates) =>
      super.copyWith((message) => updates(message as RenameCategoryResponse))
          as RenameCategoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RenameCategoryResponse() / RenameCategoryResponse.new instead')
  static RenameCategoryResponse create() => RenameCategoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => RenameCategoryResponse._();
  @$core.override
  RenameCategoryResponse createEmptyInstance() => RenameCategoryResponse._();
  @$core.pragma('dart2js:noInline')
  static RenameCategoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RenameCategoryResponse>(
          RenameCategoryResponse.$_createMessage);
  static RenameCategoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Category> get categories => $_getList(0);
}

class ReorderCategoriesRequest extends $pb.GeneratedMessage {
  factory ReorderCategoriesRequest({
    $core.Iterable<$core.String>? names,
  }) {
    final result = ReorderCategoriesRequest._();
    if (names != null) result.names.addAll(names);
    return result;
  }

  ReorderCategoriesRequest._();

  factory ReorderCategoriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCategoriesRequest()..mergeFromBuffer(data, registry);
  factory ReorderCategoriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCategoriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderCategoriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ReorderCategoriesRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'names')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCategoriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCategoriesRequest copyWith(
          void Function(ReorderCategoriesRequest) updates) =>
      super.copyWith((message) => updates(message as ReorderCategoriesRequest))
          as ReorderCategoriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderCategoriesRequest() / ReorderCategoriesRequest.new instead')
  static ReorderCategoriesRequest create() => ReorderCategoriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReorderCategoriesRequest._();
  @$core.override
  ReorderCategoriesRequest createEmptyInstance() =>
      ReorderCategoriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderCategoriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderCategoriesRequest>(
          ReorderCategoriesRequest.$_createMessage);
  static ReorderCategoriesRequest? _defaultInstance;

  /// Every category name, in the order to show them.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get names => $_getList(0);
}

class ReorderCategoriesResponse extends $pb.GeneratedMessage {
  factory ReorderCategoriesResponse({
    $core.Iterable<Category>? categories,
  }) {
    final result = ReorderCategoriesResponse._();
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  ReorderCategoriesResponse._();

  factory ReorderCategoriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCategoriesResponse()..mergeFromBuffer(data, registry);
  factory ReorderCategoriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderCategoriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderCategoriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ReorderCategoriesResponse.$_createMessage)
    ..pPM<Category>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCategoriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderCategoriesResponse copyWith(
          void Function(ReorderCategoriesResponse) updates) =>
      super.copyWith((message) => updates(message as ReorderCategoriesResponse))
          as ReorderCategoriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderCategoriesResponse() / ReorderCategoriesResponse.new instead')
  static ReorderCategoriesResponse create() => ReorderCategoriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderCategoriesResponse._();
  @$core.override
  ReorderCategoriesResponse createEmptyInstance() =>
      ReorderCategoriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderCategoriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderCategoriesResponse>(
          ReorderCategoriesResponse.$_createMessage);
  static ReorderCategoriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Category> get categories => $_getList(0);
}

class DeleteCategoryRequest extends $pb.GeneratedMessage {
  factory DeleteCategoryRequest({
    $core.String? name,
    $core.String? moveTo,
  }) {
    final result = DeleteCategoryRequest._();
    if (name != null) result.name = name;
    if (moveTo != null) result.moveTo = moveTo;
    return result;
  }

  DeleteCategoryRequest._();

  factory DeleteCategoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCategoryRequest()..mergeFromBuffer(data, registry);
  factory DeleteCategoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCategoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCategoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DeleteCategoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'moveTo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCategoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCategoryRequest copyWith(
          void Function(DeleteCategoryRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCategoryRequest))
          as DeleteCategoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCategoryRequest() / DeleteCategoryRequest.new instead')
  static DeleteCategoryRequest create() => DeleteCategoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCategoryRequest._();
  @$core.override
  DeleteCategoryRequest createEmptyInstance() => DeleteCategoryRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCategoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCategoryRequest>(
          DeleteCategoryRequest.$_createMessage);
  static DeleteCategoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// The category its emoji move to; empty leaves them without one.
  @$pb.TagNumber(2)
  $core.String get moveTo => $_getSZ(1);
  @$pb.TagNumber(2)
  set moveTo($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMoveTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearMoveTo() => $_clearField(2);
}

class DeleteCategoryResponse extends $pb.GeneratedMessage {
  factory DeleteCategoryResponse({
    $core.Iterable<Category>? categories,
  }) {
    final result = DeleteCategoryResponse._();
    if (categories != null) result.categories.addAll(categories);
    return result;
  }

  DeleteCategoryResponse._();

  factory DeleteCategoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCategoryResponse()..mergeFromBuffer(data, registry);
  factory DeleteCategoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCategoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCategoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: DeleteCategoryResponse.$_createMessage)
    ..pPM<Category>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: Category.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCategoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCategoryResponse copyWith(
          void Function(DeleteCategoryResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCategoryResponse))
          as DeleteCategoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCategoryResponse() / DeleteCategoryResponse.new instead')
  static DeleteCategoryResponse create() => DeleteCategoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCategoryResponse._();
  @$core.override
  DeleteCategoryResponse createEmptyInstance() => DeleteCategoryResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCategoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCategoryResponse>(
          DeleteCategoryResponse.$_createMessage);
  static DeleteCategoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Category> get categories => $_getList(0);
}

/// One entry of an imported pack.
class ImportEntry extends $pb.GeneratedMessage {
  factory ImportEntry({
    $core.String? sourceName,
    $core.String? fileName,
    ImportEntryStatus? status,
    $core.String? name,
    $core.String? reason,
    $core.String? emojiId,
  }) {
    final result = ImportEntry._();
    if (sourceName != null) result.sourceName = sourceName;
    if (fileName != null) result.fileName = fileName;
    if (status != null) result.status = status;
    if (name != null) result.name = name;
    if (reason != null) result.reason = reason;
    if (emojiId != null) result.emojiId = emojiId;
    return result;
  }

  ImportEntry._();

  factory ImportEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ImportEntry()..mergeFromBuffer(data, registry);
  factory ImportEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ImportEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ImportEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ImportEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sourceName')
    ..aOS(2, _omitFieldNames ? '' : 'fileName')
    ..aE<ImportEntryStatus>(3, _omitFieldNames ? '' : 'status',
        enumValues: ImportEntryStatus.values)
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..aOS(5, _omitFieldNames ? '' : 'reason')
    ..aOS(6, _omitFieldNames ? '' : 'emojiId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ImportEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ImportEntry copyWith(void Function(ImportEntry) updates) =>
      super.copyWith((message) => updates(message as ImportEntry))
          as ImportEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ImportEntry() / ImportEntry.new instead')
  static ImportEntry create() => ImportEntry._();
  static $pb.GeneratedMessage $_createMessage() => ImportEntry._();
  @$core.override
  ImportEntry createEmptyInstance() => ImportEntry._();
  @$core.pragma('dart2js:noInline')
  static ImportEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ImportEntry>(
          ImportEntry.$_createMessage);
  static ImportEntry? _defaultInstance;

  /// The name in the pack's `meta.json`.
  @$pb.TagNumber(1)
  $core.String get sourceName => $_getSZ(0);
  @$pb.TagNumber(1)
  set sourceName($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSourceName() => $_has(0);
  @$pb.TagNumber(1)
  void clearSourceName() => $_clearField(1);

  /// The image file the pack names for it.
  @$pb.TagNumber(2)
  $core.String get fileName => $_getSZ(1);
  @$pb.TagNumber(2)
  set fileName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFileName() => $_has(1);
  @$pb.TagNumber(2)
  void clearFileName() => $_clearField(2);

  @$pb.TagNumber(3)
  ImportEntryStatus get status => $_getN(2);
  @$pb.TagNumber(3)
  set status(ImportEntryStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStatus() => $_has(2);
  @$pb.TagNumber(3)
  void clearStatus() => $_clearField(3);

  /// The name it has (or would have had) here: lowercase, with characters
  /// outside `a-z0-9_` replaced, possibly numbered. Empty when no valid name
  /// could be made.
  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);

  /// For SKIPPED and FAILED entries: NAME_TAKEN, NAME_INVALID,
  /// DUPLICATE_NAME (the pack has the name twice), NOT_DOWNLOADED (the
  /// pack says it has no file for it), FILE_NAME_INVALID, FILE_MISSING,
  /// FILE_UNREADABLE, IMAGE_TOO_LARGE, IMAGE_TOO_SMALL,
  /// UNSUPPORTED_CONTENT, PROCESSING_FAILED or another media processing
  /// error, PROCESSING_TIMEOUT.
  @$pb.TagNumber(5)
  $core.String get reason => $_getSZ(4);
  @$pb.TagNumber(5)
  set reason($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReason() => $_has(4);
  @$pb.TagNumber(5)
  void clearReason() => $_clearField(5);

  /// The emoji, for IMPORTED and RENAMED entries.
  @$pb.TagNumber(6)
  $core.String get emojiId => $_getSZ(5);
  @$pb.TagNumber(6)
  set emojiId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasEmojiId() => $_has(5);
  @$pb.TagNumber(6)
  void clearEmojiId() => $_clearField(6);
}

/// An import of an emoji pack.
class Import extends $pb.GeneratedMessage {
  factory Import({
    $core.String? id,
    ImportStatus? status,
    ImportConflictPolicy? onConflict,
    $core.String? category,
    $core.String? sourceHost,
    $core.int? totalCount,
    $core.int? importedCount,
    $core.int? skippedCount,
    $core.int? failedCount,
    $core.String? error,
    $0.UserSummary? requestedBy,
    $1.Timestamp? createdAt,
    $1.Timestamp? completedAt,
  }) {
    final result = Import._();
    if (id != null) result.id = id;
    if (status != null) result.status = status;
    if (onConflict != null) result.onConflict = onConflict;
    if (category != null) result.category = category;
    if (sourceHost != null) result.sourceHost = sourceHost;
    if (totalCount != null) result.totalCount = totalCount;
    if (importedCount != null) result.importedCount = importedCount;
    if (skippedCount != null) result.skippedCount = skippedCount;
    if (failedCount != null) result.failedCount = failedCount;
    if (error != null) result.error = error;
    if (requestedBy != null) result.requestedBy = requestedBy;
    if (createdAt != null) result.createdAt = createdAt;
    if (completedAt != null) result.completedAt = completedAt;
    return result;
  }

  Import._();

  factory Import.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Import()..mergeFromBuffer(data, registry);
  factory Import.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Import()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Import',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: Import.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ImportStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: ImportStatus.values)
    ..aE<ImportConflictPolicy>(3, _omitFieldNames ? '' : 'onConflict',
        enumValues: ImportConflictPolicy.values)
    ..aOS(4, _omitFieldNames ? '' : 'category')
    ..aOS(5, _omitFieldNames ? '' : 'sourceHost')
    ..aI(6, _omitFieldNames ? '' : 'totalCount')
    ..aI(7, _omitFieldNames ? '' : 'importedCount')
    ..aI(8, _omitFieldNames ? '' : 'skippedCount')
    ..aI(9, _omitFieldNames ? '' : 'failedCount')
    ..aOS(10, _omitFieldNames ? '' : 'error')
    ..aOM<$0.UserSummary>(11, _omitFieldNames ? '' : 'requestedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'completedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Import clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Import copyWith(void Function(Import) updates) =>
      super.copyWith((message) => updates(message as Import)) as Import;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Import() / Import.new instead')
  static Import create() => Import._();
  static $pb.GeneratedMessage $_createMessage() => Import._();
  @$core.override
  Import createEmptyInstance() => Import._();
  @$core.pragma('dart2js:noInline')
  static Import getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Import>(Import.$_createMessage);
  static Import? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ImportStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(ImportStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  ImportConflictPolicy get onConflict => $_getN(2);
  @$pb.TagNumber(3)
  set onConflict(ImportConflictPolicy value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasOnConflict() => $_has(2);
  @$pb.TagNumber(3)
  void clearOnConflict() => $_clearField(3);

  /// The category every entry was put in; empty when the pack's own
  /// categories were used.
  @$pb.TagNumber(4)
  $core.String get category => $_getSZ(3);
  @$pb.TagNumber(4)
  set category($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);

  /// The `host` the pack says it was exported from.
  @$pb.TagNumber(5)
  $core.String get sourceHost => $_getSZ(4);
  @$pb.TagNumber(5)
  set sourceHost($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSourceHost() => $_has(4);
  @$pb.TagNumber(5)
  void clearSourceHost() => $_clearField(5);

  /// Entries in the pack.
  @$pb.TagNumber(6)
  $core.int get totalCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set totalCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTotalCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearTotalCount() => $_clearField(6);

  /// Entries now in the catalogue (IMPORTED and RENAMED).
  @$pb.TagNumber(7)
  $core.int get importedCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set importedCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasImportedCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearImportedCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get skippedCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set skippedCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSkippedCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearSkippedCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.int get failedCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set failedCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasFailedCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearFailedCount() => $_clearField(9);

  /// Why the whole import failed: ARCHIVE_INVALID, ARCHIVE_TOO_LARGE,
  /// META_MISSING, META_INVALID, TOO_MANY_ENTRIES or INTERNAL.
  @$pb.TagNumber(10)
  $core.String get error => $_getSZ(9);
  @$pb.TagNumber(10)
  set error($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasError() => $_has(9);
  @$pb.TagNumber(10)
  void clearError() => $_clearField(10);

  /// Unset when that account is gone.
  @$pb.TagNumber(11)
  $0.UserSummary get requestedBy => $_getN(10);
  @$pb.TagNumber(11)
  set requestedBy($0.UserSummary value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasRequestedBy() => $_has(10);
  @$pb.TagNumber(11)
  void clearRequestedBy() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.UserSummary ensureRequestedBy() => $_ensure(10);

  @$pb.TagNumber(12)
  $1.Timestamp get createdAt => $_getN(11);
  @$pb.TagNumber(12)
  set createdAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasCreatedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearCreatedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureCreatedAt() => $_ensure(11);

  /// When the last entry got its outcome.
  @$pb.TagNumber(13)
  $1.Timestamp get completedAt => $_getN(12);
  @$pb.TagNumber(13)
  set completedAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasCompletedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearCompletedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureCompletedAt() => $_ensure(12);
}

class StartImportRequest extends $pb.GeneratedMessage {
  factory StartImportRequest({
    $core.String? assetId,
    ImportConflictPolicy? onConflict,
    $core.String? category,
  }) {
    final result = StartImportRequest._();
    if (assetId != null) result.assetId = assetId;
    if (onConflict != null) result.onConflict = onConflict;
    if (category != null) result.category = category;
    return result;
  }

  StartImportRequest._();

  factory StartImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportRequest()..mergeFromBuffer(data, registry);
  factory StartImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartImportRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: StartImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aE<ImportConflictPolicy>(2, _omitFieldNames ? '' : 'onConflict',
        enumValues: ImportConflictPolicy.values)
    ..aOS(3, _omitFieldNames ? '' : 'category')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportRequest copyWith(void Function(StartImportRequest) updates) =>
      super.copyWith((message) => updates(message as StartImportRequest))
          as StartImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartImportRequest() / StartImportRequest.new instead')
  static StartImportRequest create() => StartImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartImportRequest._();
  @$core.override
  StartImportRequest createEmptyInstance() => StartImportRequest._();
  @$core.pragma('dart2js:noInline')
  static StartImportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartImportRequest>(
          StartImportRequest.$_createMessage);
  static StartImportRequest? _defaultInstance;

  /// A READY upload with `ASSET_PURPOSE_CHAT_FILE` owned by the caller.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  ImportConflictPolicy get onConflict => $_getN(1);
  @$pb.TagNumber(2)
  set onConflict(ImportConflictPolicy value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOnConflict() => $_has(1);
  @$pb.TagNumber(2)
  void clearOnConflict() => $_clearField(2);

  /// Puts every entry into this category (created if it does not exist)
  /// instead of the categories the pack names (which are created as needed).
  @$pb.TagNumber(3)
  $core.String get category => $_getSZ(2);
  @$pb.TagNumber(3)
  set category($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);
}

class StartImportResponse extends $pb.GeneratedMessage {
  factory StartImportResponse({
    Import? import,
  }) {
    final result = StartImportResponse._();
    if (import != null) result.import = import;
    return result;
  }

  StartImportResponse._();

  factory StartImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportResponse()..mergeFromBuffer(data, registry);
  factory StartImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartImportResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: StartImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportResponse copyWith(void Function(StartImportResponse) updates) =>
      super.copyWith((message) => updates(message as StartImportResponse))
          as StartImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use StartImportResponse() / StartImportResponse.new instead')
  static StartImportResponse create() => StartImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartImportResponse._();
  @$core.override
  StartImportResponse createEmptyInstance() => StartImportResponse._();
  @$core.pragma('dart2js:noInline')
  static StartImportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartImportResponse>(
          StartImportResponse.$_createMessage);
  static StartImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

class GetImportRequest extends $pb.GeneratedMessage {
  factory GetImportRequest({
    $core.String? importId,
    $0.PageRequest? page,
  }) {
    final result = GetImportRequest._();
    if (importId != null) result.importId = importId;
    if (page != null) result.page = page;
    return result;
  }

  GetImportRequest._();

  factory GetImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportRequest()..mergeFromBuffer(data, registry);
  factory GetImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetImportRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'importId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportRequest copyWith(void Function(GetImportRequest) updates) =>
      super.copyWith((message) => updates(message as GetImportRequest))
          as GetImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetImportRequest() / GetImportRequest.new instead')
  static GetImportRequest create() => GetImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetImportRequest._();
  @$core.override
  GetImportRequest createEmptyInstance() => GetImportRequest._();
  @$core.pragma('dart2js:noInline')
  static GetImportRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetImportRequest>(
          GetImportRequest.$_createMessage);
  static GetImportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get importId => $_getSZ(0);
  @$pb.TagNumber(1)
  set importId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearImportId() => $_clearField(1);

  /// Entries per page: 100 by default, 500 at most.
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

class GetImportResponse extends $pb.GeneratedMessage {
  factory GetImportResponse({
    Import? import,
    $core.Iterable<ImportEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetImportResponse._();
    if (import != null) result.import = import;
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetImportResponse._();

  factory GetImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportResponse()..mergeFromBuffer(data, registry);
  factory GetImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetImportResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..pPM<ImportEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: ImportEntry.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportResponse copyWith(void Function(GetImportResponse) updates) =>
      super.copyWith((message) => updates(message as GetImportResponse))
          as GetImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetImportResponse() / GetImportResponse.new instead')
  static GetImportResponse create() => GetImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetImportResponse._();
  @$core.override
  GetImportResponse createEmptyInstance() => GetImportResponse._();
  @$core.pragma('dart2js:noInline')
  static GetImportResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetImportResponse>(
          GetImportResponse.$_createMessage);
  static GetImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<ImportEntry> get entries => $_getList(1);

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

class ListImportsRequest extends $pb.GeneratedMessage {
  factory ListImportsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListImportsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListImportsRequest._();

  factory ListImportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsRequest()..mergeFromBuffer(data, registry);
  factory ListImportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListImportsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListImportsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsRequest copyWith(void Function(ListImportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListImportsRequest))
          as ListImportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListImportsRequest() / ListImportsRequest.new instead')
  static ListImportsRequest create() => ListImportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListImportsRequest._();
  @$core.override
  ListImportsRequest createEmptyInstance() => ListImportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListImportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListImportsRequest>(
          ListImportsRequest.$_createMessage);
  static ListImportsRequest? _defaultInstance;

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

class ListImportsResponse extends $pb.GeneratedMessage {
  factory ListImportsResponse({
    $core.Iterable<Import>? imports,
    $0.PageInfo? page,
  }) {
    final result = ListImportsResponse._();
    if (imports != null) result.imports.addAll(imports);
    if (page != null) result.page = page;
    return result;
  }

  ListImportsResponse._();

  factory ListImportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsResponse()..mergeFromBuffer(data, registry);
  factory ListImportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListImportsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListImportsResponse.$_createMessage)
    ..pPM<Import>(1, _omitFieldNames ? '' : 'imports',
        subBuilder: Import.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsResponse copyWith(void Function(ListImportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListImportsResponse))
          as ListImportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListImportsResponse() / ListImportsResponse.new instead')
  static ListImportsResponse create() => ListImportsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListImportsResponse._();
  @$core.override
  ListImportsResponse createEmptyInstance() => ListImportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListImportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListImportsResponse>(
          ListImportsResponse.$_createMessage);
  static ListImportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Import> get imports => $_getList(0);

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

/// An export of the catalogue as a ZIP.
class Export extends $pb.GeneratedMessage {
  factory Export({
    $core.String? id,
    ExportStatus? status,
    $core.bool? byCategory,
    $core.String? category,
    $core.int? emojiCount,
    $fixnum.Int64? sizeBytes,
    $core.String? downloadUrl,
    $core.String? error,
    $0.UserSummary? requestedBy,
    $1.Timestamp? createdAt,
    $1.Timestamp? completedAt,
    $1.Timestamp? expiresAt,
  }) {
    final result = Export._();
    if (id != null) result.id = id;
    if (status != null) result.status = status;
    if (byCategory != null) result.byCategory = byCategory;
    if (category != null) result.category = category;
    if (emojiCount != null) result.emojiCount = emojiCount;
    if (sizeBytes != null) result.sizeBytes = sizeBytes;
    if (downloadUrl != null) result.downloadUrl = downloadUrl;
    if (error != null) result.error = error;
    if (requestedBy != null) result.requestedBy = requestedBy;
    if (createdAt != null) result.createdAt = createdAt;
    if (completedAt != null) result.completedAt = completedAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  Export._();

  factory Export.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Export()..mergeFromBuffer(data, registry);
  factory Export.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Export()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Export',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: Export.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ExportStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: ExportStatus.values)
    ..aOB(3, _omitFieldNames ? '' : 'byCategory')
    ..aOS(4, _omitFieldNames ? '' : 'category')
    ..aI(5, _omitFieldNames ? '' : 'emojiCount')
    ..aInt64(6, _omitFieldNames ? '' : 'sizeBytes')
    ..aOS(7, _omitFieldNames ? '' : 'downloadUrl')
    ..aOS(8, _omitFieldNames ? '' : 'error')
    ..aOM<$0.UserSummary>(9, _omitFieldNames ? '' : 'requestedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'completedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Export clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Export copyWith(void Function(Export) updates) =>
      super.copyWith((message) => updates(message as Export)) as Export;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Export() / Export.new instead')
  static Export create() => Export._();
  static $pb.GeneratedMessage $_createMessage() => Export._();
  @$core.override
  Export createEmptyInstance() => Export._();
  @$core.pragma('dart2js:noInline')
  static Export getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Export>(Export.$_createMessage);
  static Export? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ExportStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(ExportStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  /// True when only one category was exported; `category` names it (empty =
  /// the emoji without a category).
  @$pb.TagNumber(3)
  $core.bool get byCategory => $_getBF(2);
  @$pb.TagNumber(3)
  set byCategory($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasByCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearByCategory() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get category => $_getSZ(3);
  @$pb.TagNumber(4)
  set category($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);

  /// Emoji in the file.
  @$pb.TagNumber(5)
  $core.int get emojiCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set emojiCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmojiCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmojiCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get sizeBytes => $_getI64(5);
  @$pb.TagNumber(6)
  set sizeBytes($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSizeBytes() => $_has(5);
  @$pb.TagNumber(6)
  void clearSizeBytes() => $_clearField(6);

  /// A link to the file, valid for one hour from this response. Only while READY.
  @$pb.TagNumber(7)
  $core.String get downloadUrl => $_getSZ(6);
  @$pb.TagNumber(7)
  set downloadUrl($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDownloadUrl() => $_has(6);
  @$pb.TagNumber(7)
  void clearDownloadUrl() => $_clearField(7);

  /// INTERNAL when the export failed.
  @$pb.TagNumber(8)
  $core.String get error => $_getSZ(7);
  @$pb.TagNumber(8)
  set error($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasError() => $_has(7);
  @$pb.TagNumber(8)
  void clearError() => $_clearField(8);

  /// Unset when that account is gone.
  @$pb.TagNumber(9)
  $0.UserSummary get requestedBy => $_getN(8);
  @$pb.TagNumber(9)
  set requestedBy($0.UserSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasRequestedBy() => $_has(8);
  @$pb.TagNumber(9)
  void clearRequestedBy() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.UserSummary ensureRequestedBy() => $_ensure(8);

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
  $1.Timestamp get completedAt => $_getN(10);
  @$pb.TagNumber(11)
  set completedAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCompletedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCompletedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureCompletedAt() => $_ensure(10);

  /// When the file is deleted.
  @$pb.TagNumber(12)
  $1.Timestamp get expiresAt => $_getN(11);
  @$pb.TagNumber(12)
  set expiresAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasExpiresAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearExpiresAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureExpiresAt() => $_ensure(11);
}

class StartExportRequest extends $pb.GeneratedMessage {
  factory StartExportRequest({
    $core.String? category,
  }) {
    final result = StartExportRequest._();
    if (category != null) result.category = category;
    return result;
  }

  StartExportRequest._();

  factory StartExportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartExportRequest()..mergeFromBuffer(data, registry);
  factory StartExportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartExportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartExportRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: StartExportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'category')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartExportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartExportRequest copyWith(void Function(StartExportRequest) updates) =>
      super.copyWith((message) => updates(message as StartExportRequest))
          as StartExportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartExportRequest() / StartExportRequest.new instead')
  static StartExportRequest create() => StartExportRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartExportRequest._();
  @$core.override
  StartExportRequest createEmptyInstance() => StartExportRequest._();
  @$core.pragma('dart2js:noInline')
  static StartExportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartExportRequest>(
          StartExportRequest.$_createMessage);
  static StartExportRequest? _defaultInstance;

  /// Only this category; the empty string means emoji without one. Unset
  /// exports the whole catalogue.
  @$pb.TagNumber(1)
  $core.String get category => $_getSZ(0);
  @$pb.TagNumber(1)
  set category($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);
}

class StartExportResponse extends $pb.GeneratedMessage {
  factory StartExportResponse({
    Export? export,
  }) {
    final result = StartExportResponse._();
    if (export != null) result.export = export;
    return result;
  }

  StartExportResponse._();

  factory StartExportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartExportResponse()..mergeFromBuffer(data, registry);
  factory StartExportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartExportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartExportResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: StartExportResponse.$_createMessage)
    ..aOM<Export>(1, _omitFieldNames ? '' : 'export',
        subBuilder: Export.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartExportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartExportResponse copyWith(void Function(StartExportResponse) updates) =>
      super.copyWith((message) => updates(message as StartExportResponse))
          as StartExportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use StartExportResponse() / StartExportResponse.new instead')
  static StartExportResponse create() => StartExportResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartExportResponse._();
  @$core.override
  StartExportResponse createEmptyInstance() => StartExportResponse._();
  @$core.pragma('dart2js:noInline')
  static StartExportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartExportResponse>(
          StartExportResponse.$_createMessage);
  static StartExportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Export get export => $_getN(0);
  @$pb.TagNumber(1)
  set export(Export value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExport() => $_has(0);
  @$pb.TagNumber(1)
  void clearExport() => $_clearField(1);
  @$pb.TagNumber(1)
  Export ensureExport() => $_ensure(0);
}

class GetExportRequest extends $pb.GeneratedMessage {
  factory GetExportRequest({
    $core.String? exportId,
  }) {
    final result = GetExportRequest._();
    if (exportId != null) result.exportId = exportId;
    return result;
  }

  GetExportRequest._();

  factory GetExportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExportRequest()..mergeFromBuffer(data, registry);
  factory GetExportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetExportRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetExportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'exportId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExportRequest copyWith(void Function(GetExportRequest) updates) =>
      super.copyWith((message) => updates(message as GetExportRequest))
          as GetExportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetExportRequest() / GetExportRequest.new instead')
  static GetExportRequest create() => GetExportRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetExportRequest._();
  @$core.override
  GetExportRequest createEmptyInstance() => GetExportRequest._();
  @$core.pragma('dart2js:noInline')
  static GetExportRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetExportRequest>(
          GetExportRequest.$_createMessage);
  static GetExportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get exportId => $_getSZ(0);
  @$pb.TagNumber(1)
  set exportId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearExportId() => $_clearField(1);
}

class GetExportResponse extends $pb.GeneratedMessage {
  factory GetExportResponse({
    Export? export,
  }) {
    final result = GetExportResponse._();
    if (export != null) result.export = export;
    return result;
  }

  GetExportResponse._();

  factory GetExportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExportResponse()..mergeFromBuffer(data, registry);
  factory GetExportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetExportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetExportResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: GetExportResponse.$_createMessage)
    ..aOM<Export>(1, _omitFieldNames ? '' : 'export',
        subBuilder: Export.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetExportResponse copyWith(void Function(GetExportResponse) updates) =>
      super.copyWith((message) => updates(message as GetExportResponse))
          as GetExportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetExportResponse() / GetExportResponse.new instead')
  static GetExportResponse create() => GetExportResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetExportResponse._();
  @$core.override
  GetExportResponse createEmptyInstance() => GetExportResponse._();
  @$core.pragma('dart2js:noInline')
  static GetExportResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetExportResponse>(
          GetExportResponse.$_createMessage);
  static GetExportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Export get export => $_getN(0);
  @$pb.TagNumber(1)
  set export(Export value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasExport() => $_has(0);
  @$pb.TagNumber(1)
  void clearExport() => $_clearField(1);
  @$pb.TagNumber(1)
  Export ensureExport() => $_ensure(0);
}

class ListExportsRequest extends $pb.GeneratedMessage {
  factory ListExportsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListExportsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListExportsRequest._();

  factory ListExportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExportsRequest()..mergeFromBuffer(data, registry);
  factory ListExportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExportsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListExportsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExportsRequest copyWith(void Function(ListExportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListExportsRequest))
          as ListExportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListExportsRequest() / ListExportsRequest.new instead')
  static ListExportsRequest create() => ListExportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListExportsRequest._();
  @$core.override
  ListExportsRequest createEmptyInstance() => ListExportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListExportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListExportsRequest>(
          ListExportsRequest.$_createMessage);
  static ListExportsRequest? _defaultInstance;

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

class ListExportsResponse extends $pb.GeneratedMessage {
  factory ListExportsResponse({
    $core.Iterable<Export>? exports,
    $0.PageInfo? page,
  }) {
    final result = ListExportsResponse._();
    if (exports != null) result.exports.addAll(exports);
    if (page != null) result.page = page;
    return result;
  }

  ListExportsResponse._();

  factory ListExportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExportsResponse()..mergeFromBuffer(data, registry);
  factory ListExportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListExportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListExportsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: ListExportsResponse.$_createMessage)
    ..pPM<Export>(1, _omitFieldNames ? '' : 'exports',
        subBuilder: Export.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListExportsResponse copyWith(void Function(ListExportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListExportsResponse))
          as ListExportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListExportsResponse() / ListExportsResponse.new instead')
  static ListExportsResponse create() => ListExportsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListExportsResponse._();
  @$core.override
  ListExportsResponse createEmptyInstance() => ListExportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListExportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListExportsResponse>(
          ListExportsResponse.$_createMessage);
  static ListExportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Export> get exports => $_getList(0);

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

/// The catalogue has a newer version: call `GetCatalogChanges`. Bursts of
/// changes are announced together, about once a second.
class CatalogChanged extends $pb.GeneratedMessage {
  factory CatalogChanged({
    $fixnum.Int64? version,
  }) {
    final result = CatalogChanged._();
    if (version != null) result.version = version;
    return result;
  }

  CatalogChanged._();

  factory CatalogChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CatalogChanged()..mergeFromBuffer(data, registry);
  factory CatalogChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CatalogChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CatalogChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: CatalogChanged.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'version')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CatalogChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CatalogChanged copyWith(void Function(CatalogChanged) updates) =>
      super.copyWith((message) => updates(message as CatalogChanged))
          as CatalogChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CatalogChanged() / CatalogChanged.new instead')
  static CatalogChanged create() => CatalogChanged._();
  static $pb.GeneratedMessage $_createMessage() => CatalogChanged._();
  @$core.override
  CatalogChanged createEmptyInstance() => CatalogChanged._();
  @$core.pragma('dart2js:noInline')
  static CatalogChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CatalogChanged>(
          CatalogChanged.$_createMessage);
  static CatalogChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get version => $_getI64(0);
  @$pb.TagNumber(1)
  set version($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);
}

enum EmojiEvent_Event {
  catalogChanged,
  submissionUpdated,
  importUpdated,
  exportUpdated,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
class EmojiEvent extends $pb.GeneratedMessage {
  factory EmojiEvent({
    CatalogChanged? catalogChanged,
    EmojiDetail? submissionUpdated,
    Import? importUpdated,
    Export? exportUpdated,
  }) {
    final result = EmojiEvent._();
    if (catalogChanged != null) result.catalogChanged = catalogChanged;
    if (submissionUpdated != null) result.submissionUpdated = submissionUpdated;
    if (importUpdated != null) result.importUpdated = importUpdated;
    if (exportUpdated != null) result.exportUpdated = exportUpdated;
    return result;
  }

  EmojiEvent._();

  factory EmojiEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiEvent()..mergeFromBuffer(data, registry);
  factory EmojiEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, EmojiEvent_Event> _EmojiEvent_EventByTag = {
    1: EmojiEvent_Event.catalogChanged,
    2: EmojiEvent_Event.submissionUpdated,
    3: EmojiEvent_Event.importUpdated,
    4: EmojiEvent_Event.exportUpdated,
    0: EmojiEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EmojiEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.emoji.v1'),
      createEmptyInstance: EmojiEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOM<CatalogChanged>(1, _omitFieldNames ? '' : 'catalogChanged',
        subBuilder: CatalogChanged.$_createMessage)
    ..aOM<EmojiDetail>(2, _omitFieldNames ? '' : 'submissionUpdated',
        subBuilder: EmojiDetail.$_createMessage)
    ..aOM<Import>(3, _omitFieldNames ? '' : 'importUpdated',
        subBuilder: Import.$_createMessage)
    ..aOM<Export>(4, _omitFieldNames ? '' : 'exportUpdated',
        subBuilder: Export.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiEvent copyWith(void Function(EmojiEvent) updates) =>
      super.copyWith((message) => updates(message as EmojiEvent)) as EmojiEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EmojiEvent() / EmojiEvent.new instead')
  static EmojiEvent create() => EmojiEvent._();
  static $pb.GeneratedMessage $_createMessage() => EmojiEvent._();
  @$core.override
  EmojiEvent createEmptyInstance() => EmojiEvent._();
  @$core.pragma('dart2js:noInline')
  static EmojiEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EmojiEvent>(EmojiEvent.$_createMessage);
  static EmojiEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  EmojiEvent_Event whichEvent() => _EmojiEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// To everyone subscribed to the public topic `emoji:catalog`.
  @$pb.TagNumber(1)
  CatalogChanged get catalogChanged => $_getN(0);
  @$pb.TagNumber(1)
  set catalogChanged(CatalogChanged value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCatalogChanged() => $_has(0);
  @$pb.TagNumber(1)
  void clearCatalogChanged() => $_clearField(1);
  @$pb.TagNumber(1)
  CatalogChanged ensureCatalogChanged() => $_ensure(0);

  /// To the author: a moderator decided on (or changed) one of their emoji.
  @$pb.TagNumber(2)
  EmojiDetail get submissionUpdated => $_getN(1);
  @$pb.TagNumber(2)
  set submissionUpdated(EmojiDetail value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubmissionUpdated() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubmissionUpdated() => $_clearField(2);
  @$pb.TagNumber(2)
  EmojiDetail ensureSubmissionUpdated() => $_ensure(1);

  /// To the moderator who started an import: it progressed or finished.
  @$pb.TagNumber(3)
  Import get importUpdated => $_getN(2);
  @$pb.TagNumber(3)
  set importUpdated(Import value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasImportUpdated() => $_has(2);
  @$pb.TagNumber(3)
  void clearImportUpdated() => $_clearField(3);
  @$pb.TagNumber(3)
  Import ensureImportUpdated() => $_ensure(2);

  /// To the moderator who started an export: it finished or failed.
  @$pb.TagNumber(4)
  Export get exportUpdated => $_getN(3);
  @$pb.TagNumber(4)
  set exportUpdated(Export value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasExportUpdated() => $_has(3);
  @$pb.TagNumber(4)
  void clearExportUpdated() => $_clearField(4);
  @$pb.TagNumber(4)
  Export ensureExportUpdated() => $_ensure(3);
}

/// The catalogue as clients use it, and what each user keeps on top of it
/// (a deck, a recently used list).
class EmojiServiceApi {
  final $pb.RpcClient _client;

  EmojiServiceApi(this._client);

  /// The whole catalogue: every approved emoji (ordered by name), the
  /// categories in display order, and the version to remember. Public.
  /// Errors: RATE_LIMITED.
  $async.Future<GetCatalogResponse> getCatalog(
          $pb.ClientContext? ctx, GetCatalogRequest request) =>
      _client.invoke<GetCatalogResponse>(
          ctx, 'EmojiService', 'GetCatalog', request, GetCatalogResponse());

  /// What changed since a version the client holds. When that version is too
  /// old to be answered with a difference (or unknown to this server) the
  /// response is the whole catalogue and says so with `full`. Public.
  /// Errors: RATE_LIMITED.
  $async.Future<GetCatalogChangesResponse> getCatalogChanges(
          $pb.ClientContext? ctx, GetCatalogChangesRequest request) =>
      _client.invoke<GetCatalogChangesResponse>(ctx, 'EmojiService',
          'GetCatalogChanges', request, GetCatalogChangesResponse());

  /// Finds approved emoji by name, alias and category. Exact matches come
  /// first, then names and aliases starting with the query, then those
  /// containing it; among equals the more popular emoji wins. Matching ignores
  /// case, width and the difference between hiragana and katakana. Without a
  /// query it lists a category. Public. Errors: QUERY_TOO_LONG, RATE_LIMITED.
  $async.Future<SearchEmojiResponse> searchEmoji(
          $pb.ClientContext? ctx, SearchEmojiRequest request) =>
      _client.invoke<SearchEmojiResponse>(
          ctx, 'EmojiService', 'SearchEmoji', request, SearchEmojiResponse());

  /// The emoji the most people used over the last days. A day counts for an
  /// emoji only if at least three different people used it that day, and it
  /// counts those people, not their uses: the list says what the crowd
  /// likes, and never moves with what one person does. Public.
  $async.Future<ListPopularEmojiResponse> listPopularEmoji(
          $pb.ClientContext? ctx, ListPopularEmojiRequest request) =>
      _client.invoke<ListPopularEmojiResponse>(ctx, 'EmojiService',
          'ListPopularEmoji', request, ListPopularEmojiResponse());

  /// The emoji that joined the catalogue last, newest first. Public.
  $async.Future<ListNewestEmojiResponse> listNewestEmoji(
          $pb.ClientContext? ctx, ListNewestEmojiRequest request) =>
      _client.invoke<ListNewestEmojiResponse>(ctx, 'EmojiService',
          'ListNewestEmoji', request, ListNewestEmojiResponse());

  /// One emoji with author, licence and usage. Public for an approved emoji;
  /// an emoji in another state is visible to its author and to moderators.
  /// Errors: EMOJI_NOT_FOUND, RATE_LIMITED.
  $async.Future<GetEmojiResponse> getEmoji(
          $pb.ClientContext? ctx, GetEmojiRequest request) =>
      _client.invoke<GetEmojiResponse>(
          ctx, 'EmojiService', 'GetEmoji', request, GetEmojiResponse());

  /// The categories in display order, with how many approved emoji each holds.
  /// Public.
  $async.Future<ListCategoriesResponse> listCategories(
          $pb.ClientContext? ctx, ListCategoriesRequest request) =>
      _client.invoke<ListCategoriesResponse>(ctx, 'EmojiService',
          'ListCategories', request, ListCategoriesResponse());

  /// The approved emoji credited to one user, newest first. An emoji stays
  /// listed whatever becomes of its author's account, until the account is
  /// deleted and the credit with it. Public. Errors: RATE_LIMITED.
  $async.Future<ListAuthorEmojiResponse> listAuthorEmoji(
          $pb.ClientContext? ctx, ListAuthorEmojiRequest request) =>
      _client.invoke<ListAuthorEmojiResponse>(ctx, 'EmojiService',
          'ListAuthorEmoji', request, ListAuthorEmojiResponse());

  /// The caller's reaction deck: the emoji they pinned, in their order. A
  /// user who never saved one gets the server's default deck.
  $async.Future<GetDeckResponse> getDeck(
          $pb.ClientContext? ctx, GetDeckRequest request) =>
      _client.invoke<GetDeckResponse>(
          ctx, 'EmojiService', 'GetDeck', request, GetDeckResponse());

  /// Replaces the caller's deck. No duplicates; a custom emoji must be in the
  /// catalogue unless it already was in the deck.
  /// Errors: DECK_ITEM_INVALID, EMOJI_NOT_FOUND, RATE_LIMITED.
  $async.Future<SetDeckResponse> setDeck(
          $pb.ClientContext? ctx, SetDeckRequest request) =>
      _client.invoke<SetDeckResponse>(
          ctx, 'EmojiService', 'SetDeck', request, SetDeckResponse());

  /// Forgets the caller's deck: they are back on the default one.
  /// Errors: RATE_LIMITED.
  $async.Future<ResetDeckResponse> resetDeck(
          $pb.ClientContext? ctx, ResetDeckRequest request) =>
      _client.invoke<ResetDeckResponse>(
          ctx, 'EmojiService', 'ResetDeck', request, ResetDeckResponse());

  /// Reports emoji the caller just used (in a message, a reaction, a name),
  /// so they show up under "recently used" and count towards "popular".
  /// Clients collect uses and report them in batches. Items that are no emoji
  /// and custom emoji that are not in the catalogue are ignored.
  /// Errors: RATE_LIMITED.
  $async.Future<RecordUseResponse> recordUse(
          $pb.ClientContext? ctx, RecordUseRequest request) =>
      _client.invoke<RecordUseResponse>(
          ctx, 'EmojiService', 'RecordUse', request, RecordUseResponse());

  /// The emoji the caller used last, most recent first (at most 64 are kept).
  $async.Future<ListRecentEmojiResponse> listRecentEmoji(
          $pb.ClientContext? ctx, ListRecentEmojiRequest request) =>
      _client.invoke<ListRecentEmojiResponse>(ctx, 'EmojiService',
          'ListRecentEmoji', request, ListRecentEmojiResponse());

  /// Empties the caller's recently used list. Errors: RATE_LIMITED.
  $async.Future<ClearRecentEmojiResponse> clearRecentEmoji(
          $pb.ClientContext? ctx, ClearRecentEmojiRequest request) =>
      _client.invoke<ClearRecentEmojiResponse>(ctx, 'EmojiService',
          'ClearRecentEmoji', request, ClearRecentEmojiResponse());
}

/// Submitting emoji and following one's own submissions.
///
/// The picture is a media upload with `ASSET_PURPOSE_CUSTOM_EMOJI` (a still
/// PNG, WebP, JPEG or GIF, or an animated GIF, APNG or WebP) that finished
/// processing; an upload made with `ASSET_PURPOSE_STAMP` is taken too. While an
/// emoji exists it keeps its upload in use.
class EmojiSubmissionServiceApi {
  final $pb.RpcClient _client;

  EmojiSubmissionServiceApi(this._client);

  /// The caller as a submitter: whether their emoji skip review, how many are
  /// waiting, and the limits that apply.
  $async.Future<GetSubmitterProfileResponse> getSubmitterProfile(
          $pb.ClientContext? ctx, GetSubmitterProfileRequest request) =>
      _client.invoke<GetSubmitterProfileResponse>(ctx, 'EmojiSubmissionService',
          'GetSubmitterProfile', request, GetSubmitterProfileResponse());

  /// Whether a name could be submitted right now, for forms that check while
  /// the user types. Errors: RATE_LIMITED.
  $async.Future<CheckNameResponse> checkName(
          $pb.ClientContext? ctx, CheckNameRequest request) =>
      _client.invoke<CheckNameResponse>(ctx, 'EmojiSubmissionService',
          'CheckName', request, CheckNameResponse());

  /// Submits an emoji. It waits for review (PENDING) unless the caller is a
  /// trusted submitter or a moderator, whose emoji are approved at once.
  /// Errors: NAME_INVALID, NAME_RESERVED, NAME_TAKEN, ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY, ASSET_FAILED,
  /// ASSET_NOT_IMAGE, IMAGE_TOO_LARGE, IMAGE_TOO_SMALL,
  /// CATEGORY_NOT_FOUND, ALIASES_INVALID, LICENSE_TOO_LONG,
  /// TOO_MANY_PENDING, RATE_LIMITED.
  $async.Future<SubmitEmojiResponse> submitEmoji(
          $pb.ClientContext? ctx, SubmitEmojiRequest request) =>
      _client.invoke<SubmitEmojiResponse>(ctx, 'EmojiSubmissionService',
          'SubmitEmoji', request, SubmitEmojiResponse());

  /// Changes one of the caller's emoji that is PENDING or REJECTED. A
  /// rejected emoji is submitted again by this (it counts towards the limit
  /// of waiting submissions and must find its name still free).
  /// Errors: EMOJI_NOT_FOUND, EMOJI_NOT_EDITABLE, and everything
  /// `SubmitEmoji` can return.
  $async.Future<UpdateSubmissionResponse> updateSubmission(
          $pb.ClientContext? ctx, UpdateSubmissionRequest request) =>
      _client.invoke<UpdateSubmissionResponse>(ctx, 'EmojiSubmissionService',
          'UpdateSubmission', request, UpdateSubmissionResponse());

  /// Deletes one of the caller's emoji that is PENDING or REJECTED. An
  /// approved emoji belongs to everyone who uses it: ask a moderator.
  /// Errors: EMOJI_NOT_FOUND, EMOJI_NOT_WITHDRAWABLE.
  $async.Future<WithdrawSubmissionResponse> withdrawSubmission(
          $pb.ClientContext? ctx, WithdrawSubmissionRequest request) =>
      _client.invoke<WithdrawSubmissionResponse>(ctx, 'EmojiSubmissionService',
          'WithdrawSubmission', request, WithdrawSubmissionResponse());

  /// The caller's emoji in every state, newest first, with the moderators'
  /// notes.
  $async.Future<ListMySubmissionsResponse> listMySubmissions(
          $pb.ClientContext? ctx, ListMySubmissionsRequest request) =>
      _client.invoke<ListMySubmissionsResponse>(ctx, 'EmojiSubmissionService',
          'ListMySubmissions', request, ListMySubmissionsResponse());
}

/// What moderators do: review, direct edits, categories, trusted submitters,
/// and the import and export of whole sets. Every RPC requires the
/// `moderator` role (FORBIDDEN otherwise; admins hold every role).
///
/// `emoji_id` fields accept an emoji ID or the name of an emoji that is not
/// REJECTED.
///
/// Decisions that tell the author (approve, reject, disable, enable) are
/// limited per emoji, and changes of one user's trusted flag per user
/// (RATE_LIMITED): a moderator's tools must not become a way to flood someone
/// with notifications.
class EmojiAdminServiceApi {
  final $pb.RpcClient _client;

  EmojiAdminServiceApi(this._client);

  /// Emoji waiting for review, oldest submission first, with their history.
  $async.Future<ListReviewQueueResponse> listReviewQueue(
          $pb.ClientContext? ctx, ListReviewQueueRequest request) =>
      _client.invoke<ListReviewQueueResponse>(ctx, 'EmojiAdminService',
          'ListReviewQueue', request, ListReviewQueueResponse());

  /// Puts a PENDING emoji into the catalogue and tells its author. A REJECTED
  /// emoji can be approved too (a moderator changed their mind) if its name is
  /// still free. Errors: EMOJI_NOT_FOUND, EMOJI_NOT_REVIEWABLE,
  /// NAME_TAKEN, RATE_LIMITED.
  $async.Future<ApproveEmojiResponse> approveEmoji(
          $pb.ClientContext? ctx, ApproveEmojiRequest request) =>
      _client.invoke<ApproveEmojiResponse>(ctx, 'EmojiAdminService',
          'ApproveEmoji', request, ApproveEmojiResponse());

  /// Declines a PENDING emoji and tells its author why.
  /// Errors: EMOJI_NOT_FOUND, EMOJI_NOT_REVIEWABLE, REASON_INVALID,
  /// RATE_LIMITED.
  $async.Future<RejectEmojiResponse> rejectEmoji(
          $pb.ClientContext? ctx, RejectEmojiRequest request) =>
      _client.invoke<RejectEmojiResponse>(ctx, 'EmojiAdminService',
          'RejectEmoji', request, RejectEmojiResponse());

  /// Every emoji, in any state, newest first; filtered by state, category,
  /// author and a part of the name or an alias.
  $async.Future<ListEmojiResponse> listEmoji(
          $pb.ClientContext? ctx, ListEmojiRequest request) =>
      _client.invoke<ListEmojiResponse>(
          ctx, 'EmojiAdminService', 'ListEmoji', request, ListEmojiResponse());

  /// Adds an emoji straight to the catalogue, from an upload of the caller.
  /// Reserved names are allowed here. Errors: the validation errors of
  /// `SubmitEmoji` (without NAME_RESERVED and TOO_MANY_PENDING),
  /// USER_NOT_FOUND (the credited author).
  $async.Future<AddEmojiResponse> addEmoji(
          $pb.ClientContext? ctx, AddEmojiRequest request) =>
      _client.invoke<AddEmojiResponse>(
          ctx, 'EmojiAdminService', 'AddEmoji', request, AddEmojiResponse());

  /// Changes an emoji in any state: name, picture, category, aliases,
  /// licence, flags, credited author. Decks and recently used lists follow a
  /// rename. Errors: EMOJI_NOT_FOUND, USER_NOT_FOUND, and the validation
  /// errors of `AddEmoji`.
  $async.Future<UpdateEmojiResponse> updateEmoji(
          $pb.ClientContext? ctx, UpdateEmojiRequest request) =>
      _client.invoke<UpdateEmojiResponse>(ctx, 'EmojiAdminService',
          'UpdateEmoji', request, UpdateEmojiResponse());

  /// Takes an APPROVED emoji out of the catalogue. It keeps its name and can
  /// be enabled again. Errors: EMOJI_NOT_FOUND, EMOJI_NOT_APPROVED,
  /// REASON_INVALID, RATE_LIMITED.
  $async.Future<DisableEmojiResponse> disableEmoji(
          $pb.ClientContext? ctx, DisableEmojiRequest request) =>
      _client.invoke<DisableEmojiResponse>(ctx, 'EmojiAdminService',
          'DisableEmoji', request, DisableEmojiResponse());

  /// Puts a DISABLED emoji back into the catalogue.
  /// Errors: EMOJI_NOT_FOUND, EMOJI_NOT_DISABLED, RATE_LIMITED.
  $async.Future<EnableEmojiResponse> enableEmoji(
          $pb.ClientContext? ctx, EnableEmojiRequest request) =>
      _client.invoke<EnableEmojiResponse>(ctx, 'EmojiAdminService',
          'EnableEmoji', request, EnableEmojiResponse());

  /// Deletes an emoji in any state for good; its name becomes free and its
  /// upload is released. Errors: EMOJI_NOT_FOUND.
  $async.Future<DeleteEmojiResponse> deleteEmoji(
          $pb.ClientContext? ctx, DeleteEmojiRequest request) =>
      _client.invoke<DeleteEmojiResponse>(ctx, 'EmojiAdminService',
          'DeleteEmoji', request, DeleteEmojiResponse());

  /// Applies one change to up to 200 emoji at once. IDs that match no emoji
  /// are skipped. Errors: EMOJI_IDS_INVALID, CHANGE_REQUIRED,
  /// CATEGORY_NOT_FOUND, ALIASES_INVALID, LICENSE_TOO_LONG.
  $async.Future<BulkUpdateEmojiResponse> bulkUpdateEmoji(
          $pb.ClientContext? ctx, BulkUpdateEmojiRequest request) =>
      _client.invoke<BulkUpdateEmojiResponse>(ctx, 'EmojiAdminService',
          'BulkUpdateEmoji', request, BulkUpdateEmojiResponse());

  /// Deletes up to 200 emoji at once. Errors: EMOJI_IDS_INVALID.
  $async.Future<BulkDeleteEmojiResponse> bulkDeleteEmoji(
          $pb.ClientContext? ctx, BulkDeleteEmojiRequest request) =>
      _client.invoke<BulkDeleteEmojiResponse>(ctx, 'EmojiAdminService',
          'BulkDeleteEmoji', request, BulkDeleteEmojiResponse());

  /// Flags a user as a trusted submitter (their emoji are approved without
  /// review) or removes the flag. Errors: USER_NOT_FOUND, RATE_LIMITED.
  $async.Future<SetSubmitterTrustedResponse> setSubmitterTrusted(
          $pb.ClientContext? ctx, SetSubmitterTrustedRequest request) =>
      _client.invoke<SetSubmitterTrustedResponse>(ctx, 'EmojiAdminService',
          'SetSubmitterTrusted', request, SetSubmitterTrustedResponse());

  /// The trusted submitters, most recently trusted first.
  $async.Future<ListTrustedSubmittersResponse> listTrustedSubmitters(
          $pb.ClientContext? ctx, ListTrustedSubmittersRequest request) =>
      _client.invoke<ListTrustedSubmittersResponse>(ctx, 'EmojiAdminService',
          'ListTrustedSubmitters', request, ListTrustedSubmittersResponse());

  /// Adds a category at the end of the list. Errors:
  /// CATEGORY_NAME_INVALID, CATEGORY_EXISTS, TOO_MANY_CATEGORIES.
  $async.Future<CreateCategoryResponse> createCategory(
          $pb.ClientContext? ctx, CreateCategoryRequest request) =>
      _client.invoke<CreateCategoryResponse>(ctx, 'EmojiAdminService',
          'CreateCategory', request, CreateCategoryResponse());

  /// Renames a category; its emoji follow. Errors: CATEGORY_NOT_FOUND,
  /// CATEGORY_NAME_INVALID, CATEGORY_EXISTS.
  $async.Future<RenameCategoryResponse> renameCategory(
          $pb.ClientContext? ctx, RenameCategoryRequest request) =>
      _client.invoke<RenameCategoryResponse>(ctx, 'EmojiAdminService',
          'RenameCategory', request, RenameCategoryResponse());

  /// Sets the display order of all categories. Errors: ORDER_MISMATCH
  /// (the list is not exactly the existing categories).
  $async.Future<ReorderCategoriesResponse> reorderCategories(
          $pb.ClientContext? ctx, ReorderCategoriesRequest request) =>
      _client.invoke<ReorderCategoriesResponse>(ctx, 'EmojiAdminService',
          'ReorderCategories', request, ReorderCategoriesResponse());

  /// Deletes a category. Its emoji move to another category, or lose theirs.
  /// Errors: CATEGORY_NOT_FOUND (also for the category to move to).
  $async.Future<DeleteCategoryResponse> deleteCategory(
          $pb.ClientContext? ctx, DeleteCategoryRequest request) =>
      _client.invoke<DeleteCategoryResponse>(ctx, 'EmojiAdminService',
          'DeleteCategory', request, DeleteCategoryResponse());

  /// Starts importing an emoji pack: a ZIP in Misskey's export format
  /// (`meta.json` with an `emojis` array, next to the image files it names),
  /// uploaded by the caller with `ASSET_PURPOSE_CHAT_FILE`. The import runs
  /// in the background; imported emoji are approved at once. Follow it with
  /// `GetImport` or the `import_updated` realtime event.
  /// Errors: ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_READY,
  /// ASSET_FAILED, ARCHIVE_TOO_LARGE, CATEGORY_NAME_INVALID, RATE_LIMITED.
  $async.Future<StartImportResponse> startImport(
          $pb.ClientContext? ctx, StartImportRequest request) =>
      _client.invoke<StartImportResponse>(ctx, 'EmojiAdminService',
          'StartImport', request, StartImportResponse());

  /// An import with the outcome of each entry of the pack, in pack order.
  /// Errors: IMPORT_NOT_FOUND.
  $async.Future<GetImportResponse> getImport(
          $pb.ClientContext? ctx, GetImportRequest request) =>
      _client.invoke<GetImportResponse>(
          ctx, 'EmojiAdminService', 'GetImport', request, GetImportResponse());

  /// Earlier imports, newest first.
  $async.Future<ListImportsResponse> listImports(
          $pb.ClientContext? ctx, ListImportsRequest request) =>
      _client.invoke<ListImportsResponse>(ctx, 'EmojiAdminService',
          'ListImports', request, ListImportsResponse());

  /// Starts exporting the catalogue, or one category of it, as a ZIP in the
  /// same format. The pictures are the processed renditions (WebP), which
  /// carry none of the metadata an upload may hold. The export runs
  /// in the background; follow it with `GetExport` or the `export_updated`
  /// realtime event. Errors: CATEGORY_NOT_FOUND, RATE_LIMITED.
  $async.Future<StartExportResponse> startExport(
          $pb.ClientContext? ctx, StartExportRequest request) =>
      _client.invoke<StartExportResponse>(ctx, 'EmojiAdminService',
          'StartExport', request, StartExportResponse());

  /// An export; once READY it carries a download link.
  /// Errors: EXPORT_NOT_FOUND.
  $async.Future<GetExportResponse> getExport(
          $pb.ClientContext? ctx, GetExportRequest request) =>
      _client.invoke<GetExportResponse>(
          ctx, 'EmojiAdminService', 'GetExport', request, GetExportResponse());

  /// Earlier exports, newest first.
  $async.Future<ListExportsResponse> listExports(
          $pb.ClientContext? ctx, ListExportsRequest request) =>
      _client.invoke<ListExportsResponse>(ctx, 'EmojiAdminService',
          'ListExports', request, ListExportsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
