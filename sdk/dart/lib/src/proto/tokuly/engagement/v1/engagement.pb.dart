// This is a generated file - do not edit.
//
// Generated from tokuly/engagement/v1/engagement.proto.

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
import 'engagement.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'engagement.pbenum.dart';

/// What this domain knows about a subject: enough for a list row and a link.
/// Clients fetch the full item from the domain that owns it.
class SubjectPreview extends $pb.GeneratedMessage {
  factory SubjectPreview({
    $0.SubjectRef? subject,
    $core.String? title,
    $core.String? path,
    $core.String? imageUrl,
    $core.bool? available,
  }) {
    final result = SubjectPreview._();
    if (subject != null) result.subject = subject;
    if (title != null) result.title = title;
    if (path != null) result.path = path;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (available != null) result.available = available;
    return result;
  }

  SubjectPreview._();

  factory SubjectPreview.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectPreview()..mergeFromBuffer(data, registry);
  factory SubjectPreview.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectPreview()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubjectPreview',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SubjectPreview.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'path')
    ..aOS(4, _omitFieldNames ? '' : 'imageUrl')
    ..aOB(5, _omitFieldNames ? '' : 'available')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectPreview clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectPreview copyWith(void Function(SubjectPreview) updates) =>
      super.copyWith((message) => updates(message as SubjectPreview))
          as SubjectPreview;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubjectPreview() / SubjectPreview.new instead')
  static SubjectPreview create() => SubjectPreview._();
  static $pb.GeneratedMessage $_createMessage() => SubjectPreview._();
  @$core.override
  SubjectPreview createEmptyInstance() => SubjectPreview._();
  @$core.pragma('dart2js:noInline')
  static SubjectPreview getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubjectPreview>(
          SubjectPreview.$_createMessage);
  static SubjectPreview? _defaultInstance;

