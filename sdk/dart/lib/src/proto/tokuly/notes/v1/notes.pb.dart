// This is a generated file - do not edit.
//
// Generated from tokuly/notes/v1/notes.proto.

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
import 'notes.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'notes.pbenum.dart';

/// A short post.
class Note extends $pb.GeneratedMessage {
  factory Note({
    $core.String? id,
    $0.UserSummary? author,
    $core.String? text,
    $core.Iterable<$1.Attachment>? attachments,
    $0.StampRef? stamp,
    PlaceTag? place,
    $0.Visibility? visibility,
    $core.bool? contentWarning,
    ReplyTarget? replyTo,
    QuotedNote? quote,
    $core.Iterable<$core.String>? hashtags,
    $core.Iterable<Mention>? mentions,
    $1.LinkPreview? linkPreview,
    NoteCounters? counters,
    NoteViewerState? viewer,
    $core.bool? pinned,
    $2.Timestamp? createdAt,
    $core.String? circleId,
    $core.Iterable<$0.UserSummary>? directRecipients,
    $core.String? contentWarningText,
    $core.Iterable<AttachmentDetails>? attachmentDetails,
    RichText? body,
    Poll? poll,
    ChannelRef? channel,
    $2.Timestamp? editedAt,
    $core.int? editCount,
    $core.String? language,
    RemoteOrigin? remote,
  }) {
    final result = Note._();
    if (id != null) result.id = id;
    if (author != null) result.author = author;
    if (text != null) result.text = text;
    if (attachments != null) result.attachments.addAll(attachments);
    if (stamp != null) result.stamp = stamp;
    if (place != null) result.place = place;
    if (visibility != null) result.visibility = visibility;
    if (contentWarning != null) result.contentWarning = contentWarning;
    if (replyTo != null) result.replyTo = replyTo;
    if (quote != null) result.quote = quote;
    if (hashtags != null) result.hashtags.addAll(hashtags);
    if (mentions != null) result.mentions.addAll(mentions);
    if (linkPreview != null) result.linkPreview = linkPreview;
    if (counters != null) result.counters = counters;
    if (viewer != null) result.viewer = viewer;
    if (pinned != null) result.pinned = pinned;
    if (createdAt != null) result.createdAt = createdAt;
    if (circleId != null) result.circleId = circleId;
    if (directRecipients != null)
      result.directRecipients.addAll(directRecipients);
    if (contentWarningText != null)
      result.contentWarningText = contentWarningText;
    if (attachmentDetails != null)
      result.attachmentDetails.addAll(attachmentDetails);
    if (body != null) result.body = body;
    if (poll != null) result.poll = poll;
    if (channel != null) result.channel = channel;
    if (editedAt != null) result.editedAt = editedAt;
    if (editCount != null) result.editCount = editCount;
    if (language != null) result.language = language;
    if (remote != null) result.remote = remote;
    return result;
  }

  Note._();

  factory Note.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Note()..mergeFromBuffer(data, registry);
  factory Note.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Note()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Note',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Note.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..pPM<$1.Attachment>(4, _omitFieldNames ? '' : 'attachments',
        subBuilder: $1.Attachment.$_createMessage)
    ..aOM<$0.StampRef>(5, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<PlaceTag>(6, _omitFieldNames ? '' : 'place',
        subBuilder: PlaceTag.$_createMessage)
    ..aE<$0.Visibility>(7, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOB(8, _omitFieldNames ? '' : 'contentWarning')
    ..aOM<ReplyTarget>(9, _omitFieldNames ? '' : 'replyTo',
        subBuilder: ReplyTarget.$_createMessage)
    ..aOM<QuotedNote>(10, _omitFieldNames ? '' : 'quote',
        subBuilder: QuotedNote.$_createMessage)
    ..pPS(11, _omitFieldNames ? '' : 'hashtags')
    ..pPM<Mention>(12, _omitFieldNames ? '' : 'mentions',
        subBuilder: Mention.$_createMessage)
    ..aOM<$1.LinkPreview>(13, _omitFieldNames ? '' : 'linkPreview',
        subBuilder: $1.LinkPreview.$_createMessage)
    ..aOM<NoteCounters>(14, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..aOM<NoteViewerState>(15, _omitFieldNames ? '' : 'viewer',
        subBuilder: NoteViewerState.$_createMessage)
    ..aOB(16, _omitFieldNames ? '' : 'pinned')
    ..aOM<$2.Timestamp>(17, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOS(18, _omitFieldNames ? '' : 'circleId')
    ..pPM<$0.UserSummary>(19, _omitFieldNames ? '' : 'directRecipients',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(20, _omitFieldNames ? '' : 'contentWarningText')
    ..pPM<AttachmentDetails>(21, _omitFieldNames ? '' : 'attachmentDetails',
        subBuilder: AttachmentDetails.$_createMessage)
    ..aOM<RichText>(22, _omitFieldNames ? '' : 'body',
        subBuilder: RichText.$_createMessage)
    ..aOM<Poll>(23, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..aOM<ChannelRef>(24, _omitFieldNames ? '' : 'channel',
        subBuilder: ChannelRef.$_createMessage)
    ..aOM<$2.Timestamp>(25, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aI(26, _omitFieldNames ? '' : 'editCount')
    ..aOS(27, _omitFieldNames ? '' : 'language')
    ..aOM<RemoteOrigin>(28, _omitFieldNames ? '' : 'remote',
        subBuilder: RemoteOrigin.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Note clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Note copyWith(void Function(Note) updates) =>
      super.copyWith((message) => updates(message as Note)) as Note;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Note() / Note.new instead')
  static Note create() => Note._();
  static $pb.GeneratedMessage $_createMessage() => Note._();
  @$core.override
  Note createEmptyInstance() => Note._();
  @$core.pragma('dart2js:noInline')
  static Note getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Note>(Note.$_createMessage);
  static Note? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get author => $_getN(1);
  @$pb.TagNumber(2)
  set author($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAuthor() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuthor() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureAuthor() => $_ensure(1);

  /// The text as written (at most 3000 characters), markup included. May be
  /// empty when the note has media, a stamp or a poll. Clients render `body`.
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// Up to 10 images, or exactly one video.
  @$pb.TagNumber(4)
  $pb.PbList<$1.Attachment> get attachments => $_getList(3);

  /// Unset when the note has no stamp or the stamp is no longer available.
  @$pb.TagNumber(5)
  $0.StampRef get stamp => $_getN(4);
  @$pb.TagNumber(5)
  set stamp($0.StampRef value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStamp() => $_has(4);
  @$pb.TagNumber(5)
  void clearStamp() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.StampRef ensureStamp() => $_ensure(4);

  @$pb.TagNumber(6)
  PlaceTag get place => $_getN(5);
  @$pb.TagNumber(6)
  set place(PlaceTag value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlace() => $_clearField(6);
  @$pb.TagNumber(6)
  PlaceTag ensurePlace() => $_ensure(5);

  /// PUBLIC, FOLLOWERS, FRIENDS, CLOSE_FRIENDS, CIRCLE or PRIVATE (with
  /// `direct_recipients`: a direct note). To anyone but the author a CIRCLE
  /// note reads as FOLLOWERS: members of custom circles are never told
  /// about them (the close-friends mark is shown).
  @$pb.TagNumber(7)
  $0.Visibility get visibility => $_getN(6);
  @$pb.TagNumber(7)
  set visibility($0.Visibility value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasVisibility() => $_has(6);
  @$pb.TagNumber(7)
  void clearVisibility() => $_clearField(7);

  /// The note is folded behind a content warning: clients show
  /// `content_warning_text` (or a generic 「センシティブな内容」) and the rest
  /// behind a tap.
  @$pb.TagNumber(8)
  $core.bool get contentWarning => $_getBF(7);
  @$pb.TagNumber(8)
  set contentWarning($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasContentWarning() => $_has(7);
  @$pb.TagNumber(8)
  void clearContentWarning() => $_clearField(8);

  /// Set when the note is a reply.
  @$pb.TagNumber(9)
  ReplyTarget get replyTo => $_getN(8);
  @$pb.TagNumber(9)
  set replyTo(ReplyTarget value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasReplyTo() => $_has(8);
  @$pb.TagNumber(9)
  void clearReplyTo() => $_clearField(9);
  @$pb.TagNumber(9)
  ReplyTarget ensureReplyTo() => $_ensure(8);

  /// Set when the note quotes another note.
  @$pb.TagNumber(10)
  QuotedNote get quote => $_getN(9);
  @$pb.TagNumber(10)
  set quote(QuotedNote value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasQuote() => $_has(9);
  @$pb.TagNumber(10)
  void clearQuote() => $_clearField(10);
  @$pb.TagNumber(10)
  QuotedNote ensureQuote() => $_ensure(9);

  /// Hashtags found in the text, normalized (lowercase, no '#'), in order of
  /// appearance. Clients link `#tag` in the text to the hashtag timeline.
  @$pb.TagNumber(11)
  $pb.PbList<$core.String> get hashtags => $_getList(10);

  /// `@handle` mentions in the text that name existing users.
  @$pb.TagNumber(12)
  $pb.PbList<Mention> get mentions => $_getList(11);

  /// Preview of the first link in the text. It may arrive a moment after the
  /// note was posted (NotesEvent.link_preview_resolved).
  @$pb.TagNumber(13)
  $1.LinkPreview get linkPreview => $_getN(12);
  @$pb.TagNumber(13)
  set linkPreview($1.LinkPreview value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasLinkPreview() => $_has(12);
  @$pb.TagNumber(13)
  void clearLinkPreview() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.LinkPreview ensureLinkPreview() => $_ensure(12);

  @$pb.TagNumber(14)
  NoteCounters get counters => $_getN(13);
  @$pb.TagNumber(14)
  set counters(NoteCounters value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCounters() => $_has(13);
  @$pb.TagNumber(14)
  void clearCounters() => $_clearField(14);
  @$pb.TagNumber(14)
  NoteCounters ensureCounters() => $_ensure(13);

  /// What the caller did with the note. Unset for anonymous callers.
  @$pb.TagNumber(15)
  NoteViewerState get viewer => $_getN(14);
  @$pb.TagNumber(15)
  set viewer(NoteViewerState value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasViewer() => $_has(14);
  @$pb.TagNumber(15)
  void clearViewer() => $_clearField(15);
  @$pb.TagNumber(15)
  NoteViewerState ensureViewer() => $_ensure(14);

  /// The author pinned this note to their profile.
  @$pb.TagNumber(16)
  $core.bool get pinned => $_getBF(15);
  @$pb.TagNumber(16)
  set pinned($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasPinned() => $_has(15);
  @$pb.TagNumber(16)
  void clearPinned() => $_clearField(16);

  @$pb.TagNumber(17)
  $2.Timestamp get createdAt => $_getN(16);
  @$pb.TagNumber(17)
  set createdAt($2.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasCreatedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearCreatedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $2.Timestamp ensureCreatedAt() => $_ensure(16);

  /// The author only: the circle (tokuly.social.v1.Circle.id) a CIRCLE note
  /// is shared with.
  @$pb.TagNumber(18)
  $core.String get circleId => $_getSZ(17);
  @$pb.TagNumber(18)
  set circleId($core.String value) => $_setString(17, value);
  @$pb.TagNumber(18)
  $core.bool hasCircleId() => $_has(17);
  @$pb.TagNumber(18)
  void clearCircleId() => $_clearField(18);

  /// A direct note: the people it is addressed to (people hidden from the
  /// caller by a block left out).
  @$pb.TagNumber(19)
  $pb.PbList<$0.UserSummary> get directRecipients => $_getList(18);

  /// The content warning line (at most 100 characters); empty for a generic
  /// one or none.
  @$pb.TagNumber(20)
  $core.String get contentWarningText => $_getSZ(19);
  @$pb.TagNumber(20)
  set contentWarningText($core.String value) => $_setString(19, value);
  @$pb.TagNumber(20)
  $core.bool hasContentWarningText() => $_has(19);
  @$pb.TagNumber(20)
  void clearContentWarningText() => $_clearField(20);

  /// Alt text and sensitive mark of each attachment, in the order of
  /// `attachments`.
  @$pb.TagNumber(21)
  $pb.PbList<AttachmentDetails> get attachmentDetails => $_getList(20);

  /// `text` parsed into its markup (see RichText): what clients render.
  @$pb.TagNumber(22)
  RichText get body => $_getN(21);
  @$pb.TagNumber(22)
  set body(RichText value) => $_setField(22, value);
  @$pb.TagNumber(22)
  $core.bool hasBody() => $_has(21);
  @$pb.TagNumber(22)
  void clearBody() => $_clearField(22);
  @$pb.TagNumber(22)
  RichText ensureBody() => $_ensure(21);

  @$pb.TagNumber(23)
  Poll get poll => $_getN(22);
  @$pb.TagNumber(23)
  set poll(Poll value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasPoll() => $_has(22);
  @$pb.TagNumber(23)
  void clearPoll() => $_clearField(23);
  @$pb.TagNumber(23)
  Poll ensurePoll() => $_ensure(22);

  /// The channel the note was posted into.
  @$pb.TagNumber(24)
  ChannelRef get channel => $_getN(23);
  @$pb.TagNumber(24)
  set channel(ChannelRef value) => $_setField(24, value);
  @$pb.TagNumber(24)
  $core.bool hasChannel() => $_has(23);
  @$pb.TagNumber(24)
  void clearChannel() => $_clearField(24);
  @$pb.TagNumber(24)
  ChannelRef ensureChannel() => $_ensure(23);

  /// When the note was last edited; unset if never.
  @$pb.TagNumber(25)
  $2.Timestamp get editedAt => $_getN(24);
  @$pb.TagNumber(25)
  set editedAt($2.Timestamp value) => $_setField(25, value);
  @$pb.TagNumber(25)
  $core.bool hasEditedAt() => $_has(24);
  @$pb.TagNumber(25)
  void clearEditedAt() => $_clearField(25);
  @$pb.TagNumber(25)
  $2.Timestamp ensureEditedAt() => $_ensure(24);

  @$pb.TagNumber(26)
  $core.int get editCount => $_getIZ(25);
  @$pb.TagNumber(26)
  set editCount($core.int value) => $_setSignedInt32(25, value);
  @$pb.TagNumber(26)
  $core.bool hasEditCount() => $_has(25);
  @$pb.TagNumber(26)
  void clearEditCount() => $_clearField(26);

  /// Language of the text when it can be told (`ja`, `en`), else empty.
  @$pb.TagNumber(27)
  $core.String get language => $_getSZ(26);
  @$pb.TagNumber(27)
  set language($core.String value) => $_setString(26, value);
  @$pb.TagNumber(27)
  $core.bool hasLanguage() => $_has(26);
  @$pb.TagNumber(27)
  void clearLanguage() => $_clearField(27);

  /// Set for a post from another server (federation) that reached the
  /// following timeline because the caller follows its author there. Such a
  /// note is read-only: it cannot be liked, renoted, quoted or answered here, only
  /// read, opened on its server and reported. `author` then has an empty
  /// `id`, the account's address (`name@host`) as `handle` and its avatar
  /// served by this server; `visibility` is PUBLIC and the counters are zero.
  @$pb.TagNumber(28)
  RemoteOrigin get remote => $_getN(27);
  @$pb.TagNumber(28)
  set remote(RemoteOrigin value) => $_setField(28, value);
  @$pb.TagNumber(28)
  $core.bool hasRemote() => $_has(27);
  @$pb.TagNumber(28)
  void clearRemote() => $_clearField(28);
  @$pb.TagNumber(28)
  RemoteOrigin ensureRemote() => $_ensure(27);
}

/// Where a note from another server comes from.
class RemoteOrigin extends $pb.GeneratedMessage {
  factory RemoteOrigin({
    $core.String? actorUrl,
    $core.String? address,
    $core.String? url,
    $core.bool? hasMedia,
    $core.Iterable<RemoteImage>? images,
    $core.Iterable<RemoteMedia>? media,
    $core.Iterable<TextEmoji>? authorEmojis,
  }) {
    final result = RemoteOrigin._();
    if (actorUrl != null) result.actorUrl = actorUrl;
    if (address != null) result.address = address;
    if (url != null) result.url = url;
    if (hasMedia != null) result.hasMedia = hasMedia;
    if (images != null) result.images.addAll(images);
    if (media != null) result.media.addAll(media);
    if (authorEmojis != null) result.authorEmojis.addAll(authorEmojis);
    return result;
  }

  RemoteOrigin._();

  factory RemoteOrigin.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteOrigin()..mergeFromBuffer(data, registry);
  factory RemoteOrigin.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteOrigin()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteOrigin',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoteOrigin.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'actorUrl')
    ..aOS(2, _omitFieldNames ? '' : 'address')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOB(4, _omitFieldNames ? '' : 'hasMedia')
    ..pPM<RemoteImage>(5, _omitFieldNames ? '' : 'images',
        subBuilder: RemoteImage.$_createMessage)
    ..pPM<RemoteMedia>(6, _omitFieldNames ? '' : 'media',
        subBuilder: RemoteMedia.$_createMessage)
    ..pPM<TextEmoji>(7, _omitFieldNames ? '' : 'authorEmojis',
        subBuilder: TextEmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteOrigin clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteOrigin copyWith(void Function(RemoteOrigin) updates) =>
      super.copyWith((message) => updates(message as RemoteOrigin))
          as RemoteOrigin;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteOrigin() / RemoteOrigin.new instead')
  static RemoteOrigin create() => RemoteOrigin._();
  static $pb.GeneratedMessage $_createMessage() => RemoteOrigin._();
  @$core.override
  RemoteOrigin createEmptyInstance() => RemoteOrigin._();
  @$core.pragma('dart2js:noInline')
  static RemoteOrigin getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteOrigin>(
          RemoteOrigin.$_createMessage);
  static RemoteOrigin? _defaultInstance;

  /// The author's ActivityPub actor (what tokuly.federation.v1 takes).
  @$pb.TagNumber(1)
  $core.String get actorUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set actorUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActorUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearActorUrl() => $_clearField(1);

  /// `@name@host`.
  @$pb.TagNumber(2)
  $core.String get address => $_getSZ(1);
  @$pb.TagNumber(2)
  set address($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAddress() => $_has(1);
  @$pb.TagNumber(2)
  void clearAddress() => $_clearField(2);

  /// The post on its own server.
  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  /// The post has attachments beyond those of `images` and `media` (more
  /// than four, or of another kind), which are not shown here: clients link
  /// to `url` for them.
  @$pb.TagNumber(4)
  $core.bool get hasMedia => $_getBF(3);
  @$pb.TagNumber(4)
  set hasMedia($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHasMedia() => $_has(3);
  @$pb.TagNumber(4)
  void clearHasMedia() => $_clearField(4);

  /// Its pictures, served by this server: fetched from the other server
  /// through the egress guard, re-encoded, cached for a day. Shown behind
  /// the content warning like the text.
  @$pb.TagNumber(5)
  $pb.PbList<RemoteImage> get images => $_getList(4);

  /// Its videos and recordings, streamed by this server (never loaded from
  /// the other one). With `images`, at most 4 attachments in the post's order.
  @$pb.TagNumber(6)
  $pb.PbList<RemoteMedia> get media => $_getList(5);

  /// The custom emoji of the author's display name (`Note.author`): drawn
  /// where `:name:` appears in it. In the text they are `TextEmoji` already.
  @$pb.TagNumber(7)
  $pb.PbList<TextEmoji> get authorEmojis => $_getList(6);
}

/// A picture of a post from another server.
class RemoteImage extends $pb.GeneratedMessage {
  factory RemoteImage({
    $0.Image? image,
    $core.String? alt,
  }) {
    final result = RemoteImage._();
    if (image != null) result.image = image;
    if (alt != null) result.alt = alt;
    return result;
  }

  RemoteImage._();

  factory RemoteImage.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteImage()..mergeFromBuffer(data, registry);
  factory RemoteImage.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteImage()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteImage',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoteImage.$_createMessage)
    ..aOM<$0.Image>(1, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'alt')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteImage clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteImage copyWith(void Function(RemoteImage) updates) =>
      super.copyWith((message) => updates(message as RemoteImage))
          as RemoteImage;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteImage() / RemoteImage.new instead')
  static RemoteImage create() => RemoteImage._();
  static $pb.GeneratedMessage $_createMessage() => RemoteImage._();
  @$core.override
  RemoteImage createEmptyInstance() => RemoteImage._();
  @$core.pragma('dart2js:noInline')
  static RemoteImage getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteImage>(
          RemoteImage.$_createMessage);
  static RemoteImage? _defaultInstance;

  @$pb.TagNumber(1)
  $0.Image get image => $_getN(0);
  @$pb.TagNumber(1)
  set image($0.Image value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImage() => $_has(0);
  @$pb.TagNumber(1)
  void clearImage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.Image ensureImage() => $_ensure(0);

  /// Its description, as plain text (at most 1500 characters).
  @$pb.TagNumber(2)
  $core.String get alt => $_getSZ(1);
  @$pb.TagNumber(2)
  set alt($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAlt() => $_has(1);
  @$pb.TagNumber(2)
  void clearAlt() => $_clearField(2);
}

/// A video or a recording of a post from another server.
class RemoteMedia extends $pb.GeneratedMessage {
  factory RemoteMedia({
    RemoteMediaKind? kind,
    $core.String? url,
    $core.String? alt,
    $core.int? width,
    $core.int? height,
  }) {
    final result = RemoteMedia._();
    if (kind != null) result.kind = kind;
    if (url != null) result.url = url;
    if (alt != null) result.alt = alt;
    if (width != null) result.width = width;
    if (height != null) result.height = height;
    return result;
  }

  RemoteMedia._();

  factory RemoteMedia.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteMedia()..mergeFromBuffer(data, registry);
  factory RemoteMedia.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoteMedia()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoteMedia',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoteMedia.$_createMessage)
    ..aE<RemoteMediaKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: RemoteMediaKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..aOS(3, _omitFieldNames ? '' : 'alt')
    ..aI(4, _omitFieldNames ? '' : 'width', fieldType: $pb.PbFieldType.OU3)
    ..aI(5, _omitFieldNames ? '' : 'height', fieldType: $pb.PbFieldType.OU3)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteMedia clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoteMedia copyWith(void Function(RemoteMedia) updates) =>
      super.copyWith((message) => updates(message as RemoteMedia))
          as RemoteMedia;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RemoteMedia() / RemoteMedia.new instead')
  static RemoteMedia create() => RemoteMedia._();
  static $pb.GeneratedMessage $_createMessage() => RemoteMedia._();
  @$core.override
  RemoteMedia createEmptyInstance() => RemoteMedia._();
  @$core.pragma('dart2js:noInline')
  static RemoteMedia getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RemoteMedia>(
          RemoteMedia.$_createMessage);
  static RemoteMedia? _defaultInstance;

  @$pb.TagNumber(1)
  RemoteMediaKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(RemoteMediaKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// This server's stream of it: plays in a video or audio element as it is
  /// (byte ranges work); answers 404 when it turns out not to be one.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);

  /// Its description, as plain text (at most 1500 characters).
  @$pb.TagNumber(3)
  $core.String get alt => $_getSZ(2);
  @$pb.TagNumber(3)
  set alt($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAlt() => $_has(2);
  @$pb.TagNumber(3)
  void clearAlt() => $_clearField(3);

  /// Its size as its server gives it (0 when unknown): for the player's shape.
  @$pb.TagNumber(4)
  $core.int get width => $_getIZ(3);
  @$pb.TagNumber(4)
  set width($core.int value) => $_setUnsignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasWidth() => $_has(3);
  @$pb.TagNumber(4)
  void clearWidth() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get height => $_getIZ(4);
  @$pb.TagNumber(5)
  set height($core.int value) => $_setUnsignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHeight() => $_has(4);
  @$pb.TagNumber(5)
  void clearHeight() => $_clearField(5);
}

/// The alt text and sensitive mark of one attachment of a note.
class AttachmentDetails extends $pb.GeneratedMessage {
  factory AttachmentDetails({
    $core.String? assetId,
    $core.String? altText,
    $core.bool? sensitive,
  }) {
    final result = AttachmentDetails._();
    if (assetId != null) result.assetId = assetId;
    if (altText != null) result.altText = altText;
    if (sensitive != null) result.sensitive = sensitive;
    return result;
  }

  AttachmentDetails._();

  factory AttachmentDetails.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AttachmentDetails()..mergeFromBuffer(data, registry);
  factory AttachmentDetails.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AttachmentDetails()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AttachmentDetails',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AttachmentDetails.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'altText')
    ..aOB(3, _omitFieldNames ? '' : 'sensitive')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AttachmentDetails clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AttachmentDetails copyWith(void Function(AttachmentDetails) updates) =>
      super.copyWith((message) => updates(message as AttachmentDetails))
          as AttachmentDetails;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AttachmentDetails() / AttachmentDetails.new instead')
  static AttachmentDetails create() => AttachmentDetails._();
  static $pb.GeneratedMessage $_createMessage() => AttachmentDetails._();
  @$core.override
  AttachmentDetails createEmptyInstance() => AttachmentDetails._();
  @$core.pragma('dart2js:noInline')
  static AttachmentDetails getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AttachmentDetails>(
          AttachmentDetails.$_createMessage);
  static AttachmentDetails? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// At most 1500 characters.
  @$pb.TagNumber(2)
  $core.String get altText => $_getSZ(1);
  @$pb.TagNumber(2)
  set altText($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAltText() => $_has(1);
  @$pb.TagNumber(2)
  void clearAltText() => $_clearField(2);

  /// Shown blurred until tapped (also when the note has no content warning).
  @$pb.TagNumber(3)
  $core.bool get sensitive => $_getBF(2);
  @$pb.TagNumber(3)
  set sensitive($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSensitive() => $_has(2);
  @$pb.TagNumber(3)
  void clearSensitive() => $_clearField(3);
}

/// The channel a note belongs to, as shown on the note.
class ChannelRef extends $pb.GeneratedMessage {
  factory ChannelRef({
    $core.String? id,
    $core.String? name,
    $core.String? color,
  }) {
    final result = ChannelRef._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (color != null) result.color = color;
    return result;
  }

  ChannelRef._();

  factory ChannelRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelRef()..mergeFromBuffer(data, registry);
  factory ChannelRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ChannelRef.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'color')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelRef copyWith(void Function(ChannelRef) updates) =>
      super.copyWith((message) => updates(message as ChannelRef)) as ChannelRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelRef() / ChannelRef.new instead')
  static ChannelRef create() => ChannelRef._();
  static $pb.GeneratedMessage $_createMessage() => ChannelRef._();
  @$core.override
  ChannelRef createEmptyInstance() => ChannelRef._();
  @$core.pragma('dart2js:noInline')
  static ChannelRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChannelRef>(ChannelRef.$_createMessage);
  static ChannelRef? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Theme colour, `#rrggbb`; empty for the default.
  @$pb.TagNumber(3)
  $core.String get color => $_getSZ(2);
  @$pb.TagNumber(3)
  set color($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);
}

/// ── Rich text ──
///
/// A note's text parsed on the server into a typed tree, stored with the
/// note and returned in `Note.body`: clients render it and never parse the
/// text themselves, and nothing outside this tree can be expressed (no HTML,
/// no styles). The grammar (`docs/domains/notes.md` has the rules):
///
///   blocks:  `> ` at the start of lines → quote; a line of ``` (optionally
///            followed by a language) up to the next line of ``` → code
///            block; `<center>` … `</center>` → centred; anything else →
///            paragraphs (one per run of lines; line breaks are kept as
///            "\n" in text).
///   inline:  **bold**, <b>…</b>, *italic*, <i>…</i>, ~~strike~~, <s>…</s>,
///            <small>…</small>, `code`, [label](https://…), bare http(s)
///            links, @handle, #hashtag, :emoji:, $[effect …], and a
///            backslash before any of those characters to write it plainly.
///   effects: tada, jelly, jump, bounce, shake, spin, rainbow, sparkle, x2 —
///            clients play them only when the reader has not asked for
///            reduced motion. Nesting stops at depth 8.
class RichText extends $pb.GeneratedMessage {
  factory RichText({
    $core.Iterable<TextBlock>? blocks,
  }) {
    final result = RichText._();
    if (blocks != null) result.blocks.addAll(blocks);
    return result;
  }

  RichText._();

  factory RichText.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RichText()..mergeFromBuffer(data, registry);
  factory RichText.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RichText()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RichText',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RichText.$_createMessage)
    ..pPM<TextBlock>(1, _omitFieldNames ? '' : 'blocks',
        subBuilder: TextBlock.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RichText clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RichText copyWith(void Function(RichText) updates) =>
      super.copyWith((message) => updates(message as RichText)) as RichText;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RichText() / RichText.new instead')
  static RichText create() => RichText._();
  static $pb.GeneratedMessage $_createMessage() => RichText._();
  @$core.override
  RichText createEmptyInstance() => RichText._();
  @$core.pragma('dart2js:noInline')
  static RichText getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RichText>(RichText.$_createMessage);
  static RichText? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TextBlock> get blocks => $_getList(0);
}

enum TextBlock_Block { paragraph, quote, code, center, notSet }

class TextBlock extends $pb.GeneratedMessage {
  factory TextBlock({
    TextParagraph? paragraph,
    TextParagraphs? quote,
    TextCodeBlock? code,
    TextParagraphs? center,
  }) {
    final result = TextBlock._();
    if (paragraph != null) result.paragraph = paragraph;
    if (quote != null) result.quote = quote;
    if (code != null) result.code = code;
    if (center != null) result.center = center;
    return result;
  }

  TextBlock._();

  factory TextBlock.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextBlock()..mergeFromBuffer(data, registry);
  factory TextBlock.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextBlock()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, TextBlock_Block> _TextBlock_BlockByTag = {
    1: TextBlock_Block.paragraph,
    2: TextBlock_Block.quote,
    3: TextBlock_Block.code,
    4: TextBlock_Block.center,
    0: TextBlock_Block.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextBlock',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextBlock.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOM<TextParagraph>(1, _omitFieldNames ? '' : 'paragraph',
        subBuilder: TextParagraph.$_createMessage)
    ..aOM<TextParagraphs>(2, _omitFieldNames ? '' : 'quote',
        subBuilder: TextParagraphs.$_createMessage)
    ..aOM<TextCodeBlock>(3, _omitFieldNames ? '' : 'code',
        subBuilder: TextCodeBlock.$_createMessage)
    ..aOM<TextParagraphs>(4, _omitFieldNames ? '' : 'center',
        subBuilder: TextParagraphs.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextBlock clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextBlock copyWith(void Function(TextBlock) updates) =>
      super.copyWith((message) => updates(message as TextBlock)) as TextBlock;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextBlock() / TextBlock.new instead')
  static TextBlock create() => TextBlock._();
  static $pb.GeneratedMessage $_createMessage() => TextBlock._();
  @$core.override
  TextBlock createEmptyInstance() => TextBlock._();
  @$core.pragma('dart2js:noInline')
  static TextBlock getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextBlock>(TextBlock.$_createMessage);
  static TextBlock? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  TextBlock_Block whichBlock() => _TextBlock_BlockByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearBlock() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  TextParagraph get paragraph => $_getN(0);
  @$pb.TagNumber(1)
  set paragraph(TextParagraph value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParagraph() => $_has(0);
  @$pb.TagNumber(1)
  void clearParagraph() => $_clearField(1);
  @$pb.TagNumber(1)
  TextParagraph ensureParagraph() => $_ensure(0);

  /// Quoted lines (another note's words, a reply in a reply).
  @$pb.TagNumber(2)
  TextParagraphs get quote => $_getN(1);
  @$pb.TagNumber(2)
  set quote(TextParagraphs value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuote() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuote() => $_clearField(2);
  @$pb.TagNumber(2)
  TextParagraphs ensureQuote() => $_ensure(1);

  @$pb.TagNumber(3)
  TextCodeBlock get code => $_getN(2);
  @$pb.TagNumber(3)
  set code(TextCodeBlock value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCode() => $_has(2);
  @$pb.TagNumber(3)
  void clearCode() => $_clearField(3);
  @$pb.TagNumber(3)
  TextCodeBlock ensureCode() => $_ensure(2);

  @$pb.TagNumber(4)
  TextParagraphs get center => $_getN(3);
  @$pb.TagNumber(4)
  set center(TextParagraphs value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCenter() => $_has(3);
  @$pb.TagNumber(4)
  void clearCenter() => $_clearField(4);
  @$pb.TagNumber(4)
  TextParagraphs ensureCenter() => $_ensure(3);
}

class TextParagraph extends $pb.GeneratedMessage {
  factory TextParagraph({
    $core.Iterable<TextInline>? inlines,
  }) {
    final result = TextParagraph._();
    if (inlines != null) result.inlines.addAll(inlines);
    return result;
  }

  TextParagraph._();

  factory TextParagraph.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextParagraph()..mergeFromBuffer(data, registry);
  factory TextParagraph.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextParagraph()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextParagraph',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextParagraph.$_createMessage)
    ..pPM<TextInline>(1, _omitFieldNames ? '' : 'inlines',
        subBuilder: TextInline.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextParagraph clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextParagraph copyWith(void Function(TextParagraph) updates) =>
      super.copyWith((message) => updates(message as TextParagraph))
          as TextParagraph;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextParagraph() / TextParagraph.new instead')
  static TextParagraph create() => TextParagraph._();
  static $pb.GeneratedMessage $_createMessage() => TextParagraph._();
  @$core.override
  TextParagraph createEmptyInstance() => TextParagraph._();
  @$core.pragma('dart2js:noInline')
  static TextParagraph getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextParagraph>(
          TextParagraph.$_createMessage);
  static TextParagraph? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TextInline> get inlines => $_getList(0);
}

class TextParagraphs extends $pb.GeneratedMessage {
  factory TextParagraphs({
    $core.Iterable<TextParagraph>? paragraphs,
  }) {
    final result = TextParagraphs._();
    if (paragraphs != null) result.paragraphs.addAll(paragraphs);
    return result;
  }

  TextParagraphs._();

  factory TextParagraphs.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextParagraphs()..mergeFromBuffer(data, registry);
  factory TextParagraphs.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextParagraphs()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextParagraphs',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextParagraphs.$_createMessage)
    ..pPM<TextParagraph>(1, _omitFieldNames ? '' : 'paragraphs',
        subBuilder: TextParagraph.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextParagraphs clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextParagraphs copyWith(void Function(TextParagraphs) updates) =>
      super.copyWith((message) => updates(message as TextParagraphs))
          as TextParagraphs;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextParagraphs() / TextParagraphs.new instead')
  static TextParagraphs create() => TextParagraphs._();
  static $pb.GeneratedMessage $_createMessage() => TextParagraphs._();
  @$core.override
  TextParagraphs createEmptyInstance() => TextParagraphs._();
  @$core.pragma('dart2js:noInline')
  static TextParagraphs getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextParagraphs>(
          TextParagraphs.$_createMessage);
  static TextParagraphs? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TextParagraph> get paragraphs => $_getList(0);
}

class TextCodeBlock extends $pb.GeneratedMessage {
  factory TextCodeBlock({
    $core.String? language,
    $core.String? code,
  }) {
    final result = TextCodeBlock._();
    if (language != null) result.language = language;
    if (code != null) result.code = code;
    return result;
  }

  TextCodeBlock._();

  factory TextCodeBlock.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextCodeBlock()..mergeFromBuffer(data, registry);
  factory TextCodeBlock.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextCodeBlock()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextCodeBlock',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextCodeBlock.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'language')
    ..aOS(2, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextCodeBlock clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextCodeBlock copyWith(void Function(TextCodeBlock) updates) =>
      super.copyWith((message) => updates(message as TextCodeBlock))
          as TextCodeBlock;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextCodeBlock() / TextCodeBlock.new instead')
  static TextCodeBlock create() => TextCodeBlock._();
  static $pb.GeneratedMessage $_createMessage() => TextCodeBlock._();
  @$core.override
  TextCodeBlock createEmptyInstance() => TextCodeBlock._();
  @$core.pragma('dart2js:noInline')
  static TextCodeBlock getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextCodeBlock>(
          TextCodeBlock.$_createMessage);
  static TextCodeBlock? _defaultInstance;

  /// As written after the opening ```, e.g. `rust`; may be empty.
  @$pb.TagNumber(1)
  $core.String get language => $_getSZ(0);
  @$pb.TagNumber(1)
  set language($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLanguage() => $_has(0);
  @$pb.TagNumber(1)
  void clearLanguage() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get code => $_getSZ(1);
  @$pb.TagNumber(2)
  set code($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearCode() => $_clearField(2);
}

enum TextInline_Inline {
  text,
  span,
  code,
  link,
  mention,
  hashtag,
  emoji,
  effect,
  notSet
}

class TextInline extends $pb.GeneratedMessage {
  factory TextInline({
    $core.String? text,
    TextSpan? span,
    $core.String? code,
    TextLink? link,
    TextMention? mention,
    TextHashtag? hashtag,
    TextEmoji? emoji,
    TextEffect? effect,
  }) {
    final result = TextInline._();
    if (text != null) result.text = text;
    if (span != null) result.span = span;
    if (code != null) result.code = code;
    if (link != null) result.link = link;
    if (mention != null) result.mention = mention;
    if (hashtag != null) result.hashtag = hashtag;
    if (emoji != null) result.emoji = emoji;
    if (effect != null) result.effect = effect;
    return result;
  }

  TextInline._();

  factory TextInline.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextInline()..mergeFromBuffer(data, registry);
  factory TextInline.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextInline()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, TextInline_Inline> _TextInline_InlineByTag =
      {
    1: TextInline_Inline.text,
    2: TextInline_Inline.span,
    3: TextInline_Inline.code,
    4: TextInline_Inline.link,
    5: TextInline_Inline.mention,
    6: TextInline_Inline.hashtag,
    7: TextInline_Inline.emoji,
    8: TextInline_Inline.effect,
    0: TextInline_Inline.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextInline',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextInline.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8])
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOM<TextSpan>(2, _omitFieldNames ? '' : 'span',
        subBuilder: TextSpan.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'code')
    ..aOM<TextLink>(4, _omitFieldNames ? '' : 'link',
        subBuilder: TextLink.$_createMessage)
    ..aOM<TextMention>(5, _omitFieldNames ? '' : 'mention',
        subBuilder: TextMention.$_createMessage)
    ..aOM<TextHashtag>(6, _omitFieldNames ? '' : 'hashtag',
        subBuilder: TextHashtag.$_createMessage)
    ..aOM<TextEmoji>(7, _omitFieldNames ? '' : 'emoji',
        subBuilder: TextEmoji.$_createMessage)
    ..aOM<TextEffect>(8, _omitFieldNames ? '' : 'effect',
        subBuilder: TextEffect.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextInline clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextInline copyWith(void Function(TextInline) updates) =>
      super.copyWith((message) => updates(message as TextInline)) as TextInline;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextInline() / TextInline.new instead')
  static TextInline create() => TextInline._();
  static $pb.GeneratedMessage $_createMessage() => TextInline._();
  @$core.override
  TextInline createEmptyInstance() => TextInline._();
  @$core.pragma('dart2js:noInline')
  static TextInline getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextInline>(TextInline.$_createMessage);
  static TextInline? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  TextInline_Inline whichInline() => _TextInline_InlineByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  void clearInline() => $_clearField($_whichOneof(0));

  /// Plain text; "\n" is a line break.
  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  TextSpan get span => $_getN(1);
  @$pb.TagNumber(2)
  set span(TextSpan value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSpan() => $_has(1);
  @$pb.TagNumber(2)
  void clearSpan() => $_clearField(2);
  @$pb.TagNumber(2)
  TextSpan ensureSpan() => $_ensure(1);

  /// Inline code, shown in a monospace font.
  @$pb.TagNumber(3)
  $core.String get code => $_getSZ(2);
  @$pb.TagNumber(3)
  set code($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCode() => $_has(2);
  @$pb.TagNumber(3)
  void clearCode() => $_clearField(3);

  @$pb.TagNumber(4)
  TextLink get link => $_getN(3);
  @$pb.TagNumber(4)
  set link(TextLink value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLink() => $_has(3);
  @$pb.TagNumber(4)
  void clearLink() => $_clearField(4);
  @$pb.TagNumber(4)
  TextLink ensureLink() => $_ensure(3);

  @$pb.TagNumber(5)
  TextMention get mention => $_getN(4);
  @$pb.TagNumber(5)
  set mention(TextMention value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasMention() => $_has(4);
  @$pb.TagNumber(5)
  void clearMention() => $_clearField(5);
  @$pb.TagNumber(5)
  TextMention ensureMention() => $_ensure(4);

  @$pb.TagNumber(6)
  TextHashtag get hashtag => $_getN(5);
  @$pb.TagNumber(6)
  set hashtag(TextHashtag value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasHashtag() => $_has(5);
  @$pb.TagNumber(6)
  void clearHashtag() => $_clearField(6);
  @$pb.TagNumber(6)
  TextHashtag ensureHashtag() => $_ensure(5);

  @$pb.TagNumber(7)
  TextEmoji get emoji => $_getN(6);
  @$pb.TagNumber(7)
  set emoji(TextEmoji value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasEmoji() => $_has(6);
  @$pb.TagNumber(7)
  void clearEmoji() => $_clearField(7);
  @$pb.TagNumber(7)
  TextEmoji ensureEmoji() => $_ensure(6);

  @$pb.TagNumber(8)
  TextEffect get effect => $_getN(7);
  @$pb.TagNumber(8)
  set effect(TextEffect value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasEffect() => $_has(7);
  @$pb.TagNumber(8)
  void clearEffect() => $_clearField(8);
  @$pb.TagNumber(8)
  TextEffect ensureEffect() => $_ensure(7);
}

class TextSpan extends $pb.GeneratedMessage {
  factory TextSpan({
    TextStyle? style,
    $core.Iterable<TextInline>? children,
  }) {
    final result = TextSpan._();
    if (style != null) result.style = style;
    if (children != null) result.children.addAll(children);
    return result;
  }

  TextSpan._();

  factory TextSpan.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextSpan()..mergeFromBuffer(data, registry);
  factory TextSpan.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextSpan()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextSpan',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextSpan.$_createMessage)
    ..aE<TextStyle>(1, _omitFieldNames ? '' : 'style',
        enumValues: TextStyle.values)
    ..pPM<TextInline>(2, _omitFieldNames ? '' : 'children',
        subBuilder: TextInline.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextSpan clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextSpan copyWith(void Function(TextSpan) updates) =>
      super.copyWith((message) => updates(message as TextSpan)) as TextSpan;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextSpan() / TextSpan.new instead')
  static TextSpan create() => TextSpan._();
  static $pb.GeneratedMessage $_createMessage() => TextSpan._();
  @$core.override
  TextSpan createEmptyInstance() => TextSpan._();
  @$core.pragma('dart2js:noInline')
  static TextSpan getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextSpan>(TextSpan.$_createMessage);
  static TextSpan? _defaultInstance;

  @$pb.TagNumber(1)
  TextStyle get style => $_getN(0);
  @$pb.TagNumber(1)
  set style(TextStyle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStyle() => $_has(0);
  @$pb.TagNumber(1)
  void clearStyle() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<TextInline> get children => $_getList(1);
}

class TextLink extends $pb.GeneratedMessage {
  factory TextLink({
    $core.String? url,
    $core.Iterable<TextInline>? label,
  }) {
    final result = TextLink._();
    if (url != null) result.url = url;
    if (label != null) result.label.addAll(label);
    return result;
  }

  TextLink._();

  factory TextLink.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextLink()..mergeFromBuffer(data, registry);
  factory TextLink.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextLink()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextLink',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextLink.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..pPM<TextInline>(2, _omitFieldNames ? '' : 'label',
        subBuilder: TextInline.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextLink clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextLink copyWith(void Function(TextLink) updates) =>
      super.copyWith((message) => updates(message as TextLink)) as TextLink;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextLink() / TextLink.new instead')
  static TextLink create() => TextLink._();
  static $pb.GeneratedMessage $_createMessage() => TextLink._();
  @$core.override
  TextLink createEmptyInstance() => TextLink._();
  @$core.pragma('dart2js:noInline')
  static TextLink getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextLink>(TextLink.$_createMessage);
  static TextLink? _defaultInstance;

  /// An http(s) URL.
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  /// `[label](url)`: the label (no links inside); empty for a bare link,
  /// which shows the URL.
  @$pb.TagNumber(2)
  $pb.PbList<TextInline> get label => $_getList(1);
}

class TextMention extends $pb.GeneratedMessage {
  factory TextMention({
    $core.String? handle,
    $core.String? userId,
  }) {
    final result = TextMention._();
    if (handle != null) result.handle = handle;
    if (userId != null) result.userId = userId;
    return result;
  }

  TextMention._();

  factory TextMention.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextMention()..mergeFromBuffer(data, registry);
  factory TextMention.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextMention()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextMention',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextMention.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextMention clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextMention copyWith(void Function(TextMention) updates) =>
      super.copyWith((message) => updates(message as TextMention))
          as TextMention;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextMention() / TextMention.new instead')
  static TextMention create() => TextMention._();
  static $pb.GeneratedMessage $_createMessage() => TextMention._();
  @$core.override
  TextMention createEmptyInstance() => TextMention._();
  @$core.pragma('dart2js:noInline')
  static TextMention getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextMention>(
          TextMention.$_createMessage);
  static TextMention? _defaultInstance;

  /// Lowercase, without '@'.
  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);

  /// The user when the handle names one the reader may know of; empty
  /// otherwise (render as plain text).
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class TextHashtag extends $pb.GeneratedMessage {
  factory TextHashtag({
    $core.String? tag,
    $core.String? text,
  }) {
    final result = TextHashtag._();
    if (tag != null) result.tag = tag;
    if (text != null) result.text = text;
    return result;
  }

  TextHashtag._();

  factory TextHashtag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextHashtag()..mergeFromBuffer(data, registry);
  factory TextHashtag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextHashtag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextHashtag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextHashtag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextHashtag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextHashtag copyWith(void Function(TextHashtag) updates) =>
      super.copyWith((message) => updates(message as TextHashtag))
          as TextHashtag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextHashtag() / TextHashtag.new instead')
  static TextHashtag create() => TextHashtag._();
  static $pb.GeneratedMessage $_createMessage() => TextHashtag._();
  @$core.override
  TextHashtag createEmptyInstance() => TextHashtag._();
  @$core.pragma('dart2js:noInline')
  static TextHashtag getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextHashtag>(
          TextHashtag.$_createMessage);
  static TextHashtag? _defaultInstance;

  /// Normalized (the hashtag timeline's key).
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// As written, without '#'.
  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
}

class TextEmoji extends $pb.GeneratedMessage {
  factory TextEmoji({
    $core.String? name,
    $0.Image? image,
  }) {
    final result = TextEmoji._();
    if (name != null) result.name = name;
    if (image != null) result.image = image;
    return result;
  }

  TextEmoji._();

  factory TextEmoji.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextEmoji()..mergeFromBuffer(data, registry);
  factory TextEmoji.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextEmoji()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextEmoji',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextEmoji.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextEmoji clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextEmoji copyWith(void Function(TextEmoji) updates) =>
      super.copyWith((message) => updates(message as TextEmoji)) as TextEmoji;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextEmoji() / TextEmoji.new instead')
  static TextEmoji create() => TextEmoji._();
  static $pb.GeneratedMessage $_createMessage() => TextEmoji._();
  @$core.override
  TextEmoji createEmptyInstance() => TextEmoji._();
  @$core.pragma('dart2js:noInline')
  static TextEmoji getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextEmoji>(TextEmoji.$_createMessage);
  static TextEmoji? _defaultInstance;

  /// The shortcode without colons.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Unset when no such custom emoji exists (render `:name:`).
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
}

class TextEffect extends $pb.GeneratedMessage {
  factory TextEffect({
    TextEffectKind? kind,
    $core.Iterable<TextInline>? children,
  }) {
    final result = TextEffect._();
    if (kind != null) result.kind = kind;
    if (children != null) result.children.addAll(children);
    return result;
  }

  TextEffect._();

  factory TextEffect.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextEffect()..mergeFromBuffer(data, registry);
  factory TextEffect.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextEffect()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextEffect',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TextEffect.$_createMessage)
    ..aE<TextEffectKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: TextEffectKind.values)
    ..pPM<TextInline>(2, _omitFieldNames ? '' : 'children',
        subBuilder: TextInline.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextEffect clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextEffect copyWith(void Function(TextEffect) updates) =>
      super.copyWith((message) => updates(message as TextEffect)) as TextEffect;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextEffect() / TextEffect.new instead')
  static TextEffect create() => TextEffect._();
  static $pb.GeneratedMessage $_createMessage() => TextEffect._();
  @$core.override
  TextEffect createEmptyInstance() => TextEffect._();
  @$core.pragma('dart2js:noInline')
  static TextEffect getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TextEffect>(TextEffect.$_createMessage);
  static TextEffect? _defaultInstance;

  @$pb.TagNumber(1)
  TextEffectKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(TextEffectKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<TextInline> get children => $_getList(1);
}

/// A poll as one reader sees it. Votes are private: nobody, the author
/// included, learns who voted for what.
class Poll extends $pb.GeneratedMessage {
  factory Poll({
    $core.Iterable<PollChoice>? choices,
    $core.bool? multiple,
    $2.Timestamp? endsAt,
    PollResultsVisibility? resultsVisibility,
    $core.bool? closed,
    $core.bool? resultsVisible,
    $fixnum.Int64? voterCount,
    $core.Iterable<$core.int>? myChoices,
  }) {
    final result = Poll._();
    if (choices != null) result.choices.addAll(choices);
    if (multiple != null) result.multiple = multiple;
    if (endsAt != null) result.endsAt = endsAt;
    if (resultsVisibility != null) result.resultsVisibility = resultsVisibility;
    if (closed != null) result.closed = closed;
    if (resultsVisible != null) result.resultsVisible = resultsVisible;
    if (voterCount != null) result.voterCount = voterCount;
    if (myChoices != null) result.myChoices.addAll(myChoices);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Poll.$_createMessage)
    ..pPM<PollChoice>(1, _omitFieldNames ? '' : 'choices',
        subBuilder: PollChoice.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'multiple')
    ..aOM<$2.Timestamp>(3, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aE<PollResultsVisibility>(4, _omitFieldNames ? '' : 'resultsVisibility',
        enumValues: PollResultsVisibility.values)
    ..aOB(5, _omitFieldNames ? '' : 'closed')
    ..aOB(6, _omitFieldNames ? '' : 'resultsVisible')
    ..aInt64(7, _omitFieldNames ? '' : 'voterCount')
    ..p<$core.int>(8, _omitFieldNames ? '' : 'myChoices', $pb.PbFieldType.K3)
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
  $pb.PbList<PollChoice> get choices => $_getList(0);

  /// Several choices may be picked.
  @$pb.TagNumber(2)
  $core.bool get multiple => $_getBF(1);
  @$pb.TagNumber(2)
  set multiple($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMultiple() => $_has(1);
  @$pb.TagNumber(2)
  void clearMultiple() => $_clearField(2);

  @$pb.TagNumber(3)
  $2.Timestamp get endsAt => $_getN(2);
  @$pb.TagNumber(3)
  set endsAt($2.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEndsAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndsAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $2.Timestamp ensureEndsAt() => $_ensure(2);

  @$pb.TagNumber(4)
  PollResultsVisibility get resultsVisibility => $_getN(3);
  @$pb.TagNumber(4)
  set resultsVisibility(PollResultsVisibility value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasResultsVisibility() => $_has(3);
  @$pb.TagNumber(4)
  void clearResultsVisibility() => $_clearField(4);

  /// The poll is over (`ends_at` passed).
  @$pb.TagNumber(5)
  $core.bool get closed => $_getBF(4);
  @$pb.TagNumber(5)
  set closed($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasClosed() => $_has(4);
  @$pb.TagNumber(5)
  void clearClosed() => $_clearField(5);

  /// The counts are shown to this reader (see results_visibility); when
  /// false every `votes` and `voter_count` is 0.
  @$pb.TagNumber(6)
  $core.bool get resultsVisible => $_getBF(5);
  @$pb.TagNumber(6)
  set resultsVisible($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasResultsVisible() => $_has(5);
  @$pb.TagNumber(6)
  void clearResultsVisible() => $_clearField(6);

  /// People who voted.
  @$pb.TagNumber(7)
  $fixnum.Int64 get voterCount => $_getI64(6);
  @$pb.TagNumber(7)
  set voterCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasVoterCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearVoterCount() => $_clearField(7);

  /// The reader's own choices (indexes into `choices`); empty if they have
  /// not voted.
  @$pb.TagNumber(8)
  $pb.PbList<$core.int> get myChoices => $_getList(7);
}

class PollChoice extends $pb.GeneratedMessage {
  factory PollChoice({
    $core.String? text,
    $fixnum.Int64? votes,
  }) {
    final result = PollChoice._();
    if (text != null) result.text = text;
    if (votes != null) result.votes = votes;
    return result;
  }

  PollChoice._();

  factory PollChoice.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollChoice()..mergeFromBuffer(data, registry);
  factory PollChoice.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollChoice()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollChoice',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PollChoice.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aInt64(2, _omitFieldNames ? '' : 'votes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollChoice clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollChoice copyWith(void Function(PollChoice) updates) =>
      super.copyWith((message) => updates(message as PollChoice)) as PollChoice;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollChoice() / PollChoice.new instead')
  static PollChoice create() => PollChoice._();
  static $pb.GeneratedMessage $_createMessage() => PollChoice._();
  @$core.override
  PollChoice createEmptyInstance() => PollChoice._();
  @$core.pragma('dart2js:noInline')
  static PollChoice getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollChoice>(PollChoice.$_createMessage);
  static PollChoice? _defaultInstance;

  /// 1–50 characters.
  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get votes => $_getI64(1);
  @$pb.TagNumber(2)
  set votes($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVotes() => $_has(1);
  @$pb.TagNumber(2)
  void clearVotes() => $_clearField(2);
}

class PollInput extends $pb.GeneratedMessage {
  factory PollInput({
    $core.Iterable<$core.String>? choices,
    $core.bool? multiple,
    $fixnum.Int64? durationSeconds,
    PollResultsVisibility? resultsVisibility,
  }) {
    final result = PollInput._();
    if (choices != null) result.choices.addAll(choices);
    if (multiple != null) result.multiple = multiple;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (resultsVisibility != null) result.resultsVisibility = resultsVisibility;
    return result;
  }

  PollInput._();

  factory PollInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollInput()..mergeFromBuffer(data, registry);
  factory PollInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PollInput.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'choices')
    ..aOB(2, _omitFieldNames ? '' : 'multiple')
    ..aInt64(3, _omitFieldNames ? '' : 'durationSeconds')
    ..aE<PollResultsVisibility>(4, _omitFieldNames ? '' : 'resultsVisibility',
        enumValues: PollResultsVisibility.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollInput copyWith(void Function(PollInput) updates) =>
      super.copyWith((message) => updates(message as PollInput)) as PollInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollInput() / PollInput.new instead')
  static PollInput create() => PollInput._();
  static $pb.GeneratedMessage $_createMessage() => PollInput._();
  @$core.override
  PollInput createEmptyInstance() => PollInput._();
  @$core.pragma('dart2js:noInline')
  static PollInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollInput>(PollInput.$_createMessage);
  static PollInput? _defaultInstance;

  /// 2–10 choices of 1–50 characters, all different.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get choices => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get multiple => $_getBF(1);
  @$pb.TagNumber(2)
  set multiple($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMultiple() => $_has(1);
  @$pb.TagNumber(2)
  void clearMultiple() => $_clearField(2);

  /// How long the poll runs: 5 minutes to 30 days.
  @$pb.TagNumber(3)
  $fixnum.Int64 get durationSeconds => $_getI64(2);
  @$pb.TagNumber(3)
  set durationSeconds($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);

  @$pb.TagNumber(4)
  PollResultsVisibility get resultsVisibility => $_getN(3);
  @$pb.TagNumber(4)
  set resultsVisibility(PollResultsVisibility value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasResultsVisibility() => $_has(3);
  @$pb.TagNumber(4)
  void clearResultsVisibility() => $_clearField(4);
}

/// What the author says about one attachment when posting or editing.
class AttachmentDetailsInput extends $pb.GeneratedMessage {
  factory AttachmentDetailsInput({
    $core.String? assetId,
    $core.String? altText,
    $core.bool? sensitive,
  }) {
    final result = AttachmentDetailsInput._();
    if (assetId != null) result.assetId = assetId;
    if (altText != null) result.altText = altText;
    if (sensitive != null) result.sensitive = sensitive;
    return result;
  }

  AttachmentDetailsInput._();

  factory AttachmentDetailsInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AttachmentDetailsInput()..mergeFromBuffer(data, registry);
  factory AttachmentDetailsInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AttachmentDetailsInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AttachmentDetailsInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AttachmentDetailsInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'altText')
    ..aOB(3, _omitFieldNames ? '' : 'sensitive')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AttachmentDetailsInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AttachmentDetailsInput copyWith(
          void Function(AttachmentDetailsInput) updates) =>
      super.copyWith((message) => updates(message as AttachmentDetailsInput))
          as AttachmentDetailsInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AttachmentDetailsInput() / AttachmentDetailsInput.new instead')
  static AttachmentDetailsInput create() => AttachmentDetailsInput._();
  static $pb.GeneratedMessage $_createMessage() => AttachmentDetailsInput._();
  @$core.override
  AttachmentDetailsInput createEmptyInstance() => AttachmentDetailsInput._();
  @$core.pragma('dart2js:noInline')
  static AttachmentDetailsInput getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AttachmentDetailsInput>(
          AttachmentDetailsInput.$_createMessage);
  static AttachmentDetailsInput? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get altText => $_getSZ(1);
  @$pb.TagNumber(2)
  set altText($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAltText() => $_has(1);
  @$pb.TagNumber(2)
  void clearAltText() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get sensitive => $_getBF(2);
  @$pb.TagNumber(3)
  set sensitive($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSensitive() => $_has(2);
  @$pb.TagNumber(3)
  void clearSensitive() => $_clearField(3);
}

/// A place a note is tagged with. The client supplies it (from the map or a
/// place search); the server only checks its shape.
class PlaceTag extends $pb.GeneratedMessage {
  factory PlaceTag({
    $core.String? name,
    $0.LatLng? location,
    $core.String? placeId,
  }) {
    final result = PlaceTag._();
    if (name != null) result.name = name;
    if (location != null) result.location = location;
    if (placeId != null) result.placeId = placeId;
    return result;
  }

  PlaceTag._();

  factory PlaceTag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceTag()..mergeFromBuffer(data, registry);
  factory PlaceTag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceTag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceTag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PlaceTag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'placeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceTag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceTag copyWith(void Function(PlaceTag) updates) =>
      super.copyWith((message) => updates(message as PlaceTag)) as PlaceTag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceTag() / PlaceTag.new instead')
  static PlaceTag create() => PlaceTag._();
  static $pb.GeneratedMessage $_createMessage() => PlaceTag._();
  @$core.override
  PlaceTag createEmptyInstance() => PlaceTag._();
  @$core.pragma('dart2js:noInline')
  static PlaceTag getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlaceTag>(PlaceTag.$_createMessage);
  static PlaceTag? _defaultInstance;

  /// Display name, 1–100 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LatLng get location => $_getN(1);
  @$pb.TagNumber(2)
  set location($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLocation() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocation() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensureLocation() => $_ensure(1);

  /// ID of the place in the map's place directory when the user picked one
  /// there, so the tag can open the place page. Optional.
  @$pb.TagNumber(3)
  $core.String get placeId => $_getSZ(2);
  @$pb.TagNumber(3)
  set placeId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaceId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaceId() => $_clearField(3);
}

/// Engagement numbers of a note. Also pushed live (NotesEvent.counters_changed).
class NoteCounters extends $pb.GeneratedMessage {
  factory NoteCounters({
    $core.String? noteId,
    $fixnum.Int64? replyCount,
    $fixnum.Int64? renoteCount,
    $fixnum.Int64? quoteCount,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? viewCount,
    $fixnum.Int64? clipCount,
    $fixnum.Int64? remoteReplyCount,
  }) {
    final result = NoteCounters._();
    if (noteId != null) result.noteId = noteId;
    if (replyCount != null) result.replyCount = replyCount;
    if (renoteCount != null) result.renoteCount = renoteCount;
    if (quoteCount != null) result.quoteCount = quoteCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (viewCount != null) result.viewCount = viewCount;
    if (clipCount != null) result.clipCount = clipCount;
    if (remoteReplyCount != null) result.remoteReplyCount = remoteReplyCount;
    return result;
  }

  NoteCounters._();

  factory NoteCounters.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteCounters()..mergeFromBuffer(data, registry);
  factory NoteCounters.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteCounters()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteCounters',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteCounters.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aInt64(2, _omitFieldNames ? '' : 'replyCount')
    ..aInt64(3, _omitFieldNames ? '' : 'renoteCount')
    ..aInt64(4, _omitFieldNames ? '' : 'quoteCount')
    ..aInt64(5, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(6, _omitFieldNames ? '' : 'viewCount')
    ..aInt64(7, _omitFieldNames ? '' : 'clipCount')
    ..aInt64(8, _omitFieldNames ? '' : 'remoteReplyCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteCounters clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteCounters copyWith(void Function(NoteCounters) updates) =>
      super.copyWith((message) => updates(message as NoteCounters))
          as NoteCounters;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteCounters() / NoteCounters.new instead')
  static NoteCounters create() => NoteCounters._();
  static $pb.GeneratedMessage $_createMessage() => NoteCounters._();
  @$core.override
  NoteCounters createEmptyInstance() => NoteCounters._();
  @$core.pragma('dart2js:noInline')
  static NoteCounters getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NoteCounters>(
          NoteCounters.$_createMessage);
  static NoteCounters? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get replyCount => $_getI64(1);
  @$pb.TagNumber(2)
  set replyCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReplyCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearReplyCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get renoteCount => $_getI64(2);
  @$pb.TagNumber(3)
  set renoteCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRenoteCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearRenoteCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get quoteCount => $_getI64(3);
  @$pb.TagNumber(4)
  set quoteCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasQuoteCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearQuoteCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get likeCount => $_getI64(4);
  @$pb.TagNumber(5)
  set likeCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLikeCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearLikeCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get viewCount => $_getI64(5);
  @$pb.TagNumber(6)
  set viewCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasViewCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearViewCount() => $_clearField(6);

  /// Public clips (ClipService) that hold the note.
  @$pb.TagNumber(7)
  $fixnum.Int64 get clipCount => $_getI64(6);
  @$pb.TagNumber(7)
  set clipCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasClipCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearClipCount() => $_clearField(7);

  /// Of `reply_count`, the replies written on other servers (federation):
  /// they are not listed in the thread; the author was told of each.
  @$pb.TagNumber(8)
  $fixnum.Int64 get remoteReplyCount => $_getI64(7);
  @$pb.TagNumber(8)
  set remoteReplyCount($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRemoteReplyCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearRemoteReplyCount() => $_clearField(8);
}

class NoteViewerState extends $pb.GeneratedMessage {
  factory NoteViewerState({
    $core.bool? liked,
    $core.bool? renoted,
    $core.bool? canRenote,
    $core.bool? canQuote,
    $core.bool? canEdit,
    $core.bool? threadMuted,
  }) {
    final result = NoteViewerState._();
    if (liked != null) result.liked = liked;
    if (renoted != null) result.renoted = renoted;
    if (canRenote != null) result.canRenote = canRenote;
    if (canQuote != null) result.canQuote = canQuote;
    if (canEdit != null) result.canEdit = canEdit;
    if (threadMuted != null) result.threadMuted = threadMuted;
    return result;
  }

  NoteViewerState._();

  factory NoteViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteViewerState()..mergeFromBuffer(data, registry);
  factory NoteViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteViewerState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'liked')
    ..aOB(2, _omitFieldNames ? '' : 'renoted')
    ..aOB(3, _omitFieldNames ? '' : 'canRenote')
    ..aOB(4, _omitFieldNames ? '' : 'canQuote')
    ..aOB(5, _omitFieldNames ? '' : 'canEdit')
    ..aOB(6, _omitFieldNames ? '' : 'threadMuted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteViewerState copyWith(void Function(NoteViewerState) updates) =>
      super.copyWith((message) => updates(message as NoteViewerState))
          as NoteViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteViewerState() / NoteViewerState.new instead')
  static NoteViewerState create() => NoteViewerState._();
  static $pb.GeneratedMessage $_createMessage() => NoteViewerState._();
  @$core.override
  NoteViewerState createEmptyInstance() => NoteViewerState._();
  @$core.pragma('dart2js:noInline')
  static NoteViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NoteViewerState>(
          NoteViewerState.$_createMessage);
  static NoteViewerState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get liked => $_getBF(0);
  @$pb.TagNumber(1)
  set liked($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLiked() => $_has(0);
  @$pb.TagNumber(1)
  void clearLiked() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get renoted => $_getBF(1);
  @$pb.TagNumber(2)
  set renoted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRenoted() => $_has(1);
  @$pb.TagNumber(2)
  void clearRenoted() => $_clearField(2);

  /// The caller may renote the note (see RenoteNote).
  @$pb.TagNumber(3)
  $core.bool get canRenote => $_getBF(2);
  @$pb.TagNumber(3)
  set canRenote($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCanRenote() => $_has(2);
  @$pb.TagNumber(3)
  void clearCanRenote() => $_clearField(3);

  /// The caller may quote the note: everyone may see it.
  @$pb.TagNumber(4)
  $core.bool get canQuote => $_getBF(3);
  @$pb.TagNumber(4)
  set canQuote($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCanQuote() => $_has(3);
  @$pb.TagNumber(4)
  void clearCanQuote() => $_clearField(4);

  /// The caller wrote the note and may still edit it.
  @$pb.TagNumber(5)
  $core.bool get canEdit => $_getBF(4);
  @$pb.TagNumber(5)
  set canEdit($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanEdit() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanEdit() => $_clearField(5);

  /// The caller muted the conversation this note is in.
  @$pb.TagNumber(6)
  $core.bool get threadMuted => $_getBF(5);
  @$pb.TagNumber(6)
  set threadMuted($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasThreadMuted() => $_has(5);
  @$pb.TagNumber(6)
  void clearThreadMuted() => $_clearField(6);
}

/// An `@handle` in a note's text that names a user.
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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

  /// The handle as written in the text, lowercased, without '@'.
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

/// The note a reply answers.
class ReplyTarget extends $pb.GeneratedMessage {
  factory ReplyTarget({
    $core.String? noteId,
    $0.UserSummary? author,
    $core.bool? unavailable,
  }) {
    final result = ReplyTarget._();
    if (noteId != null) result.noteId = noteId;
    if (author != null) result.author = author;
    if (unavailable != null) result.unavailable = unavailable;
    return result;
  }

  ReplyTarget._();

  factory ReplyTarget.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyTarget()..mergeFromBuffer(data, registry);
  factory ReplyTarget.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyTarget()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyTarget',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ReplyTarget.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'unavailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyTarget clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyTarget copyWith(void Function(ReplyTarget) updates) =>
      super.copyWith((message) => updates(message as ReplyTarget))
          as ReplyTarget;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyTarget() / ReplyTarget.new instead')
  static ReplyTarget create() => ReplyTarget._();
  static $pb.GeneratedMessage $_createMessage() => ReplyTarget._();
  @$core.override
  ReplyTarget createEmptyInstance() => ReplyTarget._();
  @$core.pragma('dart2js:noInline')
  static ReplyTarget getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyTarget>(
          ReplyTarget.$_createMessage);
  static ReplyTarget? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  /// Author of that note; known even after the note was deleted, so
  /// 「返信先: @handle」 keeps rendering.
  @$pb.TagNumber(2)
  $0.UserSummary get author => $_getN(1);
  @$pb.TagNumber(2)
  set author($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAuthor() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuthor() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureAuthor() => $_ensure(1);

  /// The note was deleted or the caller may not see it.
  @$pb.TagNumber(3)
  $core.bool get unavailable => $_getBF(2);
  @$pb.TagNumber(3)
  set unavailable($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnavailable() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnavailable() => $_clearField(3);
}

/// The note a quote note shows underneath its own text.
class QuotedNote extends $pb.GeneratedMessage {
  factory QuotedNote({
    $core.String? noteId,
    Note? note,
    $core.bool? unavailable,
  }) {
    final result = QuotedNote._();
    if (noteId != null) result.noteId = noteId;
    if (note != null) result.note = note;
    if (unavailable != null) result.unavailable = unavailable;
    return result;
  }

  QuotedNote._();

  factory QuotedNote.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuotedNote()..mergeFromBuffer(data, registry);
  factory QuotedNote.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuotedNote()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuotedNote',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: QuotedNote.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<Note>(2, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'unavailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuotedNote clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuotedNote copyWith(void Function(QuotedNote) updates) =>
      super.copyWith((message) => updates(message as QuotedNote)) as QuotedNote;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuotedNote() / QuotedNote.new instead')
  static QuotedNote create() => QuotedNote._();
  static $pb.GeneratedMessage $_createMessage() => QuotedNote._();
  @$core.override
  QuotedNote createEmptyInstance() => QuotedNote._();
  @$core.pragma('dart2js:noInline')
  static QuotedNote getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QuotedNote>(QuotedNote.$_createMessage);
  static QuotedNote? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  /// The quoted note (without the note it quotes in turn). Unset when
  /// `unavailable`.
  @$pb.TagNumber(2)
  Note get note => $_getN(1);
  @$pb.TagNumber(2)
  set note(Note value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
  @$pb.TagNumber(2)
  Note ensureNote() => $_ensure(1);

  /// The note was deleted or the caller may not see it.
  @$pb.TagNumber(3)
  $core.bool get unavailable => $_getBF(2);
  @$pb.TagNumber(3)
  set unavailable($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnavailable() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnavailable() => $_clearField(3);
}

/// One row of a timeline: a note, possibly there because someone renoted it.
class TimelineEntry extends $pb.GeneratedMessage {
  factory TimelineEntry({
    Note? note,
    RenoteInfo? renote,
  }) {
    final result = TimelineEntry._();
    if (note != null) result.note = note;
    if (renote != null) result.renote = renote;
    return result;
  }

  TimelineEntry._();

  factory TimelineEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimelineEntry()..mergeFromBuffer(data, registry);
  factory TimelineEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimelineEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimelineEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TimelineEntry.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..aOM<RenoteInfo>(2, _omitFieldNames ? '' : 'renote',
        subBuilder: RenoteInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimelineEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimelineEntry copyWith(void Function(TimelineEntry) updates) =>
      super.copyWith((message) => updates(message as TimelineEntry))
          as TimelineEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TimelineEntry() / TimelineEntry.new instead')
  static TimelineEntry create() => TimelineEntry._();
  static $pb.GeneratedMessage $_createMessage() => TimelineEntry._();
  @$core.override
  TimelineEntry createEmptyInstance() => TimelineEntry._();
  @$core.pragma('dart2js:noInline')
  static TimelineEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TimelineEntry>(
          TimelineEntry.$_createMessage);
  static TimelineEntry? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);

  /// Set when this row is a renote: who renoted the note, and when.
  @$pb.TagNumber(2)
  RenoteInfo get renote => $_getN(1);
  @$pb.TagNumber(2)
  set renote(RenoteInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRenote() => $_has(1);
  @$pb.TagNumber(2)
  void clearRenote() => $_clearField(2);
  @$pb.TagNumber(2)
  RenoteInfo ensureRenote() => $_ensure(1);
}

class RenoteInfo extends $pb.GeneratedMessage {
  factory RenoteInfo({
    $0.UserSummary? user,
    $2.Timestamp? renotedAt,
  }) {
    final result = RenoteInfo._();
    if (user != null) result.user = user;
    if (renotedAt != null) result.renotedAt = renotedAt;
    return result;
  }

  RenoteInfo._();

  factory RenoteInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteInfo()..mergeFromBuffer(data, registry);
  factory RenoteInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RenoteInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RenoteInfo.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$2.Timestamp>(2, _omitFieldNames ? '' : 'renotedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteInfo copyWith(void Function(RenoteInfo) updates) =>
      super.copyWith((message) => updates(message as RenoteInfo)) as RenoteInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RenoteInfo() / RenoteInfo.new instead')
  static RenoteInfo create() => RenoteInfo._();
  static $pb.GeneratedMessage $_createMessage() => RenoteInfo._();
  @$core.override
  RenoteInfo createEmptyInstance() => RenoteInfo._();
  @$core.pragma('dart2js:noInline')
  static RenoteInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RenoteInfo>(RenoteInfo.$_createMessage);
  static RenoteInfo? _defaultInstance;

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
  $2.Timestamp get renotedAt => $_getN(1);
  @$pb.TagNumber(2)
  set renotedAt($2.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRenotedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearRenotedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.Timestamp ensureRenotedAt() => $_ensure(1);
}

/// One rule of the posting rules.
class NoteRule extends $pb.GeneratedMessage {
  factory NoteRule({
    $core.String? title,
    $core.String? body,
  }) {
    final result = NoteRule._();
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    return result;
  }

  NoteRule._();

  factory NoteRule.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteRule()..mergeFromBuffer(data, registry);
  factory NoteRule.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteRule()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteRule',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteRule.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteRule clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteRule copyWith(void Function(NoteRule) updates) =>
      super.copyWith((message) => updates(message as NoteRule)) as NoteRule;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteRule() / NoteRule.new instead')
  static NoteRule create() => NoteRule._();
  static $pb.GeneratedMessage $_createMessage() => NoteRule._();
  @$core.override
  NoteRule createEmptyInstance() => NoteRule._();
  @$core.pragma('dart2js:noInline')
  static NoteRule getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NoteRule>(NoteRule.$_createMessage);
  static NoteRule? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);
}

class GetNoteRulesRequest extends $pb.GeneratedMessage {
  factory GetNoteRulesRequest() => GetNoteRulesRequest._();

  GetNoteRulesRequest._();

  factory GetNoteRulesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRulesRequest()..mergeFromBuffer(data, registry);
  factory GetNoteRulesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRulesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteRulesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteRulesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRulesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRulesRequest copyWith(void Function(GetNoteRulesRequest) updates) =>
      super.copyWith((message) => updates(message as GetNoteRulesRequest))
          as GetNoteRulesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetNoteRulesRequest() / GetNoteRulesRequest.new instead')
  static GetNoteRulesRequest create() => GetNoteRulesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteRulesRequest._();
  @$core.override
  GetNoteRulesRequest createEmptyInstance() => GetNoteRulesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNoteRulesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteRulesRequest>(
          GetNoteRulesRequest.$_createMessage);
  static GetNoteRulesRequest? _defaultInstance;
}

class GetNoteRulesResponse extends $pb.GeneratedMessage {
  factory GetNoteRulesResponse({
    $core.int? version,
    $core.Iterable<NoteRule>? rules,
    $core.bool? agreed,
    $core.int? agreedVersion,
    $2.Timestamp? agreedAt,
  }) {
    final result = GetNoteRulesResponse._();
    if (version != null) result.version = version;
    if (rules != null) result.rules.addAll(rules);
    if (agreed != null) result.agreed = agreed;
    if (agreedVersion != null) result.agreedVersion = agreedVersion;
    if (agreedAt != null) result.agreedAt = agreedAt;
    return result;
  }

  GetNoteRulesResponse._();

  factory GetNoteRulesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRulesResponse()..mergeFromBuffer(data, registry);
  factory GetNoteRulesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRulesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteRulesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteRulesResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'version')
    ..pPM<NoteRule>(2, _omitFieldNames ? '' : 'rules',
        subBuilder: NoteRule.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'agreed')
    ..aI(4, _omitFieldNames ? '' : 'agreedVersion')
    ..aOM<$2.Timestamp>(5, _omitFieldNames ? '' : 'agreedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRulesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRulesResponse copyWith(void Function(GetNoteRulesResponse) updates) =>
      super.copyWith((message) => updates(message as GetNoteRulesResponse))
          as GetNoteRulesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNoteRulesResponse() / GetNoteRulesResponse.new instead')
  static GetNoteRulesResponse create() => GetNoteRulesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteRulesResponse._();
  @$core.override
  GetNoteRulesResponse createEmptyInstance() => GetNoteRulesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNoteRulesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteRulesResponse>(
          GetNoteRulesResponse.$_createMessage);
  static GetNoteRulesResponse? _defaultInstance;

  /// Version of the rules below. Agreeing names it.
  @$pb.TagNumber(1)
  $core.int get version => $_getIZ(0);
  @$pb.TagNumber(1)
  set version($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<NoteRule> get rules => $_getList(1);

  /// The caller agreed to this version and may post.
  @$pb.TagNumber(3)
  $core.bool get agreed => $_getBF(2);
  @$pb.TagNumber(3)
  set agreed($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAgreed() => $_has(2);
  @$pb.TagNumber(3)
  void clearAgreed() => $_clearField(3);

  /// The version the caller agreed to last (0 = never). When it is older
  /// than `version` the rules changed since: 「ルールが更新されたよ」.
  @$pb.TagNumber(4)
  $core.int get agreedVersion => $_getIZ(3);
  @$pb.TagNumber(4)
  set agreedVersion($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAgreedVersion() => $_has(3);
  @$pb.TagNumber(4)
  void clearAgreedVersion() => $_clearField(4);

  @$pb.TagNumber(5)
  $2.Timestamp get agreedAt => $_getN(4);
  @$pb.TagNumber(5)
  set agreedAt($2.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAgreedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearAgreedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $2.Timestamp ensureAgreedAt() => $_ensure(4);
}

class AgreeToNoteRulesRequest extends $pb.GeneratedMessage {
  factory AgreeToNoteRulesRequest({
    $core.int? version,
  }) {
    final result = AgreeToNoteRulesRequest._();
    if (version != null) result.version = version;
    return result;
  }

  AgreeToNoteRulesRequest._();

  factory AgreeToNoteRulesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AgreeToNoteRulesRequest()..mergeFromBuffer(data, registry);
  factory AgreeToNoteRulesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AgreeToNoteRulesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AgreeToNoteRulesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AgreeToNoteRulesRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'version')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AgreeToNoteRulesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AgreeToNoteRulesRequest copyWith(
          void Function(AgreeToNoteRulesRequest) updates) =>
      super.copyWith((message) => updates(message as AgreeToNoteRulesRequest))
          as AgreeToNoteRulesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AgreeToNoteRulesRequest() / AgreeToNoteRulesRequest.new instead')
  static AgreeToNoteRulesRequest create() => AgreeToNoteRulesRequest._();
  static $pb.GeneratedMessage $_createMessage() => AgreeToNoteRulesRequest._();
  @$core.override
  AgreeToNoteRulesRequest createEmptyInstance() => AgreeToNoteRulesRequest._();
  @$core.pragma('dart2js:noInline')
  static AgreeToNoteRulesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AgreeToNoteRulesRequest>(
          AgreeToNoteRulesRequest.$_createMessage);
  static AgreeToNoteRulesRequest? _defaultInstance;

  /// The version shown to the user (GetNoteRulesResponse.version).
  @$pb.TagNumber(1)
  $core.int get version => $_getIZ(0);
  @$pb.TagNumber(1)
  set version($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);
}

class AgreeToNoteRulesResponse extends $pb.GeneratedMessage {
  factory AgreeToNoteRulesResponse({
    $2.Timestamp? agreedAt,
  }) {
    final result = AgreeToNoteRulesResponse._();
    if (agreedAt != null) result.agreedAt = agreedAt;
    return result;
  }

  AgreeToNoteRulesResponse._();

  factory AgreeToNoteRulesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AgreeToNoteRulesResponse()..mergeFromBuffer(data, registry);
  factory AgreeToNoteRulesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AgreeToNoteRulesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AgreeToNoteRulesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AgreeToNoteRulesResponse.$_createMessage)
    ..aOM<$2.Timestamp>(1, _omitFieldNames ? '' : 'agreedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AgreeToNoteRulesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AgreeToNoteRulesResponse copyWith(
          void Function(AgreeToNoteRulesResponse) updates) =>
      super.copyWith((message) => updates(message as AgreeToNoteRulesResponse))
          as AgreeToNoteRulesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AgreeToNoteRulesResponse() / AgreeToNoteRulesResponse.new instead')
  static AgreeToNoteRulesResponse create() => AgreeToNoteRulesResponse._();
  static $pb.GeneratedMessage $_createMessage() => AgreeToNoteRulesResponse._();
  @$core.override
  AgreeToNoteRulesResponse createEmptyInstance() =>
      AgreeToNoteRulesResponse._();
  @$core.pragma('dart2js:noInline')
  static AgreeToNoteRulesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AgreeToNoteRulesResponse>(
          AgreeToNoteRulesResponse.$_createMessage);
  static AgreeToNoteRulesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $2.Timestamp get agreedAt => $_getN(0);
  @$pb.TagNumber(1)
  set agreedAt($2.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAgreedAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearAgreedAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $2.Timestamp ensureAgreedAt() => $_ensure(0);
}

class CreateNoteRequest extends $pb.GeneratedMessage {
  factory CreateNoteRequest({
    $core.String? text,
    $core.Iterable<$core.String>? assetIds,
    $core.String? stampId,
    PlaceTag? place,
    $0.Visibility? visibility,
    $core.String? replyToId,
    $core.String? quoteOfId,
    $core.bool? contentWarning,
    $core.String? idempotencyKey,
    $core.String? circleId,
    $core.Iterable<$core.String>? directUserIds,
    $core.String? contentWarningText,
    $core.Iterable<AttachmentDetailsInput>? attachmentDetails,
    PollInput? poll,
    $core.String? channelId,
  }) {
    final result = CreateNoteRequest._();
    if (text != null) result.text = text;
    if (assetIds != null) result.assetIds.addAll(assetIds);
    if (stampId != null) result.stampId = stampId;
    if (place != null) result.place = place;
    if (visibility != null) result.visibility = visibility;
    if (replyToId != null) result.replyToId = replyToId;
    if (quoteOfId != null) result.quoteOfId = quoteOfId;
    if (contentWarning != null) result.contentWarning = contentWarning;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    if (circleId != null) result.circleId = circleId;
    if (directUserIds != null) result.directUserIds.addAll(directUserIds);
    if (contentWarningText != null)
      result.contentWarningText = contentWarningText;
    if (attachmentDetails != null)
      result.attachmentDetails.addAll(attachmentDetails);
    if (poll != null) result.poll = poll;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  CreateNoteRequest._();

  factory CreateNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNoteRequest()..mergeFromBuffer(data, registry);
  factory CreateNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..pPS(2, _omitFieldNames ? '' : 'assetIds')
    ..aOS(3, _omitFieldNames ? '' : 'stampId')
    ..aOM<PlaceTag>(4, _omitFieldNames ? '' : 'place',
        subBuilder: PlaceTag.$_createMessage)
    ..aE<$0.Visibility>(5, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(6, _omitFieldNames ? '' : 'replyToId')
    ..aOS(7, _omitFieldNames ? '' : 'quoteOfId')
    ..aOB(8, _omitFieldNames ? '' : 'contentWarning')
    ..aOS(9, _omitFieldNames ? '' : 'idempotencyKey')
    ..aOS(10, _omitFieldNames ? '' : 'circleId')
    ..pPS(11, _omitFieldNames ? '' : 'directUserIds')
    ..aOS(12, _omitFieldNames ? '' : 'contentWarningText')
    ..pPM<AttachmentDetailsInput>(
        13, _omitFieldNames ? '' : 'attachmentDetails',
        subBuilder: AttachmentDetailsInput.$_createMessage)
    ..aOM<PollInput>(14, _omitFieldNames ? '' : 'poll',
        subBuilder: PollInput.$_createMessage)
    ..aOS(15, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNoteRequest copyWith(void Function(CreateNoteRequest) updates) =>
      super.copyWith((message) => updates(message as CreateNoteRequest))
          as CreateNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateNoteRequest() / CreateNoteRequest.new instead')
  static CreateNoteRequest create() => CreateNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateNoteRequest._();
  @$core.override
  CreateNoteRequest createEmptyInstance() => CreateNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateNoteRequest>(
          CreateNoteRequest.$_createMessage);
  static CreateNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  /// Uploads made for notes (NOTE_IMAGE / NOTE_VIDEO), in display order: up
  /// to 10 images, or one video.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get assetIds => $_getList(1);

  /// A stamp the caller may send. Optional.
  @$pb.TagNumber(3)
  $core.String get stampId => $_getSZ(2);
  @$pb.TagNumber(3)
  set stampId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStampId() => $_has(2);
  @$pb.TagNumber(3)
  void clearStampId() => $_clearField(3);

  @$pb.TagNumber(4)
  PlaceTag get place => $_getN(3);
  @$pb.TagNumber(4)
  set place(PlaceTag value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPlace() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlace() => $_clearField(4);
  @$pb.TagNumber(4)
  PlaceTag ensurePlace() => $_ensure(3);

  /// PUBLIC, FOLLOWERS, FRIENDS, CLOSE_FRIENDS, CIRCLE (with `circle_id`) or
  /// PRIVATE (with `direct_user_ids`: a direct note). UNSPECIFIED uses the
  /// caller's default (privacy setting `default_note_visibility`). A reply is
  /// never shown more widely than the note it answers: a reply to a PUBLIC,
  /// FOLLOWERS, FRIENDS or CIRCLE note (the last looks like FOLLOWERS to the
  /// replier) takes the narrower of the two; a reply to a CLOSE_FRIENDS or
  /// direct note becomes a direct note to that note's author (and the people
  /// it was addressed to); a reply to a PRIVATE note is private. The author
  /// answering their own close-friends or circle note keeps it there.
  @$pb.TagNumber(5)
  $0.Visibility get visibility => $_getN(4);
  @$pb.TagNumber(5)
  set visibility($0.Visibility value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasVisibility() => $_has(4);
  @$pb.TagNumber(5)
  void clearVisibility() => $_clearField(5);

  /// Makes the note a reply to this note.
  @$pb.TagNumber(6)
  $core.String get replyToId => $_getSZ(5);
  @$pb.TagNumber(6)
  set replyToId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasReplyToId() => $_has(5);
  @$pb.TagNumber(6)
  void clearReplyToId() => $_clearField(6);

  /// Makes the note a quote of this (public) note.
  @$pb.TagNumber(7)
  $core.String get quoteOfId => $_getSZ(6);
  @$pb.TagNumber(7)
  set quoteOfId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasQuoteOfId() => $_has(6);
  @$pb.TagNumber(7)
  void clearQuoteOfId() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get contentWarning => $_getBF(7);
  @$pb.TagNumber(8)
  set contentWarning($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasContentWarning() => $_has(7);
  @$pb.TagNumber(8)
  void clearContentWarning() => $_clearField(8);

  /// Optional client-generated key (at most 64 characters) that makes a
  /// retried request safe: posting again with the same key within 10
  /// minutes returns the note created the first time. A retry that arrives
  /// while the first request is still running fails with REQUEST_IN_PROGRESS
  /// (unavailable): try again shortly.
  @$pb.TagNumber(9)
  $core.String get idempotencyKey => $_getSZ(8);
  @$pb.TagNumber(9)
  set idempotencyKey($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasIdempotencyKey() => $_has(8);
  @$pb.TagNumber(9)
  void clearIdempotencyKey() => $_clearField(9);

  /// For CIRCLE: one of the caller's circles.
  @$pb.TagNumber(10)
  $core.String get circleId => $_getSZ(9);
  @$pb.TagNumber(10)
  set circleId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCircleId() => $_has(9);
  @$pb.TagNumber(10)
  void clearCircleId() => $_clearField(10);

  /// For PRIVATE: the people a direct note is addressed to (1–20 user IDs;
  /// empty = a note to oneself). They are told about it.
  @$pb.TagNumber(11)
  $pb.PbList<$core.String> get directUserIds => $_getList(10);

  /// The content warning line (at most 100 characters). Setting it folds
  /// the note like `content_warning`.
  @$pb.TagNumber(12)
  $core.String get contentWarningText => $_getSZ(11);
  @$pb.TagNumber(12)
  set contentWarningText($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasContentWarningText() => $_has(11);
  @$pb.TagNumber(12)
  void clearContentWarningText() => $_clearField(12);

  /// Alt text and sensitive marks, by asset ID (assets not named here have
  /// neither).
  @$pb.TagNumber(13)
  $pb.PbList<AttachmentDetailsInput> get attachmentDetails => $_getList(12);

  @$pb.TagNumber(14)
  PollInput get poll => $_getN(13);
  @$pb.TagNumber(14)
  set poll(PollInput value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasPoll() => $_has(13);
  @$pb.TagNumber(14)
  void clearPoll() => $_clearField(14);
  @$pb.TagNumber(14)
  PollInput ensurePoll() => $_ensure(13);

  /// Posts the note into this channel (NoteChannelService). Channel notes are
  /// PUBLIC; a reply to a channel note stays in its channel.
  @$pb.TagNumber(15)
  $core.String get channelId => $_getSZ(14);
  @$pb.TagNumber(15)
  set channelId($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasChannelId() => $_has(14);
  @$pb.TagNumber(15)
  void clearChannelId() => $_clearField(15);
}

class CreateNoteResponse extends $pb.GeneratedMessage {
  factory CreateNoteResponse({
    Note? note,
  }) {
    final result = CreateNoteResponse._();
    if (note != null) result.note = note;
    return result;
  }

  CreateNoteResponse._();

  factory CreateNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNoteResponse()..mergeFromBuffer(data, registry);
  factory CreateNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateNoteResponse.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNoteResponse copyWith(void Function(CreateNoteResponse) updates) =>
      super.copyWith((message) => updates(message as CreateNoteResponse))
          as CreateNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateNoteResponse() / CreateNoteResponse.new instead')
  static CreateNoteResponse create() => CreateNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateNoteResponse._();
  @$core.override
  CreateNoteResponse createEmptyInstance() => CreateNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateNoteResponse>(
          CreateNoteResponse.$_createMessage);
  static CreateNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);
}

class DeleteNoteRequest extends $pb.GeneratedMessage {
  factory DeleteNoteRequest({
    $core.String? noteId,
  }) {
    final result = DeleteNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  DeleteNoteRequest._();

  factory DeleteNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNoteRequest()..mergeFromBuffer(data, registry);
  factory DeleteNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNoteRequest copyWith(void Function(DeleteNoteRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteNoteRequest))
          as DeleteNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteNoteRequest() / DeleteNoteRequest.new instead')
  static DeleteNoteRequest create() => DeleteNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteNoteRequest._();
  @$core.override
  DeleteNoteRequest createEmptyInstance() => DeleteNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteNoteRequest>(
          DeleteNoteRequest.$_createMessage);
  static DeleteNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class DeleteNoteResponse extends $pb.GeneratedMessage {
  factory DeleteNoteResponse() => DeleteNoteResponse._();

  DeleteNoteResponse._();

  factory DeleteNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNoteResponse()..mergeFromBuffer(data, registry);
  factory DeleteNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNoteResponse copyWith(void Function(DeleteNoteResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteNoteResponse))
          as DeleteNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteNoteResponse() / DeleteNoteResponse.new instead')
  static DeleteNoteResponse create() => DeleteNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteNoteResponse._();
  @$core.override
  DeleteNoteResponse createEmptyInstance() => DeleteNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteNoteResponse>(
          DeleteNoteResponse.$_createMessage);
  static DeleteNoteResponse? _defaultInstance;
}

class SetNoteVisibilityRequest extends $pb.GeneratedMessage {
  factory SetNoteVisibilityRequest({
    $core.String? noteId,
    $0.Visibility? visibility,
    $core.String? circleId,
    $core.Iterable<$core.String>? directUserIds,
  }) {
    final result = SetNoteVisibilityRequest._();
    if (noteId != null) result.noteId = noteId;
    if (visibility != null) result.visibility = visibility;
    if (circleId != null) result.circleId = circleId;
    if (directUserIds != null) result.directUserIds.addAll(directUserIds);
    return result;
  }

  SetNoteVisibilityRequest._();

  factory SetNoteVisibilityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNoteVisibilityRequest()..mergeFromBuffer(data, registry);
  factory SetNoteVisibilityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNoteVisibilityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetNoteVisibilityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SetNoteVisibilityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aE<$0.Visibility>(2, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(3, _omitFieldNames ? '' : 'circleId')
    ..pPS(4, _omitFieldNames ? '' : 'directUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNoteVisibilityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNoteVisibilityRequest copyWith(
          void Function(SetNoteVisibilityRequest) updates) =>
      super.copyWith((message) => updates(message as SetNoteVisibilityRequest))
          as SetNoteVisibilityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetNoteVisibilityRequest() / SetNoteVisibilityRequest.new instead')
  static SetNoteVisibilityRequest create() => SetNoteVisibilityRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetNoteVisibilityRequest._();
  @$core.override
  SetNoteVisibilityRequest createEmptyInstance() =>
      SetNoteVisibilityRequest._();
  @$core.pragma('dart2js:noInline')
  static SetNoteVisibilityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetNoteVisibilityRequest>(
          SetNoteVisibilityRequest.$_createMessage);
  static SetNoteVisibilityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.Visibility get visibility => $_getN(1);
  @$pb.TagNumber(2)
  set visibility($0.Visibility value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasVisibility() => $_has(1);
  @$pb.TagNumber(2)
  void clearVisibility() => $_clearField(2);

  /// As in CreateNoteRequest.
  @$pb.TagNumber(3)
  $core.String get circleId => $_getSZ(2);
  @$pb.TagNumber(3)
  set circleId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCircleId() => $_has(2);
  @$pb.TagNumber(3)
  void clearCircleId() => $_clearField(3);

  /// As in CreateNoteRequest. People added are not told again.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get directUserIds => $_getList(3);
}

class SetNoteVisibilityResponse extends $pb.GeneratedMessage {
  factory SetNoteVisibilityResponse({
    Note? note,
  }) {
    final result = SetNoteVisibilityResponse._();
    if (note != null) result.note = note;
    return result;
  }

  SetNoteVisibilityResponse._();

  factory SetNoteVisibilityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNoteVisibilityResponse()..mergeFromBuffer(data, registry);
  factory SetNoteVisibilityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNoteVisibilityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetNoteVisibilityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SetNoteVisibilityResponse.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNoteVisibilityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNoteVisibilityResponse copyWith(
          void Function(SetNoteVisibilityResponse) updates) =>
      super.copyWith((message) => updates(message as SetNoteVisibilityResponse))
          as SetNoteVisibilityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetNoteVisibilityResponse() / SetNoteVisibilityResponse.new instead')
  static SetNoteVisibilityResponse create() => SetNoteVisibilityResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetNoteVisibilityResponse._();
  @$core.override
  SetNoteVisibilityResponse createEmptyInstance() =>
      SetNoteVisibilityResponse._();
  @$core.pragma('dart2js:noInline')
  static SetNoteVisibilityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetNoteVisibilityResponse>(
          SetNoteVisibilityResponse.$_createMessage);
  static SetNoteVisibilityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);
}

class PinNoteRequest extends $pb.GeneratedMessage {
  factory PinNoteRequest({
    $core.String? noteId,
  }) {
    final result = PinNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  PinNoteRequest._();

  factory PinNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinNoteRequest()..mergeFromBuffer(data, registry);
  factory PinNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PinNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinNoteRequest copyWith(void Function(PinNoteRequest) updates) =>
      super.copyWith((message) => updates(message as PinNoteRequest))
          as PinNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinNoteRequest() / PinNoteRequest.new instead')
  static PinNoteRequest create() => PinNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinNoteRequest._();
  @$core.override
  PinNoteRequest createEmptyInstance() => PinNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static PinNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinNoteRequest>(
          PinNoteRequest.$_createMessage);
  static PinNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class PinNoteResponse extends $pb.GeneratedMessage {
  factory PinNoteResponse() => PinNoteResponse._();

  PinNoteResponse._();

  factory PinNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinNoteResponse()..mergeFromBuffer(data, registry);
  factory PinNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PinNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinNoteResponse copyWith(void Function(PinNoteResponse) updates) =>
      super.copyWith((message) => updates(message as PinNoteResponse))
          as PinNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinNoteResponse() / PinNoteResponse.new instead')
  static PinNoteResponse create() => PinNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinNoteResponse._();
  @$core.override
  PinNoteResponse createEmptyInstance() => PinNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static PinNoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinNoteResponse>(
          PinNoteResponse.$_createMessage);
  static PinNoteResponse? _defaultInstance;
}

class UnpinNoteRequest extends $pb.GeneratedMessage {
  factory UnpinNoteRequest({
    $core.String? noteId,
  }) {
    final result = UnpinNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  UnpinNoteRequest._();

  factory UnpinNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinNoteRequest()..mergeFromBuffer(data, registry);
  factory UnpinNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnpinNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinNoteRequest copyWith(void Function(UnpinNoteRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinNoteRequest))
          as UnpinNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnpinNoteRequest() / UnpinNoteRequest.new instead')
  static UnpinNoteRequest create() => UnpinNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinNoteRequest._();
  @$core.override
  UnpinNoteRequest createEmptyInstance() => UnpinNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnpinNoteRequest>(
          UnpinNoteRequest.$_createMessage);
  static UnpinNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class UnpinNoteResponse extends $pb.GeneratedMessage {
  factory UnpinNoteResponse() => UnpinNoteResponse._();

  UnpinNoteResponse._();

  factory UnpinNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinNoteResponse()..mergeFromBuffer(data, registry);
  factory UnpinNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnpinNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinNoteResponse copyWith(void Function(UnpinNoteResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinNoteResponse))
          as UnpinNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnpinNoteResponse() / UnpinNoteResponse.new instead')
  static UnpinNoteResponse create() => UnpinNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinNoteResponse._();
  @$core.override
  UnpinNoteResponse createEmptyInstance() => UnpinNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinNoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnpinNoteResponse>(
          UnpinNoteResponse.$_createMessage);
  static UnpinNoteResponse? _defaultInstance;
}

class GetNoteRequest extends $pb.GeneratedMessage {
  factory GetNoteRequest({
    $core.String? noteId,
  }) {
    final result = GetNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  GetNoteRequest._();

  factory GetNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRequest()..mergeFromBuffer(data, registry);
  factory GetNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteRequest copyWith(void Function(GetNoteRequest) updates) =>
      super.copyWith((message) => updates(message as GetNoteRequest))
          as GetNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetNoteRequest() / GetNoteRequest.new instead')
  static GetNoteRequest create() => GetNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteRequest._();
  @$core.override
  GetNoteRequest createEmptyInstance() => GetNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetNoteRequest>(
          GetNoteRequest.$_createMessage);
  static GetNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class GetNoteResponse extends $pb.GeneratedMessage {
  factory GetNoteResponse({
    Note? note,
  }) {
    final result = GetNoteResponse._();
    if (note != null) result.note = note;
    return result;
  }

  GetNoteResponse._();

  factory GetNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteResponse()..mergeFromBuffer(data, registry);
  factory GetNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteResponse.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteResponse copyWith(void Function(GetNoteResponse) updates) =>
      super.copyWith((message) => updates(message as GetNoteResponse))
          as GetNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetNoteResponse() / GetNoteResponse.new instead')
  static GetNoteResponse create() => GetNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteResponse._();
  @$core.override
  GetNoteResponse createEmptyInstance() => GetNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetNoteResponse>(
          GetNoteResponse.$_createMessage);
  static GetNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);
}

class BatchGetNotesRequest extends $pb.GeneratedMessage {
  factory BatchGetNotesRequest({
    $core.Iterable<$core.String>? noteIds,
  }) {
    final result = BatchGetNotesRequest._();
    if (noteIds != null) result.noteIds.addAll(noteIds);
    return result;
  }

  BatchGetNotesRequest._();

  factory BatchGetNotesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetNotesRequest()..mergeFromBuffer(data, registry);
  factory BatchGetNotesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetNotesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetNotesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: BatchGetNotesRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'noteIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetNotesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetNotesRequest copyWith(void Function(BatchGetNotesRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetNotesRequest))
          as BatchGetNotesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetNotesRequest() / BatchGetNotesRequest.new instead')
  static BatchGetNotesRequest create() => BatchGetNotesRequest._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetNotesRequest._();
  @$core.override
  BatchGetNotesRequest createEmptyInstance() => BatchGetNotesRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetNotesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetNotesRequest>(
          BatchGetNotesRequest.$_createMessage);
  static BatchGetNotesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get noteIds => $_getList(0);
}

class BatchGetNotesResponse extends $pb.GeneratedMessage {
  factory BatchGetNotesResponse({
    $core.Iterable<Note>? notes,
  }) {
    final result = BatchGetNotesResponse._();
    if (notes != null) result.notes.addAll(notes);
    return result;
  }

  BatchGetNotesResponse._();

  factory BatchGetNotesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetNotesResponse()..mergeFromBuffer(data, registry);
  factory BatchGetNotesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetNotesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetNotesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: BatchGetNotesResponse.$_createMessage)
    ..pPM<Note>(1, _omitFieldNames ? '' : 'notes',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetNotesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetNotesResponse copyWith(
          void Function(BatchGetNotesResponse) updates) =>
      super.copyWith((message) => updates(message as BatchGetNotesResponse))
          as BatchGetNotesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetNotesResponse() / BatchGetNotesResponse.new instead')
  static BatchGetNotesResponse create() => BatchGetNotesResponse._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetNotesResponse._();
  @$core.override
  BatchGetNotesResponse createEmptyInstance() => BatchGetNotesResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetNotesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetNotesResponse>(
          BatchGetNotesResponse.$_createMessage);
  static BatchGetNotesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Note> get notes => $_getList(0);
}

class GetNoteThreadRequest extends $pb.GeneratedMessage {
  factory GetNoteThreadRequest({
    $core.String? noteId,
    $0.PageRequest? page,
  }) {
    final result = GetNoteThreadRequest._();
    if (noteId != null) result.noteId = noteId;
    if (page != null) result.page = page;
    return result;
  }

  GetNoteThreadRequest._();

  factory GetNoteThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteThreadRequest()..mergeFromBuffer(data, registry);
  factory GetNoteThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteThreadRequest copyWith(void Function(GetNoteThreadRequest) updates) =>
      super.copyWith((message) => updates(message as GetNoteThreadRequest))
          as GetNoteThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNoteThreadRequest() / GetNoteThreadRequest.new instead')
  static GetNoteThreadRequest create() => GetNoteThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteThreadRequest._();
  @$core.override
  GetNoteThreadRequest createEmptyInstance() => GetNoteThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNoteThreadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteThreadRequest>(
          GetNoteThreadRequest.$_createMessage);
  static GetNoteThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  /// Pages through the replies.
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

class GetNoteThreadResponse extends $pb.GeneratedMessage {
  factory GetNoteThreadResponse({
    $core.Iterable<Note>? ancestors,
    Note? note,
    $core.Iterable<Note>? replies,
    $0.PageInfo? page,
  }) {
    final result = GetNoteThreadResponse._();
    if (ancestors != null) result.ancestors.addAll(ancestors);
    if (note != null) result.note = note;
    if (replies != null) result.replies.addAll(replies);
    if (page != null) result.page = page;
    return result;
  }

  GetNoteThreadResponse._();

  factory GetNoteThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteThreadResponse()..mergeFromBuffer(data, registry);
  factory GetNoteThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteThreadResponse.$_createMessage)
    ..pPM<Note>(1, _omitFieldNames ? '' : 'ancestors',
        subBuilder: Note.$_createMessage)
    ..aOM<Note>(2, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..pPM<Note>(3, _omitFieldNames ? '' : 'replies',
        subBuilder: Note.$_createMessage)
    ..aOM<$0.PageInfo>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteThreadResponse copyWith(
          void Function(GetNoteThreadResponse) updates) =>
      super.copyWith((message) => updates(message as GetNoteThreadResponse))
          as GetNoteThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNoteThreadResponse() / GetNoteThreadResponse.new instead')
  static GetNoteThreadResponse create() => GetNoteThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteThreadResponse._();
  @$core.override
  GetNoteThreadResponse createEmptyInstance() => GetNoteThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNoteThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteThreadResponse>(
          GetNoteThreadResponse.$_createMessage);
  static GetNoteThreadResponse? _defaultInstance;

  /// The notes this one answers, the start of the conversation first. The
  /// chain ends early at a note that was deleted or that the caller may not
  /// see. Only on the first page.
  @$pb.TagNumber(1)
  $pb.PbList<Note> get ancestors => $_getList(0);

  @$pb.TagNumber(2)
  Note get note => $_getN(1);
  @$pb.TagNumber(2)
  set note(Note value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
  @$pb.TagNumber(2)
  Note ensureNote() => $_ensure(1);

  /// Direct replies, oldest first.
  @$pb.TagNumber(3)
  $pb.PbList<Note> get replies => $_getList(2);

  @$pb.TagNumber(4)
  $0.PageInfo get page => $_getN(3);
  @$pb.TagNumber(4)
  set page($0.PageInfo value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPage() => $_has(3);
  @$pb.TagNumber(4)
  void clearPage() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.PageInfo ensurePage() => $_ensure(3);
}

class ListNoteQuotesRequest extends $pb.GeneratedMessage {
  factory ListNoteQuotesRequest({
    $core.String? noteId,
    $0.PageRequest? page,
  }) {
    final result = ListNoteQuotesRequest._();
    if (noteId != null) result.noteId = noteId;
    if (page != null) result.page = page;
    return result;
  }

  ListNoteQuotesRequest._();

  factory ListNoteQuotesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteQuotesRequest()..mergeFromBuffer(data, registry);
  factory ListNoteQuotesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteQuotesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteQuotesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteQuotesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteQuotesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteQuotesRequest copyWith(
          void Function(ListNoteQuotesRequest) updates) =>
      super.copyWith((message) => updates(message as ListNoteQuotesRequest))
          as ListNoteQuotesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteQuotesRequest() / ListNoteQuotesRequest.new instead')
  static ListNoteQuotesRequest create() => ListNoteQuotesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteQuotesRequest._();
  @$core.override
  ListNoteQuotesRequest createEmptyInstance() => ListNoteQuotesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNoteQuotesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteQuotesRequest>(
          ListNoteQuotesRequest.$_createMessage);
  static ListNoteQuotesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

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

class ListNoteQuotesResponse extends $pb.GeneratedMessage {
  factory ListNoteQuotesResponse({
    $core.Iterable<Note>? notes,
    $0.PageInfo? page,
  }) {
    final result = ListNoteQuotesResponse._();
    if (notes != null) result.notes.addAll(notes);
    if (page != null) result.page = page;
    return result;
  }

  ListNoteQuotesResponse._();

  factory ListNoteQuotesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteQuotesResponse()..mergeFromBuffer(data, registry);
  factory ListNoteQuotesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteQuotesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteQuotesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteQuotesResponse.$_createMessage)
    ..pPM<Note>(1, _omitFieldNames ? '' : 'notes',
        subBuilder: Note.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteQuotesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteQuotesResponse copyWith(
          void Function(ListNoteQuotesResponse) updates) =>
      super.copyWith((message) => updates(message as ListNoteQuotesResponse))
          as ListNoteQuotesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteQuotesResponse() / ListNoteQuotesResponse.new instead')
  static ListNoteQuotesResponse create() => ListNoteQuotesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteQuotesResponse._();
  @$core.override
  ListNoteQuotesResponse createEmptyInstance() => ListNoteQuotesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNoteQuotesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteQuotesResponse>(
          ListNoteQuotesResponse.$_createMessage);
  static ListNoteQuotesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Note> get notes => $_getList(0);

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

class RecordNoteViewsRequest extends $pb.GeneratedMessage {
  factory RecordNoteViewsRequest({
    $core.Iterable<$core.String>? noteIds,
  }) {
    final result = RecordNoteViewsRequest._();
    if (noteIds != null) result.noteIds.addAll(noteIds);
    return result;
  }

  RecordNoteViewsRequest._();

  factory RecordNoteViewsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNoteViewsRequest()..mergeFromBuffer(data, registry);
  factory RecordNoteViewsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNoteViewsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordNoteViewsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RecordNoteViewsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'noteIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNoteViewsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNoteViewsRequest copyWith(
          void Function(RecordNoteViewsRequest) updates) =>
      super.copyWith((message) => updates(message as RecordNoteViewsRequest))
          as RecordNoteViewsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordNoteViewsRequest() / RecordNoteViewsRequest.new instead')
  static RecordNoteViewsRequest create() => RecordNoteViewsRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordNoteViewsRequest._();
  @$core.override
  RecordNoteViewsRequest createEmptyInstance() => RecordNoteViewsRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordNoteViewsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordNoteViewsRequest>(
          RecordNoteViewsRequest.$_createMessage);
  static RecordNoteViewsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get noteIds => $_getList(0);
}

class RecordNoteViewsResponse extends $pb.GeneratedMessage {
  factory RecordNoteViewsResponse() => RecordNoteViewsResponse._();

  RecordNoteViewsResponse._();

  factory RecordNoteViewsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNoteViewsResponse()..mergeFromBuffer(data, registry);
  factory RecordNoteViewsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNoteViewsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordNoteViewsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RecordNoteViewsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNoteViewsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNoteViewsResponse copyWith(
          void Function(RecordNoteViewsResponse) updates) =>
      super.copyWith((message) => updates(message as RecordNoteViewsResponse))
          as RecordNoteViewsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordNoteViewsResponse() / RecordNoteViewsResponse.new instead')
  static RecordNoteViewsResponse create() => RecordNoteViewsResponse._();
  static $pb.GeneratedMessage $_createMessage() => RecordNoteViewsResponse._();
  @$core.override
  RecordNoteViewsResponse createEmptyInstance() => RecordNoteViewsResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordNoteViewsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordNoteViewsResponse>(
          RecordNoteViewsResponse.$_createMessage);
  static RecordNoteViewsResponse? _defaultInstance;
}

class LikeNoteRequest extends $pb.GeneratedMessage {
  factory LikeNoteRequest({
    $core.String? noteId,
  }) {
    final result = LikeNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  LikeNoteRequest._();

  factory LikeNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LikeNoteRequest()..mergeFromBuffer(data, registry);
  factory LikeNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LikeNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LikeNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: LikeNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LikeNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LikeNoteRequest copyWith(void Function(LikeNoteRequest) updates) =>
      super.copyWith((message) => updates(message as LikeNoteRequest))
          as LikeNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LikeNoteRequest() / LikeNoteRequest.new instead')
  static LikeNoteRequest create() => LikeNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => LikeNoteRequest._();
  @$core.override
  LikeNoteRequest createEmptyInstance() => LikeNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static LikeNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LikeNoteRequest>(
          LikeNoteRequest.$_createMessage);
  static LikeNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class LikeNoteResponse extends $pb.GeneratedMessage {
  factory LikeNoteResponse({
    NoteCounters? counters,
  }) {
    final result = LikeNoteResponse._();
    if (counters != null) result.counters = counters;
    return result;
  }

  LikeNoteResponse._();

  factory LikeNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LikeNoteResponse()..mergeFromBuffer(data, registry);
  factory LikeNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LikeNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LikeNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: LikeNoteResponse.$_createMessage)
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LikeNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LikeNoteResponse copyWith(void Function(LikeNoteResponse) updates) =>
      super.copyWith((message) => updates(message as LikeNoteResponse))
          as LikeNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LikeNoteResponse() / LikeNoteResponse.new instead')
  static LikeNoteResponse create() => LikeNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => LikeNoteResponse._();
  @$core.override
  LikeNoteResponse createEmptyInstance() => LikeNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static LikeNoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LikeNoteResponse>(
          LikeNoteResponse.$_createMessage);
  static LikeNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteCounters get counters => $_getN(0);
  @$pb.TagNumber(1)
  set counters(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounters() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounters() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCounters() => $_ensure(0);
}

class UnlikeNoteRequest extends $pb.GeneratedMessage {
  factory UnlikeNoteRequest({
    $core.String? noteId,
  }) {
    final result = UnlikeNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  UnlikeNoteRequest._();

  factory UnlikeNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnlikeNoteRequest()..mergeFromBuffer(data, registry);
  factory UnlikeNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnlikeNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnlikeNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnlikeNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnlikeNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnlikeNoteRequest copyWith(void Function(UnlikeNoteRequest) updates) =>
      super.copyWith((message) => updates(message as UnlikeNoteRequest))
          as UnlikeNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnlikeNoteRequest() / UnlikeNoteRequest.new instead')
  static UnlikeNoteRequest create() => UnlikeNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnlikeNoteRequest._();
  @$core.override
  UnlikeNoteRequest createEmptyInstance() => UnlikeNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static UnlikeNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnlikeNoteRequest>(
          UnlikeNoteRequest.$_createMessage);
  static UnlikeNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class UnlikeNoteResponse extends $pb.GeneratedMessage {
  factory UnlikeNoteResponse({
    NoteCounters? counters,
  }) {
    final result = UnlikeNoteResponse._();
    if (counters != null) result.counters = counters;
    return result;
  }

  UnlikeNoteResponse._();

  factory UnlikeNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnlikeNoteResponse()..mergeFromBuffer(data, registry);
  factory UnlikeNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnlikeNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnlikeNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnlikeNoteResponse.$_createMessage)
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnlikeNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnlikeNoteResponse copyWith(void Function(UnlikeNoteResponse) updates) =>
      super.copyWith((message) => updates(message as UnlikeNoteResponse))
          as UnlikeNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnlikeNoteResponse() / UnlikeNoteResponse.new instead')
  static UnlikeNoteResponse create() => UnlikeNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnlikeNoteResponse._();
  @$core.override
  UnlikeNoteResponse createEmptyInstance() => UnlikeNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static UnlikeNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnlikeNoteResponse>(
          UnlikeNoteResponse.$_createMessage);
  static UnlikeNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteCounters get counters => $_getN(0);
  @$pb.TagNumber(1)
  set counters(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounters() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounters() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCounters() => $_ensure(0);
}

class RenoteNoteRequest extends $pb.GeneratedMessage {
  factory RenoteNoteRequest({
    $core.String? noteId,
  }) {
    final result = RenoteNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  RenoteNoteRequest._();

  factory RenoteNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteNoteRequest()..mergeFromBuffer(data, registry);
  factory RenoteNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RenoteNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RenoteNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteNoteRequest copyWith(void Function(RenoteNoteRequest) updates) =>
      super.copyWith((message) => updates(message as RenoteNoteRequest))
          as RenoteNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RenoteNoteRequest() / RenoteNoteRequest.new instead')
  static RenoteNoteRequest create() => RenoteNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => RenoteNoteRequest._();
  @$core.override
  RenoteNoteRequest createEmptyInstance() => RenoteNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static RenoteNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RenoteNoteRequest>(
          RenoteNoteRequest.$_createMessage);
  static RenoteNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class RenoteNoteResponse extends $pb.GeneratedMessage {
  factory RenoteNoteResponse({
    NoteCounters? counters,
  }) {
    final result = RenoteNoteResponse._();
    if (counters != null) result.counters = counters;
    return result;
  }

  RenoteNoteResponse._();

  factory RenoteNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteNoteResponse()..mergeFromBuffer(data, registry);
  factory RenoteNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RenoteNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RenoteNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RenoteNoteResponse.$_createMessage)
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RenoteNoteResponse copyWith(void Function(RenoteNoteResponse) updates) =>
      super.copyWith((message) => updates(message as RenoteNoteResponse))
          as RenoteNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RenoteNoteResponse() / RenoteNoteResponse.new instead')
  static RenoteNoteResponse create() => RenoteNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => RenoteNoteResponse._();
  @$core.override
  RenoteNoteResponse createEmptyInstance() => RenoteNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static RenoteNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RenoteNoteResponse>(
          RenoteNoteResponse.$_createMessage);
  static RenoteNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteCounters get counters => $_getN(0);
  @$pb.TagNumber(1)
  set counters(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounters() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounters() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCounters() => $_ensure(0);
}

class UndoRenoteRequest extends $pb.GeneratedMessage {
  factory UndoRenoteRequest({
    $core.String? noteId,
  }) {
    final result = UndoRenoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  UndoRenoteRequest._();

  factory UndoRenoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoRenoteRequest()..mergeFromBuffer(data, registry);
  factory UndoRenoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoRenoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoRenoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UndoRenoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoRenoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoRenoteRequest copyWith(void Function(UndoRenoteRequest) updates) =>
      super.copyWith((message) => updates(message as UndoRenoteRequest))
          as UndoRenoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UndoRenoteRequest() / UndoRenoteRequest.new instead')
  static UndoRenoteRequest create() => UndoRenoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => UndoRenoteRequest._();
  @$core.override
  UndoRenoteRequest createEmptyInstance() => UndoRenoteRequest._();
  @$core.pragma('dart2js:noInline')
  static UndoRenoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UndoRenoteRequest>(
          UndoRenoteRequest.$_createMessage);
  static UndoRenoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class UndoRenoteResponse extends $pb.GeneratedMessage {
  factory UndoRenoteResponse({
    NoteCounters? counters,
  }) {
    final result = UndoRenoteResponse._();
    if (counters != null) result.counters = counters;
    return result;
  }

  UndoRenoteResponse._();

  factory UndoRenoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoRenoteResponse()..mergeFromBuffer(data, registry);
  factory UndoRenoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoRenoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoRenoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UndoRenoteResponse.$_createMessage)
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoRenoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoRenoteResponse copyWith(void Function(UndoRenoteResponse) updates) =>
      super.copyWith((message) => updates(message as UndoRenoteResponse))
          as UndoRenoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UndoRenoteResponse() / UndoRenoteResponse.new instead')
  static UndoRenoteResponse create() => UndoRenoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => UndoRenoteResponse._();
  @$core.override
  UndoRenoteResponse createEmptyInstance() => UndoRenoteResponse._();
  @$core.pragma('dart2js:noInline')
  static UndoRenoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoRenoteResponse>(
          UndoRenoteResponse.$_createMessage);
  static UndoRenoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteCounters get counters => $_getN(0);
  @$pb.TagNumber(1)
  set counters(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounters() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounters() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCounters() => $_ensure(0);
}

class ListNoteLikersRequest extends $pb.GeneratedMessage {
  factory ListNoteLikersRequest({
    $core.String? noteId,
    $0.PageRequest? page,
  }) {
    final result = ListNoteLikersRequest._();
    if (noteId != null) result.noteId = noteId;
    if (page != null) result.page = page;
    return result;
  }

  ListNoteLikersRequest._();

  factory ListNoteLikersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteLikersRequest()..mergeFromBuffer(data, registry);
  factory ListNoteLikersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteLikersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteLikersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteLikersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteLikersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteLikersRequest copyWith(
          void Function(ListNoteLikersRequest) updates) =>
      super.copyWith((message) => updates(message as ListNoteLikersRequest))
          as ListNoteLikersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteLikersRequest() / ListNoteLikersRequest.new instead')
  static ListNoteLikersRequest create() => ListNoteLikersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteLikersRequest._();
  @$core.override
  ListNoteLikersRequest createEmptyInstance() => ListNoteLikersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNoteLikersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteLikersRequest>(
          ListNoteLikersRequest.$_createMessage);
  static ListNoteLikersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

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

class ListNoteLikersResponse extends $pb.GeneratedMessage {
  factory ListNoteLikersResponse({
    $core.Iterable<$0.UserSummary>? users,
    $0.PageInfo? page,
  }) {
    final result = ListNoteLikersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListNoteLikersResponse._();

  factory ListNoteLikersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteLikersResponse()..mergeFromBuffer(data, registry);
  factory ListNoteLikersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteLikersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteLikersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteLikersResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteLikersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteLikersResponse copyWith(
          void Function(ListNoteLikersResponse) updates) =>
      super.copyWith((message) => updates(message as ListNoteLikersResponse))
          as ListNoteLikersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteLikersResponse() / ListNoteLikersResponse.new instead')
  static ListNoteLikersResponse create() => ListNoteLikersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteLikersResponse._();
  @$core.override
  ListNoteLikersResponse createEmptyInstance() => ListNoteLikersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNoteLikersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteLikersResponse>(
          ListNoteLikersResponse.$_createMessage);
  static ListNoteLikersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get users => $_getList(0);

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

class ListNoteRenotersRequest extends $pb.GeneratedMessage {
  factory ListNoteRenotersRequest({
    $core.String? noteId,
    $0.PageRequest? page,
  }) {
    final result = ListNoteRenotersRequest._();
    if (noteId != null) result.noteId = noteId;
    if (page != null) result.page = page;
    return result;
  }

  ListNoteRenotersRequest._();

  factory ListNoteRenotersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteRenotersRequest()..mergeFromBuffer(data, registry);
  factory ListNoteRenotersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteRenotersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteRenotersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteRenotersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteRenotersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteRenotersRequest copyWith(
          void Function(ListNoteRenotersRequest) updates) =>
      super.copyWith((message) => updates(message as ListNoteRenotersRequest))
          as ListNoteRenotersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteRenotersRequest() / ListNoteRenotersRequest.new instead')
  static ListNoteRenotersRequest create() => ListNoteRenotersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteRenotersRequest._();
  @$core.override
  ListNoteRenotersRequest createEmptyInstance() => ListNoteRenotersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNoteRenotersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteRenotersRequest>(
          ListNoteRenotersRequest.$_createMessage);
  static ListNoteRenotersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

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

class ListNoteRenotersResponse extends $pb.GeneratedMessage {
  factory ListNoteRenotersResponse({
    $core.Iterable<$0.UserSummary>? users,
    $0.PageInfo? page,
  }) {
    final result = ListNoteRenotersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListNoteRenotersResponse._();

  factory ListNoteRenotersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteRenotersResponse()..mergeFromBuffer(data, registry);
  factory ListNoteRenotersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteRenotersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteRenotersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteRenotersResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteRenotersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteRenotersResponse copyWith(
          void Function(ListNoteRenotersResponse) updates) =>
      super.copyWith((message) => updates(message as ListNoteRenotersResponse))
          as ListNoteRenotersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteRenotersResponse() / ListNoteRenotersResponse.new instead')
  static ListNoteRenotersResponse create() => ListNoteRenotersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteRenotersResponse._();
  @$core.override
  ListNoteRenotersResponse createEmptyInstance() =>
      ListNoteRenotersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNoteRenotersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteRenotersResponse>(
          ListNoteRenotersResponse.$_createMessage);
  static ListNoteRenotersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get users => $_getList(0);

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

class GetHomeTimelineRequest extends $pb.GeneratedMessage {
  factory GetHomeTimelineRequest({
    $0.PageRequest? page,
  }) {
    final result = GetHomeTimelineRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetHomeTimelineRequest._();

  factory GetHomeTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetHomeTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHomeTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHomeTimelineRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeTimelineRequest copyWith(
          void Function(GetHomeTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetHomeTimelineRequest))
          as GetHomeTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetHomeTimelineRequest() / GetHomeTimelineRequest.new instead')
  static GetHomeTimelineRequest create() => GetHomeTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetHomeTimelineRequest._();
  @$core.override
  GetHomeTimelineRequest createEmptyInstance() => GetHomeTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHomeTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHomeTimelineRequest>(
          GetHomeTimelineRequest.$_createMessage);
  static GetHomeTimelineRequest? _defaultInstance;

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

class GetHomeTimelineResponse extends $pb.GeneratedMessage {
  factory GetHomeTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetHomeTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetHomeTimelineResponse._();

  factory GetHomeTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetHomeTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHomeTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHomeTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeTimelineResponse copyWith(
          void Function(GetHomeTimelineResponse) updates) =>
      super.copyWith((message) => updates(message as GetHomeTimelineResponse))
          as GetHomeTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetHomeTimelineResponse() / GetHomeTimelineResponse.new instead')
  static GetHomeTimelineResponse create() => GetHomeTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetHomeTimelineResponse._();
  @$core.override
  GetHomeTimelineResponse createEmptyInstance() => GetHomeTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHomeTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHomeTimelineResponse>(
          GetHomeTimelineResponse.$_createMessage);
  static GetHomeTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

class GetFollowingTimelineRequest extends $pb.GeneratedMessage {
  factory GetFollowingTimelineRequest({
    $0.PageRequest? page,
  }) {
    final result = GetFollowingTimelineRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetFollowingTimelineRequest._();

  factory GetFollowingTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetFollowingTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowingTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetFollowingTimelineRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingTimelineRequest copyWith(
          void Function(GetFollowingTimelineRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetFollowingTimelineRequest))
          as GetFollowingTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowingTimelineRequest() / GetFollowingTimelineRequest.new instead')
  static GetFollowingTimelineRequest create() =>
      GetFollowingTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFollowingTimelineRequest._();
  @$core.override
  GetFollowingTimelineRequest createEmptyInstance() =>
      GetFollowingTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFollowingTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowingTimelineRequest>(
          GetFollowingTimelineRequest.$_createMessage);
  static GetFollowingTimelineRequest? _defaultInstance;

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

class GetFollowingTimelineResponse extends $pb.GeneratedMessage {
  factory GetFollowingTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetFollowingTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetFollowingTimelineResponse._();

  factory GetFollowingTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetFollowingTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFollowingTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFollowingTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetFollowingTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFollowingTimelineResponse copyWith(
          void Function(GetFollowingTimelineResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetFollowingTimelineResponse))
          as GetFollowingTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFollowingTimelineResponse() / GetFollowingTimelineResponse.new instead')
  static GetFollowingTimelineResponse create() =>
      GetFollowingTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFollowingTimelineResponse._();
  @$core.override
  GetFollowingTimelineResponse createEmptyInstance() =>
      GetFollowingTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFollowingTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFollowingTimelineResponse>(
          GetFollowingTimelineResponse.$_createMessage);
  static GetFollowingTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

class GetGlobalTimelineRequest extends $pb.GeneratedMessage {
  factory GetGlobalTimelineRequest({
    $0.PageRequest? page,
  }) {
    final result = GetGlobalTimelineRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetGlobalTimelineRequest._();

  factory GetGlobalTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGlobalTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetGlobalTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGlobalTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGlobalTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetGlobalTimelineRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGlobalTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGlobalTimelineRequest copyWith(
          void Function(GetGlobalTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetGlobalTimelineRequest))
          as GetGlobalTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetGlobalTimelineRequest() / GetGlobalTimelineRequest.new instead')
  static GetGlobalTimelineRequest create() => GetGlobalTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetGlobalTimelineRequest._();
  @$core.override
  GetGlobalTimelineRequest createEmptyInstance() =>
      GetGlobalTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetGlobalTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGlobalTimelineRequest>(
          GetGlobalTimelineRequest.$_createMessage);
  static GetGlobalTimelineRequest? _defaultInstance;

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

class GetGlobalTimelineResponse extends $pb.GeneratedMessage {
  factory GetGlobalTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetGlobalTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetGlobalTimelineResponse._();

  factory GetGlobalTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGlobalTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetGlobalTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGlobalTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGlobalTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetGlobalTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGlobalTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGlobalTimelineResponse copyWith(
          void Function(GetGlobalTimelineResponse) updates) =>
      super.copyWith((message) => updates(message as GetGlobalTimelineResponse))
          as GetGlobalTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetGlobalTimelineResponse() / GetGlobalTimelineResponse.new instead')
  static GetGlobalTimelineResponse create() => GetGlobalTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetGlobalTimelineResponse._();
  @$core.override
  GetGlobalTimelineResponse createEmptyInstance() =>
      GetGlobalTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetGlobalTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGlobalTimelineResponse>(
          GetGlobalTimelineResponse.$_createMessage);
  static GetGlobalTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

class GetUserTimelineRequest extends $pb.GeneratedMessage {
  factory GetUserTimelineRequest({
    $core.String? userId,
    UserTimelineFilter? filter,
    $0.PageRequest? page,
  }) {
    final result = GetUserTimelineRequest._();
    if (userId != null) result.userId = userId;
    if (filter != null) result.filter = filter;
    if (page != null) result.page = page;
    return result;
  }

  GetUserTimelineRequest._();

  factory GetUserTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetUserTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetUserTimelineRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<UserTimelineFilter>(2, _omitFieldNames ? '' : 'filter',
        enumValues: UserTimelineFilter.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserTimelineRequest copyWith(
          void Function(GetUserTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetUserTimelineRequest))
          as GetUserTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUserTimelineRequest() / GetUserTimelineRequest.new instead')
  static GetUserTimelineRequest create() => GetUserTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUserTimelineRequest._();
  @$core.override
  GetUserTimelineRequest createEmptyInstance() => GetUserTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUserTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUserTimelineRequest>(
          GetUserTimelineRequest.$_createMessage);
  static GetUserTimelineRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  UserTimelineFilter get filter => $_getN(1);
  @$pb.TagNumber(2)
  set filter(UserTimelineFilter value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFilter() => $_has(1);
  @$pb.TagNumber(2)
  void clearFilter() => $_clearField(2);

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

class GetUserTimelineResponse extends $pb.GeneratedMessage {
  factory GetUserTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
    $core.Iterable<Note>? pinnedNotes,
  }) {
    final result = GetUserTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    if (pinnedNotes != null) result.pinnedNotes.addAll(pinnedNotes);
    return result;
  }

  GetUserTimelineResponse._();

  factory GetUserTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetUserTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetUserTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..pPM<Note>(4, _omitFieldNames ? '' : 'pinnedNotes',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserTimelineResponse copyWith(
          void Function(GetUserTimelineResponse) updates) =>
      super.copyWith((message) => updates(message as GetUserTimelineResponse))
          as GetUserTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUserTimelineResponse() / GetUserTimelineResponse.new instead')
  static GetUserTimelineResponse create() => GetUserTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUserTimelineResponse._();
  @$core.override
  GetUserTimelineResponse createEmptyInstance() => GetUserTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUserTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUserTimelineResponse>(
          GetUserTimelineResponse.$_createMessage);
  static GetUserTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

  /// The user's pinned notes the caller may see, latest pinned first. Only on
  /// the first page of the NOTES tab; they may appear again in `entries`.
  @$pb.TagNumber(4)
  $pb.PbList<Note> get pinnedNotes => $_getList(2);
}

/// A hashtag and how much it is used.
class Hashtag extends $pb.GeneratedMessage {
  factory Hashtag({
    $core.String? tag,
    $fixnum.Int64? noteCount,
  }) {
    final result = Hashtag._();
    if (tag != null) result.tag = tag;
    if (noteCount != null) result.noteCount = noteCount;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Hashtag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aInt64(2, _omitFieldNames ? '' : 'noteCount')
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

  /// Normalized: lowercase, no '#'.
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Public notes carrying it.
  @$pb.TagNumber(2)
  $fixnum.Int64 get noteCount => $_getI64(1);
  @$pb.TagNumber(2)
  set noteCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteCount() => $_clearField(2);
}

class GetHashtagTimelineRequest extends $pb.GeneratedMessage {
  factory GetHashtagTimelineRequest({
    $core.String? tag,
    $0.PageRequest? page,
  }) {
    final result = GetHashtagTimelineRequest._();
    if (tag != null) result.tag = tag;
    if (page != null) result.page = page;
    return result;
  }

  GetHashtagTimelineRequest._();

  factory GetHashtagTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetHashtagTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHashtagTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHashtagTimelineRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagTimelineRequest copyWith(
          void Function(GetHashtagTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetHashtagTimelineRequest))
          as GetHashtagTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetHashtagTimelineRequest() / GetHashtagTimelineRequest.new instead')
  static GetHashtagTimelineRequest create() => GetHashtagTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetHashtagTimelineRequest._();
  @$core.override
  GetHashtagTimelineRequest createEmptyInstance() =>
      GetHashtagTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHashtagTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHashtagTimelineRequest>(
          GetHashtagTimelineRequest.$_createMessage);
  static GetHashtagTimelineRequest? _defaultInstance;

  /// With or without the leading '#'; any case.
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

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

class GetHashtagTimelineResponse extends $pb.GeneratedMessage {
  factory GetHashtagTimelineResponse({
    Hashtag? hashtag,
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetHashtagTimelineResponse._();
    if (hashtag != null) result.hashtag = hashtag;
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetHashtagTimelineResponse._();

  factory GetHashtagTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetHashtagTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHashtagTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHashtagTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHashtagTimelineResponse.$_createMessage)
    ..aOM<Hashtag>(1, _omitFieldNames ? '' : 'hashtag',
        subBuilder: Hashtag.$_createMessage)
    ..pPM<TimelineEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHashtagTimelineResponse copyWith(
          void Function(GetHashtagTimelineResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetHashtagTimelineResponse))
          as GetHashtagTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetHashtagTimelineResponse() / GetHashtagTimelineResponse.new instead')
  static GetHashtagTimelineResponse create() => GetHashtagTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetHashtagTimelineResponse._();
  @$core.override
  GetHashtagTimelineResponse createEmptyInstance() =>
      GetHashtagTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHashtagTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHashtagTimelineResponse>(
          GetHashtagTimelineResponse.$_createMessage);
  static GetHashtagTimelineResponse? _defaultInstance;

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

  @$pb.TagNumber(2)
  $pb.PbList<TimelineEntry> get entries => $_getList(1);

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

class GetMentionsTimelineRequest extends $pb.GeneratedMessage {
  factory GetMentionsTimelineRequest({
    $0.PageRequest? page,
  }) {
    final result = GetMentionsTimelineRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetMentionsTimelineRequest._();

  factory GetMentionsTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMentionsTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetMentionsTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMentionsTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMentionsTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetMentionsTimelineRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMentionsTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMentionsTimelineRequest copyWith(
          void Function(GetMentionsTimelineRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetMentionsTimelineRequest))
          as GetMentionsTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMentionsTimelineRequest() / GetMentionsTimelineRequest.new instead')
  static GetMentionsTimelineRequest create() => GetMentionsTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetMentionsTimelineRequest._();
  @$core.override
  GetMentionsTimelineRequest createEmptyInstance() =>
      GetMentionsTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMentionsTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMentionsTimelineRequest>(
          GetMentionsTimelineRequest.$_createMessage);
  static GetMentionsTimelineRequest? _defaultInstance;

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

class GetMentionsTimelineResponse extends $pb.GeneratedMessage {
  factory GetMentionsTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetMentionsTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetMentionsTimelineResponse._();

  factory GetMentionsTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMentionsTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetMentionsTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMentionsTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMentionsTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetMentionsTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMentionsTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMentionsTimelineResponse copyWith(
          void Function(GetMentionsTimelineResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetMentionsTimelineResponse))
          as GetMentionsTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMentionsTimelineResponse() / GetMentionsTimelineResponse.new instead')
  static GetMentionsTimelineResponse create() =>
      GetMentionsTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetMentionsTimelineResponse._();
  @$core.override
  GetMentionsTimelineResponse createEmptyInstance() =>
      GetMentionsTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMentionsTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMentionsTimelineResponse>(
          GetMentionsTimelineResponse.$_createMessage);
  static GetMentionsTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

class TrendingHashtag extends $pb.GeneratedMessage {
  factory TrendingHashtag({
    Hashtag? hashtag,
    $core.int? rank,
    $fixnum.Int64? recentNoteCount,
  }) {
    final result = TrendingHashtag._();
    if (hashtag != null) result.hashtag = hashtag;
    if (rank != null) result.rank = rank;
    if (recentNoteCount != null) result.recentNoteCount = recentNoteCount;
    return result;
  }

  TrendingHashtag._();

  factory TrendingHashtag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrendingHashtag()..mergeFromBuffer(data, registry);
  factory TrendingHashtag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrendingHashtag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TrendingHashtag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: TrendingHashtag.$_createMessage)
    ..aOM<Hashtag>(1, _omitFieldNames ? '' : 'hashtag',
        subBuilder: Hashtag.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'rank')
    ..aInt64(3, _omitFieldNames ? '' : 'recentNoteCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrendingHashtag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrendingHashtag copyWith(void Function(TrendingHashtag) updates) =>
      super.copyWith((message) => updates(message as TrendingHashtag))
          as TrendingHashtag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TrendingHashtag() / TrendingHashtag.new instead')
  static TrendingHashtag create() => TrendingHashtag._();
  static $pb.GeneratedMessage $_createMessage() => TrendingHashtag._();
  @$core.override
  TrendingHashtag createEmptyInstance() => TrendingHashtag._();
  @$core.pragma('dart2js:noInline')
  static TrendingHashtag getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TrendingHashtag>(
          TrendingHashtag.$_createMessage);
  static TrendingHashtag? _defaultInstance;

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

  /// 1 = hottest.
  @$pb.TagNumber(2)
  $core.int get rank => $_getIZ(1);
  @$pb.TagNumber(2)
  set rank($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRank() => $_has(1);
  @$pb.TagNumber(2)
  void clearRank() => $_clearField(2);

  /// Public notes carrying it within the trend window (the last day).
  @$pb.TagNumber(3)
  $fixnum.Int64 get recentNoteCount => $_getI64(2);
  @$pb.TagNumber(3)
  set recentNoteCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRecentNoteCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearRecentNoteCount() => $_clearField(3);
}

class ListTrendingHashtagsRequest extends $pb.GeneratedMessage {
  factory ListTrendingHashtagsRequest({
    $core.int? limit,
    $core.String? language,
  }) {
    final result = ListTrendingHashtagsRequest._();
    if (limit != null) result.limit = limit;
    if (language != null) result.language = language;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListTrendingHashtagsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..aOS(2, _omitFieldNames ? '' : 'language')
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

  /// 0 = 10; at most 50.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);

  /// `ja` or `en` for that language's ranking; empty for all notes.
  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);
}

class ListTrendingHashtagsResponse extends $pb.GeneratedMessage {
  factory ListTrendingHashtagsResponse({
    $core.Iterable<TrendingHashtag>? hashtags,
    $2.Timestamp? computedAt,
  }) {
    final result = ListTrendingHashtagsResponse._();
    if (hashtags != null) result.hashtags.addAll(hashtags);
    if (computedAt != null) result.computedAt = computedAt;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListTrendingHashtagsResponse.$_createMessage)
    ..pPM<TrendingHashtag>(1, _omitFieldNames ? '' : 'hashtags',
        subBuilder: TrendingHashtag.$_createMessage)
    ..aOM<$2.Timestamp>(2, _omitFieldNames ? '' : 'computedAt',
        subBuilder: $2.Timestamp.$_createMessage)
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
  $pb.PbList<TrendingHashtag> get hashtags => $_getList(0);

  /// When the ranking was computed.
  @$pb.TagNumber(2)
  $2.Timestamp get computedAt => $_getN(1);
  @$pb.TagNumber(2)
  set computedAt($2.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasComputedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearComputedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.Timestamp ensureComputedAt() => $_ensure(1);
}

class ListTrendingNotesRequest extends $pb.GeneratedMessage {
  factory ListTrendingNotesRequest({
    $core.int? limit,
    $core.String? language,
  }) {
    final result = ListTrendingNotesRequest._();
    if (limit != null) result.limit = limit;
    if (language != null) result.language = language;
    return result;
  }

  ListTrendingNotesRequest._();

  factory ListTrendingNotesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingNotesRequest()..mergeFromBuffer(data, registry);
  factory ListTrendingNotesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingNotesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingNotesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListTrendingNotesRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..aOS(2, _omitFieldNames ? '' : 'language')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingNotesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingNotesRequest copyWith(
          void Function(ListTrendingNotesRequest) updates) =>
      super.copyWith((message) => updates(message as ListTrendingNotesRequest))
          as ListTrendingNotesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrendingNotesRequest() / ListTrendingNotesRequest.new instead')
  static ListTrendingNotesRequest create() => ListTrendingNotesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListTrendingNotesRequest._();
  @$core.override
  ListTrendingNotesRequest createEmptyInstance() =>
      ListTrendingNotesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingNotesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingNotesRequest>(
          ListTrendingNotesRequest.$_createMessage);
  static ListTrendingNotesRequest? _defaultInstance;

  /// 0 = 10; at most 50.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);

  /// `ja` or `en`; empty for all.
  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);
}

class ListTrendingNotesResponse extends $pb.GeneratedMessage {
  factory ListTrendingNotesResponse({
    $core.Iterable<Note>? notes,
    $2.Timestamp? computedAt,
  }) {
    final result = ListTrendingNotesResponse._();
    if (notes != null) result.notes.addAll(notes);
    if (computedAt != null) result.computedAt = computedAt;
    return result;
  }

  ListTrendingNotesResponse._();

  factory ListTrendingNotesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingNotesResponse()..mergeFromBuffer(data, registry);
  factory ListTrendingNotesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingNotesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingNotesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListTrendingNotesResponse.$_createMessage)
    ..pPM<Note>(1, _omitFieldNames ? '' : 'notes',
        subBuilder: Note.$_createMessage)
    ..aOM<$2.Timestamp>(2, _omitFieldNames ? '' : 'computedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingNotesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingNotesResponse copyWith(
          void Function(ListTrendingNotesResponse) updates) =>
      super.copyWith((message) => updates(message as ListTrendingNotesResponse))
          as ListTrendingNotesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrendingNotesResponse() / ListTrendingNotesResponse.new instead')
  static ListTrendingNotesResponse create() => ListTrendingNotesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListTrendingNotesResponse._();
  @$core.override
  ListTrendingNotesResponse createEmptyInstance() =>
      ListTrendingNotesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingNotesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingNotesResponse>(
          ListTrendingNotesResponse.$_createMessage);
  static ListTrendingNotesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Note> get notes => $_getList(0);

  @$pb.TagNumber(2)
  $2.Timestamp get computedAt => $_getN(1);
  @$pb.TagNumber(2)
  set computedAt($2.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasComputedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearComputedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.Timestamp ensureComputedAt() => $_ensure(1);
}

class EditNoteRequest extends $pb.GeneratedMessage {
  factory EditNoteRequest({
    $core.String? noteId,
    $core.String? text,
    $core.bool? contentWarning,
    $core.String? contentWarningText,
    $core.Iterable<AttachmentDetailsInput>? attachmentDetails,
  }) {
    final result = EditNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    if (text != null) result.text = text;
    if (contentWarning != null) result.contentWarning = contentWarning;
    if (contentWarningText != null)
      result.contentWarningText = contentWarningText;
    if (attachmentDetails != null)
      result.attachmentDetails.addAll(attachmentDetails);
    return result;
  }

  EditNoteRequest._();

  factory EditNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditNoteRequest()..mergeFromBuffer(data, registry);
  factory EditNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EditNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: EditNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOB(3, _omitFieldNames ? '' : 'contentWarning')
    ..aOS(4, _omitFieldNames ? '' : 'contentWarningText')
    ..pPM<AttachmentDetailsInput>(5, _omitFieldNames ? '' : 'attachmentDetails',
        subBuilder: AttachmentDetailsInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditNoteRequest copyWith(void Function(EditNoteRequest) updates) =>
      super.copyWith((message) => updates(message as EditNoteRequest))
          as EditNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EditNoteRequest() / EditNoteRequest.new instead')
  static EditNoteRequest create() => EditNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => EditNoteRequest._();
  @$core.override
  EditNoteRequest createEmptyInstance() => EditNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static EditNoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EditNoteRequest>(
          EditNoteRequest.$_createMessage);
  static EditNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get contentWarning => $_getBF(2);
  @$pb.TagNumber(3)
  set contentWarning($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasContentWarning() => $_has(2);
  @$pb.TagNumber(3)
  void clearContentWarning() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get contentWarningText => $_getSZ(3);
  @$pb.TagNumber(4)
  set contentWarningText($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasContentWarningText() => $_has(3);
  @$pb.TagNumber(4)
  void clearContentWarningText() => $_clearField(4);

  /// The alt text and sensitive marks of the note's attachments (assets not
  /// named lose theirs).
  @$pb.TagNumber(5)
  $pb.PbList<AttachmentDetailsInput> get attachmentDetails => $_getList(4);
}

class EditNoteResponse extends $pb.GeneratedMessage {
  factory EditNoteResponse({
    Note? note,
  }) {
    final result = EditNoteResponse._();
    if (note != null) result.note = note;
    return result;
  }

  EditNoteResponse._();

  factory EditNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditNoteResponse()..mergeFromBuffer(data, registry);
  factory EditNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EditNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: EditNoteResponse.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditNoteResponse copyWith(void Function(EditNoteResponse) updates) =>
      super.copyWith((message) => updates(message as EditNoteResponse))
          as EditNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EditNoteResponse() / EditNoteResponse.new instead')
  static EditNoteResponse create() => EditNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => EditNoteResponse._();
  @$core.override
  EditNoteResponse createEmptyInstance() => EditNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static EditNoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EditNoteResponse>(
          EditNoteResponse.$_createMessage);
  static EditNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);
}

/// An earlier version of an edited note.
class NoteEdit extends $pb.GeneratedMessage {
  factory NoteEdit({
    $core.int? version,
    $core.String? text,
    RichText? body,
    $core.bool? contentWarning,
    $core.String? contentWarningText,
    $2.Timestamp? replacedAt,
  }) {
    final result = NoteEdit._();
    if (version != null) result.version = version;
    if (text != null) result.text = text;
    if (body != null) result.body = body;
    if (contentWarning != null) result.contentWarning = contentWarning;
    if (contentWarningText != null)
      result.contentWarningText = contentWarningText;
    if (replacedAt != null) result.replacedAt = replacedAt;
    return result;
  }

  NoteEdit._();

  factory NoteEdit.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteEdit()..mergeFromBuffer(data, registry);
  factory NoteEdit.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteEdit()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteEdit',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteEdit.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'version')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOM<RichText>(3, _omitFieldNames ? '' : 'body',
        subBuilder: RichText.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'contentWarning')
    ..aOS(5, _omitFieldNames ? '' : 'contentWarningText')
    ..aOM<$2.Timestamp>(6, _omitFieldNames ? '' : 'replacedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteEdit clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteEdit copyWith(void Function(NoteEdit) updates) =>
      super.copyWith((message) => updates(message as NoteEdit)) as NoteEdit;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteEdit() / NoteEdit.new instead')
  static NoteEdit create() => NoteEdit._();
  static $pb.GeneratedMessage $_createMessage() => NoteEdit._();
  @$core.override
  NoteEdit createEmptyInstance() => NoteEdit._();
  @$core.pragma('dart2js:noInline')
  static NoteEdit getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NoteEdit>(NoteEdit.$_createMessage);
  static NoteEdit? _defaultInstance;

  /// 1 = as first posted.
  @$pb.TagNumber(1)
  $core.int get version => $_getIZ(0);
  @$pb.TagNumber(1)
  set version($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVersion() => $_has(0);
  @$pb.TagNumber(1)
  void clearVersion() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  @$pb.TagNumber(3)
  RichText get body => $_getN(2);
  @$pb.TagNumber(3)
  set body(RichText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBody() => $_has(2);
  @$pb.TagNumber(3)
  void clearBody() => $_clearField(3);
  @$pb.TagNumber(3)
  RichText ensureBody() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.bool get contentWarning => $_getBF(3);
  @$pb.TagNumber(4)
  set contentWarning($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasContentWarning() => $_has(3);
  @$pb.TagNumber(4)
  void clearContentWarning() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get contentWarningText => $_getSZ(4);
  @$pb.TagNumber(5)
  set contentWarningText($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasContentWarningText() => $_has(4);
  @$pb.TagNumber(5)
  void clearContentWarningText() => $_clearField(5);

  /// When this version was replaced.
  @$pb.TagNumber(6)
  $2.Timestamp get replacedAt => $_getN(5);
  @$pb.TagNumber(6)
  set replacedAt($2.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasReplacedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearReplacedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $2.Timestamp ensureReplacedAt() => $_ensure(5);
}

class ListNoteEditsRequest extends $pb.GeneratedMessage {
  factory ListNoteEditsRequest({
    $core.String? noteId,
  }) {
    final result = ListNoteEditsRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  ListNoteEditsRequest._();

  factory ListNoteEditsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteEditsRequest()..mergeFromBuffer(data, registry);
  factory ListNoteEditsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteEditsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteEditsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteEditsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteEditsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteEditsRequest copyWith(void Function(ListNoteEditsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNoteEditsRequest))
          as ListNoteEditsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteEditsRequest() / ListNoteEditsRequest.new instead')
  static ListNoteEditsRequest create() => ListNoteEditsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteEditsRequest._();
  @$core.override
  ListNoteEditsRequest createEmptyInstance() => ListNoteEditsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNoteEditsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteEditsRequest>(
          ListNoteEditsRequest.$_createMessage);
  static ListNoteEditsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class ListNoteEditsResponse extends $pb.GeneratedMessage {
  factory ListNoteEditsResponse({
    $core.Iterable<NoteEdit>? edits,
  }) {
    final result = ListNoteEditsResponse._();
    if (edits != null) result.edits.addAll(edits);
    return result;
  }

  ListNoteEditsResponse._();

  factory ListNoteEditsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteEditsResponse()..mergeFromBuffer(data, registry);
  factory ListNoteEditsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteEditsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteEditsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteEditsResponse.$_createMessage)
    ..pPM<NoteEdit>(1, _omitFieldNames ? '' : 'edits',
        subBuilder: NoteEdit.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteEditsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteEditsResponse copyWith(
          void Function(ListNoteEditsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNoteEditsResponse))
          as ListNoteEditsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteEditsResponse() / ListNoteEditsResponse.new instead')
  static ListNoteEditsResponse create() => ListNoteEditsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteEditsResponse._();
  @$core.override
  ListNoteEditsResponse createEmptyInstance() => ListNoteEditsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNoteEditsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteEditsResponse>(
          ListNoteEditsResponse.$_createMessage);
  static ListNoteEditsResponse? _defaultInstance;

  /// Newest first, at most 10.
  @$pb.TagNumber(1)
  $pb.PbList<NoteEdit> get edits => $_getList(0);
}

class RedraftNoteRequest extends $pb.GeneratedMessage {
  factory RedraftNoteRequest({
    $core.String? noteId,
  }) {
    final result = RedraftNoteRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  RedraftNoteRequest._();

  factory RedraftNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedraftNoteRequest()..mergeFromBuffer(data, registry);
  factory RedraftNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedraftNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RedraftNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RedraftNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedraftNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedraftNoteRequest copyWith(void Function(RedraftNoteRequest) updates) =>
      super.copyWith((message) => updates(message as RedraftNoteRequest))
          as RedraftNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RedraftNoteRequest() / RedraftNoteRequest.new instead')
  static RedraftNoteRequest create() => RedraftNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => RedraftNoteRequest._();
  @$core.override
  RedraftNoteRequest createEmptyInstance() => RedraftNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static RedraftNoteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RedraftNoteRequest>(
          RedraftNoteRequest.$_createMessage);
  static RedraftNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class RedraftNoteResponse extends $pb.GeneratedMessage {
  factory RedraftNoteResponse({
    Draft? draft,
  }) {
    final result = RedraftNoteResponse._();
    if (draft != null) result.draft = draft;
    return result;
  }

  RedraftNoteResponse._();

  factory RedraftNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedraftNoteResponse()..mergeFromBuffer(data, registry);
  factory RedraftNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedraftNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RedraftNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RedraftNoteResponse.$_createMessage)
    ..aOM<Draft>(1, _omitFieldNames ? '' : 'draft',
        subBuilder: Draft.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedraftNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedraftNoteResponse copyWith(void Function(RedraftNoteResponse) updates) =>
      super.copyWith((message) => updates(message as RedraftNoteResponse))
          as RedraftNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RedraftNoteResponse() / RedraftNoteResponse.new instead')
  static RedraftNoteResponse create() => RedraftNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => RedraftNoteResponse._();
  @$core.override
  RedraftNoteResponse createEmptyInstance() => RedraftNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static RedraftNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RedraftNoteResponse>(
          RedraftNoteResponse.$_createMessage);
  static RedraftNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Draft get draft => $_getN(0);
  @$pb.TagNumber(1)
  set draft(Draft value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDraft() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraft() => $_clearField(1);
  @$pb.TagNumber(1)
  Draft ensureDraft() => $_ensure(0);
}

class VotePollRequest extends $pb.GeneratedMessage {
  factory VotePollRequest({
    $core.String? noteId,
    $core.Iterable<$core.int>? choices,
  }) {
    final result = VotePollRequest._();
    if (noteId != null) result.noteId = noteId;
    if (choices != null) result.choices.addAll(choices);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: VotePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..p<$core.int>(2, _omitFieldNames ? '' : 'choices', $pb.PbFieldType.K3)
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
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  /// Indexes into the poll's choices: one, or several for a multiple-choice poll.
  @$pb.TagNumber(2)
  $pb.PbList<$core.int> get choices => $_getList(1);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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

class GetNoteAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetNoteAnalyticsRequest({
    $core.String? noteId,
  }) {
    final result = GetNoteAnalyticsRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  GetNoteAnalyticsRequest._();

  factory GetNoteAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetNoteAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteAnalyticsRequest copyWith(
          void Function(GetNoteAnalyticsRequest) updates) =>
      super.copyWith((message) => updates(message as GetNoteAnalyticsRequest))
          as GetNoteAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNoteAnalyticsRequest() / GetNoteAnalyticsRequest.new instead')
  static GetNoteAnalyticsRequest create() => GetNoteAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteAnalyticsRequest._();
  @$core.override
  GetNoteAnalyticsRequest createEmptyInstance() => GetNoteAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNoteAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteAnalyticsRequest>(
          GetNoteAnalyticsRequest.$_createMessage);
  static GetNoteAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

/// Impressions of one hour.
class HourlyCount extends $pb.GeneratedMessage {
  factory HourlyCount({
    $2.Timestamp? hour,
    $fixnum.Int64? count,
  }) {
    final result = HourlyCount._();
    if (hour != null) result.hour = hour;
    if (count != null) result.count = count;
    return result;
  }

  HourlyCount._();

  factory HourlyCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HourlyCount()..mergeFromBuffer(data, registry);
  factory HourlyCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HourlyCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HourlyCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: HourlyCount.$_createMessage)
    ..aOM<$2.Timestamp>(1, _omitFieldNames ? '' : 'hour',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HourlyCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HourlyCount copyWith(void Function(HourlyCount) updates) =>
      super.copyWith((message) => updates(message as HourlyCount))
          as HourlyCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HourlyCount() / HourlyCount.new instead')
  static HourlyCount create() => HourlyCount._();
  static $pb.GeneratedMessage $_createMessage() => HourlyCount._();
  @$core.override
  HourlyCount createEmptyInstance() => HourlyCount._();
  @$core.pragma('dart2js:noInline')
  static HourlyCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HourlyCount>(
          HourlyCount.$_createMessage);
  static HourlyCount? _defaultInstance;

  @$pb.TagNumber(1)
  $2.Timestamp get hour => $_getN(0);
  @$pb.TagNumber(1)
  set hour($2.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHour() => $_has(0);
  @$pb.TagNumber(1)
  void clearHour() => $_clearField(1);
  @$pb.TagNumber(1)
  $2.Timestamp ensureHour() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get count => $_getI64(1);
  @$pb.TagNumber(2)
  set count($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class GetNoteAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetNoteAnalyticsResponse({
    NoteCounters? counters,
    $fixnum.Int64? impressions,
    $fixnum.Int64? engagements,
    $core.double? engagementRate,
    $core.Iterable<HourlyCount>? impressionsByHour,
  }) {
    final result = GetNoteAnalyticsResponse._();
    if (counters != null) result.counters = counters;
    if (impressions != null) result.impressions = impressions;
    if (engagements != null) result.engagements = engagements;
    if (engagementRate != null) result.engagementRate = engagementRate;
    if (impressionsByHour != null)
      result.impressionsByHour.addAll(impressionsByHour);
    return result;
  }

  GetNoteAnalyticsResponse._();

  factory GetNoteAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetNoteAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNoteAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNoteAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetNoteAnalyticsResponse.$_createMessage)
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'counters',
        subBuilder: NoteCounters.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'impressions')
    ..aInt64(3, _omitFieldNames ? '' : 'engagements')
    ..aD(4, _omitFieldNames ? '' : 'engagementRate')
    ..pPM<HourlyCount>(5, _omitFieldNames ? '' : 'impressionsByHour',
        subBuilder: HourlyCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNoteAnalyticsResponse copyWith(
          void Function(GetNoteAnalyticsResponse) updates) =>
      super.copyWith((message) => updates(message as GetNoteAnalyticsResponse))
          as GetNoteAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNoteAnalyticsResponse() / GetNoteAnalyticsResponse.new instead')
  static GetNoteAnalyticsResponse create() => GetNoteAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNoteAnalyticsResponse._();
  @$core.override
  GetNoteAnalyticsResponse createEmptyInstance() =>
      GetNoteAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNoteAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNoteAnalyticsResponse>(
          GetNoteAnalyticsResponse.$_createMessage);
  static GetNoteAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteCounters get counters => $_getN(0);
  @$pb.TagNumber(1)
  set counters(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounters() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounters() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCounters() => $_ensure(0);

  /// Times the note was shown to someone (each viewer once every few hours).
  @$pb.TagNumber(2)
  $fixnum.Int64 get impressions => $_getI64(1);
  @$pb.TagNumber(2)
  set impressions($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasImpressions() => $_has(1);
  @$pb.TagNumber(2)
  void clearImpressions() => $_clearField(2);

  /// Likes, renotes, replies, quotes and clips together.
  @$pb.TagNumber(3)
  $fixnum.Int64 get engagements => $_getI64(2);
  @$pb.TagNumber(3)
  set engagements($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEngagements() => $_has(2);
  @$pb.TagNumber(3)
  void clearEngagements() => $_clearField(3);

  /// `engagements / impressions` (0 without impressions).
  @$pb.TagNumber(4)
  $core.double get engagementRate => $_getN(3);
  @$pb.TagNumber(4)
  set engagementRate($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEngagementRate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEngagementRate() => $_clearField(4);

  /// The last 48 hours, oldest first; hours without impressions are left out.
  @$pb.TagNumber(5)
  $pb.PbList<HourlyCount> get impressionsByHour => $_getList(4);
}

class SearchHashtagsRequest extends $pb.GeneratedMessage {
  factory SearchHashtagsRequest({
    $core.String? prefix,
    $core.int? limit,
  }) {
    final result = SearchHashtagsRequest._();
    if (prefix != null) result.prefix = prefix;
    if (limit != null) result.limit = limit;
    return result;
  }

  SearchHashtagsRequest._();

  factory SearchHashtagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHashtagsRequest()..mergeFromBuffer(data, registry);
  factory SearchHashtagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHashtagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchHashtagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SearchHashtagsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'prefix')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHashtagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHashtagsRequest copyWith(
          void Function(SearchHashtagsRequest) updates) =>
      super.copyWith((message) => updates(message as SearchHashtagsRequest))
          as SearchHashtagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchHashtagsRequest() / SearchHashtagsRequest.new instead')
  static SearchHashtagsRequest create() => SearchHashtagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchHashtagsRequest._();
  @$core.override
  SearchHashtagsRequest createEmptyInstance() => SearchHashtagsRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchHashtagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchHashtagsRequest>(
          SearchHashtagsRequest.$_createMessage);
  static SearchHashtagsRequest? _defaultInstance;

  /// What the user typed after '#'.
  @$pb.TagNumber(1)
  $core.String get prefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set prefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrefix() => $_clearField(1);

  /// 0 = 10; at most 30.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SearchHashtagsResponse extends $pb.GeneratedMessage {
  factory SearchHashtagsResponse({
    $core.Iterable<Hashtag>? hashtags,
  }) {
    final result = SearchHashtagsResponse._();
    if (hashtags != null) result.hashtags.addAll(hashtags);
    return result;
  }

  SearchHashtagsResponse._();

  factory SearchHashtagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHashtagsResponse()..mergeFromBuffer(data, registry);
  factory SearchHashtagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHashtagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchHashtagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SearchHashtagsResponse.$_createMessage)
    ..pPM<Hashtag>(1, _omitFieldNames ? '' : 'hashtags',
        subBuilder: Hashtag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHashtagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHashtagsResponse copyWith(
          void Function(SearchHashtagsResponse) updates) =>
      super.copyWith((message) => updates(message as SearchHashtagsResponse))
          as SearchHashtagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchHashtagsResponse() / SearchHashtagsResponse.new instead')
  static SearchHashtagsResponse create() => SearchHashtagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchHashtagsResponse._();
  @$core.override
  SearchHashtagsResponse createEmptyInstance() => SearchHashtagsResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchHashtagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchHashtagsResponse>(
          SearchHashtagsResponse.$_createMessage);
  static SearchHashtagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Hashtag> get hashtags => $_getList(0);
}

/// What a draft would post: CreateNoteRequest's fields.
class DraftContent extends $pb.GeneratedMessage {
  factory DraftContent({
    $core.String? text,
    $core.Iterable<$core.String>? assetIds,
    $core.String? stampId,
    PlaceTag? place,
    $0.Visibility? visibility,
    $core.String? replyToId,
    $core.String? quoteOfId,
    $core.bool? contentWarning,
    $core.String? circleId,
    $core.Iterable<$core.String>? directUserIds,
    $core.String? contentWarningText,
    $core.Iterable<AttachmentDetailsInput>? attachmentDetails,
    PollInput? poll,
    $core.String? channelId,
  }) {
    final result = DraftContent._();
    if (text != null) result.text = text;
    if (assetIds != null) result.assetIds.addAll(assetIds);
    if (stampId != null) result.stampId = stampId;
    if (place != null) result.place = place;
    if (visibility != null) result.visibility = visibility;
    if (replyToId != null) result.replyToId = replyToId;
    if (quoteOfId != null) result.quoteOfId = quoteOfId;
    if (contentWarning != null) result.contentWarning = contentWarning;
    if (circleId != null) result.circleId = circleId;
    if (directUserIds != null) result.directUserIds.addAll(directUserIds);
    if (contentWarningText != null)
      result.contentWarningText = contentWarningText;
    if (attachmentDetails != null)
      result.attachmentDetails.addAll(attachmentDetails);
    if (poll != null) result.poll = poll;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  DraftContent._();

  factory DraftContent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DraftContent()..mergeFromBuffer(data, registry);
  factory DraftContent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DraftContent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DraftContent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DraftContent.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..pPS(2, _omitFieldNames ? '' : 'assetIds')
    ..aOS(3, _omitFieldNames ? '' : 'stampId')
    ..aOM<PlaceTag>(4, _omitFieldNames ? '' : 'place',
        subBuilder: PlaceTag.$_createMessage)
    ..aE<$0.Visibility>(5, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(6, _omitFieldNames ? '' : 'replyToId')
    ..aOS(7, _omitFieldNames ? '' : 'quoteOfId')
    ..aOB(8, _omitFieldNames ? '' : 'contentWarning')
    ..aOS(10, _omitFieldNames ? '' : 'circleId')
    ..pPS(11, _omitFieldNames ? '' : 'directUserIds')
    ..aOS(12, _omitFieldNames ? '' : 'contentWarningText')
    ..pPM<AttachmentDetailsInput>(
        13, _omitFieldNames ? '' : 'attachmentDetails',
        subBuilder: AttachmentDetailsInput.$_createMessage)
    ..aOM<PollInput>(14, _omitFieldNames ? '' : 'poll',
        subBuilder: PollInput.$_createMessage)
    ..aOS(15, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DraftContent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DraftContent copyWith(void Function(DraftContent) updates) =>
      super.copyWith((message) => updates(message as DraftContent))
          as DraftContent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DraftContent() / DraftContent.new instead')
  static DraftContent create() => DraftContent._();
  static $pb.GeneratedMessage $_createMessage() => DraftContent._();
  @$core.override
  DraftContent createEmptyInstance() => DraftContent._();
  @$core.pragma('dart2js:noInline')
  static DraftContent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DraftContent>(
          DraftContent.$_createMessage);
  static DraftContent? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get assetIds => $_getList(1);

  @$pb.TagNumber(3)
  $core.String get stampId => $_getSZ(2);
  @$pb.TagNumber(3)
  set stampId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStampId() => $_has(2);
  @$pb.TagNumber(3)
  void clearStampId() => $_clearField(3);

  @$pb.TagNumber(4)
  PlaceTag get place => $_getN(3);
  @$pb.TagNumber(4)
  set place(PlaceTag value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPlace() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlace() => $_clearField(4);
  @$pb.TagNumber(4)
  PlaceTag ensurePlace() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.Visibility get visibility => $_getN(4);
  @$pb.TagNumber(5)
  set visibility($0.Visibility value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasVisibility() => $_has(4);
  @$pb.TagNumber(5)
  void clearVisibility() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get replyToId => $_getSZ(5);
  @$pb.TagNumber(6)
  set replyToId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasReplyToId() => $_has(5);
  @$pb.TagNumber(6)
  void clearReplyToId() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get quoteOfId => $_getSZ(6);
  @$pb.TagNumber(7)
  set quoteOfId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasQuoteOfId() => $_has(6);
  @$pb.TagNumber(7)
  void clearQuoteOfId() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get contentWarning => $_getBF(7);
  @$pb.TagNumber(8)
  set contentWarning($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasContentWarning() => $_has(7);
  @$pb.TagNumber(8)
  void clearContentWarning() => $_clearField(8);

  @$pb.TagNumber(10)
  $core.String get circleId => $_getSZ(8);
  @$pb.TagNumber(10)
  set circleId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(10)
  $core.bool hasCircleId() => $_has(8);
  @$pb.TagNumber(10)
  void clearCircleId() => $_clearField(10);

  @$pb.TagNumber(11)
  $pb.PbList<$core.String> get directUserIds => $_getList(9);

  @$pb.TagNumber(12)
  $core.String get contentWarningText => $_getSZ(10);
  @$pb.TagNumber(12)
  set contentWarningText($core.String value) => $_setString(10, value);
  @$pb.TagNumber(12)
  $core.bool hasContentWarningText() => $_has(10);
  @$pb.TagNumber(12)
  void clearContentWarningText() => $_clearField(12);

  @$pb.TagNumber(13)
  $pb.PbList<AttachmentDetailsInput> get attachmentDetails => $_getList(11);

  @$pb.TagNumber(14)
  PollInput get poll => $_getN(12);
  @$pb.TagNumber(14)
  set poll(PollInput value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasPoll() => $_has(12);
  @$pb.TagNumber(14)
  void clearPoll() => $_clearField(14);
  @$pb.TagNumber(14)
  PollInput ensurePoll() => $_ensure(12);

  @$pb.TagNumber(15)
  $core.String get channelId => $_getSZ(13);
  @$pb.TagNumber(15)
  set channelId($core.String value) => $_setString(13, value);
  @$pb.TagNumber(15)
  $core.bool hasChannelId() => $_has(13);
  @$pb.TagNumber(15)
  void clearChannelId() => $_clearField(15);
}

class Draft extends $pb.GeneratedMessage {
  factory Draft({
    $core.String? id,
    DraftContent? content,
    $core.Iterable<$1.Attachment>? attachments,
    $2.Timestamp? scheduledAt,
    $core.String? failureReason,
    $2.Timestamp? createdAt,
    $2.Timestamp? updatedAt,
  }) {
    final result = Draft._();
    if (id != null) result.id = id;
    if (content != null) result.content = content;
    if (attachments != null) result.attachments.addAll(attachments);
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (failureReason != null) result.failureReason = failureReason;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Draft._();

  factory Draft.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Draft()..mergeFromBuffer(data, registry);
  factory Draft.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Draft()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Draft',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Draft.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<DraftContent>(2, _omitFieldNames ? '' : 'content',
        subBuilder: DraftContent.$_createMessage)
    ..pPM<$1.Attachment>(3, _omitFieldNames ? '' : 'attachments',
        subBuilder: $1.Attachment.$_createMessage)
    ..aOM<$2.Timestamp>(4, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'failureReason')
    ..aOM<$2.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(7, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Draft clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Draft copyWith(void Function(Draft) updates) =>
      super.copyWith((message) => updates(message as Draft)) as Draft;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Draft() / Draft.new instead')
  static Draft create() => Draft._();
  static $pb.GeneratedMessage $_createMessage() => Draft._();
  @$core.override
  Draft createEmptyInstance() => Draft._();
  @$core.pragma('dart2js:noInline')
  static Draft getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Draft>(Draft.$_createMessage);
  static Draft? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  DraftContent get content => $_getN(1);
  @$pb.TagNumber(2)
  set content(DraftContent value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasContent() => $_has(1);
  @$pb.TagNumber(2)
  void clearContent() => $_clearField(2);
  @$pb.TagNumber(2)
  DraftContent ensureContent() => $_ensure(1);

  /// The uploads of `content.asset_ids` that still exist, for previews.
  @$pb.TagNumber(3)
  $pb.PbList<$1.Attachment> get attachments => $_getList(2);

  /// When it will be posted; unset for a plain draft.
  @$pb.TagNumber(4)
  $2.Timestamp get scheduledAt => $_getN(3);
  @$pb.TagNumber(4)
  set scheduledAt($2.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasScheduledAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearScheduledAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $2.Timestamp ensureScheduledAt() => $_ensure(3);

  /// Why posting it at `scheduled_at` failed (an error reason such as
  /// NOTE_NOT_FOUND); empty otherwise. A failed draft is no longer scheduled.
  @$pb.TagNumber(5)
  $core.String get failureReason => $_getSZ(4);
  @$pb.TagNumber(5)
  set failureReason($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasFailureReason() => $_has(4);
  @$pb.TagNumber(5)
  void clearFailureReason() => $_clearField(5);

  @$pb.TagNumber(6)
  $2.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($2.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $2.Timestamp ensureCreatedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $2.Timestamp get updatedAt => $_getN(6);
  @$pb.TagNumber(7)
  set updatedAt($2.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasUpdatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearUpdatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $2.Timestamp ensureUpdatedAt() => $_ensure(6);
}

class SaveDraftRequest extends $pb.GeneratedMessage {
  factory SaveDraftRequest({
    $core.String? draftId,
    DraftContent? content,
    $2.Timestamp? scheduledAt,
  }) {
    final result = SaveDraftRequest._();
    if (draftId != null) result.draftId = draftId;
    if (content != null) result.content = content;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    return result;
  }

  SaveDraftRequest._();

  factory SaveDraftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveDraftRequest()..mergeFromBuffer(data, registry);
  factory SaveDraftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveDraftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveDraftRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SaveDraftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'draftId')
    ..aOM<DraftContent>(2, _omitFieldNames ? '' : 'content',
        subBuilder: DraftContent.$_createMessage)
    ..aOM<$2.Timestamp>(3, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveDraftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveDraftRequest copyWith(void Function(SaveDraftRequest) updates) =>
      super.copyWith((message) => updates(message as SaveDraftRequest))
          as SaveDraftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveDraftRequest() / SaveDraftRequest.new instead')
  static SaveDraftRequest create() => SaveDraftRequest._();
  static $pb.GeneratedMessage $_createMessage() => SaveDraftRequest._();
  @$core.override
  SaveDraftRequest createEmptyInstance() => SaveDraftRequest._();
  @$core.pragma('dart2js:noInline')
  static SaveDraftRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveDraftRequest>(
          SaveDraftRequest.$_createMessage);
  static SaveDraftRequest? _defaultInstance;

  /// Empty creates a draft.
  @$pb.TagNumber(1)
  $core.String get draftId => $_getSZ(0);
  @$pb.TagNumber(1)
  set draftId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDraftId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraftId() => $_clearField(1);

  @$pb.TagNumber(2)
  DraftContent get content => $_getN(1);
  @$pb.TagNumber(2)
  set content(DraftContent value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasContent() => $_has(1);
  @$pb.TagNumber(2)
  void clearContent() => $_clearField(2);
  @$pb.TagNumber(2)
  DraftContent ensureContent() => $_ensure(1);

  /// Unset = not scheduled.
  @$pb.TagNumber(3)
  $2.Timestamp get scheduledAt => $_getN(2);
  @$pb.TagNumber(3)
  set scheduledAt($2.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasScheduledAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearScheduledAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $2.Timestamp ensureScheduledAt() => $_ensure(2);
}

class SaveDraftResponse extends $pb.GeneratedMessage {
  factory SaveDraftResponse({
    Draft? draft,
  }) {
    final result = SaveDraftResponse._();
    if (draft != null) result.draft = draft;
    return result;
  }

  SaveDraftResponse._();

  factory SaveDraftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveDraftResponse()..mergeFromBuffer(data, registry);
  factory SaveDraftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveDraftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveDraftResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: SaveDraftResponse.$_createMessage)
    ..aOM<Draft>(1, _omitFieldNames ? '' : 'draft',
        subBuilder: Draft.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveDraftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveDraftResponse copyWith(void Function(SaveDraftResponse) updates) =>
      super.copyWith((message) => updates(message as SaveDraftResponse))
          as SaveDraftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SaveDraftResponse() / SaveDraftResponse.new instead')
  static SaveDraftResponse create() => SaveDraftResponse._();
  static $pb.GeneratedMessage $_createMessage() => SaveDraftResponse._();
  @$core.override
  SaveDraftResponse createEmptyInstance() => SaveDraftResponse._();
  @$core.pragma('dart2js:noInline')
  static SaveDraftResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SaveDraftResponse>(
          SaveDraftResponse.$_createMessage);
  static SaveDraftResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Draft get draft => $_getN(0);
  @$pb.TagNumber(1)
  set draft(Draft value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDraft() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraft() => $_clearField(1);
  @$pb.TagNumber(1)
  Draft ensureDraft() => $_ensure(0);
}

class GetDraftRequest extends $pb.GeneratedMessage {
  factory GetDraftRequest({
    $core.String? draftId,
  }) {
    final result = GetDraftRequest._();
    if (draftId != null) result.draftId = draftId;
    return result;
  }

  GetDraftRequest._();

  factory GetDraftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDraftRequest()..mergeFromBuffer(data, registry);
  factory GetDraftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDraftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDraftRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetDraftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'draftId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDraftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDraftRequest copyWith(void Function(GetDraftRequest) updates) =>
      super.copyWith((message) => updates(message as GetDraftRequest))
          as GetDraftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDraftRequest() / GetDraftRequest.new instead')
  static GetDraftRequest create() => GetDraftRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDraftRequest._();
  @$core.override
  GetDraftRequest createEmptyInstance() => GetDraftRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDraftRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDraftRequest>(
          GetDraftRequest.$_createMessage);
  static GetDraftRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get draftId => $_getSZ(0);
  @$pb.TagNumber(1)
  set draftId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDraftId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraftId() => $_clearField(1);
}

class GetDraftResponse extends $pb.GeneratedMessage {
  factory GetDraftResponse({
    Draft? draft,
  }) {
    final result = GetDraftResponse._();
    if (draft != null) result.draft = draft;
    return result;
  }

  GetDraftResponse._();

  factory GetDraftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDraftResponse()..mergeFromBuffer(data, registry);
  factory GetDraftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDraftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDraftResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetDraftResponse.$_createMessage)
    ..aOM<Draft>(1, _omitFieldNames ? '' : 'draft',
        subBuilder: Draft.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDraftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDraftResponse copyWith(void Function(GetDraftResponse) updates) =>
      super.copyWith((message) => updates(message as GetDraftResponse))
          as GetDraftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDraftResponse() / GetDraftResponse.new instead')
  static GetDraftResponse create() => GetDraftResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDraftResponse._();
  @$core.override
  GetDraftResponse createEmptyInstance() => GetDraftResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDraftResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDraftResponse>(
          GetDraftResponse.$_createMessage);
  static GetDraftResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Draft get draft => $_getN(0);
  @$pb.TagNumber(1)
  set draft(Draft value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDraft() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraft() => $_clearField(1);
  @$pb.TagNumber(1)
  Draft ensureDraft() => $_ensure(0);
}

class ListDraftsRequest extends $pb.GeneratedMessage {
  factory ListDraftsRequest({
    $0.PageRequest? page,
    $core.bool? scheduledOnly,
  }) {
    final result = ListDraftsRequest._();
    if (page != null) result.page = page;
    if (scheduledOnly != null) result.scheduledOnly = scheduledOnly;
    return result;
  }

  ListDraftsRequest._();

  factory ListDraftsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDraftsRequest()..mergeFromBuffer(data, registry);
  factory ListDraftsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDraftsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDraftsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListDraftsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'scheduledOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDraftsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDraftsRequest copyWith(void Function(ListDraftsRequest) updates) =>
      super.copyWith((message) => updates(message as ListDraftsRequest))
          as ListDraftsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListDraftsRequest() / ListDraftsRequest.new instead')
  static ListDraftsRequest create() => ListDraftsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDraftsRequest._();
  @$core.override
  ListDraftsRequest createEmptyInstance() => ListDraftsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDraftsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListDraftsRequest>(
          ListDraftsRequest.$_createMessage);
  static ListDraftsRequest? _defaultInstance;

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

  @$pb.TagNumber(2)
  $core.bool get scheduledOnly => $_getBF(1);
  @$pb.TagNumber(2)
  set scheduledOnly($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasScheduledOnly() => $_has(1);
  @$pb.TagNumber(2)
  void clearScheduledOnly() => $_clearField(2);
}

class ListDraftsResponse extends $pb.GeneratedMessage {
  factory ListDraftsResponse({
    $core.Iterable<Draft>? drafts,
    $0.PageInfo? page,
  }) {
    final result = ListDraftsResponse._();
    if (drafts != null) result.drafts.addAll(drafts);
    if (page != null) result.page = page;
    return result;
  }

  ListDraftsResponse._();

  factory ListDraftsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDraftsResponse()..mergeFromBuffer(data, registry);
  factory ListDraftsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDraftsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDraftsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListDraftsResponse.$_createMessage)
    ..pPM<Draft>(1, _omitFieldNames ? '' : 'drafts',
        subBuilder: Draft.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDraftsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDraftsResponse copyWith(void Function(ListDraftsResponse) updates) =>
      super.copyWith((message) => updates(message as ListDraftsResponse))
          as ListDraftsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListDraftsResponse() / ListDraftsResponse.new instead')
  static ListDraftsResponse create() => ListDraftsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDraftsResponse._();
  @$core.override
  ListDraftsResponse createEmptyInstance() => ListDraftsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDraftsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDraftsResponse>(
          ListDraftsResponse.$_createMessage);
  static ListDraftsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Draft> get drafts => $_getList(0);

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

class DeleteDraftRequest extends $pb.GeneratedMessage {
  factory DeleteDraftRequest({
    $core.String? draftId,
  }) {
    final result = DeleteDraftRequest._();
    if (draftId != null) result.draftId = draftId;
    return result;
  }

  DeleteDraftRequest._();

  factory DeleteDraftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDraftRequest()..mergeFromBuffer(data, registry);
  factory DeleteDraftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDraftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDraftRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteDraftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'draftId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDraftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDraftRequest copyWith(void Function(DeleteDraftRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteDraftRequest))
          as DeleteDraftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteDraftRequest() / DeleteDraftRequest.new instead')
  static DeleteDraftRequest create() => DeleteDraftRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteDraftRequest._();
  @$core.override
  DeleteDraftRequest createEmptyInstance() => DeleteDraftRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteDraftRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDraftRequest>(
          DeleteDraftRequest.$_createMessage);
  static DeleteDraftRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get draftId => $_getSZ(0);
  @$pb.TagNumber(1)
  set draftId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDraftId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraftId() => $_clearField(1);
}

class DeleteDraftResponse extends $pb.GeneratedMessage {
  factory DeleteDraftResponse() => DeleteDraftResponse._();

  DeleteDraftResponse._();

  factory DeleteDraftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDraftResponse()..mergeFromBuffer(data, registry);
  factory DeleteDraftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDraftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDraftResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteDraftResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDraftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDraftResponse copyWith(void Function(DeleteDraftResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteDraftResponse))
          as DeleteDraftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteDraftResponse() / DeleteDraftResponse.new instead')
  static DeleteDraftResponse create() => DeleteDraftResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteDraftResponse._();
  @$core.override
  DeleteDraftResponse createEmptyInstance() => DeleteDraftResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteDraftResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDraftResponse>(
          DeleteDraftResponse.$_createMessage);
  static DeleteDraftResponse? _defaultInstance;
}

class PublishDraftRequest extends $pb.GeneratedMessage {
  factory PublishDraftRequest({
    $core.String? draftId,
  }) {
    final result = PublishDraftRequest._();
    if (draftId != null) result.draftId = draftId;
    return result;
  }

  PublishDraftRequest._();

  factory PublishDraftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishDraftRequest()..mergeFromBuffer(data, registry);
  factory PublishDraftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishDraftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishDraftRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PublishDraftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'draftId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishDraftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishDraftRequest copyWith(void Function(PublishDraftRequest) updates) =>
      super.copyWith((message) => updates(message as PublishDraftRequest))
          as PublishDraftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PublishDraftRequest() / PublishDraftRequest.new instead')
  static PublishDraftRequest create() => PublishDraftRequest._();
  static $pb.GeneratedMessage $_createMessage() => PublishDraftRequest._();
  @$core.override
  PublishDraftRequest createEmptyInstance() => PublishDraftRequest._();
  @$core.pragma('dart2js:noInline')
  static PublishDraftRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishDraftRequest>(
          PublishDraftRequest.$_createMessage);
  static PublishDraftRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get draftId => $_getSZ(0);
  @$pb.TagNumber(1)
  set draftId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDraftId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDraftId() => $_clearField(1);
}

class PublishDraftResponse extends $pb.GeneratedMessage {
  factory PublishDraftResponse({
    Note? note,
  }) {
    final result = PublishDraftResponse._();
    if (note != null) result.note = note;
    return result;
  }

  PublishDraftResponse._();

  factory PublishDraftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishDraftResponse()..mergeFromBuffer(data, registry);
  factory PublishDraftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishDraftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishDraftResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PublishDraftResponse.$_createMessage)
    ..aOM<Note>(1, _omitFieldNames ? '' : 'note',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishDraftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishDraftResponse copyWith(void Function(PublishDraftResponse) updates) =>
      super.copyWith((message) => updates(message as PublishDraftResponse))
          as PublishDraftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PublishDraftResponse() / PublishDraftResponse.new instead')
  static PublishDraftResponse create() => PublishDraftResponse._();
  static $pb.GeneratedMessage $_createMessage() => PublishDraftResponse._();
  @$core.override
  PublishDraftResponse createEmptyInstance() => PublishDraftResponse._();
  @$core.pragma('dart2js:noInline')
  static PublishDraftResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishDraftResponse>(
          PublishDraftResponse.$_createMessage);
  static PublishDraftResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Note get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(Note value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  Note ensureNote() => $_ensure(0);
}

class NoteList extends $pb.GeneratedMessage {
  factory NoteList({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? name,
    $core.String? description,
    $core.bool? public,
    $core.int? memberCount,
    $core.int? followerCount,
    $core.bool? following,
    $core.bool? isMember,
    $2.Timestamp? createdAt,
    $2.Timestamp? updatedAt,
  }) {
    final result = NoteList._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
    if (memberCount != null) result.memberCount = memberCount;
    if (followerCount != null) result.followerCount = followerCount;
    if (following != null) result.following = following;
    if (isMember != null) result.isMember = isMember;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  NoteList._();

  factory NoteList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteList()..mergeFromBuffer(data, registry);
  factory NoteList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteList.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOB(5, _omitFieldNames ? '' : 'public')
    ..aI(6, _omitFieldNames ? '' : 'memberCount')
    ..aI(7, _omitFieldNames ? '' : 'followerCount')
    ..aOB(8, _omitFieldNames ? '' : 'following')
    ..aOB(9, _omitFieldNames ? '' : 'isMember')
    ..aOM<$2.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(11, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteList copyWith(void Function(NoteList) updates) =>
      super.copyWith((message) => updates(message as NoteList)) as NoteList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteList() / NoteList.new instead')
  static NoteList create() => NoteList._();
  static $pb.GeneratedMessage $_createMessage() => NoteList._();
  @$core.override
  NoteList createEmptyInstance() => NoteList._();
  @$core.pragma('dart2js:noInline')
  static NoteList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NoteList>(NoteList.$_createMessage);
  static NoteList? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get public => $_getBF(4);
  @$pb.TagNumber(5)
  set public($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPublic() => $_has(4);
  @$pb.TagNumber(5)
  void clearPublic() => $_clearField(5);

  /// Members the caller may see.
  @$pb.TagNumber(6)
  $core.int get memberCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set memberCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMemberCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearMemberCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get followerCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set followerCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasFollowerCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearFollowerCount() => $_clearField(7);

  /// The caller follows it.
  @$pb.TagNumber(8)
  $core.bool get following => $_getBF(7);
  @$pb.TagNumber(8)
  set following($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFollowing() => $_has(7);
  @$pb.TagNumber(8)
  void clearFollowing() => $_clearField(8);

  /// The caller is a member.
  @$pb.TagNumber(9)
  $core.bool get isMember => $_getBF(8);
  @$pb.TagNumber(9)
  set isMember($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasIsMember() => $_has(8);
  @$pb.TagNumber(9)
  void clearIsMember() => $_clearField(9);

  @$pb.TagNumber(10)
  $2.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($2.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $2.Timestamp ensureCreatedAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $2.Timestamp get updatedAt => $_getN(10);
  @$pb.TagNumber(11)
  set updatedAt($2.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasUpdatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearUpdatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $2.Timestamp ensureUpdatedAt() => $_ensure(10);
}

class CreateListRequest extends $pb.GeneratedMessage {
  factory CreateListRequest({
    $core.String? name,
    $core.String? description,
    $core.bool? public,
  }) {
    final result = CreateListRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
    return result;
  }

  CreateListRequest._();

  factory CreateListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateListRequest()..mergeFromBuffer(data, registry);
  factory CreateListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOB(3, _omitFieldNames ? '' : 'public')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateListRequest copyWith(void Function(CreateListRequest) updates) =>
      super.copyWith((message) => updates(message as CreateListRequest))
          as CreateListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateListRequest() / CreateListRequest.new instead')
  static CreateListRequest create() => CreateListRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateListRequest._();
  @$core.override
  CreateListRequest createEmptyInstance() => CreateListRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateListRequest>(
          CreateListRequest.$_createMessage);
  static CreateListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get public => $_getBF(2);
  @$pb.TagNumber(3)
  set public($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPublic() => $_has(2);
  @$pb.TagNumber(3)
  void clearPublic() => $_clearField(3);
}

class CreateListResponse extends $pb.GeneratedMessage {
  factory CreateListResponse({
    NoteList? list,
  }) {
    final result = CreateListResponse._();
    if (list != null) result.list = list;
    return result;
  }

  CreateListResponse._();

  factory CreateListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateListResponse()..mergeFromBuffer(data, registry);
  factory CreateListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateListResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateListResponse copyWith(void Function(CreateListResponse) updates) =>
      super.copyWith((message) => updates(message as CreateListResponse))
          as CreateListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateListResponse() / CreateListResponse.new instead')
  static CreateListResponse create() => CreateListResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateListResponse._();
  @$core.override
  CreateListResponse createEmptyInstance() => CreateListResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateListResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateListResponse>(
          CreateListResponse.$_createMessage);
  static CreateListResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class UpdateListRequest extends $pb.GeneratedMessage {
  factory UpdateListRequest({
    $core.String? listId,
    $core.String? name,
    $core.String? description,
    $core.bool? public,
  }) {
    final result = UpdateListRequest._();
    if (listId != null) result.listId = listId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
    return result;
  }

  UpdateListRequest._();

  factory UpdateListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateListRequest()..mergeFromBuffer(data, registry);
  factory UpdateListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOB(4, _omitFieldNames ? '' : 'public')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateListRequest copyWith(void Function(UpdateListRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateListRequest))
          as UpdateListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateListRequest() / UpdateListRequest.new instead')
  static UpdateListRequest create() => UpdateListRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateListRequest._();
  @$core.override
  UpdateListRequest createEmptyInstance() => UpdateListRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateListRequest>(
          UpdateListRequest.$_createMessage);
  static UpdateListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);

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
  $core.bool get public => $_getBF(3);
  @$pb.TagNumber(4)
  set public($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPublic() => $_has(3);
  @$pb.TagNumber(4)
  void clearPublic() => $_clearField(4);
}

class UpdateListResponse extends $pb.GeneratedMessage {
  factory UpdateListResponse({
    NoteList? list,
  }) {
    final result = UpdateListResponse._();
    if (list != null) result.list = list;
    return result;
  }

  UpdateListResponse._();

  factory UpdateListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateListResponse()..mergeFromBuffer(data, registry);
  factory UpdateListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateListResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateListResponse copyWith(void Function(UpdateListResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateListResponse))
          as UpdateListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateListResponse() / UpdateListResponse.new instead')
  static UpdateListResponse create() => UpdateListResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateListResponse._();
  @$core.override
  UpdateListResponse createEmptyInstance() => UpdateListResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateListResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateListResponse>(
          UpdateListResponse.$_createMessage);
  static UpdateListResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class DeleteListRequest extends $pb.GeneratedMessage {
  factory DeleteListRequest({
    $core.String? listId,
  }) {
    final result = DeleteListRequest._();
    if (listId != null) result.listId = listId;
    return result;
  }

  DeleteListRequest._();

  factory DeleteListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteListRequest()..mergeFromBuffer(data, registry);
  factory DeleteListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteListRequest copyWith(void Function(DeleteListRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteListRequest))
          as DeleteListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteListRequest() / DeleteListRequest.new instead')
  static DeleteListRequest create() => DeleteListRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteListRequest._();
  @$core.override
  DeleteListRequest createEmptyInstance() => DeleteListRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteListRequest>(
          DeleteListRequest.$_createMessage);
  static DeleteListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);
}

class DeleteListResponse extends $pb.GeneratedMessage {
  factory DeleteListResponse() => DeleteListResponse._();

  DeleteListResponse._();

  factory DeleteListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteListResponse()..mergeFromBuffer(data, registry);
  factory DeleteListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteListResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteListResponse copyWith(void Function(DeleteListResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteListResponse))
          as DeleteListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteListResponse() / DeleteListResponse.new instead')
  static DeleteListResponse create() => DeleteListResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteListResponse._();
  @$core.override
  DeleteListResponse createEmptyInstance() => DeleteListResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteListResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteListResponse>(
          DeleteListResponse.$_createMessage);
  static DeleteListResponse? _defaultInstance;
}

class GetListRequest extends $pb.GeneratedMessage {
  factory GetListRequest({
    $core.String? listId,
  }) {
    final result = GetListRequest._();
    if (listId != null) result.listId = listId;
    return result;
  }

  GetListRequest._();

  factory GetListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListRequest()..mergeFromBuffer(data, registry);
  factory GetListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListRequest copyWith(void Function(GetListRequest) updates) =>
      super.copyWith((message) => updates(message as GetListRequest))
          as GetListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetListRequest() / GetListRequest.new instead')
  static GetListRequest create() => GetListRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetListRequest._();
  @$core.override
  GetListRequest createEmptyInstance() => GetListRequest._();
  @$core.pragma('dart2js:noInline')
  static GetListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetListRequest>(
          GetListRequest.$_createMessage);
  static GetListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);
}

class GetListResponse extends $pb.GeneratedMessage {
  factory GetListResponse({
    NoteList? list,
  }) {
    final result = GetListResponse._();
    if (list != null) result.list = list;
    return result;
  }

  GetListResponse._();

  factory GetListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListResponse()..mergeFromBuffer(data, registry);
  factory GetListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetListResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListResponse copyWith(void Function(GetListResponse) updates) =>
      super.copyWith((message) => updates(message as GetListResponse))
          as GetListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetListResponse() / GetListResponse.new instead')
  static GetListResponse create() => GetListResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetListResponse._();
  @$core.override
  GetListResponse createEmptyInstance() => GetListResponse._();
  @$core.pragma('dart2js:noInline')
  static GetListResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetListResponse>(
          GetListResponse.$_createMessage);
  static GetListResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class ListListsRequest extends $pb.GeneratedMessage {
  factory ListListsRequest({
    $core.String? userId,
  }) {
    final result = ListListsRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListListsRequest._();

  factory ListListsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsRequest()..mergeFromBuffer(data, registry);
  factory ListListsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsRequest copyWith(void Function(ListListsRequest) updates) =>
      super.copyWith((message) => updates(message as ListListsRequest))
          as ListListsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListListsRequest() / ListListsRequest.new instead')
  static ListListsRequest create() => ListListsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListListsRequest._();
  @$core.override
  ListListsRequest createEmptyInstance() => ListListsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListListsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListListsRequest>(
          ListListsRequest.$_createMessage);
  static ListListsRequest? _defaultInstance;

  /// Empty = the caller.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListListsResponse extends $pb.GeneratedMessage {
  factory ListListsResponse({
    $core.Iterable<NoteList>? lists,
  }) {
    final result = ListListsResponse._();
    if (lists != null) result.lists.addAll(lists);
    return result;
  }

  ListListsResponse._();

  factory ListListsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsResponse()..mergeFromBuffer(data, registry);
  factory ListListsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListsResponse.$_createMessage)
    ..pPM<NoteList>(1, _omitFieldNames ? '' : 'lists',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsResponse copyWith(void Function(ListListsResponse) updates) =>
      super.copyWith((message) => updates(message as ListListsResponse))
          as ListListsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListListsResponse() / ListListsResponse.new instead')
  static ListListsResponse create() => ListListsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListListsResponse._();
  @$core.override
  ListListsResponse createEmptyInstance() => ListListsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListListsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListListsResponse>(
          ListListsResponse.$_createMessage);
  static ListListsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<NoteList> get lists => $_getList(0);
}

class ListFollowedListsRequest extends $pb.GeneratedMessage {
  factory ListFollowedListsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFollowedListsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFollowedListsRequest._();

  factory ListFollowedListsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedListsRequest()..mergeFromBuffer(data, registry);
  factory ListFollowedListsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedListsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowedListsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListFollowedListsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedListsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedListsRequest copyWith(
          void Function(ListFollowedListsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFollowedListsRequest))
          as ListFollowedListsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowedListsRequest() / ListFollowedListsRequest.new instead')
  static ListFollowedListsRequest create() => ListFollowedListsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFollowedListsRequest._();
  @$core.override
  ListFollowedListsRequest createEmptyInstance() =>
      ListFollowedListsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFollowedListsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowedListsRequest>(
          ListFollowedListsRequest.$_createMessage);
  static ListFollowedListsRequest? _defaultInstance;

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

class ListFollowedListsResponse extends $pb.GeneratedMessage {
  factory ListFollowedListsResponse({
    $core.Iterable<NoteList>? lists,
    $0.PageInfo? page,
  }) {
    final result = ListFollowedListsResponse._();
    if (lists != null) result.lists.addAll(lists);
    if (page != null) result.page = page;
    return result;
  }

  ListFollowedListsResponse._();

  factory ListFollowedListsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedListsResponse()..mergeFromBuffer(data, registry);
  factory ListFollowedListsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedListsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowedListsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListFollowedListsResponse.$_createMessage)
    ..pPM<NoteList>(1, _omitFieldNames ? '' : 'lists',
        subBuilder: NoteList.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedListsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedListsResponse copyWith(
          void Function(ListFollowedListsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFollowedListsResponse))
          as ListFollowedListsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowedListsResponse() / ListFollowedListsResponse.new instead')
  static ListFollowedListsResponse create() => ListFollowedListsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowedListsResponse._();
  @$core.override
  ListFollowedListsResponse createEmptyInstance() =>
      ListFollowedListsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFollowedListsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowedListsResponse>(
          ListFollowedListsResponse.$_createMessage);
  static ListFollowedListsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<NoteList> get lists => $_getList(0);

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

class ListListsContainingMeRequest extends $pb.GeneratedMessage {
  factory ListListsContainingMeRequest({
    $0.PageRequest? page,
  }) {
    final result = ListListsContainingMeRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListListsContainingMeRequest._();

  factory ListListsContainingMeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsContainingMeRequest()..mergeFromBuffer(data, registry);
  factory ListListsContainingMeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsContainingMeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListsContainingMeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListsContainingMeRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsContainingMeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsContainingMeRequest copyWith(
          void Function(ListListsContainingMeRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListListsContainingMeRequest))
          as ListListsContainingMeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListListsContainingMeRequest() / ListListsContainingMeRequest.new instead')
  static ListListsContainingMeRequest create() =>
      ListListsContainingMeRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListListsContainingMeRequest._();
  @$core.override
  ListListsContainingMeRequest createEmptyInstance() =>
      ListListsContainingMeRequest._();
  @$core.pragma('dart2js:noInline')
  static ListListsContainingMeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListListsContainingMeRequest>(
          ListListsContainingMeRequest.$_createMessage);
  static ListListsContainingMeRequest? _defaultInstance;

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

class ListListsContainingMeResponse extends $pb.GeneratedMessage {
  factory ListListsContainingMeResponse({
    $core.Iterable<NoteList>? lists,
    $0.PageInfo? page,
  }) {
    final result = ListListsContainingMeResponse._();
    if (lists != null) result.lists.addAll(lists);
    if (page != null) result.page = page;
    return result;
  }

  ListListsContainingMeResponse._();

  factory ListListsContainingMeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsContainingMeResponse()..mergeFromBuffer(data, registry);
  factory ListListsContainingMeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListsContainingMeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListsContainingMeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListsContainingMeResponse.$_createMessage)
    ..pPM<NoteList>(1, _omitFieldNames ? '' : 'lists',
        subBuilder: NoteList.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsContainingMeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListsContainingMeResponse copyWith(
          void Function(ListListsContainingMeResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListListsContainingMeResponse))
          as ListListsContainingMeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListListsContainingMeResponse() / ListListsContainingMeResponse.new instead')
  static ListListsContainingMeResponse create() =>
      ListListsContainingMeResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListListsContainingMeResponse._();
  @$core.override
  ListListsContainingMeResponse createEmptyInstance() =>
      ListListsContainingMeResponse._();
  @$core.pragma('dart2js:noInline')
  static ListListsContainingMeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListListsContainingMeResponse>(
          ListListsContainingMeResponse.$_createMessage);
  static ListListsContainingMeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<NoteList> get lists => $_getList(0);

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

class AddListMembersRequest extends $pb.GeneratedMessage {
  factory AddListMembersRequest({
    $core.String? listId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = AddListMembersRequest._();
    if (listId != null) result.listId = listId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  AddListMembersRequest._();

  factory AddListMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddListMembersRequest()..mergeFromBuffer(data, registry);
  factory AddListMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddListMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddListMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddListMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddListMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddListMembersRequest copyWith(
          void Function(AddListMembersRequest) updates) =>
      super.copyWith((message) => updates(message as AddListMembersRequest))
          as AddListMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddListMembersRequest() / AddListMembersRequest.new instead')
  static AddListMembersRequest create() => AddListMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddListMembersRequest._();
  @$core.override
  AddListMembersRequest createEmptyInstance() => AddListMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static AddListMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddListMembersRequest>(
          AddListMembersRequest.$_createMessage);
  static AddListMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class AddListMembersResponse extends $pb.GeneratedMessage {
  factory AddListMembersResponse({
    NoteList? list,
  }) {
    final result = AddListMembersResponse._();
    if (list != null) result.list = list;
    return result;
  }

  AddListMembersResponse._();

  factory AddListMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddListMembersResponse()..mergeFromBuffer(data, registry);
  factory AddListMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddListMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddListMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddListMembersResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddListMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddListMembersResponse copyWith(
          void Function(AddListMembersResponse) updates) =>
      super.copyWith((message) => updates(message as AddListMembersResponse))
          as AddListMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddListMembersResponse() / AddListMembersResponse.new instead')
  static AddListMembersResponse create() => AddListMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddListMembersResponse._();
  @$core.override
  AddListMembersResponse createEmptyInstance() => AddListMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static AddListMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddListMembersResponse>(
          AddListMembersResponse.$_createMessage);
  static AddListMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class RemoveListMembersRequest extends $pb.GeneratedMessage {
  factory RemoveListMembersRequest({
    $core.String? listId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = RemoveListMembersRequest._();
    if (listId != null) result.listId = listId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  RemoveListMembersRequest._();

  factory RemoveListMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveListMembersRequest()..mergeFromBuffer(data, registry);
  factory RemoveListMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveListMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveListMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveListMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveListMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveListMembersRequest copyWith(
          void Function(RemoveListMembersRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveListMembersRequest))
          as RemoveListMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveListMembersRequest() / RemoveListMembersRequest.new instead')
  static RemoveListMembersRequest create() => RemoveListMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveListMembersRequest._();
  @$core.override
  RemoveListMembersRequest createEmptyInstance() =>
      RemoveListMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveListMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveListMembersRequest>(
          RemoveListMembersRequest.$_createMessage);
  static RemoveListMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class RemoveListMembersResponse extends $pb.GeneratedMessage {
  factory RemoveListMembersResponse({
    NoteList? list,
  }) {
    final result = RemoveListMembersResponse._();
    if (list != null) result.list = list;
    return result;
  }

  RemoveListMembersResponse._();

  factory RemoveListMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveListMembersResponse()..mergeFromBuffer(data, registry);
  factory RemoveListMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveListMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveListMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveListMembersResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveListMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveListMembersResponse copyWith(
          void Function(RemoveListMembersResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveListMembersResponse))
          as RemoveListMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveListMembersResponse() / RemoveListMembersResponse.new instead')
  static RemoveListMembersResponse create() => RemoveListMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveListMembersResponse._();
  @$core.override
  RemoveListMembersResponse createEmptyInstance() =>
      RemoveListMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveListMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveListMembersResponse>(
          RemoveListMembersResponse.$_createMessage);
  static RemoveListMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class ListListMembersRequest extends $pb.GeneratedMessage {
  factory ListListMembersRequest({
    $core.String? listId,
    $0.PageRequest? page,
  }) {
    final result = ListListMembersRequest._();
    if (listId != null) result.listId = listId;
    if (page != null) result.page = page;
    return result;
  }

  ListListMembersRequest._();

  factory ListListMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListMembersRequest()..mergeFromBuffer(data, registry);
  factory ListListMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListMembersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListMembersRequest copyWith(
          void Function(ListListMembersRequest) updates) =>
      super.copyWith((message) => updates(message as ListListMembersRequest))
          as ListListMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListListMembersRequest() / ListListMembersRequest.new instead')
  static ListListMembersRequest create() => ListListMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListListMembersRequest._();
  @$core.override
  ListListMembersRequest createEmptyInstance() => ListListMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListListMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListListMembersRequest>(
          ListListMembersRequest.$_createMessage);
  static ListListMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);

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

class ListListMembersResponse extends $pb.GeneratedMessage {
  factory ListListMembersResponse({
    $core.Iterable<$0.UserSummary>? members,
    $0.PageInfo? page,
  }) {
    final result = ListListMembersResponse._();
    if (members != null) result.members.addAll(members);
    if (page != null) result.page = page;
    return result;
  }

  ListListMembersResponse._();

  factory ListListMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListMembersResponse()..mergeFromBuffer(data, registry);
  factory ListListMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListListMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListListMembersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListListMembersResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'members',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListListMembersResponse copyWith(
          void Function(ListListMembersResponse) updates) =>
      super.copyWith((message) => updates(message as ListListMembersResponse))
          as ListListMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListListMembersResponse() / ListListMembersResponse.new instead')
  static ListListMembersResponse create() => ListListMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListListMembersResponse._();
  @$core.override
  ListListMembersResponse createEmptyInstance() => ListListMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListListMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListListMembersResponse>(
          ListListMembersResponse.$_createMessage);
  static ListListMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get members => $_getList(0);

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

class LeaveListRequest extends $pb.GeneratedMessage {
  factory LeaveListRequest({
    $core.String? listId,
  }) {
    final result = LeaveListRequest._();
    if (listId != null) result.listId = listId;
    return result;
  }

  LeaveListRequest._();

  factory LeaveListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveListRequest()..mergeFromBuffer(data, registry);
  factory LeaveListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: LeaveListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveListRequest copyWith(void Function(LeaveListRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveListRequest))
          as LeaveListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveListRequest() / LeaveListRequest.new instead')
  static LeaveListRequest create() => LeaveListRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveListRequest._();
  @$core.override
  LeaveListRequest createEmptyInstance() => LeaveListRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaveListRequest>(
          LeaveListRequest.$_createMessage);
  static LeaveListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);
}

class LeaveListResponse extends $pb.GeneratedMessage {
  factory LeaveListResponse() => LeaveListResponse._();

  LeaveListResponse._();

  factory LeaveListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveListResponse()..mergeFromBuffer(data, registry);
  factory LeaveListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: LeaveListResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveListResponse copyWith(void Function(LeaveListResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveListResponse))
          as LeaveListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveListResponse() / LeaveListResponse.new instead')
  static LeaveListResponse create() => LeaveListResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveListResponse._();
  @$core.override
  LeaveListResponse createEmptyInstance() => LeaveListResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveListResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaveListResponse>(
          LeaveListResponse.$_createMessage);
  static LeaveListResponse? _defaultInstance;
}

class FollowListRequest extends $pb.GeneratedMessage {
  factory FollowListRequest({
    $core.String? listId,
  }) {
    final result = FollowListRequest._();
    if (listId != null) result.listId = listId;
    return result;
  }

  FollowListRequest._();

  factory FollowListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowListRequest()..mergeFromBuffer(data, registry);
  factory FollowListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: FollowListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowListRequest copyWith(void Function(FollowListRequest) updates) =>
      super.copyWith((message) => updates(message as FollowListRequest))
          as FollowListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowListRequest() / FollowListRequest.new instead')
  static FollowListRequest create() => FollowListRequest._();
  static $pb.GeneratedMessage $_createMessage() => FollowListRequest._();
  @$core.override
  FollowListRequest createEmptyInstance() => FollowListRequest._();
  @$core.pragma('dart2js:noInline')
  static FollowListRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FollowListRequest>(
          FollowListRequest.$_createMessage);
  static FollowListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);
}

class FollowListResponse extends $pb.GeneratedMessage {
  factory FollowListResponse({
    NoteList? list,
  }) {
    final result = FollowListResponse._();
    if (list != null) result.list = list;
    return result;
  }

  FollowListResponse._();

  factory FollowListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowListResponse()..mergeFromBuffer(data, registry);
  factory FollowListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: FollowListResponse.$_createMessage)
    ..aOM<NoteList>(1, _omitFieldNames ? '' : 'list',
        subBuilder: NoteList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowListResponse copyWith(void Function(FollowListResponse) updates) =>
      super.copyWith((message) => updates(message as FollowListResponse))
          as FollowListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FollowListResponse() / FollowListResponse.new instead')
  static FollowListResponse create() => FollowListResponse._();
  static $pb.GeneratedMessage $_createMessage() => FollowListResponse._();
  @$core.override
  FollowListResponse createEmptyInstance() => FollowListResponse._();
  @$core.pragma('dart2js:noInline')
  static FollowListResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowListResponse>(
          FollowListResponse.$_createMessage);
  static FollowListResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteList get list => $_getN(0);
  @$pb.TagNumber(1)
  set list(NoteList value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasList() => $_has(0);
  @$pb.TagNumber(1)
  void clearList() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteList ensureList() => $_ensure(0);
}

class UnfollowListRequest extends $pb.GeneratedMessage {
  factory UnfollowListRequest({
    $core.String? listId,
  }) {
    final result = UnfollowListRequest._();
    if (listId != null) result.listId = listId;
    return result;
  }

  UnfollowListRequest._();

  factory UnfollowListRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowListRequest()..mergeFromBuffer(data, registry);
  factory UnfollowListRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowListRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowListRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnfollowListRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowListRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowListRequest copyWith(void Function(UnfollowListRequest) updates) =>
      super.copyWith((message) => updates(message as UnfollowListRequest))
          as UnfollowListRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnfollowListRequest() / UnfollowListRequest.new instead')
  static UnfollowListRequest create() => UnfollowListRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowListRequest._();
  @$core.override
  UnfollowListRequest createEmptyInstance() => UnfollowListRequest._();
  @$core.pragma('dart2js:noInline')
  static UnfollowListRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowListRequest>(
          UnfollowListRequest.$_createMessage);
  static UnfollowListRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);
}

class UnfollowListResponse extends $pb.GeneratedMessage {
  factory UnfollowListResponse() => UnfollowListResponse._();

  UnfollowListResponse._();

  factory UnfollowListResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowListResponse()..mergeFromBuffer(data, registry);
  factory UnfollowListResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowListResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowListResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnfollowListResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowListResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowListResponse copyWith(void Function(UnfollowListResponse) updates) =>
      super.copyWith((message) => updates(message as UnfollowListResponse))
          as UnfollowListResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfollowListResponse() / UnfollowListResponse.new instead')
  static UnfollowListResponse create() => UnfollowListResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowListResponse._();
  @$core.override
  UnfollowListResponse createEmptyInstance() => UnfollowListResponse._();
  @$core.pragma('dart2js:noInline')
  static UnfollowListResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowListResponse>(
          UnfollowListResponse.$_createMessage);
  static UnfollowListResponse? _defaultInstance;
}

class GetListTimelineRequest extends $pb.GeneratedMessage {
  factory GetListTimelineRequest({
    $core.String? listId,
    $0.PageRequest? page,
  }) {
    final result = GetListTimelineRequest._();
    if (listId != null) result.listId = listId;
    if (page != null) result.page = page;
    return result;
  }

  GetListTimelineRequest._();

  factory GetListTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetListTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetListTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetListTimelineRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'listId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListTimelineRequest copyWith(
          void Function(GetListTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetListTimelineRequest))
          as GetListTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetListTimelineRequest() / GetListTimelineRequest.new instead')
  static GetListTimelineRequest create() => GetListTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetListTimelineRequest._();
  @$core.override
  GetListTimelineRequest createEmptyInstance() => GetListTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetListTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetListTimelineRequest>(
          GetListTimelineRequest.$_createMessage);
  static GetListTimelineRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get listId => $_getSZ(0);
  @$pb.TagNumber(1)
  set listId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasListId() => $_has(0);
  @$pb.TagNumber(1)
  void clearListId() => $_clearField(1);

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

class GetListTimelineResponse extends $pb.GeneratedMessage {
  factory GetListTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetListTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetListTimelineResponse._();

  factory GetListTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetListTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetListTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetListTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetListTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetListTimelineResponse copyWith(
          void Function(GetListTimelineResponse) updates) =>
      super.copyWith((message) => updates(message as GetListTimelineResponse))
          as GetListTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetListTimelineResponse() / GetListTimelineResponse.new instead')
  static GetListTimelineResponse create() => GetListTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetListTimelineResponse._();
  @$core.override
  GetListTimelineResponse createEmptyInstance() => GetListTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetListTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetListTimelineResponse>(
          GetListTimelineResponse.$_createMessage);
  static GetListTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

/// All words of a group must appear (AND); any group may match (OR).
class KeywordGroup extends $pb.GeneratedMessage {
  factory KeywordGroup({
    $core.Iterable<$core.String>? words,
  }) {
    final result = KeywordGroup._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  KeywordGroup._();

  factory KeywordGroup.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KeywordGroup()..mergeFromBuffer(data, registry);
  factory KeywordGroup.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KeywordGroup()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KeywordGroup',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: KeywordGroup.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KeywordGroup clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KeywordGroup copyWith(void Function(KeywordGroup) updates) =>
      super.copyWith((message) => updates(message as KeywordGroup))
          as KeywordGroup;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KeywordGroup() / KeywordGroup.new instead')
  static KeywordGroup create() => KeywordGroup._();
  static $pb.GeneratedMessage $_createMessage() => KeywordGroup._();
  @$core.override
  KeywordGroup createEmptyInstance() => KeywordGroup._();
  @$core.pragma('dart2js:noInline')
  static KeywordGroup getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<KeywordGroup>(
          KeywordGroup.$_createMessage);
  static KeywordGroup? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get words => $_getList(0);
}

class AntennaInput extends $pb.GeneratedMessage {
  factory AntennaInput({
    $core.String? name,
    $core.Iterable<KeywordGroup>? keywords,
    $core.Iterable<$core.String>? excludeWords,
    AntennaSource? source,
    $core.String? listId,
    $core.Iterable<$core.String>? userIds,
    $core.bool? withReplies,
    $core.bool? mediaOnly,
    $core.bool? notify,
  }) {
    final result = AntennaInput._();
    if (name != null) result.name = name;
    if (keywords != null) result.keywords.addAll(keywords);
    if (excludeWords != null) result.excludeWords.addAll(excludeWords);
    if (source != null) result.source = source;
    if (listId != null) result.listId = listId;
    if (userIds != null) result.userIds.addAll(userIds);
    if (withReplies != null) result.withReplies = withReplies;
    if (mediaOnly != null) result.mediaOnly = mediaOnly;
    if (notify != null) result.notify = notify;
    return result;
  }

  AntennaInput._();

  factory AntennaInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AntennaInput()..mergeFromBuffer(data, registry);
  factory AntennaInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AntennaInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AntennaInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AntennaInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..pPM<KeywordGroup>(2, _omitFieldNames ? '' : 'keywords',
        subBuilder: KeywordGroup.$_createMessage)
    ..pPS(3, _omitFieldNames ? '' : 'excludeWords')
    ..aE<AntennaSource>(4, _omitFieldNames ? '' : 'source',
        enumValues: AntennaSource.values)
    ..aOS(5, _omitFieldNames ? '' : 'listId')
    ..pPS(6, _omitFieldNames ? '' : 'userIds')
    ..aOB(7, _omitFieldNames ? '' : 'withReplies')
    ..aOB(8, _omitFieldNames ? '' : 'mediaOnly')
    ..aOB(9, _omitFieldNames ? '' : 'notify')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AntennaInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AntennaInput copyWith(void Function(AntennaInput) updates) =>
      super.copyWith((message) => updates(message as AntennaInput))
          as AntennaInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AntennaInput() / AntennaInput.new instead')
  static AntennaInput create() => AntennaInput._();
  static $pb.GeneratedMessage $_createMessage() => AntennaInput._();
  @$core.override
  AntennaInput createEmptyInstance() => AntennaInput._();
  @$core.pragma('dart2js:noInline')
  static AntennaInput getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AntennaInput>(
          AntennaInput.$_createMessage);
  static AntennaInput? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// At least one group, unless the source is LIST or USERS (then empty =
  /// every note of those accounts).
  @$pb.TagNumber(2)
  $pb.PbList<KeywordGroup> get keywords => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get excludeWords => $_getList(2);

  @$pb.TagNumber(4)
  AntennaSource get source => $_getN(3);
  @$pb.TagNumber(4)
  set source(AntennaSource value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSource() => $_has(3);
  @$pb.TagNumber(4)
  void clearSource() => $_clearField(4);

  /// For LIST.
  @$pb.TagNumber(5)
  $core.String get listId => $_getSZ(4);
  @$pb.TagNumber(5)
  set listId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasListId() => $_has(4);
  @$pb.TagNumber(5)
  void clearListId() => $_clearField(5);

  /// For USERS: 1–50 accounts.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get userIds => $_getList(5);

  /// Replies are collected too.
  @$pb.TagNumber(7)
  $core.bool get withReplies => $_getBF(6);
  @$pb.TagNumber(7)
  set withReplies($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasWithReplies() => $_has(6);
  @$pb.TagNumber(7)
  void clearWithReplies() => $_clearField(7);

  /// Only notes with pictures or a video.
  @$pb.TagNumber(8)
  $core.bool get mediaOnly => $_getBF(7);
  @$pb.TagNumber(8)
  set mediaOnly($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMediaOnly() => $_has(7);
  @$pb.TagNumber(8)
  void clearMediaOnly() => $_clearField(8);

  /// Tell the owner about new matches (notes.antenna, collapsed per antenna).
  @$pb.TagNumber(9)
  $core.bool get notify => $_getBF(8);
  @$pb.TagNumber(9)
  set notify($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasNotify() => $_has(8);
  @$pb.TagNumber(9)
  void clearNotify() => $_clearField(9);
}

class Antenna extends $pb.GeneratedMessage {
  factory Antenna({
    $core.String? id,
    $core.String? name,
    $core.Iterable<KeywordGroup>? keywords,
    $core.Iterable<$core.String>? excludeWords,
    AntennaSource? source,
    $core.String? listId,
    $core.Iterable<$0.UserSummary>? users,
    $core.bool? withReplies,
    $core.bool? mediaOnly,
    $core.bool? notify,
    $2.Timestamp? lastMatchedAt,
    $2.Timestamp? createdAt,
    $2.Timestamp? updatedAt,
  }) {
    final result = Antenna._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (keywords != null) result.keywords.addAll(keywords);
    if (excludeWords != null) result.excludeWords.addAll(excludeWords);
    if (source != null) result.source = source;
    if (listId != null) result.listId = listId;
    if (users != null) result.users.addAll(users);
    if (withReplies != null) result.withReplies = withReplies;
    if (mediaOnly != null) result.mediaOnly = mediaOnly;
    if (notify != null) result.notify = notify;
    if (lastMatchedAt != null) result.lastMatchedAt = lastMatchedAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Antenna._();

  factory Antenna.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Antenna()..mergeFromBuffer(data, registry);
  factory Antenna.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Antenna()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Antenna',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Antenna.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..pPM<KeywordGroup>(3, _omitFieldNames ? '' : 'keywords',
        subBuilder: KeywordGroup.$_createMessage)
    ..pPS(4, _omitFieldNames ? '' : 'excludeWords')
    ..aE<AntennaSource>(5, _omitFieldNames ? '' : 'source',
        enumValues: AntennaSource.values)
    ..aOS(6, _omitFieldNames ? '' : 'listId')
    ..pPM<$0.UserSummary>(7, _omitFieldNames ? '' : 'users',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'withReplies')
    ..aOB(9, _omitFieldNames ? '' : 'mediaOnly')
    ..aOB(10, _omitFieldNames ? '' : 'notify')
    ..aOM<$2.Timestamp>(11, _omitFieldNames ? '' : 'lastMatchedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(12, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(13, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Antenna clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Antenna copyWith(void Function(Antenna) updates) =>
      super.copyWith((message) => updates(message as Antenna)) as Antenna;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Antenna() / Antenna.new instead')
  static Antenna create() => Antenna._();
  static $pb.GeneratedMessage $_createMessage() => Antenna._();
  @$core.override
  Antenna createEmptyInstance() => Antenna._();
  @$core.pragma('dart2js:noInline')
  static Antenna getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Antenna>(Antenna.$_createMessage);
  static Antenna? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<KeywordGroup> get keywords => $_getList(2);

  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get excludeWords => $_getList(3);

  @$pb.TagNumber(5)
  AntennaSource get source => $_getN(4);
  @$pb.TagNumber(5)
  set source(AntennaSource value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSource() => $_has(4);
  @$pb.TagNumber(5)
  void clearSource() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get listId => $_getSZ(5);
  @$pb.TagNumber(6)
  set listId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasListId() => $_has(5);
  @$pb.TagNumber(6)
  void clearListId() => $_clearField(6);

  @$pb.TagNumber(7)
  $pb.PbList<$0.UserSummary> get users => $_getList(6);

  @$pb.TagNumber(8)
  $core.bool get withReplies => $_getBF(7);
  @$pb.TagNumber(8)
  set withReplies($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasWithReplies() => $_has(7);
  @$pb.TagNumber(8)
  void clearWithReplies() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get mediaOnly => $_getBF(8);
  @$pb.TagNumber(9)
  set mediaOnly($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMediaOnly() => $_has(8);
  @$pb.TagNumber(9)
  void clearMediaOnly() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.bool get notify => $_getBF(9);
  @$pb.TagNumber(10)
  set notify($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasNotify() => $_has(9);
  @$pb.TagNumber(10)
  void clearNotify() => $_clearField(10);

  /// When the latest note was collected.
  @$pb.TagNumber(11)
  $2.Timestamp get lastMatchedAt => $_getN(10);
  @$pb.TagNumber(11)
  set lastMatchedAt($2.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLastMatchedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearLastMatchedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $2.Timestamp ensureLastMatchedAt() => $_ensure(10);

  @$pb.TagNumber(12)
  $2.Timestamp get createdAt => $_getN(11);
  @$pb.TagNumber(12)
  set createdAt($2.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasCreatedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearCreatedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $2.Timestamp ensureCreatedAt() => $_ensure(11);

  @$pb.TagNumber(13)
  $2.Timestamp get updatedAt => $_getN(12);
  @$pb.TagNumber(13)
  set updatedAt($2.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasUpdatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearUpdatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $2.Timestamp ensureUpdatedAt() => $_ensure(12);
}

class CreateAntennaRequest extends $pb.GeneratedMessage {
  factory CreateAntennaRequest({
    AntennaInput? antenna,
  }) {
    final result = CreateAntennaRequest._();
    if (antenna != null) result.antenna = antenna;
    return result;
  }

  CreateAntennaRequest._();

  factory CreateAntennaRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAntennaRequest()..mergeFromBuffer(data, registry);
  factory CreateAntennaRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAntennaRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAntennaRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateAntennaRequest.$_createMessage)
    ..aOM<AntennaInput>(1, _omitFieldNames ? '' : 'antenna',
        subBuilder: AntennaInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAntennaRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAntennaRequest copyWith(void Function(CreateAntennaRequest) updates) =>
      super.copyWith((message) => updates(message as CreateAntennaRequest))
          as CreateAntennaRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAntennaRequest() / CreateAntennaRequest.new instead')
  static CreateAntennaRequest create() => CreateAntennaRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateAntennaRequest._();
  @$core.override
  CreateAntennaRequest createEmptyInstance() => CreateAntennaRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateAntennaRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAntennaRequest>(
          CreateAntennaRequest.$_createMessage);
  static CreateAntennaRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AntennaInput get antenna => $_getN(0);
  @$pb.TagNumber(1)
  set antenna(AntennaInput value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAntenna() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntenna() => $_clearField(1);
  @$pb.TagNumber(1)
  AntennaInput ensureAntenna() => $_ensure(0);
}

class CreateAntennaResponse extends $pb.GeneratedMessage {
  factory CreateAntennaResponse({
    Antenna? antenna,
  }) {
    final result = CreateAntennaResponse._();
    if (antenna != null) result.antenna = antenna;
    return result;
  }

  CreateAntennaResponse._();

  factory CreateAntennaResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAntennaResponse()..mergeFromBuffer(data, registry);
  factory CreateAntennaResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAntennaResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAntennaResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateAntennaResponse.$_createMessage)
    ..aOM<Antenna>(1, _omitFieldNames ? '' : 'antenna',
        subBuilder: Antenna.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAntennaResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAntennaResponse copyWith(
          void Function(CreateAntennaResponse) updates) =>
      super.copyWith((message) => updates(message as CreateAntennaResponse))
          as CreateAntennaResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAntennaResponse() / CreateAntennaResponse.new instead')
  static CreateAntennaResponse create() => CreateAntennaResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateAntennaResponse._();
  @$core.override
  CreateAntennaResponse createEmptyInstance() => CreateAntennaResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateAntennaResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAntennaResponse>(
          CreateAntennaResponse.$_createMessage);
  static CreateAntennaResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Antenna get antenna => $_getN(0);
  @$pb.TagNumber(1)
  set antenna(Antenna value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAntenna() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntenna() => $_clearField(1);
  @$pb.TagNumber(1)
  Antenna ensureAntenna() => $_ensure(0);
}

class UpdateAntennaRequest extends $pb.GeneratedMessage {
  factory UpdateAntennaRequest({
    $core.String? antennaId,
    AntennaInput? antenna,
  }) {
    final result = UpdateAntennaRequest._();
    if (antennaId != null) result.antennaId = antennaId;
    if (antenna != null) result.antenna = antenna;
    return result;
  }

  UpdateAntennaRequest._();

  factory UpdateAntennaRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAntennaRequest()..mergeFromBuffer(data, registry);
  factory UpdateAntennaRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAntennaRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAntennaRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateAntennaRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'antennaId')
    ..aOM<AntennaInput>(2, _omitFieldNames ? '' : 'antenna',
        subBuilder: AntennaInput.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAntennaRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAntennaRequest copyWith(void Function(UpdateAntennaRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAntennaRequest))
          as UpdateAntennaRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAntennaRequest() / UpdateAntennaRequest.new instead')
  static UpdateAntennaRequest create() => UpdateAntennaRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAntennaRequest._();
  @$core.override
  UpdateAntennaRequest createEmptyInstance() => UpdateAntennaRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAntennaRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAntennaRequest>(
          UpdateAntennaRequest.$_createMessage);
  static UpdateAntennaRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get antennaId => $_getSZ(0);
  @$pb.TagNumber(1)
  set antennaId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAntennaId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntennaId() => $_clearField(1);

  @$pb.TagNumber(2)
  AntennaInput get antenna => $_getN(1);
  @$pb.TagNumber(2)
  set antenna(AntennaInput value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAntenna() => $_has(1);
  @$pb.TagNumber(2)
  void clearAntenna() => $_clearField(2);
  @$pb.TagNumber(2)
  AntennaInput ensureAntenna() => $_ensure(1);
}

class UpdateAntennaResponse extends $pb.GeneratedMessage {
  factory UpdateAntennaResponse({
    Antenna? antenna,
  }) {
    final result = UpdateAntennaResponse._();
    if (antenna != null) result.antenna = antenna;
    return result;
  }

  UpdateAntennaResponse._();

  factory UpdateAntennaResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAntennaResponse()..mergeFromBuffer(data, registry);
  factory UpdateAntennaResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAntennaResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAntennaResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateAntennaResponse.$_createMessage)
    ..aOM<Antenna>(1, _omitFieldNames ? '' : 'antenna',
        subBuilder: Antenna.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAntennaResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAntennaResponse copyWith(
          void Function(UpdateAntennaResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAntennaResponse))
          as UpdateAntennaResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAntennaResponse() / UpdateAntennaResponse.new instead')
  static UpdateAntennaResponse create() => UpdateAntennaResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAntennaResponse._();
  @$core.override
  UpdateAntennaResponse createEmptyInstance() => UpdateAntennaResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAntennaResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAntennaResponse>(
          UpdateAntennaResponse.$_createMessage);
  static UpdateAntennaResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Antenna get antenna => $_getN(0);
  @$pb.TagNumber(1)
  set antenna(Antenna value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAntenna() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntenna() => $_clearField(1);
  @$pb.TagNumber(1)
  Antenna ensureAntenna() => $_ensure(0);
}

class DeleteAntennaRequest extends $pb.GeneratedMessage {
  factory DeleteAntennaRequest({
    $core.String? antennaId,
  }) {
    final result = DeleteAntennaRequest._();
    if (antennaId != null) result.antennaId = antennaId;
    return result;
  }

  DeleteAntennaRequest._();

  factory DeleteAntennaRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAntennaRequest()..mergeFromBuffer(data, registry);
  factory DeleteAntennaRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAntennaRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAntennaRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteAntennaRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'antennaId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAntennaRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAntennaRequest copyWith(void Function(DeleteAntennaRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAntennaRequest))
          as DeleteAntennaRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAntennaRequest() / DeleteAntennaRequest.new instead')
  static DeleteAntennaRequest create() => DeleteAntennaRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAntennaRequest._();
  @$core.override
  DeleteAntennaRequest createEmptyInstance() => DeleteAntennaRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAntennaRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAntennaRequest>(
          DeleteAntennaRequest.$_createMessage);
  static DeleteAntennaRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get antennaId => $_getSZ(0);
  @$pb.TagNumber(1)
  set antennaId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAntennaId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntennaId() => $_clearField(1);
}

class DeleteAntennaResponse extends $pb.GeneratedMessage {
  factory DeleteAntennaResponse() => DeleteAntennaResponse._();

  DeleteAntennaResponse._();

  factory DeleteAntennaResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAntennaResponse()..mergeFromBuffer(data, registry);
  factory DeleteAntennaResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAntennaResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAntennaResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteAntennaResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAntennaResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAntennaResponse copyWith(
          void Function(DeleteAntennaResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAntennaResponse))
          as DeleteAntennaResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAntennaResponse() / DeleteAntennaResponse.new instead')
  static DeleteAntennaResponse create() => DeleteAntennaResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAntennaResponse._();
  @$core.override
  DeleteAntennaResponse createEmptyInstance() => DeleteAntennaResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAntennaResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAntennaResponse>(
          DeleteAntennaResponse.$_createMessage);
  static DeleteAntennaResponse? _defaultInstance;
}

class GetAntennaRequest extends $pb.GeneratedMessage {
  factory GetAntennaRequest({
    $core.String? antennaId,
  }) {
    final result = GetAntennaRequest._();
    if (antennaId != null) result.antennaId = antennaId;
    return result;
  }

  GetAntennaRequest._();

  factory GetAntennaRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaRequest()..mergeFromBuffer(data, registry);
  factory GetAntennaRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAntennaRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetAntennaRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'antennaId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaRequest copyWith(void Function(GetAntennaRequest) updates) =>
      super.copyWith((message) => updates(message as GetAntennaRequest))
          as GetAntennaRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAntennaRequest() / GetAntennaRequest.new instead')
  static GetAntennaRequest create() => GetAntennaRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAntennaRequest._();
  @$core.override
  GetAntennaRequest createEmptyInstance() => GetAntennaRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAntennaRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetAntennaRequest>(
          GetAntennaRequest.$_createMessage);
  static GetAntennaRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get antennaId => $_getSZ(0);
  @$pb.TagNumber(1)
  set antennaId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAntennaId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntennaId() => $_clearField(1);
}

class GetAntennaResponse extends $pb.GeneratedMessage {
  factory GetAntennaResponse({
    Antenna? antenna,
  }) {
    final result = GetAntennaResponse._();
    if (antenna != null) result.antenna = antenna;
    return result;
  }

  GetAntennaResponse._();

  factory GetAntennaResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaResponse()..mergeFromBuffer(data, registry);
  factory GetAntennaResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAntennaResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetAntennaResponse.$_createMessage)
    ..aOM<Antenna>(1, _omitFieldNames ? '' : 'antenna',
        subBuilder: Antenna.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaResponse copyWith(void Function(GetAntennaResponse) updates) =>
      super.copyWith((message) => updates(message as GetAntennaResponse))
          as GetAntennaResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAntennaResponse() / GetAntennaResponse.new instead')
  static GetAntennaResponse create() => GetAntennaResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetAntennaResponse._();
  @$core.override
  GetAntennaResponse createEmptyInstance() => GetAntennaResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAntennaResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAntennaResponse>(
          GetAntennaResponse.$_createMessage);
  static GetAntennaResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Antenna get antenna => $_getN(0);
  @$pb.TagNumber(1)
  set antenna(Antenna value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAntenna() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntenna() => $_clearField(1);
  @$pb.TagNumber(1)
  Antenna ensureAntenna() => $_ensure(0);
}

class ListAntennasRequest extends $pb.GeneratedMessage {
  factory ListAntennasRequest() => ListAntennasRequest._();

  ListAntennasRequest._();

  factory ListAntennasRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAntennasRequest()..mergeFromBuffer(data, registry);
  factory ListAntennasRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAntennasRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAntennasRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListAntennasRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAntennasRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAntennasRequest copyWith(void Function(ListAntennasRequest) updates) =>
      super.copyWith((message) => updates(message as ListAntennasRequest))
          as ListAntennasRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListAntennasRequest() / ListAntennasRequest.new instead')
  static ListAntennasRequest create() => ListAntennasRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAntennasRequest._();
  @$core.override
  ListAntennasRequest createEmptyInstance() => ListAntennasRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAntennasRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAntennasRequest>(
          ListAntennasRequest.$_createMessage);
  static ListAntennasRequest? _defaultInstance;
}

class ListAntennasResponse extends $pb.GeneratedMessage {
  factory ListAntennasResponse({
    $core.Iterable<Antenna>? antennas,
  }) {
    final result = ListAntennasResponse._();
    if (antennas != null) result.antennas.addAll(antennas);
    return result;
  }

  ListAntennasResponse._();

  factory ListAntennasResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAntennasResponse()..mergeFromBuffer(data, registry);
  factory ListAntennasResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAntennasResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAntennasResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListAntennasResponse.$_createMessage)
    ..pPM<Antenna>(1, _omitFieldNames ? '' : 'antennas',
        subBuilder: Antenna.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAntennasResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAntennasResponse copyWith(void Function(ListAntennasResponse) updates) =>
      super.copyWith((message) => updates(message as ListAntennasResponse))
          as ListAntennasResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAntennasResponse() / ListAntennasResponse.new instead')
  static ListAntennasResponse create() => ListAntennasResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAntennasResponse._();
  @$core.override
  ListAntennasResponse createEmptyInstance() => ListAntennasResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAntennasResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAntennasResponse>(
          ListAntennasResponse.$_createMessage);
  static ListAntennasResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Antenna> get antennas => $_getList(0);
}

class GetAntennaTimelineRequest extends $pb.GeneratedMessage {
  factory GetAntennaTimelineRequest({
    $core.String? antennaId,
    $0.PageRequest? page,
  }) {
    final result = GetAntennaTimelineRequest._();
    if (antennaId != null) result.antennaId = antennaId;
    if (page != null) result.page = page;
    return result;
  }

  GetAntennaTimelineRequest._();

  factory GetAntennaTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetAntennaTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAntennaTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetAntennaTimelineRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'antennaId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaTimelineRequest copyWith(
          void Function(GetAntennaTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetAntennaTimelineRequest))
          as GetAntennaTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAntennaTimelineRequest() / GetAntennaTimelineRequest.new instead')
  static GetAntennaTimelineRequest create() => GetAntennaTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAntennaTimelineRequest._();
  @$core.override
  GetAntennaTimelineRequest createEmptyInstance() =>
      GetAntennaTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAntennaTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAntennaTimelineRequest>(
          GetAntennaTimelineRequest.$_createMessage);
  static GetAntennaTimelineRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get antennaId => $_getSZ(0);
  @$pb.TagNumber(1)
  set antennaId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAntennaId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAntennaId() => $_clearField(1);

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

class GetAntennaTimelineResponse extends $pb.GeneratedMessage {
  factory GetAntennaTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = GetAntennaTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  GetAntennaTimelineResponse._();

  factory GetAntennaTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetAntennaTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAntennaTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAntennaTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetAntennaTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAntennaTimelineResponse copyWith(
          void Function(GetAntennaTimelineResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetAntennaTimelineResponse))
          as GetAntennaTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAntennaTimelineResponse() / GetAntennaTimelineResponse.new instead')
  static GetAntennaTimelineResponse create() => GetAntennaTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAntennaTimelineResponse._();
  @$core.override
  GetAntennaTimelineResponse createEmptyInstance() =>
      GetAntennaTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAntennaTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAntennaTimelineResponse>(
          GetAntennaTimelineResponse.$_createMessage);
  static GetAntennaTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

class NoteChannel extends $pb.GeneratedMessage {
  factory NoteChannel({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? name,
    $core.String? description,
    $0.Image? banner,
    $core.String? color,
    $fixnum.Int64? followerCount,
    $fixnum.Int64? noteCount,
    $core.bool? archived,
    $2.Timestamp? lastNoteAt,
    $2.Timestamp? createdAt,
    $core.bool? following,
    $core.bool? isOwner,
    $core.bool? isModerator,
    $core.Iterable<$core.String>? pinnedNoteIds,
  }) {
    final result = NoteChannel._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (banner != null) result.banner = banner;
    if (color != null) result.color = color;
    if (followerCount != null) result.followerCount = followerCount;
    if (noteCount != null) result.noteCount = noteCount;
    if (archived != null) result.archived = archived;
    if (lastNoteAt != null) result.lastNoteAt = lastNoteAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (following != null) result.following = following;
    if (isOwner != null) result.isOwner = isOwner;
    if (isModerator != null) result.isModerator = isModerator;
    if (pinnedNoteIds != null) result.pinnedNoteIds.addAll(pinnedNoteIds);
    return result;
  }

  NoteChannel._();

  factory NoteChannel.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteChannel()..mergeFromBuffer(data, registry);
  factory NoteChannel.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteChannel()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteChannel',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteChannel.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOM<$0.Image>(5, _omitFieldNames ? '' : 'banner',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'color')
    ..aInt64(7, _omitFieldNames ? '' : 'followerCount')
    ..aInt64(8, _omitFieldNames ? '' : 'noteCount')
    ..aOB(9, _omitFieldNames ? '' : 'archived')
    ..aOM<$2.Timestamp>(10, _omitFieldNames ? '' : 'lastNoteAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'following')
    ..aOB(13, _omitFieldNames ? '' : 'isOwner')
    ..aOB(14, _omitFieldNames ? '' : 'isModerator')
    ..pPS(15, _omitFieldNames ? '' : 'pinnedNoteIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteChannel clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteChannel copyWith(void Function(NoteChannel) updates) =>
      super.copyWith((message) => updates(message as NoteChannel))
          as NoteChannel;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteChannel() / NoteChannel.new instead')
  static NoteChannel create() => NoteChannel._();
  static $pb.GeneratedMessage $_createMessage() => NoteChannel._();
  @$core.override
  NoteChannel createEmptyInstance() => NoteChannel._();
  @$core.pragma('dart2js:noInline')
  static NoteChannel getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NoteChannel>(
          NoteChannel.$_createMessage);
  static NoteChannel? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.Image get banner => $_getN(4);
  @$pb.TagNumber(5)
  set banner($0.Image value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasBanner() => $_has(4);
  @$pb.TagNumber(5)
  void clearBanner() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Image ensureBanner() => $_ensure(4);

  /// `#rrggbb`; empty for the default.
  @$pb.TagNumber(6)
  $core.String get color => $_getSZ(5);
  @$pb.TagNumber(6)
  set color($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasColor() => $_has(5);
  @$pb.TagNumber(6)
  void clearColor() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get followerCount => $_getI64(6);
  @$pb.TagNumber(7)
  set followerCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasFollowerCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearFollowerCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get noteCount => $_getI64(7);
  @$pb.TagNumber(8)
  set noteCount($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasNoteCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearNoteCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get archived => $_getBF(8);
  @$pb.TagNumber(9)
  set archived($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasArchived() => $_has(8);
  @$pb.TagNumber(9)
  void clearArchived() => $_clearField(9);

  /// When the latest note was posted into it.
  @$pb.TagNumber(10)
  $2.Timestamp get lastNoteAt => $_getN(9);
  @$pb.TagNumber(10)
  set lastNoteAt($2.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLastNoteAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearLastNoteAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $2.Timestamp ensureLastNoteAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $2.Timestamp get createdAt => $_getN(10);
  @$pb.TagNumber(11)
  set createdAt($2.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCreatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCreatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $2.Timestamp ensureCreatedAt() => $_ensure(10);

  /// The caller's relationship to it.
  @$pb.TagNumber(12)
  $core.bool get following => $_getBF(11);
  @$pb.TagNumber(12)
  set following($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasFollowing() => $_has(11);
  @$pb.TagNumber(12)
  void clearFollowing() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.bool get isOwner => $_getBF(12);
  @$pb.TagNumber(13)
  set isOwner($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasIsOwner() => $_has(12);
  @$pb.TagNumber(13)
  void clearIsOwner() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.bool get isModerator => $_getBF(13);
  @$pb.TagNumber(14)
  set isModerator($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasIsModerator() => $_has(13);
  @$pb.TagNumber(14)
  void clearIsModerator() => $_clearField(14);

  @$pb.TagNumber(15)
  $pb.PbList<$core.String> get pinnedNoteIds => $_getList(14);
}

class CreateChannelRequest extends $pb.GeneratedMessage {
  factory CreateChannelRequest({
    $core.String? name,
    $core.String? description,
    $core.String? bannerAssetId,
    $core.String? color,
  }) {
    final result = CreateChannelRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (color != null) result.color = color;
    return result;
  }

  CreateChannelRequest._();

  factory CreateChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateChannelRequest()..mergeFromBuffer(data, registry);
  factory CreateChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOS(3, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOS(4, _omitFieldNames ? '' : 'color')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateChannelRequest copyWith(void Function(CreateChannelRequest) updates) =>
      super.copyWith((message) => updates(message as CreateChannelRequest))
          as CreateChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateChannelRequest() / CreateChannelRequest.new instead')
  static CreateChannelRequest create() => CreateChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateChannelRequest._();
  @$core.override
  CreateChannelRequest createEmptyInstance() => CreateChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateChannelRequest>(
          CreateChannelRequest.$_createMessage);
  static CreateChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// A NOTE_IMAGE upload; optional.
  @$pb.TagNumber(3)
  $core.String get bannerAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set bannerAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBannerAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearBannerAssetId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get color => $_getSZ(3);
  @$pb.TagNumber(4)
  set color($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasColor() => $_has(3);
  @$pb.TagNumber(4)
  void clearColor() => $_clearField(4);
}

class CreateChannelResponse extends $pb.GeneratedMessage {
  factory CreateChannelResponse({
    NoteChannel? channel,
  }) {
    final result = CreateChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  CreateChannelResponse._();

  factory CreateChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateChannelResponse()..mergeFromBuffer(data, registry);
  factory CreateChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateChannelResponse.$_createMessage)
    ..aOM<NoteChannel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: NoteChannel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateChannelResponse copyWith(
          void Function(CreateChannelResponse) updates) =>
      super.copyWith((message) => updates(message as CreateChannelResponse))
          as CreateChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateChannelResponse() / CreateChannelResponse.new instead')
  static CreateChannelResponse create() => CreateChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateChannelResponse._();
  @$core.override
  CreateChannelResponse createEmptyInstance() => CreateChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateChannelResponse>(
          CreateChannelResponse.$_createMessage);
  static CreateChannelResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteChannel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(NoteChannel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteChannel ensureChannel() => $_ensure(0);
}

class UpdateChannelRequest extends $pb.GeneratedMessage {
  factory UpdateChannelRequest({
    $core.String? channelId,
    $core.String? name,
    $core.String? description,
    $core.String? bannerAssetId,
    $core.String? color,
  }) {
    final result = UpdateChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (color != null) result.color = color;
    return result;
  }

  UpdateChannelRequest._();

  factory UpdateChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChannelRequest()..mergeFromBuffer(data, registry);
  factory UpdateChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOS(5, _omitFieldNames ? '' : 'color')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChannelRequest copyWith(void Function(UpdateChannelRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateChannelRequest))
          as UpdateChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChannelRequest() / UpdateChannelRequest.new instead')
  static UpdateChannelRequest create() => UpdateChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateChannelRequest._();
  @$core.override
  UpdateChannelRequest createEmptyInstance() => UpdateChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChannelRequest>(
          UpdateChannelRequest.$_createMessage);
  static UpdateChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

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

  /// Empty removes the banner.
  @$pb.TagNumber(4)
  $core.String get bannerAssetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set bannerAssetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBannerAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearBannerAssetId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get color => $_getSZ(4);
  @$pb.TagNumber(5)
  set color($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasColor() => $_has(4);
  @$pb.TagNumber(5)
  void clearColor() => $_clearField(5);
}

class UpdateChannelResponse extends $pb.GeneratedMessage {
  factory UpdateChannelResponse({
    NoteChannel? channel,
  }) {
    final result = UpdateChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  UpdateChannelResponse._();

  factory UpdateChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChannelResponse()..mergeFromBuffer(data, registry);
  factory UpdateChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateChannelResponse.$_createMessage)
    ..aOM<NoteChannel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: NoteChannel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateChannelResponse copyWith(
          void Function(UpdateChannelResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateChannelResponse))
          as UpdateChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateChannelResponse() / UpdateChannelResponse.new instead')
  static UpdateChannelResponse create() => UpdateChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateChannelResponse._();
  @$core.override
  UpdateChannelResponse createEmptyInstance() => UpdateChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateChannelResponse>(
          UpdateChannelResponse.$_createMessage);
  static UpdateChannelResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteChannel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(NoteChannel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteChannel ensureChannel() => $_ensure(0);
}

class ArchiveChannelRequest extends $pb.GeneratedMessage {
  factory ArchiveChannelRequest({
    $core.String? channelId,
    $core.bool? archived,
  }) {
    final result = ArchiveChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    if (archived != null) result.archived = archived;
    return result;
  }

  ArchiveChannelRequest._();

  factory ArchiveChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ArchiveChannelRequest()..mergeFromBuffer(data, registry);
  factory ArchiveChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ArchiveChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ArchiveChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ArchiveChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOB(2, _omitFieldNames ? '' : 'archived')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ArchiveChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ArchiveChannelRequest copyWith(
          void Function(ArchiveChannelRequest) updates) =>
      super.copyWith((message) => updates(message as ArchiveChannelRequest))
          as ArchiveChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ArchiveChannelRequest() / ArchiveChannelRequest.new instead')
  static ArchiveChannelRequest create() => ArchiveChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => ArchiveChannelRequest._();
  @$core.override
  ArchiveChannelRequest createEmptyInstance() => ArchiveChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static ArchiveChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ArchiveChannelRequest>(
          ArchiveChannelRequest.$_createMessage);
  static ArchiveChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get archived => $_getBF(1);
  @$pb.TagNumber(2)
  set archived($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasArchived() => $_has(1);
  @$pb.TagNumber(2)
  void clearArchived() => $_clearField(2);
}

class ArchiveChannelResponse extends $pb.GeneratedMessage {
  factory ArchiveChannelResponse({
    NoteChannel? channel,
  }) {
    final result = ArchiveChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  ArchiveChannelResponse._();

  factory ArchiveChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ArchiveChannelResponse()..mergeFromBuffer(data, registry);
  factory ArchiveChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ArchiveChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ArchiveChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ArchiveChannelResponse.$_createMessage)
    ..aOM<NoteChannel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: NoteChannel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ArchiveChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ArchiveChannelResponse copyWith(
          void Function(ArchiveChannelResponse) updates) =>
      super.copyWith((message) => updates(message as ArchiveChannelResponse))
          as ArchiveChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ArchiveChannelResponse() / ArchiveChannelResponse.new instead')
  static ArchiveChannelResponse create() => ArchiveChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => ArchiveChannelResponse._();
  @$core.override
  ArchiveChannelResponse createEmptyInstance() => ArchiveChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static ArchiveChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ArchiveChannelResponse>(
          ArchiveChannelResponse.$_createMessage);
  static ArchiveChannelResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteChannel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(NoteChannel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteChannel ensureChannel() => $_ensure(0);
}

class GetChannelRequest extends $pb.GeneratedMessage {
  factory GetChannelRequest({
    $core.String? channelId,
  }) {
    final result = GetChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  GetChannelRequest._();

  factory GetChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelRequest()..mergeFromBuffer(data, registry);
  factory GetChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelRequest copyWith(void Function(GetChannelRequest) updates) =>
      super.copyWith((message) => updates(message as GetChannelRequest))
          as GetChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetChannelRequest() / GetChannelRequest.new instead')
  static GetChannelRequest create() => GetChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetChannelRequest._();
  @$core.override
  GetChannelRequest createEmptyInstance() => GetChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static GetChannelRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetChannelRequest>(
          GetChannelRequest.$_createMessage);
  static GetChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class GetChannelResponse extends $pb.GeneratedMessage {
  factory GetChannelResponse({
    NoteChannel? channel,
  }) {
    final result = GetChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  GetChannelResponse._();

  factory GetChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelResponse()..mergeFromBuffer(data, registry);
  factory GetChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetChannelResponse.$_createMessage)
    ..aOM<NoteChannel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: NoteChannel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelResponse copyWith(void Function(GetChannelResponse) updates) =>
      super.copyWith((message) => updates(message as GetChannelResponse))
          as GetChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetChannelResponse() / GetChannelResponse.new instead')
  static GetChannelResponse create() => GetChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetChannelResponse._();
  @$core.override
  GetChannelResponse createEmptyInstance() => GetChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static GetChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelResponse>(
          GetChannelResponse.$_createMessage);
  static GetChannelResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteChannel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(NoteChannel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteChannel ensureChannel() => $_ensure(0);
}

class ListChannelsRequest extends $pb.GeneratedMessage {
  factory ListChannelsRequest({
    ChannelFilter? filter,
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = ListChannelsRequest._();
    if (filter != null) result.filter = filter;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListChannelsRequest._();

  factory ListChannelsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelsRequest()..mergeFromBuffer(data, registry);
  factory ListChannelsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListChannelsRequest.$_createMessage)
    ..aE<ChannelFilter>(1, _omitFieldNames ? '' : 'filter',
        enumValues: ChannelFilter.values)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelsRequest copyWith(void Function(ListChannelsRequest) updates) =>
      super.copyWith((message) => updates(message as ListChannelsRequest))
          as ListChannelsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListChannelsRequest() / ListChannelsRequest.new instead')
  static ListChannelsRequest create() => ListChannelsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListChannelsRequest._();
  @$core.override
  ListChannelsRequest createEmptyInstance() => ListChannelsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelsRequest>(
          ListChannelsRequest.$_createMessage);
  static ListChannelsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ChannelFilter get filter => $_getN(0);
  @$pb.TagNumber(1)
  set filter(ChannelFilter value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearFilter() => $_clearField(1);

  /// Part of the name; empty for all.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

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

class ListChannelsResponse extends $pb.GeneratedMessage {
  factory ListChannelsResponse({
    $core.Iterable<NoteChannel>? channels,
    $0.PageInfo? page,
  }) {
    final result = ListChannelsResponse._();
    if (channels != null) result.channels.addAll(channels);
    if (page != null) result.page = page;
    return result;
  }

  ListChannelsResponse._();

  factory ListChannelsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelsResponse()..mergeFromBuffer(data, registry);
  factory ListChannelsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListChannelsResponse.$_createMessage)
    ..pPM<NoteChannel>(1, _omitFieldNames ? '' : 'channels',
        subBuilder: NoteChannel.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelsResponse copyWith(void Function(ListChannelsResponse) updates) =>
      super.copyWith((message) => updates(message as ListChannelsResponse))
          as ListChannelsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelsResponse() / ListChannelsResponse.new instead')
  static ListChannelsResponse create() => ListChannelsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListChannelsResponse._();
  @$core.override
  ListChannelsResponse createEmptyInstance() => ListChannelsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelsResponse>(
          ListChannelsResponse.$_createMessage);
  static ListChannelsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<NoteChannel> get channels => $_getList(0);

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

class FollowChannelRequest extends $pb.GeneratedMessage {
  factory FollowChannelRequest({
    $core.String? channelId,
  }) {
    final result = FollowChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  FollowChannelRequest._();

  factory FollowChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowChannelRequest()..mergeFromBuffer(data, registry);
  factory FollowChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: FollowChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowChannelRequest copyWith(void Function(FollowChannelRequest) updates) =>
      super.copyWith((message) => updates(message as FollowChannelRequest))
          as FollowChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FollowChannelRequest() / FollowChannelRequest.new instead')
  static FollowChannelRequest create() => FollowChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => FollowChannelRequest._();
  @$core.override
  FollowChannelRequest createEmptyInstance() => FollowChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static FollowChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowChannelRequest>(
          FollowChannelRequest.$_createMessage);
  static FollowChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class FollowChannelResponse extends $pb.GeneratedMessage {
  factory FollowChannelResponse({
    NoteChannel? channel,
  }) {
    final result = FollowChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  FollowChannelResponse._();

  factory FollowChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowChannelResponse()..mergeFromBuffer(data, registry);
  factory FollowChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FollowChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FollowChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: FollowChannelResponse.$_createMessage)
    ..aOM<NoteChannel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: NoteChannel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FollowChannelResponse copyWith(
          void Function(FollowChannelResponse) updates) =>
      super.copyWith((message) => updates(message as FollowChannelResponse))
          as FollowChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use FollowChannelResponse() / FollowChannelResponse.new instead')
  static FollowChannelResponse create() => FollowChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => FollowChannelResponse._();
  @$core.override
  FollowChannelResponse createEmptyInstance() => FollowChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static FollowChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<FollowChannelResponse>(
          FollowChannelResponse.$_createMessage);
  static FollowChannelResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NoteChannel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(NoteChannel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteChannel ensureChannel() => $_ensure(0);
}

class UnfollowChannelRequest extends $pb.GeneratedMessage {
  factory UnfollowChannelRequest({
    $core.String? channelId,
  }) {
    final result = UnfollowChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  UnfollowChannelRequest._();

  factory UnfollowChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowChannelRequest()..mergeFromBuffer(data, registry);
  factory UnfollowChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnfollowChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowChannelRequest copyWith(
          void Function(UnfollowChannelRequest) updates) =>
      super.copyWith((message) => updates(message as UnfollowChannelRequest))
          as UnfollowChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfollowChannelRequest() / UnfollowChannelRequest.new instead')
  static UnfollowChannelRequest create() => UnfollowChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowChannelRequest._();
  @$core.override
  UnfollowChannelRequest createEmptyInstance() => UnfollowChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static UnfollowChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowChannelRequest>(
          UnfollowChannelRequest.$_createMessage);
  static UnfollowChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class UnfollowChannelResponse extends $pb.GeneratedMessage {
  factory UnfollowChannelResponse() => UnfollowChannelResponse._();

  UnfollowChannelResponse._();

  factory UnfollowChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowChannelResponse()..mergeFromBuffer(data, registry);
  factory UnfollowChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnfollowChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnfollowChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnfollowChannelResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnfollowChannelResponse copyWith(
          void Function(UnfollowChannelResponse) updates) =>
      super.copyWith((message) => updates(message as UnfollowChannelResponse))
          as UnfollowChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnfollowChannelResponse() / UnfollowChannelResponse.new instead')
  static UnfollowChannelResponse create() => UnfollowChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnfollowChannelResponse._();
  @$core.override
  UnfollowChannelResponse createEmptyInstance() => UnfollowChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static UnfollowChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnfollowChannelResponse>(
          UnfollowChannelResponse.$_createMessage);
  static UnfollowChannelResponse? _defaultInstance;
}

class AddChannelModeratorRequest extends $pb.GeneratedMessage {
  factory AddChannelModeratorRequest({
    $core.String? channelId,
    $core.String? userId,
  }) {
    final result = AddChannelModeratorRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    return result;
  }

  AddChannelModeratorRequest._();

  factory AddChannelModeratorRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChannelModeratorRequest()..mergeFromBuffer(data, registry);
  factory AddChannelModeratorRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChannelModeratorRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddChannelModeratorRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddChannelModeratorRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChannelModeratorRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChannelModeratorRequest copyWith(
          void Function(AddChannelModeratorRequest) updates) =>
      super.copyWith(
              (message) => updates(message as AddChannelModeratorRequest))
          as AddChannelModeratorRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddChannelModeratorRequest() / AddChannelModeratorRequest.new instead')
  static AddChannelModeratorRequest create() => AddChannelModeratorRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      AddChannelModeratorRequest._();
  @$core.override
  AddChannelModeratorRequest createEmptyInstance() =>
      AddChannelModeratorRequest._();
  @$core.pragma('dart2js:noInline')
  static AddChannelModeratorRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddChannelModeratorRequest>(
          AddChannelModeratorRequest.$_createMessage);
  static AddChannelModeratorRequest? _defaultInstance;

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

class AddChannelModeratorResponse extends $pb.GeneratedMessage {
  factory AddChannelModeratorResponse() => AddChannelModeratorResponse._();

  AddChannelModeratorResponse._();

  factory AddChannelModeratorResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChannelModeratorResponse()..mergeFromBuffer(data, registry);
  factory AddChannelModeratorResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddChannelModeratorResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddChannelModeratorResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddChannelModeratorResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChannelModeratorResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddChannelModeratorResponse copyWith(
          void Function(AddChannelModeratorResponse) updates) =>
      super.copyWith(
              (message) => updates(message as AddChannelModeratorResponse))
          as AddChannelModeratorResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddChannelModeratorResponse() / AddChannelModeratorResponse.new instead')
  static AddChannelModeratorResponse create() =>
      AddChannelModeratorResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      AddChannelModeratorResponse._();
  @$core.override
  AddChannelModeratorResponse createEmptyInstance() =>
      AddChannelModeratorResponse._();
  @$core.pragma('dart2js:noInline')
  static AddChannelModeratorResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddChannelModeratorResponse>(
          AddChannelModeratorResponse.$_createMessage);
  static AddChannelModeratorResponse? _defaultInstance;
}

class RemoveChannelModeratorRequest extends $pb.GeneratedMessage {
  factory RemoveChannelModeratorRequest({
    $core.String? channelId,
    $core.String? userId,
  }) {
    final result = RemoveChannelModeratorRequest._();
    if (channelId != null) result.channelId = channelId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveChannelModeratorRequest._();

  factory RemoveChannelModeratorRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelModeratorRequest()..mergeFromBuffer(data, registry);
  factory RemoveChannelModeratorRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelModeratorRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChannelModeratorRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveChannelModeratorRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelModeratorRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelModeratorRequest copyWith(
          void Function(RemoveChannelModeratorRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveChannelModeratorRequest))
          as RemoveChannelModeratorRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChannelModeratorRequest() / RemoveChannelModeratorRequest.new instead')
  static RemoveChannelModeratorRequest create() =>
      RemoveChannelModeratorRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveChannelModeratorRequest._();
  @$core.override
  RemoveChannelModeratorRequest createEmptyInstance() =>
      RemoveChannelModeratorRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveChannelModeratorRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChannelModeratorRequest>(
          RemoveChannelModeratorRequest.$_createMessage);
  static RemoveChannelModeratorRequest? _defaultInstance;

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

class RemoveChannelModeratorResponse extends $pb.GeneratedMessage {
  factory RemoveChannelModeratorResponse() =>
      RemoveChannelModeratorResponse._();

  RemoveChannelModeratorResponse._();

  factory RemoveChannelModeratorResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelModeratorResponse()..mergeFromBuffer(data, registry);
  factory RemoveChannelModeratorResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelModeratorResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChannelModeratorResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveChannelModeratorResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelModeratorResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelModeratorResponse copyWith(
          void Function(RemoveChannelModeratorResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveChannelModeratorResponse))
          as RemoveChannelModeratorResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChannelModeratorResponse() / RemoveChannelModeratorResponse.new instead')
  static RemoveChannelModeratorResponse create() =>
      RemoveChannelModeratorResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveChannelModeratorResponse._();
  @$core.override
  RemoveChannelModeratorResponse createEmptyInstance() =>
      RemoveChannelModeratorResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveChannelModeratorResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChannelModeratorResponse>(
          RemoveChannelModeratorResponse.$_createMessage);
  static RemoveChannelModeratorResponse? _defaultInstance;
}

class ListChannelModeratorsRequest extends $pb.GeneratedMessage {
  factory ListChannelModeratorsRequest({
    $core.String? channelId,
  }) {
    final result = ListChannelModeratorsRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  ListChannelModeratorsRequest._();

  factory ListChannelModeratorsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelModeratorsRequest()..mergeFromBuffer(data, registry);
  factory ListChannelModeratorsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelModeratorsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelModeratorsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListChannelModeratorsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelModeratorsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelModeratorsRequest copyWith(
          void Function(ListChannelModeratorsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListChannelModeratorsRequest))
          as ListChannelModeratorsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelModeratorsRequest() / ListChannelModeratorsRequest.new instead')
  static ListChannelModeratorsRequest create() =>
      ListChannelModeratorsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelModeratorsRequest._();
  @$core.override
  ListChannelModeratorsRequest createEmptyInstance() =>
      ListChannelModeratorsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelModeratorsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelModeratorsRequest>(
          ListChannelModeratorsRequest.$_createMessage);
  static ListChannelModeratorsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class ListChannelModeratorsResponse extends $pb.GeneratedMessage {
  factory ListChannelModeratorsResponse({
    $core.Iterable<$0.UserSummary>? moderators,
  }) {
    final result = ListChannelModeratorsResponse._();
    if (moderators != null) result.moderators.addAll(moderators);
    return result;
  }

  ListChannelModeratorsResponse._();

  factory ListChannelModeratorsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelModeratorsResponse()..mergeFromBuffer(data, registry);
  factory ListChannelModeratorsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelModeratorsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelModeratorsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListChannelModeratorsResponse.$_createMessage)
    ..pPM<$0.UserSummary>(1, _omitFieldNames ? '' : 'moderators',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelModeratorsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelModeratorsResponse copyWith(
          void Function(ListChannelModeratorsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListChannelModeratorsResponse))
          as ListChannelModeratorsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelModeratorsResponse() / ListChannelModeratorsResponse.new instead')
  static ListChannelModeratorsResponse create() =>
      ListChannelModeratorsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelModeratorsResponse._();
  @$core.override
  ListChannelModeratorsResponse createEmptyInstance() =>
      ListChannelModeratorsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelModeratorsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelModeratorsResponse>(
          ListChannelModeratorsResponse.$_createMessage);
  static ListChannelModeratorsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$0.UserSummary> get moderators => $_getList(0);
}

class PinChannelNoteRequest extends $pb.GeneratedMessage {
  factory PinChannelNoteRequest({
    $core.String? channelId,
    $core.String? noteId,
  }) {
    final result = PinChannelNoteRequest._();
    if (channelId != null) result.channelId = channelId;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  PinChannelNoteRequest._();

  factory PinChannelNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChannelNoteRequest()..mergeFromBuffer(data, registry);
  factory PinChannelNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChannelNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinChannelNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PinChannelNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChannelNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChannelNoteRequest copyWith(
          void Function(PinChannelNoteRequest) updates) =>
      super.copyWith((message) => updates(message as PinChannelNoteRequest))
          as PinChannelNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PinChannelNoteRequest() / PinChannelNoteRequest.new instead')
  static PinChannelNoteRequest create() => PinChannelNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinChannelNoteRequest._();
  @$core.override
  PinChannelNoteRequest createEmptyInstance() => PinChannelNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static PinChannelNoteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinChannelNoteRequest>(
          PinChannelNoteRequest.$_createMessage);
  static PinChannelNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get noteId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteId() => $_clearField(2);
}

class PinChannelNoteResponse extends $pb.GeneratedMessage {
  factory PinChannelNoteResponse() => PinChannelNoteResponse._();

  PinChannelNoteResponse._();

  factory PinChannelNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChannelNoteResponse()..mergeFromBuffer(data, registry);
  factory PinChannelNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinChannelNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinChannelNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PinChannelNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChannelNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinChannelNoteResponse copyWith(
          void Function(PinChannelNoteResponse) updates) =>
      super.copyWith((message) => updates(message as PinChannelNoteResponse))
          as PinChannelNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PinChannelNoteResponse() / PinChannelNoteResponse.new instead')
  static PinChannelNoteResponse create() => PinChannelNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinChannelNoteResponse._();
  @$core.override
  PinChannelNoteResponse createEmptyInstance() => PinChannelNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static PinChannelNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinChannelNoteResponse>(
          PinChannelNoteResponse.$_createMessage);
  static PinChannelNoteResponse? _defaultInstance;
}

class UnpinChannelNoteRequest extends $pb.GeneratedMessage {
  factory UnpinChannelNoteRequest({
    $core.String? channelId,
    $core.String? noteId,
  }) {
    final result = UnpinChannelNoteRequest._();
    if (channelId != null) result.channelId = channelId;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  UnpinChannelNoteRequest._();

  factory UnpinChannelNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChannelNoteRequest()..mergeFromBuffer(data, registry);
  factory UnpinChannelNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChannelNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinChannelNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnpinChannelNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChannelNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChannelNoteRequest copyWith(
          void Function(UnpinChannelNoteRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinChannelNoteRequest))
          as UnpinChannelNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinChannelNoteRequest() / UnpinChannelNoteRequest.new instead')
  static UnpinChannelNoteRequest create() => UnpinChannelNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinChannelNoteRequest._();
  @$core.override
  UnpinChannelNoteRequest createEmptyInstance() => UnpinChannelNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinChannelNoteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinChannelNoteRequest>(
          UnpinChannelNoteRequest.$_createMessage);
  static UnpinChannelNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get noteId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteId() => $_clearField(2);
}

class UnpinChannelNoteResponse extends $pb.GeneratedMessage {
  factory UnpinChannelNoteResponse() => UnpinChannelNoteResponse._();

  UnpinChannelNoteResponse._();

  factory UnpinChannelNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChannelNoteResponse()..mergeFromBuffer(data, registry);
  factory UnpinChannelNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinChannelNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinChannelNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnpinChannelNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChannelNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinChannelNoteResponse copyWith(
          void Function(UnpinChannelNoteResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinChannelNoteResponse))
          as UnpinChannelNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinChannelNoteResponse() / UnpinChannelNoteResponse.new instead')
  static UnpinChannelNoteResponse create() => UnpinChannelNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinChannelNoteResponse._();
  @$core.override
  UnpinChannelNoteResponse createEmptyInstance() =>
      UnpinChannelNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinChannelNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinChannelNoteResponse>(
          UnpinChannelNoteResponse.$_createMessage);
  static UnpinChannelNoteResponse? _defaultInstance;
}

class RemoveChannelNoteRequest extends $pb.GeneratedMessage {
  factory RemoveChannelNoteRequest({
    $core.String? channelId,
    $core.String? noteId,
  }) {
    final result = RemoveChannelNoteRequest._();
    if (channelId != null) result.channelId = channelId;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  RemoveChannelNoteRequest._();

  factory RemoveChannelNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelNoteRequest()..mergeFromBuffer(data, registry);
  factory RemoveChannelNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChannelNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveChannelNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelNoteRequest copyWith(
          void Function(RemoveChannelNoteRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveChannelNoteRequest))
          as RemoveChannelNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChannelNoteRequest() / RemoveChannelNoteRequest.new instead')
  static RemoveChannelNoteRequest create() => RemoveChannelNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveChannelNoteRequest._();
  @$core.override
  RemoveChannelNoteRequest createEmptyInstance() =>
      RemoveChannelNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveChannelNoteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChannelNoteRequest>(
          RemoveChannelNoteRequest.$_createMessage);
  static RemoveChannelNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get noteId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteId() => $_clearField(2);
}

class RemoveChannelNoteResponse extends $pb.GeneratedMessage {
  factory RemoveChannelNoteResponse() => RemoveChannelNoteResponse._();

  RemoveChannelNoteResponse._();

  factory RemoveChannelNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelNoteResponse()..mergeFromBuffer(data, registry);
  factory RemoveChannelNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveChannelNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveChannelNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveChannelNoteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveChannelNoteResponse copyWith(
          void Function(RemoveChannelNoteResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveChannelNoteResponse))
          as RemoveChannelNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveChannelNoteResponse() / RemoveChannelNoteResponse.new instead')
  static RemoveChannelNoteResponse create() => RemoveChannelNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveChannelNoteResponse._();
  @$core.override
  RemoveChannelNoteResponse createEmptyInstance() =>
      RemoveChannelNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveChannelNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveChannelNoteResponse>(
          RemoveChannelNoteResponse.$_createMessage);
  static RemoveChannelNoteResponse? _defaultInstance;
}

class GetChannelTimelineRequest extends $pb.GeneratedMessage {
  factory GetChannelTimelineRequest({
    $core.String? channelId,
    $0.PageRequest? page,
  }) {
    final result = GetChannelTimelineRequest._();
    if (channelId != null) result.channelId = channelId;
    if (page != null) result.page = page;
    return result;
  }

  GetChannelTimelineRequest._();

  factory GetChannelTimelineRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelTimelineRequest()..mergeFromBuffer(data, registry);
  factory GetChannelTimelineRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelTimelineRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelTimelineRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetChannelTimelineRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelTimelineRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelTimelineRequest copyWith(
          void Function(GetChannelTimelineRequest) updates) =>
      super.copyWith((message) => updates(message as GetChannelTimelineRequest))
          as GetChannelTimelineRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelTimelineRequest() / GetChannelTimelineRequest.new instead')
  static GetChannelTimelineRequest create() => GetChannelTimelineRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelTimelineRequest._();
  @$core.override
  GetChannelTimelineRequest createEmptyInstance() =>
      GetChannelTimelineRequest._();
  @$core.pragma('dart2js:noInline')
  static GetChannelTimelineRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelTimelineRequest>(
          GetChannelTimelineRequest.$_createMessage);
  static GetChannelTimelineRequest? _defaultInstance;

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

class GetChannelTimelineResponse extends $pb.GeneratedMessage {
  factory GetChannelTimelineResponse({
    $core.Iterable<TimelineEntry>? entries,
    $0.PageInfo? page,
    $core.Iterable<Note>? pinnedNotes,
  }) {
    final result = GetChannelTimelineResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    if (pinnedNotes != null) result.pinnedNotes.addAll(pinnedNotes);
    return result;
  }

  GetChannelTimelineResponse._();

  factory GetChannelTimelineResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelTimelineResponse()..mergeFromBuffer(data, registry);
  factory GetChannelTimelineResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelTimelineResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelTimelineResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetChannelTimelineResponse.$_createMessage)
    ..pPM<TimelineEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TimelineEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..pPM<Note>(3, _omitFieldNames ? '' : 'pinnedNotes',
        subBuilder: Note.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelTimelineResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelTimelineResponse copyWith(
          void Function(GetChannelTimelineResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetChannelTimelineResponse))
          as GetChannelTimelineResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelTimelineResponse() / GetChannelTimelineResponse.new instead')
  static GetChannelTimelineResponse create() => GetChannelTimelineResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelTimelineResponse._();
  @$core.override
  GetChannelTimelineResponse createEmptyInstance() =>
      GetChannelTimelineResponse._();
  @$core.pragma('dart2js:noInline')
  static GetChannelTimelineResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelTimelineResponse>(
          GetChannelTimelineResponse.$_createMessage);
  static GetChannelTimelineResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TimelineEntry> get entries => $_getList(0);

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

  @$pb.TagNumber(3)
  $pb.PbList<Note> get pinnedNotes => $_getList(2);
}

class Clip extends $pb.GeneratedMessage {
  factory Clip({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? name,
    $core.String? description,
    $core.bool? public,
    $core.int? noteCount,
    $2.Timestamp? createdAt,
    $2.Timestamp? updatedAt,
    $core.bool? containsNote,
  }) {
    final result = Clip._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
    if (noteCount != null) result.noteCount = noteCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (containsNote != null) result.containsNote = containsNote;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Clip.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOB(5, _omitFieldNames ? '' : 'public')
    ..aI(6, _omitFieldNames ? '' : 'noteCount')
    ..aOM<$2.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(8, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'containsNote')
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
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get public => $_getBF(4);
  @$pb.TagNumber(5)
  set public($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPublic() => $_has(4);
  @$pb.TagNumber(5)
  void clearPublic() => $_clearField(5);

  /// Notes in it the caller may see.
  @$pb.TagNumber(6)
  $core.int get noteCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set noteCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNoteCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearNoteCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $2.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($2.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $2.Timestamp ensureCreatedAt() => $_ensure(6);

  @$pb.TagNumber(8)
  $2.Timestamp get updatedAt => $_getN(7);
  @$pb.TagNumber(8)
  set updatedAt($2.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasUpdatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearUpdatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $2.Timestamp ensureUpdatedAt() => $_ensure(7);

  /// The note asked about is in it (ListNoteClips, AddNoteToClip).
  @$pb.TagNumber(9)
  $core.bool get containsNote => $_getBF(8);
  @$pb.TagNumber(9)
  set containsNote($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasContainsNote() => $_has(8);
  @$pb.TagNumber(9)
  void clearContainsNote() => $_clearField(9);
}

class CreateClipRequest extends $pb.GeneratedMessage {
  factory CreateClipRequest({
    $core.String? name,
    $core.String? description,
    $core.bool? public,
  }) {
    final result = CreateClipRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOB(3, _omitFieldNames ? '' : 'public')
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

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get public => $_getBF(2);
  @$pb.TagNumber(3)
  set public($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPublic() => $_has(2);
  @$pb.TagNumber(3)
  void clearPublic() => $_clearField(3);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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

class UpdateClipRequest extends $pb.GeneratedMessage {
  factory UpdateClipRequest({
    $core.String? clipId,
    $core.String? name,
    $core.String? description,
    $core.bool? public,
  }) {
    final result = UpdateClipRequest._();
    if (clipId != null) result.clipId = clipId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (public != null) result.public = public;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOB(4, _omitFieldNames ? '' : 'public')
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
  $core.bool get public => $_getBF(3);
  @$pb.TagNumber(4)
  set public($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPublic() => $_has(3);
  @$pb.TagNumber(4)
  void clearPublic() => $_clearField(4);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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

class ListClipsRequest extends $pb.GeneratedMessage {
  factory ListClipsRequest({
    $core.String? userId,
    $0.PageRequest? page,
    $core.String? noteId,
  }) {
    final result = ListClipsRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  ListClipsRequest._();

  factory ListClipsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsRequest()..mergeFromBuffer(data, registry);
  factory ListClipsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListClipsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListClipsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListClipsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'noteId')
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

  /// Empty = the caller.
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

  /// When set, each clip says whether it holds this note (for the "add to
  /// clip" sheet).
  @$pb.TagNumber(3)
  $core.String get noteId => $_getSZ(2);
  @$pb.TagNumber(3)
  set noteId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNoteId() => $_has(2);
  @$pb.TagNumber(3)
  void clearNoteId() => $_clearField(3);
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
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

class AddNoteToClipRequest extends $pb.GeneratedMessage {
  factory AddNoteToClipRequest({
    $core.String? clipId,
    $core.String? noteId,
  }) {
    final result = AddNoteToClipRequest._();
    if (clipId != null) result.clipId = clipId;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  AddNoteToClipRequest._();

  factory AddNoteToClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddNoteToClipRequest()..mergeFromBuffer(data, registry);
  factory AddNoteToClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddNoteToClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddNoteToClipRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddNoteToClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..aOS(2, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddNoteToClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddNoteToClipRequest copyWith(void Function(AddNoteToClipRequest) updates) =>
      super.copyWith((message) => updates(message as AddNoteToClipRequest))
          as AddNoteToClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddNoteToClipRequest() / AddNoteToClipRequest.new instead')
  static AddNoteToClipRequest create() => AddNoteToClipRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddNoteToClipRequest._();
  @$core.override
  AddNoteToClipRequest createEmptyInstance() => AddNoteToClipRequest._();
  @$core.pragma('dart2js:noInline')
  static AddNoteToClipRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddNoteToClipRequest>(
          AddNoteToClipRequest.$_createMessage);
  static AddNoteToClipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get noteId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteId() => $_clearField(2);
}

class AddNoteToClipResponse extends $pb.GeneratedMessage {
  factory AddNoteToClipResponse({
    Clip? clip,
  }) {
    final result = AddNoteToClipResponse._();
    if (clip != null) result.clip = clip;
    return result;
  }

  AddNoteToClipResponse._();

  factory AddNoteToClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddNoteToClipResponse()..mergeFromBuffer(data, registry);
  factory AddNoteToClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddNoteToClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddNoteToClipResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: AddNoteToClipResponse.$_createMessage)
    ..aOM<Clip>(1, _omitFieldNames ? '' : 'clip',
        subBuilder: Clip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddNoteToClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddNoteToClipResponse copyWith(
          void Function(AddNoteToClipResponse) updates) =>
      super.copyWith((message) => updates(message as AddNoteToClipResponse))
          as AddNoteToClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddNoteToClipResponse() / AddNoteToClipResponse.new instead')
  static AddNoteToClipResponse create() => AddNoteToClipResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddNoteToClipResponse._();
  @$core.override
  AddNoteToClipResponse createEmptyInstance() => AddNoteToClipResponse._();
  @$core.pragma('dart2js:noInline')
  static AddNoteToClipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddNoteToClipResponse>(
          AddNoteToClipResponse.$_createMessage);
  static AddNoteToClipResponse? _defaultInstance;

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

class RemoveNoteFromClipRequest extends $pb.GeneratedMessage {
  factory RemoveNoteFromClipRequest({
    $core.String? clipId,
    $core.String? noteId,
  }) {
    final result = RemoveNoteFromClipRequest._();
    if (clipId != null) result.clipId = clipId;
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  RemoveNoteFromClipRequest._();

  factory RemoveNoteFromClipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNoteFromClipRequest()..mergeFromBuffer(data, registry);
  factory RemoveNoteFromClipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNoteFromClipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveNoteFromClipRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveNoteFromClipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..aOS(2, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNoteFromClipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNoteFromClipRequest copyWith(
          void Function(RemoveNoteFromClipRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveNoteFromClipRequest))
          as RemoveNoteFromClipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveNoteFromClipRequest() / RemoveNoteFromClipRequest.new instead')
  static RemoveNoteFromClipRequest create() => RemoveNoteFromClipRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveNoteFromClipRequest._();
  @$core.override
  RemoveNoteFromClipRequest createEmptyInstance() =>
      RemoveNoteFromClipRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveNoteFromClipRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveNoteFromClipRequest>(
          RemoveNoteFromClipRequest.$_createMessage);
  static RemoveNoteFromClipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get noteId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteId() => $_clearField(2);
}

class RemoveNoteFromClipResponse extends $pb.GeneratedMessage {
  factory RemoveNoteFromClipResponse({
    Clip? clip,
  }) {
    final result = RemoveNoteFromClipResponse._();
    if (clip != null) result.clip = clip;
    return result;
  }

  RemoveNoteFromClipResponse._();

  factory RemoveNoteFromClipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNoteFromClipResponse()..mergeFromBuffer(data, registry);
  factory RemoveNoteFromClipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNoteFromClipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveNoteFromClipResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveNoteFromClipResponse.$_createMessage)
    ..aOM<Clip>(1, _omitFieldNames ? '' : 'clip',
        subBuilder: Clip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNoteFromClipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNoteFromClipResponse copyWith(
          void Function(RemoveNoteFromClipResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveNoteFromClipResponse))
          as RemoveNoteFromClipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveNoteFromClipResponse() / RemoveNoteFromClipResponse.new instead')
  static RemoveNoteFromClipResponse create() => RemoveNoteFromClipResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveNoteFromClipResponse._();
  @$core.override
  RemoveNoteFromClipResponse createEmptyInstance() =>
      RemoveNoteFromClipResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveNoteFromClipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveNoteFromClipResponse>(
          RemoveNoteFromClipResponse.$_createMessage);
  static RemoveNoteFromClipResponse? _defaultInstance;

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

class GetClipNotesRequest extends $pb.GeneratedMessage {
  factory GetClipNotesRequest({
    $core.String? clipId,
    $0.PageRequest? page,
  }) {
    final result = GetClipNotesRequest._();
    if (clipId != null) result.clipId = clipId;
    if (page != null) result.page = page;
    return result;
  }

  GetClipNotesRequest._();

  factory GetClipNotesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipNotesRequest()..mergeFromBuffer(data, registry);
  factory GetClipNotesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipNotesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetClipNotesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetClipNotesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clipId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipNotesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipNotesRequest copyWith(void Function(GetClipNotesRequest) updates) =>
      super.copyWith((message) => updates(message as GetClipNotesRequest))
          as GetClipNotesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetClipNotesRequest() / GetClipNotesRequest.new instead')
  static GetClipNotesRequest create() => GetClipNotesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetClipNotesRequest._();
  @$core.override
  GetClipNotesRequest createEmptyInstance() => GetClipNotesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetClipNotesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetClipNotesRequest>(
          GetClipNotesRequest.$_createMessage);
  static GetClipNotesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clipId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clipId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClipId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClipId() => $_clearField(1);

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

class GetClipNotesResponse extends $pb.GeneratedMessage {
  factory GetClipNotesResponse({
    $core.Iterable<Note>? notes,
    $0.PageInfo? page,
  }) {
    final result = GetClipNotesResponse._();
    if (notes != null) result.notes.addAll(notes);
    if (page != null) result.page = page;
    return result;
  }

  GetClipNotesResponse._();

  factory GetClipNotesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipNotesResponse()..mergeFromBuffer(data, registry);
  factory GetClipNotesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetClipNotesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetClipNotesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetClipNotesResponse.$_createMessage)
    ..pPM<Note>(1, _omitFieldNames ? '' : 'notes',
        subBuilder: Note.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipNotesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetClipNotesResponse copyWith(void Function(GetClipNotesResponse) updates) =>
      super.copyWith((message) => updates(message as GetClipNotesResponse))
          as GetClipNotesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetClipNotesResponse() / GetClipNotesResponse.new instead')
  static GetClipNotesResponse create() => GetClipNotesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetClipNotesResponse._();
  @$core.override
  GetClipNotesResponse createEmptyInstance() => GetClipNotesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetClipNotesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetClipNotesResponse>(
          GetClipNotesResponse.$_createMessage);
  static GetClipNotesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Note> get notes => $_getList(0);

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

class ListNoteClipsRequest extends $pb.GeneratedMessage {
  factory ListNoteClipsRequest({
    $core.String? noteId,
    $0.PageRequest? page,
  }) {
    final result = ListNoteClipsRequest._();
    if (noteId != null) result.noteId = noteId;
    if (page != null) result.page = page;
    return result;
  }

  ListNoteClipsRequest._();

  factory ListNoteClipsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteClipsRequest()..mergeFromBuffer(data, registry);
  factory ListNoteClipsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteClipsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteClipsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteClipsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteClipsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteClipsRequest copyWith(void Function(ListNoteClipsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNoteClipsRequest))
          as ListNoteClipsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteClipsRequest() / ListNoteClipsRequest.new instead')
  static ListNoteClipsRequest create() => ListNoteClipsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteClipsRequest._();
  @$core.override
  ListNoteClipsRequest createEmptyInstance() => ListNoteClipsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNoteClipsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteClipsRequest>(
          ListNoteClipsRequest.$_createMessage);
  static ListNoteClipsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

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

class ListNoteClipsResponse extends $pb.GeneratedMessage {
  factory ListNoteClipsResponse({
    $core.Iterable<Clip>? clips,
    $0.PageInfo? page,
  }) {
    final result = ListNoteClipsResponse._();
    if (clips != null) result.clips.addAll(clips);
    if (page != null) result.page = page;
    return result;
  }

  ListNoteClipsResponse._();

  factory ListNoteClipsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteClipsResponse()..mergeFromBuffer(data, registry);
  factory ListNoteClipsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNoteClipsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNoteClipsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListNoteClipsResponse.$_createMessage)
    ..pPM<Clip>(1, _omitFieldNames ? '' : 'clips',
        subBuilder: Clip.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteClipsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNoteClipsResponse copyWith(
          void Function(ListNoteClipsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNoteClipsResponse))
          as ListNoteClipsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNoteClipsResponse() / ListNoteClipsResponse.new instead')
  static ListNoteClipsResponse create() => ListNoteClipsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNoteClipsResponse._();
  @$core.override
  ListNoteClipsResponse createEmptyInstance() => ListNoteClipsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNoteClipsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNoteClipsResponse>(
          ListNoteClipsResponse.$_createMessage);
  static ListNoteClipsResponse? _defaultInstance;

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

class MutedWord extends $pb.GeneratedMessage {
  factory MutedWord({
    $core.String? text,
    $core.bool? regex,
  }) {
    final result = MutedWord._();
    if (text != null) result.text = text;
    if (regex != null) result.regex = regex;
    return result;
  }

  MutedWord._();

  factory MutedWord.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedWord()..mergeFromBuffer(data, registry);
  factory MutedWord.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedWord()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MutedWord',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: MutedWord.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOB(2, _omitFieldNames ? '' : 'regex')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedWord clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedWord copyWith(void Function(MutedWord) updates) =>
      super.copyWith((message) => updates(message as MutedWord)) as MutedWord;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MutedWord() / MutedWord.new instead')
  static MutedWord create() => MutedWord._();
  static $pb.GeneratedMessage $_createMessage() => MutedWord._();
  @$core.override
  MutedWord createEmptyInstance() => MutedWord._();
  @$core.pragma('dart2js:noInline')
  static MutedWord getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MutedWord>(MutedWord.$_createMessage);
  static MutedWord? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  /// `text` is a regular expression (case-insensitive), not a plain word.
  @$pb.TagNumber(2)
  $core.bool get regex => $_getBF(1);
  @$pb.TagNumber(2)
  set regex($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRegex() => $_has(1);
  @$pb.TagNumber(2)
  void clearRegex() => $_clearField(2);
}

class GetMuteSettingsRequest extends $pb.GeneratedMessage {
  factory GetMuteSettingsRequest() => GetMuteSettingsRequest._();

  GetMuteSettingsRequest._();

  factory GetMuteSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMuteSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetMuteSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMuteSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMuteSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetMuteSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMuteSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMuteSettingsRequest copyWith(
          void Function(GetMuteSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetMuteSettingsRequest))
          as GetMuteSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMuteSettingsRequest() / GetMuteSettingsRequest.new instead')
  static GetMuteSettingsRequest create() => GetMuteSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMuteSettingsRequest._();
  @$core.override
  GetMuteSettingsRequest createEmptyInstance() => GetMuteSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMuteSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMuteSettingsRequest>(
          GetMuteSettingsRequest.$_createMessage);
  static GetMuteSettingsRequest? _defaultInstance;
}

class GetMuteSettingsResponse extends $pb.GeneratedMessage {
  factory GetMuteSettingsResponse({
    $core.Iterable<MutedWord>? words,
    $core.Iterable<$0.UserSummary>? renotesHiddenFrom,
    $core.Iterable<$core.String>? mutedThreadIds,
  }) {
    final result = GetMuteSettingsResponse._();
    if (words != null) result.words.addAll(words);
    if (renotesHiddenFrom != null)
      result.renotesHiddenFrom.addAll(renotesHiddenFrom);
    if (mutedThreadIds != null) result.mutedThreadIds.addAll(mutedThreadIds);
    return result;
  }

  GetMuteSettingsResponse._();

  factory GetMuteSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMuteSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetMuteSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMuteSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMuteSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetMuteSettingsResponse.$_createMessage)
    ..pPM<MutedWord>(1, _omitFieldNames ? '' : 'words',
        subBuilder: MutedWord.$_createMessage)
    ..pPM<$0.UserSummary>(2, _omitFieldNames ? '' : 'renotesHiddenFrom',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPS(3, _omitFieldNames ? '' : 'mutedThreadIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMuteSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMuteSettingsResponse copyWith(
          void Function(GetMuteSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetMuteSettingsResponse))
          as GetMuteSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMuteSettingsResponse() / GetMuteSettingsResponse.new instead')
  static GetMuteSettingsResponse create() => GetMuteSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMuteSettingsResponse._();
  @$core.override
  GetMuteSettingsResponse createEmptyInstance() => GetMuteSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMuteSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMuteSettingsResponse>(
          GetMuteSettingsResponse.$_createMessage);
  static GetMuteSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MutedWord> get words => $_getList(0);

  /// People whose renotes are hidden.
  @$pb.TagNumber(2)
  $pb.PbList<$0.UserSummary> get renotesHiddenFrom => $_getList(1);

  /// Root notes of muted conversations (newest first, at most 100).
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get mutedThreadIds => $_getList(2);
}

class UpdateMutedWordsRequest extends $pb.GeneratedMessage {
  factory UpdateMutedWordsRequest({
    $core.Iterable<MutedWord>? words,
  }) {
    final result = UpdateMutedWordsRequest._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  UpdateMutedWordsRequest._();

  factory UpdateMutedWordsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMutedWordsRequest()..mergeFromBuffer(data, registry);
  factory UpdateMutedWordsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMutedWordsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMutedWordsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateMutedWordsRequest.$_createMessage)
    ..pPM<MutedWord>(1, _omitFieldNames ? '' : 'words',
        subBuilder: MutedWord.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMutedWordsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMutedWordsRequest copyWith(
          void Function(UpdateMutedWordsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateMutedWordsRequest))
          as UpdateMutedWordsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMutedWordsRequest() / UpdateMutedWordsRequest.new instead')
  static UpdateMutedWordsRequest create() => UpdateMutedWordsRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateMutedWordsRequest._();
  @$core.override
  UpdateMutedWordsRequest createEmptyInstance() => UpdateMutedWordsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateMutedWordsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMutedWordsRequest>(
          UpdateMutedWordsRequest.$_createMessage);
  static UpdateMutedWordsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MutedWord> get words => $_getList(0);
}

class UpdateMutedWordsResponse extends $pb.GeneratedMessage {
  factory UpdateMutedWordsResponse({
    $core.Iterable<MutedWord>? words,
  }) {
    final result = UpdateMutedWordsResponse._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  UpdateMutedWordsResponse._();

  factory UpdateMutedWordsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMutedWordsResponse()..mergeFromBuffer(data, registry);
  factory UpdateMutedWordsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMutedWordsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMutedWordsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateMutedWordsResponse.$_createMessage)
    ..pPM<MutedWord>(1, _omitFieldNames ? '' : 'words',
        subBuilder: MutedWord.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMutedWordsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMutedWordsResponse copyWith(
          void Function(UpdateMutedWordsResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateMutedWordsResponse))
          as UpdateMutedWordsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMutedWordsResponse() / UpdateMutedWordsResponse.new instead')
  static UpdateMutedWordsResponse create() => UpdateMutedWordsResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateMutedWordsResponse._();
  @$core.override
  UpdateMutedWordsResponse createEmptyInstance() =>
      UpdateMutedWordsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateMutedWordsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMutedWordsResponse>(
          UpdateMutedWordsResponse.$_createMessage);
  static UpdateMutedWordsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MutedWord> get words => $_getList(0);
}

class MuteThreadRequest extends $pb.GeneratedMessage {
  factory MuteThreadRequest({
    $core.String? noteId,
  }) {
    final result = MuteThreadRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  MuteThreadRequest._();

  factory MuteThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteThreadRequest()..mergeFromBuffer(data, registry);
  factory MuteThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: MuteThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteThreadRequest copyWith(void Function(MuteThreadRequest) updates) =>
      super.copyWith((message) => updates(message as MuteThreadRequest))
          as MuteThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MuteThreadRequest() / MuteThreadRequest.new instead')
  static MuteThreadRequest create() => MuteThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => MuteThreadRequest._();
  @$core.override
  MuteThreadRequest createEmptyInstance() => MuteThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static MuteThreadRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MuteThreadRequest>(
          MuteThreadRequest.$_createMessage);
  static MuteThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class MuteThreadResponse extends $pb.GeneratedMessage {
  factory MuteThreadResponse() => MuteThreadResponse._();

  MuteThreadResponse._();

  factory MuteThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteThreadResponse()..mergeFromBuffer(data, registry);
  factory MuteThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: MuteThreadResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteThreadResponse copyWith(void Function(MuteThreadResponse) updates) =>
      super.copyWith((message) => updates(message as MuteThreadResponse))
          as MuteThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MuteThreadResponse() / MuteThreadResponse.new instead')
  static MuteThreadResponse create() => MuteThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => MuteThreadResponse._();
  @$core.override
  MuteThreadResponse createEmptyInstance() => MuteThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static MuteThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MuteThreadResponse>(
          MuteThreadResponse.$_createMessage);
  static MuteThreadResponse? _defaultInstance;
}

class UnmuteThreadRequest extends $pb.GeneratedMessage {
  factory UnmuteThreadRequest({
    $core.String? noteId,
  }) {
    final result = UnmuteThreadRequest._();
    if (noteId != null) result.noteId = noteId;
    return result;
  }

  UnmuteThreadRequest._();

  factory UnmuteThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteThreadRequest()..mergeFromBuffer(data, registry);
  factory UnmuteThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnmuteThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnmuteThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteThreadRequest copyWith(void Function(UnmuteThreadRequest) updates) =>
      super.copyWith((message) => updates(message as UnmuteThreadRequest))
          as UnmuteThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnmuteThreadRequest() / UnmuteThreadRequest.new instead')
  static UnmuteThreadRequest create() => UnmuteThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnmuteThreadRequest._();
  @$core.override
  UnmuteThreadRequest createEmptyInstance() => UnmuteThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static UnmuteThreadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnmuteThreadRequest>(
          UnmuteThreadRequest.$_createMessage);
  static UnmuteThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);
}

class UnmuteThreadResponse extends $pb.GeneratedMessage {
  factory UnmuteThreadResponse() => UnmuteThreadResponse._();

  UnmuteThreadResponse._();

  factory UnmuteThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteThreadResponse()..mergeFromBuffer(data, registry);
  factory UnmuteThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnmuteThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UnmuteThreadResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteThreadResponse copyWith(void Function(UnmuteThreadResponse) updates) =>
      super.copyWith((message) => updates(message as UnmuteThreadResponse))
          as UnmuteThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnmuteThreadResponse() / UnmuteThreadResponse.new instead')
  static UnmuteThreadResponse create() => UnmuteThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnmuteThreadResponse._();
  @$core.override
  UnmuteThreadResponse createEmptyInstance() => UnmuteThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static UnmuteThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnmuteThreadResponse>(
          UnmuteThreadResponse.$_createMessage);
  static UnmuteThreadResponse? _defaultInstance;
}

class HideRenotesFromRequest extends $pb.GeneratedMessage {
  factory HideRenotesFromRequest({
    $core.String? userId,
  }) {
    final result = HideRenotesFromRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  HideRenotesFromRequest._();

  factory HideRenotesFromRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRenotesFromRequest()..mergeFromBuffer(data, registry);
  factory HideRenotesFromRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRenotesFromRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideRenotesFromRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: HideRenotesFromRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRenotesFromRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRenotesFromRequest copyWith(
          void Function(HideRenotesFromRequest) updates) =>
      super.copyWith((message) => updates(message as HideRenotesFromRequest))
          as HideRenotesFromRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideRenotesFromRequest() / HideRenotesFromRequest.new instead')
  static HideRenotesFromRequest create() => HideRenotesFromRequest._();
  static $pb.GeneratedMessage $_createMessage() => HideRenotesFromRequest._();
  @$core.override
  HideRenotesFromRequest createEmptyInstance() => HideRenotesFromRequest._();
  @$core.pragma('dart2js:noInline')
  static HideRenotesFromRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideRenotesFromRequest>(
          HideRenotesFromRequest.$_createMessage);
  static HideRenotesFromRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class HideRenotesFromResponse extends $pb.GeneratedMessage {
  factory HideRenotesFromResponse() => HideRenotesFromResponse._();

  HideRenotesFromResponse._();

  factory HideRenotesFromResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRenotesFromResponse()..mergeFromBuffer(data, registry);
  factory HideRenotesFromResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideRenotesFromResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideRenotesFromResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: HideRenotesFromResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRenotesFromResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideRenotesFromResponse copyWith(
          void Function(HideRenotesFromResponse) updates) =>
      super.copyWith((message) => updates(message as HideRenotesFromResponse))
          as HideRenotesFromResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideRenotesFromResponse() / HideRenotesFromResponse.new instead')
  static HideRenotesFromResponse create() => HideRenotesFromResponse._();
  static $pb.GeneratedMessage $_createMessage() => HideRenotesFromResponse._();
  @$core.override
  HideRenotesFromResponse createEmptyInstance() => HideRenotesFromResponse._();
  @$core.pragma('dart2js:noInline')
  static HideRenotesFromResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideRenotesFromResponse>(
          HideRenotesFromResponse.$_createMessage);
  static HideRenotesFromResponse? _defaultInstance;
}

class ShowRenotesFromRequest extends $pb.GeneratedMessage {
  factory ShowRenotesFromRequest({
    $core.String? userId,
  }) {
    final result = ShowRenotesFromRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ShowRenotesFromRequest._();

  factory ShowRenotesFromRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShowRenotesFromRequest()..mergeFromBuffer(data, registry);
  factory ShowRenotesFromRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShowRenotesFromRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShowRenotesFromRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ShowRenotesFromRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShowRenotesFromRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShowRenotesFromRequest copyWith(
          void Function(ShowRenotesFromRequest) updates) =>
      super.copyWith((message) => updates(message as ShowRenotesFromRequest))
          as ShowRenotesFromRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ShowRenotesFromRequest() / ShowRenotesFromRequest.new instead')
  static ShowRenotesFromRequest create() => ShowRenotesFromRequest._();
  static $pb.GeneratedMessage $_createMessage() => ShowRenotesFromRequest._();
  @$core.override
  ShowRenotesFromRequest createEmptyInstance() => ShowRenotesFromRequest._();
  @$core.pragma('dart2js:noInline')
  static ShowRenotesFromRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShowRenotesFromRequest>(
          ShowRenotesFromRequest.$_createMessage);
  static ShowRenotesFromRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ShowRenotesFromResponse extends $pb.GeneratedMessage {
  factory ShowRenotesFromResponse() => ShowRenotesFromResponse._();

  ShowRenotesFromResponse._();

  factory ShowRenotesFromResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShowRenotesFromResponse()..mergeFromBuffer(data, registry);
  factory ShowRenotesFromResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShowRenotesFromResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShowRenotesFromResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ShowRenotesFromResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShowRenotesFromResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShowRenotesFromResponse copyWith(
          void Function(ShowRenotesFromResponse) updates) =>
      super.copyWith((message) => updates(message as ShowRenotesFromResponse))
          as ShowRenotesFromResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ShowRenotesFromResponse() / ShowRenotesFromResponse.new instead')
  static ShowRenotesFromResponse create() => ShowRenotesFromResponse._();
  static $pb.GeneratedMessage $_createMessage() => ShowRenotesFromResponse._();
  @$core.override
  ShowRenotesFromResponse createEmptyInstance() => ShowRenotesFromResponse._();
  @$core.pragma('dart2js:noInline')
  static ShowRenotesFromResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShowRenotesFromResponse>(
          ShowRenotesFromResponse.$_createMessage);
  static ShowRenotesFromResponse? _defaultInstance;
}

/// A story (記憶).
class Story extends $pb.GeneratedMessage {
  factory Story({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? title,
    $core.Iterable<StoryItem>? items,
    StoryAudience? audience,
    $2.Timestamp? createdAt,
    $2.Timestamp? expiresAt,
    $core.bool? expired,
    $core.bool? viewed,
    $core.String? myReaction,
    $core.int? viewCount,
    $core.int? reactionCount,
    $core.Iterable<$core.String>? audienceUserIds,
    $core.bool? highlighted,
  }) {
    final result = Story._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (title != null) result.title = title;
    if (items != null) result.items.addAll(items);
    if (audience != null) result.audience = audience;
    if (createdAt != null) result.createdAt = createdAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (expired != null) result.expired = expired;
    if (viewed != null) result.viewed = viewed;
    if (myReaction != null) result.myReaction = myReaction;
    if (viewCount != null) result.viewCount = viewCount;
    if (reactionCount != null) result.reactionCount = reactionCount;
    if (audienceUserIds != null) result.audienceUserIds.addAll(audienceUserIds);
    if (highlighted != null) result.highlighted = highlighted;
    return result;
  }

  Story._();

  factory Story.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Story()..mergeFromBuffer(data, registry);
  factory Story.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Story()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Story',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Story.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..pPM<StoryItem>(4, _omitFieldNames ? '' : 'items',
        subBuilder: StoryItem.$_createMessage)
    ..aE<StoryAudience>(5, _omitFieldNames ? '' : 'audience',
        enumValues: StoryAudience.values)
    ..aOM<$2.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOM<$2.Timestamp>(7, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'expired')
    ..aOB(9, _omitFieldNames ? '' : 'viewed')
    ..aOS(10, _omitFieldNames ? '' : 'myReaction')
    ..aI(11, _omitFieldNames ? '' : 'viewCount')
    ..aI(12, _omitFieldNames ? '' : 'reactionCount')
    ..pPS(13, _omitFieldNames ? '' : 'audienceUserIds')
    ..aOB(14, _omitFieldNames ? '' : 'highlighted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Story clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Story copyWith(void Function(Story) updates) =>
      super.copyWith((message) => updates(message as Story)) as Story;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Story() / Story.new instead')
  static Story create() => Story._();
  static $pb.GeneratedMessage $_createMessage() => Story._();
  @$core.override
  Story createEmptyInstance() => Story._();
  @$core.pragma('dart2js:noInline')
  static Story getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Story>(Story.$_createMessage);
  static Story? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  /// At most 140 characters; may be empty.
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// 1–10 photos or videos, in playing order.
  @$pb.TagNumber(4)
  $pb.PbList<StoryItem> get items => $_getList(3);

  @$pb.TagNumber(5)
  StoryAudience get audience => $_getN(4);
  @$pb.TagNumber(5)
  set audience(StoryAudience value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAudience() => $_has(4);
  @$pb.TagNumber(5)
  void clearAudience() => $_clearField(5);

  @$pb.TagNumber(6)
  $2.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($2.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $2.Timestamp ensureCreatedAt() => $_ensure(5);

  /// When the story leaves the tray (24 hours after posting).
  @$pb.TagNumber(7)
  $2.Timestamp get expiresAt => $_getN(6);
  @$pb.TagNumber(7)
  set expiresAt($2.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasExpiresAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearExpiresAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $2.Timestamp ensureExpiresAt() => $_ensure(6);

  /// The story is past `expires_at`: only its owner sees it, plus friends
  /// through a highlight.
  @$pb.TagNumber(8)
  $core.bool get expired => $_getBF(7);
  @$pb.TagNumber(8)
  set expired($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasExpired() => $_has(7);
  @$pb.TagNumber(8)
  void clearExpired() => $_clearField(8);

  /// The caller watched the story.
  @$pb.TagNumber(9)
  $core.bool get viewed => $_getBF(8);
  @$pb.TagNumber(9)
  set viewed($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasViewed() => $_has(8);
  @$pb.TagNumber(9)
  void clearViewed() => $_clearField(9);

  /// The caller's reaction emoji; empty when none.
  @$pb.TagNumber(10)
  $core.String get myReaction => $_getSZ(9);
  @$pb.TagNumber(10)
  set myReaction($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMyReaction() => $_has(9);
  @$pb.TagNumber(10)
  void clearMyReaction() => $_clearField(10);

  /// The fields below are filled in for the owner only.
  ///
  /// People who watched the story.
  @$pb.TagNumber(11)
  $core.int get viewCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set viewCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasViewCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearViewCount() => $_clearField(11);

  /// People who reacted to it.
  @$pb.TagNumber(12)
  $core.int get reactionCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set reactionCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasReactionCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearReactionCount() => $_clearField(12);

  /// The chosen friends of a CLOSE_FRIENDS story.
  @$pb.TagNumber(13)
  $pb.PbList<$core.String> get audienceUserIds => $_getList(12);

  /// The story is in at least one highlight.
  @$pb.TagNumber(14)
  $core.bool get highlighted => $_getBF(13);
  @$pb.TagNumber(14)
  set highlighted($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasHighlighted() => $_has(13);
  @$pb.TagNumber(14)
  void clearHighlighted() => $_clearField(14);
}

/// One photo or video of a story.
class StoryItem extends $pb.GeneratedMessage {
  factory StoryItem({
    $1.Attachment? media,
    $core.String? caption,
  }) {
    final result = StoryItem._();
    if (media != null) result.media = media;
    if (caption != null) result.caption = caption;
    return result;
  }

  StoryItem._();

  factory StoryItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryItem()..mergeFromBuffer(data, registry);
  factory StoryItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryItem.$_createMessage)
    ..aOM<$1.Attachment>(1, _omitFieldNames ? '' : 'media',
        subBuilder: $1.Attachment.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'caption')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryItem copyWith(void Function(StoryItem) updates) =>
      super.copyWith((message) => updates(message as StoryItem)) as StoryItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryItem() / StoryItem.new instead')
  static StoryItem create() => StoryItem._();
  static $pb.GeneratedMessage $_createMessage() => StoryItem._();
  @$core.override
  StoryItem createEmptyInstance() => StoryItem._();
  @$core.pragma('dart2js:noInline')
  static StoryItem getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StoryItem>(StoryItem.$_createMessage);
  static StoryItem? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Attachment get media => $_getN(0);
  @$pb.TagNumber(1)
  set media($1.Attachment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMedia() => $_has(0);
  @$pb.TagNumber(1)
  void clearMedia() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Attachment ensureMedia() => $_ensure(0);

  /// At most 200 characters; may be empty.
  @$pb.TagNumber(2)
  $core.String get caption => $_getSZ(1);
  @$pb.TagNumber(2)
  set caption($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCaption() => $_has(1);
  @$pb.TagNumber(2)
  void clearCaption() => $_clearField(2);
}

/// The live stories of one person, as shown in the story tray.
class StoryReel extends $pb.GeneratedMessage {
  factory StoryReel({
    $0.UserSummary? user,
    $core.Iterable<Story>? stories,
    $core.bool? hasUnseen,
    $2.Timestamp? latestAt,
  }) {
    final result = StoryReel._();
    if (user != null) result.user = user;
    if (stories != null) result.stories.addAll(stories);
    if (hasUnseen != null) result.hasUnseen = hasUnseen;
    if (latestAt != null) result.latestAt = latestAt;
    return result;
  }

  StoryReel._();

  factory StoryReel.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryReel()..mergeFromBuffer(data, registry);
  factory StoryReel.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryReel()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryReel',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryReel.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPM<Story>(2, _omitFieldNames ? '' : 'stories',
        subBuilder: Story.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'hasUnseen')
    ..aOM<$2.Timestamp>(4, _omitFieldNames ? '' : 'latestAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryReel clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryReel copyWith(void Function(StoryReel) updates) =>
      super.copyWith((message) => updates(message as StoryReel)) as StoryReel;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryReel() / StoryReel.new instead')
  static StoryReel create() => StoryReel._();
  static $pb.GeneratedMessage $_createMessage() => StoryReel._();
  @$core.override
  StoryReel createEmptyInstance() => StoryReel._();
  @$core.pragma('dart2js:noInline')
  static StoryReel getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StoryReel>(StoryReel.$_createMessage);
  static StoryReel? _defaultInstance;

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

  /// Oldest first (the order they play in).
  @$pb.TagNumber(2)
  $pb.PbList<Story> get stories => $_getList(1);

  /// At least one of the stories was not watched by the caller yet.
  @$pb.TagNumber(3)
  $core.bool get hasUnseen => $_getBF(2);
  @$pb.TagNumber(3)
  set hasUnseen($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHasUnseen() => $_has(2);
  @$pb.TagNumber(3)
  void clearHasUnseen() => $_clearField(3);

  /// When the newest story was posted.
  @$pb.TagNumber(4)
  $2.Timestamp get latestAt => $_getN(3);
  @$pb.TagNumber(4)
  set latestAt($2.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLatestAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLatestAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $2.Timestamp ensureLatestAt() => $_ensure(3);
}

/// One entry of a story's viewer list.
class StoryViewer extends $pb.GeneratedMessage {
  factory StoryViewer({
    $0.UserSummary? user,
    $2.Timestamp? viewedAt,
    $core.String? reaction,
  }) {
    final result = StoryViewer._();
    if (user != null) result.user = user;
    if (viewedAt != null) result.viewedAt = viewedAt;
    if (reaction != null) result.reaction = reaction;
    return result;
  }

  StoryViewer._();

  factory StoryViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryViewer()..mergeFromBuffer(data, registry);
  factory StoryViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryViewer.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$2.Timestamp>(2, _omitFieldNames ? '' : 'viewedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'reaction')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryViewer copyWith(void Function(StoryViewer) updates) =>
      super.copyWith((message) => updates(message as StoryViewer))
          as StoryViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryViewer() / StoryViewer.new instead')
  static StoryViewer create() => StoryViewer._();
  static $pb.GeneratedMessage $_createMessage() => StoryViewer._();
  @$core.override
  StoryViewer createEmptyInstance() => StoryViewer._();
  @$core.pragma('dart2js:noInline')
  static StoryViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StoryViewer>(
          StoryViewer.$_createMessage);
  static StoryViewer? _defaultInstance;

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
  $2.Timestamp get viewedAt => $_getN(1);
  @$pb.TagNumber(2)
  set viewedAt($2.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasViewedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.Timestamp ensureViewedAt() => $_ensure(1);

  /// Their reaction emoji; empty when none.
  @$pb.TagNumber(3)
  $core.String get reaction => $_getSZ(2);
  @$pb.TagNumber(3)
  set reaction($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReaction() => $_has(2);
  @$pb.TagNumber(3)
  void clearReaction() => $_clearField(3);
}

/// One day of the archive calendar.
class StoryDay extends $pb.GeneratedMessage {
  factory StoryDay({
    $core.String? date,
    $core.int? storyCount,
    $0.Image? cover,
  }) {
    final result = StoryDay._();
    if (date != null) result.date = date;
    if (storyCount != null) result.storyCount = storyCount;
    if (cover != null) result.cover = cover;
    return result;
  }

  StoryDay._();

  factory StoryDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryDay()..mergeFromBuffer(data, registry);
  factory StoryDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryDay',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'storyCount')
    ..aOM<$0.Image>(3, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryDay copyWith(void Function(StoryDay) updates) =>
      super.copyWith((message) => updates(message as StoryDay)) as StoryDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryDay() / StoryDay.new instead')
  static StoryDay create() => StoryDay._();
  static $pb.GeneratedMessage $_createMessage() => StoryDay._();
  @$core.override
  StoryDay createEmptyInstance() => StoryDay._();
  @$core.pragma('dart2js:noInline')
  static StoryDay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StoryDay>(StoryDay.$_createMessage);
  static StoryDay? _defaultInstance;

  /// Calendar date in the caller's time zone, `YYYY-MM-DD`.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get storyCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set storyCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStoryCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearStoryCount() => $_clearField(2);

  /// Picture of the day: the first photo (or video poster) posted that day.
  @$pb.TagNumber(3)
  $0.Image get cover => $_getN(2);
  @$pb.TagNumber(3)
  set cover($0.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCover() => $_has(2);
  @$pb.TagNumber(3)
  void clearCover() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Image ensureCover() => $_ensure(2);
}

/// A titled group of stories pinned to a profile.
class Highlight extends $pb.GeneratedMessage {
  factory Highlight({
    $core.String? id,
    $core.String? ownerId,
    $core.String? title,
    $0.Image? cover,
    $core.int? storyCount,
    $2.Timestamp? updatedAt,
  }) {
    final result = Highlight._();
    if (id != null) result.id = id;
    if (ownerId != null) result.ownerId = ownerId;
    if (title != null) result.title = title;
    if (cover != null) result.cover = cover;
    if (storyCount != null) result.storyCount = storyCount;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  Highlight._();

  factory Highlight.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Highlight()..mergeFromBuffer(data, registry);
  factory Highlight.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Highlight()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Highlight',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: Highlight.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'ownerId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'storyCount')
    ..aOM<$2.Timestamp>(6, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Highlight clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Highlight copyWith(void Function(Highlight) updates) =>
      super.copyWith((message) => updates(message as Highlight)) as Highlight;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Highlight() / Highlight.new instead')
  static Highlight create() => Highlight._();
  static $pb.GeneratedMessage $_createMessage() => Highlight._();
  @$core.override
  Highlight createEmptyInstance() => Highlight._();
  @$core.pragma('dart2js:noInline')
  static Highlight getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Highlight>(Highlight.$_createMessage);
  static Highlight? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get ownerId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ownerId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnerId() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnerId() => $_clearField(2);

  /// 1–30 characters.
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// First photo (or video poster) of the first story the caller may see.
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

  /// Stories in the highlight that the caller may see.
  @$pb.TagNumber(5)
  $core.int get storyCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set storyCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStoryCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearStoryCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $2.Timestamp get updatedAt => $_getN(5);
  @$pb.TagNumber(6)
  set updatedAt($2.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasUpdatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearUpdatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $2.Timestamp ensureUpdatedAt() => $_ensure(5);
}

class StoryItemInput extends $pb.GeneratedMessage {
  factory StoryItemInput({
    $core.String? assetId,
    $core.String? caption,
  }) {
    final result = StoryItemInput._();
    if (assetId != null) result.assetId = assetId;
    if (caption != null) result.caption = caption;
    return result;
  }

  StoryItemInput._();

  factory StoryItemInput.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryItemInput()..mergeFromBuffer(data, registry);
  factory StoryItemInput.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryItemInput()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryItemInput',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryItemInput.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'caption')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryItemInput clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryItemInput copyWith(void Function(StoryItemInput) updates) =>
      super.copyWith((message) => updates(message as StoryItemInput))
          as StoryItemInput;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryItemInput() / StoryItemInput.new instead')
  static StoryItemInput create() => StoryItemInput._();
  static $pb.GeneratedMessage $_createMessage() => StoryItemInput._();
  @$core.override
  StoryItemInput createEmptyInstance() => StoryItemInput._();
  @$core.pragma('dart2js:noInline')
  static StoryItemInput getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StoryItemInput>(
          StoryItemInput.$_createMessage);
  static StoryItemInput? _defaultInstance;

  /// An upload made for stories (purpose STORY): an image or a video.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get caption => $_getSZ(1);
  @$pb.TagNumber(2)
  set caption($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCaption() => $_has(1);
  @$pb.TagNumber(2)
  void clearCaption() => $_clearField(2);
}

class CreateStoryRequest extends $pb.GeneratedMessage {
  factory CreateStoryRequest({
    $core.String? title,
    $core.Iterable<StoryItemInput>? items,
    StoryAudience? audience,
    $core.Iterable<$core.String>? audienceUserIds,
    $core.String? idempotencyKey,
  }) {
    final result = CreateStoryRequest._();
    if (title != null) result.title = title;
    if (items != null) result.items.addAll(items);
    if (audience != null) result.audience = audience;
    if (audienceUserIds != null) result.audienceUserIds.addAll(audienceUserIds);
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  CreateStoryRequest._();

  factory CreateStoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStoryRequest()..mergeFromBuffer(data, registry);
  factory CreateStoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateStoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..pPM<StoryItemInput>(2, _omitFieldNames ? '' : 'items',
        subBuilder: StoryItemInput.$_createMessage)
    ..aE<StoryAudience>(3, _omitFieldNames ? '' : 'audience',
        enumValues: StoryAudience.values)
    ..pPS(4, _omitFieldNames ? '' : 'audienceUserIds')
    ..aOS(5, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStoryRequest copyWith(void Function(CreateStoryRequest) updates) =>
      super.copyWith((message) => updates(message as CreateStoryRequest))
          as CreateStoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateStoryRequest() / CreateStoryRequest.new instead')
  static CreateStoryRequest create() => CreateStoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateStoryRequest._();
  @$core.override
  CreateStoryRequest createEmptyInstance() => CreateStoryRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateStoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStoryRequest>(
          CreateStoryRequest.$_createMessage);
  static CreateStoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<StoryItemInput> get items => $_getList(1);

  @$pb.TagNumber(3)
  StoryAudience get audience => $_getN(2);
  @$pb.TagNumber(3)
  set audience(StoryAudience value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAudience() => $_has(2);
  @$pb.TagNumber(3)
  void clearAudience() => $_clearField(3);

  /// For CLOSE_FRIENDS: the friends who may see the story (1–150, all of
  /// them friends of the caller). Ignored otherwise.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get audienceUserIds => $_getList(3);

  /// Optional client-generated key (at most 64 characters): posting again
  /// with the same key within 10 minutes returns the first story
  /// (REQUEST_IN_PROGRESS while the first request is still running).
  @$pb.TagNumber(5)
  $core.String get idempotencyKey => $_getSZ(4);
  @$pb.TagNumber(5)
  set idempotencyKey($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIdempotencyKey() => $_has(4);
  @$pb.TagNumber(5)
  void clearIdempotencyKey() => $_clearField(5);
}

class CreateStoryResponse extends $pb.GeneratedMessage {
  factory CreateStoryResponse({
    Story? story,
  }) {
    final result = CreateStoryResponse._();
    if (story != null) result.story = story;
    return result;
  }

  CreateStoryResponse._();

  factory CreateStoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStoryResponse()..mergeFromBuffer(data, registry);
  factory CreateStoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateStoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateStoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateStoryResponse.$_createMessage)
    ..aOM<Story>(1, _omitFieldNames ? '' : 'story',
        subBuilder: Story.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateStoryResponse copyWith(void Function(CreateStoryResponse) updates) =>
      super.copyWith((message) => updates(message as CreateStoryResponse))
          as CreateStoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateStoryResponse() / CreateStoryResponse.new instead')
  static CreateStoryResponse create() => CreateStoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateStoryResponse._();
  @$core.override
  CreateStoryResponse createEmptyInstance() => CreateStoryResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateStoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateStoryResponse>(
          CreateStoryResponse.$_createMessage);
  static CreateStoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Story get story => $_getN(0);
  @$pb.TagNumber(1)
  set story(Story value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStory() => $_has(0);
  @$pb.TagNumber(1)
  void clearStory() => $_clearField(1);
  @$pb.TagNumber(1)
  Story ensureStory() => $_ensure(0);
}

class DeleteStoryRequest extends $pb.GeneratedMessage {
  factory DeleteStoryRequest({
    $core.String? storyId,
  }) {
    final result = DeleteStoryRequest._();
    if (storyId != null) result.storyId = storyId;
    return result;
  }

  DeleteStoryRequest._();

  factory DeleteStoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStoryRequest()..mergeFromBuffer(data, registry);
  factory DeleteStoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteStoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStoryRequest copyWith(void Function(DeleteStoryRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteStoryRequest))
          as DeleteStoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteStoryRequest() / DeleteStoryRequest.new instead')
  static DeleteStoryRequest create() => DeleteStoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteStoryRequest._();
  @$core.override
  DeleteStoryRequest createEmptyInstance() => DeleteStoryRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteStoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStoryRequest>(
          DeleteStoryRequest.$_createMessage);
  static DeleteStoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);
}

class DeleteStoryResponse extends $pb.GeneratedMessage {
  factory DeleteStoryResponse() => DeleteStoryResponse._();

  DeleteStoryResponse._();

  factory DeleteStoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStoryResponse()..mergeFromBuffer(data, registry);
  factory DeleteStoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteStoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteStoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteStoryResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteStoryResponse copyWith(void Function(DeleteStoryResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteStoryResponse))
          as DeleteStoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteStoryResponse() / DeleteStoryResponse.new instead')
  static DeleteStoryResponse create() => DeleteStoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteStoryResponse._();
  @$core.override
  DeleteStoryResponse createEmptyInstance() => DeleteStoryResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteStoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteStoryResponse>(
          DeleteStoryResponse.$_createMessage);
  static DeleteStoryResponse? _defaultInstance;
}

class GetStoryRequest extends $pb.GeneratedMessage {
  factory GetStoryRequest({
    $core.String? storyId,
  }) {
    final result = GetStoryRequest._();
    if (storyId != null) result.storyId = storyId;
    return result;
  }

  GetStoryRequest._();

  factory GetStoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryRequest()..mergeFromBuffer(data, registry);
  factory GetStoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryRequest copyWith(void Function(GetStoryRequest) updates) =>
      super.copyWith((message) => updates(message as GetStoryRequest))
          as GetStoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStoryRequest() / GetStoryRequest.new instead')
  static GetStoryRequest create() => GetStoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryRequest._();
  @$core.override
  GetStoryRequest createEmptyInstance() => GetStoryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStoryRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStoryRequest>(
          GetStoryRequest.$_createMessage);
  static GetStoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);
}

class GetStoryResponse extends $pb.GeneratedMessage {
  factory GetStoryResponse({
    Story? story,
  }) {
    final result = GetStoryResponse._();
    if (story != null) result.story = story;
    return result;
  }

  GetStoryResponse._();

  factory GetStoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryResponse()..mergeFromBuffer(data, registry);
  factory GetStoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryResponse.$_createMessage)
    ..aOM<Story>(1, _omitFieldNames ? '' : 'story',
        subBuilder: Story.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryResponse copyWith(void Function(GetStoryResponse) updates) =>
      super.copyWith((message) => updates(message as GetStoryResponse))
          as GetStoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStoryResponse() / GetStoryResponse.new instead')
  static GetStoryResponse create() => GetStoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryResponse._();
  @$core.override
  GetStoryResponse createEmptyInstance() => GetStoryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStoryResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStoryResponse>(
          GetStoryResponse.$_createMessage);
  static GetStoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Story get story => $_getN(0);
  @$pb.TagNumber(1)
  set story(Story value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStory() => $_has(0);
  @$pb.TagNumber(1)
  void clearStory() => $_clearField(1);
  @$pb.TagNumber(1)
  Story ensureStory() => $_ensure(0);
}

class GetStoryTrayRequest extends $pb.GeneratedMessage {
  factory GetStoryTrayRequest() => GetStoryTrayRequest._();

  GetStoryTrayRequest._();

  factory GetStoryTrayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryTrayRequest()..mergeFromBuffer(data, registry);
  factory GetStoryTrayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryTrayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryTrayRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryTrayRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryTrayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryTrayRequest copyWith(void Function(GetStoryTrayRequest) updates) =>
      super.copyWith((message) => updates(message as GetStoryTrayRequest))
          as GetStoryTrayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetStoryTrayRequest() / GetStoryTrayRequest.new instead')
  static GetStoryTrayRequest create() => GetStoryTrayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryTrayRequest._();
  @$core.override
  GetStoryTrayRequest createEmptyInstance() => GetStoryTrayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStoryTrayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoryTrayRequest>(
          GetStoryTrayRequest.$_createMessage);
  static GetStoryTrayRequest? _defaultInstance;
}

class GetStoryTrayResponse extends $pb.GeneratedMessage {
  factory GetStoryTrayResponse({
    $core.Iterable<StoryReel>? reels,
  }) {
    final result = GetStoryTrayResponse._();
    if (reels != null) result.reels.addAll(reels);
    return result;
  }

  GetStoryTrayResponse._();

  factory GetStoryTrayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryTrayResponse()..mergeFromBuffer(data, registry);
  factory GetStoryTrayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryTrayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryTrayResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryTrayResponse.$_createMessage)
    ..pPM<StoryReel>(1, _omitFieldNames ? '' : 'reels',
        subBuilder: StoryReel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryTrayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryTrayResponse copyWith(void Function(GetStoryTrayResponse) updates) =>
      super.copyWith((message) => updates(message as GetStoryTrayResponse))
          as GetStoryTrayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStoryTrayResponse() / GetStoryTrayResponse.new instead')
  static GetStoryTrayResponse create() => GetStoryTrayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryTrayResponse._();
  @$core.override
  GetStoryTrayResponse createEmptyInstance() => GetStoryTrayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStoryTrayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoryTrayResponse>(
          GetStoryTrayResponse.$_createMessage);
  static GetStoryTrayResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StoryReel> get reels => $_getList(0);
}

class ListUserStoriesRequest extends $pb.GeneratedMessage {
  factory ListUserStoriesRequest({
    $core.String? userId,
  }) {
    final result = ListUserStoriesRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListUserStoriesRequest._();

  factory ListUserStoriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserStoriesRequest()..mergeFromBuffer(data, registry);
  factory ListUserStoriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserStoriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserStoriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListUserStoriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserStoriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserStoriesRequest copyWith(
          void Function(ListUserStoriesRequest) updates) =>
      super.copyWith((message) => updates(message as ListUserStoriesRequest))
          as ListUserStoriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserStoriesRequest() / ListUserStoriesRequest.new instead')
  static ListUserStoriesRequest create() => ListUserStoriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListUserStoriesRequest._();
  @$core.override
  ListUserStoriesRequest createEmptyInstance() => ListUserStoriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserStoriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserStoriesRequest>(
          ListUserStoriesRequest.$_createMessage);
  static ListUserStoriesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListUserStoriesResponse extends $pb.GeneratedMessage {
  factory ListUserStoriesResponse({
    $core.Iterable<Story>? stories,
  }) {
    final result = ListUserStoriesResponse._();
    if (stories != null) result.stories.addAll(stories);
    return result;
  }

  ListUserStoriesResponse._();

  factory ListUserStoriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserStoriesResponse()..mergeFromBuffer(data, registry);
  factory ListUserStoriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserStoriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserStoriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListUserStoriesResponse.$_createMessage)
    ..pPM<Story>(1, _omitFieldNames ? '' : 'stories',
        subBuilder: Story.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserStoriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserStoriesResponse copyWith(
          void Function(ListUserStoriesResponse) updates) =>
      super.copyWith((message) => updates(message as ListUserStoriesResponse))
          as ListUserStoriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserStoriesResponse() / ListUserStoriesResponse.new instead')
  static ListUserStoriesResponse create() => ListUserStoriesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListUserStoriesResponse._();
  @$core.override
  ListUserStoriesResponse createEmptyInstance() => ListUserStoriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserStoriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserStoriesResponse>(
          ListUserStoriesResponse.$_createMessage);
  static ListUserStoriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Story> get stories => $_getList(0);
}

class MarkStoryViewedRequest extends $pb.GeneratedMessage {
  factory MarkStoryViewedRequest({
    $core.String? storyId,
  }) {
    final result = MarkStoryViewedRequest._();
    if (storyId != null) result.storyId = storyId;
    return result;
  }

  MarkStoryViewedRequest._();

  factory MarkStoryViewedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkStoryViewedRequest()..mergeFromBuffer(data, registry);
  factory MarkStoryViewedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkStoryViewedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkStoryViewedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: MarkStoryViewedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkStoryViewedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkStoryViewedRequest copyWith(
          void Function(MarkStoryViewedRequest) updates) =>
      super.copyWith((message) => updates(message as MarkStoryViewedRequest))
          as MarkStoryViewedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkStoryViewedRequest() / MarkStoryViewedRequest.new instead')
  static MarkStoryViewedRequest create() => MarkStoryViewedRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkStoryViewedRequest._();
  @$core.override
  MarkStoryViewedRequest createEmptyInstance() => MarkStoryViewedRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkStoryViewedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkStoryViewedRequest>(
          MarkStoryViewedRequest.$_createMessage);
  static MarkStoryViewedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);
}

class MarkStoryViewedResponse extends $pb.GeneratedMessage {
  factory MarkStoryViewedResponse() => MarkStoryViewedResponse._();

  MarkStoryViewedResponse._();

  factory MarkStoryViewedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkStoryViewedResponse()..mergeFromBuffer(data, registry);
  factory MarkStoryViewedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkStoryViewedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkStoryViewedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: MarkStoryViewedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkStoryViewedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkStoryViewedResponse copyWith(
          void Function(MarkStoryViewedResponse) updates) =>
      super.copyWith((message) => updates(message as MarkStoryViewedResponse))
          as MarkStoryViewedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkStoryViewedResponse() / MarkStoryViewedResponse.new instead')
  static MarkStoryViewedResponse create() => MarkStoryViewedResponse._();
  static $pb.GeneratedMessage $_createMessage() => MarkStoryViewedResponse._();
  @$core.override
  MarkStoryViewedResponse createEmptyInstance() => MarkStoryViewedResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkStoryViewedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkStoryViewedResponse>(
          MarkStoryViewedResponse.$_createMessage);
  static MarkStoryViewedResponse? _defaultInstance;
}

class ListStoryViewersRequest extends $pb.GeneratedMessage {
  factory ListStoryViewersRequest({
    $core.String? storyId,
    $0.PageRequest? page,
  }) {
    final result = ListStoryViewersRequest._();
    if (storyId != null) result.storyId = storyId;
    if (page != null) result.page = page;
    return result;
  }

  ListStoryViewersRequest._();

  factory ListStoryViewersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStoryViewersRequest()..mergeFromBuffer(data, registry);
  factory ListStoryViewersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStoryViewersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStoryViewersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListStoryViewersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStoryViewersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStoryViewersRequest copyWith(
          void Function(ListStoryViewersRequest) updates) =>
      super.copyWith((message) => updates(message as ListStoryViewersRequest))
          as ListStoryViewersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStoryViewersRequest() / ListStoryViewersRequest.new instead')
  static ListStoryViewersRequest create() => ListStoryViewersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStoryViewersRequest._();
  @$core.override
  ListStoryViewersRequest createEmptyInstance() => ListStoryViewersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStoryViewersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStoryViewersRequest>(
          ListStoryViewersRequest.$_createMessage);
  static ListStoryViewersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);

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

class ListStoryViewersResponse extends $pb.GeneratedMessage {
  factory ListStoryViewersResponse({
    $core.Iterable<StoryViewer>? viewers,
    $0.PageInfo? page,
    $core.int? viewCount,
    $core.int? reactionCount,
  }) {
    final result = ListStoryViewersResponse._();
    if (viewers != null) result.viewers.addAll(viewers);
    if (page != null) result.page = page;
    if (viewCount != null) result.viewCount = viewCount;
    if (reactionCount != null) result.reactionCount = reactionCount;
    return result;
  }

  ListStoryViewersResponse._();

  factory ListStoryViewersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStoryViewersResponse()..mergeFromBuffer(data, registry);
  factory ListStoryViewersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStoryViewersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStoryViewersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListStoryViewersResponse.$_createMessage)
    ..pPM<StoryViewer>(1, _omitFieldNames ? '' : 'viewers',
        subBuilder: StoryViewer.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'viewCount')
    ..aI(4, _omitFieldNames ? '' : 'reactionCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStoryViewersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStoryViewersResponse copyWith(
          void Function(ListStoryViewersResponse) updates) =>
      super.copyWith((message) => updates(message as ListStoryViewersResponse))
          as ListStoryViewersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStoryViewersResponse() / ListStoryViewersResponse.new instead')
  static ListStoryViewersResponse create() => ListStoryViewersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStoryViewersResponse._();
  @$core.override
  ListStoryViewersResponse createEmptyInstance() =>
      ListStoryViewersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStoryViewersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStoryViewersResponse>(
          ListStoryViewersResponse.$_createMessage);
  static ListStoryViewersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<StoryViewer> get viewers => $_getList(0);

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

  @$pb.TagNumber(3)
  $core.int get viewCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set viewCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get reactionCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set reactionCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReactionCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearReactionCount() => $_clearField(4);
}

class ReactToStoryRequest extends $pb.GeneratedMessage {
  factory ReactToStoryRequest({
    $core.String? storyId,
    $core.String? emoji,
  }) {
    final result = ReactToStoryRequest._();
    if (storyId != null) result.storyId = storyId;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  ReactToStoryRequest._();

  factory ReactToStoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactToStoryRequest()..mergeFromBuffer(data, registry);
  factory ReactToStoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactToStoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactToStoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ReactToStoryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactToStoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactToStoryRequest copyWith(void Function(ReactToStoryRequest) updates) =>
      super.copyWith((message) => updates(message as ReactToStoryRequest))
          as ReactToStoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ReactToStoryRequest() / ReactToStoryRequest.new instead')
  static ReactToStoryRequest create() => ReactToStoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReactToStoryRequest._();
  @$core.override
  ReactToStoryRequest createEmptyInstance() => ReactToStoryRequest._();
  @$core.pragma('dart2js:noInline')
  static ReactToStoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReactToStoryRequest>(
          ReactToStoryRequest.$_createMessage);
  static ReactToStoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);

  /// Exactly one emoji.
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);
}

class ReactToStoryResponse extends $pb.GeneratedMessage {
  factory ReactToStoryResponse() => ReactToStoryResponse._();

  ReactToStoryResponse._();

  factory ReactToStoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactToStoryResponse()..mergeFromBuffer(data, registry);
  factory ReactToStoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactToStoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactToStoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ReactToStoryResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactToStoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactToStoryResponse copyWith(void Function(ReactToStoryResponse) updates) =>
      super.copyWith((message) => updates(message as ReactToStoryResponse))
          as ReactToStoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReactToStoryResponse() / ReactToStoryResponse.new instead')
  static ReactToStoryResponse create() => ReactToStoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReactToStoryResponse._();
  @$core.override
  ReactToStoryResponse createEmptyInstance() => ReactToStoryResponse._();
  @$core.pragma('dart2js:noInline')
  static ReactToStoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReactToStoryResponse>(
          ReactToStoryResponse.$_createMessage);
  static ReactToStoryResponse? _defaultInstance;
}

class RemoveStoryReactionRequest extends $pb.GeneratedMessage {
  factory RemoveStoryReactionRequest({
    $core.String? storyId,
  }) {
    final result = RemoveStoryReactionRequest._();
    if (storyId != null) result.storyId = storyId;
    return result;
  }

  RemoveStoryReactionRequest._();

  factory RemoveStoryReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStoryReactionRequest()..mergeFromBuffer(data, registry);
  factory RemoveStoryReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStoryReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStoryReactionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveStoryReactionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStoryReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStoryReactionRequest copyWith(
          void Function(RemoveStoryReactionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveStoryReactionRequest))
          as RemoveStoryReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveStoryReactionRequest() / RemoveStoryReactionRequest.new instead')
  static RemoveStoryReactionRequest create() => RemoveStoryReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveStoryReactionRequest._();
  @$core.override
  RemoveStoryReactionRequest createEmptyInstance() =>
      RemoveStoryReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveStoryReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStoryReactionRequest>(
          RemoveStoryReactionRequest.$_createMessage);
  static RemoveStoryReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);
}

class RemoveStoryReactionResponse extends $pb.GeneratedMessage {
  factory RemoveStoryReactionResponse() => RemoveStoryReactionResponse._();

  RemoveStoryReactionResponse._();

  factory RemoveStoryReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStoryReactionResponse()..mergeFromBuffer(data, registry);
  factory RemoveStoryReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveStoryReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveStoryReactionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: RemoveStoryReactionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStoryReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveStoryReactionResponse copyWith(
          void Function(RemoveStoryReactionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveStoryReactionResponse))
          as RemoveStoryReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveStoryReactionResponse() / RemoveStoryReactionResponse.new instead')
  static RemoveStoryReactionResponse create() =>
      RemoveStoryReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveStoryReactionResponse._();
  @$core.override
  RemoveStoryReactionResponse createEmptyInstance() =>
      RemoveStoryReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveStoryReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveStoryReactionResponse>(
          RemoveStoryReactionResponse.$_createMessage);
  static RemoveStoryReactionResponse? _defaultInstance;
}

class GetStoryCalendarRequest extends $pb.GeneratedMessage {
  factory GetStoryCalendarRequest({
    $core.int? year,
    $core.int? month,
  }) {
    final result = GetStoryCalendarRequest._();
    if (year != null) result.year = year;
    if (month != null) result.month = month;
    return result;
  }

  GetStoryCalendarRequest._();

  factory GetStoryCalendarRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryCalendarRequest()..mergeFromBuffer(data, registry);
  factory GetStoryCalendarRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryCalendarRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryCalendarRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryCalendarRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'year')
    ..aI(2, _omitFieldNames ? '' : 'month')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryCalendarRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryCalendarRequest copyWith(
          void Function(GetStoryCalendarRequest) updates) =>
      super.copyWith((message) => updates(message as GetStoryCalendarRequest))
          as GetStoryCalendarRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStoryCalendarRequest() / GetStoryCalendarRequest.new instead')
  static GetStoryCalendarRequest create() => GetStoryCalendarRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryCalendarRequest._();
  @$core.override
  GetStoryCalendarRequest createEmptyInstance() => GetStoryCalendarRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStoryCalendarRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoryCalendarRequest>(
          GetStoryCalendarRequest.$_createMessage);
  static GetStoryCalendarRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get year => $_getIZ(0);
  @$pb.TagNumber(1)
  set year($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasYear() => $_has(0);
  @$pb.TagNumber(1)
  void clearYear() => $_clearField(1);

  /// 1–12.
  @$pb.TagNumber(2)
  $core.int get month => $_getIZ(1);
  @$pb.TagNumber(2)
  set month($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMonth() => $_has(1);
  @$pb.TagNumber(2)
  void clearMonth() => $_clearField(2);
}

class GetStoryCalendarResponse extends $pb.GeneratedMessage {
  factory GetStoryCalendarResponse({
    $core.Iterable<StoryDay>? days,
  }) {
    final result = GetStoryCalendarResponse._();
    if (days != null) result.days.addAll(days);
    return result;
  }

  GetStoryCalendarResponse._();

  factory GetStoryCalendarResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryCalendarResponse()..mergeFromBuffer(data, registry);
  factory GetStoryCalendarResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStoryCalendarResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStoryCalendarResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetStoryCalendarResponse.$_createMessage)
    ..pPM<StoryDay>(1, _omitFieldNames ? '' : 'days',
        subBuilder: StoryDay.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryCalendarResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStoryCalendarResponse copyWith(
          void Function(GetStoryCalendarResponse) updates) =>
      super.copyWith((message) => updates(message as GetStoryCalendarResponse))
          as GetStoryCalendarResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetStoryCalendarResponse() / GetStoryCalendarResponse.new instead')
  static GetStoryCalendarResponse create() => GetStoryCalendarResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStoryCalendarResponse._();
  @$core.override
  GetStoryCalendarResponse createEmptyInstance() =>
      GetStoryCalendarResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStoryCalendarResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetStoryCalendarResponse>(
          GetStoryCalendarResponse.$_createMessage);
  static GetStoryCalendarResponse? _defaultInstance;

  /// Days with at least one story, in ascending order.
  @$pb.TagNumber(1)
  $pb.PbList<StoryDay> get days => $_getList(0);
}

class ListArchivedStoriesRequest extends $pb.GeneratedMessage {
  factory ListArchivedStoriesRequest({
    $0.PageRequest? page,
    $core.String? date,
  }) {
    final result = ListArchivedStoriesRequest._();
    if (page != null) result.page = page;
    if (date != null) result.date = date;
    return result;
  }

  ListArchivedStoriesRequest._();

  factory ListArchivedStoriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListArchivedStoriesRequest()..mergeFromBuffer(data, registry);
  factory ListArchivedStoriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListArchivedStoriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListArchivedStoriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListArchivedStoriesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'date')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListArchivedStoriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListArchivedStoriesRequest copyWith(
          void Function(ListArchivedStoriesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListArchivedStoriesRequest))
          as ListArchivedStoriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListArchivedStoriesRequest() / ListArchivedStoriesRequest.new instead')
  static ListArchivedStoriesRequest create() => ListArchivedStoriesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListArchivedStoriesRequest._();
  @$core.override
  ListArchivedStoriesRequest createEmptyInstance() =>
      ListArchivedStoriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListArchivedStoriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListArchivedStoriesRequest>(
          ListArchivedStoriesRequest.$_createMessage);
  static ListArchivedStoriesRequest? _defaultInstance;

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

  /// Only stories posted on this day (`YYYY-MM-DD`, the caller's time zone).
  /// Empty = all of them.
  @$pb.TagNumber(2)
  $core.String get date => $_getSZ(1);
  @$pb.TagNumber(2)
  set date($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDate() => $_clearField(2);
}

class ListArchivedStoriesResponse extends $pb.GeneratedMessage {
  factory ListArchivedStoriesResponse({
    $core.Iterable<Story>? stories,
    $0.PageInfo? page,
  }) {
    final result = ListArchivedStoriesResponse._();
    if (stories != null) result.stories.addAll(stories);
    if (page != null) result.page = page;
    return result;
  }

  ListArchivedStoriesResponse._();

  factory ListArchivedStoriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListArchivedStoriesResponse()..mergeFromBuffer(data, registry);
  factory ListArchivedStoriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListArchivedStoriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListArchivedStoriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListArchivedStoriesResponse.$_createMessage)
    ..pPM<Story>(1, _omitFieldNames ? '' : 'stories',
        subBuilder: Story.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListArchivedStoriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListArchivedStoriesResponse copyWith(
          void Function(ListArchivedStoriesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListArchivedStoriesResponse))
          as ListArchivedStoriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListArchivedStoriesResponse() / ListArchivedStoriesResponse.new instead')
  static ListArchivedStoriesResponse create() =>
      ListArchivedStoriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListArchivedStoriesResponse._();
  @$core.override
  ListArchivedStoriesResponse createEmptyInstance() =>
      ListArchivedStoriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListArchivedStoriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListArchivedStoriesResponse>(
          ListArchivedStoriesResponse.$_createMessage);
  static ListArchivedStoriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Story> get stories => $_getList(0);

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

class CreateHighlightRequest extends $pb.GeneratedMessage {
  factory CreateHighlightRequest({
    $core.String? title,
    $core.Iterable<$core.String>? storyIds,
  }) {
    final result = CreateHighlightRequest._();
    if (title != null) result.title = title;
    if (storyIds != null) result.storyIds.addAll(storyIds);
    return result;
  }

  CreateHighlightRequest._();

  factory CreateHighlightRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHighlightRequest()..mergeFromBuffer(data, registry);
  factory CreateHighlightRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHighlightRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateHighlightRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateHighlightRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..pPS(2, _omitFieldNames ? '' : 'storyIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHighlightRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHighlightRequest copyWith(
          void Function(CreateHighlightRequest) updates) =>
      super.copyWith((message) => updates(message as CreateHighlightRequest))
          as CreateHighlightRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateHighlightRequest() / CreateHighlightRequest.new instead')
  static CreateHighlightRequest create() => CreateHighlightRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateHighlightRequest._();
  @$core.override
  CreateHighlightRequest createEmptyInstance() => CreateHighlightRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateHighlightRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateHighlightRequest>(
          CreateHighlightRequest.$_createMessage);
  static CreateHighlightRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// The caller's stories, in playing order (1–100).
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get storyIds => $_getList(1);
}

class CreateHighlightResponse extends $pb.GeneratedMessage {
  factory CreateHighlightResponse({
    Highlight? highlight,
  }) {
    final result = CreateHighlightResponse._();
    if (highlight != null) result.highlight = highlight;
    return result;
  }

  CreateHighlightResponse._();

  factory CreateHighlightResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHighlightResponse()..mergeFromBuffer(data, registry);
  factory CreateHighlightResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHighlightResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateHighlightResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: CreateHighlightResponse.$_createMessage)
    ..aOM<Highlight>(1, _omitFieldNames ? '' : 'highlight',
        subBuilder: Highlight.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHighlightResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHighlightResponse copyWith(
          void Function(CreateHighlightResponse) updates) =>
      super.copyWith((message) => updates(message as CreateHighlightResponse))
          as CreateHighlightResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateHighlightResponse() / CreateHighlightResponse.new instead')
  static CreateHighlightResponse create() => CreateHighlightResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateHighlightResponse._();
  @$core.override
  CreateHighlightResponse createEmptyInstance() => CreateHighlightResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateHighlightResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateHighlightResponse>(
          CreateHighlightResponse.$_createMessage);
  static CreateHighlightResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Highlight get highlight => $_getN(0);
  @$pb.TagNumber(1)
  set highlight(Highlight value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlight() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlight() => $_clearField(1);
  @$pb.TagNumber(1)
  Highlight ensureHighlight() => $_ensure(0);
}

class UpdateHighlightRequest extends $pb.GeneratedMessage {
  factory UpdateHighlightRequest({
    $core.String? highlightId,
    $core.String? title,
    $core.Iterable<$core.String>? storyIds,
  }) {
    final result = UpdateHighlightRequest._();
    if (highlightId != null) result.highlightId = highlightId;
    if (title != null) result.title = title;
    if (storyIds != null) result.storyIds.addAll(storyIds);
    return result;
  }

  UpdateHighlightRequest._();

  factory UpdateHighlightRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHighlightRequest()..mergeFromBuffer(data, registry);
  factory UpdateHighlightRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHighlightRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateHighlightRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateHighlightRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'highlightId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..pPS(3, _omitFieldNames ? '' : 'storyIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHighlightRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHighlightRequest copyWith(
          void Function(UpdateHighlightRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateHighlightRequest))
          as UpdateHighlightRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateHighlightRequest() / UpdateHighlightRequest.new instead')
  static UpdateHighlightRequest create() => UpdateHighlightRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateHighlightRequest._();
  @$core.override
  UpdateHighlightRequest createEmptyInstance() => UpdateHighlightRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateHighlightRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateHighlightRequest>(
          UpdateHighlightRequest.$_createMessage);
  static UpdateHighlightRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get highlightId => $_getSZ(0);
  @$pb.TagNumber(1)
  set highlightId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlightId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlightId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// The complete new list of stories, in playing order (1–100).
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get storyIds => $_getList(2);
}

class UpdateHighlightResponse extends $pb.GeneratedMessage {
  factory UpdateHighlightResponse({
    Highlight? highlight,
  }) {
    final result = UpdateHighlightResponse._();
    if (highlight != null) result.highlight = highlight;
    return result;
  }

  UpdateHighlightResponse._();

  factory UpdateHighlightResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHighlightResponse()..mergeFromBuffer(data, registry);
  factory UpdateHighlightResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHighlightResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateHighlightResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: UpdateHighlightResponse.$_createMessage)
    ..aOM<Highlight>(1, _omitFieldNames ? '' : 'highlight',
        subBuilder: Highlight.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHighlightResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHighlightResponse copyWith(
          void Function(UpdateHighlightResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateHighlightResponse))
          as UpdateHighlightResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateHighlightResponse() / UpdateHighlightResponse.new instead')
  static UpdateHighlightResponse create() => UpdateHighlightResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateHighlightResponse._();
  @$core.override
  UpdateHighlightResponse createEmptyInstance() => UpdateHighlightResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateHighlightResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateHighlightResponse>(
          UpdateHighlightResponse.$_createMessage);
  static UpdateHighlightResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Highlight get highlight => $_getN(0);
  @$pb.TagNumber(1)
  set highlight(Highlight value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlight() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlight() => $_clearField(1);
  @$pb.TagNumber(1)
  Highlight ensureHighlight() => $_ensure(0);
}

class DeleteHighlightRequest extends $pb.GeneratedMessage {
  factory DeleteHighlightRequest({
    $core.String? highlightId,
  }) {
    final result = DeleteHighlightRequest._();
    if (highlightId != null) result.highlightId = highlightId;
    return result;
  }

  DeleteHighlightRequest._();

  factory DeleteHighlightRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHighlightRequest()..mergeFromBuffer(data, registry);
  factory DeleteHighlightRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHighlightRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHighlightRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteHighlightRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'highlightId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHighlightRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHighlightRequest copyWith(
          void Function(DeleteHighlightRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteHighlightRequest))
          as DeleteHighlightRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHighlightRequest() / DeleteHighlightRequest.new instead')
  static DeleteHighlightRequest create() => DeleteHighlightRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHighlightRequest._();
  @$core.override
  DeleteHighlightRequest createEmptyInstance() => DeleteHighlightRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteHighlightRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHighlightRequest>(
          DeleteHighlightRequest.$_createMessage);
  static DeleteHighlightRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get highlightId => $_getSZ(0);
  @$pb.TagNumber(1)
  set highlightId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlightId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlightId() => $_clearField(1);
}

class DeleteHighlightResponse extends $pb.GeneratedMessage {
  factory DeleteHighlightResponse() => DeleteHighlightResponse._();

  DeleteHighlightResponse._();

  factory DeleteHighlightResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHighlightResponse()..mergeFromBuffer(data, registry);
  factory DeleteHighlightResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHighlightResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHighlightResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: DeleteHighlightResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHighlightResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHighlightResponse copyWith(
          void Function(DeleteHighlightResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteHighlightResponse))
          as DeleteHighlightResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHighlightResponse() / DeleteHighlightResponse.new instead')
  static DeleteHighlightResponse create() => DeleteHighlightResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHighlightResponse._();
  @$core.override
  DeleteHighlightResponse createEmptyInstance() => DeleteHighlightResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteHighlightResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHighlightResponse>(
          DeleteHighlightResponse.$_createMessage);
  static DeleteHighlightResponse? _defaultInstance;
}

class ReorderHighlightsRequest extends $pb.GeneratedMessage {
  factory ReorderHighlightsRequest({
    $core.Iterable<$core.String>? highlightIds,
  }) {
    final result = ReorderHighlightsRequest._();
    if (highlightIds != null) result.highlightIds.addAll(highlightIds);
    return result;
  }

  ReorderHighlightsRequest._();

  factory ReorderHighlightsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderHighlightsRequest()..mergeFromBuffer(data, registry);
  factory ReorderHighlightsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderHighlightsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderHighlightsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ReorderHighlightsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'highlightIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderHighlightsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderHighlightsRequest copyWith(
          void Function(ReorderHighlightsRequest) updates) =>
      super.copyWith((message) => updates(message as ReorderHighlightsRequest))
          as ReorderHighlightsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderHighlightsRequest() / ReorderHighlightsRequest.new instead')
  static ReorderHighlightsRequest create() => ReorderHighlightsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReorderHighlightsRequest._();
  @$core.override
  ReorderHighlightsRequest createEmptyInstance() =>
      ReorderHighlightsRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderHighlightsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderHighlightsRequest>(
          ReorderHighlightsRequest.$_createMessage);
  static ReorderHighlightsRequest? _defaultInstance;

  /// Every highlight of the caller, in the new order.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get highlightIds => $_getList(0);
}

class ReorderHighlightsResponse extends $pb.GeneratedMessage {
  factory ReorderHighlightsResponse() => ReorderHighlightsResponse._();

  ReorderHighlightsResponse._();

  factory ReorderHighlightsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderHighlightsResponse()..mergeFromBuffer(data, registry);
  factory ReorderHighlightsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderHighlightsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderHighlightsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ReorderHighlightsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderHighlightsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderHighlightsResponse copyWith(
          void Function(ReorderHighlightsResponse) updates) =>
      super.copyWith((message) => updates(message as ReorderHighlightsResponse))
          as ReorderHighlightsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderHighlightsResponse() / ReorderHighlightsResponse.new instead')
  static ReorderHighlightsResponse create() => ReorderHighlightsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ReorderHighlightsResponse._();
  @$core.override
  ReorderHighlightsResponse createEmptyInstance() =>
      ReorderHighlightsResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderHighlightsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderHighlightsResponse>(
          ReorderHighlightsResponse.$_createMessage);
  static ReorderHighlightsResponse? _defaultInstance;
}

class ListHighlightsRequest extends $pb.GeneratedMessage {
  factory ListHighlightsRequest({
    $core.String? userId,
  }) {
    final result = ListHighlightsRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListHighlightsRequest._();

  factory ListHighlightsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHighlightsRequest()..mergeFromBuffer(data, registry);
  factory ListHighlightsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHighlightsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHighlightsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListHighlightsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHighlightsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHighlightsRequest copyWith(
          void Function(ListHighlightsRequest) updates) =>
      super.copyWith((message) => updates(message as ListHighlightsRequest))
          as ListHighlightsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHighlightsRequest() / ListHighlightsRequest.new instead')
  static ListHighlightsRequest create() => ListHighlightsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListHighlightsRequest._();
  @$core.override
  ListHighlightsRequest createEmptyInstance() => ListHighlightsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListHighlightsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHighlightsRequest>(
          ListHighlightsRequest.$_createMessage);
  static ListHighlightsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListHighlightsResponse extends $pb.GeneratedMessage {
  factory ListHighlightsResponse({
    $core.Iterable<Highlight>? highlights,
  }) {
    final result = ListHighlightsResponse._();
    if (highlights != null) result.highlights.addAll(highlights);
    return result;
  }

  ListHighlightsResponse._();

  factory ListHighlightsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHighlightsResponse()..mergeFromBuffer(data, registry);
  factory ListHighlightsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHighlightsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHighlightsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: ListHighlightsResponse.$_createMessage)
    ..pPM<Highlight>(1, _omitFieldNames ? '' : 'highlights',
        subBuilder: Highlight.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHighlightsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHighlightsResponse copyWith(
          void Function(ListHighlightsResponse) updates) =>
      super.copyWith((message) => updates(message as ListHighlightsResponse))
          as ListHighlightsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHighlightsResponse() / ListHighlightsResponse.new instead')
  static ListHighlightsResponse create() => ListHighlightsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListHighlightsResponse._();
  @$core.override
  ListHighlightsResponse createEmptyInstance() => ListHighlightsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListHighlightsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHighlightsResponse>(
          ListHighlightsResponse.$_createMessage);
  static ListHighlightsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Highlight> get highlights => $_getList(0);
}

class GetHighlightRequest extends $pb.GeneratedMessage {
  factory GetHighlightRequest({
    $core.String? highlightId,
  }) {
    final result = GetHighlightRequest._();
    if (highlightId != null) result.highlightId = highlightId;
    return result;
  }

  GetHighlightRequest._();

  factory GetHighlightRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHighlightRequest()..mergeFromBuffer(data, registry);
  factory GetHighlightRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHighlightRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHighlightRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHighlightRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'highlightId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHighlightRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHighlightRequest copyWith(void Function(GetHighlightRequest) updates) =>
      super.copyWith((message) => updates(message as GetHighlightRequest))
          as GetHighlightRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetHighlightRequest() / GetHighlightRequest.new instead')
  static GetHighlightRequest create() => GetHighlightRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetHighlightRequest._();
  @$core.override
  GetHighlightRequest createEmptyInstance() => GetHighlightRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHighlightRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHighlightRequest>(
          GetHighlightRequest.$_createMessage);
  static GetHighlightRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get highlightId => $_getSZ(0);
  @$pb.TagNumber(1)
  set highlightId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlightId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlightId() => $_clearField(1);
}

class GetHighlightResponse extends $pb.GeneratedMessage {
  factory GetHighlightResponse({
    Highlight? highlight,
    $core.Iterable<Story>? stories,
  }) {
    final result = GetHighlightResponse._();
    if (highlight != null) result.highlight = highlight;
    if (stories != null) result.stories.addAll(stories);
    return result;
  }

  GetHighlightResponse._();

  factory GetHighlightResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHighlightResponse()..mergeFromBuffer(data, registry);
  factory GetHighlightResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHighlightResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHighlightResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: GetHighlightResponse.$_createMessage)
    ..aOM<Highlight>(1, _omitFieldNames ? '' : 'highlight',
        subBuilder: Highlight.$_createMessage)
    ..pPM<Story>(2, _omitFieldNames ? '' : 'stories',
        subBuilder: Story.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHighlightResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHighlightResponse copyWith(void Function(GetHighlightResponse) updates) =>
      super.copyWith((message) => updates(message as GetHighlightResponse))
          as GetHighlightResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetHighlightResponse() / GetHighlightResponse.new instead')
  static GetHighlightResponse create() => GetHighlightResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetHighlightResponse._();
  @$core.override
  GetHighlightResponse createEmptyInstance() => GetHighlightResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHighlightResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHighlightResponse>(
          GetHighlightResponse.$_createMessage);
  static GetHighlightResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Highlight get highlight => $_getN(0);
  @$pb.TagNumber(1)
  set highlight(Highlight value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHighlight() => $_has(0);
  @$pb.TagNumber(1)
  void clearHighlight() => $_clearField(1);
  @$pb.TagNumber(1)
  Highlight ensureHighlight() => $_ensure(0);

  /// In playing order.
  @$pb.TagNumber(2)
  $pb.PbList<Story> get stories => $_getList(1);
}

enum NotesEvent_Event {
  countersChanged,
  noteDeletedId,
  linkPreviewResolved,
  storyPosted,
  storyDeleted,
  storyReaction,
  storyViewed,
  pollUpdated,
  noteEdited,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// The note events are topic-scoped: clients showing a note subscribe to
/// `subject:3:<note_id>` (3 = SUBJECT_TYPE_NOTE) and get its numbers live.
/// Whether a client may follow the topic is checked once, when it subscribes
/// (it must be able to see the note then), so the topic only ever carries
/// numbers and IDs, plus content that is public anyway.
/// The story events are user-scoped and need no subscription.
class NotesEvent extends $pb.GeneratedMessage {
  factory NotesEvent({
    NoteCounters? countersChanged,
    $core.String? noteDeletedId,
    NoteLinkPreview? linkPreviewResolved,
    Story? storyPosted,
    StoryRef? storyDeleted,
    StoryReaction? storyReaction,
    StoryViewCount? storyViewed,
    PollTally? pollUpdated,
    NoteEdited? noteEdited,
  }) {
    final result = NotesEvent._();
    if (countersChanged != null) result.countersChanged = countersChanged;
    if (noteDeletedId != null) result.noteDeletedId = noteDeletedId;
    if (linkPreviewResolved != null)
      result.linkPreviewResolved = linkPreviewResolved;
    if (storyPosted != null) result.storyPosted = storyPosted;
    if (storyDeleted != null) result.storyDeleted = storyDeleted;
    if (storyReaction != null) result.storyReaction = storyReaction;
    if (storyViewed != null) result.storyViewed = storyViewed;
    if (pollUpdated != null) result.pollUpdated = pollUpdated;
    if (noteEdited != null) result.noteEdited = noteEdited;
    return result;
  }

  NotesEvent._();

  factory NotesEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotesEvent()..mergeFromBuffer(data, registry);
  factory NotesEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotesEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, NotesEvent_Event> _NotesEvent_EventByTag = {
    1: NotesEvent_Event.countersChanged,
    2: NotesEvent_Event.noteDeletedId,
    3: NotesEvent_Event.linkPreviewResolved,
    4: NotesEvent_Event.storyPosted,
    5: NotesEvent_Event.storyDeleted,
    6: NotesEvent_Event.storyReaction,
    7: NotesEvent_Event.storyViewed,
    8: NotesEvent_Event.pollUpdated,
    9: NotesEvent_Event.noteEdited,
    0: NotesEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotesEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NotesEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9])
    ..aOM<NoteCounters>(1, _omitFieldNames ? '' : 'countersChanged',
        subBuilder: NoteCounters.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'noteDeletedId')
    ..aOM<NoteLinkPreview>(3, _omitFieldNames ? '' : 'linkPreviewResolved',
        subBuilder: NoteLinkPreview.$_createMessage)
    ..aOM<Story>(4, _omitFieldNames ? '' : 'storyPosted',
        subBuilder: Story.$_createMessage)
    ..aOM<StoryRef>(5, _omitFieldNames ? '' : 'storyDeleted',
        subBuilder: StoryRef.$_createMessage)
    ..aOM<StoryReaction>(6, _omitFieldNames ? '' : 'storyReaction',
        subBuilder: StoryReaction.$_createMessage)
    ..aOM<StoryViewCount>(7, _omitFieldNames ? '' : 'storyViewed',
        subBuilder: StoryViewCount.$_createMessage)
    ..aOM<PollTally>(8, _omitFieldNames ? '' : 'pollUpdated',
        subBuilder: PollTally.$_createMessage)
    ..aOM<NoteEdited>(9, _omitFieldNames ? '' : 'noteEdited',
        subBuilder: NoteEdited.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotesEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotesEvent copyWith(void Function(NotesEvent) updates) =>
      super.copyWith((message) => updates(message as NotesEvent)) as NotesEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NotesEvent() / NotesEvent.new instead')
  static NotesEvent create() => NotesEvent._();
  static $pb.GeneratedMessage $_createMessage() => NotesEvent._();
  @$core.override
  NotesEvent createEmptyInstance() => NotesEvent._();
  @$core.pragma('dart2js:noInline')
  static NotesEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NotesEvent>(NotesEvent.$_createMessage);
  static NotesEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  NotesEvent_Event whichEvent() => _NotesEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// Topic: likes, renotes, replies or quotes of the note changed. Views
  /// alone do not trigger a push; the view count rides along with the next
  /// one.
  @$pb.TagNumber(1)
  NoteCounters get countersChanged => $_getN(0);
  @$pb.TagNumber(1)
  set countersChanged(NoteCounters value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCountersChanged() => $_has(0);
  @$pb.TagNumber(1)
  void clearCountersChanged() => $_clearField(1);
  @$pb.TagNumber(1)
  NoteCounters ensureCountersChanged() => $_ensure(0);

  /// Topic: the note was deleted. The value is its ID.
  @$pb.TagNumber(2)
  $core.String get noteDeletedId => $_getSZ(1);
  @$pb.TagNumber(2)
  set noteDeletedId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNoteDeletedId() => $_has(1);
  @$pb.TagNumber(2)
  void clearNoteDeletedId() => $_clearField(2);

  /// The preview of the note's first link is ready. Sent to the author, and
  /// to the topic when the note is public.
  @$pb.TagNumber(3)
  NoteLinkPreview get linkPreviewResolved => $_getN(2);
  @$pb.TagNumber(3)
  set linkPreviewResolved(NoteLinkPreview value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLinkPreviewResolved() => $_has(2);
  @$pb.TagNumber(3)
  void clearLinkPreviewResolved() => $_clearField(3);
  @$pb.TagNumber(3)
  NoteLinkPreview ensureLinkPreviewResolved() => $_ensure(2);

  /// To everyone a new story is shown to: a friend posted it.
  @$pb.TagNumber(4)
  Story get storyPosted => $_getN(3);
  @$pb.TagNumber(4)
  set storyPosted(Story value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStoryPosted() => $_has(3);
  @$pb.TagNumber(4)
  void clearStoryPosted() => $_clearField(4);
  @$pb.TagNumber(4)
  Story ensureStoryPosted() => $_ensure(3);

  /// To the same people: the story was deleted before it expired.
  @$pb.TagNumber(5)
  StoryRef get storyDeleted => $_getN(4);
  @$pb.TagNumber(5)
  set storyDeleted(StoryRef value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStoryDeleted() => $_has(4);
  @$pb.TagNumber(5)
  void clearStoryDeleted() => $_clearField(5);
  @$pb.TagNumber(5)
  StoryRef ensureStoryDeleted() => $_ensure(4);

  /// To the owner: someone reacted to their story.
  @$pb.TagNumber(6)
  StoryReaction get storyReaction => $_getN(5);
  @$pb.TagNumber(6)
  set storyReaction(StoryReaction value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStoryReaction() => $_has(5);
  @$pb.TagNumber(6)
  void clearStoryReaction() => $_clearField(6);
  @$pb.TagNumber(6)
  StoryReaction ensureStoryReaction() => $_ensure(5);

  /// To the owner: someone new watched their story.
  @$pb.TagNumber(7)
  StoryViewCount get storyViewed => $_getN(6);
  @$pb.TagNumber(7)
  set storyViewed(StoryViewCount value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStoryViewed() => $_has(6);
  @$pb.TagNumber(7)
  void clearStoryViewed() => $_clearField(7);
  @$pb.TagNumber(7)
  StoryViewCount ensureStoryViewed() => $_ensure(6);

  /// Topic: someone voted in the note's poll (at most one push every few
  /// seconds per poll), or it closed. What a reader may see of the counts
  /// differs: read the note again.
  @$pb.TagNumber(8)
  PollTally get pollUpdated => $_getN(7);
  @$pb.TagNumber(8)
  set pollUpdated(PollTally value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPollUpdated() => $_has(7);
  @$pb.TagNumber(8)
  void clearPollUpdated() => $_clearField(8);
  @$pb.TagNumber(8)
  PollTally ensurePollUpdated() => $_ensure(7);

  /// Topic: the note was edited. Read it again.
  @$pb.TagNumber(9)
  NoteEdited get noteEdited => $_getN(8);
  @$pb.TagNumber(9)
  set noteEdited(NoteEdited value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasNoteEdited() => $_has(8);
  @$pb.TagNumber(9)
  void clearNoteEdited() => $_clearField(9);
  @$pb.TagNumber(9)
  NoteEdited ensureNoteEdited() => $_ensure(8);
}

class PollTally extends $pb.GeneratedMessage {
  factory PollTally({
    $core.String? noteId,
    $fixnum.Int64? voterCount,
    $core.bool? closed,
  }) {
    final result = PollTally._();
    if (noteId != null) result.noteId = noteId;
    if (voterCount != null) result.voterCount = voterCount;
    if (closed != null) result.closed = closed;
    return result;
  }

  PollTally._();

  factory PollTally.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollTally()..mergeFromBuffer(data, registry);
  factory PollTally.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollTally()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollTally',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: PollTally.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aInt64(2, _omitFieldNames ? '' : 'voterCount')
    ..aOB(3, _omitFieldNames ? '' : 'closed')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollTally clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollTally copyWith(void Function(PollTally) updates) =>
      super.copyWith((message) => updates(message as PollTally)) as PollTally;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollTally() / PollTally.new instead')
  static PollTally create() => PollTally._();
  static $pb.GeneratedMessage $_createMessage() => PollTally._();
  @$core.override
  PollTally createEmptyInstance() => PollTally._();
  @$core.pragma('dart2js:noInline')
  static PollTally getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollTally>(PollTally.$_createMessage);
  static PollTally? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  /// People who voted, only when everyone may see it (results always
  /// visible, or the poll closed); 0 otherwise.
  @$pb.TagNumber(2)
  $fixnum.Int64 get voterCount => $_getI64(1);
  @$pb.TagNumber(2)
  set voterCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVoterCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearVoterCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get closed => $_getBF(2);
  @$pb.TagNumber(3)
  set closed($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasClosed() => $_has(2);
  @$pb.TagNumber(3)
  void clearClosed() => $_clearField(3);
}

class NoteEdited extends $pb.GeneratedMessage {
  factory NoteEdited({
    $core.String? noteId,
    $2.Timestamp? editedAt,
  }) {
    final result = NoteEdited._();
    if (noteId != null) result.noteId = noteId;
    if (editedAt != null) result.editedAt = editedAt;
    return result;
  }

  NoteEdited._();

  factory NoteEdited.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteEdited()..mergeFromBuffer(data, registry);
  factory NoteEdited.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteEdited()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteEdited',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteEdited.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$2.Timestamp>(2, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteEdited clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteEdited copyWith(void Function(NoteEdited) updates) =>
      super.copyWith((message) => updates(message as NoteEdited)) as NoteEdited;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteEdited() / NoteEdited.new instead')
  static NoteEdited create() => NoteEdited._();
  static $pb.GeneratedMessage $_createMessage() => NoteEdited._();
  @$core.override
  NoteEdited createEmptyInstance() => NoteEdited._();
  @$core.pragma('dart2js:noInline')
  static NoteEdited getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NoteEdited>(NoteEdited.$_createMessage);
  static NoteEdited? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  @$pb.TagNumber(2)
  $2.Timestamp get editedAt => $_getN(1);
  @$pb.TagNumber(2)
  set editedAt($2.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasEditedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearEditedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.Timestamp ensureEditedAt() => $_ensure(1);
}

class NoteLinkPreview extends $pb.GeneratedMessage {
  factory NoteLinkPreview({
    $core.String? noteId,
    $1.LinkPreview? linkPreview,
  }) {
    final result = NoteLinkPreview._();
    if (noteId != null) result.noteId = noteId;
    if (linkPreview != null) result.linkPreview = linkPreview;
    return result;
  }

  NoteLinkPreview._();

  factory NoteLinkPreview.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteLinkPreview()..mergeFromBuffer(data, registry);
  factory NoteLinkPreview.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NoteLinkPreview()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NoteLinkPreview',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: NoteLinkPreview.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'noteId')
    ..aOM<$1.LinkPreview>(2, _omitFieldNames ? '' : 'linkPreview',
        subBuilder: $1.LinkPreview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteLinkPreview clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NoteLinkPreview copyWith(void Function(NoteLinkPreview) updates) =>
      super.copyWith((message) => updates(message as NoteLinkPreview))
          as NoteLinkPreview;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NoteLinkPreview() / NoteLinkPreview.new instead')
  static NoteLinkPreview create() => NoteLinkPreview._();
  static $pb.GeneratedMessage $_createMessage() => NoteLinkPreview._();
  @$core.override
  NoteLinkPreview createEmptyInstance() => NoteLinkPreview._();
  @$core.pragma('dart2js:noInline')
  static NoteLinkPreview getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NoteLinkPreview>(
          NoteLinkPreview.$_createMessage);
  static NoteLinkPreview? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get noteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set noteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNoteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearNoteId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.LinkPreview get linkPreview => $_getN(1);
  @$pb.TagNumber(2)
  set linkPreview($1.LinkPreview value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLinkPreview() => $_has(1);
  @$pb.TagNumber(2)
  void clearLinkPreview() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.LinkPreview ensureLinkPreview() => $_ensure(1);
}

class StoryRef extends $pb.GeneratedMessage {
  factory StoryRef({
    $core.String? storyId,
    $core.String? ownerId,
  }) {
    final result = StoryRef._();
    if (storyId != null) result.storyId = storyId;
    if (ownerId != null) result.ownerId = ownerId;
    return result;
  }

  StoryRef._();

  factory StoryRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryRef()..mergeFromBuffer(data, registry);
  factory StoryRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryRef.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..aOS(2, _omitFieldNames ? '' : 'ownerId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryRef copyWith(void Function(StoryRef) updates) =>
      super.copyWith((message) => updates(message as StoryRef)) as StoryRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryRef() / StoryRef.new instead')
  static StoryRef create() => StoryRef._();
  static $pb.GeneratedMessage $_createMessage() => StoryRef._();
  @$core.override
  StoryRef createEmptyInstance() => StoryRef._();
  @$core.pragma('dart2js:noInline')
  static StoryRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StoryRef>(StoryRef.$_createMessage);
  static StoryRef? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get ownerId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ownerId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnerId() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnerId() => $_clearField(2);
}

class StoryReaction extends $pb.GeneratedMessage {
  factory StoryReaction({
    $core.String? storyId,
    $0.UserSummary? user,
    $core.String? emoji,
    $2.Timestamp? reactedAt,
  }) {
    final result = StoryReaction._();
    if (storyId != null) result.storyId = storyId;
    if (user != null) result.user = user;
    if (emoji != null) result.emoji = emoji;
    if (reactedAt != null) result.reactedAt = reactedAt;
    return result;
  }

  StoryReaction._();

  factory StoryReaction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryReaction()..mergeFromBuffer(data, registry);
  factory StoryReaction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryReaction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryReaction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryReaction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<$2.Timestamp>(4, _omitFieldNames ? '' : 'reactedAt',
        subBuilder: $2.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryReaction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryReaction copyWith(void Function(StoryReaction) updates) =>
      super.copyWith((message) => updates(message as StoryReaction))
          as StoryReaction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryReaction() / StoryReaction.new instead')
  static StoryReaction create() => StoryReaction._();
  static $pb.GeneratedMessage $_createMessage() => StoryReaction._();
  @$core.override
  StoryReaction createEmptyInstance() => StoryReaction._();
  @$core.pragma('dart2js:noInline')
  static StoryReaction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StoryReaction>(
          StoryReaction.$_createMessage);
  static StoryReaction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $2.Timestamp get reactedAt => $_getN(3);
  @$pb.TagNumber(4)
  set reactedAt($2.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReactedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearReactedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $2.Timestamp ensureReactedAt() => $_ensure(3);
}

class StoryViewCount extends $pb.GeneratedMessage {
  factory StoryViewCount({
    $core.String? storyId,
    $core.int? viewCount,
  }) {
    final result = StoryViewCount._();
    if (storyId != null) result.storyId = storyId;
    if (viewCount != null) result.viewCount = viewCount;
    return result;
  }

  StoryViewCount._();

  factory StoryViewCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryViewCount()..mergeFromBuffer(data, registry);
  factory StoryViewCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StoryViewCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StoryViewCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notes.v1'),
      createEmptyInstance: StoryViewCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'storyId')
    ..aI(2, _omitFieldNames ? '' : 'viewCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryViewCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StoryViewCount copyWith(void Function(StoryViewCount) updates) =>
      super.copyWith((message) => updates(message as StoryViewCount))
          as StoryViewCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StoryViewCount() / StoryViewCount.new instead')
  static StoryViewCount create() => StoryViewCount._();
  static $pb.GeneratedMessage $_createMessage() => StoryViewCount._();
  @$core.override
  StoryViewCount createEmptyInstance() => StoryViewCount._();
  @$core.pragma('dart2js:noInline')
  static StoryViewCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StoryViewCount>(
          StoryViewCount.$_createMessage);
  static StoryViewCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get storyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set storyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStoryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoryId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get viewCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set viewCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewCount() => $_clearField(2);
}

/// Posting, reading and reacting to notes, and the note timelines.
///
/// Reading public notes, user timelines, threads and hashtags works without
/// signing in; everything that changes something needs a signed-in caller.
/// Timelines are cursor-paginated newest first; `page.has_more = false` is
/// where clients show 「最後まで読み切りました」.
class NoteServiceApi {
  final $pb.RpcClient _client;

  NoteServiceApi(this._client);

  /// The posting rules everyone agrees to before their first note, in the
  /// caller's language, and whether the caller has agreed to the current
  /// version. Works anonymously (`agreed` is then false).
  $async.Future<GetNoteRulesResponse> getNoteRules(
          $pb.ClientContext? ctx, GetNoteRulesRequest request) =>
      _client.invoke<GetNoteRulesResponse>(
          ctx, 'NoteService', 'GetNoteRules', request, GetNoteRulesResponse());

  /// Records that the caller agrees to the rules. `version` must be the
  /// current one, so nobody agrees to a text they were not shown.
  /// Errors: RULES_VERSION_MISMATCH.
  $async.Future<AgreeToNoteRulesResponse> agreeToNoteRules(
          $pb.ClientContext? ctx, AgreeToNoteRulesRequest request) =>
      _client.invoke<AgreeToNoteRulesResponse>(ctx, 'NoteService',
          'AgreeToNoteRules', request, AgreeToNoteRulesResponse());

  /// Posts a note, a reply (`reply_to_id`) or a quote note (`quote_of_id`),
  /// optionally with a poll or into a channel. A note needs text, media, a
  /// stamp or a poll. Its author may edit it for an hour (EditNote).
  /// Errors: RULES_NOT_ACCEPTED, NOTE_EMPTY, NOTE_TOO_LONG, CW_TOO_LONG,
  /// ALT_TEXT_TOO_LONG, TOO_MANY_ATTACHMENTS (more than 10), ATTACHMENTS_MIXED
  /// (a video comes alone), ATTACHMENT_UNSUPPORTED (not an image or a video),
  /// INVALID_POLL, CHANNEL_NOT_FOUND, CHANNEL_ARCHIVED, ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY, ASSET_FAILED, STAMP_NOT_USABLE,
  /// INVALID_PLACE, INVALID_VISIBILITY, CIRCLE_NOT_FOUND (not a circle of the
  /// caller), TOO_MANY_RECIPIENTS (a direct note names at most 20 people),
  /// RECIPIENT_NOT_FOUND, DIRECT_NOT_ALLOWED (someone named does not accept
  /// messages from the caller: their `direct_messages_from` setting),
  /// REQUEST_IN_PROGRESS, NOTE_NOT_FOUND (the note replied to or quoted),
  /// NOTE_NOT_PUBLIC (only notes everyone may see can be quoted).
  $async.Future<CreateNoteResponse> createNote(
          $pb.ClientContext? ctx, CreateNoteRequest request) =>
      _client.invoke<CreateNoteResponse>(
          ctx, 'NoteService', 'CreateNote', request, CreateNoteResponse());

  /// Deletes one of the caller's notes. Replies to it stay (they show the
  /// note they answered as unavailable); renotes of it disappear.
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR.
  $async.Future<DeleteNoteResponse> deleteNote(
          $pb.ClientContext? ctx, DeleteNoteRequest request) =>
      _client.invoke<DeleteNoteResponse>(
          ctx, 'NoteService', 'DeleteNote', request, DeleteNoteResponse());

  /// Changes who may see one of the caller's notes (the same audiences as
  /// CreateNote). A reply is never shown more widely than the note it
  /// answers; the audience actually applied is in the returned note.
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR, INVALID_VISIBILITY,
  /// CIRCLE_NOT_FOUND, TOO_MANY_RECIPIENTS, RECIPIENT_NOT_FOUND, RATE_LIMITED
  /// (visibility changes have a limit of their own).
  $async.Future<SetNoteVisibilityResponse> setNoteVisibility(
          $pb.ClientContext? ctx, SetNoteVisibilityRequest request) =>
      _client.invoke<SetNoteVisibilityResponse>(ctx, 'NoteService',
          'SetNoteVisibility', request, SetNoteVisibilityResponse());

  /// Pins one of the caller's notes to the top of their profile (up to five,
  /// the latest pinned first). Pinning a pinned note changes nothing.
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR, TOO_MANY_PINNED.
  $async.Future<PinNoteResponse> pinNote(
          $pb.ClientContext? ctx, PinNoteRequest request) =>
      _client.invoke<PinNoteResponse>(
          ctx, 'NoteService', 'PinNote', request, PinNoteResponse());

  /// Takes one of the caller's notes off their profile. Succeeds when it was
  /// not pinned.
  $async.Future<UnpinNoteResponse> unpinNote(
          $pb.ClientContext? ctx, UnpinNoteRequest request) =>
      _client.invoke<UnpinNoteResponse>(
          ctx, 'NoteService', 'UnpinNote', request, UnpinNoteResponse());

  /// Changes the text, content warning and the alt text / sensitive marks of
  /// the attachments of one of the caller's notes, within an hour of posting
  /// and at most 10 times. The earlier versions stay readable by everyone
  /// who may see the note (ListNoteEdits). People newly mentioned are told;
  /// a poll, the media themselves and the audience do not change here.
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR, EDIT_WINDOW_CLOSED,
  /// TOO_MANY_EDITS, NOTE_EMPTY, NOTE_TOO_LONG, CW_TOO_LONG, ALT_TEXT_TOO_LONG.
  $async.Future<EditNoteResponse> editNote(
          $pb.ClientContext? ctx, EditNoteRequest request) =>
      _client.invoke<EditNoteResponse>(
          ctx, 'NoteService', 'EditNote', request, EditNoteResponse());

  /// The earlier versions of an edited note, newest first.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<ListNoteEditsResponse> listNoteEdits(
          $pb.ClientContext? ctx, ListNoteEditsRequest request) =>
      _client.invoke<ListNoteEditsResponse>(ctx, 'NoteService', 'ListNoteEdits',
          request, ListNoteEditsResponse());

  /// Deletes one of the caller's notes and returns a draft
  /// (NoteDraftService) with its content, uploads included, to post again
  /// ("削除して再編集").
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR, TOO_MANY_DRAFTS.
  $async.Future<RedraftNoteResponse> redraftNote(
          $pb.ClientContext? ctx, RedraftNoteRequest request) =>
      _client.invoke<RedraftNoteResponse>(
          ctx, 'NoteService', 'RedraftNote', request, RedraftNoteResponse());

  /// Votes in a note's poll: one choice, or several when the poll allows it.
  /// A vote is final, and who voted for what is never shown to anyone.
  /// Errors: NOTE_NOT_FOUND, POLL_NOT_FOUND, POLL_CLOSED, ALREADY_VOTED,
  /// INVALID_CHOICE.
  $async.Future<VotePollResponse> votePoll(
          $pb.ClientContext? ctx, VotePollRequest request) =>
      _client.invoke<VotePollResponse>(
          ctx, 'NoteService', 'VotePoll', request, VotePollResponse());

  /// Numbers of one of the caller's notes: impressions per hour over the
  /// last two days and the engagement it got. Author only.
  /// Errors: NOTE_NOT_FOUND, NOT_NOTE_AUTHOR.
  $async.Future<GetNoteAnalyticsResponse> getNoteAnalytics(
          $pb.ClientContext? ctx, GetNoteAnalyticsRequest request) =>
      _client.invoke<GetNoteAnalyticsResponse>(ctx, 'NoteService',
          'GetNoteAnalytics', request, GetNoteAnalyticsResponse());

  /// One note.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<GetNoteResponse> getNote(
          $pb.ClientContext? ctx, GetNoteRequest request) =>
      _client.invoke<GetNoteResponse>(
          ctx, 'NoteService', 'GetNote', request, GetNoteResponse());

  /// Several notes at once (at most 100), in the order asked for. Notes that
  /// do not exist or that the caller may not see are left out.
  $async.Future<BatchGetNotesResponse> batchGetNotes(
          $pb.ClientContext? ctx, BatchGetNotesRequest request) =>
      _client.invoke<BatchGetNotesResponse>(ctx, 'NoteService', 'BatchGetNotes',
          request, BatchGetNotesResponse());

  /// A note in its conversation: the notes it answers, the note itself and
  /// its direct replies (oldest first, paginated). Opening a thread counts
  /// as a view of the note.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<GetNoteThreadResponse> getNoteThread(
          $pb.ClientContext? ctx, GetNoteThreadRequest request) =>
      _client.invoke<GetNoteThreadResponse>(ctx, 'NoteService', 'GetNoteThread',
          request, GetNoteThreadResponse());

  /// Quote notes of a note, newest first.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<ListNoteQuotesResponse> listNoteQuotes(
          $pb.ClientContext? ctx, ListNoteQuotesRequest request) =>
      _client.invoke<ListNoteQuotesResponse>(ctx, 'NoteService',
          'ListNoteQuotes', request, ListNoteQuotesResponse());

  /// Reports that notes were shown on screen (at most 100 per call). Each
  /// viewer counts once per note every few hours; authors never count
  /// towards their own notes. Works anonymously.
  $async.Future<RecordNoteViewsResponse> recordNoteViews(
          $pb.ClientContext? ctx, RecordNoteViewsRequest request) =>
      _client.invoke<RecordNoteViewsResponse>(ctx, 'NoteService',
          'RecordNoteViews', request, RecordNoteViewsResponse());

  /// Likes a note. Liking twice changes nothing.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<LikeNoteResponse> likeNote(
          $pb.ClientContext? ctx, LikeNoteRequest request) =>
      _client.invoke<LikeNoteResponse>(
          ctx, 'NoteService', 'LikeNote', request, LikeNoteResponse());

  /// Takes a like back. Succeeds when the note was not liked.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<UnlikeNoteResponse> unlikeNote(
          $pb.ClientContext? ctx, UnlikeNoteRequest request) =>
      _client.invoke<UnlikeNoteResponse>(
          ctx, 'NoteService', 'UnlikeNote', request, UnlikeNoteResponse());

  /// Renotes (Reノート) a note into the timelines of the caller's friends and
  /// followers: once per note, undoable. Renoting twice changes nothing.
  /// Who may renote (`NoteViewerState.can_renote`): anyone who sees a note
  /// that everyone may see (PUBLIC, author not locked); only its author for
  /// FOLLOWERS, FRIENDS, CLOSE_FRIENDS and CIRCLE notes and for the public
  /// notes of a locked account; nobody for DIRECT and PRIVATE notes. A
  /// renote never widens the note's audience: timelines show it only to
  /// people who may see the note itself.
  /// Errors: NOTE_NOT_FOUND, NOTE_NOT_RENOTABLE.
  $async.Future<RenoteNoteResponse> renoteNote(
          $pb.ClientContext? ctx, RenoteNoteRequest request) =>
      _client.invoke<RenoteNoteResponse>(
          ctx, 'NoteService', 'RenoteNote', request, RenoteNoteResponse());

  /// Takes a renote back. Succeeds when the note was not renoted.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<UndoRenoteResponse> undoRenote(
          $pb.ClientContext? ctx, UndoRenoteRequest request) =>
      _client.invoke<UndoRenoteResponse>(
          ctx, 'NoteService', 'UndoRenote', request, UndoRenoteResponse());

  /// Who liked a note, most recent first.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<ListNoteLikersResponse> listNoteLikers(
          $pb.ClientContext? ctx, ListNoteLikersRequest request) =>
      _client.invoke<ListNoteLikersResponse>(ctx, 'NoteService',
          'ListNoteLikers', request, ListNoteLikersResponse());

  /// Who renoted a note, most recent first.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<ListNoteRenotersResponse> listNoteRenoters(
          $pb.ClientContext? ctx, ListNoteRenotersRequest request) =>
      _client.invoke<ListNoteRenotersResponse>(ctx, 'NoteService',
          'ListNoteRenoters', request, ListNoteRenotersResponse());

  /// The caller's home (friends) timeline: notes, quotes and renotes by the
  /// caller and their friends, plus replies exchanged between those people,
  /// and the notes of channels the caller follows.
  ///
  /// Every timeline leaves out what the caller muted (NoteMuteService: muted
  /// words, renotes hidden from someone; tokuly.social.v1 follow mutes), and
  /// the notes posted into a channel stay out of the home, following and
  /// global timelines unless the caller follows the channel.
  $async.Future<GetHomeTimelineResponse> getHomeTimeline(
          $pb.ClientContext? ctx, GetHomeTimelineRequest request) =>
      _client.invoke<GetHomeTimelineResponse>(ctx, 'NoteService',
          'GetHomeTimeline', request, GetHomeTimelineResponse());

  /// The caller's following timeline: the same for the caller and the
  /// accounts they follow, leaving out the ones they muted
  /// (tokuly.social.v1 follow mutes), and the public posts of the accounts
  /// on other servers the caller follows (`Note.remote`).
  $async.Future<GetFollowingTimelineResponse> getFollowingTimeline(
          $pb.ClientContext? ctx, GetFollowingTimelineRequest request) =>
      _client.invoke<GetFollowingTimelineResponse>(ctx, 'NoteService',
          'GetFollowingTimeline', request, GetFollowingTimelineResponse());

  /// Every note that is not a reply and that everyone may see (PUBLIC, author
  /// not locked). Works anonymously.
  $async.Future<GetGlobalTimelineResponse> getGlobalTimeline(
          $pb.ClientContext? ctx, GetGlobalTimelineRequest request) =>
      _client.invoke<GetGlobalTimelineResponse>(ctx, 'NoteService',
          'GetGlobalTimeline', request, GetGlobalTimelineResponse());

  /// One user's notes as the caller may see them. Works anonymously.
  /// Errors: USER_NOT_FOUND (also when either side blocked the other).
  $async.Future<GetUserTimelineResponse> getUserTimeline(
          $pb.ClientContext? ctx, GetUserTimelineRequest request) =>
      _client.invoke<GetUserTimelineResponse>(ctx, 'NoteService',
          'GetUserTimeline', request, GetUserTimelineResponse());

  /// Notes carrying a hashtag. Works anonymously. An unused hashtag gives an
  /// empty timeline.
  /// Errors: INVALID_HASHTAG.
  $async.Future<GetHashtagTimelineResponse> getHashtagTimeline(
          $pb.ClientContext? ctx, GetHashtagTimelineRequest request) =>
      _client.invoke<GetHashtagTimelineResponse>(ctx, 'NoteService',
          'GetHashtagTimeline', request, GetHashtagTimelineResponse());

  /// Notes that mention the caller, answer one of the caller's notes or are
  /// addressed to the caller (direct notes).
  $async.Future<GetMentionsTimelineResponse> getMentionsTimeline(
          $pb.ClientContext? ctx, GetMentionsTimelineRequest request) =>
      _client.invoke<GetMentionsTimelineResponse>(ctx, 'NoteService',
          'GetMentionsTimeline', request, GetMentionsTimelineResponse());

  /// Hashtags that many different people are using in listed notes right
  /// now, best first, optionally in one language (`ja` or `en`). Recomputed
  /// every few minutes; the ranking rules are in `docs/domains/notes.md`.
  /// Works anonymously.
  /// Errors: INVALID_LANGUAGE.
  $async.Future<ListTrendingHashtagsResponse> listTrendingHashtags(
          $pb.ClientContext? ctx, ListTrendingHashtagsRequest request) =>
      _client.invoke<ListTrendingHashtagsResponse>(ctx, 'NoteService',
          'ListTrendingHashtags', request, ListTrendingHashtagsResponse());

  /// Notes everyone may see that are getting attention right now (likes,
  /// renotes, replies and quotes by different, established people, decayed
  /// over hours), best first, optionally in one language (`ja` or `en`).
  /// Muted words and accounts of the caller apply. Works anonymously.
  /// Errors: INVALID_LANGUAGE.
  $async.Future<ListTrendingNotesResponse> listTrendingNotes(
          $pb.ClientContext? ctx, ListTrendingNotesRequest request) =>
      _client.invoke<ListTrendingNotesResponse>(ctx, 'NoteService',
          'ListTrendingNotes', request, ListTrendingNotesResponse());

  /// Hashtags starting with what the user typed, most used first: completion
  /// while writing a note. Works anonymously.
  $async.Future<SearchHashtagsResponse> searchHashtags(
          $pb.ClientContext? ctx, SearchHashtagsRequest request) =>
      _client.invoke<SearchHashtagsResponse>(ctx, 'NoteService',
          'SearchHashtags', request, SearchHashtagsResponse());
}

/// Notes started and not posted yet, kept on the server so they follow the
/// person to every device, and notes scheduled for later. A draft holds its
/// uploads (they are not cleaned up while it exists). At most 100 drafts,
/// 30 of them scheduled. Every RPC needs a signed-in caller and works on the
/// caller's own drafts only.
class NoteDraftServiceApi {
  final $pb.RpcClient _client;

  NoteDraftServiceApi(this._client);

  /// Creates a draft (`draft_id` empty) or replaces one, optionally scheduled.
  /// Nothing about the content is checked until it is posted, except its
  /// size.
  /// Errors: DRAFT_NOT_FOUND, TOO_MANY_DRAFTS, TOO_MANY_SCHEDULED,
  /// INVALID_SCHEDULE (less than 5 minutes or more than 90 days ahead),
  /// NOTE_TOO_LONG, ASSET_NOT_FOUND.
  $async.Future<SaveDraftResponse> saveDraft(
          $pb.ClientContext? ctx, SaveDraftRequest request) =>
      _client.invoke<SaveDraftResponse>(
          ctx, 'NoteDraftService', 'SaveDraft', request, SaveDraftResponse());

  /// One of the caller's drafts.
  /// Errors: DRAFT_NOT_FOUND.
  $async.Future<GetDraftResponse> getDraft(
          $pb.ClientContext? ctx, GetDraftRequest request) =>
      _client.invoke<GetDraftResponse>(
          ctx, 'NoteDraftService', 'GetDraft', request, GetDraftResponse());

  /// Most recently changed first; optionally only the scheduled ones (soonest first).
  $async.Future<ListDraftsResponse> listDrafts(
          $pb.ClientContext? ctx, ListDraftsRequest request) =>
      _client.invoke<ListDraftsResponse>(
          ctx, 'NoteDraftService', 'ListDrafts', request, ListDraftsResponse());

  /// Deletes one of the caller's drafts.
  /// Errors: DRAFT_NOT_FOUND.
  $async.Future<DeleteDraftResponse> deleteDraft(
          $pb.ClientContext? ctx, DeleteDraftRequest request) =>
      _client.invoke<DeleteDraftResponse>(ctx, 'NoteDraftService',
          'DeleteDraft', request, DeleteDraftResponse());

  /// Posts a draft now (as CreateNote would, with its errors) and deletes it.
  /// Errors: DRAFT_NOT_FOUND, DRAFT_ALREADY_POSTED (an earlier request
  /// posted it) and CreateNote's.
  $async.Future<PublishDraftResponse> publishDraft(
          $pb.ClientContext? ctx, PublishDraftRequest request) =>
      _client.invoke<PublishDraftResponse>(ctx, 'NoteDraftService',
          'PublishDraft', request, PublishDraftResponse());
}

/// Lists (リスト): named sets of accounts with a timeline of their own.
/// Members can be added without following them. A public list shows on its
/// owner's profile, can be followed by others, and tells the people added to
/// it (who can take themselves off it); a private list is only its owner's.
/// Nobody can be added across a block, a locked account only to a list of
/// someone it approved as a follower (or a private one), and a block takes
/// the two off each other's lists. At most 50 lists of 500 members each.
class NoteListServiceApi {
  final $pb.RpcClient _client;

  NoteListServiceApi(this._client);

  /// Creates a list.
  /// Errors: INVALID_NAME (1–50 characters), DESCRIPTION_TOO_LONG (200),
  /// TOO_MANY_LISTS.
  $async.Future<CreateListResponse> createList(
          $pb.ClientContext? ctx, CreateListRequest request) =>
      _client.invoke<CreateListResponse>(
          ctx, 'NoteListService', 'CreateList', request, CreateListResponse());

  /// Changes the name, description or whether it is public, of one of the
  /// caller's lists.
  /// Errors: LIST_NOT_FOUND, INVALID_NAME, DESCRIPTION_TOO_LONG.
  $async.Future<UpdateListResponse> updateList(
          $pb.ClientContext? ctx, UpdateListRequest request) =>
      _client.invoke<UpdateListResponse>(
          ctx, 'NoteListService', 'UpdateList', request, UpdateListResponse());

  /// Deletes one of the caller's lists.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<DeleteListResponse> deleteList(
          $pb.ClientContext? ctx, DeleteListRequest request) =>
      _client.invoke<DeleteListResponse>(
          ctx, 'NoteListService', 'DeleteList', request, DeleteListResponse());

  /// A list the caller owns, or a public one. Works anonymously.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<GetListResponse> getList(
          $pb.ClientContext? ctx, GetListRequest request) =>
      _client.invoke<GetListResponse>(
          ctx, 'NoteListService', 'GetList', request, GetListResponse());

  /// The lists of a user (all of them for the owner, public ones for
  /// others), in the owner's order. Works anonymously.
  /// Errors: USER_NOT_FOUND.
  $async.Future<ListListsResponse> listLists(
          $pb.ClientContext? ctx, ListListsRequest request) =>
      _client.invoke<ListListsResponse>(
          ctx, 'NoteListService', 'ListLists', request, ListListsResponse());

  /// Public lists the caller follows, most recently followed first.
  $async.Future<ListFollowedListsResponse> listFollowedLists(
          $pb.ClientContext? ctx, ListFollowedListsRequest request) =>
      _client.invoke<ListFollowedListsResponse>(ctx, 'NoteListService',
          'ListFollowedLists', request, ListFollowedListsResponse());

  /// Public lists the caller is a member of.
  $async.Future<ListListsContainingMeResponse> listListsContainingMe(
          $pb.ClientContext? ctx, ListListsContainingMeRequest request) =>
      _client.invoke<ListListsContainingMeResponse>(ctx, 'NoteListService',
          'ListListsContainingMe', request, ListListsContainingMeResponse());

  /// Adds accounts to one of the caller's lists (at most 50 per call).
  /// Errors: LIST_NOT_FOUND, USER_NOT_FOUND (also across a block),
  /// MEMBER_NOT_ALLOWED (a locked account that does not let the caller follow
  /// it, on a public list).
  $async.Future<AddListMembersResponse> addListMembers(
          $pb.ClientContext? ctx, AddListMembersRequest request) =>
      _client.invoke<AddListMembersResponse>(ctx, 'NoteListService',
          'AddListMembers', request, AddListMembersResponse());

  /// Takes accounts off one of the caller's lists. Succeeds for accounts that
  /// were not on it.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<RemoveListMembersResponse> removeListMembers(
          $pb.ClientContext? ctx, RemoveListMembersRequest request) =>
      _client.invoke<RemoveListMembersResponse>(ctx, 'NoteListService',
          'RemoveListMembers', request, RemoveListMembersResponse());

  /// Members, most recently added first (people hidden from the caller by a
  /// block left out). Works anonymously for public lists.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<ListListMembersResponse> listListMembers(
          $pb.ClientContext? ctx, ListListMembersRequest request) =>
      _client.invoke<ListListMembersResponse>(ctx, 'NoteListService',
          'ListListMembers', request, ListListMembersResponse());

  /// Takes the caller off someone's public list.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<LeaveListResponse> leaveList(
          $pb.ClientContext? ctx, LeaveListRequest request) =>
      _client.invoke<LeaveListResponse>(
          ctx, 'NoteListService', 'LeaveList', request, LeaveListResponse());

  /// Follows a public list of someone else.
  /// Errors: LIST_NOT_FOUND, CANNOT_FOLLOW_OWN_LIST, TOO_MANY_FOLLOWED_LISTS
  /// (200).
  $async.Future<FollowListResponse> followList(
          $pb.ClientContext? ctx, FollowListRequest request) =>
      _client.invoke<FollowListResponse>(
          ctx, 'NoteListService', 'FollowList', request, FollowListResponse());

  /// Unfollows a list. Succeeds when it was not followed.
  $async.Future<UnfollowListResponse> unfollowList(
          $pb.ClientContext? ctx, UnfollowListRequest request) =>
      _client.invoke<UnfollowListResponse>(ctx, 'NoteListService',
          'UnfollowList', request, UnfollowListResponse());

  /// Notes and renotes of the members as the caller may see them, newest
  /// first, plus replies among members. Works anonymously for public lists.
  /// Errors: LIST_NOT_FOUND.
  $async.Future<GetListTimelineResponse> getListTimeline(
          $pb.ClientContext? ctx, GetListTimelineRequest request) =>
      _client.invoke<GetListTimelineResponse>(ctx, 'NoteListService',
          'GetListTimeline', request, GetListTimelineResponse());
}

/// Antennas (アンテナ): saved searches that collect matching new notes into a
/// timeline of their own, as notes are posted (never by polling). A note
/// matches when its text contains every word of at least one keyword group
/// and none of the excluded words (case and width folded), it comes from the
/// chosen source, and the owner may see it. At most 5 antennas per person,
/// 10 groups of 5 words each (2–50 characters a word), 10 excluded words, 50
/// accounts. Each antenna keeps its latest 1000 notes. Only the owner sees an
/// antenna.
class AntennaServiceApi {
  final $pb.RpcClient _client;

  AntennaServiceApi(this._client);

  /// Creates an antenna.
  /// Errors: INVALID_NAME (1–30), INVALID_SOURCE, INVALID_USERS (an antenna of
  /// accounts names 1–50 of them), LIST_NOT_FOUND, USER_NOT_FOUND,
  /// TOO_MANY_ANTENNAS.
  $async.Future<CreateAntennaResponse> createAntenna(
          $pb.ClientContext? ctx, CreateAntennaRequest request) =>
      _client.invoke<CreateAntennaResponse>(ctx, 'AntennaService',
          'CreateAntenna', request, CreateAntennaResponse());

  /// Changes what the antenna collects from now on; what it collected stays.
  /// Errors: ANTENNA_NOT_FOUND and CreateAntenna's.
  $async.Future<UpdateAntennaResponse> updateAntenna(
          $pb.ClientContext? ctx, UpdateAntennaRequest request) =>
      _client.invoke<UpdateAntennaResponse>(ctx, 'AntennaService',
          'UpdateAntenna', request, UpdateAntennaResponse());

  /// Deletes an antenna with what it collected.
  /// Errors: ANTENNA_NOT_FOUND.
  $async.Future<DeleteAntennaResponse> deleteAntenna(
          $pb.ClientContext? ctx, DeleteAntennaRequest request) =>
      _client.invoke<DeleteAntennaResponse>(ctx, 'AntennaService',
          'DeleteAntenna', request, DeleteAntennaResponse());

  /// One antenna of the caller.
  /// Errors: ANTENNA_NOT_FOUND.
  $async.Future<GetAntennaResponse> getAntenna(
          $pb.ClientContext? ctx, GetAntennaRequest request) =>
      _client.invoke<GetAntennaResponse>(
          ctx, 'AntennaService', 'GetAntenna', request, GetAntennaResponse());

  /// The caller's antennas.
  $async.Future<ListAntennasResponse> listAntennas(
          $pb.ClientContext? ctx, ListAntennasRequest request) =>
      _client.invoke<ListAntennasResponse>(ctx, 'AntennaService',
          'ListAntennas', request, ListAntennasResponse());

  /// Collected notes the caller may still see, newest first.
  /// Errors: ANTENNA_NOT_FOUND.
  $async.Future<GetAntennaTimelineResponse> getAntennaTimeline(
          $pb.ClientContext? ctx, GetAntennaTimelineRequest request) =>
      _client.invoke<GetAntennaTimelineResponse>(ctx, 'AntennaService',
          'GetAntennaTimeline', request, GetAntennaTimelineResponse());
}

/// Channels (チャンネル): topic timelines anyone can post into, with a name,
/// description, banner and colour, pinned notes, followers, an owner and
/// moderators. A note belongs to at most one channel and is PUBLIC; channel
/// notes stay out of the home, following and global timelines unless the
/// reader follows the channel. Moderators (and the owner) pin notes and take
/// notes out of the channel; the owner names moderators and archives the
/// channel (read-only from then on). Reading works anonymously. At most 10
/// channels per owner.
class NoteChannelServiceApi {
  final $pb.RpcClient _client;

  NoteChannelServiceApi(this._client);

  /// Creates a channel owned by the caller.
  /// Errors: INVALID_NAME (1–50), DESCRIPTION_TOO_LONG (500), INVALID_COLOR,
  /// ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE (banner: a NOTE_IMAGE upload),
  /// ASSET_NOT_READY, TOO_MANY_CHANNELS.
  $async.Future<CreateChannelResponse> createChannel(
          $pb.ClientContext? ctx, CreateChannelRequest request) =>
      _client.invoke<CreateChannelResponse>(ctx, 'NoteChannelService',
          'CreateChannel', request, CreateChannelResponse());

  /// Owner and moderators.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_MODERATOR, CHANNEL_ARCHIVED and
  /// CreateChannel's.
  $async.Future<UpdateChannelResponse> updateChannel(
          $pb.ClientContext? ctx, UpdateChannelRequest request) =>
      _client.invoke<UpdateChannelResponse>(ctx, 'NoteChannelService',
          'UpdateChannel', request, UpdateChannelResponse());

  /// Owner only; `archived = false` opens it again.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_OWNER.
  $async.Future<ArchiveChannelResponse> archiveChannel(
          $pb.ClientContext? ctx, ArchiveChannelRequest request) =>
      _client.invoke<ArchiveChannelResponse>(ctx, 'NoteChannelService',
          'ArchiveChannel', request, ArchiveChannelResponse());

  /// One channel. Works anonymously.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<GetChannelResponse> getChannel(
          $pb.ClientContext? ctx, GetChannelRequest request) =>
      _client.invoke<GetChannelResponse>(ctx, 'NoteChannelService',
          'GetChannel', request, GetChannelResponse());

  /// Channels by filter, optionally matching a name. The followed and managed
  /// filters need a signed-in caller.
  /// Errors: QUERY_TOO_LONG.
  $async.Future<ListChannelsResponse> listChannels(
          $pb.ClientContext? ctx, ListChannelsRequest request) =>
      _client.invoke<ListChannelsResponse>(ctx, 'NoteChannelService',
          'ListChannels', request, ListChannelsResponse());

  /// Follows a channel: its notes join the caller's home timeline.
  /// Errors: CHANNEL_NOT_FOUND, TOO_MANY_FOLLOWED_CHANNELS (500).
  $async.Future<FollowChannelResponse> followChannel(
          $pb.ClientContext? ctx, FollowChannelRequest request) =>
      _client.invoke<FollowChannelResponse>(ctx, 'NoteChannelService',
          'FollowChannel', request, FollowChannelResponse());

  /// Unfollows a channel. Succeeds when it was not followed.
  $async.Future<UnfollowChannelResponse> unfollowChannel(
          $pb.ClientContext? ctx, UnfollowChannelRequest request) =>
      _client.invoke<UnfollowChannelResponse>(ctx, 'NoteChannelService',
          'UnfollowChannel', request, UnfollowChannelResponse());

  /// Owner only, at most 20 moderators.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_OWNER, USER_NOT_FOUND,
  /// TOO_MANY_MODERATORS.
  $async.Future<AddChannelModeratorResponse> addChannelModerator(
          $pb.ClientContext? ctx, AddChannelModeratorRequest request) =>
      _client.invoke<AddChannelModeratorResponse>(ctx, 'NoteChannelService',
          'AddChannelModerator', request, AddChannelModeratorResponse());

  /// The owner removes anyone; a moderator removes themself.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_OWNER.
  $async.Future<RemoveChannelModeratorResponse> removeChannelModerator(
          $pb.ClientContext? ctx, RemoveChannelModeratorRequest request) =>
      _client.invoke<RemoveChannelModeratorResponse>(ctx, 'NoteChannelService',
          'RemoveChannelModerator', request, RemoveChannelModeratorResponse());

  /// The moderators of a channel.
  $async.Future<ListChannelModeratorsResponse> listChannelModerators(
          $pb.ClientContext? ctx, ListChannelModeratorsRequest request) =>
      _client.invoke<ListChannelModeratorsResponse>(ctx, 'NoteChannelService',
          'ListChannelModerators', request, ListChannelModeratorsResponse());

  /// Up to 5 pinned notes, latest first.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_MODERATOR, NOTE_NOT_FOUND (also a
  /// note of another channel), TOO_MANY_PINNED.
  $async.Future<PinChannelNoteResponse> pinChannelNote(
          $pb.ClientContext? ctx, PinChannelNoteRequest request) =>
      _client.invoke<PinChannelNoteResponse>(ctx, 'NoteChannelService',
          'PinChannelNote', request, PinChannelNoteResponse());

  /// Takes a note off the channel's pins. Succeeds when it was not pinned.
  $async.Future<UnpinChannelNoteResponse> unpinChannelNote(
          $pb.ClientContext? ctx, UnpinChannelNoteRequest request) =>
      _client.invoke<UnpinChannelNoteResponse>(ctx, 'NoteChannelService',
          'UnpinChannelNote', request, UnpinChannelNoteResponse());

  /// Takes a note out of the channel (it stays on its author's profile).
  /// The author is told.
  /// Errors: CHANNEL_NOT_FOUND, NOT_CHANNEL_MODERATOR, NOTE_NOT_FOUND.
  $async.Future<RemoveChannelNoteResponse> removeChannelNote(
          $pb.ClientContext? ctx, RemoveChannelNoteRequest request) =>
      _client.invoke<RemoveChannelNoteResponse>(ctx, 'NoteChannelService',
          'RemoveChannelNote', request, RemoveChannelNoteResponse());

  /// The channel's notes the caller may see, newest first; its pinned notes
  /// on the first page.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<GetChannelTimelineResponse> getChannelTimeline(
          $pb.ClientContext? ctx, GetChannelTimelineRequest request) =>
      _client.invoke<GetChannelTimelineResponse>(ctx, 'NoteChannelService',
          'GetChannelTimeline', request, GetChannelTimelineResponse());
}

/// Clips (クリップ): curated collections of notes, public or private, with a
/// description. A public clip shows on its owner's profile and counts
/// towards the clip count of every note in it. A clip only ever shows each
/// reader the notes they may see (its counts too). At most 100 clips of
/// 1000 notes each.
class ClipServiceApi {
  final $pb.RpcClient _client;

  ClipServiceApi(this._client);

  /// Creates a clip.
  /// Errors: INVALID_NAME (1–50), DESCRIPTION_TOO_LONG (500), TOO_MANY_CLIPS.
  $async.Future<CreateClipResponse> createClip(
          $pb.ClientContext? ctx, CreateClipRequest request) =>
      _client.invoke<CreateClipResponse>(
          ctx, 'ClipService', 'CreateClip', request, CreateClipResponse());

  /// Changes the name, description or whether it is public, of one of the
  /// caller's clips.
  /// Errors: CLIP_NOT_FOUND, INVALID_NAME, DESCRIPTION_TOO_LONG.
  $async.Future<UpdateClipResponse> updateClip(
          $pb.ClientContext? ctx, UpdateClipRequest request) =>
      _client.invoke<UpdateClipResponse>(
          ctx, 'ClipService', 'UpdateClip', request, UpdateClipResponse());

  /// Deletes one of the caller's clips; the notes in it stay.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<DeleteClipResponse> deleteClip(
          $pb.ClientContext? ctx, DeleteClipRequest request) =>
      _client.invoke<DeleteClipResponse>(
          ctx, 'ClipService', 'DeleteClip', request, DeleteClipResponse());

  /// The caller's own clip, or a public one. Works anonymously.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<GetClipResponse> getClip(
          $pb.ClientContext? ctx, GetClipRequest request) =>
      _client.invoke<GetClipResponse>(
          ctx, 'ClipService', 'GetClip', request, GetClipResponse());

  /// A user's clips (all for the owner, public ones for others), latest
  /// changed first. Works anonymously.
  /// Errors: USER_NOT_FOUND.
  $async.Future<ListClipsResponse> listClips(
          $pb.ClientContext? ctx, ListClipsRequest request) =>
      _client.invoke<ListClipsResponse>(
          ctx, 'ClipService', 'ListClips', request, ListClipsResponse());

  /// Errors: CLIP_NOT_FOUND, NOTE_NOT_FOUND, TOO_MANY_CLIPPED_NOTES,
  /// RATE_LIMITED. Adding twice changes nothing.
  $async.Future<AddNoteToClipResponse> addNoteToClip(
          $pb.ClientContext? ctx, AddNoteToClipRequest request) =>
      _client.invoke<AddNoteToClipResponse>(ctx, 'ClipService', 'AddNoteToClip',
          request, AddNoteToClipResponse());

  /// Takes a note out of one of the caller's clips.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<RemoveNoteFromClipResponse> removeNoteFromClip(
          $pb.ClientContext? ctx, RemoveNoteFromClipRequest request) =>
      _client.invoke<RemoveNoteFromClipResponse>(ctx, 'ClipService',
          'RemoveNoteFromClip', request, RemoveNoteFromClipResponse());

  /// The notes of a clip the caller may see, most recently added first.
  /// Errors: CLIP_NOT_FOUND.
  $async.Future<GetClipNotesResponse> getClipNotes(
          $pb.ClientContext? ctx, GetClipNotesRequest request) =>
      _client.invoke<GetClipNotesResponse>(
          ctx, 'ClipService', 'GetClipNotes', request, GetClipNotesResponse());

  /// Public clips that hold a note (and the caller's own ones), latest first.
  /// Errors: NOTE_NOT_FOUND.
  $async.Future<ListNoteClipsResponse> listNoteClips(
          $pb.ClientContext? ctx, ListNoteClipsRequest request) =>
      _client.invoke<ListNoteClipsResponse>(ctx, 'ClipService', 'ListNoteClips',
          request, ListNoteClipsResponse());
}

/// What the caller does not want to see in timelines: muted words (plain, or
/// regular expressions run by a linear-time engine), conversations they
/// muted (no notifications from replies and mentions in them), and people
/// whose renotes they hide. Muting accounts themselves is the social domain's
/// (tokuly.social.v1 follow mutes), which timelines apply too. Only the caller
/// ever sees their mutes. Every RPC needs a signed-in caller.
class NoteMuteServiceApi {
  final $pb.RpcClient _client;

  NoteMuteServiceApi(this._client);

  /// The caller's muted words, hidden renotes and muted conversations.
  $async.Future<GetMuteSettingsResponse> getMuteSettings(
          $pb.ClientContext? ctx, GetMuteSettingsRequest request) =>
      _client.invoke<GetMuteSettingsResponse>(ctx, 'NoteMuteService',
          'GetMuteSettings', request, GetMuteSettingsResponse());

  /// Replaces the muted words. At most 100, each 1–100 characters; a regular
  /// expression must compile within the engine's size limit.
  /// Errors: INVALID_MUTED_WORD.
  $async.Future<UpdateMutedWordsResponse> updateMutedWords(
          $pb.ClientContext? ctx, UpdateMutedWordsRequest request) =>
      _client.invoke<UpdateMutedWordsResponse>(ctx, 'NoteMuteService',
          'UpdateMutedWords', request, UpdateMutedWordsResponse());

  /// Mutes the conversation a note is in.
  /// Errors: NOTE_NOT_FOUND, TOO_MANY_MUTED_THREADS (1000).
  $async.Future<MuteThreadResponse> muteThread(
          $pb.ClientContext? ctx, MuteThreadRequest request) =>
      _client.invoke<MuteThreadResponse>(
          ctx, 'NoteMuteService', 'MuteThread', request, MuteThreadResponse());

  /// Unmutes a conversation. Succeeds when it was not muted.
  $async.Future<UnmuteThreadResponse> unmuteThread(
          $pb.ClientContext? ctx, UnmuteThreadRequest request) =>
      _client.invoke<UnmuteThreadResponse>(ctx, 'NoteMuteService',
          'UnmuteThread', request, UnmuteThreadResponse());

  /// Hides the renotes of one account from the caller's timelines.
  /// Errors: USER_NOT_FOUND, TOO_MANY_RENOTE_MUTES (1000).
  $async.Future<HideRenotesFromResponse> hideRenotesFrom(
          $pb.ClientContext? ctx, HideRenotesFromRequest request) =>
      _client.invoke<HideRenotesFromResponse>(ctx, 'NoteMuteService',
          'HideRenotesFrom', request, HideRenotesFromResponse());

  /// Shows an account's renotes again. Succeeds when they were not hidden.
  $async.Future<ShowRenotesFromResponse> showRenotesFrom(
          $pb.ClientContext? ctx, ShowRenotesFromRequest request) =>
      _client.invoke<ShowRenotesFromResponse>(ctx, 'NoteMuteService',
          'ShowRenotesFrom', request, ShowRenotesFromResponse());
}

/// Stories (記憶): a title plus 1–10 photos or videos, shown to the owner's
/// friends for 24 hours and then kept in the owner's archive.
///
/// Who may see a story:
/// - the owner, always (the archive);
/// - friends of the owner (never across a block), while the story is live
///   or for as long as the owner keeps it in a highlight — and, for a
///   CLOSE_FRIENDS story, only the friends the owner chose.
/// Everyone else gets STORY_NOT_FOUND. Every RPC needs a signed-in caller.
/// Replies to a story are ordinary direct messages (tokuly.chat.v1) that
/// quote it.
class StoryServiceApi {
  final $pb.RpcClient _client;

  StoryServiceApi(this._client);

  /// Posts a story.
  /// Errors: TITLE_TOO_LONG, CAPTION_TOO_LONG, ATTACHMENT_UNSUPPORTED (not an
  /// image or a video), ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_READY,
  /// ASSET_FAILED, AUDIENCE_EMPTY, AUDIENCE_TOO_LARGE, AUDIENCE_NOT_FRIENDS,
  /// REQUEST_IN_PROGRESS.
  $async.Future<CreateStoryResponse> createStory(
          $pb.ClientContext? ctx, CreateStoryRequest request) =>
      _client.invoke<CreateStoryResponse>(
          ctx, 'StoryService', 'CreateStory', request, CreateStoryResponse());

  /// Deletes one of the caller's stories, live or archived, from everywhere
  /// (highlights included).
  /// Errors: STORY_NOT_FOUND.
  $async.Future<DeleteStoryResponse> deleteStory(
          $pb.ClientContext? ctx, DeleteStoryRequest request) =>
      _client.invoke<DeleteStoryResponse>(
          ctx, 'StoryService', 'DeleteStory', request, DeleteStoryResponse());

  /// One story.
  /// Errors: STORY_NOT_FOUND.
  $async.Future<GetStoryResponse> getStory(
          $pb.ClientContext? ctx, GetStoryRequest request) =>
      _client.invoke<GetStoryResponse>(
          ctx, 'StoryService', 'GetStory', request, GetStoryResponse());

  /// The story tray: the caller and every friend with live stories the
  /// caller may see. The caller's own reel comes first, then friends with
  /// stories the caller has not seen, then the rest; newest first within
  /// each group.
  $async.Future<GetStoryTrayResponse> getStoryTray(
          $pb.ClientContext? ctx, GetStoryTrayRequest request) =>
      _client.invoke<GetStoryTrayResponse>(
          ctx, 'StoryService', 'GetStoryTray', request, GetStoryTrayResponse());

  /// The live stories of one user that the caller may see, oldest first
  /// (the order they play in). Empty when there are none to show.
  $async.Future<ListUserStoriesResponse> listUserStories(
          $pb.ClientContext? ctx, ListUserStoriesRequest request) =>
      _client.invoke<ListUserStoriesResponse>(ctx, 'StoryService',
          'ListUserStories', request, ListUserStoriesResponse());

  /// Records that the caller watched a story. The first time counts as a
  /// view and adds the caller to the owner's viewer list; the owner's own
  /// views are ignored.
  /// Errors: STORY_NOT_FOUND.
  $async.Future<MarkStoryViewedResponse> markStoryViewed(
          $pb.ClientContext? ctx, MarkStoryViewedRequest request) =>
      _client.invoke<MarkStoryViewedResponse>(ctx, 'StoryService',
          'MarkStoryViewed', request, MarkStoryViewedResponse());

  /// Who watched one of the caller's stories and how they reacted, most
  /// recent first.
  /// Errors: STORY_NOT_FOUND (also for other people's stories).
  $async.Future<ListStoryViewersResponse> listStoryViewers(
          $pb.ClientContext? ctx, ListStoryViewersRequest request) =>
      _client.invoke<ListStoryViewersResponse>(ctx, 'StoryService',
          'ListStoryViewers', request, ListStoryViewersResponse());

  /// Reacts to a friend's story with one emoji; reacting again replaces the
  /// emoji. Reacting also counts as having watched the story.
  /// Errors: STORY_NOT_FOUND, INVALID_REACTION, CANNOT_REACT_TO_OWN_STORY.
  $async.Future<ReactToStoryResponse> reactToStory(
          $pb.ClientContext? ctx, ReactToStoryRequest request) =>
      _client.invoke<ReactToStoryResponse>(
          ctx, 'StoryService', 'ReactToStory', request, ReactToStoryResponse());

  /// Takes the caller's reaction back. Succeeds when there was none.
  /// Errors: STORY_NOT_FOUND.
  $async.Future<RemoveStoryReactionResponse> removeStoryReaction(
          $pb.ClientContext? ctx, RemoveStoryReactionRequest request) =>
      _client.invoke<RemoveStoryReactionResponse>(ctx, 'StoryService',
          'RemoveStoryReaction', request, RemoveStoryReactionResponse());

  /// The days of one month on which the caller posted stories, for the
  /// archive calendar. Days are counted in the caller's time zone.
  /// Errors: INVALID_MONTH.
  $async.Future<GetStoryCalendarResponse> getStoryCalendar(
          $pb.ClientContext? ctx, GetStoryCalendarRequest request) =>
      _client.invoke<GetStoryCalendarResponse>(ctx, 'StoryService',
          'GetStoryCalendar', request, GetStoryCalendarResponse());

  /// The caller's own stories, live and archived, newest first; optionally
  /// only those of one day.
  /// Errors: INVALID_DATE.
  $async.Future<ListArchivedStoriesResponse> listArchivedStories(
          $pb.ClientContext? ctx, ListArchivedStoriesRequest request) =>
      _client.invoke<ListArchivedStoriesResponse>(ctx, 'StoryService',
          'ListArchivedStories', request, ListArchivedStoriesResponse());

  /// Creates a highlight: a titled group of the caller's stories that stays
  /// on their profile.
  /// Errors: TITLE_INVALID, HIGHLIGHT_EMPTY, TOO_MANY_STORIES,
  /// TOO_MANY_HIGHLIGHTS, STORY_NOT_FOUND (a story that is not the caller's).
  $async.Future<CreateHighlightResponse> createHighlight(
          $pb.ClientContext? ctx, CreateHighlightRequest request) =>
      _client.invoke<CreateHighlightResponse>(ctx, 'StoryService',
          'CreateHighlight', request, CreateHighlightResponse());

  /// Replaces the title and the stories of a highlight.
  /// Errors: HIGHLIGHT_NOT_FOUND, TITLE_INVALID, HIGHLIGHT_EMPTY,
  /// TOO_MANY_STORIES, STORY_NOT_FOUND.
  $async.Future<UpdateHighlightResponse> updateHighlight(
          $pb.ClientContext? ctx, UpdateHighlightRequest request) =>
      _client.invoke<UpdateHighlightResponse>(ctx, 'StoryService',
          'UpdateHighlight', request, UpdateHighlightResponse());

  /// Removes a highlight from the profile. Its stories stay in the archive.
  /// Errors: HIGHLIGHT_NOT_FOUND.
  $async.Future<DeleteHighlightResponse> deleteHighlight(
          $pb.ClientContext? ctx, DeleteHighlightRequest request) =>
      _client.invoke<DeleteHighlightResponse>(ctx, 'StoryService',
          'DeleteHighlight', request, DeleteHighlightResponse());

  /// Sets the order of the caller's highlights on their profile. The request
  /// must name each of them exactly once.
  /// Errors: HIGHLIGHTS_MISMATCH.
  $async.Future<ReorderHighlightsResponse> reorderHighlights(
          $pb.ClientContext? ctx, ReorderHighlightsRequest request) =>
      _client.invoke<ReorderHighlightsResponse>(ctx, 'StoryService',
          'ReorderHighlights', request, ReorderHighlightsResponse());

  /// The highlights on a user's profile that hold at least one story the
  /// caller may see. Empty for people who are not the user's friends.
  $async.Future<ListHighlightsResponse> listHighlights(
          $pb.ClientContext? ctx, ListHighlightsRequest request) =>
      _client.invoke<ListHighlightsResponse>(ctx, 'StoryService',
          'ListHighlights', request, ListHighlightsResponse());

  /// One highlight with the stories in it that the caller may see.
  /// Errors: HIGHLIGHT_NOT_FOUND.
  $async.Future<GetHighlightResponse> getHighlight(
          $pb.ClientContext? ctx, GetHighlightRequest request) =>
      _client.invoke<GetHighlightResponse>(
          ctx, 'StoryService', 'GetHighlight', request, GetHighlightResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