  /// Always the subject's UUID.
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// Short description, e.g. a video title or the start of a note.
  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// Path of the subject in the web app, e.g. `/watch/dQw4w9WgXcQ`.
  @$pb.TagNumber(3)
  $core.String get path => $_getSZ(2);
  @$pb.TagNumber(3)
  set path($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPath() => $_has(2);
  @$pb.TagNumber(3)
  void clearPath() => $_clearField(3);

  /// Thumbnail; may be empty.
  @$pb.TagNumber(4)
  $core.String get imageUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set imageUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasImageUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearImageUrl() => $_clearField(4);

  /// False when the subject was deleted or the caller may no longer see it.
  /// `title`, `path` and `image_url` are then empty; show "no longer
  /// available" and let the user remove the entry.
  @$pb.TagNumber(5)
  $core.bool get available => $_getBF(4);
  @$pb.TagNumber(5)
  set available($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAvailable() => $_has(4);
  @$pb.TagNumber(5)
  void clearAvailable() => $_clearField(5);
}

/// What the caller has to do with a comment. Unset in realtime events.
class CommentViewerState extends $pb.GeneratedMessage {
  factory CommentViewerState({
    Reaction? reaction,
    $core.bool? isAuthor,
    $core.bool? canEdit,
    $core.bool? canDelete,
    $core.bool? canModerate,
  }) {
    final result = CommentViewerState._();
    if (reaction != null) result.reaction = reaction;
    if (isAuthor != null) result.isAuthor = isAuthor;
    if (canEdit != null) result.canEdit = canEdit;
    if (canDelete != null) result.canDelete = canDelete;
    if (canModerate != null) result.canModerate = canModerate;
    return result;
  }

  CommentViewerState._();

  factory CommentViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentViewerState()..mergeFromBuffer(data, registry);
  factory CommentViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentViewerState',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentViewerState.$_createMessage)
    ..aOM<Reaction>(1, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'isAuthor')
    ..aOB(3, _omitFieldNames ? '' : 'canEdit')
    ..aOB(4, _omitFieldNames ? '' : 'canDelete')
    ..aOB(5, _omitFieldNames ? '' : 'canModerate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentViewerState copyWith(void Function(CommentViewerState) updates) =>
      super.copyWith((message) => updates(message as CommentViewerState))
          as CommentViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentViewerState() / CommentViewerState.new instead')
  static CommentViewerState create() => CommentViewerState._();
  static $pb.GeneratedMessage $_createMessage() => CommentViewerState._();
  @$core.override
  CommentViewerState createEmptyInstance() => CommentViewerState._();
  @$core.pragma('dart2js:noInline')
  static CommentViewerState getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CommentViewerState>(
          CommentViewerState.$_createMessage);
  static CommentViewerState? _defaultInstance;

  /// The caller's like or dislike; unset when they left none.
  @$pb.TagNumber(1)
  Reaction get reaction => $_getN(0);
  @$pb.TagNumber(1)
  set reaction(Reaction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReaction() => $_has(0);
  @$pb.TagNumber(1)
  void clearReaction() => $_clearField(1);
  @$pb.TagNumber(1)
  Reaction ensureReaction() => $_ensure(0);

  /// The caller wrote it.
  @$pb.TagNumber(2)
  $core.bool get isAuthor => $_getBF(1);
  @$pb.TagNumber(2)
  set isAuthor($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIsAuthor() => $_has(1);
  @$pb.TagNumber(2)
  void clearIsAuthor() => $_clearField(2);

  /// The caller may change its text (authors only).
  @$pb.TagNumber(3)
  $core.bool get canEdit => $_getBF(2);
  @$pb.TagNumber(3)
  set canEdit($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCanEdit() => $_has(2);
  @$pb.TagNumber(3)
  void clearCanEdit() => $_clearField(3);

  /// The caller may delete it (its author and the subject owner).
  @$pb.TagNumber(4)
  $core.bool get canDelete => $_getBF(3);
  @$pb.TagNumber(4)
  set canDelete($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCanDelete() => $_has(3);
  @$pb.TagNumber(4)
  void clearCanDelete() => $_clearField(4);

  /// The caller owns the subject: pin, heart, hide, approve.
  @$pb.TagNumber(5)
  $core.bool get canModerate => $_getBF(4);
  @$pb.TagNumber(5)
  set canModerate($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanModerate() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanModerate() => $_clearField(5);
}

/// A comment on a subject, or a reply to one. Threads are one level deep.
class Comment extends $pb.GeneratedMessage {
  factory Comment({
    $core.String? id,
    $0.SubjectRef? subject,
    $core.String? parentId,
    $0.Author? author,
    $core.String? text,
    $core.Iterable<$0.UserSummary>? mentions,
    $0.StampRef? stamp,
    $0.Image? image,
    $core.int? timestampSeconds,
    CommentStatus? status,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? dislikeCount,
    $core.int? replyCount,
    $core.bool? pinned,
    $core.bool? hearted,
    $core.bool? edited,
    $1.Timestamp? createdAt,
    $1.Timestamp? editedAt,
    $0.Author? replyTo,
    CommentViewerState? viewer,
    HoldReason? holdReason,
  }) {
    final result = Comment._();
    if (id != null) result.id = id;
    if (subject != null) result.subject = subject;
    if (parentId != null) result.parentId = parentId;
    if (author != null) result.author = author;
    if (text != null) result.text = text;
    if (mentions != null) result.mentions.addAll(mentions);
    if (stamp != null) result.stamp = stamp;
    if (image != null) result.image = image;
    if (timestampSeconds != null) result.timestampSeconds = timestampSeconds;
    if (status != null) result.status = status;
    if (likeCount != null) result.likeCount = likeCount;
    if (dislikeCount != null) result.dislikeCount = dislikeCount;
    if (replyCount != null) result.replyCount = replyCount;
    if (pinned != null) result.pinned = pinned;
    if (hearted != null) result.hearted = hearted;
    if (edited != null) result.edited = edited;
    if (createdAt != null) result.createdAt = createdAt;
    if (editedAt != null) result.editedAt = editedAt;
    if (replyTo != null) result.replyTo = replyTo;
    if (viewer != null) result.viewer = viewer;
    if (holdReason != null) result.holdReason = holdReason;
    return result;
  }

  Comment._();

  factory Comment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Comment()..mergeFromBuffer(data, registry);
  factory Comment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Comment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Comment',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Comment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.SubjectRef>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'parentId')
    ..aOM<$0.Author>(4, _omitFieldNames ? '' : 'author',
        subBuilder: $0.Author.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'text')
    ..pPM<$0.UserSummary>(6, _omitFieldNames ? '' : 'mentions',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.StampRef>(7, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<$0.Image>(8, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aI(9, _omitFieldNames ? '' : 'timestampSeconds')
    ..aE<CommentStatus>(10, _omitFieldNames ? '' : 'status',
        enumValues: CommentStatus.values)
    ..aInt64(11, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(12, _omitFieldNames ? '' : 'dislikeCount')
    ..aI(13, _omitFieldNames ? '' : 'replyCount')
    ..aOB(14, _omitFieldNames ? '' : 'pinned')
    ..aOB(15, _omitFieldNames ? '' : 'hearted')
    ..aOB(16, _omitFieldNames ? '' : 'edited')
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(18, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.Author>(19, _omitFieldNames ? '' : 'replyTo',
        subBuilder: $0.Author.$_createMessage)
    ..aOM<CommentViewerState>(20, _omitFieldNames ? '' : 'viewer',
        subBuilder: CommentViewerState.$_createMessage)
    ..aE<HoldReason>(21, _omitFieldNames ? '' : 'holdReason',
        enumValues: HoldReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Comment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Comment copyWith(void Function(Comment) updates) =>
      super.copyWith((message) => updates(message as Comment)) as Comment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Comment() / Comment.new instead')
  static Comment create() => Comment._();
  static $pb.GeneratedMessage $_createMessage() => Comment._();
  @$core.override
  Comment createEmptyInstance() => Comment._();
  @$core.pragma('dart2js:noInline')
  static Comment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Comment>(Comment.$_createMessage);
  static Comment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// What it was written on (`id` is the subject's UUID).
  @$pb.TagNumber(2)
  $0.SubjectRef get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject($0.SubjectRef value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.SubjectRef ensureSubject() => $_ensure(1);

  /// The top-level comment this replies to; empty for top-level comments.
  @$pb.TagNumber(3)
  $core.String get parentId => $_getSZ(2);
  @$pb.TagNumber(3)
  set parentId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasParentId() => $_has(2);
  @$pb.TagNumber(3)
  void clearParentId() => $_clearField(3);

  /// Who wrote it. For a comment written as a channel, `user` is unset unless
  /// the caller is the author.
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

  /// Up to 1000 characters. May be empty when a stamp or an image is attached.
  @$pb.TagNumber(5)
  $core.String get text => $_getSZ(4);
  @$pb.TagNumber(5)
  set text($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasText() => $_has(4);
  @$pb.TagNumber(5)
  void clearText() => $_clearField(5);

  /// The users `@handle`s in the text refer to, for rendering links.
  @$pb.TagNumber(6)
  $pb.PbList<$0.UserSummary> get mentions => $_getList(5);

  /// The attached stamp. When the stamp has since been deleted only `id` is
  /// set: render "this stamp is no longer available".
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

  /// The attached image. A comment has a stamp or an image, never both.
  @$pb.TagNumber(8)
  $0.Image get image => $_getN(7);
  @$pb.TagNumber(8)
  set image($0.Image value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasImage() => $_has(7);
  @$pb.TagNumber(8)
  void clearImage() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.Image ensureImage() => $_ensure(7);

  /// A moment of the video the comment refers to, in seconds from the start.
  @$pb.TagNumber(9)
  $core.int get timestampSeconds => $_getIZ(8);
  @$pb.TagNumber(9)
  set timestampSeconds($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasTimestampSeconds() => $_has(8);
  @$pb.TagNumber(9)
  void clearTimestampSeconds() => $_clearField(9);

  @$pb.TagNumber(10)
  CommentStatus get status => $_getN(9);
  @$pb.TagNumber(10)
  set status(CommentStatus value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasStatus() => $_has(9);
  @$pb.TagNumber(10)
  void clearStatus() => $_clearField(10);

  @$pb.TagNumber(11)
  $fixnum.Int64 get likeCount => $_getI64(10);
  @$pb.TagNumber(11)
  set likeCount($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasLikeCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearLikeCount() => $_clearField(11);

  @$pb.TagNumber(12)
  $fixnum.Int64 get dislikeCount => $_getI64(11);
  @$pb.TagNumber(12)
  set dislikeCount($fixnum.Int64 value) => $_setInt64(11, value);
  @$pb.TagNumber(12)
  $core.bool hasDislikeCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearDislikeCount() => $_clearField(12);

  /// Published replies; always 0 for replies.
  @$pb.TagNumber(13)
  $core.int get replyCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set replyCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasReplyCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearReplyCount() => $_clearField(13);

  /// Pinned to the top of the subject's comments by its owner.
  @$pb.TagNumber(14)
  $core.bool get pinned => $_getBF(13);
  @$pb.TagNumber(14)
  set pinned($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasPinned() => $_has(13);
  @$pb.TagNumber(14)
  void clearPinned() => $_clearField(14);

  /// The subject owner gave it a heart.
  @$pb.TagNumber(15)
  $core.bool get hearted => $_getBF(14);
  @$pb.TagNumber(15)
  set hearted($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasHearted() => $_has(14);
  @$pb.TagNumber(15)
  void clearHearted() => $_clearField(15);

  /// The text was changed after posting; `edited_at` says when.
  @$pb.TagNumber(16)
  $core.bool get edited => $_getBF(15);
  @$pb.TagNumber(16)
  set edited($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasEdited() => $_has(15);
  @$pb.TagNumber(16)
  void clearEdited() => $_clearField(16);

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

  @$pb.TagNumber(18)
  $1.Timestamp get editedAt => $_getN(17);
  @$pb.TagNumber(18)
  set editedAt($1.Timestamp value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasEditedAt() => $_has(17);
  @$pb.TagNumber(18)
  void clearEditedAt() => $_clearField(18);
  @$pb.TagNumber(18)
  $1.Timestamp ensureEditedAt() => $_ensure(17);

  /// For a reply written in answer to another reply: that reply's author.
  /// Unset when it answers the top-level comment.
  @$pb.TagNumber(19)
  $0.Author get replyTo => $_getN(18);
  @$pb.TagNumber(19)
  set replyTo($0.Author value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasReplyTo() => $_has(18);
  @$pb.TagNumber(19)
  void clearReplyTo() => $_clearField(19);
  @$pb.TagNumber(19)
  $0.Author ensureReplyTo() => $_ensure(18);

  /// Unset for guests and in realtime events.
  @$pb.TagNumber(20)
  CommentViewerState get viewer => $_getN(19);
  @$pb.TagNumber(20)
  set viewer(CommentViewerState value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasViewer() => $_has(19);
  @$pb.TagNumber(20)
  void clearViewer() => $_clearField(20);
  @$pb.TagNumber(20)
  CommentViewerState ensureViewer() => $_ensure(19);

  /// Why it is held or hidden. Only set for the subject owner.
  @$pb.TagNumber(21)
  HoldReason get holdReason => $_getN(20);
  @$pb.TagNumber(21)
  set holdReason(HoldReason value) => $_setField(21, value);
  @$pb.TagNumber(21)
  $core.bool hasHoldReason() => $_has(20);
  @$pb.TagNumber(21)
  void clearHoldReason() => $_clearField(21);
}

/// A comment together with what it was written on, for lists that span
/// subjects (my comments, comments on my content).
class CommentInContext extends $pb.GeneratedMessage {
  factory CommentInContext({
    Comment? comment,
    SubjectPreview? subject,
  }) {
    final result = CommentInContext._();
    if (comment != null) result.comment = comment;
    if (subject != null) result.subject = subject;
    return result;
  }

  CommentInContext._();

  factory CommentInContext.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentInContext()..mergeFromBuffer(data, registry);
  factory CommentInContext.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentInContext()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentInContext',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentInContext.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..aOM<SubjectPreview>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectPreview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentInContext clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentInContext copyWith(void Function(CommentInContext) updates) =>
      super.copyWith((message) => updates(message as CommentInContext))
          as CommentInContext;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentInContext() / CommentInContext.new instead')
  static CommentInContext create() => CommentInContext._();
  static $pb.GeneratedMessage $_createMessage() => CommentInContext._();
  @$core.override
  CommentInContext createEmptyInstance() => CommentInContext._();
  @$core.pragma('dart2js:noInline')
  static CommentInContext getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommentInContext>(
          CommentInContext.$_createMessage);
  static CommentInContext? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);

  @$pb.TagNumber(2)
  SubjectPreview get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject(SubjectPreview value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  SubjectPreview ensureSubject() => $_ensure(1);
}

class ListCommentsRequest extends $pb.GeneratedMessage {
  factory ListCommentsRequest({
    $0.SubjectRef? subject,
    CommentSort? sort,
    $0.PageRequest? page,
  }) {
    final result = ListCommentsRequest._();
    if (subject != null) result.subject = subject;
    if (sort != null) result.sort = sort;
    if (page != null) result.page = page;
    return result;
  }

  ListCommentsRequest._();

  factory ListCommentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCommentsRequest()..mergeFromBuffer(data, registry);
  factory ListCommentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCommentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCommentsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListCommentsRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aE<CommentSort>(2, _omitFieldNames ? '' : 'sort',
        enumValues: CommentSort.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCommentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCommentsRequest copyWith(void Function(ListCommentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListCommentsRequest))
          as ListCommentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListCommentsRequest() / ListCommentsRequest.new instead')
  static ListCommentsRequest create() => ListCommentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCommentsRequest._();
  @$core.override
  ListCommentsRequest createEmptyInstance() => ListCommentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCommentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCommentsRequest>(
          ListCommentsRequest.$_createMessage);
  static ListCommentsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  CommentSort get sort => $_getN(1);
  @$pb.TagNumber(2)
  set sort(CommentSort value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSort() => $_has(1);
  @$pb.TagNumber(2)
  void clearSort() => $_clearField(2);

  /// Default 20, at most 50.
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

class ListCommentsResponse extends $pb.GeneratedMessage {
  factory ListCommentsResponse({
    $core.Iterable<Comment>? comments,
    $0.PageInfo? page,
    $fixnum.Int64? totalCount,
    $core.bool? commentsEnabled,
    $core.bool? viewerCanModerate,
  }) {
    final result = ListCommentsResponse._();
    if (comments != null) result.comments.addAll(comments);
    if (page != null) result.page = page;
    if (totalCount != null) result.totalCount = totalCount;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (viewerCanModerate != null) result.viewerCanModerate = viewerCanModerate;
    return result;
  }

  ListCommentsResponse._();

  factory ListCommentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCommentsResponse()..mergeFromBuffer(data, registry);
  factory ListCommentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCommentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCommentsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListCommentsResponse.$_createMessage)
    ..pPM<Comment>(1, _omitFieldNames ? '' : 'comments',
        subBuilder: Comment.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'totalCount')
    ..aOB(4, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(5, _omitFieldNames ? '' : 'viewerCanModerate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCommentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCommentsResponse copyWith(void Function(ListCommentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListCommentsResponse))
          as ListCommentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCommentsResponse() / ListCommentsResponse.new instead')
  static ListCommentsResponse create() => ListCommentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCommentsResponse._();
  @$core.override
  ListCommentsResponse createEmptyInstance() => ListCommentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCommentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCommentsResponse>(
          ListCommentsResponse.$_createMessage);
  static ListCommentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Comment> get comments => $_getList(0);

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

  /// Published comments on the subject, replies included.
  @$pb.TagNumber(3)
  $fixnum.Int64 get totalCount => $_getI64(2);
  @$pb.TagNumber(3)
  set totalCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotalCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotalCount() => $_clearField(3);

  /// Whether the subject accepts new comments right now.
  @$pb.TagNumber(4)
  $core.bool get commentsEnabled => $_getBF(3);
  @$pb.TagNumber(4)
  set commentsEnabled($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCommentsEnabled() => $_has(3);
  @$pb.TagNumber(4)
  void clearCommentsEnabled() => $_clearField(4);

  /// The caller owns the subject and may moderate its comments.
  @$pb.TagNumber(5)
  $core.bool get viewerCanModerate => $_getBF(4);
  @$pb.TagNumber(5)
  set viewerCanModerate($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasViewerCanModerate() => $_has(4);
  @$pb.TagNumber(5)
  void clearViewerCanModerate() => $_clearField(5);
}

class ListRepliesRequest extends $pb.GeneratedMessage {
  factory ListRepliesRequest({
    $core.String? commentId,
    $0.PageRequest? page,
  }) {
    final result = ListRepliesRequest._();
    if (commentId != null) result.commentId = commentId;
    if (page != null) result.page = page;
    return result;
  }

  ListRepliesRequest._();

  factory ListRepliesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRepliesRequest()..mergeFromBuffer(data, registry);
  factory ListRepliesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRepliesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRepliesRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListRepliesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRepliesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRepliesRequest copyWith(void Function(ListRepliesRequest) updates) =>
      super.copyWith((message) => updates(message as ListRepliesRequest))
          as ListRepliesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListRepliesRequest() / ListRepliesRequest.new instead')
  static ListRepliesRequest create() => ListRepliesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRepliesRequest._();
  @$core.override
  ListRepliesRequest createEmptyInstance() => ListRepliesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRepliesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRepliesRequest>(
          ListRepliesRequest.$_createMessage);
  static ListRepliesRequest? _defaultInstance;

  /// The top-level comment.
  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  /// Default 20, at most 50.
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

class ListRepliesResponse extends $pb.GeneratedMessage {
  factory ListRepliesResponse({
    $core.Iterable<Comment>? replies,
    $0.PageInfo? page,
  }) {
    final result = ListRepliesResponse._();
    if (replies != null) result.replies.addAll(replies);
    if (page != null) result.page = page;
    return result;
  }

  ListRepliesResponse._();

  factory ListRepliesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRepliesResponse()..mergeFromBuffer(data, registry);
  factory ListRepliesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRepliesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRepliesResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListRepliesResponse.$_createMessage)
    ..pPM<Comment>(1, _omitFieldNames ? '' : 'replies',
        subBuilder: Comment.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRepliesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRepliesResponse copyWith(void Function(ListRepliesResponse) updates) =>
      super.copyWith((message) => updates(message as ListRepliesResponse))
          as ListRepliesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListRepliesResponse() / ListRepliesResponse.new instead')
  static ListRepliesResponse create() => ListRepliesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListRepliesResponse._();
  @$core.override
  ListRepliesResponse createEmptyInstance() => ListRepliesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRepliesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRepliesResponse>(
          ListRepliesResponse.$_createMessage);
  static ListRepliesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Comment> get replies => $_getList(0);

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

class GetCommentRequest extends $pb.GeneratedMessage {
  factory GetCommentRequest({
    $core.String? commentId,
  }) {
    final result = GetCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  GetCommentRequest._();

  factory GetCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommentRequest()..mergeFromBuffer(data, registry);
  factory GetCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommentRequest copyWith(void Function(GetCommentRequest) updates) =>
      super.copyWith((message) => updates(message as GetCommentRequest))
          as GetCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCommentRequest() / GetCommentRequest.new instead')
  static GetCommentRequest create() => GetCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCommentRequest._();
  @$core.override
  GetCommentRequest createEmptyInstance() => GetCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCommentRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCommentRequest>(
          GetCommentRequest.$_createMessage);
  static GetCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class GetCommentResponse extends $pb.GeneratedMessage {
  factory GetCommentResponse({
    Comment? comment,
    Comment? parent,
    SubjectPreview? subject,
  }) {
    final result = GetCommentResponse._();
    if (comment != null) result.comment = comment;
    if (parent != null) result.parent = parent;
    if (subject != null) result.subject = subject;
    return result;
  }

  GetCommentResponse._();

  factory GetCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommentResponse()..mergeFromBuffer(data, registry);
  factory GetCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..aOM<Comment>(2, _omitFieldNames ? '' : 'parent',
        subBuilder: Comment.$_createMessage)
    ..aOM<SubjectPreview>(3, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectPreview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommentResponse copyWith(void Function(GetCommentResponse) updates) =>
      super.copyWith((message) => updates(message as GetCommentResponse))
          as GetCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCommentResponse() / GetCommentResponse.new instead')
  static GetCommentResponse create() => GetCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCommentResponse._();
  @$core.override
  GetCommentResponse createEmptyInstance() => GetCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCommentResponse>(
          GetCommentResponse.$_createMessage);
  static GetCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);

  /// The top-level comment, when `comment` is a reply.
  @$pb.TagNumber(2)
  Comment get parent => $_getN(1);
  @$pb.TagNumber(2)
  set parent(Comment value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasParent() => $_has(1);
  @$pb.TagNumber(2)
  void clearParent() => $_clearField(2);
  @$pb.TagNumber(2)
  Comment ensureParent() => $_ensure(1);

  /// What the comment is on.
  @$pb.TagNumber(3)
  SubjectPreview get subject => $_getN(2);
  @$pb.TagNumber(3)
  set subject(SubjectPreview value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSubject() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField(3);
  @$pb.TagNumber(3)
  SubjectPreview ensureSubject() => $_ensure(2);
}

class CreateCommentRequest extends $pb.GeneratedMessage {
  factory CreateCommentRequest({
    $0.SubjectRef? subject,
    $core.String? parentId,
    $core.String? text,
    $core.String? stampId,
    $core.String? imageAssetId,
    $core.int? timestampSeconds,
    $core.String? channelId,
  }) {
    final result = CreateCommentRequest._();
    if (subject != null) result.subject = subject;
    if (parentId != null) result.parentId = parentId;
    if (text != null) result.text = text;
    if (stampId != null) result.stampId = stampId;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    if (timestampSeconds != null) result.timestampSeconds = timestampSeconds;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  CreateCommentRequest._();

  factory CreateCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommentRequest()..mergeFromBuffer(data, registry);
  factory CreateCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateCommentRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'parentId')
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..aOS(5, _omitFieldNames ? '' : 'imageAssetId')
    ..aI(6, _omitFieldNames ? '' : 'timestampSeconds')
    ..aOS(7, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommentRequest copyWith(void Function(CreateCommentRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCommentRequest))
          as CreateCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCommentRequest() / CreateCommentRequest.new instead')
  static CreateCommentRequest create() => CreateCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCommentRequest._();
  @$core.override
  CreateCommentRequest createEmptyInstance() => CreateCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCommentRequest>(
          CreateCommentRequest.$_createMessage);
  static CreateCommentRequest? _defaultInstance;

  /// What to comment on. Ignored for replies, which go where their parent is.
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// The comment to reply to. Replying to a reply adds to the same thread.
  @$pb.TagNumber(2)
  $core.String get parentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set parentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasParentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearParentId() => $_clearField(2);

  /// Up to 1000 characters; `@handle` mentions a user (at most 10).
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// A stamp the caller may send (see tokuly.stamp.v1).
  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);

  /// An uploaded image of the caller, purpose COMMENT_IMAGE (also taken:
  /// NOTE_IMAGE and CHAT_IMAGE).
  @$pb.TagNumber(5)
  $core.String get imageAssetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set imageAssetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasImageAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearImageAssetId() => $_clearField(5);

  /// A moment of the video, in seconds from its start.
  @$pb.TagNumber(6)
  $core.int get timestampSeconds => $_getIZ(5);
  @$pb.TagNumber(6)
  set timestampSeconds($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTimestampSeconds() => $_has(5);
  @$pb.TagNumber(6)
  void clearTimestampSeconds() => $_clearField(6);

  /// Write as this channel of the caller instead of as the user.
  @$pb.TagNumber(7)
  $core.String get channelId => $_getSZ(6);
  @$pb.TagNumber(7)
  set channelId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasChannelId() => $_has(6);
  @$pb.TagNumber(7)
  void clearChannelId() => $_clearField(7);
}

class CreateCommentResponse extends $pb.GeneratedMessage {
  factory CreateCommentResponse({
    Comment? comment,
  }) {
    final result = CreateCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  CreateCommentResponse._();

  factory CreateCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommentResponse()..mergeFromBuffer(data, registry);
  factory CreateCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommentResponse copyWith(
          void Function(CreateCommentResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCommentResponse))
          as CreateCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCommentResponse() / CreateCommentResponse.new instead')
  static CreateCommentResponse create() => CreateCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCommentResponse._();
  @$core.override
  CreateCommentResponse createEmptyInstance() => CreateCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCommentResponse>(
          CreateCommentResponse.$_createMessage);
  static CreateCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class UpdateCommentRequest extends $pb.GeneratedMessage {
  factory UpdateCommentRequest({
    $core.String? commentId,
    $core.String? text,
  }) {
    final result = UpdateCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    if (text != null) result.text = text;
    return result;
  }

  UpdateCommentRequest._();

  factory UpdateCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommentRequest()..mergeFromBuffer(data, registry);
  factory UpdateCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommentRequest copyWith(void Function(UpdateCommentRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateCommentRequest))
          as UpdateCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCommentRequest() / UpdateCommentRequest.new instead')
  static UpdateCommentRequest create() => UpdateCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCommentRequest._();
  @$core.override
  UpdateCommentRequest createEmptyInstance() => UpdateCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCommentRequest>(
          UpdateCommentRequest.$_createMessage);
  static UpdateCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
}

class UpdateCommentResponse extends $pb.GeneratedMessage {
  factory UpdateCommentResponse({
    Comment? comment,
  }) {
    final result = UpdateCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  UpdateCommentResponse._();

  factory UpdateCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommentResponse()..mergeFromBuffer(data, registry);
  factory UpdateCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommentResponse copyWith(
          void Function(UpdateCommentResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateCommentResponse))
          as UpdateCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCommentResponse() / UpdateCommentResponse.new instead')
  static UpdateCommentResponse create() => UpdateCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCommentResponse._();
  @$core.override
  UpdateCommentResponse createEmptyInstance() => UpdateCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCommentResponse>(
          UpdateCommentResponse.$_createMessage);
  static UpdateCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class DeleteCommentRequest extends $pb.GeneratedMessage {
  factory DeleteCommentRequest({
    $core.String? commentId,
  }) {
    final result = DeleteCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  DeleteCommentRequest._();

  factory DeleteCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommentRequest()..mergeFromBuffer(data, registry);
  factory DeleteCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: DeleteCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommentRequest copyWith(void Function(DeleteCommentRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCommentRequest))
          as DeleteCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCommentRequest() / DeleteCommentRequest.new instead')
  static DeleteCommentRequest create() => DeleteCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCommentRequest._();
  @$core.override
  DeleteCommentRequest createEmptyInstance() => DeleteCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCommentRequest>(
          DeleteCommentRequest.$_createMessage);
  static DeleteCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class DeleteCommentResponse extends $pb.GeneratedMessage {
  factory DeleteCommentResponse({
    $core.int? removedCount,
  }) {
    final result = DeleteCommentResponse._();
    if (removedCount != null) result.removedCount = removedCount;
    return result;
  }

  DeleteCommentResponse._();

  factory DeleteCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommentResponse()..mergeFromBuffer(data, registry);
  factory DeleteCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: DeleteCommentResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'removedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommentResponse copyWith(
          void Function(DeleteCommentResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCommentResponse))
          as DeleteCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCommentResponse() / DeleteCommentResponse.new instead')
  static DeleteCommentResponse create() => DeleteCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCommentResponse._();
  @$core.override
  DeleteCommentResponse createEmptyInstance() => DeleteCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCommentResponse>(
          DeleteCommentResponse.$_createMessage);
  static DeleteCommentResponse? _defaultInstance;

  /// Comments removed: the comment itself plus its replies.
  @$pb.TagNumber(1)
  $core.int get removedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set removedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRemovedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearRemovedCount() => $_clearField(1);
}

class PinCommentRequest extends $pb.GeneratedMessage {
  factory PinCommentRequest({
    $core.String? commentId,
  }) {
    final result = PinCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  PinCommentRequest._();

  factory PinCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinCommentRequest()..mergeFromBuffer(data, registry);
  factory PinCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: PinCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinCommentRequest copyWith(void Function(PinCommentRequest) updates) =>
      super.copyWith((message) => updates(message as PinCommentRequest))
          as PinCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinCommentRequest() / PinCommentRequest.new instead')
  static PinCommentRequest create() => PinCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinCommentRequest._();
  @$core.override
  PinCommentRequest createEmptyInstance() => PinCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static PinCommentRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinCommentRequest>(
          PinCommentRequest.$_createMessage);
  static PinCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class PinCommentResponse extends $pb.GeneratedMessage {
  factory PinCommentResponse({
    Comment? comment,
  }) {
    final result = PinCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  PinCommentResponse._();

  factory PinCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinCommentResponse()..mergeFromBuffer(data, registry);
  factory PinCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: PinCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinCommentResponse copyWith(void Function(PinCommentResponse) updates) =>
      super.copyWith((message) => updates(message as PinCommentResponse))
          as PinCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinCommentResponse() / PinCommentResponse.new instead')
  static PinCommentResponse create() => PinCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinCommentResponse._();
  @$core.override
  PinCommentResponse createEmptyInstance() => PinCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static PinCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinCommentResponse>(
          PinCommentResponse.$_createMessage);
  static PinCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class UnpinCommentRequest extends $pb.GeneratedMessage {
  factory UnpinCommentRequest({
    $core.String? commentId,
  }) {
    final result = UnpinCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  UnpinCommentRequest._();

  factory UnpinCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinCommentRequest()..mergeFromBuffer(data, registry);
  factory UnpinCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UnpinCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinCommentRequest copyWith(void Function(UnpinCommentRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinCommentRequest))
          as UnpinCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnpinCommentRequest() / UnpinCommentRequest.new instead')
  static UnpinCommentRequest create() => UnpinCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinCommentRequest._();
  @$core.override
  UnpinCommentRequest createEmptyInstance() => UnpinCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinCommentRequest>(
          UnpinCommentRequest.$_createMessage);
  static UnpinCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class UnpinCommentResponse extends $pb.GeneratedMessage {
  factory UnpinCommentResponse({
    Comment? comment,
  }) {
    final result = UnpinCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  UnpinCommentResponse._();

  factory UnpinCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinCommentResponse()..mergeFromBuffer(data, registry);
  factory UnpinCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UnpinCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinCommentResponse copyWith(void Function(UnpinCommentResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinCommentResponse))
          as UnpinCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinCommentResponse() / UnpinCommentResponse.new instead')
  static UnpinCommentResponse create() => UnpinCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinCommentResponse._();
  @$core.override
  UnpinCommentResponse createEmptyInstance() => UnpinCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinCommentResponse>(
          UnpinCommentResponse.$_createMessage);
  static UnpinCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class SetCommentHeartRequest extends $pb.GeneratedMessage {
  factory SetCommentHeartRequest({
    $core.String? commentId,
    $core.bool? hearted,
  }) {
    final result = SetCommentHeartRequest._();
    if (commentId != null) result.commentId = commentId;
    if (hearted != null) result.hearted = hearted;
    return result;
  }

  SetCommentHeartRequest._();

  factory SetCommentHeartRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCommentHeartRequest()..mergeFromBuffer(data, registry);
  factory SetCommentHeartRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCommentHeartRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCommentHeartRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SetCommentHeartRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOB(2, _omitFieldNames ? '' : 'hearted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCommentHeartRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCommentHeartRequest copyWith(
          void Function(SetCommentHeartRequest) updates) =>
      super.copyWith((message) => updates(message as SetCommentHeartRequest))
          as SetCommentHeartRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetCommentHeartRequest() / SetCommentHeartRequest.new instead')
  static SetCommentHeartRequest create() => SetCommentHeartRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetCommentHeartRequest._();
  @$core.override
  SetCommentHeartRequest createEmptyInstance() => SetCommentHeartRequest._();
  @$core.pragma('dart2js:noInline')
  static SetCommentHeartRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetCommentHeartRequest>(
          SetCommentHeartRequest.$_createMessage);
  static SetCommentHeartRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get hearted => $_getBF(1);
  @$pb.TagNumber(2)
  set hearted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHearted() => $_has(1);
  @$pb.TagNumber(2)
  void clearHearted() => $_clearField(2);
}

class SetCommentHeartResponse extends $pb.GeneratedMessage {
  factory SetCommentHeartResponse({
    Comment? comment,
  }) {
    final result = SetCommentHeartResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  SetCommentHeartResponse._();

  factory SetCommentHeartResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCommentHeartResponse()..mergeFromBuffer(data, registry);
  factory SetCommentHeartResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCommentHeartResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCommentHeartResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SetCommentHeartResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCommentHeartResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCommentHeartResponse copyWith(
          void Function(SetCommentHeartResponse) updates) =>
      super.copyWith((message) => updates(message as SetCommentHeartResponse))
          as SetCommentHeartResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetCommentHeartResponse() / SetCommentHeartResponse.new instead')
  static SetCommentHeartResponse create() => SetCommentHeartResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetCommentHeartResponse._();
  @$core.override
  SetCommentHeartResponse createEmptyInstance() => SetCommentHeartResponse._();
  @$core.pragma('dart2js:noInline')
  static SetCommentHeartResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetCommentHeartResponse>(
          SetCommentHeartResponse.$_createMessage);
  static SetCommentHeartResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class ListMyCommentsRequest extends $pb.GeneratedMessage {
  factory ListMyCommentsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMyCommentsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMyCommentsRequest._();

  factory ListMyCommentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommentsRequest()..mergeFromBuffer(data, registry);
  factory ListMyCommentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyCommentsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyCommentsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommentsRequest copyWith(
          void Function(ListMyCommentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyCommentsRequest))
          as ListMyCommentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyCommentsRequest() / ListMyCommentsRequest.new instead')
  static ListMyCommentsRequest create() => ListMyCommentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyCommentsRequest._();
  @$core.override
  ListMyCommentsRequest createEmptyInstance() => ListMyCommentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyCommentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyCommentsRequest>(
          ListMyCommentsRequest.$_createMessage);
  static ListMyCommentsRequest? _defaultInstance;

  /// Default 30, at most 50.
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

class ListMyCommentsResponse extends $pb.GeneratedMessage {
  factory ListMyCommentsResponse({
    $core.Iterable<CommentInContext>? comments,
    $0.PageInfo? page,
  }) {
    final result = ListMyCommentsResponse._();
    if (comments != null) result.comments.addAll(comments);
    if (page != null) result.page = page;
    return result;
  }

  ListMyCommentsResponse._();

  factory ListMyCommentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommentsResponse()..mergeFromBuffer(data, registry);
  factory ListMyCommentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyCommentsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyCommentsResponse.$_createMessage)
    ..pPM<CommentInContext>(1, _omitFieldNames ? '' : 'comments',
        subBuilder: CommentInContext.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommentsResponse copyWith(
          void Function(ListMyCommentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyCommentsResponse))
          as ListMyCommentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyCommentsResponse() / ListMyCommentsResponse.new instead')
  static ListMyCommentsResponse create() => ListMyCommentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyCommentsResponse._();
  @$core.override
  ListMyCommentsResponse createEmptyInstance() => ListMyCommentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyCommentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyCommentsResponse>(
          ListMyCommentsResponse.$_createMessage);
  static ListMyCommentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CommentInContext> get comments => $_getList(0);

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

/// How a user wants comments on their own subjects screened. The owner's own
/// comments are never screened.
class ModerationSettings extends $pb.GeneratedMessage {
  factory ModerationSettings({
    $core.bool? holdAll,
    $core.bool? holdLinks,
    $core.Iterable<$core.String>? blockedWords,
  }) {
    final result = ModerationSettings._();
    if (holdAll != null) result.holdAll = holdAll;
    if (holdLinks != null) result.holdLinks = holdLinks;
    if (blockedWords != null) result.blockedWords.addAll(blockedWords);
    return result;
  }

  ModerationSettings._();

  factory ModerationSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationSettings()..mergeFromBuffer(data, registry);
  factory ModerationSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ModerationSettings',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ModerationSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'holdAll')
    ..aOB(2, _omitFieldNames ? '' : 'holdLinks')
    ..pPS(3, _omitFieldNames ? '' : 'blockedWords')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationSettings copyWith(void Function(ModerationSettings) updates) =>
      super.copyWith((message) => updates(message as ModerationSettings))
          as ModerationSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ModerationSettings() / ModerationSettings.new instead')
  static ModerationSettings create() => ModerationSettings._();
  static $pb.GeneratedMessage $_createMessage() => ModerationSettings._();
  @$core.override
  ModerationSettings createEmptyInstance() => ModerationSettings._();
  @$core.pragma('dart2js:noInline')
  static ModerationSettings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ModerationSettings>(
          ModerationSettings.$_createMessage);
  static ModerationSettings? _defaultInstance;

  /// Every comment waits for the owner's approval.
  @$pb.TagNumber(1)
  $core.bool get holdAll => $_getBF(0);
  @$pb.TagNumber(1)
  set holdAll($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHoldAll() => $_has(0);
  @$pb.TagNumber(1)
  void clearHoldAll() => $_clearField(1);

  /// Comments containing a link wait for approval.
  @$pb.TagNumber(2)
  $core.bool get holdLinks => $_getBF(1);
  @$pb.TagNumber(2)
  set holdLinks($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHoldLinks() => $_has(1);
  @$pb.TagNumber(2)
  void clearHoldLinks() => $_clearField(2);

  /// Comments containing one of these words or phrases wait for approval.
  /// Matching ignores case and character width. At most 200 entries of up to
  /// 50 characters each.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get blockedWords => $_getList(2);
}

/// Someone the caller stopped from commenting on their subjects.
class BlockedCommenter extends $pb.GeneratedMessage {
  factory BlockedCommenter({
    $core.String? id,
    $0.Author? commenter,
    $1.Timestamp? createdAt,
  }) {
    final result = BlockedCommenter._();
    if (id != null) result.id = id;
    if (commenter != null) result.commenter = commenter;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  BlockedCommenter._();

  factory BlockedCommenter.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockedCommenter()..mergeFromBuffer(data, registry);
  factory BlockedCommenter.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockedCommenter()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockedCommenter',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: BlockedCommenter.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.Author>(2, _omitFieldNames ? '' : 'commenter',
        subBuilder: $0.Author.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockedCommenter clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockedCommenter copyWith(void Function(BlockedCommenter) updates) =>
      super.copyWith((message) => updates(message as BlockedCommenter))
          as BlockedCommenter;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BlockedCommenter() / BlockedCommenter.new instead')
  static BlockedCommenter create() => BlockedCommenter._();
  static $pb.GeneratedMessage $_createMessage() => BlockedCommenter._();
  @$core.override
  BlockedCommenter createEmptyInstance() => BlockedCommenter._();
  @$core.pragma('dart2js:noInline')
  static BlockedCommenter getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BlockedCommenter>(
          BlockedCommenter.$_createMessage);
  static BlockedCommenter? _defaultInstance;

  /// ID of the block, for UnblockCommenter.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The identity they were blocked under. For someone blocked through a
  /// comment written as a channel, only `channel` is set.
  @$pb.TagNumber(2)
  $0.Author get commenter => $_getN(1);
  @$pb.TagNumber(2)
  set commenter($0.Author value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCommenter() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommenter() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Author ensureCommenter() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get createdAt => $_getN(2);
  @$pb.TagNumber(3)
  set createdAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCreatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearCreatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureCreatedAt() => $_ensure(2);
}

class ListReceivedCommentsRequest extends $pb.GeneratedMessage {
  factory ListReceivedCommentsRequest({
    CommentStatus? status,
    $0.SubjectRef? subject,
    $core.String? query,
    $core.String? authorOfCommentId,
    AuthorKind? authorKind,
    $1.Timestamp? createdAfter,
    $1.Timestamp? createdBefore,
    $0.PageRequest? page,
  }) {
    final result = ListReceivedCommentsRequest._();
    if (status != null) result.status = status;
    if (subject != null) result.subject = subject;
    if (query != null) result.query = query;
    if (authorOfCommentId != null) result.authorOfCommentId = authorOfCommentId;
    if (authorKind != null) result.authorKind = authorKind;
    if (createdAfter != null) result.createdAfter = createdAfter;
    if (createdBefore != null) result.createdBefore = createdBefore;
    if (page != null) result.page = page;
    return result;
  }

  ListReceivedCommentsRequest._();

  factory ListReceivedCommentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedCommentsRequest()..mergeFromBuffer(data, registry);
  factory ListReceivedCommentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedCommentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReceivedCommentsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListReceivedCommentsRequest.$_createMessage)
    ..aE<CommentStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: CommentStatus.values)
    ..aOM<$0.SubjectRef>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'query')
    ..aOS(4, _omitFieldNames ? '' : 'authorOfCommentId')
    ..aE<AuthorKind>(5, _omitFieldNames ? '' : 'authorKind',
        enumValues: AuthorKind.values)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'createdAfter',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdBefore',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.PageRequest>(8, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedCommentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedCommentsRequest copyWith(
          void Function(ListReceivedCommentsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListReceivedCommentsRequest))
          as ListReceivedCommentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReceivedCommentsRequest() / ListReceivedCommentsRequest.new instead')
  static ListReceivedCommentsRequest create() =>
      ListReceivedCommentsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListReceivedCommentsRequest._();
  @$core.override
  ListReceivedCommentsRequest createEmptyInstance() =>
      ListReceivedCommentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListReceivedCommentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReceivedCommentsRequest>(
          ListReceivedCommentsRequest.$_createMessage);
  static ListReceivedCommentsRequest? _defaultInstance;

  /// Only comments with this status; unspecified = all of them.
  @$pb.TagNumber(1)
  CommentStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(CommentStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  /// Only comments on this subject of the caller.
  @$pb.TagNumber(2)
  $0.SubjectRef get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject($0.SubjectRef value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.SubjectRef ensureSubject() => $_ensure(1);

  /// Only comments whose text contains this (case-insensitive, up to 100 characters).
  @$pb.TagNumber(3)
  $core.String get query => $_getSZ(2);
  @$pb.TagNumber(3)
  set query($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasQuery() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuery() => $_clearField(3);

  /// Only comments written under the same identity as this comment.
  @$pb.TagNumber(4)
  $core.String get authorOfCommentId => $_getSZ(3);
  @$pb.TagNumber(4)
  set authorOfCommentId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAuthorOfCommentId() => $_has(3);
  @$pb.TagNumber(4)
  void clearAuthorOfCommentId() => $_clearField(4);

  /// Only comments written as a user / as a channel.
  @$pb.TagNumber(5)
  AuthorKind get authorKind => $_getN(4);
  @$pb.TagNumber(5)
  set authorKind(AuthorKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAuthorKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearAuthorKind() => $_clearField(5);

  /// Only comments written at or after this time.
  @$pb.TagNumber(6)
  $1.Timestamp get createdAfter => $_getN(5);
  @$pb.TagNumber(6)
  set createdAfter($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAfter() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAfter() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureCreatedAfter() => $_ensure(5);

  /// Only comments written before this time.
  @$pb.TagNumber(7)
  $1.Timestamp get createdBefore => $_getN(6);
  @$pb.TagNumber(7)
  set createdBefore($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedBefore() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedBefore() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureCreatedBefore() => $_ensure(6);

  /// Default 30, at most 100.
  @$pb.TagNumber(8)
  $0.PageRequest get page => $_getN(7);
  @$pb.TagNumber(8)
  set page($0.PageRequest value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPage() => $_has(7);
  @$pb.TagNumber(8)
  void clearPage() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.PageRequest ensurePage() => $_ensure(7);
}

class ListReceivedCommentsResponse extends $pb.GeneratedMessage {
  factory ListReceivedCommentsResponse({
    $core.Iterable<CommentInContext>? comments,
    $0.PageInfo? page,
    $fixnum.Int64? heldCount,
  }) {
    final result = ListReceivedCommentsResponse._();
    if (comments != null) result.comments.addAll(comments);
    if (page != null) result.page = page;
    if (heldCount != null) result.heldCount = heldCount;
    return result;
  }

  ListReceivedCommentsResponse._();

  factory ListReceivedCommentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedCommentsResponse()..mergeFromBuffer(data, registry);
  factory ListReceivedCommentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReceivedCommentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReceivedCommentsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListReceivedCommentsResponse.$_createMessage)
    ..pPM<CommentInContext>(1, _omitFieldNames ? '' : 'comments',
        subBuilder: CommentInContext.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'heldCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedCommentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReceivedCommentsResponse copyWith(
          void Function(ListReceivedCommentsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListReceivedCommentsResponse))
          as ListReceivedCommentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReceivedCommentsResponse() / ListReceivedCommentsResponse.new instead')
  static ListReceivedCommentsResponse create() =>
      ListReceivedCommentsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListReceivedCommentsResponse._();
  @$core.override
  ListReceivedCommentsResponse createEmptyInstance() =>
      ListReceivedCommentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListReceivedCommentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReceivedCommentsResponse>(
          ListReceivedCommentsResponse.$_createMessage);
  static ListReceivedCommentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CommentInContext> get comments => $_getList(0);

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

  /// Comments waiting for the caller's review, across all their subjects
  /// (regardless of the filters).
  @$pb.TagNumber(3)
  $fixnum.Int64 get heldCount => $_getI64(2);
  @$pb.TagNumber(3)
  set heldCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHeldCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearHeldCount() => $_clearField(3);
}

class ApproveCommentRequest extends $pb.GeneratedMessage {
  factory ApproveCommentRequest({
    $core.String? commentId,
  }) {
    final result = ApproveCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  ApproveCommentRequest._();

  factory ApproveCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveCommentRequest()..mergeFromBuffer(data, registry);
  factory ApproveCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ApproveCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveCommentRequest copyWith(
          void Function(ApproveCommentRequest) updates) =>
      super.copyWith((message) => updates(message as ApproveCommentRequest))
          as ApproveCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveCommentRequest() / ApproveCommentRequest.new instead')
  static ApproveCommentRequest create() => ApproveCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => ApproveCommentRequest._();
  @$core.override
  ApproveCommentRequest createEmptyInstance() => ApproveCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static ApproveCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveCommentRequest>(
          ApproveCommentRequest.$_createMessage);
  static ApproveCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class ApproveCommentResponse extends $pb.GeneratedMessage {
  factory ApproveCommentResponse({
    Comment? comment,
  }) {
    final result = ApproveCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  ApproveCommentResponse._();

  factory ApproveCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveCommentResponse()..mergeFromBuffer(data, registry);
  factory ApproveCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ApproveCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveCommentResponse copyWith(
          void Function(ApproveCommentResponse) updates) =>
      super.copyWith((message) => updates(message as ApproveCommentResponse))
          as ApproveCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveCommentResponse() / ApproveCommentResponse.new instead')
  static ApproveCommentResponse create() => ApproveCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => ApproveCommentResponse._();
  @$core.override
  ApproveCommentResponse createEmptyInstance() => ApproveCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static ApproveCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveCommentResponse>(
          ApproveCommentResponse.$_createMessage);
  static ApproveCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class HideCommentRequest extends $pb.GeneratedMessage {
  factory HideCommentRequest({
    $core.String? commentId,
  }) {
    final result = HideCommentRequest._();
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  HideCommentRequest._();

  factory HideCommentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideCommentRequest()..mergeFromBuffer(data, registry);
  factory HideCommentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideCommentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideCommentRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: HideCommentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideCommentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideCommentRequest copyWith(void Function(HideCommentRequest) updates) =>
      super.copyWith((message) => updates(message as HideCommentRequest))
          as HideCommentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HideCommentRequest() / HideCommentRequest.new instead')
  static HideCommentRequest create() => HideCommentRequest._();
  static $pb.GeneratedMessage $_createMessage() => HideCommentRequest._();
  @$core.override
  HideCommentRequest createEmptyInstance() => HideCommentRequest._();
  @$core.pragma('dart2js:noInline')
  static HideCommentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideCommentRequest>(
          HideCommentRequest.$_createMessage);
  static HideCommentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);
}

class HideCommentResponse extends $pb.GeneratedMessage {
  factory HideCommentResponse({
    Comment? comment,
  }) {
    final result = HideCommentResponse._();
    if (comment != null) result.comment = comment;
    return result;
  }

  HideCommentResponse._();

  factory HideCommentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideCommentResponse()..mergeFromBuffer(data, registry);
  factory HideCommentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideCommentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideCommentResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: HideCommentResponse.$_createMessage)
    ..aOM<Comment>(1, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideCommentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideCommentResponse copyWith(void Function(HideCommentResponse) updates) =>
      super.copyWith((message) => updates(message as HideCommentResponse))
          as HideCommentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use HideCommentResponse() / HideCommentResponse.new instead')
  static HideCommentResponse create() => HideCommentResponse._();
  static $pb.GeneratedMessage $_createMessage() => HideCommentResponse._();
  @$core.override
  HideCommentResponse createEmptyInstance() => HideCommentResponse._();
  @$core.pragma('dart2js:noInline')
  static HideCommentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideCommentResponse>(
          HideCommentResponse.$_createMessage);
  static HideCommentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Comment get comment => $_getN(0);
  @$pb.TagNumber(1)
  set comment(Comment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasComment() => $_has(0);
  @$pb.TagNumber(1)
  void clearComment() => $_clearField(1);
  @$pb.TagNumber(1)
  Comment ensureComment() => $_ensure(0);
}

class GetModerationSettingsRequest extends $pb.GeneratedMessage {
  factory GetModerationSettingsRequest() => GetModerationSettingsRequest._();

  GetModerationSettingsRequest._();

  factory GetModerationSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetModerationSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetModerationSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetModerationSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetModerationSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetModerationSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetModerationSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetModerationSettingsRequest copyWith(
          void Function(GetModerationSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetModerationSettingsRequest))
          as GetModerationSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetModerationSettingsRequest() / GetModerationSettingsRequest.new instead')
  static GetModerationSettingsRequest create() =>
      GetModerationSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetModerationSettingsRequest._();
  @$core.override
  GetModerationSettingsRequest createEmptyInstance() =>
      GetModerationSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetModerationSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetModerationSettingsRequest>(
          GetModerationSettingsRequest.$_createMessage);
  static GetModerationSettingsRequest? _defaultInstance;
}

class GetModerationSettingsResponse extends $pb.GeneratedMessage {
  factory GetModerationSettingsResponse({
    ModerationSettings? settings,
  }) {
    final result = GetModerationSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetModerationSettingsResponse._();

  factory GetModerationSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetModerationSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetModerationSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetModerationSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetModerationSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetModerationSettingsResponse.$_createMessage)
    ..aOM<ModerationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ModerationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetModerationSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetModerationSettingsResponse copyWith(
          void Function(GetModerationSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetModerationSettingsResponse))
          as GetModerationSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetModerationSettingsResponse() / GetModerationSettingsResponse.new instead')
  static GetModerationSettingsResponse create() =>
      GetModerationSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetModerationSettingsResponse._();
  @$core.override
  GetModerationSettingsResponse createEmptyInstance() =>
      GetModerationSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetModerationSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetModerationSettingsResponse>(
          GetModerationSettingsResponse.$_createMessage);
  static GetModerationSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ModerationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationSettings ensureSettings() => $_ensure(0);
}

class UpdateModerationSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateModerationSettingsRequest({
    ModerationSettings? settings,
  }) {
    final result = UpdateModerationSettingsRequest._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateModerationSettingsRequest._();

  factory UpdateModerationSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateModerationSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateModerationSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateModerationSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateModerationSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateModerationSettingsRequest.$_createMessage)
    ..aOM<ModerationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ModerationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateModerationSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateModerationSettingsRequest copyWith(
          void Function(UpdateModerationSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateModerationSettingsRequest))
          as UpdateModerationSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateModerationSettingsRequest() / UpdateModerationSettingsRequest.new instead')
  static UpdateModerationSettingsRequest create() =>
      UpdateModerationSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateModerationSettingsRequest._();
  @$core.override
  UpdateModerationSettingsRequest createEmptyInstance() =>
      UpdateModerationSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateModerationSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateModerationSettingsRequest>(
          UpdateModerationSettingsRequest.$_createMessage);
  static UpdateModerationSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ModerationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationSettings ensureSettings() => $_ensure(0);
}

class UpdateModerationSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateModerationSettingsResponse({
    ModerationSettings? settings,
  }) {
    final result = UpdateModerationSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateModerationSettingsResponse._();

  factory UpdateModerationSettingsResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateModerationSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateModerationSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateModerationSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateModerationSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateModerationSettingsResponse.$_createMessage)
    ..aOM<ModerationSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ModerationSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateModerationSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateModerationSettingsResponse copyWith(
          void Function(UpdateModerationSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateModerationSettingsResponse))
          as UpdateModerationSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateModerationSettingsResponse() / UpdateModerationSettingsResponse.new instead')
  static UpdateModerationSettingsResponse create() =>
      UpdateModerationSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateModerationSettingsResponse._();
  @$core.override
  UpdateModerationSettingsResponse createEmptyInstance() =>
      UpdateModerationSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateModerationSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateModerationSettingsResponse>(
          UpdateModerationSettingsResponse.$_createMessage);
  static UpdateModerationSettingsResponse? _defaultInstance;

  /// The stored rules (blocked words trimmed and de-duplicated).
  @$pb.TagNumber(1)
  ModerationSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ModerationSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationSettings ensureSettings() => $_ensure(0);
}

enum BlockCommenterRequest_Target { userId, commentId, notSet }

class BlockCommenterRequest extends $pb.GeneratedMessage {
  factory BlockCommenterRequest({
    $core.String? userId,
    $core.String? commentId,
  }) {
    final result = BlockCommenterRequest._();
    if (userId != null) result.userId = userId;
    if (commentId != null) result.commentId = commentId;
    return result;
  }

  BlockCommenterRequest._();

  factory BlockCommenterRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockCommenterRequest()..mergeFromBuffer(data, registry);
  factory BlockCommenterRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockCommenterRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, BlockCommenterRequest_Target>
      _BlockCommenterRequest_TargetByTag = {
    1: BlockCommenterRequest_Target.userId,
    2: BlockCommenterRequest_Target.commentId,
    0: BlockCommenterRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockCommenterRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: BlockCommenterRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'commentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockCommenterRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockCommenterRequest copyWith(
          void Function(BlockCommenterRequest) updates) =>
      super.copyWith((message) => updates(message as BlockCommenterRequest))
          as BlockCommenterRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BlockCommenterRequest() / BlockCommenterRequest.new instead')
  static BlockCommenterRequest create() => BlockCommenterRequest._();
  static $pb.GeneratedMessage $_createMessage() => BlockCommenterRequest._();
  @$core.override
  BlockCommenterRequest createEmptyInstance() => BlockCommenterRequest._();
  @$core.pragma('dart2js:noInline')
  static BlockCommenterRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockCommenterRequest>(
          BlockCommenterRequest.$_createMessage);
  static BlockCommenterRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  BlockCommenterRequest_Target whichTarget() =>
      _BlockCommenterRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

  /// The user to block.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Block whoever wrote this comment on one of the caller's subjects. The
  /// way to block someone who comments as a channel.
  @$pb.TagNumber(2)
  $core.String get commentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set commentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommentId() => $_clearField(2);
}

class BlockCommenterResponse extends $pb.GeneratedMessage {
  factory BlockCommenterResponse({
    BlockedCommenter? blocked,
  }) {
    final result = BlockCommenterResponse._();
    if (blocked != null) result.blocked = blocked;
    return result;
  }

  BlockCommenterResponse._();

  factory BlockCommenterResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockCommenterResponse()..mergeFromBuffer(data, registry);
  factory BlockCommenterResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockCommenterResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockCommenterResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: BlockCommenterResponse.$_createMessage)
    ..aOM<BlockedCommenter>(1, _omitFieldNames ? '' : 'blocked',
        subBuilder: BlockedCommenter.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockCommenterResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockCommenterResponse copyWith(
          void Function(BlockCommenterResponse) updates) =>
      super.copyWith((message) => updates(message as BlockCommenterResponse))
          as BlockCommenterResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BlockCommenterResponse() / BlockCommenterResponse.new instead')
  static BlockCommenterResponse create() => BlockCommenterResponse._();
  static $pb.GeneratedMessage $_createMessage() => BlockCommenterResponse._();
  @$core.override
  BlockCommenterResponse createEmptyInstance() => BlockCommenterResponse._();
  @$core.pragma('dart2js:noInline')
  static BlockCommenterResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockCommenterResponse>(
          BlockCommenterResponse.$_createMessage);
  static BlockCommenterResponse? _defaultInstance;

  @$pb.TagNumber(1)
  BlockedCommenter get blocked => $_getN(0);
  @$pb.TagNumber(1)
  set blocked(BlockedCommenter value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBlocked() => $_has(0);
  @$pb.TagNumber(1)
  void clearBlocked() => $_clearField(1);
  @$pb.TagNumber(1)
  BlockedCommenter ensureBlocked() => $_ensure(0);
}

class UnblockCommenterRequest extends $pb.GeneratedMessage {
  factory UnblockCommenterRequest({
    $core.String? blockId,
  }) {
    final result = UnblockCommenterRequest._();
    if (blockId != null) result.blockId = blockId;
    return result;
  }

  UnblockCommenterRequest._();

  factory UnblockCommenterRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockCommenterRequest()..mergeFromBuffer(data, registry);
  factory UnblockCommenterRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockCommenterRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockCommenterRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UnblockCommenterRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'blockId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockCommenterRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockCommenterRequest copyWith(
          void Function(UnblockCommenterRequest) updates) =>
      super.copyWith((message) => updates(message as UnblockCommenterRequest))
          as UnblockCommenterRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockCommenterRequest() / UnblockCommenterRequest.new instead')
  static UnblockCommenterRequest create() => UnblockCommenterRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnblockCommenterRequest._();
  @$core.override
  UnblockCommenterRequest createEmptyInstance() => UnblockCommenterRequest._();
  @$core.pragma('dart2js:noInline')
  static UnblockCommenterRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockCommenterRequest>(
          UnblockCommenterRequest.$_createMessage);
  static UnblockCommenterRequest? _defaultInstance;

  /// `BlockedCommenter.id`.
  @$pb.TagNumber(1)
  $core.String get blockId => $_getSZ(0);
  @$pb.TagNumber(1)
  set blockId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBlockId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBlockId() => $_clearField(1);
}

class UnblockCommenterResponse extends $pb.GeneratedMessage {
  factory UnblockCommenterResponse() => UnblockCommenterResponse._();

  UnblockCommenterResponse._();

  factory UnblockCommenterResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockCommenterResponse()..mergeFromBuffer(data, registry);
  factory UnblockCommenterResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockCommenterResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockCommenterResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UnblockCommenterResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockCommenterResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockCommenterResponse copyWith(
          void Function(UnblockCommenterResponse) updates) =>
      super.copyWith((message) => updates(message as UnblockCommenterResponse))
          as UnblockCommenterResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockCommenterResponse() / UnblockCommenterResponse.new instead')
  static UnblockCommenterResponse create() => UnblockCommenterResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnblockCommenterResponse._();
  @$core.override
  UnblockCommenterResponse createEmptyInstance() =>
      UnblockCommenterResponse._();
  @$core.pragma('dart2js:noInline')
  static UnblockCommenterResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockCommenterResponse>(
          UnblockCommenterResponse.$_createMessage);
  static UnblockCommenterResponse? _defaultInstance;
}

class ListBlockedCommentersRequest extends $pb.GeneratedMessage {
  factory ListBlockedCommentersRequest({
    $0.PageRequest? page,
  }) {
    final result = ListBlockedCommentersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedCommentersRequest._();

  factory ListBlockedCommentersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedCommentersRequest()..mergeFromBuffer(data, registry);
  factory ListBlockedCommentersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedCommentersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedCommentersRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListBlockedCommentersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedCommentersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedCommentersRequest copyWith(
          void Function(ListBlockedCommentersRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListBlockedCommentersRequest))
          as ListBlockedCommentersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedCommentersRequest() / ListBlockedCommentersRequest.new instead')
  static ListBlockedCommentersRequest create() =>
      ListBlockedCommentersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListBlockedCommentersRequest._();
  @$core.override
  ListBlockedCommentersRequest createEmptyInstance() =>
      ListBlockedCommentersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedCommentersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedCommentersRequest>(
          ListBlockedCommentersRequest.$_createMessage);
  static ListBlockedCommentersRequest? _defaultInstance;

  /// Default 30, at most 100.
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

class ListBlockedCommentersResponse extends $pb.GeneratedMessage {
  factory ListBlockedCommentersResponse({
    $core.Iterable<BlockedCommenter>? commenters,
    $0.PageInfo? page,
  }) {
    final result = ListBlockedCommentersResponse._();
    if (commenters != null) result.commenters.addAll(commenters);
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedCommentersResponse._();

  factory ListBlockedCommentersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedCommentersResponse()..mergeFromBuffer(data, registry);
  factory ListBlockedCommentersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedCommentersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedCommentersResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListBlockedCommentersResponse.$_createMessage)
    ..pPM<BlockedCommenter>(1, _omitFieldNames ? '' : 'commenters',
        subBuilder: BlockedCommenter.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedCommentersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedCommentersResponse copyWith(
          void Function(ListBlockedCommentersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListBlockedCommentersResponse))
          as ListBlockedCommentersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedCommentersResponse() / ListBlockedCommentersResponse.new instead')
  static ListBlockedCommentersResponse create() =>
      ListBlockedCommentersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListBlockedCommentersResponse._();
  @$core.override
  ListBlockedCommentersResponse createEmptyInstance() =>
      ListBlockedCommentersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedCommentersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedCommentersResponse>(
          ListBlockedCommentersResponse.$_createMessage);
  static ListBlockedCommentersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<BlockedCommenter> get commenters => $_getList(0);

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

/// One reaction of one person.
class Reaction extends $pb.GeneratedMessage {
  factory Reaction({
    ReactionKind? kind,
    $core.String? emoji,
    ReactionEmoji? custom,
  }) {
    final result = Reaction._();
    if (kind != null) result.kind = kind;
    if (emoji != null) result.emoji = emoji;
    if (custom != null) result.custom = custom;
    return result;
  }

  Reaction._();

  factory Reaction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reaction()..mergeFromBuffer(data, registry);
  factory Reaction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reaction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Reaction',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Reaction.$_createMessage)
    ..aE<ReactionKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: ReactionKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOM<ReactionEmoji>(3, _omitFieldNames ? '' : 'custom',
        subBuilder: ReactionEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reaction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reaction copyWith(void Function(Reaction) updates) =>
      super.copyWith((message) => updates(message as Reaction)) as Reaction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Reaction() / Reaction.new instead')
  static Reaction create() => Reaction._();
  static $pb.GeneratedMessage $_createMessage() => Reaction._();
  @$core.override
  Reaction createEmptyInstance() => Reaction._();
  @$core.pragma('dart2js:noInline')
  static Reaction getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Reaction>(Reaction.$_createMessage);
  static Reaction? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(ReactionKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// For kind EMOJI: one Unicode emoji ("🎉") or a custom emoji's shortcode
  /// with colons (":neko:", any case in requests, lowercase in responses).
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// For a custom emoji, how to draw it. Set in responses; ignored in requests.
  @$pb.TagNumber(3)
  ReactionEmoji get custom => $_getN(2);
  @$pb.TagNumber(3)
  set custom(ReactionEmoji value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCustom() => $_has(2);
  @$pb.TagNumber(3)
  void clearCustom() => $_clearField(3);
  @$pb.TagNumber(3)
  ReactionEmoji ensureCustom() => $_ensure(2);
}

/// A custom emoji as reactions show it: enough to draw it without asking the
/// emoji domain.
class ReactionEmoji extends $pb.GeneratedMessage {
  factory ReactionEmoji({
    $core.String? name,
    $0.Image? image,
    $core.String? staticUrl,
    $core.bool? animated,
    $core.bool? sensitive,
    $core.bool? available,
  }) {
    final result = ReactionEmoji._();
    if (name != null) result.name = name;
    if (image != null) result.image = image;
    if (staticUrl != null) result.staticUrl = staticUrl;
    if (animated != null) result.animated = animated;
    if (sensitive != null) result.sensitive = sensitive;
    if (available != null) result.available = available;
    return result;
  }

  ReactionEmoji._();

  factory ReactionEmoji.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionEmoji()..mergeFromBuffer(data, registry);
  factory ReactionEmoji.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionEmoji()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionEmoji',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactionEmoji.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'staticUrl')
    ..aOB(4, _omitFieldNames ? '' : 'animated')
    ..aOB(5, _omitFieldNames ? '' : 'sensitive')
    ..aOB(6, _omitFieldNames ? '' : 'available')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionEmoji clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionEmoji copyWith(void Function(ReactionEmoji) updates) =>
      super.copyWith((message) => updates(message as ReactionEmoji))
          as ReactionEmoji;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionEmoji() / ReactionEmoji.new instead')
  static ReactionEmoji create() => ReactionEmoji._();
  static $pb.GeneratedMessage $_createMessage() => ReactionEmoji._();
  @$core.override
  ReactionEmoji createEmptyInstance() => ReactionEmoji._();
  @$core.pragma('dart2js:noInline')
  static ReactionEmoji getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionEmoji>(
          ReactionEmoji.$_createMessage);
  static ReactionEmoji? _defaultInstance;

  /// The shortcode without colons, lowercase.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// The picture: `url` is the animated WebP of an animated emoji and the
  /// largest still otherwise; `variants` are stills by longest edge. Unset
  /// when the emoji is not available.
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

  /// A still rendition, for people who asked for less movement (the same as
  /// `image.url` for a still emoji). Empty when not available.
  @$pb.TagNumber(3)
  $core.String get staticUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set staticUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStaticUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearStaticUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get animated => $_getBF(3);
  @$pb.TagNumber(4)
  set animated($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnimated() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnimated() => $_clearField(4);

  /// Not for every eye: blur or hide it unless the viewer asked for
  /// sensitive content.
  @$pb.TagNumber(5)
  $core.bool get sensitive => $_getBF(4);
  @$pb.TagNumber(5)
  set sensitive($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSensitive() => $_has(4);
  @$pb.TagNumber(5)
  void clearSensitive() => $_clearField(5);

  /// False when the emoji left the catalogue (disabled, deleted, renamed)
  /// after people reacted with it: show `:name:` as text. Its reactions keep
  /// counting and can be taken back; it cannot be added any more.
  @$pb.TagNumber(6)
  $core.bool get available => $_getBF(5);
  @$pb.TagNumber(6)
  set available($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAvailable() => $_has(5);
  @$pb.TagNumber(6)
  void clearAvailable() => $_clearField(6);
}

class EmojiCount extends $pb.GeneratedMessage {
  factory EmojiCount({
    $core.String? emoji,
    $fixnum.Int64? count,
    ReactionEmoji? custom,
  }) {
    final result = EmojiCount._();
    if (emoji != null) result.emoji = emoji;
    if (count != null) result.count = count;
    if (custom != null) result.custom = custom;
    return result;
  }

  EmojiCount._();

  factory EmojiCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiCount()..mergeFromBuffer(data, registry);
  factory EmojiCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EmojiCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EmojiCount',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: EmojiCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..aInt64(2, _omitFieldNames ? '' : 'count')
    ..aOM<ReactionEmoji>(3, _omitFieldNames ? '' : 'custom',
        subBuilder: ReactionEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EmojiCount copyWith(void Function(EmojiCount) updates) =>
      super.copyWith((message) => updates(message as EmojiCount)) as EmojiCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EmojiCount() / EmojiCount.new instead')
  static EmojiCount create() => EmojiCount._();
  static $pb.GeneratedMessage $_createMessage() => EmojiCount._();
  @$core.override
  EmojiCount createEmptyInstance() => EmojiCount._();
  @$core.pragma('dart2js:noInline')
  static EmojiCount getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EmojiCount>(EmojiCount.$_createMessage);
  static EmojiCount? _defaultInstance;

  /// As in `Reaction.emoji`.
  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get count => $_getI64(1);
  @$pb.TagNumber(2)
  set count($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);

  /// For a custom emoji, how to draw it.
  @$pb.TagNumber(3)
  ReactionEmoji get custom => $_getN(2);
  @$pb.TagNumber(3)
  set custom(ReactionEmoji value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCustom() => $_has(2);
  @$pb.TagNumber(3)
  void clearCustom() => $_clearField(3);
  @$pb.TagNumber(3)
  ReactionEmoji ensureCustom() => $_ensure(2);
}

/// How a subject takes reactions, for the controls that offer them.
class ReactionRules extends $pb.GeneratedMessage {
  factory ReactionRules({
    $core.bool? emoji,
    $core.bool? multiple,
    $core.int? maxPerPerson,
    $core.int? maxDistinctEmoji,
    $core.bool? customEmoji,
    $core.bool? sensitiveEmoji,
  }) {
    final result = ReactionRules._();
    if (emoji != null) result.emoji = emoji;
    if (multiple != null) result.multiple = multiple;
    if (maxPerPerson != null) result.maxPerPerson = maxPerPerson;
    if (maxDistinctEmoji != null) result.maxDistinctEmoji = maxDistinctEmoji;
    if (customEmoji != null) result.customEmoji = customEmoji;
    if (sensitiveEmoji != null) result.sensitiveEmoji = sensitiveEmoji;
    return result;
  }

  ReactionRules._();

  factory ReactionRules.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionRules()..mergeFromBuffer(data, registry);
  factory ReactionRules.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionRules()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionRules',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactionRules.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'emoji')
    ..aOB(2, _omitFieldNames ? '' : 'multiple')
    ..aI(3, _omitFieldNames ? '' : 'maxPerPerson')
    ..aI(4, _omitFieldNames ? '' : 'maxDistinctEmoji')
    ..aOB(5, _omitFieldNames ? '' : 'customEmoji')
    ..aOB(6, _omitFieldNames ? '' : 'sensitiveEmoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionRules clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionRules copyWith(void Function(ReactionRules) updates) =>
      super.copyWith((message) => updates(message as ReactionRules))
          as ReactionRules;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionRules() / ReactionRules.new instead')
  static ReactionRules create() => ReactionRules._();
  static $pb.GeneratedMessage $_createMessage() => ReactionRules._();
  @$core.override
  ReactionRules createEmptyInstance() => ReactionRules._();
  @$core.pragma('dart2js:noInline')
  static ReactionRules getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionRules>(
          ReactionRules.$_createMessage);
  static ReactionRules? _defaultInstance;

  /// Whether emoji are taken at all (comments take likes and dislikes only).
  @$pb.TagNumber(1)
  $core.bool get emoji => $_getBF(0);
  @$pb.TagNumber(1)
  set emoji($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  /// Whether one person may hold several distinct emoji at once. When false,
  /// a new reaction replaces the person's previous one.
  @$pb.TagNumber(2)
  $core.bool get multiple => $_getBF(1);
  @$pb.TagNumber(2)
  set multiple($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMultiple() => $_has(1);
  @$pb.TagNumber(2)
  void clearMultiple() => $_clearField(2);

  /// Emoji one person may hold on the subject at once (1 unless `multiple`).
  @$pb.TagNumber(3)
  $core.int get maxPerPerson => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxPerPerson($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxPerPerson() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxPerPerson() => $_clearField(3);

  /// Distinct emoji the subject may carry. When reached, only emoji already
  /// on it can be added.
  @$pb.TagNumber(4)
  $core.int get maxDistinctEmoji => $_getIZ(3);
  @$pb.TagNumber(4)
  set maxDistinctEmoji($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMaxDistinctEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearMaxDistinctEmoji() => $_clearField(4);

  /// Whether custom emoji are taken (the owner may turn them off).
  @$pb.TagNumber(5)
  $core.bool get customEmoji => $_getBF(4);
  @$pb.TagNumber(5)
  set customEmoji($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCustomEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearCustomEmoji() => $_clearField(5);

  /// Whether custom emoji flagged sensitive are taken (off unless the owner
  /// allows them; never on content that belongs to nobody).
  @$pb.TagNumber(6)
  $core.bool get sensitiveEmoji => $_getBF(5);
  @$pb.TagNumber(6)
  set sensitiveEmoji($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSensitiveEmoji() => $_has(5);
  @$pb.TagNumber(6)
  void clearSensitiveEmoji() => $_clearField(6);
}

/// Reaction counts of a subject, plus the caller's own reactions.
class ReactionSummary extends $pb.GeneratedMessage {
  factory ReactionSummary({
    $fixnum.Int64? likeCount,
    $fixnum.Int64? dislikeCount,
    $core.Iterable<EmojiCount>? emojiCounts,
    $fixnum.Int64? emojiTotal,
    Reaction? viewerReaction,
    $core.Iterable<Reaction>? viewerReactions,
    ReactionRules? rules,
    $core.int? distinctEmoji,
  }) {
    final result = ReactionSummary._();
    if (likeCount != null) result.likeCount = likeCount;
    if (dislikeCount != null) result.dislikeCount = dislikeCount;
    if (emojiCounts != null) result.emojiCounts.addAll(emojiCounts);
    if (emojiTotal != null) result.emojiTotal = emojiTotal;
    if (viewerReaction != null) result.viewerReaction = viewerReaction;
    if (viewerReactions != null) result.viewerReactions.addAll(viewerReactions);
    if (rules != null) result.rules = rules;
    if (distinctEmoji != null) result.distinctEmoji = distinctEmoji;
    return result;
  }

  ReactionSummary._();

  factory ReactionSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionSummary()..mergeFromBuffer(data, registry);
  factory ReactionSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionSummary',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactionSummary.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(2, _omitFieldNames ? '' : 'dislikeCount')
    ..pPM<EmojiCount>(3, _omitFieldNames ? '' : 'emojiCounts',
        subBuilder: EmojiCount.$_createMessage)
    ..aInt64(4, _omitFieldNames ? '' : 'emojiTotal')
    ..aOM<Reaction>(5, _omitFieldNames ? '' : 'viewerReaction',
        subBuilder: Reaction.$_createMessage)
    ..pPM<Reaction>(6, _omitFieldNames ? '' : 'viewerReactions',
        subBuilder: Reaction.$_createMessage)
    ..aOM<ReactionRules>(7, _omitFieldNames ? '' : 'rules',
        subBuilder: ReactionRules.$_createMessage)
    ..aI(8, _omitFieldNames ? '' : 'distinctEmoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionSummary copyWith(void Function(ReactionSummary) updates) =>
      super.copyWith((message) => updates(message as ReactionSummary))
          as ReactionSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionSummary() / ReactionSummary.new instead')
  static ReactionSummary create() => ReactionSummary._();
  static $pb.GeneratedMessage $_createMessage() => ReactionSummary._();
  @$core.override
  ReactionSummary createEmptyInstance() => ReactionSummary._();
  @$core.pragma('dart2js:noInline')
  static ReactionSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionSummary>(
          ReactionSummary.$_createMessage);
  static ReactionSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get likeCount => $_getI64(0);
  @$pb.TagNumber(1)
  set likeCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLikeCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearLikeCount() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get dislikeCount => $_getI64(1);
  @$pb.TagNumber(2)
  set dislikeCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDislikeCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearDislikeCount() => $_clearField(2);

  /// The most used emoji first; at most 20, or every one of them once the
  /// subject carries as many distinct emoji as it may (`rules.max_distinct_emoji`),
  /// so that a client can offer exactly those.
  @$pb.TagNumber(3)
  $pb.PbList<EmojiCount> get emojiCounts => $_getList(2);

  /// Total emoji reactions, including emoji beyond the listed ones.
  @$pb.TagNumber(4)
  $fixnum.Int64 get emojiTotal => $_getI64(3);
  @$pb.TagNumber(4)
  set emojiTotal($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmojiTotal() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmojiTotal() => $_clearField(4);

  /// The caller's reaction. On a subject that takes several: their like or
  /// dislike if they gave one, otherwise their newest emoji. Unset for
  /// guests, in realtime events, and when the caller did not react.
  @$pb.TagNumber(5)
  Reaction get viewerReaction => $_getN(4);
  @$pb.TagNumber(5)
  set viewerReaction(Reaction value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasViewerReaction() => $_has(4);
  @$pb.TagNumber(5)
  void clearViewerReaction() => $_clearField(5);
  @$pb.TagNumber(5)
  Reaction ensureViewerReaction() => $_ensure(4);

  /// Every reaction of the caller, oldest first (at most one unless
  /// `rules.multiple`). Empty for guests and in realtime events.
  @$pb.TagNumber(6)
  $pb.PbList<Reaction> get viewerReactions => $_getList(5);

  /// How the subject takes reactions. Unset in realtime events.
  @$pb.TagNumber(7)
  ReactionRules get rules => $_getN(6);
  @$pb.TagNumber(7)
  set rules(ReactionRules value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasRules() => $_has(6);
  @$pb.TagNumber(7)
  void clearRules() => $_clearField(7);
  @$pb.TagNumber(7)
  ReactionRules ensureRules() => $_ensure(6);

  /// How many distinct emoji the subject carries.
  @$pb.TagNumber(8)
  $core.int get distinctEmoji => $_getIZ(7);
  @$pb.TagNumber(8)
  set distinctEmoji($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDistinctEmoji() => $_has(7);
  @$pb.TagNumber(8)
  void clearDistinctEmoji() => $_clearField(8);
}

/// Someone who reacted to a subject. On a subject that takes several
/// reactions per person, each of their emoji is its own entry.
class Reactor extends $pb.GeneratedMessage {
  factory Reactor({
    $0.UserSummary? user,
    Reaction? reaction,
    $1.Timestamp? reactedAt,
  }) {
    final result = Reactor._();
    if (user != null) result.user = user;
    if (reaction != null) result.reaction = reaction;
    if (reactedAt != null) result.reactedAt = reactedAt;
    return result;
  }

  Reactor._();

  factory Reactor.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reactor()..mergeFromBuffer(data, registry);
  factory Reactor.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reactor()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Reactor',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Reactor.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Reaction>(2, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'reactedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reactor clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reactor copyWith(void Function(Reactor) updates) =>
      super.copyWith((message) => updates(message as Reactor)) as Reactor;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Reactor() / Reactor.new instead')
  static Reactor create() => Reactor._();
  static $pb.GeneratedMessage $_createMessage() => Reactor._();
  @$core.override
  Reactor createEmptyInstance() => Reactor._();
  @$core.pragma('dart2js:noInline')
  static Reactor getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Reactor>(Reactor.$_createMessage);
  static Reactor? _defaultInstance;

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
  Reaction get reaction => $_getN(1);
  @$pb.TagNumber(2)
  set reaction(Reaction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReaction() => $_has(1);
  @$pb.TagNumber(2)
  void clearReaction() => $_clearField(2);
  @$pb.TagNumber(2)
  Reaction ensureReaction() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get reactedAt => $_getN(2);
  @$pb.TagNumber(3)
  set reactedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReactedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearReactedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureReactedAt() => $_ensure(2);
}

/// A subject the caller reacted to.
class ReactedSubject extends $pb.GeneratedMessage {
  factory ReactedSubject({
    SubjectPreview? subject,
    Reaction? reaction,
    $1.Timestamp? reactedAt,
  }) {
    final result = ReactedSubject._();
    if (subject != null) result.subject = subject;
    if (reaction != null) result.reaction = reaction;
    if (reactedAt != null) result.reactedAt = reactedAt;
    return result;
  }

  ReactedSubject._();

  factory ReactedSubject.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactedSubject()..mergeFromBuffer(data, registry);
  factory ReactedSubject.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactedSubject()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactedSubject',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactedSubject.$_createMessage)
    ..aOM<SubjectPreview>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectPreview.$_createMessage)
    ..aOM<Reaction>(2, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'reactedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactedSubject clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactedSubject copyWith(void Function(ReactedSubject) updates) =>
      super.copyWith((message) => updates(message as ReactedSubject))
          as ReactedSubject;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactedSubject() / ReactedSubject.new instead')
  static ReactedSubject create() => ReactedSubject._();
  static $pb.GeneratedMessage $_createMessage() => ReactedSubject._();
  @$core.override
  ReactedSubject createEmptyInstance() => ReactedSubject._();
  @$core.pragma('dart2js:noInline')
  static ReactedSubject getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactedSubject>(
          ReactedSubject.$_createMessage);
  static ReactedSubject? _defaultInstance;

  @$pb.TagNumber(1)
  SubjectPreview get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject(SubjectPreview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  SubjectPreview ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  Reaction get reaction => $_getN(1);
  @$pb.TagNumber(2)
  set reaction(Reaction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReaction() => $_has(1);
  @$pb.TagNumber(2)
  void clearReaction() => $_clearField(2);
  @$pb.TagNumber(2)
  Reaction ensureReaction() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get reactedAt => $_getN(2);
  @$pb.TagNumber(3)
  set reactedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReactedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearReactedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureReactedAt() => $_ensure(2);
}

/// How the caller wants reactions to their own content. Applies to every
/// subject they own, from the next reaction on (reactions already given
/// stay).
class ReactionSettings extends $pb.GeneratedMessage {
  factory ReactionSettings({
    $core.bool? customEmoji,
    $core.bool? sensitiveEmoji,
  }) {
    final result = ReactionSettings._();
    if (customEmoji != null) result.customEmoji = customEmoji;
    if (sensitiveEmoji != null) result.sensitiveEmoji = sensitiveEmoji;
    return result;
  }

  ReactionSettings._();

  factory ReactionSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionSettings()..mergeFromBuffer(data, registry);
  factory ReactionSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionSettings',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactionSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'customEmoji')
    ..aOB(2, _omitFieldNames ? '' : 'sensitiveEmoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionSettings copyWith(void Function(ReactionSettings) updates) =>
      super.copyWith((message) => updates(message as ReactionSettings))
          as ReactionSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionSettings() / ReactionSettings.new instead')
  static ReactionSettings create() => ReactionSettings._();
  static $pb.GeneratedMessage $_createMessage() => ReactionSettings._();
  @$core.override
  ReactionSettings createEmptyInstance() => ReactionSettings._();
  @$core.pragma('dart2js:noInline')
  static ReactionSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionSettings>(
          ReactionSettings.$_createMessage);
  static ReactionSettings? _defaultInstance;

  /// Custom emoji may be used. Default true.
  @$pb.TagNumber(1)
  $core.bool get customEmoji => $_getBF(0);
  @$pb.TagNumber(1)
  set customEmoji($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCustomEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearCustomEmoji() => $_clearField(1);

  /// Custom emoji flagged sensitive may be used too. Default false.
  @$pb.TagNumber(2)
  $core.bool get sensitiveEmoji => $_getBF(1);
  @$pb.TagNumber(2)
  set sensitiveEmoji($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSensitiveEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearSensitiveEmoji() => $_clearField(2);
}

class SetReactionRequest extends $pb.GeneratedMessage {
  factory SetReactionRequest({
    $0.SubjectRef? subject,
    Reaction? reaction,
  }) {
    final result = SetReactionRequest._();
    if (subject != null) result.subject = subject;
    if (reaction != null) result.reaction = reaction;
    return result;
  }

  SetReactionRequest._();

  factory SetReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReactionRequest()..mergeFromBuffer(data, registry);
  factory SetReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReactionRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SetReactionRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOM<Reaction>(2, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReactionRequest copyWith(void Function(SetReactionRequest) updates) =>
      super.copyWith((message) => updates(message as SetReactionRequest))
          as SetReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetReactionRequest() / SetReactionRequest.new instead')
  static SetReactionRequest create() => SetReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetReactionRequest._();
  @$core.override
  SetReactionRequest createEmptyInstance() => SetReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static SetReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReactionRequest>(
          SetReactionRequest.$_createMessage);
  static SetReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  Reaction get reaction => $_getN(1);
  @$pb.TagNumber(2)
  set reaction(Reaction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReaction() => $_has(1);
  @$pb.TagNumber(2)
  void clearReaction() => $_clearField(2);
  @$pb.TagNumber(2)
  Reaction ensureReaction() => $_ensure(1);
}

class SetReactionResponse extends $pb.GeneratedMessage {
  factory SetReactionResponse({
    ReactionSummary? reactions,
  }) {
    final result = SetReactionResponse._();
    if (reactions != null) result.reactions = reactions;
    return result;
  }

  SetReactionResponse._();

  factory SetReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReactionResponse()..mergeFromBuffer(data, registry);
  factory SetReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReactionResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SetReactionResponse.$_createMessage)
    ..aOM<ReactionSummary>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReactionResponse copyWith(void Function(SetReactionResponse) updates) =>
      super.copyWith((message) => updates(message as SetReactionResponse))
          as SetReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetReactionResponse() / SetReactionResponse.new instead')
  static SetReactionResponse create() => SetReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetReactionResponse._();
  @$core.override
  SetReactionResponse createEmptyInstance() => SetReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static SetReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReactionResponse>(
          SetReactionResponse.$_createMessage);
  static SetReactionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionSummary get reactions => $_getN(0);
  @$pb.TagNumber(1)
  set reactions(ReactionSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReactions() => $_has(0);
  @$pb.TagNumber(1)
  void clearReactions() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSummary ensureReactions() => $_ensure(0);
}

class RemoveReactionRequest extends $pb.GeneratedMessage {
  factory RemoveReactionRequest({
    $0.SubjectRef? subject,
    Reaction? reaction,
  }) {
    final result = RemoveReactionRequest._();
    if (subject != null) result.subject = subject;
    if (reaction != null) result.reaction = reaction;
    return result;
  }

  RemoveReactionRequest._();

  factory RemoveReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionRequest()..mergeFromBuffer(data, registry);
  factory RemoveReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveReactionRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RemoveReactionRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOM<Reaction>(2, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveReactionRequest copyWith(
          void Function(RemoveReactionRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveReactionRequest))
          as RemoveReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveReactionRequest() / RemoveReactionRequest.new instead')
  static RemoveReactionRequest create() => RemoveReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveReactionRequest._();
  @$core.override
  RemoveReactionRequest createEmptyInstance() => RemoveReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveReactionRequest>(
          RemoveReactionRequest.$_createMessage);
  static RemoveReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// Only this reaction (a like, a dislike, or one emoji); unset takes back
  /// every reaction of the caller to the subject.
  @$pb.TagNumber(2)
  Reaction get reaction => $_getN(1);
  @$pb.TagNumber(2)
  set reaction(Reaction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReaction() => $_has(1);
  @$pb.TagNumber(2)
  void clearReaction() => $_clearField(2);
  @$pb.TagNumber(2)
  Reaction ensureReaction() => $_ensure(1);
}

class RemoveReactionResponse extends $pb.GeneratedMessage {
  factory RemoveReactionResponse({
    ReactionSummary? reactions,
  }) {
    final result = RemoveReactionResponse._();
    if (reactions != null) result.reactions = reactions;
    return result;
  }

  RemoveReactionResponse._();

  factory RemoveReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionResponse()..mergeFromBuffer(data, registry);
  factory RemoveReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveReactionResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RemoveReactionResponse.$_createMessage)
    ..aOM<ReactionSummary>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveReactionResponse copyWith(
          void Function(RemoveReactionResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveReactionResponse))
          as RemoveReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveReactionResponse() / RemoveReactionResponse.new instead')
  static RemoveReactionResponse create() => RemoveReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveReactionResponse._();
  @$core.override
  RemoveReactionResponse createEmptyInstance() => RemoveReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveReactionResponse>(
          RemoveReactionResponse.$_createMessage);
  static RemoveReactionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionSummary get reactions => $_getN(0);
  @$pb.TagNumber(1)
  set reactions(ReactionSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReactions() => $_has(0);
  @$pb.TagNumber(1)
  void clearReactions() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSummary ensureReactions() => $_ensure(0);
}

class ListReactionsRequest extends $pb.GeneratedMessage {
  factory ListReactionsRequest({
    $0.SubjectRef? subject,
    ReactionKind? kind,
    $core.String? emoji,
    $0.PageRequest? page,
  }) {
    final result = ListReactionsRequest._();
    if (subject != null) result.subject = subject;
    if (kind != null) result.kind = kind;
    if (emoji != null) result.emoji = emoji;
    if (page != null) result.page = page;
    return result;
  }

  ListReactionsRequest._();

  factory ListReactionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReactionsRequest()..mergeFromBuffer(data, registry);
  factory ListReactionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReactionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReactionsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListReactionsRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aE<ReactionKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: ReactionKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReactionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReactionsRequest copyWith(void Function(ListReactionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListReactionsRequest))
          as ListReactionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReactionsRequest() / ListReactionsRequest.new instead')
  static ListReactionsRequest create() => ListReactionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListReactionsRequest._();
  @$core.override
  ListReactionsRequest createEmptyInstance() => ListReactionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListReactionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReactionsRequest>(
          ListReactionsRequest.$_createMessage);
  static ListReactionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// LIKE (owner only), EMOJI, or unspecified for everything the caller may
  /// see: emoji reactions, plus likes for the owner.
  @$pb.TagNumber(2)
  ReactionKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(ReactionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// With kind EMOJI: only this emoji (as in `Reaction.emoji`).
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// Default 30, at most 100.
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

class ListReactionsResponse extends $pb.GeneratedMessage {
  factory ListReactionsResponse({
    $core.Iterable<Reactor>? reactors,
    $0.PageInfo? page,
  }) {
    final result = ListReactionsResponse._();
    if (reactors != null) result.reactors.addAll(reactors);
    if (page != null) result.page = page;
    return result;
  }

  ListReactionsResponse._();

  factory ListReactionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReactionsResponse()..mergeFromBuffer(data, registry);
  factory ListReactionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReactionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReactionsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListReactionsResponse.$_createMessage)
    ..pPM<Reactor>(1, _omitFieldNames ? '' : 'reactors',
        subBuilder: Reactor.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReactionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReactionsResponse copyWith(
          void Function(ListReactionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListReactionsResponse))
          as ListReactionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReactionsResponse() / ListReactionsResponse.new instead')
  static ListReactionsResponse create() => ListReactionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListReactionsResponse._();
  @$core.override
  ListReactionsResponse createEmptyInstance() => ListReactionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListReactionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReactionsResponse>(
          ListReactionsResponse.$_createMessage);
  static ListReactionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Reactor> get reactors => $_getList(0);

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

class ListMyReactionsRequest extends $pb.GeneratedMessage {
  factory ListMyReactionsRequest({
    $0.SubjectType? subjectType,
    ReactionKind? kind,
    $0.PageRequest? page,
  }) {
    final result = ListMyReactionsRequest._();
    if (subjectType != null) result.subjectType = subjectType;
    if (kind != null) result.kind = kind;
    if (page != null) result.page = page;
    return result;
  }

  ListMyReactionsRequest._();

  factory ListMyReactionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReactionsRequest()..mergeFromBuffer(data, registry);
  factory ListMyReactionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReactionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyReactionsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyReactionsRequest.$_createMessage)
    ..aE<$0.SubjectType>(1, _omitFieldNames ? '' : 'subjectType',
        enumValues: $0.SubjectType.values)
    ..aE<ReactionKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: ReactionKind.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReactionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReactionsRequest copyWith(
          void Function(ListMyReactionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyReactionsRequest))
          as ListMyReactionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyReactionsRequest() / ListMyReactionsRequest.new instead')
  static ListMyReactionsRequest create() => ListMyReactionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyReactionsRequest._();
  @$core.override
  ListMyReactionsRequest createEmptyInstance() => ListMyReactionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyReactionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyReactionsRequest>(
          ListMyReactionsRequest.$_createMessage);
  static ListMyReactionsRequest? _defaultInstance;

  /// Only subjects of this type; unspecified = every type.
  @$pb.TagNumber(1)
  $0.SubjectType get subjectType => $_getN(0);
  @$pb.TagNumber(1)
  set subjectType($0.SubjectType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubjectType() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubjectType() => $_clearField(1);

  /// Only reactions of this kind; unspecified = every kind.
  @$pb.TagNumber(2)
  ReactionKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(ReactionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Default 30, at most 100.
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

class ListMyReactionsResponse extends $pb.GeneratedMessage {
  factory ListMyReactionsResponse({
    $core.Iterable<ReactedSubject>? subjects,
    $0.PageInfo? page,
  }) {
    final result = ListMyReactionsResponse._();
    if (subjects != null) result.subjects.addAll(subjects);
    if (page != null) result.page = page;
    return result;
  }

  ListMyReactionsResponse._();

  factory ListMyReactionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReactionsResponse()..mergeFromBuffer(data, registry);
  factory ListMyReactionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReactionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyReactionsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyReactionsResponse.$_createMessage)
    ..pPM<ReactedSubject>(1, _omitFieldNames ? '' : 'subjects',
        subBuilder: ReactedSubject.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReactionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReactionsResponse copyWith(
          void Function(ListMyReactionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyReactionsResponse))
          as ListMyReactionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyReactionsResponse() / ListMyReactionsResponse.new instead')
  static ListMyReactionsResponse create() => ListMyReactionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyReactionsResponse._();
  @$core.override
  ListMyReactionsResponse createEmptyInstance() => ListMyReactionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyReactionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyReactionsResponse>(
          ListMyReactionsResponse.$_createMessage);
  static ListMyReactionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ReactedSubject> get subjects => $_getList(0);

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

class GetReactionSettingsRequest extends $pb.GeneratedMessage {
  factory GetReactionSettingsRequest() => GetReactionSettingsRequest._();

  GetReactionSettingsRequest._();

  factory GetReactionSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReactionSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetReactionSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReactionSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReactionSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetReactionSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReactionSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReactionSettingsRequest copyWith(
          void Function(GetReactionSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetReactionSettingsRequest))
          as GetReactionSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetReactionSettingsRequest() / GetReactionSettingsRequest.new instead')
  static GetReactionSettingsRequest create() => GetReactionSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetReactionSettingsRequest._();
  @$core.override
  GetReactionSettingsRequest createEmptyInstance() =>
      GetReactionSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetReactionSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetReactionSettingsRequest>(
          GetReactionSettingsRequest.$_createMessage);
  static GetReactionSettingsRequest? _defaultInstance;
}

class GetReactionSettingsResponse extends $pb.GeneratedMessage {
  factory GetReactionSettingsResponse({
    ReactionSettings? settings,
  }) {
    final result = GetReactionSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetReactionSettingsResponse._();

  factory GetReactionSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReactionSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetReactionSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReactionSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReactionSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetReactionSettingsResponse.$_createMessage)
    ..aOM<ReactionSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ReactionSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReactionSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReactionSettingsResponse copyWith(
          void Function(GetReactionSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetReactionSettingsResponse))
          as GetReactionSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetReactionSettingsResponse() / GetReactionSettingsResponse.new instead')
  static GetReactionSettingsResponse create() =>
      GetReactionSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetReactionSettingsResponse._();
  @$core.override
  GetReactionSettingsResponse createEmptyInstance() =>
      GetReactionSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetReactionSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetReactionSettingsResponse>(
          GetReactionSettingsResponse.$_createMessage);
  static GetReactionSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ReactionSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSettings ensureSettings() => $_ensure(0);
}

class UpdateReactionSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateReactionSettingsRequest({
    ReactionSettings? settings,
  }) {
    final result = UpdateReactionSettingsRequest._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateReactionSettingsRequest._();

  factory UpdateReactionSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReactionSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateReactionSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReactionSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateReactionSettingsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateReactionSettingsRequest.$_createMessage)
    ..aOM<ReactionSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ReactionSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReactionSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReactionSettingsRequest copyWith(
          void Function(UpdateReactionSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateReactionSettingsRequest))
          as UpdateReactionSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateReactionSettingsRequest() / UpdateReactionSettingsRequest.new instead')
  static UpdateReactionSettingsRequest create() =>
      UpdateReactionSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateReactionSettingsRequest._();
  @$core.override
  UpdateReactionSettingsRequest createEmptyInstance() =>
      UpdateReactionSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateReactionSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateReactionSettingsRequest>(
          UpdateReactionSettingsRequest.$_createMessage);
  static UpdateReactionSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ReactionSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSettings ensureSettings() => $_ensure(0);
}

class UpdateReactionSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateReactionSettingsResponse({
    ReactionSettings? settings,
  }) {
    final result = UpdateReactionSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateReactionSettingsResponse._();

  factory UpdateReactionSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReactionSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateReactionSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReactionSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateReactionSettingsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateReactionSettingsResponse.$_createMessage)
    ..aOM<ReactionSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ReactionSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReactionSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReactionSettingsResponse copyWith(
          void Function(UpdateReactionSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateReactionSettingsResponse))
          as UpdateReactionSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateReactionSettingsResponse() / UpdateReactionSettingsResponse.new instead')
  static UpdateReactionSettingsResponse create() =>
      UpdateReactionSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateReactionSettingsResponse._();
  @$core.override
  UpdateReactionSettingsResponse createEmptyInstance() =>
      UpdateReactionSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateReactionSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateReactionSettingsResponse>(
          UpdateReactionSettingsResponse.$_createMessage);
  static UpdateReactionSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ReactionSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(ReactionSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSettings ensureSettings() => $_ensure(0);
}

/// A named list of saved subjects. Collections are private to their owner.
/// Every user has a default collection that holds everything they saved;
/// collections they create are subsets of it.
class Collection extends $pb.GeneratedMessage {
  factory Collection({
    $core.String? id,
    $core.String? name,
    $core.bool? isDefault,
    $core.int? itemCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    $core.bool? containsSubject,
  }) {
    final result = Collection._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (isDefault != null) result.isDefault = isDefault;
    if (itemCount != null) result.itemCount = itemCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (containsSubject != null) result.containsSubject = containsSubject;
    return result;
  }

  Collection._();

  factory Collection.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Collection()..mergeFromBuffer(data, registry);
  factory Collection.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Collection()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Collection',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Collection.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOB(3, _omitFieldNames ? '' : 'isDefault')
    ..aI(4, _omitFieldNames ? '' : 'itemCount')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'containsSubject')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Collection clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Collection copyWith(void Function(Collection) updates) =>
      super.copyWith((message) => updates(message as Collection)) as Collection;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Collection() / Collection.new instead')
  static Collection create() => Collection._();
  static $pb.GeneratedMessage $_createMessage() => Collection._();
  @$core.override
  Collection createEmptyInstance() => Collection._();
  @$core.pragma('dart2js:noInline')
  static Collection getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Collection>(Collection.$_createMessage);
  static Collection? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The default collection is called "saved"; clients show a localized name
  /// for it ("保存済み").
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get isDefault => $_getBF(2);
  @$pb.TagNumber(3)
  set isDefault($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIsDefault() => $_has(2);
  @$pb.TagNumber(3)
  void clearIsDefault() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get itemCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set itemCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasItemCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearItemCount() => $_clearField(4);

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

  /// Whether the subject named in ListCollectionsRequest is in this collection.
  @$pb.TagNumber(7)
  $core.bool get containsSubject => $_getBF(6);
  @$pb.TagNumber(7)
  set containsSubject($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasContainsSubject() => $_has(6);
  @$pb.TagNumber(7)
  void clearContainsSubject() => $_clearField(7);
}

/// A saved subject.
class Bookmark extends $pb.GeneratedMessage {
  factory Bookmark({
    SubjectPreview? subject,
    $1.Timestamp? savedAt,
  }) {
    final result = Bookmark._();
    if (subject != null) result.subject = subject;
    if (savedAt != null) result.savedAt = savedAt;
    return result;
  }

  Bookmark._();

  factory Bookmark.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bookmark()..mergeFromBuffer(data, registry);
  factory Bookmark.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bookmark()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Bookmark',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Bookmark.$_createMessage)
    ..aOM<SubjectPreview>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: SubjectPreview.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'savedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bookmark clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bookmark copyWith(void Function(Bookmark) updates) =>
      super.copyWith((message) => updates(message as Bookmark)) as Bookmark;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Bookmark() / Bookmark.new instead')
  static Bookmark create() => Bookmark._();
  static $pb.GeneratedMessage $_createMessage() => Bookmark._();
  @$core.override
  Bookmark createEmptyInstance() => Bookmark._();
  @$core.pragma('dart2js:noInline')
  static Bookmark getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Bookmark>(Bookmark.$_createMessage);
  static Bookmark? _defaultInstance;

  @$pb.TagNumber(1)
  SubjectPreview get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject(SubjectPreview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  SubjectPreview ensureSubject() => $_ensure(0);

  /// When it was added to the listed collection.
  @$pb.TagNumber(2)
  $1.Timestamp get savedAt => $_getN(1);
  @$pb.TagNumber(2)
  set savedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSavedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearSavedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureSavedAt() => $_ensure(1);
}

class AddBookmarkRequest extends $pb.GeneratedMessage {
  factory AddBookmarkRequest({
    $0.SubjectRef? subject,
    $core.String? collectionId,
  }) {
    final result = AddBookmarkRequest._();
    if (subject != null) result.subject = subject;
    if (collectionId != null) result.collectionId = collectionId;
    return result;
  }

  AddBookmarkRequest._();

  factory AddBookmarkRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBookmarkRequest()..mergeFromBuffer(data, registry);
  factory AddBookmarkRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBookmarkRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddBookmarkRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: AddBookmarkRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'collectionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBookmarkRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBookmarkRequest copyWith(void Function(AddBookmarkRequest) updates) =>
      super.copyWith((message) => updates(message as AddBookmarkRequest))
          as AddBookmarkRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddBookmarkRequest() / AddBookmarkRequest.new instead')
  static AddBookmarkRequest create() => AddBookmarkRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddBookmarkRequest._();
  @$core.override
  AddBookmarkRequest createEmptyInstance() => AddBookmarkRequest._();
  @$core.pragma('dart2js:noInline')
  static AddBookmarkRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddBookmarkRequest>(
          AddBookmarkRequest.$_createMessage);
  static AddBookmarkRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// Empty = the default collection.
  @$pb.TagNumber(2)
  $core.String get collectionId => $_getSZ(1);
  @$pb.TagNumber(2)
  set collectionId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCollectionId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCollectionId() => $_clearField(2);
}

class AddBookmarkResponse extends $pb.GeneratedMessage {
  factory AddBookmarkResponse({
    $fixnum.Int64? bookmarkCount,
  }) {
    final result = AddBookmarkResponse._();
    if (bookmarkCount != null) result.bookmarkCount = bookmarkCount;
    return result;
  }

  AddBookmarkResponse._();

  factory AddBookmarkResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBookmarkResponse()..mergeFromBuffer(data, registry);
  factory AddBookmarkResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBookmarkResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddBookmarkResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: AddBookmarkResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'bookmarkCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBookmarkResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBookmarkResponse copyWith(void Function(AddBookmarkResponse) updates) =>
      super.copyWith((message) => updates(message as AddBookmarkResponse))
          as AddBookmarkResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AddBookmarkResponse() / AddBookmarkResponse.new instead')
  static AddBookmarkResponse create() => AddBookmarkResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddBookmarkResponse._();
  @$core.override
  AddBookmarkResponse createEmptyInstance() => AddBookmarkResponse._();
  @$core.pragma('dart2js:noInline')
  static AddBookmarkResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddBookmarkResponse>(
          AddBookmarkResponse.$_createMessage);
  static AddBookmarkResponse? _defaultInstance;

  /// Users who saved the subject.
  @$pb.TagNumber(1)
  $fixnum.Int64 get bookmarkCount => $_getI64(0);
  @$pb.TagNumber(1)
  set bookmarkCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBookmarkCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearBookmarkCount() => $_clearField(1);
}

class RemoveBookmarkRequest extends $pb.GeneratedMessage {
  factory RemoveBookmarkRequest({
    $0.SubjectRef? subject,
    $core.String? collectionId,
  }) {
    final result = RemoveBookmarkRequest._();
    if (subject != null) result.subject = subject;
    if (collectionId != null) result.collectionId = collectionId;
    return result;
  }

  RemoveBookmarkRequest._();

  factory RemoveBookmarkRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBookmarkRequest()..mergeFromBuffer(data, registry);
  factory RemoveBookmarkRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBookmarkRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveBookmarkRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RemoveBookmarkRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'collectionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBookmarkRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBookmarkRequest copyWith(
          void Function(RemoveBookmarkRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveBookmarkRequest))
          as RemoveBookmarkRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveBookmarkRequest() / RemoveBookmarkRequest.new instead')
  static RemoveBookmarkRequest create() => RemoveBookmarkRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveBookmarkRequest._();
  @$core.override
  RemoveBookmarkRequest createEmptyInstance() => RemoveBookmarkRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveBookmarkRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveBookmarkRequest>(
          RemoveBookmarkRequest.$_createMessage);
  static RemoveBookmarkRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// Empty or the default collection = remove from every collection.
  @$pb.TagNumber(2)
  $core.String get collectionId => $_getSZ(1);
  @$pb.TagNumber(2)
  set collectionId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCollectionId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCollectionId() => $_clearField(2);
}

class RemoveBookmarkResponse extends $pb.GeneratedMessage {
  factory RemoveBookmarkResponse({
    $core.bool? bookmarked,
    $fixnum.Int64? bookmarkCount,
  }) {
    final result = RemoveBookmarkResponse._();
    if (bookmarked != null) result.bookmarked = bookmarked;
    if (bookmarkCount != null) result.bookmarkCount = bookmarkCount;
    return result;
  }

  RemoveBookmarkResponse._();

  factory RemoveBookmarkResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBookmarkResponse()..mergeFromBuffer(data, registry);
  factory RemoveBookmarkResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBookmarkResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveBookmarkResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RemoveBookmarkResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'bookmarked')
    ..aInt64(2, _omitFieldNames ? '' : 'bookmarkCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBookmarkResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBookmarkResponse copyWith(
          void Function(RemoveBookmarkResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveBookmarkResponse))
          as RemoveBookmarkResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveBookmarkResponse() / RemoveBookmarkResponse.new instead')
  static RemoveBookmarkResponse create() => RemoveBookmarkResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveBookmarkResponse._();
  @$core.override
  RemoveBookmarkResponse createEmptyInstance() => RemoveBookmarkResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveBookmarkResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveBookmarkResponse>(
          RemoveBookmarkResponse.$_createMessage);
  static RemoveBookmarkResponse? _defaultInstance;

  /// Whether the subject is still saved (in the default collection).
  @$pb.TagNumber(1)
  $core.bool get bookmarked => $_getBF(0);
  @$pb.TagNumber(1)
  set bookmarked($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBookmarked() => $_has(0);
  @$pb.TagNumber(1)
  void clearBookmarked() => $_clearField(1);

  /// Users who saved the subject.
  @$pb.TagNumber(2)
  $fixnum.Int64 get bookmarkCount => $_getI64(1);
  @$pb.TagNumber(2)
  set bookmarkCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBookmarkCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearBookmarkCount() => $_clearField(2);
}

class ListBookmarksRequest extends $pb.GeneratedMessage {
  factory ListBookmarksRequest({
    $core.String? collectionId,
    $0.SubjectType? subjectType,
    $0.PageRequest? page,
  }) {
    final result = ListBookmarksRequest._();
    if (collectionId != null) result.collectionId = collectionId;
    if (subjectType != null) result.subjectType = subjectType;
    if (page != null) result.page = page;
    return result;
  }

  ListBookmarksRequest._();

  factory ListBookmarksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBookmarksRequest()..mergeFromBuffer(data, registry);
  factory ListBookmarksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBookmarksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBookmarksRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListBookmarksRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'collectionId')
    ..aE<$0.SubjectType>(2, _omitFieldNames ? '' : 'subjectType',
        enumValues: $0.SubjectType.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBookmarksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBookmarksRequest copyWith(void Function(ListBookmarksRequest) updates) =>
      super.copyWith((message) => updates(message as ListBookmarksRequest))
          as ListBookmarksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBookmarksRequest() / ListBookmarksRequest.new instead')
  static ListBookmarksRequest create() => ListBookmarksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBookmarksRequest._();
  @$core.override
  ListBookmarksRequest createEmptyInstance() => ListBookmarksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBookmarksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBookmarksRequest>(
          ListBookmarksRequest.$_createMessage);
  static ListBookmarksRequest? _defaultInstance;

  /// Empty = the default collection (everything saved).
  @$pb.TagNumber(1)
  $core.String get collectionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set collectionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCollectionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCollectionId() => $_clearField(1);

  /// Only subjects of this type; unspecified = every type.
  @$pb.TagNumber(2)
  $0.SubjectType get subjectType => $_getN(1);
  @$pb.TagNumber(2)
  set subjectType($0.SubjectType value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubjectType() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubjectType() => $_clearField(2);

  /// Default 30, at most 100.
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

class ListBookmarksResponse extends $pb.GeneratedMessage {
  factory ListBookmarksResponse({
    $core.Iterable<Bookmark>? bookmarks,
    $0.PageInfo? page,
  }) {
    final result = ListBookmarksResponse._();
    if (bookmarks != null) result.bookmarks.addAll(bookmarks);
    if (page != null) result.page = page;
    return result;
  }

  ListBookmarksResponse._();

  factory ListBookmarksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBookmarksResponse()..mergeFromBuffer(data, registry);
  factory ListBookmarksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBookmarksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBookmarksResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListBookmarksResponse.$_createMessage)
    ..pPM<Bookmark>(1, _omitFieldNames ? '' : 'bookmarks',
        subBuilder: Bookmark.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBookmarksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBookmarksResponse copyWith(
          void Function(ListBookmarksResponse) updates) =>
      super.copyWith((message) => updates(message as ListBookmarksResponse))
          as ListBookmarksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBookmarksResponse() / ListBookmarksResponse.new instead')
  static ListBookmarksResponse create() => ListBookmarksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBookmarksResponse._();
  @$core.override
  ListBookmarksResponse createEmptyInstance() => ListBookmarksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBookmarksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBookmarksResponse>(
          ListBookmarksResponse.$_createMessage);
  static ListBookmarksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Bookmark> get bookmarks => $_getList(0);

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

class ListCollectionsRequest extends $pb.GeneratedMessage {
  factory ListCollectionsRequest({
    $0.SubjectRef? subject,
  }) {
    final result = ListCollectionsRequest._();
    if (subject != null) result.subject = subject;
    return result;
  }

  ListCollectionsRequest._();

  factory ListCollectionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCollectionsRequest()..mergeFromBuffer(data, registry);
  factory ListCollectionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCollectionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCollectionsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListCollectionsRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCollectionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCollectionsRequest copyWith(
          void Function(ListCollectionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListCollectionsRequest))
          as ListCollectionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCollectionsRequest() / ListCollectionsRequest.new instead')
  static ListCollectionsRequest create() => ListCollectionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCollectionsRequest._();
  @$core.override
  ListCollectionsRequest createEmptyInstance() => ListCollectionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCollectionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCollectionsRequest>(
          ListCollectionsRequest.$_createMessage);
  static ListCollectionsRequest? _defaultInstance;

  /// Optional: fill `Collection.contains_subject` for this subject.
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);
}

class ListCollectionsResponse extends $pb.GeneratedMessage {
  factory ListCollectionsResponse({
    $core.Iterable<Collection>? collections,
  }) {
    final result = ListCollectionsResponse._();
    if (collections != null) result.collections.addAll(collections);
    return result;
  }

  ListCollectionsResponse._();

  factory ListCollectionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCollectionsResponse()..mergeFromBuffer(data, registry);
  factory ListCollectionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCollectionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCollectionsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListCollectionsResponse.$_createMessage)
    ..pPM<Collection>(1, _omitFieldNames ? '' : 'collections',
        subBuilder: Collection.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCollectionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCollectionsResponse copyWith(
          void Function(ListCollectionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListCollectionsResponse))
          as ListCollectionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCollectionsResponse() / ListCollectionsResponse.new instead')
  static ListCollectionsResponse create() => ListCollectionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCollectionsResponse._();
  @$core.override
  ListCollectionsResponse createEmptyInstance() => ListCollectionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCollectionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCollectionsResponse>(
          ListCollectionsResponse.$_createMessage);
  static ListCollectionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Collection> get collections => $_getList(0);
}

class CreateCollectionRequest extends $pb.GeneratedMessage {
  factory CreateCollectionRequest({
    $core.String? name,
  }) {
    final result = CreateCollectionRequest._();
    if (name != null) result.name = name;
    return result;
  }

  CreateCollectionRequest._();

  factory CreateCollectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCollectionRequest()..mergeFromBuffer(data, registry);
  factory CreateCollectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCollectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCollectionRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateCollectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCollectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCollectionRequest copyWith(
          void Function(CreateCollectionRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCollectionRequest))
          as CreateCollectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCollectionRequest() / CreateCollectionRequest.new instead')
  static CreateCollectionRequest create() => CreateCollectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCollectionRequest._();
  @$core.override
  CreateCollectionRequest createEmptyInstance() => CreateCollectionRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCollectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCollectionRequest>(
          CreateCollectionRequest.$_createMessage);
  static CreateCollectionRequest? _defaultInstance;

  /// 1 to 50 characters; unique among the caller's collections (ignoring case).
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);
}

class CreateCollectionResponse extends $pb.GeneratedMessage {
  factory CreateCollectionResponse({
    Collection? collection,
  }) {
    final result = CreateCollectionResponse._();
    if (collection != null) result.collection = collection;
    return result;
  }

  CreateCollectionResponse._();

  factory CreateCollectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCollectionResponse()..mergeFromBuffer(data, registry);
  factory CreateCollectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCollectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCollectionResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateCollectionResponse.$_createMessage)
    ..aOM<Collection>(1, _omitFieldNames ? '' : 'collection',
        subBuilder: Collection.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCollectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCollectionResponse copyWith(
          void Function(CreateCollectionResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCollectionResponse))
          as CreateCollectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCollectionResponse() / CreateCollectionResponse.new instead')
  static CreateCollectionResponse create() => CreateCollectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCollectionResponse._();
  @$core.override
  CreateCollectionResponse createEmptyInstance() =>
      CreateCollectionResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCollectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCollectionResponse>(
          CreateCollectionResponse.$_createMessage);
  static CreateCollectionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Collection get collection => $_getN(0);
  @$pb.TagNumber(1)
  set collection(Collection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCollection() => $_has(0);
  @$pb.TagNumber(1)
  void clearCollection() => $_clearField(1);
  @$pb.TagNumber(1)
  Collection ensureCollection() => $_ensure(0);
}

class UpdateCollectionRequest extends $pb.GeneratedMessage {
  factory UpdateCollectionRequest({
    $core.String? collectionId,
    $core.String? name,
  }) {
    final result = UpdateCollectionRequest._();
    if (collectionId != null) result.collectionId = collectionId;
    if (name != null) result.name = name;
    return result;
  }

  UpdateCollectionRequest._();

  factory UpdateCollectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCollectionRequest()..mergeFromBuffer(data, registry);
  factory UpdateCollectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCollectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCollectionRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateCollectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'collectionId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCollectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCollectionRequest copyWith(
          void Function(UpdateCollectionRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateCollectionRequest))
          as UpdateCollectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCollectionRequest() / UpdateCollectionRequest.new instead')
  static UpdateCollectionRequest create() => UpdateCollectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCollectionRequest._();
  @$core.override
  UpdateCollectionRequest createEmptyInstance() => UpdateCollectionRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateCollectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCollectionRequest>(
          UpdateCollectionRequest.$_createMessage);
  static UpdateCollectionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get collectionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set collectionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCollectionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCollectionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);
}

class UpdateCollectionResponse extends $pb.GeneratedMessage {
  factory UpdateCollectionResponse({
    Collection? collection,
  }) {
    final result = UpdateCollectionResponse._();
    if (collection != null) result.collection = collection;
    return result;
  }

  UpdateCollectionResponse._();

  factory UpdateCollectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCollectionResponse()..mergeFromBuffer(data, registry);
  factory UpdateCollectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCollectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCollectionResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: UpdateCollectionResponse.$_createMessage)
    ..aOM<Collection>(1, _omitFieldNames ? '' : 'collection',
        subBuilder: Collection.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCollectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCollectionResponse copyWith(
          void Function(UpdateCollectionResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateCollectionResponse))
          as UpdateCollectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCollectionResponse() / UpdateCollectionResponse.new instead')
  static UpdateCollectionResponse create() => UpdateCollectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCollectionResponse._();
  @$core.override
  UpdateCollectionResponse createEmptyInstance() =>
      UpdateCollectionResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateCollectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCollectionResponse>(
          UpdateCollectionResponse.$_createMessage);
  static UpdateCollectionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Collection get collection => $_getN(0);
  @$pb.TagNumber(1)
  set collection(Collection value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCollection() => $_has(0);
  @$pb.TagNumber(1)
  void clearCollection() => $_clearField(1);
  @$pb.TagNumber(1)
  Collection ensureCollection() => $_ensure(0);
}

class DeleteCollectionRequest extends $pb.GeneratedMessage {
  factory DeleteCollectionRequest({
    $core.String? collectionId,
  }) {
    final result = DeleteCollectionRequest._();
    if (collectionId != null) result.collectionId = collectionId;
    return result;
  }

  DeleteCollectionRequest._();

  factory DeleteCollectionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCollectionRequest()..mergeFromBuffer(data, registry);
  factory DeleteCollectionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCollectionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCollectionRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: DeleteCollectionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'collectionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCollectionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCollectionRequest copyWith(
          void Function(DeleteCollectionRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCollectionRequest))
          as DeleteCollectionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCollectionRequest() / DeleteCollectionRequest.new instead')
  static DeleteCollectionRequest create() => DeleteCollectionRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCollectionRequest._();
  @$core.override
  DeleteCollectionRequest createEmptyInstance() => DeleteCollectionRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCollectionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCollectionRequest>(
          DeleteCollectionRequest.$_createMessage);
  static DeleteCollectionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get collectionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set collectionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCollectionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCollectionId() => $_clearField(1);
}

class DeleteCollectionResponse extends $pb.GeneratedMessage {
  factory DeleteCollectionResponse() => DeleteCollectionResponse._();

  DeleteCollectionResponse._();

  factory DeleteCollectionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCollectionResponse()..mergeFromBuffer(data, registry);
  factory DeleteCollectionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCollectionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCollectionResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: DeleteCollectionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCollectionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCollectionResponse copyWith(
          void Function(DeleteCollectionResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCollectionResponse))
          as DeleteCollectionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCollectionResponse() / DeleteCollectionResponse.new instead')
  static DeleteCollectionResponse create() => DeleteCollectionResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCollectionResponse._();
  @$core.override
  DeleteCollectionResponse createEmptyInstance() =>
      DeleteCollectionResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCollectionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCollectionResponse>(
          DeleteCollectionResponse.$_createMessage);
  static DeleteCollectionResponse? _defaultInstance;
}

/// Every engagement number of a subject, plus the caller's own state.
class SubjectEngagement extends $pb.GeneratedMessage {
  factory SubjectEngagement({
    $0.SubjectRef? subject,
    $core.String? requestedId,
    ReactionSummary? reactions,
    $fixnum.Int64? commentCount,
    $fixnum.Int64? bookmarkCount,
    $fixnum.Int64? shareCount,
    $core.bool? bookmarked,
    $core.bool? interactionsEnabled,
  }) {
    final result = SubjectEngagement._();
    if (subject != null) result.subject = subject;
    if (requestedId != null) result.requestedId = requestedId;
    if (reactions != null) result.reactions = reactions;
    if (commentCount != null) result.commentCount = commentCount;
    if (bookmarkCount != null) result.bookmarkCount = bookmarkCount;
    if (shareCount != null) result.shareCount = shareCount;
    if (bookmarked != null) result.bookmarked = bookmarked;
    if (interactionsEnabled != null)
      result.interactionsEnabled = interactionsEnabled;
    return result;
  }

  SubjectEngagement._();

  factory SubjectEngagement.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectEngagement()..mergeFromBuffer(data, registry);
  factory SubjectEngagement.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubjectEngagement()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubjectEngagement',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: SubjectEngagement.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'requestedId')
    ..aOM<ReactionSummary>(3, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionSummary.$_createMessage)
    ..aInt64(4, _omitFieldNames ? '' : 'commentCount')
    ..aInt64(5, _omitFieldNames ? '' : 'bookmarkCount')
    ..aInt64(6, _omitFieldNames ? '' : 'shareCount')
    ..aOB(7, _omitFieldNames ? '' : 'bookmarked')
    ..aOB(8, _omitFieldNames ? '' : 'interactionsEnabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectEngagement clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubjectEngagement copyWith(void Function(SubjectEngagement) updates) =>
      super.copyWith((message) => updates(message as SubjectEngagement))
          as SubjectEngagement;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubjectEngagement() / SubjectEngagement.new instead')
  static SubjectEngagement create() => SubjectEngagement._();
  static $pb.GeneratedMessage $_createMessage() => SubjectEngagement._();
  @$core.override
  SubjectEngagement createEmptyInstance() => SubjectEngagement._();
  @$core.pragma('dart2js:noInline')
  static SubjectEngagement getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubjectEngagement>(
          SubjectEngagement.$_createMessage);
  static SubjectEngagement? _defaultInstance;

  /// The subject's UUID.
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// The ID as the request gave it (possibly a short ID), to match batch
  /// results with what was asked.
  @$pb.TagNumber(2)
  $core.String get requestedId => $_getSZ(1);
  @$pb.TagNumber(2)
  set requestedId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRequestedId() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequestedId() => $_clearField(2);

  @$pb.TagNumber(3)
  ReactionSummary get reactions => $_getN(2);
  @$pb.TagNumber(3)
  set reactions(ReactionSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReactions() => $_has(2);
  @$pb.TagNumber(3)
  void clearReactions() => $_clearField(3);
  @$pb.TagNumber(3)
  ReactionSummary ensureReactions() => $_ensure(2);

  /// Published comments, replies included.
  @$pb.TagNumber(4)
  $fixnum.Int64 get commentCount => $_getI64(3);
  @$pb.TagNumber(4)
  set commentCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCommentCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearCommentCount() => $_clearField(4);

  /// Users who saved it.
  @$pb.TagNumber(5)
  $fixnum.Int64 get bookmarkCount => $_getI64(4);
  @$pb.TagNumber(5)
  set bookmarkCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBookmarkCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearBookmarkCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get shareCount => $_getI64(5);
  @$pb.TagNumber(6)
  set shareCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasShareCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearShareCount() => $_clearField(6);

  /// The caller saved it. False for guests.
  @$pb.TagNumber(7)
  $core.bool get bookmarked => $_getBF(6);
  @$pb.TagNumber(7)
  set bookmarked($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBookmarked() => $_has(6);
  @$pb.TagNumber(7)
  void clearBookmarked() => $_clearField(7);

  /// Whether the subject accepts comments and reactions right now.
  @$pb.TagNumber(8)
  $core.bool get interactionsEnabled => $_getBF(7);
  @$pb.TagNumber(8)
  set interactionsEnabled($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasInteractionsEnabled() => $_has(7);
  @$pb.TagNumber(8)
  void clearInteractionsEnabled() => $_clearField(8);
}

class ShareTargetCount extends $pb.GeneratedMessage {
  factory ShareTargetCount({
    ShareTarget? target,
    $fixnum.Int64? count,
  }) {
    final result = ShareTargetCount._();
    if (target != null) result.target = target;
    if (count != null) result.count = count;
    return result;
  }

  ShareTargetCount._();

  factory ShareTargetCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareTargetCount()..mergeFromBuffer(data, registry);
  factory ShareTargetCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShareTargetCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShareTargetCount',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ShareTargetCount.$_createMessage)
    ..aE<ShareTarget>(1, _omitFieldNames ? '' : 'target',
        enumValues: ShareTarget.values)
    ..aInt64(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareTargetCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShareTargetCount copyWith(void Function(ShareTargetCount) updates) =>
      super.copyWith((message) => updates(message as ShareTargetCount))
          as ShareTargetCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShareTargetCount() / ShareTargetCount.new instead')
  static ShareTargetCount create() => ShareTargetCount._();
  static $pb.GeneratedMessage $_createMessage() => ShareTargetCount._();
  @$core.override
  ShareTargetCount createEmptyInstance() => ShareTargetCount._();
  @$core.pragma('dart2js:noInline')
  static ShareTargetCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ShareTargetCount>(
          ShareTargetCount.$_createMessage);
  static ShareTargetCount? _defaultInstance;

  @$pb.TagNumber(1)
  ShareTarget get target => $_getN(0);
  @$pb.TagNumber(1)
  set target(ShareTarget value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTarget() => $_has(0);
  @$pb.TagNumber(1)
  void clearTarget() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get count => $_getI64(1);
  @$pb.TagNumber(2)
  set count($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class GetEngagementRequest extends $pb.GeneratedMessage {
  factory GetEngagementRequest({
    $0.SubjectRef? subject,
  }) {
    final result = GetEngagementRequest._();
    if (subject != null) result.subject = subject;
    return result;
  }

  GetEngagementRequest._();

  factory GetEngagementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEngagementRequest()..mergeFromBuffer(data, registry);
  factory GetEngagementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEngagementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEngagementRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetEngagementRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEngagementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEngagementRequest copyWith(void Function(GetEngagementRequest) updates) =>
      super.copyWith((message) => updates(message as GetEngagementRequest))
          as GetEngagementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEngagementRequest() / GetEngagementRequest.new instead')
  static GetEngagementRequest create() => GetEngagementRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetEngagementRequest._();
  @$core.override
  GetEngagementRequest createEmptyInstance() => GetEngagementRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEngagementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEngagementRequest>(
          GetEngagementRequest.$_createMessage);
  static GetEngagementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);
}

class GetEngagementResponse extends $pb.GeneratedMessage {
  factory GetEngagementResponse({
    SubjectEngagement? engagement,
  }) {
    final result = GetEngagementResponse._();
    if (engagement != null) result.engagement = engagement;
    return result;
  }

  GetEngagementResponse._();

  factory GetEngagementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEngagementResponse()..mergeFromBuffer(data, registry);
  factory GetEngagementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEngagementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEngagementResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetEngagementResponse.$_createMessage)
    ..aOM<SubjectEngagement>(1, _omitFieldNames ? '' : 'engagement',
        subBuilder: SubjectEngagement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEngagementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEngagementResponse copyWith(
          void Function(GetEngagementResponse) updates) =>
      super.copyWith((message) => updates(message as GetEngagementResponse))
          as GetEngagementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEngagementResponse() / GetEngagementResponse.new instead')
  static GetEngagementResponse create() => GetEngagementResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetEngagementResponse._();
  @$core.override
  GetEngagementResponse createEmptyInstance() => GetEngagementResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEngagementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEngagementResponse>(
          GetEngagementResponse.$_createMessage);
  static GetEngagementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SubjectEngagement get engagement => $_getN(0);
  @$pb.TagNumber(1)
  set engagement(SubjectEngagement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEngagement() => $_has(0);
  @$pb.TagNumber(1)
  void clearEngagement() => $_clearField(1);
  @$pb.TagNumber(1)
  SubjectEngagement ensureEngagement() => $_ensure(0);
}

class BatchGetEngagementRequest extends $pb.GeneratedMessage {
  factory BatchGetEngagementRequest({
    $core.Iterable<$0.SubjectRef>? subjects,
  }) {
    final result = BatchGetEngagementRequest._();
    if (subjects != null) result.subjects.addAll(subjects);
    return result;
  }

  BatchGetEngagementRequest._();

  factory BatchGetEngagementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetEngagementRequest()..mergeFromBuffer(data, registry);
  factory BatchGetEngagementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetEngagementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetEngagementRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: BatchGetEngagementRequest.$_createMessage)
    ..pPM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subjects',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetEngagementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetEngagementRequest copyWith(
          void Function(BatchGetEngagementRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetEngagementRequest))
          as BatchGetEngagementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetEngagementRequest() / BatchGetEngagementRequest.new instead')
  static BatchGetEngagementRequest create() => BatchGetEngagementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      BatchGetEngagementRequest._();
  @$core.override
  BatchGetEngagementRequest createEmptyInstance() =>
      BatchGetEngagementRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetEngagementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetEngagementRequest>(
          BatchGetEngagementRequest.$_createMessage);
  static BatchGetEngagementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.SubjectRef> get subjects => $_getList(0);
}

class BatchGetEngagementResponse extends $pb.GeneratedMessage {
  factory BatchGetEngagementResponse({
    $core.Iterable<SubjectEngagement>? engagements,
  }) {
    final result = BatchGetEngagementResponse._();
    if (engagements != null) result.engagements.addAll(engagements);
    return result;
  }

  BatchGetEngagementResponse._();

  factory BatchGetEngagementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetEngagementResponse()..mergeFromBuffer(data, registry);
  factory BatchGetEngagementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetEngagementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetEngagementResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: BatchGetEngagementResponse.$_createMessage)
    ..pPM<SubjectEngagement>(1, _omitFieldNames ? '' : 'engagements',
        subBuilder: SubjectEngagement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetEngagementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetEngagementResponse copyWith(
          void Function(BatchGetEngagementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as BatchGetEngagementResponse))
          as BatchGetEngagementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetEngagementResponse() / BatchGetEngagementResponse.new instead')
  static BatchGetEngagementResponse create() => BatchGetEngagementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      BatchGetEngagementResponse._();
  @$core.override
  BatchGetEngagementResponse createEmptyInstance() =>
      BatchGetEngagementResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetEngagementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetEngagementResponse>(
          BatchGetEngagementResponse.$_createMessage);
  static BatchGetEngagementResponse? _defaultInstance;

  /// In request order, without the subjects the caller cannot see.
  @$pb.TagNumber(1)
  $pb.PbList<SubjectEngagement> get engagements => $_getList(0);
}

class RecordShareRequest extends $pb.GeneratedMessage {
  factory RecordShareRequest({
    $0.SubjectRef? subject,
    ShareTarget? target,
  }) {
    final result = RecordShareRequest._();
    if (subject != null) result.subject = subject;
    if (target != null) result.target = target;
    return result;
  }

  RecordShareRequest._();

  factory RecordShareRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordShareRequest()..mergeFromBuffer(data, registry);
  factory RecordShareRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordShareRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordShareRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RecordShareRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aE<ShareTarget>(2, _omitFieldNames ? '' : 'target',
        enumValues: ShareTarget.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordShareRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordShareRequest copyWith(void Function(RecordShareRequest) updates) =>
      super.copyWith((message) => updates(message as RecordShareRequest))
          as RecordShareRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecordShareRequest() / RecordShareRequest.new instead')
  static RecordShareRequest create() => RecordShareRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordShareRequest._();
  @$core.override
  RecordShareRequest createEmptyInstance() => RecordShareRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordShareRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordShareRequest>(
          RecordShareRequest.$_createMessage);
  static RecordShareRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  ShareTarget get target => $_getN(1);
  @$pb.TagNumber(2)
  set target(ShareTarget value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTarget() => $_has(1);
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField(2);
}

class RecordShareResponse extends $pb.GeneratedMessage {
  factory RecordShareResponse({
    $fixnum.Int64? shareCount,
    $core.String? url,
  }) {
    final result = RecordShareResponse._();
    if (shareCount != null) result.shareCount = shareCount;
    if (url != null) result.url = url;
    return result;
  }

  RecordShareResponse._();

  factory RecordShareResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordShareResponse()..mergeFromBuffer(data, registry);
  factory RecordShareResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordShareResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordShareResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: RecordShareResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'shareCount')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordShareResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordShareResponse copyWith(void Function(RecordShareResponse) updates) =>
      super.copyWith((message) => updates(message as RecordShareResponse))
          as RecordShareResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RecordShareResponse() / RecordShareResponse.new instead')
  static RecordShareResponse create() => RecordShareResponse._();
  static $pb.GeneratedMessage $_createMessage() => RecordShareResponse._();
  @$core.override
  RecordShareResponse createEmptyInstance() => RecordShareResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordShareResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordShareResponse>(
          RecordShareResponse.$_createMessage);
  static RecordShareResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get shareCount => $_getI64(0);
  @$pb.TagNumber(1)
  set shareCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareCount() => $_clearField(1);

  /// Absolute URL of the subject in the web app.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);
}

class GetShareStatsRequest extends $pb.GeneratedMessage {
  factory GetShareStatsRequest({
    $0.SubjectRef? subject,
  }) {
    final result = GetShareStatsRequest._();
    if (subject != null) result.subject = subject;
    return result;
  }

  GetShareStatsRequest._();

  factory GetShareStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShareStatsRequest()..mergeFromBuffer(data, registry);
  factory GetShareStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShareStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShareStatsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetShareStatsRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShareStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShareStatsRequest copyWith(void Function(GetShareStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetShareStatsRequest))
          as GetShareStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetShareStatsRequest() / GetShareStatsRequest.new instead')
  static GetShareStatsRequest create() => GetShareStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetShareStatsRequest._();
  @$core.override
  GetShareStatsRequest createEmptyInstance() => GetShareStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetShareStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetShareStatsRequest>(
          GetShareStatsRequest.$_createMessage);
  static GetShareStatsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);
}

class GetShareStatsResponse extends $pb.GeneratedMessage {
  factory GetShareStatsResponse({
    $fixnum.Int64? shareCount,
    $core.Iterable<ShareTargetCount>? targets,
  }) {
    final result = GetShareStatsResponse._();
    if (shareCount != null) result.shareCount = shareCount;
    if (targets != null) result.targets.addAll(targets);
    return result;
  }

  GetShareStatsResponse._();

  factory GetShareStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShareStatsResponse()..mergeFromBuffer(data, registry);
  factory GetShareStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetShareStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetShareStatsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: GetShareStatsResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'shareCount')
    ..pPM<ShareTargetCount>(2, _omitFieldNames ? '' : 'targets',
        subBuilder: ShareTargetCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShareStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetShareStatsResponse copyWith(
          void Function(GetShareStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetShareStatsResponse))
          as GetShareStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetShareStatsResponse() / GetShareStatsResponse.new instead')
  static GetShareStatsResponse create() => GetShareStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetShareStatsResponse._();
  @$core.override
  GetShareStatsResponse createEmptyInstance() => GetShareStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetShareStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetShareStatsResponse>(
          GetShareStatsResponse.$_createMessage);
  static GetShareStatsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get shareCount => $_getI64(0);
  @$pb.TagNumber(1)
  set shareCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareCount() => $_clearField(1);

  /// One entry per target that was used at least once.
  @$pb.TagNumber(2)
  $pb.PbList<ShareTargetCount> get targets => $_getList(1);
}

/// A report the caller filed.
class Report extends $pb.GeneratedMessage {
  factory Report({
    $core.String? id,
    $0.SubjectRef? subject,
    $core.String? subjectTitle,
    $core.String? subjectPath,
    ReportCategory? category,
    $core.String? text,
    ReportStatus? status,
    $1.Timestamp? createdAt,
    $1.Timestamp? resolvedAt,
  }) {
    final result = Report._();
    if (id != null) result.id = id;
    if (subject != null) result.subject = subject;
    if (subjectTitle != null) result.subjectTitle = subjectTitle;
    if (subjectPath != null) result.subjectPath = subjectPath;
    if (category != null) result.category = category;
    if (text != null) result.text = text;
    if (status != null) result.status = status;
    if (createdAt != null) result.createdAt = createdAt;
    if (resolvedAt != null) result.resolvedAt = resolvedAt;
    return result;
  }

  Report._();

  factory Report.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Report()..mergeFromBuffer(data, registry);
  factory Report.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Report()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Report',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: Report.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.SubjectRef>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'subjectTitle')
    ..aOS(4, _omitFieldNames ? '' : 'subjectPath')
    ..aE<ReportCategory>(5, _omitFieldNames ? '' : 'category',
        enumValues: ReportCategory.values)
    ..aOS(6, _omitFieldNames ? '' : 'text')
    ..aE<ReportStatus>(7, _omitFieldNames ? '' : 'status',
        enumValues: ReportStatus.values)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'resolvedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Report clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Report copyWith(void Function(Report) updates) =>
      super.copyWith((message) => updates(message as Report)) as Report;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Report() / Report.new instead')
  static Report create() => Report._();
  static $pb.GeneratedMessage $_createMessage() => Report._();
  @$core.override
  Report createEmptyInstance() => Report._();
  @$core.pragma('dart2js:noInline')
  static Report getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Report>(Report.$_createMessage);
  static Report? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// What was reported (`id` is the subject's UUID).
  @$pb.TagNumber(2)
  $0.SubjectRef get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject($0.SubjectRef value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.SubjectRef ensureSubject() => $_ensure(1);

  /// Title and path of the subject when it was reported, as the reporter
  /// could see it then; it may be gone by now. Content withdrawn or hidden
  /// from the reporter by then is titled with what it was (「コメント」,
  /// 「メッセージ」, 「投稿」), never with what it said: the versions go to
  /// the moderation team only.
  @$pb.TagNumber(3)
  $core.String get subjectTitle => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectTitle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get subjectPath => $_getSZ(3);
  @$pb.TagNumber(4)
  set subjectPath($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubjectPath() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubjectPath() => $_clearField(4);

  @$pb.TagNumber(5)
  ReportCategory get category => $_getN(4);
  @$pb.TagNumber(5)
  set category(ReportCategory value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get text => $_getSZ(5);
  @$pb.TagNumber(6)
  set text($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasText() => $_has(5);
  @$pb.TagNumber(6)
  void clearText() => $_clearField(6);

  @$pb.TagNumber(7)
  ReportStatus get status => $_getN(6);
  @$pb.TagNumber(7)
  set status(ReportStatus value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStatus() => $_has(6);
  @$pb.TagNumber(7)
  void clearStatus() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get createdAt => $_getN(7);
  @$pb.TagNumber(8)
  set createdAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCreatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearCreatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureCreatedAt() => $_ensure(7);

  /// When the report stopped being open; unset while SUBMITTED.
  @$pb.TagNumber(9)
  $1.Timestamp get resolvedAt => $_getN(8);
  @$pb.TagNumber(9)
  set resolvedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasResolvedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearResolvedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureResolvedAt() => $_ensure(8);
}

class CreateReportRequest extends $pb.GeneratedMessage {
  factory CreateReportRequest({
    $0.SubjectRef? subject,
    ReportCategory? category,
    $core.String? text,
    $core.bool? forwardToRemote,
  }) {
    final result = CreateReportRequest._();
    if (subject != null) result.subject = subject;
    if (category != null) result.category = category;
    if (text != null) result.text = text;
    if (forwardToRemote != null) result.forwardToRemote = forwardToRemote;
    return result;
  }

  CreateReportRequest._();

  factory CreateReportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReportRequest()..mergeFromBuffer(data, registry);
  factory CreateReportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateReportRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateReportRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aE<ReportCategory>(2, _omitFieldNames ? '' : 'category',
        enumValues: ReportCategory.values)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOB(4, _omitFieldNames ? '' : 'forwardToRemote')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReportRequest copyWith(void Function(CreateReportRequest) updates) =>
      super.copyWith((message) => updates(message as CreateReportRequest))
          as CreateReportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateReportRequest() / CreateReportRequest.new instead')
  static CreateReportRequest create() => CreateReportRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateReportRequest._();
  @$core.override
  CreateReportRequest createEmptyInstance() => CreateReportRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateReportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateReportRequest>(
          CreateReportRequest.$_createMessage);
  static CreateReportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  ReportCategory get category => $_getN(1);
  @$pb.TagNumber(2)
  set category(ReportCategory value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  /// Optional details, up to 1000 characters.
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// For an account or a post on another server: also tell that server's
  /// moderators (`Flag`, sent by this server, never naming the reporter, with
  /// `text`). Ignored for anything of this server.
  @$pb.TagNumber(4)
  $core.bool get forwardToRemote => $_getBF(3);
  @$pb.TagNumber(4)
  set forwardToRemote($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasForwardToRemote() => $_has(3);
  @$pb.TagNumber(4)
  void clearForwardToRemote() => $_clearField(4);
}

class CreateReportResponse extends $pb.GeneratedMessage {
  factory CreateReportResponse({
    Report? report,
  }) {
    final result = CreateReportResponse._();
    if (report != null) result.report = report;
    return result;
  }

  CreateReportResponse._();

  factory CreateReportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReportResponse()..mergeFromBuffer(data, registry);
  factory CreateReportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateReportResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CreateReportResponse.$_createMessage)
    ..aOM<Report>(1, _omitFieldNames ? '' : 'report',
        subBuilder: Report.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReportResponse copyWith(void Function(CreateReportResponse) updates) =>
      super.copyWith((message) => updates(message as CreateReportResponse))
          as CreateReportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateReportResponse() / CreateReportResponse.new instead')
  static CreateReportResponse create() => CreateReportResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateReportResponse._();
  @$core.override
  CreateReportResponse createEmptyInstance() => CreateReportResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateReportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateReportResponse>(
          CreateReportResponse.$_createMessage);
  static CreateReportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Report get report => $_getN(0);
  @$pb.TagNumber(1)
  set report(Report value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReport() => $_has(0);
  @$pb.TagNumber(1)
  void clearReport() => $_clearField(1);
  @$pb.TagNumber(1)
  Report ensureReport() => $_ensure(0);
}

class ListMyReportsRequest extends $pb.GeneratedMessage {
  factory ListMyReportsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMyReportsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMyReportsRequest._();

  factory ListMyReportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReportsRequest()..mergeFromBuffer(data, registry);
  factory ListMyReportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyReportsRequest',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyReportsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReportsRequest copyWith(void Function(ListMyReportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyReportsRequest))
          as ListMyReportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyReportsRequest() / ListMyReportsRequest.new instead')
  static ListMyReportsRequest create() => ListMyReportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyReportsRequest._();
  @$core.override
  ListMyReportsRequest createEmptyInstance() => ListMyReportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyReportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyReportsRequest>(
          ListMyReportsRequest.$_createMessage);
  static ListMyReportsRequest? _defaultInstance;

  /// Default 30, at most 100.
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

class ListMyReportsResponse extends $pb.GeneratedMessage {
  factory ListMyReportsResponse({
    $core.Iterable<Report>? reports,
    $0.PageInfo? page,
  }) {
    final result = ListMyReportsResponse._();
    if (reports != null) result.reports.addAll(reports);
    if (page != null) result.page = page;
    return result;
  }

  ListMyReportsResponse._();

  factory ListMyReportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReportsResponse()..mergeFromBuffer(data, registry);
  factory ListMyReportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyReportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyReportsResponse',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ListMyReportsResponse.$_createMessage)
    ..pPM<Report>(1, _omitFieldNames ? '' : 'reports',
        subBuilder: Report.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyReportsResponse copyWith(
          void Function(ListMyReportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyReportsResponse))
          as ListMyReportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyReportsResponse() / ListMyReportsResponse.new instead')
  static ListMyReportsResponse create() => ListMyReportsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyReportsResponse._();
  @$core.override
  ListMyReportsResponse createEmptyInstance() => ListMyReportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyReportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyReportsResponse>(
          ListMyReportsResponse.$_createMessage);
  static ListMyReportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Report> get reports => $_getList(0);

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

enum EngagementEvent_Event {
  commentAdded,
  commentUpdated,
  commentRemoved,
  commentPinned,
  countersChanged,
  reviewQueueChanged,
  reactionAdded,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// Subject events travel on the topic `subject:{type number}:{subject uuid}`;
/// `review_queue_changed` goes to the subject owner's own connections.
class EngagementEvent extends $pb.GeneratedMessage {
  factory EngagementEvent({
    $0.SubjectRef? subject,
    CommentAdded? commentAdded,
    CommentUpdated? commentUpdated,
    CommentRemoved? commentRemoved,
    CommentPinned? commentPinned,
    CountersChanged? countersChanged,
    ReviewQueueChanged? reviewQueueChanged,
    ReactionAdded? reactionAdded,
  }) {
    final result = EngagementEvent._();
    if (subject != null) result.subject = subject;
    if (commentAdded != null) result.commentAdded = commentAdded;
    if (commentUpdated != null) result.commentUpdated = commentUpdated;
    if (commentRemoved != null) result.commentRemoved = commentRemoved;
    if (commentPinned != null) result.commentPinned = commentPinned;
    if (countersChanged != null) result.countersChanged = countersChanged;
    if (reviewQueueChanged != null)
      result.reviewQueueChanged = reviewQueueChanged;
    if (reactionAdded != null) result.reactionAdded = reactionAdded;
    return result;
  }

  EngagementEvent._();

  factory EngagementEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EngagementEvent()..mergeFromBuffer(data, registry);
  factory EngagementEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EngagementEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, EngagementEvent_Event>
      _EngagementEvent_EventByTag = {
    2: EngagementEvent_Event.commentAdded,
    3: EngagementEvent_Event.commentUpdated,
    4: EngagementEvent_Event.commentRemoved,
    5: EngagementEvent_Event.commentPinned,
    6: EngagementEvent_Event.countersChanged,
    7: EngagementEvent_Event.reviewQueueChanged,
    8: EngagementEvent_Event.reactionAdded,
    0: EngagementEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EngagementEvent',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: EngagementEvent.$_createMessage)
    ..oo(0, [2, 3, 4, 5, 6, 7, 8])
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOM<CommentAdded>(2, _omitFieldNames ? '' : 'commentAdded',
        subBuilder: CommentAdded.$_createMessage)
    ..aOM<CommentUpdated>(3, _omitFieldNames ? '' : 'commentUpdated',
        subBuilder: CommentUpdated.$_createMessage)
    ..aOM<CommentRemoved>(4, _omitFieldNames ? '' : 'commentRemoved',
        subBuilder: CommentRemoved.$_createMessage)
    ..aOM<CommentPinned>(5, _omitFieldNames ? '' : 'commentPinned',
        subBuilder: CommentPinned.$_createMessage)
    ..aOM<CountersChanged>(6, _omitFieldNames ? '' : 'countersChanged',
        subBuilder: CountersChanged.$_createMessage)
    ..aOM<ReviewQueueChanged>(7, _omitFieldNames ? '' : 'reviewQueueChanged',
        subBuilder: ReviewQueueChanged.$_createMessage)
    ..aOM<ReactionAdded>(8, _omitFieldNames ? '' : 'reactionAdded',
        subBuilder: ReactionAdded.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EngagementEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EngagementEvent copyWith(void Function(EngagementEvent) updates) =>
      super.copyWith((message) => updates(message as EngagementEvent))
          as EngagementEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EngagementEvent() / EngagementEvent.new instead')
  static EngagementEvent create() => EngagementEvent._();
  static $pb.GeneratedMessage $_createMessage() => EngagementEvent._();
  @$core.override
  EngagementEvent createEmptyInstance() => EngagementEvent._();
  @$core.pragma('dart2js:noInline')
  static EngagementEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EngagementEvent>(
          EngagementEvent.$_createMessage);
  static EngagementEvent? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  EngagementEvent_Event whichEvent() =>
      _EngagementEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// The subject the event is about (`id` is its UUID).
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  @$pb.TagNumber(2)
  CommentAdded get commentAdded => $_getN(1);
  @$pb.TagNumber(2)
  set commentAdded(CommentAdded value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCommentAdded() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommentAdded() => $_clearField(2);
  @$pb.TagNumber(2)
  CommentAdded ensureCommentAdded() => $_ensure(1);

  @$pb.TagNumber(3)
  CommentUpdated get commentUpdated => $_getN(2);
  @$pb.TagNumber(3)
  set commentUpdated(CommentUpdated value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCommentUpdated() => $_has(2);
  @$pb.TagNumber(3)
  void clearCommentUpdated() => $_clearField(3);
  @$pb.TagNumber(3)
  CommentUpdated ensureCommentUpdated() => $_ensure(2);

  @$pb.TagNumber(4)
  CommentRemoved get commentRemoved => $_getN(3);
  @$pb.TagNumber(4)
  set commentRemoved(CommentRemoved value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCommentRemoved() => $_has(3);
  @$pb.TagNumber(4)
  void clearCommentRemoved() => $_clearField(4);
  @$pb.TagNumber(4)
  CommentRemoved ensureCommentRemoved() => $_ensure(3);

  @$pb.TagNumber(5)
  CommentPinned get commentPinned => $_getN(4);
  @$pb.TagNumber(5)
  set commentPinned(CommentPinned value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCommentPinned() => $_has(4);
  @$pb.TagNumber(5)
  void clearCommentPinned() => $_clearField(5);
  @$pb.TagNumber(5)
  CommentPinned ensureCommentPinned() => $_ensure(4);

  @$pb.TagNumber(6)
  CountersChanged get countersChanged => $_getN(5);
  @$pb.TagNumber(6)
  set countersChanged(CountersChanged value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCountersChanged() => $_has(5);
  @$pb.TagNumber(6)
  void clearCountersChanged() => $_clearField(6);
  @$pb.TagNumber(6)
  CountersChanged ensureCountersChanged() => $_ensure(5);

  @$pb.TagNumber(7)
  ReviewQueueChanged get reviewQueueChanged => $_getN(6);
  @$pb.TagNumber(7)
  set reviewQueueChanged(ReviewQueueChanged value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasReviewQueueChanged() => $_has(6);
  @$pb.TagNumber(7)
  void clearReviewQueueChanged() => $_clearField(7);
  @$pb.TagNumber(7)
  ReviewQueueChanged ensureReviewQueueChanged() => $_ensure(6);

  @$pb.TagNumber(8)
  ReactionAdded get reactionAdded => $_getN(7);
  @$pb.TagNumber(8)
  set reactionAdded(ReactionAdded value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasReactionAdded() => $_has(7);
  @$pb.TagNumber(8)
  void clearReactionAdded() => $_clearField(8);
  @$pb.TagNumber(8)
  ReactionAdded ensureReactionAdded() => $_ensure(7);
}

/// A comment was published: newly written, or approved by the owner.
class CommentAdded extends $pb.GeneratedMessage {
  factory CommentAdded({
    $core.String? commentId,
    $core.String? parentId,
    Comment? comment,
  }) {
    final result = CommentAdded._();
    if (commentId != null) result.commentId = commentId;
    if (parentId != null) result.parentId = parentId;
    if (comment != null) result.comment = comment;
    return result;
  }

  CommentAdded._();

  factory CommentAdded.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentAdded()..mergeFromBuffer(data, registry);
  factory CommentAdded.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentAdded()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentAdded',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentAdded.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOS(2, _omitFieldNames ? '' : 'parentId')
    ..aOM<Comment>(3, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentAdded clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentAdded copyWith(void Function(CommentAdded) updates) =>
      super.copyWith((message) => updates(message as CommentAdded))
          as CommentAdded;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentAdded() / CommentAdded.new instead')
  static CommentAdded create() => CommentAdded._();
  static $pb.GeneratedMessage $_createMessage() => CommentAdded._();
  @$core.override
  CommentAdded createEmptyInstance() => CommentAdded._();
  @$core.pragma('dart2js:noInline')
  static CommentAdded getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommentAdded>(
          CommentAdded.$_createMessage);
  static CommentAdded? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  /// Empty for a top-level comment.
  @$pb.TagNumber(2)
  $core.String get parentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set parentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasParentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearParentId() => $_clearField(2);

  /// The comment, without viewer state. Unset when its author has blocks in
  /// place: fetch it with CommentService.GetComment, which answers
  /// COMMENT_NOT_FOUND for subscribers who must not see it.
  @$pb.TagNumber(3)
  Comment get comment => $_getN(2);
  @$pb.TagNumber(3)
  set comment(Comment value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasComment() => $_has(2);
  @$pb.TagNumber(3)
  void clearComment() => $_clearField(3);
  @$pb.TagNumber(3)
  Comment ensureComment() => $_ensure(2);
}

/// A published comment changed: its text was edited, or it gained or lost
/// the creator's heart.
class CommentUpdated extends $pb.GeneratedMessage {
  factory CommentUpdated({
    $core.String? commentId,
    $core.String? parentId,
    Comment? comment,
  }) {
    final result = CommentUpdated._();
    if (commentId != null) result.commentId = commentId;
    if (parentId != null) result.parentId = parentId;
    if (comment != null) result.comment = comment;
    return result;
  }

  CommentUpdated._();

  factory CommentUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentUpdated()..mergeFromBuffer(data, registry);
  factory CommentUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentUpdated',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentUpdated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOS(2, _omitFieldNames ? '' : 'parentId')
    ..aOM<Comment>(3, _omitFieldNames ? '' : 'comment',
        subBuilder: Comment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentUpdated copyWith(void Function(CommentUpdated) updates) =>
      super.copyWith((message) => updates(message as CommentUpdated))
          as CommentUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentUpdated() / CommentUpdated.new instead')
  static CommentUpdated create() => CommentUpdated._();
  static $pb.GeneratedMessage $_createMessage() => CommentUpdated._();
  @$core.override
  CommentUpdated createEmptyInstance() => CommentUpdated._();
  @$core.pragma('dart2js:noInline')
  static CommentUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommentUpdated>(
          CommentUpdated.$_createMessage);
  static CommentUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get parentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set parentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasParentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearParentId() => $_clearField(2);

  /// As in CommentAdded: unset when the author has blocks in place.
  @$pb.TagNumber(3)
  Comment get comment => $_getN(2);
  @$pb.TagNumber(3)
  set comment(Comment value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasComment() => $_has(2);
  @$pb.TagNumber(3)
  void clearComment() => $_clearField(3);
  @$pb.TagNumber(3)
  Comment ensureComment() => $_ensure(2);
}

/// A comment left public view: deleted, hidden, or held again after an edit.
class CommentRemoved extends $pb.GeneratedMessage {
  factory CommentRemoved({
    $core.String? commentId,
    $core.String? parentId,
    $core.int? removedCount,
  }) {
    final result = CommentRemoved._();
    if (commentId != null) result.commentId = commentId;
    if (parentId != null) result.parentId = parentId;
    if (removedCount != null) result.removedCount = removedCount;
    return result;
  }

  CommentRemoved._();

  factory CommentRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentRemoved()..mergeFromBuffer(data, registry);
  factory CommentRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentRemoved',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentRemoved.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOS(2, _omitFieldNames ? '' : 'parentId')
    ..aI(3, _omitFieldNames ? '' : 'removedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentRemoved copyWith(void Function(CommentRemoved) updates) =>
      super.copyWith((message) => updates(message as CommentRemoved))
          as CommentRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentRemoved() / CommentRemoved.new instead')
  static CommentRemoved create() => CommentRemoved._();
  static $pb.GeneratedMessage $_createMessage() => CommentRemoved._();
  @$core.override
  CommentRemoved createEmptyInstance() => CommentRemoved._();
  @$core.pragma('dart2js:noInline')
  static CommentRemoved getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommentRemoved>(
          CommentRemoved.$_createMessage);
  static CommentRemoved? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get parentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set parentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasParentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearParentId() => $_clearField(2);

  /// Published comments that disappeared with it: itself plus its replies.
  @$pb.TagNumber(3)
  $core.int get removedCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set removedCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemovedCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemovedCount() => $_clearField(3);
}

/// The subject's pinned comment changed.
class CommentPinned extends $pb.GeneratedMessage {
  factory CommentPinned({
    $core.String? commentId,
    $core.bool? pinned,
  }) {
    final result = CommentPinned._();
    if (commentId != null) result.commentId = commentId;
    if (pinned != null) result.pinned = pinned;
    return result;
  }

  CommentPinned._();

  factory CommentPinned.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentPinned()..mergeFromBuffer(data, registry);
  factory CommentPinned.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommentPinned()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommentPinned',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CommentPinned.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'commentId')
    ..aOB(2, _omitFieldNames ? '' : 'pinned')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentPinned clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommentPinned copyWith(void Function(CommentPinned) updates) =>
      super.copyWith((message) => updates(message as CommentPinned))
          as CommentPinned;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommentPinned() / CommentPinned.new instead')
  static CommentPinned create() => CommentPinned._();
  static $pb.GeneratedMessage $_createMessage() => CommentPinned._();
  @$core.override
  CommentPinned createEmptyInstance() => CommentPinned._();
  @$core.pragma('dart2js:noInline')
  static CommentPinned getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommentPinned>(
          CommentPinned.$_createMessage);
  static CommentPinned? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get commentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set commentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommentId() => $_clearField(1);

  /// False when the pin was removed from this comment.
  @$pb.TagNumber(2)
  $core.bool get pinned => $_getBF(1);
  @$pb.TagNumber(2)
  set pinned($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPinned() => $_has(1);
  @$pb.TagNumber(2)
  void clearPinned() => $_clearField(2);
}

/// The subject's numbers changed. Sent at most about once a second per
/// subject, with the totals at that moment.
class CountersChanged extends $pb.GeneratedMessage {
  factory CountersChanged({
    ReactionSummary? reactions,
    $fixnum.Int64? commentCount,
    $fixnum.Int64? bookmarkCount,
    $fixnum.Int64? shareCount,
  }) {
    final result = CountersChanged._();
    if (reactions != null) result.reactions = reactions;
    if (commentCount != null) result.commentCount = commentCount;
    if (bookmarkCount != null) result.bookmarkCount = bookmarkCount;
    if (shareCount != null) result.shareCount = shareCount;
    return result;
  }

  CountersChanged._();

  factory CountersChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CountersChanged()..mergeFromBuffer(data, registry);
  factory CountersChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CountersChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CountersChanged',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: CountersChanged.$_createMessage)
    ..aOM<ReactionSummary>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionSummary.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'commentCount')
    ..aInt64(3, _omitFieldNames ? '' : 'bookmarkCount')
    ..aInt64(4, _omitFieldNames ? '' : 'shareCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CountersChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CountersChanged copyWith(void Function(CountersChanged) updates) =>
      super.copyWith((message) => updates(message as CountersChanged))
          as CountersChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CountersChanged() / CountersChanged.new instead')
  static CountersChanged create() => CountersChanged._();
  static $pb.GeneratedMessage $_createMessage() => CountersChanged._();
  @$core.override
  CountersChanged createEmptyInstance() => CountersChanged._();
  @$core.pragma('dart2js:noInline')
  static CountersChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CountersChanged>(
          CountersChanged.$_createMessage);
  static CountersChanged? _defaultInstance;

  /// Without the viewer's reactions and without `rules`.
  @$pb.TagNumber(1)
  ReactionSummary get reactions => $_getN(0);
  @$pb.TagNumber(1)
  set reactions(ReactionSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReactions() => $_has(0);
  @$pb.TagNumber(1)
  void clearReactions() => $_clearField(1);
  @$pb.TagNumber(1)
  ReactionSummary ensureReactions() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get commentCount => $_getI64(1);
  @$pb.TagNumber(2)
  set commentCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommentCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommentCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get bookmarkCount => $_getI64(2);
  @$pb.TagNumber(3)
  set bookmarkCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBookmarkCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearBookmarkCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get shareCount => $_getI64(3);
  @$pb.TagNumber(4)
  set shareCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasShareCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearShareCount() => $_clearField(4);
}

/// Someone reacted with an emoji or a like, for an animation on the screens
/// showing the subject. Who reacted is not said, and not every reaction is
/// sent when many arrive at once (at most about ten a second per subject);
/// the numbers follow in `counters_changed`.
class ReactionAdded extends $pb.GeneratedMessage {
  factory ReactionAdded({
    Reaction? reaction,
  }) {
    final result = ReactionAdded._();
    if (reaction != null) result.reaction = reaction;
    return result;
  }

  ReactionAdded._();

  factory ReactionAdded.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionAdded()..mergeFromBuffer(data, registry);
  factory ReactionAdded.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionAdded()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionAdded',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReactionAdded.$_createMessage)
    ..aOM<Reaction>(1, _omitFieldNames ? '' : 'reaction',
        subBuilder: Reaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionAdded clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionAdded copyWith(void Function(ReactionAdded) updates) =>
      super.copyWith((message) => updates(message as ReactionAdded))
          as ReactionAdded;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionAdded() / ReactionAdded.new instead')
  static ReactionAdded create() => ReactionAdded._();
  static $pb.GeneratedMessage $_createMessage() => ReactionAdded._();
  @$core.override
  ReactionAdded createEmptyInstance() => ReactionAdded._();
  @$core.pragma('dart2js:noInline')
  static ReactionAdded getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionAdded>(
          ReactionAdded.$_createMessage);
  static ReactionAdded? _defaultInstance;

  @$pb.TagNumber(1)
  Reaction get reaction => $_getN(0);
  @$pb.TagNumber(1)
  set reaction(Reaction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReaction() => $_has(0);
  @$pb.TagNumber(1)
  void clearReaction() => $_clearField(1);
  @$pb.TagNumber(1)
  Reaction ensureReaction() => $_ensure(0);
}

/// Sent to a subject owner when the number of comments waiting for their
/// review changes.
class ReviewQueueChanged extends $pb.GeneratedMessage {
  factory ReviewQueueChanged({
    $fixnum.Int64? heldCount,
  }) {
    final result = ReviewQueueChanged._();
    if (heldCount != null) result.heldCount = heldCount;
    return result;
  }

  ReviewQueueChanged._();

  factory ReviewQueueChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewQueueChanged()..mergeFromBuffer(data, registry);
  factory ReviewQueueChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewQueueChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewQueueChanged',
      package: const $pb.PackageName(
          _omitMessageNames ? '' : 'tokuly.engagement.v1'),
      createEmptyInstance: ReviewQueueChanged.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'heldCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewQueueChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewQueueChanged copyWith(void Function(ReviewQueueChanged) updates) =>
      super.copyWith((message) => updates(message as ReviewQueueChanged))
          as ReviewQueueChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReviewQueueChanged() / ReviewQueueChanged.new instead')
  static ReviewQueueChanged create() => ReviewQueueChanged._();
  static $pb.GeneratedMessage $_createMessage() => ReviewQueueChanged._();
  @$core.override
  ReviewQueueChanged createEmptyInstance() => ReviewQueueChanged._();
  @$core.pragma('dart2js:noInline')
  static ReviewQueueChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReviewQueueChanged>(
          ReviewQueueChanged.$_createMessage);
  static ReviewQueueChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get heldCount => $_getI64(0);
  @$pb.TagNumber(1)
  set heldCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHeldCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearHeldCount() => $_clearField(1);
}

/// Comments and replies on any subject, as seen by readers and written by
/// signed-in users.
class CommentServiceApi {
  final $pb.RpcClient _client;

  CommentServiceApi(this._client);

  /// Top-level comments of a subject. The first page starts with the pinned
  /// comment, if any. The caller's own comments that are held or hidden are
  /// included (with their status); nobody else's are.
  ///
  /// While the subject does not accept comments the list is empty for
  /// everyone but its owner and `comments_enabled` is false.
  ///
  /// Public. Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, INVALID_CURSOR.
  $async.Future<ListCommentsResponse> listComments(
          $pb.ClientContext? ctx, ListCommentsRequest request) =>
      _client.invoke<ListCommentsResponse>(ctx, 'CommentService',
          'ListComments', request, ListCommentsResponse());

  /// Replies to a top-level comment, oldest first. Like ListComments, the
  /// list includes the caller's own held or hidden replies, and is empty for
  /// everyone but the subject owner while the subject does not accept
  /// comments.
  ///
  /// Public. Errors: COMMENT_NOT_FOUND (also for a reply: only top-level
  /// comments have replies), INVALID_CURSOR.
  $async.Future<ListRepliesResponse> listReplies(
          $pb.ClientContext? ctx, ListRepliesRequest request) =>
      _client.invoke<ListRepliesResponse>(
          ctx, 'CommentService', 'ListReplies', request, ListRepliesResponse());

  /// One comment, e.g. to open the thread a notification points at
  /// (`?comment=<id>`). For a reply, `parent` is its top-level comment.
  ///
  /// Public. Errors: COMMENT_NOT_FOUND (also for comments the caller may not see).
  $async.Future<GetCommentResponse> getComment(
          $pb.ClientContext? ctx, GetCommentRequest request) =>
      _client.invoke<GetCommentResponse>(
          ctx, 'CommentService', 'GetComment', request, GetCommentResponse());

  /// Writes a comment or a reply. The comment needs text, a stamp or an
  /// image; a stamp and an image cannot be combined. Comments cannot be
  /// written on comments (`SUBJECT_TYPE_COMMENT`): reply with `parent_id`.
  ///
  /// The result may come back with status HELD: the subject owner reviews
  /// comments, or the text tripped one of their filters. Such a comment is
  /// visible to its author and the owner only, until the owner approves it.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, COMMENT_NOT_FOUND (the
  /// parent), COMMENT_NOT_PUBLISHED (failed precondition: the parent is held
  /// or hidden), COMMENTS_DISABLED (failed precondition), COMMENT_EMPTY,
  /// COMMENT_TOO_LONG, TOO_MANY_MENTIONS, ATTACHMENT_CONFLICT,
  /// TIMESTAMP_INVALID, STAMP_NOT_USABLE (the stamp domain's), ASSET_NOT_FOUND,
  /// ASSET_NOT_READY, ASSET_FAILED, ASSET_WRONG_PURPOSE, ASSET_NOT_IMAGE (the
  /// media domain's, for the image), CHANNEL_NOT_FOUND,
  /// DUPLICATE_COMMENT (already exists: the same comment was just posted
  /// here), RATE_LIMITED.
  $async.Future<CreateCommentResponse> createComment(
          $pb.ClientContext? ctx, CreateCommentRequest request) =>
      _client.invoke<CreateCommentResponse>(ctx, 'CommentService',
          'CreateComment', request, CreateCommentResponse());

  /// Changes the text of the caller's own comment and marks it as edited.
  /// The attachment stays. The new text passes the owner's filters again, so
  /// a published comment can come back HELD; editing never publishes a
  /// comment that is held or hidden. Newly mentioned users are notified.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_COMMENT_AUTHOR (permission denied),
  /// COMMENTS_DISABLED (failed precondition: the subject does not accept
  /// comments right now), COMMENT_EMPTY, COMMENT_TOO_LONG, TOO_MANY_MENTIONS,
  /// RATE_LIMITED.
  $async.Future<UpdateCommentResponse> updateComment(
          $pb.ClientContext? ctx, UpdateCommentRequest request) =>
      _client.invoke<UpdateCommentResponse>(ctx, 'CommentService',
          'UpdateComment', request, UpdateCommentResponse());

  /// Deletes a comment and, for a top-level comment, all of its replies.
  /// Allowed for the comment's author and for the subject owner.
  ///
  /// Errors: COMMENT_NOT_FOUND, COMMENT_DELETE_FORBIDDEN (permission denied).
  $async.Future<DeleteCommentResponse> deleteComment(
          $pb.ClientContext? ctx, DeleteCommentRequest request) =>
      _client.invoke<DeleteCommentResponse>(ctx, 'CommentService',
          'DeleteComment', request, DeleteCommentResponse());

  /// Pins a published top-level comment to the top of its subject. A subject
  /// has one pinned comment: pinning another replaces it. Subject owner only.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied),
  /// COMMENT_NOT_PINNABLE (failed precondition: a reply, or not published).
  $async.Future<PinCommentResponse> pinComment(
          $pb.ClientContext? ctx, PinCommentRequest request) =>
      _client.invoke<PinCommentResponse>(
          ctx, 'CommentService', 'PinComment', request, PinCommentResponse());

  /// Removes the pin from a comment. Subject owner only.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied).
  $async.Future<UnpinCommentResponse> unpinComment(
          $pb.ClientContext? ctx, UnpinCommentRequest request) =>
      _client.invoke<UnpinCommentResponse>(ctx, 'CommentService',
          'UnpinComment', request, UnpinCommentResponse());

  /// Gives a comment the creator's heart, or takes it back. Subject owner
  /// only; the comment's author is notified of a new heart.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied),
  /// COMMENT_NOT_PUBLISHED (failed precondition).
  $async.Future<SetCommentHeartResponse> setCommentHeart(
          $pb.ClientContext? ctx, SetCommentHeartRequest request) =>
      _client.invoke<SetCommentHeartResponse>(ctx, 'CommentService',
          'SetCommentHeart', request, SetCommentHeartResponse());

  /// Everything the caller has commented, newest first, with the subject each
  /// comment is on.
  ///
  /// Errors: INVALID_CURSOR.
  $async.Future<ListMyCommentsResponse> listMyComments(
          $pb.ClientContext? ctx, ListMyCommentsRequest request) =>
      _client.invoke<ListMyCommentsResponse>(ctx, 'CommentService',
          'ListMyComments', request, ListMyCommentsResponse());
}

/// For owners: the comments on their subjects, the review queue and the
/// screening rules. Everything here concerns the caller's own subjects.
class CommentModerationServiceApi {
  final $pb.RpcClient _client;

  CommentModerationServiceApi(this._client);

  /// Comments other people wrote on the subjects the caller owns, newest
  /// first: the studio's comment manager. Filter by `status` HELD for the
  /// review queue. Comments of blocked commenters and of people with a block
  /// between them and the caller are left out.
  ///
  /// Errors: SUBJECT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied: the
  /// `subject` filter names someone else's subject), COMMENT_NOT_FOUND (the
  /// `author_of_comment_id` filter), INVALID_CURSOR.
  $async.Future<ListReceivedCommentsResponse> listReceivedComments(
          $pb.ClientContext? ctx, ListReceivedCommentsRequest request) =>
      _client.invoke<ListReceivedCommentsResponse>(
          ctx,
          'CommentModerationService',
          'ListReceivedComments',
          request,
          ListReceivedCommentsResponse());

  /// Publishes a held or hidden comment. People it replies to or mentions are
  /// notified now.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied).
  $async.Future<ApproveCommentResponse> approveComment(
          $pb.ClientContext? ctx, ApproveCommentRequest request) =>
      _client.invoke<ApproveCommentResponse>(ctx, 'CommentModerationService',
          'ApproveComment', request, ApproveCommentResponse());

  /// Takes a comment out of public view without deleting it; ApproveComment
  /// brings it back. Hiding a top-level comment keeps its replies but they
  /// are not reachable while it is hidden. To reject a comment for good, use
  /// CommentService.DeleteComment.
  ///
  /// Errors: COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission denied).
  $async.Future<HideCommentResponse> hideComment(
          $pb.ClientContext? ctx, HideCommentRequest request) =>
      _client.invoke<HideCommentResponse>(ctx, 'CommentModerationService',
          'HideComment', request, HideCommentResponse());

  /// The caller's screening rules.
  $async.Future<GetModerationSettingsResponse> getModerationSettings(
          $pb.ClientContext? ctx, GetModerationSettingsRequest request) =>
      _client.invoke<GetModerationSettingsResponse>(
          ctx,
          'CommentModerationService',
          'GetModerationSettings',
          request,
          GetModerationSettingsResponse());

  /// Replaces the caller's screening rules. They apply to comments written
  /// from now on; comments already published stay.
  ///
  /// Errors: BLOCKED_WORDS_INVALID (too many entries, or one that is empty or
  /// too long).
  $async.Future<UpdateModerationSettingsResponse> updateModerationSettings(
          $pb.ClientContext? ctx, UpdateModerationSettingsRequest request) =>
      _client.invoke<UpdateModerationSettingsResponse>(
          ctx,
          'CommentModerationService',
          'UpdateModerationSettings',
          request,
          UpdateModerationSettingsResponse());

  /// Stops someone from commenting on the caller's subjects. They are not
  /// told: their comments still appear to themselves, and to nobody else.
  /// The account is blocked whichever identity it comments with. Comments
  /// they already wrote under the blocked identity are hidden.
  ///
  /// Errors: USER_NOT_FOUND, COMMENT_NOT_FOUND, NOT_SUBJECT_OWNER (permission
  /// denied: the comment is not on the caller's subject), CANNOT_BLOCK_SELF.
  $async.Future<BlockCommenterResponse> blockCommenter(
          $pb.ClientContext? ctx, BlockCommenterRequest request) =>
      _client.invoke<BlockCommenterResponse>(ctx, 'CommentModerationService',
          'BlockCommenter', request, BlockCommenterResponse());

  /// Lifts a block. Comments hidden by it stay hidden until approved.
  ///
  /// Errors: BLOCK_NOT_FOUND.
  $async.Future<UnblockCommenterResponse> unblockCommenter(
          $pb.ClientContext? ctx, UnblockCommenterRequest request) =>
      _client.invoke<UnblockCommenterResponse>(ctx, 'CommentModerationService',
          'UnblockCommenter', request, UnblockCommenterResponse());

  /// People the caller blocked from commenting, most recent first.
  ///
  /// Errors: INVALID_CURSOR.
  $async.Future<ListBlockedCommentersResponse> listBlockedCommenters(
          $pb.ClientContext? ctx, ListBlockedCommentersRequest request) =>
      _client.invoke<ListBlockedCommentersResponse>(
          ctx,
          'CommentModerationService',
          'ListBlockedCommenters',
          request,
          ListBlockedCommentersResponse());
}

/// Likes, dislikes and emoji reactions on any subject, and the owner's
/// settings for them.
class ReactionServiceApi {
  final $pb.RpcClient _client;

  ReactionServiceApi(this._client);

  /// Reacts to a subject. On a subject that takes one reaction per person,
  /// it replaces the caller's previous reaction. On one that takes several,
  /// an emoji is added next to the caller's others (nothing happens when
  /// they already hold it), and a like and a dislike replace each other.
  /// Comments are subjects too (`SUBJECT_TYPE_COMMENT`); they take likes and
  /// dislikes but no emoji. The subject's owner is notified of likes and
  /// emoji, never of dislikes, grouped per subject ("Aと他2人が…").
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, INTERACTIONS_DISABLED
  /// (failed precondition), REACTION_INVALID (no kind), EMOJI_INVALID (not a
  /// single emoji or `:shortcode:`), EMOJI_NOT_ALLOWED (emoji on a comment),
  /// EMOJI_UNAVAILABLE (failed precondition: no approved custom emoji of that
  /// name), CUSTOM_EMOJI_NOT_ALLOWED (failed precondition: the owner turned
  /// custom emoji off), SENSITIVE_EMOJI_NOT_ALLOWED (failed precondition),
  /// REACTION_EMOJI_LIMIT (failed precondition: the subject carries as many
  /// distinct emoji as it may, and this is a new one), REACTION_LIMIT (failed
  /// precondition: the caller holds as many emoji here as one person may),
  /// RATE_LIMITED.
  $async.Future<SetReactionResponse> setReaction(
          $pb.ClientContext? ctx, SetReactionRequest request) =>
      _client.invoke<SetReactionResponse>(ctx, 'ReactionService', 'SetReaction',
          request, SetReactionResponse());

  /// Takes the caller's reaction back: the one named, or all of them. Does
  /// nothing when there is none. Works by UUID even after the subject
  /// stopped being visible to the caller; the returned counts are then all
  /// zero.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, EMOJI_INVALID,
  /// RATE_LIMITED.
  $async.Future<RemoveReactionResponse> removeReaction(
          $pb.ClientContext? ctx, RemoveReactionRequest request) =>
      _client.invoke<RemoveReactionResponse>(ctx, 'ReactionService',
          'RemoveReaction', request, RemoveReactionResponse());

  /// Who reacted to a subject, most recent first. Emoji reactions are public
  /// to everyone who can see the subject; who liked is only shown to the
  /// subject's owner; who disliked is shown to nobody. People in a block
  /// with the caller (either direction) and people the caller muted are left
  /// out.
  ///
  /// Public. Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT,
  /// REACTION_LIST_PRIVATE (permission denied), EMOJI_INVALID (the emoji
  /// filter), INVALID_CURSOR.
  $async.Future<ListReactionsResponse> listReactions(
          $pb.ClientContext? ctx, ListReactionsRequest request) =>
      _client.invoke<ListReactionsResponse>(ctx, 'ReactionService',
          'ListReactions', request, ListReactionsResponse());

  /// Subjects the caller reacted to, most recent first — e.g. "liked videos"
  /// with subject type VIDEO and kind LIKE. A subject the caller gave several
  /// emoji is listed once per emoji.
  ///
  /// Errors: INVALID_CURSOR.
  $async.Future<ListMyReactionsResponse> listMyReactions(
          $pb.ClientContext? ctx, ListMyReactionsRequest request) =>
      _client.invoke<ListMyReactionsResponse>(ctx, 'ReactionService',
          'ListMyReactions', request, ListMyReactionsResponse());

  /// The caller's settings for reactions to their own content.
  $async.Future<GetReactionSettingsResponse> getReactionSettings(
          $pb.ClientContext? ctx, GetReactionSettingsRequest request) =>
      _client.invoke<GetReactionSettingsResponse>(ctx, 'ReactionService',
          'GetReactionSettings', request, GetReactionSettingsResponse());

  /// Replaces the caller's settings for reactions to their own content.
  ///
  /// Errors: RATE_LIMITED.
  $async.Future<UpdateReactionSettingsResponse> updateReactionSettings(
          $pb.ClientContext? ctx, UpdateReactionSettingsRequest request) =>
      _client.invoke<UpdateReactionSettingsResponse>(ctx, 'ReactionService',
          'UpdateReactionSettings', request, UpdateReactionSettingsResponse());
}

/// The caller's private saved subjects and the collections they sort them
/// into.
class BookmarkServiceApi {
  final $pb.RpcClient _client;

  BookmarkServiceApi(this._client);

  /// Saves a subject. With a collection it is added there and to the default
  /// collection; without one, to the default collection only. Saving what is
  /// already saved changes nothing.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, COLLECTION_NOT_FOUND,
  /// BOOKMARK_LIMIT (failed precondition: the collection is full), RATE_LIMITED.
  $async.Future<AddBookmarkResponse> addBookmark(
          $pb.ClientContext? ctx, AddBookmarkRequest request) =>
      _client.invoke<AddBookmarkResponse>(ctx, 'BookmarkService', 'AddBookmark',
          request, AddBookmarkResponse());

  /// Removes a saved subject: from one collection, or — without a collection
  /// or with the default one — from everywhere. Works by UUID even after the
  /// subject stopped being visible to the caller; `bookmark_count` is then 0.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, COLLECTION_NOT_FOUND, RATE_LIMITED.
  $async.Future<RemoveBookmarkResponse> removeBookmark(
          $pb.ClientContext? ctx, RemoveBookmarkRequest request) =>
      _client.invoke<RemoveBookmarkResponse>(ctx, 'BookmarkService',
          'RemoveBookmark', request, RemoveBookmarkResponse());

  /// Saved subjects of a collection (the default one when none is named),
  /// most recently saved first, optionally of one subject type.
  ///
  /// Errors: COLLECTION_NOT_FOUND, INVALID_CURSOR.
  $async.Future<ListBookmarksResponse> listBookmarks(
          $pb.ClientContext? ctx, ListBookmarksRequest request) =>
      _client.invoke<ListBookmarksResponse>(ctx, 'BookmarkService',
          'ListBookmarks', request, ListBookmarksResponse());

  /// The caller's collections: the default one first, then the others by
  /// name. With a subject, `contains_subject` tells which ones hold it.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT.
  $async.Future<ListCollectionsResponse> listCollections(
          $pb.ClientContext? ctx, ListCollectionsRequest request) =>
      _client.invoke<ListCollectionsResponse>(ctx, 'BookmarkService',
          'ListCollections', request, ListCollectionsResponse());

  /// Creates an empty collection.
  ///
  /// Errors: COLLECTION_NAME_INVALID (empty or longer than 50 characters),
  /// COLLECTION_NAME_TAKEN (already exists), COLLECTION_LIMIT (failed precondition).
  $async.Future<CreateCollectionResponse> createCollection(
          $pb.ClientContext? ctx, CreateCollectionRequest request) =>
      _client.invoke<CreateCollectionResponse>(ctx, 'BookmarkService',
          'CreateCollection', request, CreateCollectionResponse());

  /// Renames a collection.
  ///
  /// Errors: COLLECTION_NOT_FOUND, DEFAULT_COLLECTION (failed precondition),
  /// COLLECTION_NAME_INVALID, COLLECTION_NAME_TAKEN (already exists).
  $async.Future<UpdateCollectionResponse> updateCollection(
          $pb.ClientContext? ctx, UpdateCollectionRequest request) =>
      _client.invoke<UpdateCollectionResponse>(ctx, 'BookmarkService',
          'UpdateCollection', request, UpdateCollectionResponse());

  /// Deletes a collection. What it held stays saved in the default collection.
  ///
  /// Errors: COLLECTION_NOT_FOUND, DEFAULT_COLLECTION (failed precondition).
  $async.Future<DeleteCollectionResponse> deleteCollection(
          $pb.ClientContext? ctx, DeleteCollectionRequest request) =>
      _client.invoke<DeleteCollectionResponse>(ctx, 'BookmarkService',
          'DeleteCollection', request, DeleteCollectionResponse());
}

/// Engagement numbers of subjects, and shares.
class EngagementServiceApi {
  final $pb.RpcClient _client;

  EngagementServiceApi(this._client);

  /// Counts and the caller's own reaction and bookmark for one subject.
  ///
  /// Public. Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT.
  $async.Future<GetEngagementResponse> getEngagement(
          $pb.ClientContext? ctx, GetEngagementRequest request) =>
      _client.invoke<GetEngagementResponse>(ctx, 'EngagementService',
          'GetEngagement', request, GetEngagementResponse());

  /// The same for up to 100 subjects at once, e.g. the items of a feed page.
  /// Subjects the caller cannot see are left out of the result.
  ///
  /// Public. Errors: UNSUPPORTED_SUBJECT.
  $async.Future<BatchGetEngagementResponse> batchGetEngagement(
          $pb.ClientContext? ctx, BatchGetEngagementRequest request) =>
      _client.invoke<BatchGetEngagementResponse>(ctx, 'EngagementService',
          'BatchGetEngagement', request, BatchGetEngagementResponse());

  /// Records that the caller shared a subject and returns the link to share.
  /// Sharing the same subject the same way again within an hour (per user;
  /// per address for guests) is not counted again.
  ///
  /// Public. Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT,
  /// SHARE_TARGET_INVALID, RATE_LIMITED.
  $async.Future<RecordShareResponse> recordShare(
          $pb.ClientContext? ctx, RecordShareRequest request) =>
      _client.invoke<RecordShareResponse>(ctx, 'EngagementService',
          'RecordShare', request, RecordShareResponse());

  /// How often a subject was shared, by target. Subject owner only.
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, NOT_SUBJECT_OWNER
  /// (permission denied).
  $async.Future<GetShareStatsResponse> getShareStats(
          $pb.ClientContext? ctx, GetShareStatsRequest request) =>
      _client.invoke<GetShareStatsResponse>(ctx, 'EngagementService',
          'GetShareStats', request, GetShareStatsResponse());
}

/// Reports to the moderation team, which handles them in
/// `tokuly.admin.v1.ModerationService`.
class ReportServiceApi {
  final $pb.RpcClient _client;

  ReportServiceApi(this._client);

  /// Reports a subject — content, a comment (`SUBJECT_TYPE_COMMENT`) or a
  /// user (`SUBJECT_TYPE_USER`, by UUID or handle) — to the moderation team.
  /// A comment can be reported by whoever had it in front of them also after
  /// it was hidden or a block came between them (not what was written after
  /// the block), and for 30 days after its author edited or deleted it; the
  /// moderation team then gets every version, the reporter none of them. A
  /// user has one open report per subject. A report that has gone unanswered
  /// for a week no longer stands in the way: reporting the subject again
  /// then replaces it (the old one becomes SUPERSEDED).
  ///
  /// Errors: SUBJECT_NOT_FOUND, UNSUPPORTED_SUBJECT, REPORT_CATEGORY_INVALID,
  /// REPORT_TEXT_TOO_LONG (more than 1000 characters), CANNOT_REPORT_OWN
  /// (failed precondition), ALREADY_REPORTED (already exists), RATE_LIMITED.
  $async.Future<CreateReportResponse> createReport(
          $pb.ClientContext? ctx, CreateReportRequest request) =>
      _client.invoke<CreateReportResponse>(ctx, 'ReportService', 'CreateReport',
          request, CreateReportResponse());

  /// The caller's reports, newest first, with their status.
  ///
  /// Errors: INVALID_CURSOR.
  $async.Future<ListMyReportsResponse> listMyReports(
          $pb.ClientContext? ctx, ListMyReportsRequest request) =>
      _client.invoke<ListMyReportsResponse>(ctx, 'ReportService',
          'ListMyReports', request, ListMyReportsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
