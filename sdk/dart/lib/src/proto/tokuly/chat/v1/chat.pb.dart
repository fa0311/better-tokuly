// This is a generated file - do not edit.
//
// Generated from tokuly/chat/v1/chat.proto.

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
import 'chat.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'chat.pbenum.dart';

class Conversation extends $pb.GeneratedMessage {
  factory Conversation({
    $core.String? id,
    ConversationKind? kind,
    $core.String? name,
    $0.Image? icon,
    $core.int? memberCount,
    $core.Iterable<$0.UserSummary>? members,
    Message? lastMessage,
    $fixnum.Int64? lastSeq,
    $1.Timestamp? lastActivityAt,
    $1.Timestamp? createdAt,
    $core.bool? readOnly,
    $core.String? activeCallId,
    ViewerState? viewer,
  }) {
    final result = Conversation._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (icon != null) result.icon = icon;
    if (memberCount != null) result.memberCount = memberCount;
    if (members != null) result.members.addAll(members);
    if (lastMessage != null) result.lastMessage = lastMessage;
    if (lastSeq != null) result.lastSeq = lastSeq;
    if (lastActivityAt != null) result.lastActivityAt = lastActivityAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (readOnly != null) result.readOnly = readOnly;
    if (activeCallId != null) result.activeCallId = activeCallId;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  Conversation._();

  factory Conversation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Conversation()..mergeFromBuffer(data, registry);
  factory Conversation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Conversation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Conversation',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Conversation.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ConversationKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: ConversationKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'memberCount')
    ..pPM<$0.UserSummary>(6, _omitFieldNames ? '' : 'members',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Message>(7, _omitFieldNames ? '' : 'lastMessage',
        subBuilder: Message.$_createMessage)
    ..aInt64(8, _omitFieldNames ? '' : 'lastSeq')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'lastActivityAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(11, _omitFieldNames ? '' : 'readOnly')
    ..aOS(12, _omitFieldNames ? '' : 'activeCallId')
    ..aOM<ViewerState>(15, _omitFieldNames ? '' : 'viewer',
        subBuilder: ViewerState.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Conversation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Conversation copyWith(void Function(Conversation) updates) =>
      super.copyWith((message) => updates(message as Conversation))
          as Conversation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Conversation() / Conversation.new instead')
  static Conversation create() => Conversation._();
  static $pb.GeneratedMessage $_createMessage() => Conversation._();
  @$core.override
  Conversation createEmptyInstance() => Conversation._();
  @$core.pragma('dart2js:noInline')
  static Conversation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Conversation>(
          Conversation.$_createMessage);
  static Conversation? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ConversationKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(ConversationKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Group name. Empty for direct conversations: clients show the other member.
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// Group icon, when one was set.
  @$pb.TagNumber(4)
  $0.Image get icon => $_getN(3);
  @$pb.TagNumber(4)
  set icon($0.Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasIcon() => $_has(3);
  @$pb.TagNumber(4)
  void clearIcon() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Image ensureIcon() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.int get memberCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set memberCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMemberCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemberCount() => $_clearField(5);

  /// Direct: both members. Group: up to four members (longest standing first)
  /// for an avatar collage; the full list comes from ListMembers.
  @$pb.TagNumber(6)
  $pb.PbList<$0.UserSummary> get members => $_getList(5);

  /// Latest message the viewer may see. Unset when there is none.
  @$pb.TagNumber(7)
  Message get lastMessage => $_getN(6);
  @$pb.TagNumber(7)
  set lastMessage(Message value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLastMessage() => $_has(6);
  @$pb.TagNumber(7)
  void clearLastMessage() => $_clearField(7);
  @$pb.TagNumber(7)
  Message ensureLastMessage() => $_ensure(6);

  /// Sequence number of the latest message.
  @$pb.TagNumber(8)
  $fixnum.Int64 get lastSeq => $_getI64(7);
  @$pb.TagNumber(8)
  set lastSeq($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLastSeq() => $_has(7);
  @$pb.TagNumber(8)
  void clearLastSeq() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get lastActivityAt => $_getN(8);
  @$pb.TagNumber(9)
  set lastActivityAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasLastActivityAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearLastActivityAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureLastActivityAt() => $_ensure(8);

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

  /// Direct only: nobody can send here, because one of the two blocked the
  /// other or the other account no longer exists.
  @$pb.TagNumber(11)
  $core.bool get readOnly => $_getBF(10);
  @$pb.TagNumber(11)
  set readOnly($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasReadOnly() => $_has(10);
  @$pb.TagNumber(11)
  void clearReadOnly() => $_clearField(11);

  /// The call currently ringing or running in this conversation, if any.
  @$pb.TagNumber(12)
  $core.String get activeCallId => $_getSZ(11);
  @$pb.TagNumber(12)
  set activeCallId($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasActiveCallId() => $_has(11);
  @$pb.TagNumber(12)
  void clearActiveCallId() => $_clearField(12);

  /// The viewer's private state. Set in RPC responses and in events built for
  /// one user (see `ConversationUpdated`).
  @$pb.TagNumber(15)
  ViewerState get viewer => $_getN(12);
  @$pb.TagNumber(15)
  set viewer(ViewerState value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasViewer() => $_has(12);
  @$pb.TagNumber(15)
  void clearViewer() => $_clearField(15);
  @$pb.TagNumber(15)
  ViewerState ensureViewer() => $_ensure(12);
}

/// What only the viewing member knows about a conversation.
class ViewerState extends $pb.GeneratedMessage {
  factory ViewerState({
    MemberRole? role,
    RequestState? requestState,
    $core.int? unreadCount,
    $core.int? unreadMentionCount,
    $fixnum.Int64? readSeq,
    $core.bool? pinned,
    $core.bool? muted,
    $1.Timestamp? mutedUntil,
    $core.bool? archived,
    $core.bool? hidden,
    $1.Timestamp? joinedAt,
    $fixnum.Int64? historyFromSeq,
    $core.int? requestMessagesLeft,
  }) {
    final result = ViewerState._();
    if (role != null) result.role = role;
    if (requestState != null) result.requestState = requestState;
    if (unreadCount != null) result.unreadCount = unreadCount;
    if (unreadMentionCount != null)
      result.unreadMentionCount = unreadMentionCount;
    if (readSeq != null) result.readSeq = readSeq;
    if (pinned != null) result.pinned = pinned;
    if (muted != null) result.muted = muted;
    if (mutedUntil != null) result.mutedUntil = mutedUntil;
    if (archived != null) result.archived = archived;
    if (hidden != null) result.hidden = hidden;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (historyFromSeq != null) result.historyFromSeq = historyFromSeq;
    if (requestMessagesLeft != null)
      result.requestMessagesLeft = requestMessagesLeft;
    return result;
  }

  ViewerState._();

  factory ViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ViewerState()..mergeFromBuffer(data, registry);
  factory ViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ViewerState',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ViewerState.$_createMessage)
    ..aE<MemberRole>(1, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..aE<RequestState>(2, _omitFieldNames ? '' : 'requestState',
        enumValues: RequestState.values)
    ..aI(3, _omitFieldNames ? '' : 'unreadCount')
    ..aI(4, _omitFieldNames ? '' : 'unreadMentionCount')
    ..aInt64(5, _omitFieldNames ? '' : 'readSeq')
    ..aOB(6, _omitFieldNames ? '' : 'pinned')
    ..aOB(7, _omitFieldNames ? '' : 'muted')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'mutedUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'archived')
    ..aOB(10, _omitFieldNames ? '' : 'hidden')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(12, _omitFieldNames ? '' : 'historyFromSeq')
    ..aI(13, _omitFieldNames ? '' : 'requestMessagesLeft')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ViewerState copyWith(void Function(ViewerState) updates) =>
      super.copyWith((message) => updates(message as ViewerState))
          as ViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ViewerState() / ViewerState.new instead')
  static ViewerState create() => ViewerState._();
  static $pb.GeneratedMessage $_createMessage() => ViewerState._();
  @$core.override
  ViewerState createEmptyInstance() => ViewerState._();
  @$core.pragma('dart2js:noInline')
  static ViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ViewerState>(
          ViewerState.$_createMessage);
  static ViewerState? _defaultInstance;

  @$pb.TagNumber(1)
  MemberRole get role => $_getN(0);
  @$pb.TagNumber(1)
  set role(MemberRole value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRole() => $_has(0);
  @$pb.TagNumber(1)
  void clearRole() => $_clearField(1);

  @$pb.TagNumber(2)
  RequestState get requestState => $_getN(1);
  @$pb.TagNumber(2)
  set requestState(RequestState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRequestState() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequestState() => $_clearField(2);

  /// Messages after the read cursor that other people sent.
  @$pb.TagNumber(3)
  $core.int get unreadCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set unreadCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnreadCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnreadCount() => $_clearField(3);

  /// Unread messages that mention the viewer (or everyone).
  @$pb.TagNumber(4)
  $core.int get unreadMentionCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set unreadMentionCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUnreadMentionCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearUnreadMentionCount() => $_clearField(4);

  /// The viewer's read cursor.
  @$pb.TagNumber(5)
  $fixnum.Int64 get readSeq => $_getI64(4);
  @$pb.TagNumber(5)
  set readSeq($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReadSeq() => $_has(4);
  @$pb.TagNumber(5)
  void clearReadSeq() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get pinned => $_getBF(5);
  @$pb.TagNumber(6)
  set pinned($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPinned() => $_has(5);
  @$pb.TagNumber(6)
  void clearPinned() => $_clearField(6);

  /// A muted conversation still counts unread messages but does not notify,
  /// with one exception: a message that mentions the viewer by `@handle`
  /// (not `@all`) notifies anyway.
  @$pb.TagNumber(7)
  $core.bool get muted => $_getBF(6);
  @$pb.TagNumber(7)
  set muted($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMuted() => $_has(6);
  @$pb.TagNumber(7)
  void clearMuted() => $_clearField(7);

  /// When the mute ends by itself; unset for "until I unmute".
  @$pb.TagNumber(8)
  $1.Timestamp get mutedUntil => $_getN(7);
  @$pb.TagNumber(8)
  set mutedUntil($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasMutedUntil() => $_has(7);
  @$pb.TagNumber(8)
  void clearMutedUntil() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureMutedUntil() => $_ensure(7);

  @$pb.TagNumber(9)
  $core.bool get archived => $_getBF(8);
  @$pb.TagNumber(9)
  set archived($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasArchived() => $_has(8);
  @$pb.TagNumber(9)
  void clearArchived() => $_clearField(9);

  /// Hidden until the next message arrives.
  @$pb.TagNumber(10)
  $core.bool get hidden => $_getBF(9);
  @$pb.TagNumber(10)
  set hidden($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasHidden() => $_has(9);
  @$pb.TagNumber(10)
  void clearHidden() => $_clearField(10);

  @$pb.TagNumber(11)
  $1.Timestamp get joinedAt => $_getN(10);
  @$pb.TagNumber(11)
  set joinedAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasJoinedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearJoinedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureJoinedAt() => $_ensure(10);

  /// Messages with `seq` at or below this are not visible to the viewer
  /// (they joined later, or cleared the history).
  @$pb.TagNumber(12)
  $fixnum.Int64 get historyFromSeq => $_getI64(11);
  @$pb.TagNumber(12)
  set historyFromSeq($fixnum.Int64 value) => $_setInt64(11, value);
  @$pb.TagNumber(12)
  $core.bool hasHistoryFromSeq() => $_has(11);
  @$pb.TagNumber(12)
  void clearHistoryFromSeq() => $_clearField(12);

  /// Direct only, while the other side has not accepted the viewer's message
  /// request: how many more messages the viewer may send. -1 = no limit.
  @$pb.TagNumber(13)
  $core.int get requestMessagesLeft => $_getIZ(12);
  @$pb.TagNumber(13)
  set requestMessagesLeft($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasRequestMessagesLeft() => $_has(12);
  @$pb.TagNumber(13)
  void clearRequestMessagesLeft() => $_clearField(13);
}

class Member extends $pb.GeneratedMessage {
  factory Member({
    $0.UserSummary? user,
    MemberRole? role,
    $1.Timestamp? joinedAt,
    $core.String? addedById,
  }) {
    final result = Member._();
    if (user != null) result.user = user;
    if (role != null) result.role = role;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (addedById != null) result.addedById = addedById;
    return result;
  }

  Member._();

  factory Member.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Member()..mergeFromBuffer(data, registry);
  factory Member.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Member()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Member',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Member.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<MemberRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'addedById')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Member clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Member copyWith(void Function(Member) updates) =>
      super.copyWith((message) => updates(message as Member)) as Member;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Member() / Member.new instead')
  static Member create() => Member._();
  static $pb.GeneratedMessage $_createMessage() => Member._();
  @$core.override
  Member createEmptyInstance() => Member._();
  @$core.pragma('dart2js:noInline')
  static Member getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Member>(Member.$_createMessage);
  static Member? _defaultInstance;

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
  MemberRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(MemberRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get joinedAt => $_getN(2);
  @$pb.TagNumber(3)
  set joinedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasJoinedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearJoinedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureJoinedAt() => $_ensure(2);

  /// Who added the member; empty for the creator and direct conversations.
  @$pb.TagNumber(4)
  $core.String get addedById => $_getSZ(3);
  @$pb.TagNumber(4)
  set addedById($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAddedById() => $_has(3);
  @$pb.TagNumber(4)
  void clearAddedById() => $_clearField(4);
}

/// How far one member has read.
class ReadCursor extends $pb.GeneratedMessage {
  factory ReadCursor({
    $core.String? userId,
    $fixnum.Int64? readSeq,
    $1.Timestamp? readAt,
  }) {
    final result = ReadCursor._();
    if (userId != null) result.userId = userId;
    if (readSeq != null) result.readSeq = readSeq;
    if (readAt != null) result.readAt = readAt;
    return result;
  }

  ReadCursor._();

  factory ReadCursor.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadCursor()..mergeFromBuffer(data, registry);
  factory ReadCursor.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadCursor()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReadCursor',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReadCursor.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aInt64(2, _omitFieldNames ? '' : 'readSeq')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'readAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadCursor clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadCursor copyWith(void Function(ReadCursor) updates) =>
      super.copyWith((message) => updates(message as ReadCursor)) as ReadCursor;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReadCursor() / ReadCursor.new instead')
  static ReadCursor create() => ReadCursor._();
  static $pb.GeneratedMessage $_createMessage() => ReadCursor._();
  @$core.override
  ReadCursor createEmptyInstance() => ReadCursor._();
  @$core.pragma('dart2js:noInline')
  static ReadCursor getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReadCursor>(ReadCursor.$_createMessage);
  static ReadCursor? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get readSeq => $_getI64(1);
  @$pb.TagNumber(2)
  set readSeq($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReadSeq() => $_has(1);
  @$pb.TagNumber(2)
  void clearReadSeq() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get readAt => $_getN(2);
  @$pb.TagNumber(3)
  set readAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReadAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearReadAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureReadAt() => $_ensure(2);
}

/// Unread totals of one user.
class UnreadCounts extends $pb.GeneratedMessage {
  factory UnreadCounts({
    $core.int? badge,
    $core.int? unreadConversations,
    $core.int? pendingRequests,
    $core.int? archivedUnread,
  }) {
    final result = UnreadCounts._();
    if (badge != null) result.badge = badge;
    if (unreadConversations != null)
      result.unreadConversations = unreadConversations;
    if (pendingRequests != null) result.pendingRequests = pendingRequests;
    if (archivedUnread != null) result.archivedUnread = archivedUnread;
    return result;
  }

  UnreadCounts._();

  factory UnreadCounts.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnreadCounts()..mergeFromBuffer(data, registry);
  factory UnreadCounts.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnreadCounts()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnreadCounts',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UnreadCounts.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'badge')
    ..aI(2, _omitFieldNames ? '' : 'unreadConversations')
    ..aI(3, _omitFieldNames ? '' : 'pendingRequests')
    ..aI(4, _omitFieldNames ? '' : 'archivedUnread')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnreadCounts clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnreadCounts copyWith(void Function(UnreadCounts) updates) =>
      super.copyWith((message) => updates(message as UnreadCounts))
          as UnreadCounts;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnreadCounts() / UnreadCounts.new instead')
  static UnreadCounts create() => UnreadCounts._();
  static $pb.GeneratedMessage $_createMessage() => UnreadCounts._();
  @$core.override
  UnreadCounts createEmptyInstance() => UnreadCounts._();
  @$core.pragma('dart2js:noInline')
  static UnreadCounts getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnreadCounts>(
          UnreadCounts.$_createMessage);
  static UnreadCounts? _defaultInstance;

  /// Unread messages in inbox conversations that are not muted: the app badge.
  @$pb.TagNumber(1)
  $core.int get badge => $_getIZ(0);
  @$pb.TagNumber(1)
  set badge($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBadge() => $_has(0);
  @$pb.TagNumber(1)
  void clearBadge() => $_clearField(1);

  /// Inbox conversations with unread messages, muted ones included.
  @$pb.TagNumber(2)
  $core.int get unreadConversations => $_getIZ(1);
  @$pb.TagNumber(2)
  set unreadConversations($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnreadConversations() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnreadConversations() => $_clearField(2);

  /// Message requests waiting for an answer.
  @$pb.TagNumber(3)
  $core.int get pendingRequests => $_getIZ(2);
  @$pb.TagNumber(3)
  set pendingRequests($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPendingRequests() => $_has(2);
  @$pb.TagNumber(3)
  void clearPendingRequests() => $_clearField(3);

  /// Unread messages in archived conversations.
  @$pb.TagNumber(4)
  $core.int get archivedUnread => $_getIZ(3);
  @$pb.TagNumber(4)
  set archivedUnread($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasArchivedUnread() => $_has(3);
  @$pb.TagNumber(4)
  void clearArchivedUnread() => $_clearField(4);
}

/// Limits and optional features of this server.
class Capabilities extends $pb.GeneratedMessage {
  factory Capabilities({
    $core.int? maxTextLength,
    $core.int? maxAttachments,
    $core.int? maxGroupMembers,
    $core.int? editWindowSeconds,
    $core.int? requestMessageLimit,
    $core.int? maxPinnedMessages,
    $core.int? povAnswerSeconds,
    $core.int? povReplySeconds,
    $core.bool? callsEnabled,
    $core.int? ringSeconds,
    $core.bool? assistEnabled,
  }) {
    final result = Capabilities._();
    if (maxTextLength != null) result.maxTextLength = maxTextLength;
    if (maxAttachments != null) result.maxAttachments = maxAttachments;
    if (maxGroupMembers != null) result.maxGroupMembers = maxGroupMembers;
    if (editWindowSeconds != null) result.editWindowSeconds = editWindowSeconds;
    if (requestMessageLimit != null)
      result.requestMessageLimit = requestMessageLimit;
    if (maxPinnedMessages != null) result.maxPinnedMessages = maxPinnedMessages;
    if (povAnswerSeconds != null) result.povAnswerSeconds = povAnswerSeconds;
    if (povReplySeconds != null) result.povReplySeconds = povReplySeconds;
    if (callsEnabled != null) result.callsEnabled = callsEnabled;
    if (ringSeconds != null) result.ringSeconds = ringSeconds;
    if (assistEnabled != null) result.assistEnabled = assistEnabled;
    return result;
  }

  Capabilities._();

  factory Capabilities.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Capabilities()..mergeFromBuffer(data, registry);
  factory Capabilities.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Capabilities()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Capabilities',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Capabilities.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'maxTextLength')
    ..aI(2, _omitFieldNames ? '' : 'maxAttachments')
    ..aI(3, _omitFieldNames ? '' : 'maxGroupMembers')
    ..aI(4, _omitFieldNames ? '' : 'editWindowSeconds')
    ..aI(5, _omitFieldNames ? '' : 'requestMessageLimit')
    ..aI(6, _omitFieldNames ? '' : 'maxPinnedMessages')
    ..aI(7, _omitFieldNames ? '' : 'povAnswerSeconds')
    ..aI(8, _omitFieldNames ? '' : 'povReplySeconds')
    ..aOB(9, _omitFieldNames ? '' : 'callsEnabled')
    ..aI(10, _omitFieldNames ? '' : 'ringSeconds')
    ..aOB(11, _omitFieldNames ? '' : 'assistEnabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Capabilities clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Capabilities copyWith(void Function(Capabilities) updates) =>
      super.copyWith((message) => updates(message as Capabilities))
          as Capabilities;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Capabilities() / Capabilities.new instead')
  static Capabilities create() => Capabilities._();
  static $pb.GeneratedMessage $_createMessage() => Capabilities._();
  @$core.override
  Capabilities createEmptyInstance() => Capabilities._();
  @$core.pragma('dart2js:noInline')
  static Capabilities getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Capabilities>(
          Capabilities.$_createMessage);
  static Capabilities? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get maxTextLength => $_getIZ(0);
  @$pb.TagNumber(1)
  set maxTextLength($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMaxTextLength() => $_has(0);
  @$pb.TagNumber(1)
  void clearMaxTextLength() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get maxAttachments => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxAttachments($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxAttachments() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxAttachments() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get maxGroupMembers => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxGroupMembers($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxGroupMembers() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxGroupMembers() => $_clearField(3);

  /// How long after sending a message its text can still be edited.
  @$pb.TagNumber(4)
  $core.int get editWindowSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set editWindowSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEditWindowSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearEditWindowSeconds() => $_clearField(4);

  /// Messages a non-friend may send before their request is accepted.
  @$pb.TagNumber(5)
  $core.int get requestMessageLimit => $_getIZ(4);
  @$pb.TagNumber(5)
  set requestMessageLimit($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRequestMessageLimit() => $_has(4);
  @$pb.TagNumber(5)
  void clearRequestMessageLimit() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get maxPinnedMessages => $_getIZ(5);
  @$pb.TagNumber(6)
  set maxPinnedMessages($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMaxPinnedMessages() => $_has(5);
  @$pb.TagNumber(6)
  void clearMaxPinnedMessages() => $_clearField(6);

  /// How long a POV request can be answered, and how long an unsaved answer lives.
  @$pb.TagNumber(7)
  $core.int get povAnswerSeconds => $_getIZ(6);
  @$pb.TagNumber(7)
  set povAnswerSeconds($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPovAnswerSeconds() => $_has(6);
  @$pb.TagNumber(7)
  void clearPovAnswerSeconds() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get povReplySeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set povReplySeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPovReplySeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearPovReplySeconds() => $_clearField(8);

  /// Voice/video calls are configured (CallService works).
  @$pb.TagNumber(9)
  $core.bool get callsEnabled => $_getBF(8);
  @$pb.TagNumber(9)
  set callsEnabled($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCallsEnabled() => $_has(8);
  @$pb.TagNumber(9)
  void clearCallsEnabled() => $_clearField(9);

  /// How long an unanswered call rings.
  @$pb.TagNumber(10)
  $core.int get ringSeconds => $_getIZ(9);
  @$pb.TagNumber(10)
  set ringSeconds($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRingSeconds() => $_has(9);
  @$pb.TagNumber(10)
  void clearRingSeconds() => $_clearField(10);

  /// The AI assistant works for the caller: the operator enabled a provider
  /// they can use and they did not switch it off.
  @$pb.TagNumber(11)
  $core.bool get assistEnabled => $_getBF(10);
  @$pb.TagNumber(11)
  set assistEnabled($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasAssistEnabled() => $_has(10);
  @$pb.TagNumber(11)
  void clearAssistEnabled() => $_clearField(11);
}

class GetCapabilitiesRequest extends $pb.GeneratedMessage {
  factory GetCapabilitiesRequest() => GetCapabilitiesRequest._();

  GetCapabilitiesRequest._();

  factory GetCapabilitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCapabilitiesRequest()..mergeFromBuffer(data, registry);
  factory GetCapabilitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCapabilitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCapabilitiesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetCapabilitiesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCapabilitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCapabilitiesRequest copyWith(
          void Function(GetCapabilitiesRequest) updates) =>
      super.copyWith((message) => updates(message as GetCapabilitiesRequest))
          as GetCapabilitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCapabilitiesRequest() / GetCapabilitiesRequest.new instead')
  static GetCapabilitiesRequest create() => GetCapabilitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCapabilitiesRequest._();
  @$core.override
  GetCapabilitiesRequest createEmptyInstance() => GetCapabilitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCapabilitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCapabilitiesRequest>(
          GetCapabilitiesRequest.$_createMessage);
  static GetCapabilitiesRequest? _defaultInstance;
}

class GetCapabilitiesResponse extends $pb.GeneratedMessage {
  factory GetCapabilitiesResponse({
    Capabilities? capabilities,
  }) {
    final result = GetCapabilitiesResponse._();
    if (capabilities != null) result.capabilities = capabilities;
    return result;
  }

  GetCapabilitiesResponse._();

  factory GetCapabilitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCapabilitiesResponse()..mergeFromBuffer(data, registry);
  factory GetCapabilitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCapabilitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCapabilitiesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetCapabilitiesResponse.$_createMessage)
    ..aOM<Capabilities>(1, _omitFieldNames ? '' : 'capabilities',
        subBuilder: Capabilities.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCapabilitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCapabilitiesResponse copyWith(
          void Function(GetCapabilitiesResponse) updates) =>
      super.copyWith((message) => updates(message as GetCapabilitiesResponse))
          as GetCapabilitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCapabilitiesResponse() / GetCapabilitiesResponse.new instead')
  static GetCapabilitiesResponse create() => GetCapabilitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCapabilitiesResponse._();
  @$core.override
  GetCapabilitiesResponse createEmptyInstance() => GetCapabilitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCapabilitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCapabilitiesResponse>(
          GetCapabilitiesResponse.$_createMessage);
  static GetCapabilitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Capabilities get capabilities => $_getN(0);
  @$pb.TagNumber(1)
  set capabilities(Capabilities value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCapabilities() => $_has(0);
  @$pb.TagNumber(1)
  void clearCapabilities() => $_clearField(1);
  @$pb.TagNumber(1)
  Capabilities ensureCapabilities() => $_ensure(0);
}

class OpenDirectRequest extends $pb.GeneratedMessage {
  factory OpenDirectRequest({
    $core.String? userId,
  }) {
    final result = OpenDirectRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  OpenDirectRequest._();

  factory OpenDirectRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenDirectRequest()..mergeFromBuffer(data, registry);
  factory OpenDirectRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenDirectRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OpenDirectRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: OpenDirectRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenDirectRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenDirectRequest copyWith(void Function(OpenDirectRequest) updates) =>
      super.copyWith((message) => updates(message as OpenDirectRequest))
          as OpenDirectRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OpenDirectRequest() / OpenDirectRequest.new instead')
  static OpenDirectRequest create() => OpenDirectRequest._();
  static $pb.GeneratedMessage $_createMessage() => OpenDirectRequest._();
  @$core.override
  OpenDirectRequest createEmptyInstance() => OpenDirectRequest._();
  @$core.pragma('dart2js:noInline')
  static OpenDirectRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<OpenDirectRequest>(
          OpenDirectRequest.$_createMessage);
  static OpenDirectRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class OpenDirectResponse extends $pb.GeneratedMessage {
  factory OpenDirectResponse({
    Conversation? conversation,
  }) {
    final result = OpenDirectResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  OpenDirectResponse._();

  factory OpenDirectResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenDirectResponse()..mergeFromBuffer(data, registry);
  factory OpenDirectResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenDirectResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OpenDirectResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: OpenDirectResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenDirectResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenDirectResponse copyWith(void Function(OpenDirectResponse) updates) =>
      super.copyWith((message) => updates(message as OpenDirectResponse))
          as OpenDirectResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OpenDirectResponse() / OpenDirectResponse.new instead')
  static OpenDirectResponse create() => OpenDirectResponse._();
  static $pb.GeneratedMessage $_createMessage() => OpenDirectResponse._();
  @$core.override
  OpenDirectResponse createEmptyInstance() => OpenDirectResponse._();
  @$core.pragma('dart2js:noInline')
  static OpenDirectResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OpenDirectResponse>(
          OpenDirectResponse.$_createMessage);
  static OpenDirectResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class CreateGroupRequest extends $pb.GeneratedMessage {
  factory CreateGroupRequest({
    $core.String? name,
    $core.Iterable<$core.String>? memberIds,
    $core.String? iconAssetId,
  }) {
    final result = CreateGroupRequest._();
    if (name != null) result.name = name;
    if (memberIds != null) result.memberIds.addAll(memberIds);
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    return result;
  }

  CreateGroupRequest._();

  factory CreateGroupRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateGroupRequest()..mergeFromBuffer(data, registry);
  factory CreateGroupRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateGroupRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateGroupRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CreateGroupRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..pPS(2, _omitFieldNames ? '' : 'memberIds')
    ..aOS(3, _omitFieldNames ? '' : 'iconAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateGroupRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateGroupRequest copyWith(void Function(CreateGroupRequest) updates) =>
      super.copyWith((message) => updates(message as CreateGroupRequest))
          as CreateGroupRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateGroupRequest() / CreateGroupRequest.new instead')
  static CreateGroupRequest create() => CreateGroupRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateGroupRequest._();
  @$core.override
  CreateGroupRequest createEmptyInstance() => CreateGroupRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateGroupRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateGroupRequest>(
          CreateGroupRequest.$_createMessage);
  static CreateGroupRequest? _defaultInstance;

  /// 1-50 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Friends of the caller to start with (the caller is added automatically).
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get memberIds => $_getList(1);

  /// Optional icon: an image uploaded with ASSET_PURPOSE_AVATAR.
  @$pb.TagNumber(3)
  $core.String get iconAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set iconAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIconAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearIconAssetId() => $_clearField(3);
}

class CreateGroupResponse extends $pb.GeneratedMessage {
  factory CreateGroupResponse({
    Conversation? conversation,
  }) {
    final result = CreateGroupResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  CreateGroupResponse._();

  factory CreateGroupResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateGroupResponse()..mergeFromBuffer(data, registry);
  factory CreateGroupResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateGroupResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateGroupResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CreateGroupResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateGroupResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateGroupResponse copyWith(void Function(CreateGroupResponse) updates) =>
      super.copyWith((message) => updates(message as CreateGroupResponse))
          as CreateGroupResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateGroupResponse() / CreateGroupResponse.new instead')
  static CreateGroupResponse create() => CreateGroupResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateGroupResponse._();
  @$core.override
  CreateGroupResponse createEmptyInstance() => CreateGroupResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateGroupResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateGroupResponse>(
          CreateGroupResponse.$_createMessage);
  static CreateGroupResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class GetConversationRequest extends $pb.GeneratedMessage {
  factory GetConversationRequest({
    $core.String? conversationId,
  }) {
    final result = GetConversationRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    return result;
  }

  GetConversationRequest._();

  factory GetConversationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConversationRequest()..mergeFromBuffer(data, registry);
  factory GetConversationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConversationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetConversationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetConversationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConversationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConversationRequest copyWith(
          void Function(GetConversationRequest) updates) =>
      super.copyWith((message) => updates(message as GetConversationRequest))
          as GetConversationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetConversationRequest() / GetConversationRequest.new instead')
  static GetConversationRequest create() => GetConversationRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetConversationRequest._();
  @$core.override
  GetConversationRequest createEmptyInstance() => GetConversationRequest._();
  @$core.pragma('dart2js:noInline')
  static GetConversationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetConversationRequest>(
          GetConversationRequest.$_createMessage);
  static GetConversationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);
}

class GetConversationResponse extends $pb.GeneratedMessage {
  factory GetConversationResponse({
    Conversation? conversation,
    $core.Iterable<ReadCursor>? readCursors,
    $core.Iterable<$core.String>? presentUserIds,
    PovRequest? openPovRequest,
    Call? activeCall,
  }) {
    final result = GetConversationResponse._();
    if (conversation != null) result.conversation = conversation;
    if (readCursors != null) result.readCursors.addAll(readCursors);
    if (presentUserIds != null) result.presentUserIds.addAll(presentUserIds);
    if (openPovRequest != null) result.openPovRequest = openPovRequest;
    if (activeCall != null) result.activeCall = activeCall;
    return result;
  }

  GetConversationResponse._();

  factory GetConversationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConversationResponse()..mergeFromBuffer(data, registry);
  factory GetConversationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConversationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetConversationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetConversationResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..pPM<ReadCursor>(2, _omitFieldNames ? '' : 'readCursors',
        subBuilder: ReadCursor.$_createMessage)
    ..pPS(3, _omitFieldNames ? '' : 'presentUserIds')
    ..aOM<PovRequest>(4, _omitFieldNames ? '' : 'openPovRequest',
        subBuilder: PovRequest.$_createMessage)
    ..aOM<Call>(5, _omitFieldNames ? '' : 'activeCall',
        subBuilder: Call.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConversationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConversationResponse copyWith(
          void Function(GetConversationResponse) updates) =>
      super.copyWith((message) => updates(message as GetConversationResponse))
          as GetConversationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetConversationResponse() / GetConversationResponse.new instead')
  static GetConversationResponse create() => GetConversationResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetConversationResponse._();
  @$core.override
  GetConversationResponse createEmptyInstance() => GetConversationResponse._();
  @$core.pragma('dart2js:noInline')
  static GetConversationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetConversationResponse>(
          GetConversationResponse.$_createMessage);
  static GetConversationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);

  /// Read cursors of the members who accepted the conversation (at most 100),
  /// the viewer's own included.
  @$pb.TagNumber(2)
  $pb.PbList<ReadCursor> get readCursors => $_getList(1);

  /// Members who have the conversation open right now.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get presentUserIds => $_getList(2);

  /// The POV request currently waiting for an answer, if any.
  @$pb.TagNumber(4)
  PovRequest get openPovRequest => $_getN(3);
  @$pb.TagNumber(4)
  set openPovRequest(PovRequest value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasOpenPovRequest() => $_has(3);
  @$pb.TagNumber(4)
  void clearOpenPovRequest() => $_clearField(4);
  @$pb.TagNumber(4)
  PovRequest ensureOpenPovRequest() => $_ensure(3);

  /// The call currently ringing or running, if any.
  @$pb.TagNumber(5)
  Call get activeCall => $_getN(4);
  @$pb.TagNumber(5)
  set activeCall(Call value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasActiveCall() => $_has(4);
  @$pb.TagNumber(5)
  void clearActiveCall() => $_clearField(5);
  @$pb.TagNumber(5)
  Call ensureActiveCall() => $_ensure(4);
}

class ListConversationsRequest extends $pb.GeneratedMessage {
  factory ListConversationsRequest({
    ConversationFilter? filter,
    $0.PageRequest? page,
  }) {
    final result = ListConversationsRequest._();
    if (filter != null) result.filter = filter;
    if (page != null) result.page = page;
    return result;
  }

  ListConversationsRequest._();

  factory ListConversationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConversationsRequest()..mergeFromBuffer(data, registry);
  factory ListConversationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConversationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListConversationsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListConversationsRequest.$_createMessage)
    ..aE<ConversationFilter>(1, _omitFieldNames ? '' : 'filter',
        enumValues: ConversationFilter.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConversationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConversationsRequest copyWith(
          void Function(ListConversationsRequest) updates) =>
      super.copyWith((message) => updates(message as ListConversationsRequest))
          as ListConversationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListConversationsRequest() / ListConversationsRequest.new instead')
  static ListConversationsRequest create() => ListConversationsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListConversationsRequest._();
  @$core.override
  ListConversationsRequest createEmptyInstance() =>
      ListConversationsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListConversationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListConversationsRequest>(
          ListConversationsRequest.$_createMessage);
  static ListConversationsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ConversationFilter get filter => $_getN(0);
  @$pb.TagNumber(1)
  set filter(ConversationFilter value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFilter() => $_has(0);
  @$pb.TagNumber(1)
  void clearFilter() => $_clearField(1);

  /// Default 30, at most 100.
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

class ListConversationsResponse extends $pb.GeneratedMessage {
  factory ListConversationsResponse({
    $core.Iterable<Conversation>? conversations,
    $0.PageInfo? page,
    UnreadCounts? unread,
  }) {
    final result = ListConversationsResponse._();
    if (conversations != null) result.conversations.addAll(conversations);
    if (page != null) result.page = page;
    if (unread != null) result.unread = unread;
    return result;
  }

  ListConversationsResponse._();

  factory ListConversationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConversationsResponse()..mergeFromBuffer(data, registry);
  factory ListConversationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListConversationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListConversationsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListConversationsResponse.$_createMessage)
    ..pPM<Conversation>(1, _omitFieldNames ? '' : 'conversations',
        subBuilder: Conversation.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOM<UnreadCounts>(3, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConversationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListConversationsResponse copyWith(
          void Function(ListConversationsResponse) updates) =>
      super.copyWith((message) => updates(message as ListConversationsResponse))
          as ListConversationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListConversationsResponse() / ListConversationsResponse.new instead')
  static ListConversationsResponse create() => ListConversationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListConversationsResponse._();
  @$core.override
  ListConversationsResponse createEmptyInstance() =>
      ListConversationsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListConversationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListConversationsResponse>(
          ListConversationsResponse.$_createMessage);
  static ListConversationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Conversation> get conversations => $_getList(0);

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
  UnreadCounts get unread => $_getN(2);
  @$pb.TagNumber(3)
  set unread(UnreadCounts value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);
  @$pb.TagNumber(3)
  UnreadCounts ensureUnread() => $_ensure(2);
}

class UpdateGroupRequest extends $pb.GeneratedMessage {
  factory UpdateGroupRequest({
    $core.String? conversationId,
    $core.String? name,
    $core.String? iconAssetId,
  }) {
    final result = UpdateGroupRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (name != null) result.name = name;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    return result;
  }

  UpdateGroupRequest._();

  factory UpdateGroupRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateGroupRequest()..mergeFromBuffer(data, registry);
  factory UpdateGroupRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateGroupRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateGroupRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdateGroupRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'iconAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateGroupRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateGroupRequest copyWith(void Function(UpdateGroupRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateGroupRequest))
          as UpdateGroupRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateGroupRequest() / UpdateGroupRequest.new instead')
  static UpdateGroupRequest create() => UpdateGroupRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateGroupRequest._();
  @$core.override
  UpdateGroupRequest createEmptyInstance() => UpdateGroupRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateGroupRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateGroupRequest>(
          UpdateGroupRequest.$_createMessage);
  static UpdateGroupRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// A new icon (ASSET_PURPOSE_AVATAR image); the empty string removes it.
  @$pb.TagNumber(3)
  $core.String get iconAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set iconAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIconAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearIconAssetId() => $_clearField(3);
}

class UpdateGroupResponse extends $pb.GeneratedMessage {
  factory UpdateGroupResponse({
    Conversation? conversation,
  }) {
    final result = UpdateGroupResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  UpdateGroupResponse._();

  factory UpdateGroupResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateGroupResponse()..mergeFromBuffer(data, registry);
  factory UpdateGroupResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateGroupResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateGroupResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdateGroupResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateGroupResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateGroupResponse copyWith(void Function(UpdateGroupResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateGroupResponse))
          as UpdateGroupResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateGroupResponse() / UpdateGroupResponse.new instead')
  static UpdateGroupResponse create() => UpdateGroupResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateGroupResponse._();
  @$core.override
  UpdateGroupResponse createEmptyInstance() => UpdateGroupResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateGroupResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateGroupResponse>(
          UpdateGroupResponse.$_createMessage);
  static UpdateGroupResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class ListMembersRequest extends $pb.GeneratedMessage {
  factory ListMembersRequest({
    $core.String? conversationId,
    $0.PageRequest? page,
  }) {
    final result = ListMembersRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (page != null) result.page = page;
    return result;
  }

  ListMembersRequest._();

  factory ListMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMembersRequest()..mergeFromBuffer(data, registry);
  factory ListMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMembersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMembersRequest copyWith(void Function(ListMembersRequest) updates) =>
      super.copyWith((message) => updates(message as ListMembersRequest))
          as ListMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListMembersRequest() / ListMembersRequest.new instead')
  static ListMembersRequest create() => ListMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMembersRequest._();
  @$core.override
  ListMembersRequest createEmptyInstance() => ListMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMembersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMembersRequest>(
          ListMembersRequest.$_createMessage);
  static ListMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Default 50, at most 100.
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

class ListMembersResponse extends $pb.GeneratedMessage {
  factory ListMembersResponse({
    $core.Iterable<Member>? members,
    $0.PageInfo? page,
  }) {
    final result = ListMembersResponse._();
    if (members != null) result.members.addAll(members);
    if (page != null) result.page = page;
    return result;
  }

  ListMembersResponse._();

  factory ListMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMembersResponse()..mergeFromBuffer(data, registry);
  factory ListMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMembersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListMembersResponse.$_createMessage)
    ..pPM<Member>(1, _omitFieldNames ? '' : 'members',
        subBuilder: Member.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMembersResponse copyWith(void Function(ListMembersResponse) updates) =>
      super.copyWith((message) => updates(message as ListMembersResponse))
          as ListMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMembersResponse() / ListMembersResponse.new instead')
  static ListMembersResponse create() => ListMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMembersResponse._();
  @$core.override
  ListMembersResponse createEmptyInstance() => ListMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMembersResponse>(
          ListMembersResponse.$_createMessage);
  static ListMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Member> get members => $_getList(0);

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

class AddMembersRequest extends $pb.GeneratedMessage {
  factory AddMembersRequest({
    $core.String? conversationId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = AddMembersRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  AddMembersRequest._();

  factory AddMembersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddMembersRequest()..mergeFromBuffer(data, registry);
  factory AddMembersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddMembersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddMembersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AddMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddMembersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddMembersRequest copyWith(void Function(AddMembersRequest) updates) =>
      super.copyWith((message) => updates(message as AddMembersRequest))
          as AddMembersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddMembersRequest() / AddMembersRequest.new instead')
  static AddMembersRequest create() => AddMembersRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddMembersRequest._();
  @$core.override
  AddMembersRequest createEmptyInstance() => AddMembersRequest._();
  @$core.pragma('dart2js:noInline')
  static AddMembersRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AddMembersRequest>(
          AddMembersRequest.$_createMessage);
  static AddMembersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class AddMembersResponse extends $pb.GeneratedMessage {
  factory AddMembersResponse({
    Conversation? conversation,
    $core.Iterable<Member>? added,
  }) {
    final result = AddMembersResponse._();
    if (conversation != null) result.conversation = conversation;
    if (added != null) result.added.addAll(added);
    return result;
  }

  AddMembersResponse._();

  factory AddMembersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddMembersResponse()..mergeFromBuffer(data, registry);
  factory AddMembersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddMembersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddMembersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AddMembersResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..pPM<Member>(2, _omitFieldNames ? '' : 'added',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddMembersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddMembersResponse copyWith(void Function(AddMembersResponse) updates) =>
      super.copyWith((message) => updates(message as AddMembersResponse))
          as AddMembersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddMembersResponse() / AddMembersResponse.new instead')
  static AddMembersResponse create() => AddMembersResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddMembersResponse._();
  @$core.override
  AddMembersResponse createEmptyInstance() => AddMembersResponse._();
  @$core.pragma('dart2js:noInline')
  static AddMembersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddMembersResponse>(
          AddMembersResponse.$_createMessage);
  static AddMembersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);

  /// The members that were actually added.
  @$pb.TagNumber(2)
  $pb.PbList<Member> get added => $_getList(1);
}

class RemoveMemberRequest extends $pb.GeneratedMessage {
  factory RemoveMemberRequest({
    $core.String? conversationId,
    $core.String? userId,
  }) {
    final result = RemoveMemberRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveMemberRequest._();

  factory RemoveMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberRequest()..mergeFromBuffer(data, registry);
  factory RemoveMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveMemberRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveMemberRequest copyWith(void Function(RemoveMemberRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveMemberRequest))
          as RemoveMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RemoveMemberRequest() / RemoveMemberRequest.new instead')
  static RemoveMemberRequest create() => RemoveMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveMemberRequest._();
  @$core.override
  RemoveMemberRequest createEmptyInstance() => RemoveMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveMemberRequest>(
          RemoveMemberRequest.$_createMessage);
  static RemoveMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemoveMemberResponse extends $pb.GeneratedMessage {
  factory RemoveMemberResponse({
    Conversation? conversation,
  }) {
    final result = RemoveMemberResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  RemoveMemberResponse._();

  factory RemoveMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberResponse()..mergeFromBuffer(data, registry);
  factory RemoveMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveMemberResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveMemberResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveMemberResponse copyWith(void Function(RemoveMemberResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveMemberResponse))
          as RemoveMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveMemberResponse() / RemoveMemberResponse.new instead')
  static RemoveMemberResponse create() => RemoveMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveMemberResponse._();
  @$core.override
  RemoveMemberResponse createEmptyInstance() => RemoveMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveMemberResponse>(
          RemoveMemberResponse.$_createMessage);
  static RemoveMemberResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class SetMemberRoleRequest extends $pb.GeneratedMessage {
  factory SetMemberRoleRequest({
    $core.String? conversationId,
    $core.String? userId,
    MemberRole? role,
  }) {
    final result = SetMemberRoleRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (userId != null) result.userId = userId;
    if (role != null) result.role = role;
    return result;
  }

  SetMemberRoleRequest._();

  factory SetMemberRoleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMemberRoleRequest()..mergeFromBuffer(data, registry);
  factory SetMemberRoleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMemberRoleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetMemberRoleRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetMemberRoleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aE<MemberRole>(3, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMemberRoleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMemberRoleRequest copyWith(void Function(SetMemberRoleRequest) updates) =>
      super.copyWith((message) => updates(message as SetMemberRoleRequest))
          as SetMemberRoleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetMemberRoleRequest() / SetMemberRoleRequest.new instead')
  static SetMemberRoleRequest create() => SetMemberRoleRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetMemberRoleRequest._();
  @$core.override
  SetMemberRoleRequest createEmptyInstance() => SetMemberRoleRequest._();
  @$core.pragma('dart2js:noInline')
  static SetMemberRoleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetMemberRoleRequest>(
          SetMemberRoleRequest.$_createMessage);
  static SetMemberRoleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  MemberRole get role => $_getN(2);
  @$pb.TagNumber(3)
  set role(MemberRole value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRole() => $_has(2);
  @$pb.TagNumber(3)
  void clearRole() => $_clearField(3);
}

class SetMemberRoleResponse extends $pb.GeneratedMessage {
  factory SetMemberRoleResponse({
    Member? member,
  }) {
    final result = SetMemberRoleResponse._();
    if (member != null) result.member = member;
    return result;
  }

  SetMemberRoleResponse._();

  factory SetMemberRoleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMemberRoleResponse()..mergeFromBuffer(data, registry);
  factory SetMemberRoleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMemberRoleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetMemberRoleResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetMemberRoleResponse.$_createMessage)
    ..aOM<Member>(1, _omitFieldNames ? '' : 'member',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMemberRoleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMemberRoleResponse copyWith(
          void Function(SetMemberRoleResponse) updates) =>
      super.copyWith((message) => updates(message as SetMemberRoleResponse))
          as SetMemberRoleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetMemberRoleResponse() / SetMemberRoleResponse.new instead')
  static SetMemberRoleResponse create() => SetMemberRoleResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetMemberRoleResponse._();
  @$core.override
  SetMemberRoleResponse createEmptyInstance() => SetMemberRoleResponse._();
  @$core.pragma('dart2js:noInline')
  static SetMemberRoleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetMemberRoleResponse>(
          SetMemberRoleResponse.$_createMessage);
  static SetMemberRoleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Member get member => $_getN(0);
  @$pb.TagNumber(1)
  set member(Member value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMember() => $_has(0);
  @$pb.TagNumber(1)
  void clearMember() => $_clearField(1);
  @$pb.TagNumber(1)
  Member ensureMember() => $_ensure(0);
}

class LeaveConversationRequest extends $pb.GeneratedMessage {
  factory LeaveConversationRequest({
    $core.String? conversationId,
  }) {
    final result = LeaveConversationRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    return result;
  }

  LeaveConversationRequest._();

  factory LeaveConversationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveConversationRequest()..mergeFromBuffer(data, registry);
  factory LeaveConversationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveConversationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveConversationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: LeaveConversationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveConversationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveConversationRequest copyWith(
          void Function(LeaveConversationRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveConversationRequest))
          as LeaveConversationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveConversationRequest() / LeaveConversationRequest.new instead')
  static LeaveConversationRequest create() => LeaveConversationRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveConversationRequest._();
  @$core.override
  LeaveConversationRequest createEmptyInstance() =>
      LeaveConversationRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveConversationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveConversationRequest>(
          LeaveConversationRequest.$_createMessage);
  static LeaveConversationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);
}

class LeaveConversationResponse extends $pb.GeneratedMessage {
  factory LeaveConversationResponse() => LeaveConversationResponse._();

  LeaveConversationResponse._();

  factory LeaveConversationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveConversationResponse()..mergeFromBuffer(data, registry);
  factory LeaveConversationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveConversationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveConversationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: LeaveConversationResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveConversationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveConversationResponse copyWith(
          void Function(LeaveConversationResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveConversationResponse))
          as LeaveConversationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveConversationResponse() / LeaveConversationResponse.new instead')
  static LeaveConversationResponse create() => LeaveConversationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      LeaveConversationResponse._();
  @$core.override
  LeaveConversationResponse createEmptyInstance() =>
      LeaveConversationResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveConversationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveConversationResponse>(
          LeaveConversationResponse.$_createMessage);
  static LeaveConversationResponse? _defaultInstance;
}

class UpdatePreferencesRequest extends $pb.GeneratedMessage {
  factory UpdatePreferencesRequest({
    $core.String? conversationId,
    $core.bool? pinned,
    $core.bool? muted,
    $1.Timestamp? mutedUntil,
    $core.bool? archived,
  }) {
    final result = UpdatePreferencesRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (pinned != null) result.pinned = pinned;
    if (muted != null) result.muted = muted;
    if (mutedUntil != null) result.mutedUntil = mutedUntil;
    if (archived != null) result.archived = archived;
    return result;
  }

  UpdatePreferencesRequest._();

  factory UpdatePreferencesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesRequest()..mergeFromBuffer(data, registry);
  factory UpdatePreferencesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePreferencesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdatePreferencesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'pinned')
    ..aOB(3, _omitFieldNames ? '' : 'muted')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'mutedUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'archived')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesRequest copyWith(
          void Function(UpdatePreferencesRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePreferencesRequest))
          as UpdatePreferencesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePreferencesRequest() / UpdatePreferencesRequest.new instead')
  static UpdatePreferencesRequest create() => UpdatePreferencesRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePreferencesRequest._();
  @$core.override
  UpdatePreferencesRequest createEmptyInstance() =>
      UpdatePreferencesRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePreferencesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePreferencesRequest>(
          UpdatePreferencesRequest.$_createMessage);
  static UpdatePreferencesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get pinned => $_getBF(1);
  @$pb.TagNumber(2)
  set pinned($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPinned() => $_has(1);
  @$pb.TagNumber(2)
  void clearPinned() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get muted => $_getBF(2);
  @$pb.TagNumber(3)
  set muted($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMuted() => $_has(2);
  @$pb.TagNumber(3)
  void clearMuted() => $_clearField(3);

  /// Only read together with `muted = true`: when the mute ends by itself.
  /// Unset mutes until the caller unmutes.
  @$pb.TagNumber(4)
  $1.Timestamp get mutedUntil => $_getN(3);
  @$pb.TagNumber(4)
  set mutedUntil($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasMutedUntil() => $_has(3);
  @$pb.TagNumber(4)
  void clearMutedUntil() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureMutedUntil() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.bool get archived => $_getBF(4);
  @$pb.TagNumber(5)
  set archived($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasArchived() => $_has(4);
  @$pb.TagNumber(5)
  void clearArchived() => $_clearField(5);
}

class UpdatePreferencesResponse extends $pb.GeneratedMessage {
  factory UpdatePreferencesResponse({
    Conversation? conversation,
  }) {
    final result = UpdatePreferencesResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  UpdatePreferencesResponse._();

  factory UpdatePreferencesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesResponse()..mergeFromBuffer(data, registry);
  factory UpdatePreferencesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePreferencesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePreferencesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdatePreferencesResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePreferencesResponse copyWith(
          void Function(UpdatePreferencesResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePreferencesResponse))
          as UpdatePreferencesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePreferencesResponse() / UpdatePreferencesResponse.new instead')
  static UpdatePreferencesResponse create() => UpdatePreferencesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdatePreferencesResponse._();
  @$core.override
  UpdatePreferencesResponse createEmptyInstance() =>
      UpdatePreferencesResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePreferencesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePreferencesResponse>(
          UpdatePreferencesResponse.$_createMessage);
  static UpdatePreferencesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class HideConversationRequest extends $pb.GeneratedMessage {
  factory HideConversationRequest({
    $core.String? conversationId,
    $core.bool? clearHistory,
  }) {
    final result = HideConversationRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (clearHistory != null) result.clearHistory = clearHistory;
    return result;
  }

  HideConversationRequest._();

  factory HideConversationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideConversationRequest()..mergeFromBuffer(data, registry);
  factory HideConversationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideConversationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideConversationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: HideConversationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'clearHistory')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideConversationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideConversationRequest copyWith(
          void Function(HideConversationRequest) updates) =>
      super.copyWith((message) => updates(message as HideConversationRequest))
          as HideConversationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideConversationRequest() / HideConversationRequest.new instead')
  static HideConversationRequest create() => HideConversationRequest._();
  static $pb.GeneratedMessage $_createMessage() => HideConversationRequest._();
  @$core.override
  HideConversationRequest createEmptyInstance() => HideConversationRequest._();
  @$core.pragma('dart2js:noInline')
  static HideConversationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideConversationRequest>(
          HideConversationRequest.$_createMessage);
  static HideConversationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Also forget the messages so far (for the caller only).
  @$pb.TagNumber(2)
  $core.bool get clearHistory => $_getBF(1);
  @$pb.TagNumber(2)
  set clearHistory($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClearHistory() => $_has(1);
  @$pb.TagNumber(2)
  void clearClearHistory() => $_clearField(2);
}

class HideConversationResponse extends $pb.GeneratedMessage {
  factory HideConversationResponse() => HideConversationResponse._();

  HideConversationResponse._();

  factory HideConversationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideConversationResponse()..mergeFromBuffer(data, registry);
  factory HideConversationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HideConversationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HideConversationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: HideConversationResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideConversationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HideConversationResponse copyWith(
          void Function(HideConversationResponse) updates) =>
      super.copyWith((message) => updates(message as HideConversationResponse))
          as HideConversationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HideConversationResponse() / HideConversationResponse.new instead')
  static HideConversationResponse create() => HideConversationResponse._();
  static $pb.GeneratedMessage $_createMessage() => HideConversationResponse._();
  @$core.override
  HideConversationResponse createEmptyInstance() =>
      HideConversationResponse._();
  @$core.pragma('dart2js:noInline')
  static HideConversationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HideConversationResponse>(
          HideConversationResponse.$_createMessage);
  static HideConversationResponse? _defaultInstance;
}

class RespondToRequestRequest extends $pb.GeneratedMessage {
  factory RespondToRequestRequest({
    $core.String? conversationId,
    $core.bool? accept,
  }) {
    final result = RespondToRequestRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (accept != null) result.accept = accept;
    return result;
  }

  RespondToRequestRequest._();

  factory RespondToRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToRequestRequest()..mergeFromBuffer(data, registry);
  factory RespondToRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToRequestRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RespondToRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'accept')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToRequestRequest copyWith(
          void Function(RespondToRequestRequest) updates) =>
      super.copyWith((message) => updates(message as RespondToRequestRequest))
          as RespondToRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToRequestRequest() / RespondToRequestRequest.new instead')
  static RespondToRequestRequest create() => RespondToRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() => RespondToRequestRequest._();
  @$core.override
  RespondToRequestRequest createEmptyInstance() => RespondToRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToRequestRequest>(
          RespondToRequestRequest.$_createMessage);
  static RespondToRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accept => $_getBF(1);
  @$pb.TagNumber(2)
  set accept($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccept() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccept() => $_clearField(2);
}

class RespondToRequestResponse extends $pb.GeneratedMessage {
  factory RespondToRequestResponse({
    Conversation? conversation,
  }) {
    final result = RespondToRequestResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  RespondToRequestResponse._();

  factory RespondToRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToRequestResponse()..mergeFromBuffer(data, registry);
  factory RespondToRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToRequestResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RespondToRequestResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToRequestResponse copyWith(
          void Function(RespondToRequestResponse) updates) =>
      super.copyWith((message) => updates(message as RespondToRequestResponse))
          as RespondToRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToRequestResponse() / RespondToRequestResponse.new instead')
  static RespondToRequestResponse create() => RespondToRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() => RespondToRequestResponse._();
  @$core.override
  RespondToRequestResponse createEmptyInstance() =>
      RespondToRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToRequestResponse>(
          RespondToRequestResponse.$_createMessage);
  static RespondToRequestResponse? _defaultInstance;

  /// Set when accepted.
  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class MarkReadRequest extends $pb.GeneratedMessage {
  factory MarkReadRequest({
    $core.String? conversationId,
    $core.String? messageId,
  }) {
    final result = MarkReadRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  MarkReadRequest._();

  factory MarkReadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadRequest()..mergeFromBuffer(data, registry);
  factory MarkReadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkReadRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: MarkReadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkReadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkReadRequest copyWith(void Function(MarkReadRequest) updates) =>
      super.copyWith((message) => updates(message as MarkReadRequest))
          as MarkReadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MarkReadRequest() / MarkReadRequest.new instead')
  static MarkReadRequest create() => MarkReadRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkReadRequest._();
  @$core.override
  MarkReadRequest createEmptyInstance() => MarkReadRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkReadRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MarkReadRequest>(
          MarkReadRequest.$_createMessage);
  static MarkReadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Read up to and including this message; empty reads everything.
  @$pb.TagNumber(2)
  $core.String get messageId => $_getSZ(1);
  @$pb.TagNumber(2)
  set messageId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessageId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessageId() => $_clearField(2);
}

class MarkReadResponse extends $pb.GeneratedMessage {
  factory MarkReadResponse({
    $fixnum.Int64? readSeq,
    $core.int? unreadCount,
    UnreadCounts? unread,
  }) {
    final result = MarkReadResponse._();
    if (readSeq != null) result.readSeq = readSeq;
    if (unreadCount != null) result.unreadCount = unreadCount;
    if (unread != null) result.unread = unread;
    return result;
  }

  MarkReadResponse._();

  factory MarkReadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadResponse()..mergeFromBuffer(data, registry);
  factory MarkReadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkReadResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: MarkReadResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'readSeq')
    ..aI(2, _omitFieldNames ? '' : 'unreadCount')
    ..aOM<UnreadCounts>(3, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkReadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkReadResponse copyWith(void Function(MarkReadResponse) updates) =>
      super.copyWith((message) => updates(message as MarkReadResponse))
          as MarkReadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MarkReadResponse() / MarkReadResponse.new instead')
  static MarkReadResponse create() => MarkReadResponse._();
  static $pb.GeneratedMessage $_createMessage() => MarkReadResponse._();
  @$core.override
  MarkReadResponse createEmptyInstance() => MarkReadResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkReadResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MarkReadResponse>(
          MarkReadResponse.$_createMessage);
  static MarkReadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get readSeq => $_getI64(0);
  @$pb.TagNumber(1)
  set readSeq($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReadSeq() => $_has(0);
  @$pb.TagNumber(1)
  void clearReadSeq() => $_clearField(1);

  /// Unread messages left in this conversation.
  @$pb.TagNumber(2)
  $core.int get unreadCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set unreadCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnreadCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnreadCount() => $_clearField(2);

  @$pb.TagNumber(3)
  UnreadCounts get unread => $_getN(2);
  @$pb.TagNumber(3)
  set unread(UnreadCounts value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);
  @$pb.TagNumber(3)
  UnreadCounts ensureUnread() => $_ensure(2);
}

class GetUnreadCountsRequest extends $pb.GeneratedMessage {
  factory GetUnreadCountsRequest() => GetUnreadCountsRequest._();

  GetUnreadCountsRequest._();

  factory GetUnreadCountsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountsRequest()..mergeFromBuffer(data, registry);
  factory GetUnreadCountsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUnreadCountsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetUnreadCountsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountsRequest copyWith(
          void Function(GetUnreadCountsRequest) updates) =>
      super.copyWith((message) => updates(message as GetUnreadCountsRequest))
          as GetUnreadCountsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUnreadCountsRequest() / GetUnreadCountsRequest.new instead')
  static GetUnreadCountsRequest create() => GetUnreadCountsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUnreadCountsRequest._();
  @$core.override
  GetUnreadCountsRequest createEmptyInstance() => GetUnreadCountsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUnreadCountsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUnreadCountsRequest>(
          GetUnreadCountsRequest.$_createMessage);
  static GetUnreadCountsRequest? _defaultInstance;
}

class GetUnreadCountsResponse extends $pb.GeneratedMessage {
  factory GetUnreadCountsResponse({
    UnreadCounts? unread,
  }) {
    final result = GetUnreadCountsResponse._();
    if (unread != null) result.unread = unread;
    return result;
  }

  GetUnreadCountsResponse._();

  factory GetUnreadCountsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountsResponse()..mergeFromBuffer(data, registry);
  factory GetUnreadCountsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUnreadCountsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetUnreadCountsResponse.$_createMessage)
    ..aOM<UnreadCounts>(1, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountsResponse copyWith(
          void Function(GetUnreadCountsResponse) updates) =>
      super.copyWith((message) => updates(message as GetUnreadCountsResponse))
          as GetUnreadCountsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUnreadCountsResponse() / GetUnreadCountsResponse.new instead')
  static GetUnreadCountsResponse create() => GetUnreadCountsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUnreadCountsResponse._();
  @$core.override
  GetUnreadCountsResponse createEmptyInstance() => GetUnreadCountsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUnreadCountsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUnreadCountsResponse>(
          GetUnreadCountsResponse.$_createMessage);
  static GetUnreadCountsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  UnreadCounts get unread => $_getN(0);
  @$pb.TagNumber(1)
  set unread(UnreadCounts value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUnread() => $_has(0);
  @$pb.TagNumber(1)
  void clearUnread() => $_clearField(1);
  @$pb.TagNumber(1)
  UnreadCounts ensureUnread() => $_ensure(0);
}

class Message extends $pb.GeneratedMessage {
  factory Message({
    $core.String? id,
    $core.String? conversationId,
    $fixnum.Int64? seq,
    $0.UserSummary? sender,
    MessageKind? kind,
    $core.String? clientId,
    $core.String? text,
    $core.Iterable<Mention>? mentions,
    $core.bool? mentionsEveryone,
    $core.int? bigEmojiCount,
    $0.StampRef? stamp,
    $core.Iterable<$2.Attachment>? attachments,
    LocationShare? location,
    $2.LinkPreview? linkPreview,
    ReplyReference? replyTo,
    $core.bool? forwarded,
    SystemEvent? system,
    CallSummary? call,
    PovRequest? povRequest,
    PovReply? povReply,
    $core.Iterable<ReactionCount>? reactions,
    $core.bool? pinned,
    $core.int? readCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? editedAt,
    $core.bool? deleted,
  }) {
    final result = Message._();
    if (id != null) result.id = id;
    if (conversationId != null) result.conversationId = conversationId;
    if (seq != null) result.seq = seq;
    if (sender != null) result.sender = sender;
    if (kind != null) result.kind = kind;
    if (clientId != null) result.clientId = clientId;
    if (text != null) result.text = text;
    if (mentions != null) result.mentions.addAll(mentions);
    if (mentionsEveryone != null) result.mentionsEveryone = mentionsEveryone;
    if (bigEmojiCount != null) result.bigEmojiCount = bigEmojiCount;
    if (stamp != null) result.stamp = stamp;
    if (attachments != null) result.attachments.addAll(attachments);
    if (location != null) result.location = location;
    if (linkPreview != null) result.linkPreview = linkPreview;
    if (replyTo != null) result.replyTo = replyTo;
    if (forwarded != null) result.forwarded = forwarded;
    if (system != null) result.system = system;
    if (call != null) result.call = call;
    if (povRequest != null) result.povRequest = povRequest;
    if (povReply != null) result.povReply = povReply;
    if (reactions != null) result.reactions.addAll(reactions);
    if (pinned != null) result.pinned = pinned;
    if (readCount != null) result.readCount = readCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (editedAt != null) result.editedAt = editedAt;
    if (deleted != null) result.deleted = deleted;
    return result;
  }

  Message._();

  factory Message.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Message()..mergeFromBuffer(data, registry);
  factory Message.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Message()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Message',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Message.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'conversationId')
    ..aInt64(3, _omitFieldNames ? '' : 'seq')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'sender',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<MessageKind>(5, _omitFieldNames ? '' : 'kind',
        enumValues: MessageKind.values)
    ..aOS(6, _omitFieldNames ? '' : 'clientId')
    ..aOS(7, _omitFieldNames ? '' : 'text')
    ..pPM<Mention>(8, _omitFieldNames ? '' : 'mentions',
        subBuilder: Mention.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'mentionsEveryone')
    ..aI(10, _omitFieldNames ? '' : 'bigEmojiCount')
    ..aOM<$0.StampRef>(11, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..pPM<$2.Attachment>(12, _omitFieldNames ? '' : 'attachments',
        subBuilder: $2.Attachment.$_createMessage)
    ..aOM<LocationShare>(13, _omitFieldNames ? '' : 'location',
        subBuilder: LocationShare.$_createMessage)
    ..aOM<$2.LinkPreview>(14, _omitFieldNames ? '' : 'linkPreview',
        subBuilder: $2.LinkPreview.$_createMessage)
    ..aOM<ReplyReference>(15, _omitFieldNames ? '' : 'replyTo',
        subBuilder: ReplyReference.$_createMessage)
    ..aOB(16, _omitFieldNames ? '' : 'forwarded')
    ..aOM<SystemEvent>(17, _omitFieldNames ? '' : 'system',
        subBuilder: SystemEvent.$_createMessage)
    ..aOM<CallSummary>(18, _omitFieldNames ? '' : 'call',
        subBuilder: CallSummary.$_createMessage)
    ..aOM<PovRequest>(19, _omitFieldNames ? '' : 'povRequest',
        subBuilder: PovRequest.$_createMessage)
    ..aOM<PovReply>(20, _omitFieldNames ? '' : 'povReply',
        subBuilder: PovReply.$_createMessage)
    ..pPM<ReactionCount>(21, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionCount.$_createMessage)
    ..aOB(22, _omitFieldNames ? '' : 'pinned')
    ..aI(23, _omitFieldNames ? '' : 'readCount')
    ..aOM<$1.Timestamp>(24, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(25, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(26, _omitFieldNames ? '' : 'deleted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Message clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Message copyWith(void Function(Message) updates) =>
      super.copyWith((message) => updates(message as Message)) as Message;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Message() / Message.new instead')
  static Message create() => Message._();
  static $pb.GeneratedMessage $_createMessage() => Message._();
  @$core.override
  Message createEmptyInstance() => Message._();
  @$core.pragma('dart2js:noInline')
  static Message getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Message>(Message.$_createMessage);
  static Message? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get conversationId => $_getSZ(1);
  @$pb.TagNumber(2)
  set conversationId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasConversationId() => $_has(1);
  @$pb.TagNumber(2)
  void clearConversationId() => $_clearField(2);

  /// Position in the conversation; increases by one per message.
  @$pb.TagNumber(3)
  $fixnum.Int64 get seq => $_getI64(2);
  @$pb.TagNumber(3)
  set seq($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSeq() => $_has(2);
  @$pb.TagNumber(3)
  void clearSeq() => $_clearField(3);

  /// Who sent it. Unset for system messages; a placeholder with
  /// `deleted = true` when the account no longer exists.
  @$pb.TagNumber(4)
  $0.UserSummary get sender => $_getN(3);
  @$pb.TagNumber(4)
  set sender($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSender() => $_has(3);
  @$pb.TagNumber(4)
  void clearSender() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureSender() => $_ensure(3);

  @$pb.TagNumber(5)
  MessageKind get kind => $_getN(4);
  @$pb.TagNumber(5)
  set kind(MessageKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearKind() => $_clearField(5);

  /// The idempotency key the sender chose; lets the sender's devices match
  /// the stored message with their optimistic copy.
  @$pb.TagNumber(6)
  $core.String get clientId => $_getSZ(5);
  @$pb.TagNumber(6)
  set clientId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasClientId() => $_has(5);
  @$pb.TagNumber(6)
  void clearClientId() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get text => $_getSZ(6);
  @$pb.TagNumber(7)
  set text($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasText() => $_has(6);
  @$pb.TagNumber(7)
  void clearText() => $_clearField(7);

  /// Members mentioned in `text` as `@handle`.
  @$pb.TagNumber(8)
  $pb.PbList<Mention> get mentions => $_getList(7);

  /// `text` contains `@all` (groups only): every member is mentioned.
  @$pb.TagNumber(9)
  $core.bool get mentionsEveryone => $_getBF(8);
  @$pb.TagNumber(9)
  set mentionsEveryone($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMentionsEveryone() => $_has(8);
  @$pb.TagNumber(9)
  void clearMentionsEveryone() => $_clearField(9);

  /// 1-3 when `text` is nothing but that many emoji, which clients draw
  /// large; 0 otherwise.
  @$pb.TagNumber(10)
  $core.int get bigEmojiCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set bigEmojiCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasBigEmojiCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearBigEmojiCount() => $_clearField(10);

  /// STAMP messages. Unset when the stamp no longer exists: show "this stamp
  /// is no longer available".
  @$pb.TagNumber(11)
  $0.StampRef get stamp => $_getN(10);
  @$pb.TagNumber(11)
  set stamp($0.StampRef value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStamp() => $_has(10);
  @$pb.TagNumber(11)
  void clearStamp() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.StampRef ensureStamp() => $_ensure(10);

  /// MEDIA messages. A video may still be processing (`status`); a
  /// `message_updated` event follows when it is ready. Voice messages carry
  /// their `waveform`.
  @$pb.TagNumber(12)
  $pb.PbList<$2.Attachment> get attachments => $_getList(11);

  @$pb.TagNumber(13)
  LocationShare get location => $_getN(12);
  @$pb.TagNumber(13)
  set location(LocationShare value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasLocation() => $_has(12);
  @$pb.TagNumber(13)
  void clearLocation() => $_clearField(13);
  @$pb.TagNumber(13)
  LocationShare ensureLocation() => $_ensure(12);

  /// Preview of the first link in `text`. Filled in shortly after sending
  /// (`message_updated` event); YouTube and Spotify links carry an embed.
  @$pb.TagNumber(14)
  $2.LinkPreview get linkPreview => $_getN(13);
  @$pb.TagNumber(14)
  set linkPreview($2.LinkPreview value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasLinkPreview() => $_has(13);
  @$pb.TagNumber(14)
  void clearLinkPreview() => $_clearField(14);
  @$pb.TagNumber(14)
  $2.LinkPreview ensureLinkPreview() => $_ensure(13);

  /// The message this one answers.
  @$pb.TagNumber(15)
  ReplyReference get replyTo => $_getN(14);
  @$pb.TagNumber(15)
  set replyTo(ReplyReference value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasReplyTo() => $_has(14);
  @$pb.TagNumber(15)
  void clearReplyTo() => $_clearField(15);
  @$pb.TagNumber(15)
  ReplyReference ensureReplyTo() => $_ensure(14);

  @$pb.TagNumber(16)
  $core.bool get forwarded => $_getBF(15);
  @$pb.TagNumber(16)
  set forwarded($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasForwarded() => $_has(15);
  @$pb.TagNumber(16)
  void clearForwarded() => $_clearField(16);

  @$pb.TagNumber(17)
  SystemEvent get system => $_getN(16);
  @$pb.TagNumber(17)
  set system(SystemEvent value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasSystem() => $_has(16);
  @$pb.TagNumber(17)
  void clearSystem() => $_clearField(17);
  @$pb.TagNumber(17)
  SystemEvent ensureSystem() => $_ensure(16);

  @$pb.TagNumber(18)
  CallSummary get call => $_getN(17);
  @$pb.TagNumber(18)
  set call(CallSummary value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasCall() => $_has(17);
  @$pb.TagNumber(18)
  void clearCall() => $_clearField(18);
  @$pb.TagNumber(18)
  CallSummary ensureCall() => $_ensure(17);

  /// POV_REQUEST messages: the request and its current state.
  @$pb.TagNumber(19)
  PovRequest get povRequest => $_getN(18);
  @$pb.TagNumber(19)
  set povRequest(PovRequest value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasPovRequest() => $_has(18);
  @$pb.TagNumber(19)
  void clearPovRequest() => $_clearField(19);
  @$pb.TagNumber(19)
  PovRequest ensurePovRequest() => $_ensure(18);

  /// Set on the media message that answers a POV request.
  @$pb.TagNumber(20)
  PovReply get povReply => $_getN(19);
  @$pb.TagNumber(20)
  set povReply(PovReply value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasPovReply() => $_has(19);
  @$pb.TagNumber(20)
  void clearPovReply() => $_clearField(20);
  @$pb.TagNumber(20)
  PovReply ensurePovReply() => $_ensure(19);

  /// Emoji reactions, ordered by the earliest reaction still on the message.
  @$pb.TagNumber(21)
  $pb.PbList<ReactionCount> get reactions => $_getList(20);

  @$pb.TagNumber(22)
  $core.bool get pinned => $_getBF(21);
  @$pb.TagNumber(22)
  set pinned($core.bool value) => $_setBool(21, value);
  @$pb.TagNumber(22)
  $core.bool hasPinned() => $_has(21);
  @$pb.TagNumber(22)
  void clearPinned() => $_clearField(22);

  /// How many other members have read the message. In RPC responses only;
  /// events carry 0 and clients keep the number current from `read_receipt`
  /// events.
  @$pb.TagNumber(23)
  $core.int get readCount => $_getIZ(22);
  @$pb.TagNumber(23)
  set readCount($core.int value) => $_setSignedInt32(22, value);
  @$pb.TagNumber(23)
  $core.bool hasReadCount() => $_has(22);
  @$pb.TagNumber(23)
  void clearReadCount() => $_clearField(23);

  @$pb.TagNumber(24)
  $1.Timestamp get createdAt => $_getN(23);
  @$pb.TagNumber(24)
  set createdAt($1.Timestamp value) => $_setField(24, value);
  @$pb.TagNumber(24)
  $core.bool hasCreatedAt() => $_has(23);
  @$pb.TagNumber(24)
  void clearCreatedAt() => $_clearField(24);
  @$pb.TagNumber(24)
  $1.Timestamp ensureCreatedAt() => $_ensure(23);

  /// Set when the text was edited.
  @$pb.TagNumber(25)
  $1.Timestamp get editedAt => $_getN(24);
  @$pb.TagNumber(25)
  set editedAt($1.Timestamp value) => $_setField(25, value);
  @$pb.TagNumber(25)
  $core.bool hasEditedAt() => $_has(24);
  @$pb.TagNumber(25)
  void clearEditedAt() => $_clearField(25);
  @$pb.TagNumber(25)
  $1.Timestamp ensureEditedAt() => $_ensure(24);

  /// Deleted for everyone: a tombstone without content.
  @$pb.TagNumber(26)
  $core.bool get deleted => $_getBF(25);
  @$pb.TagNumber(26)
  set deleted($core.bool value) => $_setBool(25, value);
  @$pb.TagNumber(26)
  $core.bool hasDeleted() => $_has(25);
  @$pb.TagNumber(26)
  void clearDeleted() => $_clearField(26);
}

class Mention extends $pb.GeneratedMessage {
  factory Mention({
    $0.UserSummary? user,
    $core.String? handle,
  }) {
    final result = Mention._();
    if (user != null) result.user = user;
    if (handle != null) result.handle = handle;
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Mention.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'handle')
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

  /// The handle as written in the text, without the `@`.
  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);
}

/// A place dropped into the conversation (not a live location).
class LocationShare extends $pb.GeneratedMessage {
  factory LocationShare({
    $0.LatLng? position,
    $core.String? name,
    $core.String? address,
  }) {
    final result = LocationShare._();
    if (position != null) result.position = position;
    if (name != null) result.name = name;
    if (address != null) result.address = address;
    return result;
  }

  LocationShare._();

  factory LocationShare.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocationShare()..mergeFromBuffer(data, registry);
  factory LocationShare.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocationShare()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LocationShare',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: LocationShare.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'address')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocationShare clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocationShare copyWith(void Function(LocationShare) updates) =>
      super.copyWith((message) => updates(message as LocationShare))
          as LocationShare;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LocationShare() / LocationShare.new instead')
  static LocationShare create() => LocationShare._();
  static $pb.GeneratedMessage $_createMessage() => LocationShare._();
  @$core.override
  LocationShare createEmptyInstance() => LocationShare._();
  @$core.pragma('dart2js:noInline')
  static LocationShare getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LocationShare>(
          LocationShare.$_createMessage);
  static LocationShare? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get position => $_getN(0);
  @$pb.TagNumber(1)
  set position($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPosition() => $_has(0);
  @$pb.TagNumber(1)
  void clearPosition() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensurePosition() => $_ensure(0);

  /// Optional place name, at most 100 characters.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Optional address, at most 200 characters.
  @$pb.TagNumber(3)
  $core.String get address => $_getSZ(2);
  @$pb.TagNumber(3)
  set address($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAddress() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddress() => $_clearField(3);
}

/// Enough of the answered message to draw the quote above a reply.
class ReplyReference extends $pb.GeneratedMessage {
  factory ReplyReference({
    $core.String? messageId,
    $fixnum.Int64? seq,
    $0.UserSummary? sender,
    MessageKind? kind,
    $core.String? text,
    $core.String? thumbnailUrl,
    $core.bool? unavailable,
  }) {
    final result = ReplyReference._();
    if (messageId != null) result.messageId = messageId;
    if (seq != null) result.seq = seq;
    if (sender != null) result.sender = sender;
    if (kind != null) result.kind = kind;
    if (text != null) result.text = text;
    if (thumbnailUrl != null) result.thumbnailUrl = thumbnailUrl;
    if (unavailable != null) result.unavailable = unavailable;
    return result;
  }

  ReplyReference._();

  factory ReplyReference.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyReference()..mergeFromBuffer(data, registry);
  factory ReplyReference.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyReference()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyReference',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReplyReference.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aInt64(2, _omitFieldNames ? '' : 'seq')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'sender',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<MessageKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: MessageKind.values)
    ..aOS(5, _omitFieldNames ? '' : 'text')
    ..aOS(6, _omitFieldNames ? '' : 'thumbnailUrl')
    ..aOB(7, _omitFieldNames ? '' : 'unavailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyReference clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyReference copyWith(void Function(ReplyReference) updates) =>
      super.copyWith((message) => updates(message as ReplyReference))
          as ReplyReference;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyReference() / ReplyReference.new instead')
  static ReplyReference create() => ReplyReference._();
  static $pb.GeneratedMessage $_createMessage() => ReplyReference._();
  @$core.override
  ReplyReference createEmptyInstance() => ReplyReference._();
  @$core.pragma('dart2js:noInline')
  static ReplyReference getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyReference>(
          ReplyReference.$_createMessage);
  static ReplyReference? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get seq => $_getI64(1);
  @$pb.TagNumber(2)
  set seq($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeq() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeq() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get sender => $_getN(2);
  @$pb.TagNumber(3)
  set sender($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSender() => $_has(2);
  @$pb.TagNumber(3)
  void clearSender() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureSender() => $_ensure(2);

  @$pb.TagNumber(4)
  MessageKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(MessageKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  /// Up to 120 characters of the text.
  @$pb.TagNumber(5)
  $core.String get text => $_getSZ(4);
  @$pb.TagNumber(5)
  set text($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasText() => $_has(4);
  @$pb.TagNumber(5)
  void clearText() => $_clearField(5);

  /// First image, video poster or stamp picture of the answered message.
  @$pb.TagNumber(6)
  $core.String get thumbnailUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set thumbnailUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasThumbnailUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearThumbnailUrl() => $_clearField(6);

  /// The answered message was deleted or is not visible to the viewer.
  @$pb.TagNumber(7)
  $core.bool get unavailable => $_getBF(6);
  @$pb.TagNumber(7)
  set unavailable($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasUnavailable() => $_has(6);
  @$pb.TagNumber(7)
  void clearUnavailable() => $_clearField(7);
}

/// Content of a system message. Clients build the sentence from the type.
class SystemEvent extends $pb.GeneratedMessage {
  factory SystemEvent({
    SystemEventType? type,
    $0.UserSummary? actor,
    $core.Iterable<$0.UserSummary>? targets,
    $core.String? text,
    $core.String? messageId,
    $0.LocalizedText? notice,
  }) {
    final result = SystemEvent._();
    if (type != null) result.type = type;
    if (actor != null) result.actor = actor;
    if (targets != null) result.targets.addAll(targets);
    if (text != null) result.text = text;
    if (messageId != null) result.messageId = messageId;
    if (notice != null) result.notice = notice;
    return result;
  }

  SystemEvent._();

  factory SystemEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SystemEvent()..mergeFromBuffer(data, registry);
  factory SystemEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SystemEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SystemEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SystemEvent.$_createMessage)
    ..aE<SystemEventType>(1, _omitFieldNames ? '' : 'type',
        enumValues: SystemEventType.values)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPM<$0.UserSummary>(3, _omitFieldNames ? '' : 'targets',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'text')
    ..aOS(5, _omitFieldNames ? '' : 'messageId')
    ..aOM<$0.LocalizedText>(6, _omitFieldNames ? '' : 'notice',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SystemEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SystemEvent copyWith(void Function(SystemEvent) updates) =>
      super.copyWith((message) => updates(message as SystemEvent))
          as SystemEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SystemEvent() / SystemEvent.new instead')
  static SystemEvent create() => SystemEvent._();
  static $pb.GeneratedMessage $_createMessage() => SystemEvent._();
  @$core.override
  SystemEvent createEmptyInstance() => SystemEvent._();
  @$core.pragma('dart2js:noInline')
  static SystemEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SystemEvent>(
          SystemEvent.$_createMessage);
  static SystemEvent? _defaultInstance;

  @$pb.TagNumber(1)
  SystemEventType get type => $_getN(0);
  @$pb.TagNumber(1)
  set type(SystemEventType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get actor => $_getN(1);
  @$pb.TagNumber(2)
  set actor($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasActor() => $_has(1);
  @$pb.TagNumber(2)
  void clearActor() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureActor() => $_ensure(1);

  @$pb.TagNumber(3)
  $pb.PbList<$0.UserSummary> get targets => $_getList(2);

  @$pb.TagNumber(4)
  $core.String get text => $_getSZ(3);
  @$pb.TagNumber(4)
  set text($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasText() => $_has(3);
  @$pb.TagNumber(4)
  void clearText() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get messageId => $_getSZ(4);
  @$pb.TagNumber(5)
  set messageId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMessageId() => $_has(4);
  @$pb.TagNumber(5)
  void clearMessageId() => $_clearField(5);

  /// NOTICE: the sentence to show, in the viewer's language.
  @$pb.TagNumber(6)
  $0.LocalizedText get notice => $_getN(5);
  @$pb.TagNumber(6)
  set notice($0.LocalizedText value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasNotice() => $_has(5);
  @$pb.TagNumber(6)
  void clearNotice() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.LocalizedText ensureNotice() => $_ensure(5);
}

class ReactionCount extends $pb.GeneratedMessage {
  factory ReactionCount({
    $core.String? emoji,
    $core.int? count,
    $core.bool? reactedByMe,
  }) {
    final result = ReactionCount._();
    if (emoji != null) result.emoji = emoji;
    if (count != null) result.count = count;
    if (reactedByMe != null) result.reactedByMe = reactedByMe;
    return result;
  }

  ReactionCount._();

  factory ReactionCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionCount()..mergeFromBuffer(data, registry);
  factory ReactionCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionCount',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReactionCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'emoji')
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..aOB(3, _omitFieldNames ? '' : 'reactedByMe')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionCount copyWith(void Function(ReactionCount) updates) =>
      super.copyWith((message) => updates(message as ReactionCount))
          as ReactionCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionCount() / ReactionCount.new instead')
  static ReactionCount create() => ReactionCount._();
  static $pb.GeneratedMessage $_createMessage() => ReactionCount._();
  @$core.override
  ReactionCount createEmptyInstance() => ReactionCount._();
  @$core.pragma('dart2js:noInline')
  static ReactionCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionCount>(
          ReactionCount.$_createMessage);
  static ReactionCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get emoji => $_getSZ(0);
  @$pb.TagNumber(1)
  set emoji($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);

  /// In RPC responses: whether the caller reacted with this emoji. Always
  /// false in events (clients compare `ReactionChanged.user_id` with themselves).
  @$pb.TagNumber(3)
  $core.bool get reactedByMe => $_getBF(2);
  @$pb.TagNumber(3)
  set reactedByMe($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReactedByMe() => $_has(2);
  @$pb.TagNumber(3)
  void clearReactedByMe() => $_clearField(3);
}

class Reaction extends $pb.GeneratedMessage {
  factory Reaction({
    $0.UserSummary? user,
    $core.String? emoji,
    $1.Timestamp? createdAt,
  }) {
    final result = Reaction._();
    if (user != null) result.user = user;
    if (emoji != null) result.emoji = emoji;
    if (createdAt != null) result.createdAt = createdAt;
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Reaction.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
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
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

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

class SendMessageRequest extends $pb.GeneratedMessage {
  factory SendMessageRequest({
    $core.String? conversationId,
    $core.String? clientId,
    $core.String? text,
    $core.String? stampId,
    $core.Iterable<$core.String>? attachmentAssetIds,
    LocationShare? location,
    $core.String? replyToMessageId,
  }) {
    final result = SendMessageRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (clientId != null) result.clientId = clientId;
    if (text != null) result.text = text;
    if (stampId != null) result.stampId = stampId;
    if (attachmentAssetIds != null)
      result.attachmentAssetIds.addAll(attachmentAssetIds);
    if (location != null) result.location = location;
    if (replyToMessageId != null) result.replyToMessageId = replyToMessageId;
    return result;
  }

  SendMessageRequest._();

  factory SendMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMessageRequest()..mergeFromBuffer(data, registry);
  factory SendMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SendMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'clientId')
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..pPS(5, _omitFieldNames ? '' : 'attachmentAssetIds')
    ..aOM<LocationShare>(6, _omitFieldNames ? '' : 'location',
        subBuilder: LocationShare.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'replyToMessageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMessageRequest copyWith(void Function(SendMessageRequest) updates) =>
      super.copyWith((message) => updates(message as SendMessageRequest))
          as SendMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SendMessageRequest() / SendMessageRequest.new instead')
  static SendMessageRequest create() => SendMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendMessageRequest._();
  @$core.override
  SendMessageRequest createEmptyInstance() => SendMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static SendMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendMessageRequest>(
          SendMessageRequest.$_createMessage);
  static SendMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Idempotency key chosen by the client (a UUID works well).
  @$pb.TagNumber(2)
  $core.String get clientId => $_getSZ(1);
  @$pb.TagNumber(2)
  set clientId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClientId() => $_has(1);
  @$pb.TagNumber(2)
  void clearClientId() => $_clearField(2);

  /// The message text, or the caption of a media message; longest allowed
  /// `Capabilities.max_text_length`.
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);

  /// Uploads of the caller with purpose CHAT_IMAGE, CHAT_VIDEO, CHAT_AUDIO or
  /// CHAT_FILE; at most `Capabilities.max_attachments`.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get attachmentAssetIds => $_getList(4);

  @$pb.TagNumber(6)
  LocationShare get location => $_getN(5);
  @$pb.TagNumber(6)
  set location(LocationShare value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasLocation() => $_has(5);
  @$pb.TagNumber(6)
  void clearLocation() => $_clearField(6);
  @$pb.TagNumber(6)
  LocationShare ensureLocation() => $_ensure(5);

  /// Makes the message a reply to another message of the same conversation.
  @$pb.TagNumber(7)
  $core.String get replyToMessageId => $_getSZ(6);
  @$pb.TagNumber(7)
  set replyToMessageId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasReplyToMessageId() => $_has(6);
  @$pb.TagNumber(7)
  void clearReplyToMessageId() => $_clearField(7);
}

class SendMessageResponse extends $pb.GeneratedMessage {
  factory SendMessageResponse({
    Message? message,
    $core.bool? duplicate,
  }) {
    final result = SendMessageResponse._();
    if (message != null) result.message = message;
    if (duplicate != null) result.duplicate = duplicate;
    return result;
  }

  SendMessageResponse._();

  factory SendMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMessageResponse()..mergeFromBuffer(data, registry);
  factory SendMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SendMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'duplicate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendMessageResponse copyWith(void Function(SendMessageResponse) updates) =>
      super.copyWith((message) => updates(message as SendMessageResponse))
          as SendMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SendMessageResponse() / SendMessageResponse.new instead')
  static SendMessageResponse create() => SendMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendMessageResponse._();
  @$core.override
  SendMessageResponse createEmptyInstance() => SendMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static SendMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendMessageResponse>(
          SendMessageResponse.$_createMessage);
  static SendMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);

  /// The message had already been sent with this `client_id`.
  @$pb.TagNumber(2)
  $core.bool get duplicate => $_getBF(1);
  @$pb.TagNumber(2)
  set duplicate($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDuplicate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDuplicate() => $_clearField(2);
}

class SendHelloRequest extends $pb.GeneratedMessage {
  factory SendHelloRequest({
    $core.String? userId,
  }) {
    final result = SendHelloRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  SendHelloRequest._();

  factory SendHelloRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendHelloRequest()..mergeFromBuffer(data, registry);
  factory SendHelloRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendHelloRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendHelloRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SendHelloRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendHelloRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendHelloRequest copyWith(void Function(SendHelloRequest) updates) =>
      super.copyWith((message) => updates(message as SendHelloRequest))
          as SendHelloRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SendHelloRequest() / SendHelloRequest.new instead')
  static SendHelloRequest create() => SendHelloRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendHelloRequest._();
  @$core.override
  SendHelloRequest createEmptyInstance() => SendHelloRequest._();
  @$core.pragma('dart2js:noInline')
  static SendHelloRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SendHelloRequest>(
          SendHelloRequest.$_createMessage);
  static SendHelloRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class SendHelloResponse extends $pb.GeneratedMessage {
  factory SendHelloResponse({
    Message? message,
    Conversation? conversation,
  }) {
    final result = SendHelloResponse._();
    if (message != null) result.message = message;
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  SendHelloResponse._();

  factory SendHelloResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendHelloResponse()..mergeFromBuffer(data, registry);
  factory SendHelloResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendHelloResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendHelloResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SendHelloResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..aOM<Conversation>(2, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendHelloResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendHelloResponse copyWith(void Function(SendHelloResponse) updates) =>
      super.copyWith((message) => updates(message as SendHelloResponse))
          as SendHelloResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SendHelloResponse() / SendHelloResponse.new instead')
  static SendHelloResponse create() => SendHelloResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendHelloResponse._();
  @$core.override
  SendHelloResponse createEmptyInstance() => SendHelloResponse._();
  @$core.pragma('dart2js:noInline')
  static SendHelloResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SendHelloResponse>(
          SendHelloResponse.$_createMessage);
  static SendHelloResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);

  @$pb.TagNumber(2)
  Conversation get conversation => $_getN(1);
  @$pb.TagNumber(2)
  set conversation(Conversation value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasConversation() => $_has(1);
  @$pb.TagNumber(2)
  void clearConversation() => $_clearField(2);
  @$pb.TagNumber(2)
  Conversation ensureConversation() => $_ensure(1);
}

class EditMessageRequest extends $pb.GeneratedMessage {
  factory EditMessageRequest({
    $core.String? messageId,
    $core.String? text,
  }) {
    final result = EditMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    if (text != null) result.text = text;
    return result;
  }

  EditMessageRequest._();

  factory EditMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditMessageRequest()..mergeFromBuffer(data, registry);
  factory EditMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EditMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: EditMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditMessageRequest copyWith(void Function(EditMessageRequest) updates) =>
      super.copyWith((message) => updates(message as EditMessageRequest))
          as EditMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EditMessageRequest() / EditMessageRequest.new instead')
  static EditMessageRequest create() => EditMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => EditMessageRequest._();
  @$core.override
  EditMessageRequest createEmptyInstance() => EditMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static EditMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EditMessageRequest>(
          EditMessageRequest.$_createMessage);
  static EditMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
}

class EditMessageResponse extends $pb.GeneratedMessage {
  factory EditMessageResponse({
    Message? message,
  }) {
    final result = EditMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  EditMessageResponse._();

  factory EditMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditMessageResponse()..mergeFromBuffer(data, registry);
  factory EditMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EditMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EditMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: EditMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EditMessageResponse copyWith(void Function(EditMessageResponse) updates) =>
      super.copyWith((message) => updates(message as EditMessageResponse))
          as EditMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use EditMessageResponse() / EditMessageResponse.new instead')
  static EditMessageResponse create() => EditMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => EditMessageResponse._();
  @$core.override
  EditMessageResponse createEmptyInstance() => EditMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static EditMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EditMessageResponse>(
          EditMessageResponse.$_createMessage);
  static EditMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

class DeleteMessageRequest extends $pb.GeneratedMessage {
  factory DeleteMessageRequest({
    $core.String? messageId,
  }) {
    final result = DeleteMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  DeleteMessageRequest._();

  factory DeleteMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMessageRequest()..mergeFromBuffer(data, registry);
  factory DeleteMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeleteMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMessageRequest copyWith(void Function(DeleteMessageRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteMessageRequest))
          as DeleteMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteMessageRequest() / DeleteMessageRequest.new instead')
  static DeleteMessageRequest create() => DeleteMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMessageRequest._();
  @$core.override
  DeleteMessageRequest createEmptyInstance() => DeleteMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMessageRequest>(
          DeleteMessageRequest.$_createMessage);
  static DeleteMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class DeleteMessageResponse extends $pb.GeneratedMessage {
  factory DeleteMessageResponse({
    Message? message,
  }) {
    final result = DeleteMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  DeleteMessageResponse._();

  factory DeleteMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMessageResponse()..mergeFromBuffer(data, registry);
  factory DeleteMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeleteMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMessageResponse copyWith(
          void Function(DeleteMessageResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteMessageResponse))
          as DeleteMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteMessageResponse() / DeleteMessageResponse.new instead')
  static DeleteMessageResponse create() => DeleteMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMessageResponse._();
  @$core.override
  DeleteMessageResponse createEmptyInstance() => DeleteMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMessageResponse>(
          DeleteMessageResponse.$_createMessage);
  static DeleteMessageResponse? _defaultInstance;

  /// The tombstone.
  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

class GetMessageRequest extends $pb.GeneratedMessage {
  factory GetMessageRequest({
    $core.String? messageId,
  }) {
    final result = GetMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  GetMessageRequest._();

  factory GetMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMessageRequest()..mergeFromBuffer(data, registry);
  factory GetMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMessageRequest copyWith(void Function(GetMessageRequest) updates) =>
      super.copyWith((message) => updates(message as GetMessageRequest))
          as GetMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMessageRequest() / GetMessageRequest.new instead')
  static GetMessageRequest create() => GetMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMessageRequest._();
  @$core.override
  GetMessageRequest createEmptyInstance() => GetMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMessageRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMessageRequest>(
          GetMessageRequest.$_createMessage);
  static GetMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class GetMessageResponse extends $pb.GeneratedMessage {
  factory GetMessageResponse({
    Message? message,
  }) {
    final result = GetMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  GetMessageResponse._();

  factory GetMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMessageResponse()..mergeFromBuffer(data, registry);
  factory GetMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMessageResponse copyWith(void Function(GetMessageResponse) updates) =>
      super.copyWith((message) => updates(message as GetMessageResponse))
          as GetMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMessageResponse() / GetMessageResponse.new instead')
  static GetMessageResponse create() => GetMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMessageResponse._();
  @$core.override
  GetMessageResponse createEmptyInstance() => GetMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMessageResponse>(
          GetMessageResponse.$_createMessage);
  static GetMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

enum ListMessagesRequest_Position {
  before,
  after,
  aroundMessageId,
  aroundUnread,
  notSet
}

class ListMessagesRequest extends $pb.GeneratedMessage {
  factory ListMessagesRequest({
    $core.String? conversationId,
    $core.int? limit,
    $core.String? before,
    $core.String? after,
    $core.String? aroundMessageId,
    $core.bool? aroundUnread,
  }) {
    final result = ListMessagesRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (limit != null) result.limit = limit;
    if (before != null) result.before = before;
    if (after != null) result.after = after;
    if (aroundMessageId != null) result.aroundMessageId = aroundMessageId;
    if (aroundUnread != null) result.aroundUnread = aroundUnread;
    return result;
  }

  ListMessagesRequest._();

  factory ListMessagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMessagesRequest()..mergeFromBuffer(data, registry);
  factory ListMessagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMessagesRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ListMessagesRequest_Position>
      _ListMessagesRequest_PositionByTag = {
    3: ListMessagesRequest_Position.before,
    4: ListMessagesRequest_Position.after,
    5: ListMessagesRequest_Position.aroundMessageId,
    6: ListMessagesRequest_Position.aroundUnread,
    0: ListMessagesRequest_Position.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMessagesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListMessagesRequest.$_createMessage)
    ..oo(0, [3, 4, 5, 6])
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..aOS(3, _omitFieldNames ? '' : 'before')
    ..aOS(4, _omitFieldNames ? '' : 'after')
    ..aOS(5, _omitFieldNames ? '' : 'aroundMessageId')
    ..aOB(6, _omitFieldNames ? '' : 'aroundUnread')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMessagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMessagesRequest copyWith(void Function(ListMessagesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMessagesRequest))
          as ListMessagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMessagesRequest() / ListMessagesRequest.new instead')
  static ListMessagesRequest create() => ListMessagesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMessagesRequest._();
  @$core.override
  ListMessagesRequest createEmptyInstance() => ListMessagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMessagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMessagesRequest>(
          ListMessagesRequest.$_createMessage);
  static ListMessagesRequest? _defaultInstance;

  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  ListMessagesRequest_Position whichPosition() =>
      _ListMessagesRequest_PositionByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  void clearPosition() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Default 30, at most 100.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);

  /// Messages older than this cursor (`older_cursor` of an earlier response).
  @$pb.TagNumber(3)
  $core.String get before => $_getSZ(2);
  @$pb.TagNumber(3)
  set before($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBefore() => $_has(2);
  @$pb.TagNumber(3)
  void clearBefore() => $_clearField(3);

  /// Messages newer than this cursor (`newer_cursor` of an earlier response).
  @$pb.TagNumber(4)
  $core.String get after => $_getSZ(3);
  @$pb.TagNumber(4)
  set after($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAfter() => $_has(3);
  @$pb.TagNumber(4)
  void clearAfter() => $_clearField(4);

  /// A window centred on this message: jump to a reply, a search hit, a pin.
  @$pb.TagNumber(5)
  $core.String get aroundMessageId => $_getSZ(4);
  @$pb.TagNumber(5)
  set aroundMessageId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAroundMessageId() => $_has(4);
  @$pb.TagNumber(5)
  void clearAroundMessageId() => $_clearField(5);

  /// A window centred on the viewer's first unread message.
  @$pb.TagNumber(6)
  $core.bool get aroundUnread => $_getBF(5);
  @$pb.TagNumber(6)
  set aroundUnread($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAroundUnread() => $_has(5);
  @$pb.TagNumber(6)
  void clearAroundUnread() => $_clearField(6);
}

class ListMessagesResponse extends $pb.GeneratedMessage {
  factory ListMessagesResponse({
    $core.Iterable<Message>? messages,
    $core.String? olderCursor,
    $core.bool? hasOlder,
    $core.String? newerCursor,
    $core.bool? hasNewer,
    $core.Iterable<ReadCursor>? readCursors,
  }) {
    final result = ListMessagesResponse._();
    if (messages != null) result.messages.addAll(messages);
    if (olderCursor != null) result.olderCursor = olderCursor;
    if (hasOlder != null) result.hasOlder = hasOlder;
    if (newerCursor != null) result.newerCursor = newerCursor;
    if (hasNewer != null) result.hasNewer = hasNewer;
    if (readCursors != null) result.readCursors.addAll(readCursors);
    return result;
  }

  ListMessagesResponse._();

  factory ListMessagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMessagesResponse()..mergeFromBuffer(data, registry);
  factory ListMessagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMessagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMessagesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListMessagesResponse.$_createMessage)
    ..pPM<Message>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: Message.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'olderCursor')
    ..aOB(3, _omitFieldNames ? '' : 'hasOlder')
    ..aOS(4, _omitFieldNames ? '' : 'newerCursor')
    ..aOB(5, _omitFieldNames ? '' : 'hasNewer')
    ..pPM<ReadCursor>(6, _omitFieldNames ? '' : 'readCursors',
        subBuilder: ReadCursor.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMessagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMessagesResponse copyWith(void Function(ListMessagesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMessagesResponse))
          as ListMessagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMessagesResponse() / ListMessagesResponse.new instead')
  static ListMessagesResponse create() => ListMessagesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMessagesResponse._();
  @$core.override
  ListMessagesResponse createEmptyInstance() => ListMessagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMessagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMessagesResponse>(
          ListMessagesResponse.$_createMessage);
  static ListMessagesResponse? _defaultInstance;

  /// Oldest first.
  @$pb.TagNumber(1)
  $pb.PbList<Message> get messages => $_getList(0);

  /// Pass as `before` to continue towards older messages. Both cursors are
  /// set even when `messages` is empty.
  @$pb.TagNumber(2)
  $core.String get olderCursor => $_getSZ(1);
  @$pb.TagNumber(2)
  set olderCursor($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOlderCursor() => $_has(1);
  @$pb.TagNumber(2)
  void clearOlderCursor() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get hasOlder => $_getBF(2);
  @$pb.TagNumber(3)
  set hasOlder($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHasOlder() => $_has(2);
  @$pb.TagNumber(3)
  void clearHasOlder() => $_clearField(3);

  /// Pass as `after` to continue towards newer messages (or to catch up
  /// after a reconnect: an empty page returns a cursor that keeps working).
  @$pb.TagNumber(4)
  $core.String get newerCursor => $_getSZ(3);
  @$pb.TagNumber(4)
  set newerCursor($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNewerCursor() => $_has(3);
  @$pb.TagNumber(4)
  void clearNewerCursor() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get hasNewer => $_getBF(4);
  @$pb.TagNumber(5)
  set hasNewer($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHasNewer() => $_has(4);
  @$pb.TagNumber(5)
  void clearHasNewer() => $_clearField(5);

  /// Read cursors of the members who accepted the conversation, for "read"
  /// marks under the viewer's own messages.
  @$pb.TagNumber(6)
  $pb.PbList<ReadCursor> get readCursors => $_getList(5);
}

class SearchMessagesRequest extends $pb.GeneratedMessage {
  factory SearchMessagesRequest({
    $core.String? conversationId,
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = SearchMessagesRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  SearchMessagesRequest._();

  factory SearchMessagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchMessagesRequest()..mergeFromBuffer(data, registry);
  factory SearchMessagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchMessagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchMessagesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SearchMessagesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchMessagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchMessagesRequest copyWith(
          void Function(SearchMessagesRequest) updates) =>
      super.copyWith((message) => updates(message as SearchMessagesRequest))
          as SearchMessagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchMessagesRequest() / SearchMessagesRequest.new instead')
  static SearchMessagesRequest create() => SearchMessagesRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchMessagesRequest._();
  @$core.override
  SearchMessagesRequest createEmptyInstance() => SearchMessagesRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchMessagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchMessagesRequest>(
          SearchMessagesRequest.$_createMessage);
  static SearchMessagesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  /// Default 30, at most 50.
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

class SearchMessagesResponse extends $pb.GeneratedMessage {
  factory SearchMessagesResponse({
    $core.Iterable<Message>? messages,
    $0.PageInfo? page,
  }) {
    final result = SearchMessagesResponse._();
    if (messages != null) result.messages.addAll(messages);
    if (page != null) result.page = page;
    return result;
  }

  SearchMessagesResponse._();

  factory SearchMessagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchMessagesResponse()..mergeFromBuffer(data, registry);
  factory SearchMessagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchMessagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchMessagesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SearchMessagesResponse.$_createMessage)
    ..pPM<Message>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: Message.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchMessagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchMessagesResponse copyWith(
          void Function(SearchMessagesResponse) updates) =>
      super.copyWith((message) => updates(message as SearchMessagesResponse))
          as SearchMessagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchMessagesResponse() / SearchMessagesResponse.new instead')
  static SearchMessagesResponse create() => SearchMessagesResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchMessagesResponse._();
  @$core.override
  SearchMessagesResponse createEmptyInstance() => SearchMessagesResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchMessagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchMessagesResponse>(
          SearchMessagesResponse.$_createMessage);
  static SearchMessagesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Message> get messages => $_getList(0);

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

class ForwardMessagesRequest extends $pb.GeneratedMessage {
  factory ForwardMessagesRequest({
    $core.Iterable<$core.String>? messageIds,
    $core.Iterable<$core.String>? conversationIds,
    $core.String? clientId,
  }) {
    final result = ForwardMessagesRequest._();
    if (messageIds != null) result.messageIds.addAll(messageIds);
    if (conversationIds != null) result.conversationIds.addAll(conversationIds);
    if (clientId != null) result.clientId = clientId;
    return result;
  }

  ForwardMessagesRequest._();

  factory ForwardMessagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ForwardMessagesRequest()..mergeFromBuffer(data, registry);
  factory ForwardMessagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ForwardMessagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ForwardMessagesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ForwardMessagesRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'messageIds')
    ..pPS(2, _omitFieldNames ? '' : 'conversationIds')
    ..aOS(3, _omitFieldNames ? '' : 'clientId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ForwardMessagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ForwardMessagesRequest copyWith(
          void Function(ForwardMessagesRequest) updates) =>
      super.copyWith((message) => updates(message as ForwardMessagesRequest))
          as ForwardMessagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ForwardMessagesRequest() / ForwardMessagesRequest.new instead')
  static ForwardMessagesRequest create() => ForwardMessagesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ForwardMessagesRequest._();
  @$core.override
  ForwardMessagesRequest createEmptyInstance() => ForwardMessagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ForwardMessagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ForwardMessagesRequest>(
          ForwardMessagesRequest.$_createMessage);
  static ForwardMessagesRequest? _defaultInstance;

  /// Messages the caller can see, forwarded in conversation order.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get messageIds => $_getList(0);

  /// Where to; the caller must be able to send there.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get conversationIds => $_getList(1);

  /// Idempotency key for the whole request (each copy adds a suffix of its
  /// own, which is why it is shorter than a `SendMessageRequest.client_id`).
  @$pb.TagNumber(3)
  $core.String get clientId => $_getSZ(2);
  @$pb.TagNumber(3)
  set clientId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasClientId() => $_has(2);
  @$pb.TagNumber(3)
  void clearClientId() => $_clearField(3);
}

class ForwardMessagesResponse extends $pb.GeneratedMessage {
  factory ForwardMessagesResponse({
    $core.Iterable<Message>? messages,
  }) {
    final result = ForwardMessagesResponse._();
    if (messages != null) result.messages.addAll(messages);
    return result;
  }

  ForwardMessagesResponse._();

  factory ForwardMessagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ForwardMessagesResponse()..mergeFromBuffer(data, registry);
  factory ForwardMessagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ForwardMessagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ForwardMessagesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ForwardMessagesResponse.$_createMessage)
    ..pPM<Message>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ForwardMessagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ForwardMessagesResponse copyWith(
          void Function(ForwardMessagesResponse) updates) =>
      super.copyWith((message) => updates(message as ForwardMessagesResponse))
          as ForwardMessagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ForwardMessagesResponse() / ForwardMessagesResponse.new instead')
  static ForwardMessagesResponse create() => ForwardMessagesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ForwardMessagesResponse._();
  @$core.override
  ForwardMessagesResponse createEmptyInstance() => ForwardMessagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ForwardMessagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ForwardMessagesResponse>(
          ForwardMessagesResponse.$_createMessage);
  static ForwardMessagesResponse? _defaultInstance;

  /// The new messages (one per source message and target conversation).
  @$pb.TagNumber(1)
  $pb.PbList<Message> get messages => $_getList(0);
}

class AddReactionRequest extends $pb.GeneratedMessage {
  factory AddReactionRequest({
    $core.String? messageId,
    $core.String? emoji,
  }) {
    final result = AddReactionRequest._();
    if (messageId != null) result.messageId = messageId;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  AddReactionRequest._();

  factory AddReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddReactionRequest()..mergeFromBuffer(data, registry);
  factory AddReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddReactionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AddReactionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddReactionRequest copyWith(void Function(AddReactionRequest) updates) =>
      super.copyWith((message) => updates(message as AddReactionRequest))
          as AddReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddReactionRequest() / AddReactionRequest.new instead')
  static AddReactionRequest create() => AddReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddReactionRequest._();
  @$core.override
  AddReactionRequest createEmptyInstance() => AddReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static AddReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddReactionRequest>(
          AddReactionRequest.$_createMessage);
  static AddReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  /// One emoji.
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);
}

class AddReactionResponse extends $pb.GeneratedMessage {
  factory AddReactionResponse({
    $core.Iterable<ReactionCount>? reactions,
  }) {
    final result = AddReactionResponse._();
    if (reactions != null) result.reactions.addAll(reactions);
    return result;
  }

  AddReactionResponse._();

  factory AddReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddReactionResponse()..mergeFromBuffer(data, registry);
  factory AddReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddReactionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AddReactionResponse.$_createMessage)
    ..pPM<ReactionCount>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddReactionResponse copyWith(void Function(AddReactionResponse) updates) =>
      super.copyWith((message) => updates(message as AddReactionResponse))
          as AddReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AddReactionResponse() / AddReactionResponse.new instead')
  static AddReactionResponse create() => AddReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddReactionResponse._();
  @$core.override
  AddReactionResponse createEmptyInstance() => AddReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static AddReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddReactionResponse>(
          AddReactionResponse.$_createMessage);
  static AddReactionResponse? _defaultInstance;

  /// All reactions of the message after the change.
  @$pb.TagNumber(1)
  $pb.PbList<ReactionCount> get reactions => $_getList(0);
}

class RemoveReactionRequest extends $pb.GeneratedMessage {
  factory RemoveReactionRequest({
    $core.String? messageId,
    $core.String? emoji,
  }) {
    final result = RemoveReactionRequest._();
    if (messageId != null) result.messageId = messageId;
    if (emoji != null) result.emoji = emoji;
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveReactionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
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
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);
}

class RemoveReactionResponse extends $pb.GeneratedMessage {
  factory RemoveReactionResponse({
    $core.Iterable<ReactionCount>? reactions,
  }) {
    final result = RemoveReactionResponse._();
    if (reactions != null) result.reactions.addAll(reactions);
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveReactionResponse.$_createMessage)
    ..pPM<ReactionCount>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: ReactionCount.$_createMessage)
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
  $pb.PbList<ReactionCount> get reactions => $_getList(0);
}

class ListReactionsRequest extends $pb.GeneratedMessage {
  factory ListReactionsRequest({
    $core.String? messageId,
    $core.String? emoji,
    $0.PageRequest? page,
  }) {
    final result = ListReactionsRequest._();
    if (messageId != null) result.messageId = messageId;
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListReactionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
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
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  /// Only this emoji; empty for all.
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// Default 50, at most 100.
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

class ListReactionsResponse extends $pb.GeneratedMessage {
  factory ListReactionsResponse({
    $core.Iterable<Reaction>? reactions,
    $0.PageInfo? page,
  }) {
    final result = ListReactionsResponse._();
    if (reactions != null) result.reactions.addAll(reactions);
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
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListReactionsResponse.$_createMessage)
    ..pPM<Reaction>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: Reaction.$_createMessage)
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
  $pb.PbList<Reaction> get reactions => $_getList(0);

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

class PinMessageRequest extends $pb.GeneratedMessage {
  factory PinMessageRequest({
    $core.String? messageId,
  }) {
    final result = PinMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  PinMessageRequest._();

  factory PinMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinMessageRequest()..mergeFromBuffer(data, registry);
  factory PinMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: PinMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinMessageRequest copyWith(void Function(PinMessageRequest) updates) =>
      super.copyWith((message) => updates(message as PinMessageRequest))
          as PinMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinMessageRequest() / PinMessageRequest.new instead')
  static PinMessageRequest create() => PinMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinMessageRequest._();
  @$core.override
  PinMessageRequest createEmptyInstance() => PinMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static PinMessageRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinMessageRequest>(
          PinMessageRequest.$_createMessage);
  static PinMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class PinMessageResponse extends $pb.GeneratedMessage {
  factory PinMessageResponse({
    Message? message,
  }) {
    final result = PinMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  PinMessageResponse._();

  factory PinMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinMessageResponse()..mergeFromBuffer(data, registry);
  factory PinMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: PinMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinMessageResponse copyWith(void Function(PinMessageResponse) updates) =>
      super.copyWith((message) => updates(message as PinMessageResponse))
          as PinMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinMessageResponse() / PinMessageResponse.new instead')
  static PinMessageResponse create() => PinMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinMessageResponse._();
  @$core.override
  PinMessageResponse createEmptyInstance() => PinMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static PinMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PinMessageResponse>(
          PinMessageResponse.$_createMessage);
  static PinMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

class UnpinMessageRequest extends $pb.GeneratedMessage {
  factory UnpinMessageRequest({
    $core.String? messageId,
  }) {
    final result = UnpinMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  UnpinMessageRequest._();

  factory UnpinMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinMessageRequest()..mergeFromBuffer(data, registry);
  factory UnpinMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UnpinMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinMessageRequest copyWith(void Function(UnpinMessageRequest) updates) =>
      super.copyWith((message) => updates(message as UnpinMessageRequest))
          as UnpinMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnpinMessageRequest() / UnpinMessageRequest.new instead')
  static UnpinMessageRequest create() => UnpinMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpinMessageRequest._();
  @$core.override
  UnpinMessageRequest createEmptyInstance() => UnpinMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpinMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinMessageRequest>(
          UnpinMessageRequest.$_createMessage);
  static UnpinMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class UnpinMessageResponse extends $pb.GeneratedMessage {
  factory UnpinMessageResponse({
    Message? message,
  }) {
    final result = UnpinMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  UnpinMessageResponse._();

  factory UnpinMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinMessageResponse()..mergeFromBuffer(data, registry);
  factory UnpinMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpinMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpinMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UnpinMessageResponse.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpinMessageResponse copyWith(void Function(UnpinMessageResponse) updates) =>
      super.copyWith((message) => updates(message as UnpinMessageResponse))
          as UnpinMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpinMessageResponse() / UnpinMessageResponse.new instead')
  static UnpinMessageResponse create() => UnpinMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpinMessageResponse._();
  @$core.override
  UnpinMessageResponse createEmptyInstance() => UnpinMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpinMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpinMessageResponse>(
          UnpinMessageResponse.$_createMessage);
  static UnpinMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

class ListPinnedMessagesRequest extends $pb.GeneratedMessage {
  factory ListPinnedMessagesRequest({
    $core.String? conversationId,
    $0.PageRequest? page,
  }) {
    final result = ListPinnedMessagesRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (page != null) result.page = page;
    return result;
  }

  ListPinnedMessagesRequest._();

  factory ListPinnedMessagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPinnedMessagesRequest()..mergeFromBuffer(data, registry);
  factory ListPinnedMessagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPinnedMessagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPinnedMessagesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListPinnedMessagesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPinnedMessagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPinnedMessagesRequest copyWith(
          void Function(ListPinnedMessagesRequest) updates) =>
      super.copyWith((message) => updates(message as ListPinnedMessagesRequest))
          as ListPinnedMessagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPinnedMessagesRequest() / ListPinnedMessagesRequest.new instead')
  static ListPinnedMessagesRequest create() => ListPinnedMessagesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPinnedMessagesRequest._();
  @$core.override
  ListPinnedMessagesRequest createEmptyInstance() =>
      ListPinnedMessagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPinnedMessagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPinnedMessagesRequest>(
          ListPinnedMessagesRequest.$_createMessage);
  static ListPinnedMessagesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// Default 30, at most 50.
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

class ListPinnedMessagesResponse extends $pb.GeneratedMessage {
  factory ListPinnedMessagesResponse({
    $core.Iterable<Message>? messages,
    $0.PageInfo? page,
  }) {
    final result = ListPinnedMessagesResponse._();
    if (messages != null) result.messages.addAll(messages);
    if (page != null) result.page = page;
    return result;
  }

  ListPinnedMessagesResponse._();

  factory ListPinnedMessagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPinnedMessagesResponse()..mergeFromBuffer(data, registry);
  factory ListPinnedMessagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPinnedMessagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPinnedMessagesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListPinnedMessagesResponse.$_createMessage)
    ..pPM<Message>(1, _omitFieldNames ? '' : 'messages',
        subBuilder: Message.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPinnedMessagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPinnedMessagesResponse copyWith(
          void Function(ListPinnedMessagesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPinnedMessagesResponse))
          as ListPinnedMessagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPinnedMessagesResponse() / ListPinnedMessagesResponse.new instead')
  static ListPinnedMessagesResponse create() => ListPinnedMessagesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPinnedMessagesResponse._();
  @$core.override
  ListPinnedMessagesResponse createEmptyInstance() =>
      ListPinnedMessagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPinnedMessagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPinnedMessagesResponse>(
          ListPinnedMessagesResponse.$_createMessage);
  static ListPinnedMessagesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Message> get messages => $_getList(0);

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

class ListReadReceiptsRequest extends $pb.GeneratedMessage {
  factory ListReadReceiptsRequest({
    $core.String? messageId,
  }) {
    final result = ListReadReceiptsRequest._();
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  ListReadReceiptsRequest._();

  factory ListReadReceiptsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReadReceiptsRequest()..mergeFromBuffer(data, registry);
  factory ListReadReceiptsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReadReceiptsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReadReceiptsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListReadReceiptsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReadReceiptsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReadReceiptsRequest copyWith(
          void Function(ListReadReceiptsRequest) updates) =>
      super.copyWith((message) => updates(message as ListReadReceiptsRequest))
          as ListReadReceiptsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReadReceiptsRequest() / ListReadReceiptsRequest.new instead')
  static ListReadReceiptsRequest create() => ListReadReceiptsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListReadReceiptsRequest._();
  @$core.override
  ListReadReceiptsRequest createEmptyInstance() => ListReadReceiptsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListReadReceiptsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReadReceiptsRequest>(
          ListReadReceiptsRequest.$_createMessage);
  static ListReadReceiptsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);
}

class ReadReceipt extends $pb.GeneratedMessage {
  factory ReadReceipt({
    $0.UserSummary? user,
    $1.Timestamp? readAt,
  }) {
    final result = ReadReceipt._();
    if (user != null) result.user = user;
    if (readAt != null) result.readAt = readAt;
    return result;
  }

  ReadReceipt._();

  factory ReadReceipt.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadReceipt()..mergeFromBuffer(data, registry);
  factory ReadReceipt.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadReceipt()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReadReceipt',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReadReceipt.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'readAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadReceipt clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadReceipt copyWith(void Function(ReadReceipt) updates) =>
      super.copyWith((message) => updates(message as ReadReceipt))
          as ReadReceipt;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReadReceipt() / ReadReceipt.new instead')
  static ReadReceipt create() => ReadReceipt._();
  static $pb.GeneratedMessage $_createMessage() => ReadReceipt._();
  @$core.override
  ReadReceipt createEmptyInstance() => ReadReceipt._();
  @$core.pragma('dart2js:noInline')
  static ReadReceipt getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReadReceipt>(
          ReadReceipt.$_createMessage);
  static ReadReceipt? _defaultInstance;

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
  $1.Timestamp get readAt => $_getN(1);
  @$pb.TagNumber(2)
  set readAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReadAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearReadAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureReadAt() => $_ensure(1);
}

class ListReadReceiptsResponse extends $pb.GeneratedMessage {
  factory ListReadReceiptsResponse({
    $core.Iterable<ReadReceipt>? receipts,
    $core.int? unreadMemberCount,
  }) {
    final result = ListReadReceiptsResponse._();
    if (receipts != null) result.receipts.addAll(receipts);
    if (unreadMemberCount != null) result.unreadMemberCount = unreadMemberCount;
    return result;
  }

  ListReadReceiptsResponse._();

  factory ListReadReceiptsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReadReceiptsResponse()..mergeFromBuffer(data, registry);
  factory ListReadReceiptsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListReadReceiptsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListReadReceiptsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListReadReceiptsResponse.$_createMessage)
    ..pPM<ReadReceipt>(1, _omitFieldNames ? '' : 'receipts',
        subBuilder: ReadReceipt.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'unreadMemberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReadReceiptsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListReadReceiptsResponse copyWith(
          void Function(ListReadReceiptsResponse) updates) =>
      super.copyWith((message) => updates(message as ListReadReceiptsResponse))
          as ListReadReceiptsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListReadReceiptsResponse() / ListReadReceiptsResponse.new instead')
  static ListReadReceiptsResponse create() => ListReadReceiptsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListReadReceiptsResponse._();
  @$core.override
  ListReadReceiptsResponse createEmptyInstance() =>
      ListReadReceiptsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListReadReceiptsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListReadReceiptsResponse>(
          ListReadReceiptsResponse.$_createMessage);
  static ListReadReceiptsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ReadReceipt> get receipts => $_getList(0);

  /// Members (other than the sender) who have not read it yet.
  @$pb.TagNumber(2)
  $core.int get unreadMemberCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set unreadMemberCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnreadMemberCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnreadMemberCount() => $_clearField(2);
}

class ListSharedMediaRequest extends $pb.GeneratedMessage {
  factory ListSharedMediaRequest({
    $core.String? conversationId,
    SharedMediaFilter? filter,
    $0.PageRequest? page,
  }) {
    final result = ListSharedMediaRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (filter != null) result.filter = filter;
    if (page != null) result.page = page;
    return result;
  }

  ListSharedMediaRequest._();

  factory ListSharedMediaRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSharedMediaRequest()..mergeFromBuffer(data, registry);
  factory ListSharedMediaRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSharedMediaRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSharedMediaRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListSharedMediaRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aE<SharedMediaFilter>(2, _omitFieldNames ? '' : 'filter',
        enumValues: SharedMediaFilter.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSharedMediaRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSharedMediaRequest copyWith(
          void Function(ListSharedMediaRequest) updates) =>
      super.copyWith((message) => updates(message as ListSharedMediaRequest))
          as ListSharedMediaRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSharedMediaRequest() / ListSharedMediaRequest.new instead')
  static ListSharedMediaRequest create() => ListSharedMediaRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSharedMediaRequest._();
  @$core.override
  ListSharedMediaRequest createEmptyInstance() => ListSharedMediaRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSharedMediaRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSharedMediaRequest>(
          ListSharedMediaRequest.$_createMessage);
  static ListSharedMediaRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  SharedMediaFilter get filter => $_getN(1);
  @$pb.TagNumber(2)
  set filter(SharedMediaFilter value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFilter() => $_has(1);
  @$pb.TagNumber(2)
  void clearFilter() => $_clearField(2);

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

class SharedMedia extends $pb.GeneratedMessage {
  factory SharedMedia({
    $core.String? messageId,
    $fixnum.Int64? seq,
    $core.String? senderId,
    $2.Attachment? attachment,
    $1.Timestamp? createdAt,
  }) {
    final result = SharedMedia._();
    if (messageId != null) result.messageId = messageId;
    if (seq != null) result.seq = seq;
    if (senderId != null) result.senderId = senderId;
    if (attachment != null) result.attachment = attachment;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  SharedMedia._();

  factory SharedMedia.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SharedMedia()..mergeFromBuffer(data, registry);
  factory SharedMedia.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SharedMedia()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SharedMedia',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SharedMedia.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aInt64(2, _omitFieldNames ? '' : 'seq')
    ..aOS(3, _omitFieldNames ? '' : 'senderId')
    ..aOM<$2.Attachment>(4, _omitFieldNames ? '' : 'attachment',
        subBuilder: $2.Attachment.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SharedMedia clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SharedMedia copyWith(void Function(SharedMedia) updates) =>
      super.copyWith((message) => updates(message as SharedMedia))
          as SharedMedia;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SharedMedia() / SharedMedia.new instead')
  static SharedMedia create() => SharedMedia._();
  static $pb.GeneratedMessage $_createMessage() => SharedMedia._();
  @$core.override
  SharedMedia createEmptyInstance() => SharedMedia._();
  @$core.pragma('dart2js:noInline')
  static SharedMedia getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SharedMedia>(
          SharedMedia.$_createMessage);
  static SharedMedia? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get seq => $_getI64(1);
  @$pb.TagNumber(2)
  set seq($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeq() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeq() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get senderId => $_getSZ(2);
  @$pb.TagNumber(3)
  set senderId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSenderId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSenderId() => $_clearField(3);

  @$pb.TagNumber(4)
  $2.Attachment get attachment => $_getN(3);
  @$pb.TagNumber(4)
  set attachment($2.Attachment value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAttachment() => $_has(3);
  @$pb.TagNumber(4)
  void clearAttachment() => $_clearField(4);
  @$pb.TagNumber(4)
  $2.Attachment ensureAttachment() => $_ensure(3);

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

class ListSharedMediaResponse extends $pb.GeneratedMessage {
  factory ListSharedMediaResponse({
    $core.Iterable<SharedMedia>? items,
    $0.PageInfo? page,
  }) {
    final result = ListSharedMediaResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    return result;
  }

  ListSharedMediaResponse._();

  factory ListSharedMediaResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSharedMediaResponse()..mergeFromBuffer(data, registry);
  factory ListSharedMediaResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSharedMediaResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSharedMediaResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListSharedMediaResponse.$_createMessage)
    ..pPM<SharedMedia>(1, _omitFieldNames ? '' : 'items',
        subBuilder: SharedMedia.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSharedMediaResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSharedMediaResponse copyWith(
          void Function(ListSharedMediaResponse) updates) =>
      super.copyWith((message) => updates(message as ListSharedMediaResponse))
          as ListSharedMediaResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSharedMediaResponse() / ListSharedMediaResponse.new instead')
  static ListSharedMediaResponse create() => ListSharedMediaResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSharedMediaResponse._();
  @$core.override
  ListSharedMediaResponse createEmptyInstance() => ListSharedMediaResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSharedMediaResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSharedMediaResponse>(
          ListSharedMediaResponse.$_createMessage);
  static ListSharedMediaResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SharedMedia> get items => $_getList(0);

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

class PovRequest extends $pb.GeneratedMessage {
  factory PovRequest({
    $core.String? id,
    $core.String? conversationId,
    $core.String? requesterId,
    $core.String? targetId,
    $core.String? note,
    PovState? state,
    $1.Timestamp? expiresAt,
    $core.String? requestMessageId,
    $core.String? replyMessageId,
    $1.Timestamp? createdAt,
    $1.Timestamp? answeredAt,
    $core.bool? saved,
    $1.Timestamp? replyExpiresAt,
    $core.bool? replyExpired,
  }) {
    final result = PovRequest._();
    if (id != null) result.id = id;
    if (conversationId != null) result.conversationId = conversationId;
    if (requesterId != null) result.requesterId = requesterId;
    if (targetId != null) result.targetId = targetId;
    if (note != null) result.note = note;
    if (state != null) result.state = state;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (requestMessageId != null) result.requestMessageId = requestMessageId;
    if (replyMessageId != null) result.replyMessageId = replyMessageId;
    if (createdAt != null) result.createdAt = createdAt;
    if (answeredAt != null) result.answeredAt = answeredAt;
    if (saved != null) result.saved = saved;
    if (replyExpiresAt != null) result.replyExpiresAt = replyExpiresAt;
    if (replyExpired != null) result.replyExpired = replyExpired;
    return result;
  }

  PovRequest._();

  factory PovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PovRequest()..mergeFromBuffer(data, registry);
  factory PovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: PovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'conversationId')
    ..aOS(3, _omitFieldNames ? '' : 'requesterId')
    ..aOS(4, _omitFieldNames ? '' : 'targetId')
    ..aOS(5, _omitFieldNames ? '' : 'note')
    ..aE<PovState>(6, _omitFieldNames ? '' : 'state',
        enumValues: PovState.values)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'requestMessageId')
    ..aOS(9, _omitFieldNames ? '' : 'replyMessageId')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'answeredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'saved')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'replyExpiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(14, _omitFieldNames ? '' : 'replyExpired')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PovRequest copyWith(void Function(PovRequest) updates) =>
      super.copyWith((message) => updates(message as PovRequest)) as PovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PovRequest() / PovRequest.new instead')
  static PovRequest create() => PovRequest._();
  static $pb.GeneratedMessage $_createMessage() => PovRequest._();
  @$core.override
  PovRequest createEmptyInstance() => PovRequest._();
  @$core.pragma('dart2js:noInline')
  static PovRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PovRequest>(PovRequest.$_createMessage);
  static PovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get conversationId => $_getSZ(1);
  @$pb.TagNumber(2)
  set conversationId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasConversationId() => $_has(1);
  @$pb.TagNumber(2)
  void clearConversationId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get requesterId => $_getSZ(2);
  @$pb.TagNumber(3)
  set requesterId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRequesterId() => $_has(2);
  @$pb.TagNumber(3)
  void clearRequesterId() => $_clearField(3);

  /// The person asked.
  @$pb.TagNumber(4)
  $core.String get targetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set targetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTargetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearTargetId() => $_clearField(4);

  /// Optional short note shown with the request.
  @$pb.TagNumber(5)
  $core.String get note => $_getSZ(4);
  @$pb.TagNumber(5)
  set note($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasNote() => $_has(4);
  @$pb.TagNumber(5)
  void clearNote() => $_clearField(5);

  @$pb.TagNumber(6)
  PovState get state => $_getN(5);
  @$pb.TagNumber(6)
  set state(PovState value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasState() => $_has(5);
  @$pb.TagNumber(6)
  void clearState() => $_clearField(6);

  /// Until when it can be answered.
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

  /// The POV_REQUEST message in the conversation.
  @$pb.TagNumber(8)
  $core.String get requestMessageId => $_getSZ(7);
  @$pb.TagNumber(8)
  set requestMessageId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRequestMessageId() => $_has(7);
  @$pb.TagNumber(8)
  void clearRequestMessageId() => $_clearField(8);

  /// The media message that answered it, once answered.
  @$pb.TagNumber(9)
  $core.String get replyMessageId => $_getSZ(8);
  @$pb.TagNumber(9)
  set replyMessageId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasReplyMessageId() => $_has(8);
  @$pb.TagNumber(9)
  void clearReplyMessageId() => $_clearField(9);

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
  $1.Timestamp get answeredAt => $_getN(10);
  @$pb.TagNumber(11)
  set answeredAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasAnsweredAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearAnsweredAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureAnsweredAt() => $_ensure(10);

  /// The requester saved the answer.
  @$pb.TagNumber(12)
  $core.bool get saved => $_getBF(11);
  @$pb.TagNumber(12)
  set saved($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasSaved() => $_has(11);
  @$pb.TagNumber(12)
  void clearSaved() => $_clearField(12);

  /// When the unsaved answer disappears.
  @$pb.TagNumber(13)
  $1.Timestamp get replyExpiresAt => $_getN(12);
  @$pb.TagNumber(13)
  set replyExpiresAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasReplyExpiresAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearReplyExpiresAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureReplyExpiresAt() => $_ensure(12);

  /// The answer was not saved in time and is gone.
  @$pb.TagNumber(14)
  $core.bool get replyExpired => $_getBF(13);
  @$pb.TagNumber(14)
  set replyExpired($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasReplyExpired() => $_has(13);
  @$pb.TagNumber(14)
  void clearReplyExpired() => $_clearField(14);
}

/// Marks a media message as the answer to a POV request.
class PovReply extends $pb.GeneratedMessage {
  factory PovReply({
    $core.String? requestId,
    $1.Timestamp? expiresAt,
    $core.bool? saved,
    $core.bool? expired,
  }) {
    final result = PovReply._();
    if (requestId != null) result.requestId = requestId;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (saved != null) result.saved = saved;
    if (expired != null) result.expired = expired;
    return result;
  }

  PovReply._();

  factory PovReply.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PovReply()..mergeFromBuffer(data, registry);
  factory PovReply.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PovReply()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PovReply',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: PovReply.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'saved')
    ..aOB(4, _omitFieldNames ? '' : 'expired')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PovReply clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PovReply copyWith(void Function(PovReply) updates) =>
      super.copyWith((message) => updates(message as PovReply)) as PovReply;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PovReply() / PovReply.new instead')
  static PovReply create() => PovReply._();
  static $pb.GeneratedMessage $_createMessage() => PovReply._();
  @$core.override
  PovReply createEmptyInstance() => PovReply._();
  @$core.pragma('dart2js:noInline')
  static PovReply getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PovReply>(PovReply.$_createMessage);
  static PovReply? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);

  /// When the content disappears; unset once saved.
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
  $core.bool get saved => $_getBF(2);
  @$pb.TagNumber(3)
  set saved($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSaved() => $_has(2);
  @$pb.TagNumber(3)
  void clearSaved() => $_clearField(3);

  /// The content is gone (`attachments` is empty).
  @$pb.TagNumber(4)
  $core.bool get expired => $_getBF(3);
  @$pb.TagNumber(4)
  set expired($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasExpired() => $_has(3);
  @$pb.TagNumber(4)
  void clearExpired() => $_clearField(4);
}

class RequestPovRequest extends $pb.GeneratedMessage {
  factory RequestPovRequest({
    $core.String? conversationId,
    $core.String? note,
  }) {
    final result = RequestPovRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (note != null) result.note = note;
    return result;
  }

  RequestPovRequest._();

  factory RequestPovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPovRequest()..mergeFromBuffer(data, registry);
  factory RequestPovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RequestPovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPovRequest copyWith(void Function(RequestPovRequest) updates) =>
      super.copyWith((message) => updates(message as RequestPovRequest))
          as RequestPovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RequestPovRequest() / RequestPovRequest.new instead')
  static RequestPovRequest create() => RequestPovRequest._();
  static $pb.GeneratedMessage $_createMessage() => RequestPovRequest._();
  @$core.override
  RequestPovRequest createEmptyInstance() => RequestPovRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestPovRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RequestPovRequest>(
          RequestPovRequest.$_createMessage);
  static RequestPovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
}

class RequestPovResponse extends $pb.GeneratedMessage {
  factory RequestPovResponse({
    PovRequest? request,
    Message? message,
  }) {
    final result = RequestPovResponse._();
    if (request != null) result.request = request;
    if (message != null) result.message = message;
    return result;
  }

  RequestPovResponse._();

  factory RequestPovResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPovResponse()..mergeFromBuffer(data, registry);
  factory RequestPovResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPovResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPovResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RequestPovResponse.$_createMessage)
    ..aOM<PovRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: PovRequest.$_createMessage)
    ..aOM<Message>(2, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPovResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPovResponse copyWith(void Function(RequestPovResponse) updates) =>
      super.copyWith((message) => updates(message as RequestPovResponse))
          as RequestPovResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RequestPovResponse() / RequestPovResponse.new instead')
  static RequestPovResponse create() => RequestPovResponse._();
  static $pb.GeneratedMessage $_createMessage() => RequestPovResponse._();
  @$core.override
  RequestPovResponse createEmptyInstance() => RequestPovResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestPovResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestPovResponse>(
          RequestPovResponse.$_createMessage);
  static RequestPovResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PovRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(PovRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  PovRequest ensureRequest() => $_ensure(0);

  /// The POV_REQUEST message.
  @$pb.TagNumber(2)
  Message get message => $_getN(1);
  @$pb.TagNumber(2)
  set message(Message value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);
  @$pb.TagNumber(2)
  Message ensureMessage() => $_ensure(1);
}

class AnswerPovRequest extends $pb.GeneratedMessage {
  factory AnswerPovRequest({
    $core.String? requestId,
    $core.Iterable<$core.String>? attachmentAssetIds,
    $core.String? clientId,
    $core.String? text,
  }) {
    final result = AnswerPovRequest._();
    if (requestId != null) result.requestId = requestId;
    if (attachmentAssetIds != null)
      result.attachmentAssetIds.addAll(attachmentAssetIds);
    if (clientId != null) result.clientId = clientId;
    if (text != null) result.text = text;
    return result;
  }

  AnswerPovRequest._();

  factory AnswerPovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPovRequest()..mergeFromBuffer(data, registry);
  factory AnswerPovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerPovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AnswerPovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..pPS(2, _omitFieldNames ? '' : 'attachmentAssetIds')
    ..aOS(3, _omitFieldNames ? '' : 'clientId')
    ..aOS(4, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPovRequest copyWith(void Function(AnswerPovRequest) updates) =>
      super.copyWith((message) => updates(message as AnswerPovRequest))
          as AnswerPovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnswerPovRequest() / AnswerPovRequest.new instead')
  static AnswerPovRequest create() => AnswerPovRequest._();
  static $pb.GeneratedMessage $_createMessage() => AnswerPovRequest._();
  @$core.override
  AnswerPovRequest createEmptyInstance() => AnswerPovRequest._();
  @$core.pragma('dart2js:noInline')
  static AnswerPovRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AnswerPovRequest>(
          AnswerPovRequest.$_createMessage);
  static AnswerPovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);

  /// Uploads with purpose CHAT_IMAGE or CHAT_VIDEO.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get attachmentAssetIds => $_getList(1);

  /// Idempotency key chosen by the client.
  @$pb.TagNumber(3)
  $core.String get clientId => $_getSZ(2);
  @$pb.TagNumber(3)
  set clientId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasClientId() => $_has(2);
  @$pb.TagNumber(3)
  void clearClientId() => $_clearField(3);

  /// Optional caption.
  @$pb.TagNumber(4)
  $core.String get text => $_getSZ(3);
  @$pb.TagNumber(4)
  set text($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasText() => $_has(3);
  @$pb.TagNumber(4)
  void clearText() => $_clearField(4);
}

class AnswerPovResponse extends $pb.GeneratedMessage {
  factory AnswerPovResponse({
    PovRequest? request,
    Message? message,
  }) {
    final result = AnswerPovResponse._();
    if (request != null) result.request = request;
    if (message != null) result.message = message;
    return result;
  }

  AnswerPovResponse._();

  factory AnswerPovResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPovResponse()..mergeFromBuffer(data, registry);
  factory AnswerPovResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerPovResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerPovResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AnswerPovResponse.$_createMessage)
    ..aOM<PovRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: PovRequest.$_createMessage)
    ..aOM<Message>(2, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPovResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerPovResponse copyWith(void Function(AnswerPovResponse) updates) =>
      super.copyWith((message) => updates(message as AnswerPovResponse))
          as AnswerPovResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnswerPovResponse() / AnswerPovResponse.new instead')
  static AnswerPovResponse create() => AnswerPovResponse._();
  static $pb.GeneratedMessage $_createMessage() => AnswerPovResponse._();
  @$core.override
  AnswerPovResponse createEmptyInstance() => AnswerPovResponse._();
  @$core.pragma('dart2js:noInline')
  static AnswerPovResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AnswerPovResponse>(
          AnswerPovResponse.$_createMessage);
  static AnswerPovResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PovRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(PovRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  PovRequest ensureRequest() => $_ensure(0);

  /// The answer.
  @$pb.TagNumber(2)
  Message get message => $_getN(1);
  @$pb.TagNumber(2)
  set message(Message value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);
  @$pb.TagNumber(2)
  Message ensureMessage() => $_ensure(1);
}

class DeclinePovRequest extends $pb.GeneratedMessage {
  factory DeclinePovRequest({
    $core.String? requestId,
  }) {
    final result = DeclinePovRequest._();
    if (requestId != null) result.requestId = requestId;
    return result;
  }

  DeclinePovRequest._();

  factory DeclinePovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclinePovRequest()..mergeFromBuffer(data, registry);
  factory DeclinePovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclinePovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeclinePovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeclinePovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclinePovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclinePovRequest copyWith(void Function(DeclinePovRequest) updates) =>
      super.copyWith((message) => updates(message as DeclinePovRequest))
          as DeclinePovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeclinePovRequest() / DeclinePovRequest.new instead')
  static DeclinePovRequest create() => DeclinePovRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeclinePovRequest._();
  @$core.override
  DeclinePovRequest createEmptyInstance() => DeclinePovRequest._();
  @$core.pragma('dart2js:noInline')
  static DeclinePovRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeclinePovRequest>(
          DeclinePovRequest.$_createMessage);
  static DeclinePovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);
}

class DeclinePovResponse extends $pb.GeneratedMessage {
  factory DeclinePovResponse({
    PovRequest? request,
  }) {
    final result = DeclinePovResponse._();
    if (request != null) result.request = request;
    return result;
  }

  DeclinePovResponse._();

  factory DeclinePovResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclinePovResponse()..mergeFromBuffer(data, registry);
  factory DeclinePovResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclinePovResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeclinePovResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeclinePovResponse.$_createMessage)
    ..aOM<PovRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: PovRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclinePovResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclinePovResponse copyWith(void Function(DeclinePovResponse) updates) =>
      super.copyWith((message) => updates(message as DeclinePovResponse))
          as DeclinePovResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeclinePovResponse() / DeclinePovResponse.new instead')
  static DeclinePovResponse create() => DeclinePovResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeclinePovResponse._();
  @$core.override
  DeclinePovResponse createEmptyInstance() => DeclinePovResponse._();
  @$core.pragma('dart2js:noInline')
  static DeclinePovResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeclinePovResponse>(
          DeclinePovResponse.$_createMessage);
  static DeclinePovResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PovRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(PovRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  PovRequest ensureRequest() => $_ensure(0);
}

class CancelPovRequest extends $pb.GeneratedMessage {
  factory CancelPovRequest({
    $core.String? requestId,
  }) {
    final result = CancelPovRequest._();
    if (requestId != null) result.requestId = requestId;
    return result;
  }

  CancelPovRequest._();

  factory CancelPovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPovRequest()..mergeFromBuffer(data, registry);
  factory CancelPovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CancelPovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPovRequest copyWith(void Function(CancelPovRequest) updates) =>
      super.copyWith((message) => updates(message as CancelPovRequest))
          as CancelPovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelPovRequest() / CancelPovRequest.new instead')
  static CancelPovRequest create() => CancelPovRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelPovRequest._();
  @$core.override
  CancelPovRequest createEmptyInstance() => CancelPovRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelPovRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CancelPovRequest>(
          CancelPovRequest.$_createMessage);
  static CancelPovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);
}

class CancelPovResponse extends $pb.GeneratedMessage {
  factory CancelPovResponse({
    PovRequest? request,
  }) {
    final result = CancelPovResponse._();
    if (request != null) result.request = request;
    return result;
  }

  CancelPovResponse._();

  factory CancelPovResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPovResponse()..mergeFromBuffer(data, registry);
  factory CancelPovResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPovResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPovResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CancelPovResponse.$_createMessage)
    ..aOM<PovRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: PovRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPovResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPovResponse copyWith(void Function(CancelPovResponse) updates) =>
      super.copyWith((message) => updates(message as CancelPovResponse))
          as CancelPovResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelPovResponse() / CancelPovResponse.new instead')
  static CancelPovResponse create() => CancelPovResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelPovResponse._();
  @$core.override
  CancelPovResponse createEmptyInstance() => CancelPovResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelPovResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CancelPovResponse>(
          CancelPovResponse.$_createMessage);
  static CancelPovResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PovRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(PovRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  PovRequest ensureRequest() => $_ensure(0);
}

class SavePovRequest extends $pb.GeneratedMessage {
  factory SavePovRequest({
    $core.String? requestId,
  }) {
    final result = SavePovRequest._();
    if (requestId != null) result.requestId = requestId;
    return result;
  }

  SavePovRequest._();

  factory SavePovRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePovRequest()..mergeFromBuffer(data, registry);
  factory SavePovRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePovRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SavePovRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SavePovRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePovRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePovRequest copyWith(void Function(SavePovRequest) updates) =>
      super.copyWith((message) => updates(message as SavePovRequest))
          as SavePovRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SavePovRequest() / SavePovRequest.new instead')
  static SavePovRequest create() => SavePovRequest._();
  static $pb.GeneratedMessage $_createMessage() => SavePovRequest._();
  @$core.override
  SavePovRequest createEmptyInstance() => SavePovRequest._();
  @$core.pragma('dart2js:noInline')
  static SavePovRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SavePovRequest>(
          SavePovRequest.$_createMessage);
  static SavePovRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);
}

class SavePovResponse extends $pb.GeneratedMessage {
  factory SavePovResponse({
    PovRequest? request,
  }) {
    final result = SavePovResponse._();
    if (request != null) result.request = request;
    return result;
  }

  SavePovResponse._();

  factory SavePovResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePovResponse()..mergeFromBuffer(data, registry);
  factory SavePovResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePovResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SavePovResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SavePovResponse.$_createMessage)
    ..aOM<PovRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: PovRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePovResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePovResponse copyWith(void Function(SavePovResponse) updates) =>
      super.copyWith((message) => updates(message as SavePovResponse))
          as SavePovResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SavePovResponse() / SavePovResponse.new instead')
  static SavePovResponse create() => SavePovResponse._();
  static $pb.GeneratedMessage $_createMessage() => SavePovResponse._();
  @$core.override
  SavePovResponse createEmptyInstance() => SavePovResponse._();
  @$core.pragma('dart2js:noInline')
  static SavePovResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SavePovResponse>(
          SavePovResponse.$_createMessage);
  static SavePovResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PovRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(PovRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  PovRequest ensureRequest() => $_ensure(0);
}

class Call extends $pb.GeneratedMessage {
  factory Call({
    $core.String? id,
    $core.String? conversationId,
    $0.UserSummary? startedBy,
    $core.bool? video,
    CallState? state,
    CallEndReason? endReason,
    $1.Timestamp? startedAt,
    $1.Timestamp? answeredAt,
    $1.Timestamp? endedAt,
    $core.int? durationSeconds,
    $1.Timestamp? ringExpiresAt,
    $core.Iterable<CallParticipant>? participants,
    $core.String? messageId,
  }) {
    final result = Call._();
    if (id != null) result.id = id;
    if (conversationId != null) result.conversationId = conversationId;
    if (startedBy != null) result.startedBy = startedBy;
    if (video != null) result.video = video;
    if (state != null) result.state = state;
    if (endReason != null) result.endReason = endReason;
    if (startedAt != null) result.startedAt = startedAt;
    if (answeredAt != null) result.answeredAt = answeredAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (ringExpiresAt != null) result.ringExpiresAt = ringExpiresAt;
    if (participants != null) result.participants.addAll(participants);
    if (messageId != null) result.messageId = messageId;
    return result;
  }

  Call._();

  factory Call.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Call()..mergeFromBuffer(data, registry);
  factory Call.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Call()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Call',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: Call.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'conversationId')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'startedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'video')
    ..aE<CallState>(5, _omitFieldNames ? '' : 'state',
        enumValues: CallState.values)
    ..aE<CallEndReason>(6, _omitFieldNames ? '' : 'endReason',
        enumValues: CallEndReason.values)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'answeredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(10, _omitFieldNames ? '' : 'durationSeconds')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'ringExpiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<CallParticipant>(12, _omitFieldNames ? '' : 'participants',
        subBuilder: CallParticipant.$_createMessage)
    ..aOS(13, _omitFieldNames ? '' : 'messageId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Call clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Call copyWith(void Function(Call) updates) =>
      super.copyWith((message) => updates(message as Call)) as Call;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Call() / Call.new instead')
  static Call create() => Call._();
  static $pb.GeneratedMessage $_createMessage() => Call._();
  @$core.override
  Call createEmptyInstance() => Call._();
  @$core.pragma('dart2js:noInline')
  static Call getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Call>(Call.$_createMessage);
  static Call? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get conversationId => $_getSZ(1);
  @$pb.TagNumber(2)
  set conversationId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasConversationId() => $_has(1);
  @$pb.TagNumber(2)
  void clearConversationId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get startedBy => $_getN(2);
  @$pb.TagNumber(3)
  set startedBy($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStartedBy() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartedBy() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureStartedBy() => $_ensure(2);

  /// Started as a video call (participants can still toggle their camera).
  @$pb.TagNumber(4)
  $core.bool get video => $_getBF(3);
  @$pb.TagNumber(4)
  set video($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasVideo() => $_has(3);
  @$pb.TagNumber(4)
  void clearVideo() => $_clearField(4);

  @$pb.TagNumber(5)
  CallState get state => $_getN(4);
  @$pb.TagNumber(5)
  set state(CallState value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasState() => $_has(4);
  @$pb.TagNumber(5)
  void clearState() => $_clearField(5);

  @$pb.TagNumber(6)
  CallEndReason get endReason => $_getN(5);
  @$pb.TagNumber(6)
  set endReason(CallEndReason value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasEndReason() => $_has(5);
  @$pb.TagNumber(6)
  void clearEndReason() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get startedAt => $_getN(6);
  @$pb.TagNumber(7)
  set startedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStartedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearStartedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureStartedAt() => $_ensure(6);

  /// When the first callee joined.
  @$pb.TagNumber(8)
  $1.Timestamp get answeredAt => $_getN(7);
  @$pb.TagNumber(8)
  set answeredAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasAnsweredAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearAnsweredAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureAnsweredAt() => $_ensure(7);

  @$pb.TagNumber(9)
  $1.Timestamp get endedAt => $_getN(8);
  @$pb.TagNumber(9)
  set endedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasEndedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearEndedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureEndedAt() => $_ensure(8);

  /// Time from `answered_at` to `ended_at`; 0 for calls nobody answered.
  @$pb.TagNumber(10)
  $core.int get durationSeconds => $_getIZ(9);
  @$pb.TagNumber(10)
  set durationSeconds($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasDurationSeconds() => $_has(9);
  @$pb.TagNumber(10)
  void clearDurationSeconds() => $_clearField(10);

  /// Until when the call rings.
  @$pb.TagNumber(11)
  $1.Timestamp get ringExpiresAt => $_getN(10);
  @$pb.TagNumber(11)
  set ringExpiresAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasRingExpiresAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearRingExpiresAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureRingExpiresAt() => $_ensure(10);

  @$pb.TagNumber(12)
  $pb.PbList<CallParticipant> get participants => $_getList(11);

  /// The CALL message in the conversation.
  @$pb.TagNumber(13)
  $core.String get messageId => $_getSZ(12);
  @$pb.TagNumber(13)
  set messageId($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasMessageId() => $_has(12);
  @$pb.TagNumber(13)
  void clearMessageId() => $_clearField(13);
}

class CallParticipant extends $pb.GeneratedMessage {
  factory CallParticipant({
    $0.UserSummary? user,
    CallParticipantState? state,
    $1.Timestamp? joinedAt,
    $1.Timestamp? leftAt,
  }) {
    final result = CallParticipant._();
    if (user != null) result.user = user;
    if (state != null) result.state = state;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (leftAt != null) result.leftAt = leftAt;
    return result;
  }

  CallParticipant._();

  factory CallParticipant.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallParticipant()..mergeFromBuffer(data, registry);
  factory CallParticipant.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallParticipant()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CallParticipant',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CallParticipant.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<CallParticipantState>(2, _omitFieldNames ? '' : 'state',
        enumValues: CallParticipantState.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'leftAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallParticipant clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallParticipant copyWith(void Function(CallParticipant) updates) =>
      super.copyWith((message) => updates(message as CallParticipant))
          as CallParticipant;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CallParticipant() / CallParticipant.new instead')
  static CallParticipant create() => CallParticipant._();
  static $pb.GeneratedMessage $_createMessage() => CallParticipant._();
  @$core.override
  CallParticipant createEmptyInstance() => CallParticipant._();
  @$core.pragma('dart2js:noInline')
  static CallParticipant getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CallParticipant>(
          CallParticipant.$_createMessage);
  static CallParticipant? _defaultInstance;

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
  CallParticipantState get state => $_getN(1);
  @$pb.TagNumber(2)
  set state(CallParticipantState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get joinedAt => $_getN(2);
  @$pb.TagNumber(3)
  set joinedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasJoinedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearJoinedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureJoinedAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get leftAt => $_getN(3);
  @$pb.TagNumber(4)
  set leftAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLeftAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLeftAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLeftAt() => $_ensure(3);
}

/// The call as shown in the conversation timeline.
class CallSummary extends $pb.GeneratedMessage {
  factory CallSummary({
    $core.String? callId,
    $core.bool? video,
    CallState? state,
    CallEndReason? endReason,
    $core.int? durationSeconds,
    $core.String? startedById,
  }) {
    final result = CallSummary._();
    if (callId != null) result.callId = callId;
    if (video != null) result.video = video;
    if (state != null) result.state = state;
    if (endReason != null) result.endReason = endReason;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (startedById != null) result.startedById = startedById;
    return result;
  }

  CallSummary._();

  factory CallSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallSummary()..mergeFromBuffer(data, registry);
  factory CallSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CallSummary',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CallSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'callId')
    ..aOB(2, _omitFieldNames ? '' : 'video')
    ..aE<CallState>(3, _omitFieldNames ? '' : 'state',
        enumValues: CallState.values)
    ..aE<CallEndReason>(4, _omitFieldNames ? '' : 'endReason',
        enumValues: CallEndReason.values)
    ..aI(5, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(6, _omitFieldNames ? '' : 'startedById')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallSummary copyWith(void Function(CallSummary) updates) =>
      super.copyWith((message) => updates(message as CallSummary))
          as CallSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CallSummary() / CallSummary.new instead')
  static CallSummary create() => CallSummary._();
  static $pb.GeneratedMessage $_createMessage() => CallSummary._();
  @$core.override
  CallSummary createEmptyInstance() => CallSummary._();
  @$core.pragma('dart2js:noInline')
  static CallSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CallSummary>(
          CallSummary.$_createMessage);
  static CallSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get callId => $_getSZ(0);
  @$pb.TagNumber(1)
  set callId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCallId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCallId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get video => $_getBF(1);
  @$pb.TagNumber(2)
  set video($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideo() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideo() => $_clearField(2);

  @$pb.TagNumber(3)
  CallState get state => $_getN(2);
  @$pb.TagNumber(3)
  set state(CallState value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasState() => $_has(2);
  @$pb.TagNumber(3)
  void clearState() => $_clearField(3);

  @$pb.TagNumber(4)
  CallEndReason get endReason => $_getN(3);
  @$pb.TagNumber(4)
  set endReason(CallEndReason value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasEndReason() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndReason() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get durationSeconds => $_getIZ(4);
  @$pb.TagNumber(5)
  set durationSeconds($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDurationSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearDurationSeconds() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get startedById => $_getSZ(5);
  @$pb.TagNumber(6)
  set startedById($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasStartedById() => $_has(5);
  @$pb.TagNumber(6)
  void clearStartedById() => $_clearField(6);
}

/// What a client needs to connect to the call's LiveKit room.
class CallCredentials extends $pb.GeneratedMessage {
  factory CallCredentials({
    $core.String? url,
    $core.String? token,
    $core.String? room,
    $1.Timestamp? expiresAt,
  }) {
    final result = CallCredentials._();
    if (url != null) result.url = url;
    if (token != null) result.token = token;
    if (room != null) result.room = room;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  CallCredentials._();

  factory CallCredentials.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallCredentials()..mergeFromBuffer(data, registry);
  factory CallCredentials.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallCredentials()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CallCredentials',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CallCredentials.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aOS(2, _omitFieldNames ? '' : 'token')
    ..aOS(3, _omitFieldNames ? '' : 'room')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallCredentials clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallCredentials copyWith(void Function(CallCredentials) updates) =>
      super.copyWith((message) => updates(message as CallCredentials))
          as CallCredentials;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CallCredentials() / CallCredentials.new instead')
  static CallCredentials create() => CallCredentials._();
  static $pb.GeneratedMessage $_createMessage() => CallCredentials._();
  @$core.override
  CallCredentials createEmptyInstance() => CallCredentials._();
  @$core.pragma('dart2js:noInline')
  static CallCredentials getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CallCredentials>(
          CallCredentials.$_createMessage);
  static CallCredentials? _defaultInstance;

  /// LiveKit server URL (`ws://` / `wss://`).
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  /// LiveKit access token for this user and room.
  @$pb.TagNumber(2)
  $core.String get token => $_getSZ(1);
  @$pb.TagNumber(2)
  set token($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearToken() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get room => $_getSZ(2);
  @$pb.TagNumber(3)
  set room($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRoom() => $_has(2);
  @$pb.TagNumber(3)
  void clearRoom() => $_clearField(3);

  /// The token must be used to connect before this time.
  @$pb.TagNumber(4)
  $1.Timestamp get expiresAt => $_getN(3);
  @$pb.TagNumber(4)
  set expiresAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasExpiresAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearExpiresAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureExpiresAt() => $_ensure(3);
}

class StartCallRequest extends $pb.GeneratedMessage {
  factory StartCallRequest({
    $core.String? conversationId,
    $core.bool? video,
  }) {
    final result = StartCallRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    if (video != null) result.video = video;
    return result;
  }

  StartCallRequest._();

  factory StartCallRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartCallRequest()..mergeFromBuffer(data, registry);
  factory StartCallRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartCallRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartCallRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: StartCallRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'video')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartCallRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartCallRequest copyWith(void Function(StartCallRequest) updates) =>
      super.copyWith((message) => updates(message as StartCallRequest))
          as StartCallRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartCallRequest() / StartCallRequest.new instead')
  static StartCallRequest create() => StartCallRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartCallRequest._();
  @$core.override
  StartCallRequest createEmptyInstance() => StartCallRequest._();
  @$core.pragma('dart2js:noInline')
  static StartCallRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StartCallRequest>(
          StartCallRequest.$_createMessage);
  static StartCallRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get video => $_getBF(1);
  @$pb.TagNumber(2)
  set video($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideo() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideo() => $_clearField(2);
}

class StartCallResponse extends $pb.GeneratedMessage {
  factory StartCallResponse({
    Call? call,
    CallCredentials? credentials,
  }) {
    final result = StartCallResponse._();
    if (call != null) result.call = call;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  StartCallResponse._();

  factory StartCallResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartCallResponse()..mergeFromBuffer(data, registry);
  factory StartCallResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartCallResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartCallResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: StartCallResponse.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..aOM<CallCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: CallCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartCallResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartCallResponse copyWith(void Function(StartCallResponse) updates) =>
      super.copyWith((message) => updates(message as StartCallResponse))
          as StartCallResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartCallResponse() / StartCallResponse.new instead')
  static StartCallResponse create() => StartCallResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartCallResponse._();
  @$core.override
  StartCallResponse createEmptyInstance() => StartCallResponse._();
  @$core.pragma('dart2js:noInline')
  static StartCallResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StartCallResponse>(
          StartCallResponse.$_createMessage);
  static StartCallResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);

  @$pb.TagNumber(2)
  CallCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(CallCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  CallCredentials ensureCredentials() => $_ensure(1);
}

class JoinCallRequest extends $pb.GeneratedMessage {
  factory JoinCallRequest({
    $core.String? callId,
  }) {
    final result = JoinCallRequest._();
    if (callId != null) result.callId = callId;
    return result;
  }

  JoinCallRequest._();

  factory JoinCallRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCallRequest()..mergeFromBuffer(data, registry);
  factory JoinCallRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCallRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinCallRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: JoinCallRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'callId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCallRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCallRequest copyWith(void Function(JoinCallRequest) updates) =>
      super.copyWith((message) => updates(message as JoinCallRequest))
          as JoinCallRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinCallRequest() / JoinCallRequest.new instead')
  static JoinCallRequest create() => JoinCallRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinCallRequest._();
  @$core.override
  JoinCallRequest createEmptyInstance() => JoinCallRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinCallRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinCallRequest>(
          JoinCallRequest.$_createMessage);
  static JoinCallRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get callId => $_getSZ(0);
  @$pb.TagNumber(1)
  set callId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCallId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCallId() => $_clearField(1);
}

class JoinCallResponse extends $pb.GeneratedMessage {
  factory JoinCallResponse({
    Call? call,
    CallCredentials? credentials,
  }) {
    final result = JoinCallResponse._();
    if (call != null) result.call = call;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  JoinCallResponse._();

  factory JoinCallResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCallResponse()..mergeFromBuffer(data, registry);
  factory JoinCallResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCallResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinCallResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: JoinCallResponse.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..aOM<CallCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: CallCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCallResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCallResponse copyWith(void Function(JoinCallResponse) updates) =>
      super.copyWith((message) => updates(message as JoinCallResponse))
          as JoinCallResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinCallResponse() / JoinCallResponse.new instead')
  static JoinCallResponse create() => JoinCallResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinCallResponse._();
  @$core.override
  JoinCallResponse createEmptyInstance() => JoinCallResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinCallResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinCallResponse>(
          JoinCallResponse.$_createMessage);
  static JoinCallResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);

  @$pb.TagNumber(2)
  CallCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(CallCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  CallCredentials ensureCredentials() => $_ensure(1);
}

class DeclineCallRequest extends $pb.GeneratedMessage {
  factory DeclineCallRequest({
    $core.String? callId,
  }) {
    final result = DeclineCallRequest._();
    if (callId != null) result.callId = callId;
    return result;
  }

  DeclineCallRequest._();

  factory DeclineCallRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclineCallRequest()..mergeFromBuffer(data, registry);
  factory DeclineCallRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclineCallRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeclineCallRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeclineCallRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'callId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclineCallRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclineCallRequest copyWith(void Function(DeclineCallRequest) updates) =>
      super.copyWith((message) => updates(message as DeclineCallRequest))
          as DeclineCallRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeclineCallRequest() / DeclineCallRequest.new instead')
  static DeclineCallRequest create() => DeclineCallRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeclineCallRequest._();
  @$core.override
  DeclineCallRequest createEmptyInstance() => DeclineCallRequest._();
  @$core.pragma('dart2js:noInline')
  static DeclineCallRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeclineCallRequest>(
          DeclineCallRequest.$_createMessage);
  static DeclineCallRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get callId => $_getSZ(0);
  @$pb.TagNumber(1)
  set callId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCallId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCallId() => $_clearField(1);
}

class DeclineCallResponse extends $pb.GeneratedMessage {
  factory DeclineCallResponse({
    Call? call,
  }) {
    final result = DeclineCallResponse._();
    if (call != null) result.call = call;
    return result;
  }

  DeclineCallResponse._();

  factory DeclineCallResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclineCallResponse()..mergeFromBuffer(data, registry);
  factory DeclineCallResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeclineCallResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeclineCallResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: DeclineCallResponse.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclineCallResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeclineCallResponse copyWith(void Function(DeclineCallResponse) updates) =>
      super.copyWith((message) => updates(message as DeclineCallResponse))
          as DeclineCallResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeclineCallResponse() / DeclineCallResponse.new instead')
  static DeclineCallResponse create() => DeclineCallResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeclineCallResponse._();
  @$core.override
  DeclineCallResponse createEmptyInstance() => DeclineCallResponse._();
  @$core.pragma('dart2js:noInline')
  static DeclineCallResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeclineCallResponse>(
          DeclineCallResponse.$_createMessage);
  static DeclineCallResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);
}

class LeaveCallRequest extends $pb.GeneratedMessage {
  factory LeaveCallRequest({
    $core.String? callId,
  }) {
    final result = LeaveCallRequest._();
    if (callId != null) result.callId = callId;
    return result;
  }

  LeaveCallRequest._();

  factory LeaveCallRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCallRequest()..mergeFromBuffer(data, registry);
  factory LeaveCallRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCallRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveCallRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: LeaveCallRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'callId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCallRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCallRequest copyWith(void Function(LeaveCallRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveCallRequest))
          as LeaveCallRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveCallRequest() / LeaveCallRequest.new instead')
  static LeaveCallRequest create() => LeaveCallRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveCallRequest._();
  @$core.override
  LeaveCallRequest createEmptyInstance() => LeaveCallRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveCallRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaveCallRequest>(
          LeaveCallRequest.$_createMessage);
  static LeaveCallRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get callId => $_getSZ(0);
  @$pb.TagNumber(1)
  set callId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCallId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCallId() => $_clearField(1);
}

class LeaveCallResponse extends $pb.GeneratedMessage {
  factory LeaveCallResponse({
    Call? call,
  }) {
    final result = LeaveCallResponse._();
    if (call != null) result.call = call;
    return result;
  }

  LeaveCallResponse._();

  factory LeaveCallResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCallResponse()..mergeFromBuffer(data, registry);
  factory LeaveCallResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCallResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveCallResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: LeaveCallResponse.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCallResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCallResponse copyWith(void Function(LeaveCallResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveCallResponse))
          as LeaveCallResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveCallResponse() / LeaveCallResponse.new instead')
  static LeaveCallResponse create() => LeaveCallResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveCallResponse._();
  @$core.override
  LeaveCallResponse createEmptyInstance() => LeaveCallResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveCallResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaveCallResponse>(
          LeaveCallResponse.$_createMessage);
  static LeaveCallResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);
}

class GetCallRequest extends $pb.GeneratedMessage {
  factory GetCallRequest({
    $core.String? callId,
  }) {
    final result = GetCallRequest._();
    if (callId != null) result.callId = callId;
    return result;
  }

  GetCallRequest._();

  factory GetCallRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCallRequest()..mergeFromBuffer(data, registry);
  factory GetCallRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCallRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCallRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetCallRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'callId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCallRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCallRequest copyWith(void Function(GetCallRequest) updates) =>
      super.copyWith((message) => updates(message as GetCallRequest))
          as GetCallRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCallRequest() / GetCallRequest.new instead')
  static GetCallRequest create() => GetCallRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCallRequest._();
  @$core.override
  GetCallRequest createEmptyInstance() => GetCallRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCallRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCallRequest>(
          GetCallRequest.$_createMessage);
  static GetCallRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get callId => $_getSZ(0);
  @$pb.TagNumber(1)
  set callId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCallId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCallId() => $_clearField(1);
}

class GetCallResponse extends $pb.GeneratedMessage {
  factory GetCallResponse({
    Call? call,
  }) {
    final result = GetCallResponse._();
    if (call != null) result.call = call;
    return result;
  }

  GetCallResponse._();

  factory GetCallResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCallResponse()..mergeFromBuffer(data, registry);
  factory GetCallResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCallResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCallResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetCallResponse.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCallResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCallResponse copyWith(void Function(GetCallResponse) updates) =>
      super.copyWith((message) => updates(message as GetCallResponse))
          as GetCallResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCallResponse() / GetCallResponse.new instead')
  static GetCallResponse create() => GetCallResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCallResponse._();
  @$core.override
  GetCallResponse createEmptyInstance() => GetCallResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCallResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCallResponse>(
          GetCallResponse.$_createMessage);
  static GetCallResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);
}

class ListCallsRequest extends $pb.GeneratedMessage {
  factory ListCallsRequest({
    $0.PageRequest? page,
    $core.bool? missedOnly,
  }) {
    final result = ListCallsRequest._();
    if (page != null) result.page = page;
    if (missedOnly != null) result.missedOnly = missedOnly;
    return result;
  }

  ListCallsRequest._();

  factory ListCallsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCallsRequest()..mergeFromBuffer(data, registry);
  factory ListCallsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCallsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCallsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListCallsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'missedOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCallsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCallsRequest copyWith(void Function(ListCallsRequest) updates) =>
      super.copyWith((message) => updates(message as ListCallsRequest))
          as ListCallsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListCallsRequest() / ListCallsRequest.new instead')
  static ListCallsRequest create() => ListCallsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCallsRequest._();
  @$core.override
  ListCallsRequest createEmptyInstance() => ListCallsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCallsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListCallsRequest>(
          ListCallsRequest.$_createMessage);
  static ListCallsRequest? _defaultInstance;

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

  /// Only calls the caller did not answer.
  @$pb.TagNumber(2)
  $core.bool get missedOnly => $_getBF(1);
  @$pb.TagNumber(2)
  set missedOnly($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMissedOnly() => $_has(1);
  @$pb.TagNumber(2)
  void clearMissedOnly() => $_clearField(2);
}

class ListCallsResponse extends $pb.GeneratedMessage {
  factory ListCallsResponse({
    $core.Iterable<Call>? calls,
    $0.PageInfo? page,
  }) {
    final result = ListCallsResponse._();
    if (calls != null) result.calls.addAll(calls);
    if (page != null) result.page = page;
    return result;
  }

  ListCallsResponse._();

  factory ListCallsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCallsResponse()..mergeFromBuffer(data, registry);
  factory ListCallsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCallsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCallsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ListCallsResponse.$_createMessage)
    ..pPM<Call>(1, _omitFieldNames ? '' : 'calls',
        subBuilder: Call.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCallsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCallsResponse copyWith(void Function(ListCallsResponse) updates) =>
      super.copyWith((message) => updates(message as ListCallsResponse))
          as ListCallsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListCallsResponse() / ListCallsResponse.new instead')
  static ListCallsResponse create() => ListCallsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCallsResponse._();
  @$core.override
  ListCallsResponse createEmptyInstance() => ListCallsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCallsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListCallsResponse>(
          ListCallsResponse.$_createMessage);
  static ListCallsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Call> get calls => $_getList(0);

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

/// A provider the caller can choose.
class AssistProviderOption extends $pb.GeneratedMessage {
  factory AssistProviderOption({
    AiProvider? provider,
    $core.String? recipient,
    $core.String? model,
    $core.bool? isDefault,
    $core.bool? acceptsOwnKey,
    $core.bool? usable,
  }) {
    final result = AssistProviderOption._();
    if (provider != null) result.provider = provider;
    if (recipient != null) result.recipient = recipient;
    if (model != null) result.model = model;
    if (isDefault != null) result.isDefault = isDefault;
    if (acceptsOwnKey != null) result.acceptsOwnKey = acceptsOwnKey;
    if (usable != null) result.usable = usable;
    return result;
  }

  AssistProviderOption._();

  factory AssistProviderOption.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistProviderOption()..mergeFromBuffer(data, registry);
  factory AssistProviderOption.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistProviderOption()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssistProviderOption',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AssistProviderOption.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOS(2, _omitFieldNames ? '' : 'recipient')
    ..aOS(3, _omitFieldNames ? '' : 'model')
    ..aOB(4, _omitFieldNames ? '' : 'isDefault')
    ..aOB(5, _omitFieldNames ? '' : 'acceptsOwnKey')
    ..aOB(6, _omitFieldNames ? '' : 'usable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistProviderOption clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistProviderOption copyWith(void Function(AssistProviderOption) updates) =>
      super.copyWith((message) => updates(message as AssistProviderOption))
          as AssistProviderOption;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AssistProviderOption() / AssistProviderOption.new instead')
  static AssistProviderOption create() => AssistProviderOption._();
  static $pb.GeneratedMessage $_createMessage() => AssistProviderOption._();
  @$core.override
  AssistProviderOption createEmptyInstance() => AssistProviderOption._();
  @$core.pragma('dart2js:noInline')
  static AssistProviderOption getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AssistProviderOption>(
          AssistProviderOption.$_createMessage);
  static AssistProviderOption? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  /// Who receives the text: "Anthropic", "OpenAI", or the host of the
  /// compatible server's base URL (e.g. "lmstudio.local").
  @$pb.TagNumber(2)
  $core.String get recipient => $_getSZ(1);
  @$pb.TagNumber(2)
  set recipient($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRecipient() => $_has(1);
  @$pb.TagNumber(2)
  void clearRecipient() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get model => $_getSZ(2);
  @$pb.TagNumber(3)
  set model($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasModel() => $_has(2);
  @$pb.TagNumber(3)
  void clearModel() => $_clearField(3);

  /// The server's default.
  @$pb.TagNumber(4)
  $core.bool get isDefault => $_getBF(3);
  @$pb.TagNumber(4)
  set isDefault($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIsDefault() => $_has(3);
  @$pb.TagNumber(4)
  void clearIsDefault() => $_clearField(4);

  /// The caller may store an API key of their own for it.
  @$pb.TagNumber(5)
  $core.bool get acceptsOwnKey => $_getBF(4);
  @$pb.TagNumber(5)
  set acceptsOwnKey($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAcceptsOwnKey() => $_has(4);
  @$pb.TagNumber(5)
  void clearAcceptsOwnKey() => $_clearField(5);

  /// It can serve the caller now: the operator set a key, the caller brought
  /// one, or the provider needs none.
  @$pb.TagNumber(6)
  $core.bool get usable => $_getBF(5);
  @$pb.TagNumber(6)
  set usable($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasUsable() => $_has(5);
  @$pb.TagNumber(6)
  void clearUsable() => $_clearField(6);
}

/// An API key the caller stored. The key itself is never sent back.
class OwnApiKey extends $pb.GeneratedMessage {
  factory OwnApiKey({
    AiProvider? provider,
    $core.String? last4,
    $1.Timestamp? setAt,
  }) {
    final result = OwnApiKey._();
    if (provider != null) result.provider = provider;
    if (last4 != null) result.last4 = last4;
    if (setAt != null) result.setAt = setAt;
    return result;
  }

  OwnApiKey._();

  factory OwnApiKey.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OwnApiKey()..mergeFromBuffer(data, registry);
  factory OwnApiKey.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OwnApiKey()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OwnApiKey',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: OwnApiKey.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOS(2, _omitFieldNames ? '' : 'last4')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'setAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OwnApiKey clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OwnApiKey copyWith(void Function(OwnApiKey) updates) =>
      super.copyWith((message) => updates(message as OwnApiKey)) as OwnApiKey;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use OwnApiKey() / OwnApiKey.new instead')
  static OwnApiKey create() => OwnApiKey._();
  static $pb.GeneratedMessage $_createMessage() => OwnApiKey._();
  @$core.override
  OwnApiKey createEmptyInstance() => OwnApiKey._();
  @$core.pragma('dart2js:noInline')
  static OwnApiKey getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OwnApiKey>(OwnApiKey.$_createMessage);
  static OwnApiKey? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  /// The last four characters, to recognize it.
  @$pb.TagNumber(2)
  $core.String get last4 => $_getSZ(1);
  @$pb.TagNumber(2)
  set last4($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLast4() => $_has(1);
  @$pb.TagNumber(2)
  void clearLast4() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get setAt => $_getN(2);
  @$pb.TagNumber(3)
  set setAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSetAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearSetAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureSetAt() => $_ensure(2);
}

class AssistSettings extends $pb.GeneratedMessage {
  factory AssistSettings({
    $core.Iterable<AssistProviderOption>? providers,
    AiProvider? chosenProvider,
    $core.bool? off,
    AiProvider? effectiveProvider,
    $core.String? effectiveRecipient,
    $core.Iterable<OwnApiKey>? ownKeys,
    $core.bool? allowMessageUse,
    $core.bool? allowMessageUseIsDefault,
    $0.UserSummary? bot,
    $core.bool? botEnabled,
    $core.bool? botEnabledIsDefault,
    $core.Iterable<BotTool>? botToolsAllowed,
  }) {
    final result = AssistSettings._();
    if (providers != null) result.providers.addAll(providers);
    if (chosenProvider != null) result.chosenProvider = chosenProvider;
    if (off != null) result.off = off;
    if (effectiveProvider != null) result.effectiveProvider = effectiveProvider;
    if (effectiveRecipient != null)
      result.effectiveRecipient = effectiveRecipient;
    if (ownKeys != null) result.ownKeys.addAll(ownKeys);
    if (allowMessageUse != null) result.allowMessageUse = allowMessageUse;
    if (allowMessageUseIsDefault != null)
      result.allowMessageUseIsDefault = allowMessageUseIsDefault;
    if (bot != null) result.bot = bot;
    if (botEnabled != null) result.botEnabled = botEnabled;
    if (botEnabledIsDefault != null)
      result.botEnabledIsDefault = botEnabledIsDefault;
    if (botToolsAllowed != null) result.botToolsAllowed.addAll(botToolsAllowed);
    return result;
  }

  AssistSettings._();

  factory AssistSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistSettings()..mergeFromBuffer(data, registry);
  factory AssistSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssistSettings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AssistSettings.$_createMessage)
    ..pPM<AssistProviderOption>(1, _omitFieldNames ? '' : 'providers',
        subBuilder: AssistProviderOption.$_createMessage)
    ..aE<AiProvider>(2, _omitFieldNames ? '' : 'chosenProvider',
        enumValues: AiProvider.values)
    ..aOB(3, _omitFieldNames ? '' : 'off')
    ..aE<AiProvider>(4, _omitFieldNames ? '' : 'effectiveProvider',
        enumValues: AiProvider.values)
    ..aOS(5, _omitFieldNames ? '' : 'effectiveRecipient')
    ..pPM<OwnApiKey>(6, _omitFieldNames ? '' : 'ownKeys',
        subBuilder: OwnApiKey.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'allowMessageUse')
    ..aOB(8, _omitFieldNames ? '' : 'allowMessageUseIsDefault')
    ..aOM<$0.UserSummary>(9, _omitFieldNames ? '' : 'bot',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'botEnabled')
    ..aOB(11, _omitFieldNames ? '' : 'botEnabledIsDefault')
    ..pc<BotTool>(
        12, _omitFieldNames ? '' : 'botToolsAllowed', $pb.PbFieldType.KE,
        valueOf: BotTool.valueOf,
        enumValues: BotTool.values,
        defaultEnumValue: BotTool.BOT_TOOL_UNSPECIFIED)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistSettings copyWith(void Function(AssistSettings) updates) =>
      super.copyWith((message) => updates(message as AssistSettings))
          as AssistSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AssistSettings() / AssistSettings.new instead')
  static AssistSettings create() => AssistSettings._();
  static $pb.GeneratedMessage $_createMessage() => AssistSettings._();
  @$core.override
  AssistSettings createEmptyInstance() => AssistSettings._();
  @$core.pragma('dart2js:noInline')
  static AssistSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AssistSettings>(
          AssistSettings.$_createMessage);
  static AssistSettings? _defaultInstance;

  /// The providers the operator enabled.
  @$pb.TagNumber(1)
  $pb.PbList<AssistProviderOption> get providers => $_getList(0);

  /// The caller's choice; UNSPECIFIED: the server's default.
  @$pb.TagNumber(2)
  AiProvider get chosenProvider => $_getN(1);
  @$pb.TagNumber(2)
  set chosenProvider(AiProvider value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChosenProvider() => $_has(1);
  @$pb.TagNumber(2)
  void clearChosenProvider() => $_clearField(2);

  /// The caller switched the assistant off.
  @$pb.TagNumber(3)
  $core.bool get off => $_getBF(2);
  @$pb.TagNumber(3)
  set off($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOff() => $_has(2);
  @$pb.TagNumber(3)
  void clearOff() => $_clearField(3);

  /// What the assistant uses for the caller right now (the choice, or the
  /// default when the choice is not usable); UNSPECIFIED when off or nothing
  /// is usable.
  @$pb.TagNumber(4)
  AiProvider get effectiveProvider => $_getN(3);
  @$pb.TagNumber(4)
  set effectiveProvider(AiProvider value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasEffectiveProvider() => $_has(3);
  @$pb.TagNumber(4)
  void clearEffectiveProvider() => $_clearField(4);

  /// Who receives the text with `effective_provider` (see
  /// AssistProviderOption.recipient).
  @$pb.TagNumber(5)
  $core.String get effectiveRecipient => $_getSZ(4);
  @$pb.TagNumber(5)
  set effectiveRecipient($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEffectiveRecipient() => $_has(4);
  @$pb.TagNumber(5)
  void clearEffectiveRecipient() => $_clearField(5);

  @$pb.TagNumber(6)
  $pb.PbList<OwnApiKey> get ownKeys => $_getList(5);

  /// Other people's suggestions and translations may send the caller's
  /// messages to the AI service.
  @$pb.TagNumber(7)
  $core.bool get allowMessageUse => $_getBF(6);
  @$pb.TagNumber(7)
  set allowMessageUse($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAllowMessageUse() => $_has(6);
  @$pb.TagNumber(7)
  void clearAllowMessageUse() => $_clearField(7);

  /// True while the caller never chose: then it is the default stored when
  /// the account was created (off for a minor, on for an adult; turning 18
  /// does not change it).
  @$pb.TagNumber(8)
  $core.bool get allowMessageUseIsDefault => $_getBF(7);
  @$pb.TagNumber(8)
  set allowMessageUseIsDefault($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAllowMessageUseIsDefault() => $_has(7);
  @$pb.TagNumber(8)
  void clearAllowMessageUseIsDefault() => $_clearField(8);

  /// Tokuly Bot's account; unset when the bot does not work on this server
  /// (no AI provider, or switched off by the operator).
  @$pb.TagNumber(9)
  $0.UserSummary get bot => $_getN(8);
  @$pb.TagNumber(9)
  set bot($0.UserSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasBot() => $_has(8);
  @$pb.TagNumber(9)
  void clearBot() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.UserSummary ensureBot() => $_ensure(8);

  /// The bot answers the caller.
  @$pb.TagNumber(10)
  $core.bool get botEnabled => $_getBF(9);
  @$pb.TagNumber(10)
  set botEnabled($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasBotEnabled() => $_has(9);
  @$pb.TagNumber(10)
  void clearBotEnabled() => $_clearField(10);

  /// True while the caller never chose (off for a minor, on for an adult,
  /// stored when the account was made).
  @$pb.TagNumber(11)
  $core.bool get botEnabledIsDefault => $_getBF(10);
  @$pb.TagNumber(11)
  set botEnabledIsDefault($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasBotEnabledIsDefault() => $_has(10);
  @$pb.TagNumber(11)
  void clearBotEnabledIsDefault() => $_clearField(11);

  /// What the caller lets Tokuly Bot use when it answers them.
  @$pb.TagNumber(12)
  $pb.PbList<BotTool> get botToolsAllowed => $_getList(11);
}

class GetAssistSettingsRequest extends $pb.GeneratedMessage {
  factory GetAssistSettingsRequest() => GetAssistSettingsRequest._();

  GetAssistSettingsRequest._();

  factory GetAssistSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetAssistSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssistSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetAssistSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistSettingsRequest copyWith(
          void Function(GetAssistSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetAssistSettingsRequest))
          as GetAssistSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssistSettingsRequest() / GetAssistSettingsRequest.new instead')
  static GetAssistSettingsRequest create() => GetAssistSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAssistSettingsRequest._();
  @$core.override
  GetAssistSettingsRequest createEmptyInstance() =>
      GetAssistSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAssistSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssistSettingsRequest>(
          GetAssistSettingsRequest.$_createMessage);
  static GetAssistSettingsRequest? _defaultInstance;
}

class GetAssistSettingsResponse extends $pb.GeneratedMessage {
  factory GetAssistSettingsResponse({
    AssistSettings? settings,
  }) {
    final result = GetAssistSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetAssistSettingsResponse._();

  factory GetAssistSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetAssistSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssistSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetAssistSettingsResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistSettingsResponse copyWith(
          void Function(GetAssistSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetAssistSettingsResponse))
          as GetAssistSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssistSettingsResponse() / GetAssistSettingsResponse.new instead')
  static GetAssistSettingsResponse create() => GetAssistSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAssistSettingsResponse._();
  @$core.override
  GetAssistSettingsResponse createEmptyInstance() =>
      GetAssistSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAssistSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssistSettingsResponse>(
          GetAssistSettingsResponse.$_createMessage);
  static GetAssistSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class ChooseAssistProviderRequest extends $pb.GeneratedMessage {
  factory ChooseAssistProviderRequest({
    AiProvider? provider,
    $core.bool? off,
  }) {
    final result = ChooseAssistProviderRequest._();
    if (provider != null) result.provider = provider;
    if (off != null) result.off = off;
    return result;
  }

  ChooseAssistProviderRequest._();

  factory ChooseAssistProviderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChooseAssistProviderRequest()..mergeFromBuffer(data, registry);
  factory ChooseAssistProviderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChooseAssistProviderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChooseAssistProviderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ChooseAssistProviderRequest.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOB(2, _omitFieldNames ? '' : 'off')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChooseAssistProviderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChooseAssistProviderRequest copyWith(
          void Function(ChooseAssistProviderRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ChooseAssistProviderRequest))
          as ChooseAssistProviderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChooseAssistProviderRequest() / ChooseAssistProviderRequest.new instead')
  static ChooseAssistProviderRequest create() =>
      ChooseAssistProviderRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ChooseAssistProviderRequest._();
  @$core.override
  ChooseAssistProviderRequest createEmptyInstance() =>
      ChooseAssistProviderRequest._();
  @$core.pragma('dart2js:noInline')
  static ChooseAssistProviderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChooseAssistProviderRequest>(
          ChooseAssistProviderRequest.$_createMessage);
  static ChooseAssistProviderRequest? _defaultInstance;

  /// UNSPECIFIED: follow the server's default.
  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  /// Switch the assistant off (the provider is then ignored).
  @$pb.TagNumber(2)
  $core.bool get off => $_getBF(1);
  @$pb.TagNumber(2)
  set off($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOff() => $_has(1);
  @$pb.TagNumber(2)
  void clearOff() => $_clearField(2);
}

class ChooseAssistProviderResponse extends $pb.GeneratedMessage {
  factory ChooseAssistProviderResponse({
    AssistSettings? settings,
  }) {
    final result = ChooseAssistProviderResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  ChooseAssistProviderResponse._();

  factory ChooseAssistProviderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChooseAssistProviderResponse()..mergeFromBuffer(data, registry);
  factory ChooseAssistProviderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChooseAssistProviderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChooseAssistProviderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ChooseAssistProviderResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChooseAssistProviderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChooseAssistProviderResponse copyWith(
          void Function(ChooseAssistProviderResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ChooseAssistProviderResponse))
          as ChooseAssistProviderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ChooseAssistProviderResponse() / ChooseAssistProviderResponse.new instead')
  static ChooseAssistProviderResponse create() =>
      ChooseAssistProviderResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ChooseAssistProviderResponse._();
  @$core.override
  ChooseAssistProviderResponse createEmptyInstance() =>
      ChooseAssistProviderResponse._();
  @$core.pragma('dart2js:noInline')
  static ChooseAssistProviderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChooseAssistProviderResponse>(
          ChooseAssistProviderResponse.$_createMessage);
  static ChooseAssistProviderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class SetOwnApiKeyRequest extends $pb.GeneratedMessage {
  factory SetOwnApiKeyRequest({
    AiProvider? provider,
    $core.String? apiKey,
  }) {
    final result = SetOwnApiKeyRequest._();
    if (provider != null) result.provider = provider;
    if (apiKey != null) result.apiKey = apiKey;
    return result;
  }

  SetOwnApiKeyRequest._();

  factory SetOwnApiKeyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetOwnApiKeyRequest()..mergeFromBuffer(data, registry);
  factory SetOwnApiKeyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetOwnApiKeyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetOwnApiKeyRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetOwnApiKeyRequest.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOS(2, _omitFieldNames ? '' : 'apiKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetOwnApiKeyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetOwnApiKeyRequest copyWith(void Function(SetOwnApiKeyRequest) updates) =>
      super.copyWith((message) => updates(message as SetOwnApiKeyRequest))
          as SetOwnApiKeyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetOwnApiKeyRequest() / SetOwnApiKeyRequest.new instead')
  static SetOwnApiKeyRequest create() => SetOwnApiKeyRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetOwnApiKeyRequest._();
  @$core.override
  SetOwnApiKeyRequest createEmptyInstance() => SetOwnApiKeyRequest._();
  @$core.pragma('dart2js:noInline')
  static SetOwnApiKeyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetOwnApiKeyRequest>(
          SetOwnApiKeyRequest.$_createMessage);
  static SetOwnApiKeyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get apiKey => $_getSZ(1);
  @$pb.TagNumber(2)
  set apiKey($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApiKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearApiKey() => $_clearField(2);
}

class SetOwnApiKeyResponse extends $pb.GeneratedMessage {
  factory SetOwnApiKeyResponse({
    AssistSettings? settings,
  }) {
    final result = SetOwnApiKeyResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetOwnApiKeyResponse._();

  factory SetOwnApiKeyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetOwnApiKeyResponse()..mergeFromBuffer(data, registry);
  factory SetOwnApiKeyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetOwnApiKeyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetOwnApiKeyResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetOwnApiKeyResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetOwnApiKeyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetOwnApiKeyResponse copyWith(void Function(SetOwnApiKeyResponse) updates) =>
      super.copyWith((message) => updates(message as SetOwnApiKeyResponse))
          as SetOwnApiKeyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetOwnApiKeyResponse() / SetOwnApiKeyResponse.new instead')
  static SetOwnApiKeyResponse create() => SetOwnApiKeyResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetOwnApiKeyResponse._();
  @$core.override
  SetOwnApiKeyResponse createEmptyInstance() => SetOwnApiKeyResponse._();
  @$core.pragma('dart2js:noInline')
  static SetOwnApiKeyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetOwnApiKeyResponse>(
          SetOwnApiKeyResponse.$_createMessage);
  static SetOwnApiKeyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class RemoveOwnApiKeyRequest extends $pb.GeneratedMessage {
  factory RemoveOwnApiKeyRequest({
    AiProvider? provider,
  }) {
    final result = RemoveOwnApiKeyRequest._();
    if (provider != null) result.provider = provider;
    return result;
  }

  RemoveOwnApiKeyRequest._();

  factory RemoveOwnApiKeyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveOwnApiKeyRequest()..mergeFromBuffer(data, registry);
  factory RemoveOwnApiKeyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveOwnApiKeyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveOwnApiKeyRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveOwnApiKeyRequest.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveOwnApiKeyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveOwnApiKeyRequest copyWith(
          void Function(RemoveOwnApiKeyRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveOwnApiKeyRequest))
          as RemoveOwnApiKeyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveOwnApiKeyRequest() / RemoveOwnApiKeyRequest.new instead')
  static RemoveOwnApiKeyRequest create() => RemoveOwnApiKeyRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveOwnApiKeyRequest._();
  @$core.override
  RemoveOwnApiKeyRequest createEmptyInstance() => RemoveOwnApiKeyRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveOwnApiKeyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveOwnApiKeyRequest>(
          RemoveOwnApiKeyRequest.$_createMessage);
  static RemoveOwnApiKeyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);
}

class RemoveOwnApiKeyResponse extends $pb.GeneratedMessage {
  factory RemoveOwnApiKeyResponse({
    AssistSettings? settings,
  }) {
    final result = RemoveOwnApiKeyResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  RemoveOwnApiKeyResponse._();

  factory RemoveOwnApiKeyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveOwnApiKeyResponse()..mergeFromBuffer(data, registry);
  factory RemoveOwnApiKeyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveOwnApiKeyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveOwnApiKeyResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RemoveOwnApiKeyResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveOwnApiKeyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveOwnApiKeyResponse copyWith(
          void Function(RemoveOwnApiKeyResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveOwnApiKeyResponse))
          as RemoveOwnApiKeyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveOwnApiKeyResponse() / RemoveOwnApiKeyResponse.new instead')
  static RemoveOwnApiKeyResponse create() => RemoveOwnApiKeyResponse._();
  static $pb.GeneratedMessage $_createMessage() => RemoveOwnApiKeyResponse._();
  @$core.override
  RemoveOwnApiKeyResponse createEmptyInstance() => RemoveOwnApiKeyResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveOwnApiKeyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveOwnApiKeyResponse>(
          RemoveOwnApiKeyResponse.$_createMessage);
  static RemoveOwnApiKeyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class SetAiMessageConsentRequest extends $pb.GeneratedMessage {
  factory SetAiMessageConsentRequest({
    $core.bool? allow,
  }) {
    final result = SetAiMessageConsentRequest._();
    if (allow != null) result.allow = allow;
    return result;
  }

  SetAiMessageConsentRequest._();

  factory SetAiMessageConsentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAiMessageConsentRequest()..mergeFromBuffer(data, registry);
  factory SetAiMessageConsentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAiMessageConsentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetAiMessageConsentRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetAiMessageConsentRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'allow')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAiMessageConsentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAiMessageConsentRequest copyWith(
          void Function(SetAiMessageConsentRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetAiMessageConsentRequest))
          as SetAiMessageConsentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetAiMessageConsentRequest() / SetAiMessageConsentRequest.new instead')
  static SetAiMessageConsentRequest create() => SetAiMessageConsentRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetAiMessageConsentRequest._();
  @$core.override
  SetAiMessageConsentRequest createEmptyInstance() =>
      SetAiMessageConsentRequest._();
  @$core.pragma('dart2js:noInline')
  static SetAiMessageConsentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetAiMessageConsentRequest>(
          SetAiMessageConsentRequest.$_createMessage);
  static SetAiMessageConsentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get allow => $_getBF(0);
  @$pb.TagNumber(1)
  set allow($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAllow() => $_has(0);
  @$pb.TagNumber(1)
  void clearAllow() => $_clearField(1);
}

class SetAiMessageConsentResponse extends $pb.GeneratedMessage {
  factory SetAiMessageConsentResponse({
    AssistSettings? settings,
  }) {
    final result = SetAiMessageConsentResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetAiMessageConsentResponse._();

  factory SetAiMessageConsentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAiMessageConsentResponse()..mergeFromBuffer(data, registry);
  factory SetAiMessageConsentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAiMessageConsentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetAiMessageConsentResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetAiMessageConsentResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAiMessageConsentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAiMessageConsentResponse copyWith(
          void Function(SetAiMessageConsentResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetAiMessageConsentResponse))
          as SetAiMessageConsentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetAiMessageConsentResponse() / SetAiMessageConsentResponse.new instead')
  static SetAiMessageConsentResponse create() =>
      SetAiMessageConsentResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetAiMessageConsentResponse._();
  @$core.override
  SetAiMessageConsentResponse createEmptyInstance() =>
      SetAiMessageConsentResponse._();
  @$core.pragma('dart2js:noInline')
  static SetAiMessageConsentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetAiMessageConsentResponse>(
          SetAiMessageConsentResponse.$_createMessage);
  static SetAiMessageConsentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class OpenBotConversationRequest extends $pb.GeneratedMessage {
  factory OpenBotConversationRequest() => OpenBotConversationRequest._();

  OpenBotConversationRequest._();

  factory OpenBotConversationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenBotConversationRequest()..mergeFromBuffer(data, registry);
  factory OpenBotConversationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenBotConversationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OpenBotConversationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: OpenBotConversationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenBotConversationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenBotConversationRequest copyWith(
          void Function(OpenBotConversationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as OpenBotConversationRequest))
          as OpenBotConversationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use OpenBotConversationRequest() / OpenBotConversationRequest.new instead')
  static OpenBotConversationRequest create() => OpenBotConversationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      OpenBotConversationRequest._();
  @$core.override
  OpenBotConversationRequest createEmptyInstance() =>
      OpenBotConversationRequest._();
  @$core.pragma('dart2js:noInline')
  static OpenBotConversationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OpenBotConversationRequest>(
          OpenBotConversationRequest.$_createMessage);
  static OpenBotConversationRequest? _defaultInstance;
}

class OpenBotConversationResponse extends $pb.GeneratedMessage {
  factory OpenBotConversationResponse({
    Conversation? conversation,
  }) {
    final result = OpenBotConversationResponse._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  OpenBotConversationResponse._();

  factory OpenBotConversationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenBotConversationResponse()..mergeFromBuffer(data, registry);
  factory OpenBotConversationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OpenBotConversationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OpenBotConversationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: OpenBotConversationResponse.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenBotConversationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OpenBotConversationResponse copyWith(
          void Function(OpenBotConversationResponse) updates) =>
      super.copyWith(
              (message) => updates(message as OpenBotConversationResponse))
          as OpenBotConversationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use OpenBotConversationResponse() / OpenBotConversationResponse.new instead')
  static OpenBotConversationResponse create() =>
      OpenBotConversationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      OpenBotConversationResponse._();
  @$core.override
  OpenBotConversationResponse createEmptyInstance() =>
      OpenBotConversationResponse._();
  @$core.pragma('dart2js:noInline')
  static OpenBotConversationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OpenBotConversationResponse>(
          OpenBotConversationResponse.$_createMessage);
  static OpenBotConversationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

class SetBotEnabledRequest extends $pb.GeneratedMessage {
  factory SetBotEnabledRequest({
    $core.bool? enabled,
  }) {
    final result = SetBotEnabledRequest._();
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetBotEnabledRequest._();

  factory SetBotEnabledRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotEnabledRequest()..mergeFromBuffer(data, registry);
  factory SetBotEnabledRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotEnabledRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotEnabledRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetBotEnabledRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotEnabledRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotEnabledRequest copyWith(void Function(SetBotEnabledRequest) updates) =>
      super.copyWith((message) => updates(message as SetBotEnabledRequest))
          as SetBotEnabledRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotEnabledRequest() / SetBotEnabledRequest.new instead')
  static SetBotEnabledRequest create() => SetBotEnabledRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetBotEnabledRequest._();
  @$core.override
  SetBotEnabledRequest createEmptyInstance() => SetBotEnabledRequest._();
  @$core.pragma('dart2js:noInline')
  static SetBotEnabledRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotEnabledRequest>(
          SetBotEnabledRequest.$_createMessage);
  static SetBotEnabledRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);
}

class SetBotEnabledResponse extends $pb.GeneratedMessage {
  factory SetBotEnabledResponse({
    AssistSettings? settings,
  }) {
    final result = SetBotEnabledResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetBotEnabledResponse._();

  factory SetBotEnabledResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotEnabledResponse()..mergeFromBuffer(data, registry);
  factory SetBotEnabledResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotEnabledResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotEnabledResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetBotEnabledResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotEnabledResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotEnabledResponse copyWith(
          void Function(SetBotEnabledResponse) updates) =>
      super.copyWith((message) => updates(message as SetBotEnabledResponse))
          as SetBotEnabledResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotEnabledResponse() / SetBotEnabledResponse.new instead')
  static SetBotEnabledResponse create() => SetBotEnabledResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetBotEnabledResponse._();
  @$core.override
  SetBotEnabledResponse createEmptyInstance() => SetBotEnabledResponse._();
  @$core.pragma('dart2js:noInline')
  static SetBotEnabledResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotEnabledResponse>(
          SetBotEnabledResponse.$_createMessage);
  static SetBotEnabledResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class SetBotToolAllowedRequest extends $pb.GeneratedMessage {
  factory SetBotToolAllowedRequest({
    BotTool? tool,
    $core.bool? allowed,
  }) {
    final result = SetBotToolAllowedRequest._();
    if (tool != null) result.tool = tool;
    if (allowed != null) result.allowed = allowed;
    return result;
  }

  SetBotToolAllowedRequest._();

  factory SetBotToolAllowedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotToolAllowedRequest()..mergeFromBuffer(data, registry);
  factory SetBotToolAllowedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotToolAllowedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotToolAllowedRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetBotToolAllowedRequest.$_createMessage)
    ..aE<BotTool>(1, _omitFieldNames ? '' : 'tool', enumValues: BotTool.values)
    ..aOB(2, _omitFieldNames ? '' : 'allowed')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotToolAllowedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotToolAllowedRequest copyWith(
          void Function(SetBotToolAllowedRequest) updates) =>
      super.copyWith((message) => updates(message as SetBotToolAllowedRequest))
          as SetBotToolAllowedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotToolAllowedRequest() / SetBotToolAllowedRequest.new instead')
  static SetBotToolAllowedRequest create() => SetBotToolAllowedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetBotToolAllowedRequest._();
  @$core.override
  SetBotToolAllowedRequest createEmptyInstance() =>
      SetBotToolAllowedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetBotToolAllowedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotToolAllowedRequest>(
          SetBotToolAllowedRequest.$_createMessage);
  static SetBotToolAllowedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  BotTool get tool => $_getN(0);
  @$pb.TagNumber(1)
  set tool(BotTool value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTool() => $_has(0);
  @$pb.TagNumber(1)
  void clearTool() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get allowed => $_getBF(1);
  @$pb.TagNumber(2)
  set allowed($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAllowed() => $_has(1);
  @$pb.TagNumber(2)
  void clearAllowed() => $_clearField(2);
}

class SetBotToolAllowedResponse extends $pb.GeneratedMessage {
  factory SetBotToolAllowedResponse({
    AssistSettings? settings,
  }) {
    final result = SetBotToolAllowedResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetBotToolAllowedResponse._();

  factory SetBotToolAllowedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotToolAllowedResponse()..mergeFromBuffer(data, registry);
  factory SetBotToolAllowedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotToolAllowedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotToolAllowedResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetBotToolAllowedResponse.$_createMessage)
    ..aOM<AssistSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: AssistSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotToolAllowedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotToolAllowedResponse copyWith(
          void Function(SetBotToolAllowedResponse) updates) =>
      super.copyWith((message) => updates(message as SetBotToolAllowedResponse))
          as SetBotToolAllowedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotToolAllowedResponse() / SetBotToolAllowedResponse.new instead')
  static SetBotToolAllowedResponse create() => SetBotToolAllowedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetBotToolAllowedResponse._();
  @$core.override
  SetBotToolAllowedResponse createEmptyInstance() =>
      SetBotToolAllowedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetBotToolAllowedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotToolAllowedResponse>(
          SetBotToolAllowedResponse.$_createMessage);
  static SetBotToolAllowedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(AssistSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistSettings ensureSettings() => $_ensure(0);
}

class AssistProviderConfig extends $pb.GeneratedMessage {
  factory AssistProviderConfig({
    AiProvider? provider,
    $core.bool? enabled,
    $core.String? model,
    $core.String? baseUrl,
    $core.bool? apiKeySet,
    $core.String? apiKeyLast4,
    $core.bool? allowPrivateHost,
    $core.bool? fromEnvironment,
    $1.Timestamp? updatedAt,
    $core.bool? ready,
  }) {
    final result = AssistProviderConfig._();
    if (provider != null) result.provider = provider;
    if (enabled != null) result.enabled = enabled;
    if (model != null) result.model = model;
    if (baseUrl != null) result.baseUrl = baseUrl;
    if (apiKeySet != null) result.apiKeySet = apiKeySet;
    if (apiKeyLast4 != null) result.apiKeyLast4 = apiKeyLast4;
    if (allowPrivateHost != null) result.allowPrivateHost = allowPrivateHost;
    if (fromEnvironment != null) result.fromEnvironment = fromEnvironment;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (ready != null) result.ready = ready;
    return result;
  }

  AssistProviderConfig._();

  factory AssistProviderConfig.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistProviderConfig()..mergeFromBuffer(data, registry);
  factory AssistProviderConfig.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistProviderConfig()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssistProviderConfig',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AssistProviderConfig.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..aOS(3, _omitFieldNames ? '' : 'model')
    ..aOS(4, _omitFieldNames ? '' : 'baseUrl')
    ..aOB(5, _omitFieldNames ? '' : 'apiKeySet')
    ..aOS(6, _omitFieldNames ? '' : 'apiKeyLast4')
    ..aOB(7, _omitFieldNames ? '' : 'allowPrivateHost')
    ..aOB(8, _omitFieldNames ? '' : 'fromEnvironment')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'ready')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistProviderConfig clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistProviderConfig copyWith(void Function(AssistProviderConfig) updates) =>
      super.copyWith((message) => updates(message as AssistProviderConfig))
          as AssistProviderConfig;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AssistProviderConfig() / AssistProviderConfig.new instead')
  static AssistProviderConfig create() => AssistProviderConfig._();
  static $pb.GeneratedMessage $_createMessage() => AssistProviderConfig._();
  @$core.override
  AssistProviderConfig createEmptyInstance() => AssistProviderConfig._();
  @$core.pragma('dart2js:noInline')
  static AssistProviderConfig getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AssistProviderConfig>(
          AssistProviderConfig.$_createMessage);
  static AssistProviderConfig? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get model => $_getSZ(2);
  @$pb.TagNumber(3)
  set model($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasModel() => $_has(2);
  @$pb.TagNumber(3)
  void clearModel() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get baseUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set baseUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBaseUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearBaseUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get apiKeySet => $_getBF(4);
  @$pb.TagNumber(5)
  set apiKeySet($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasApiKeySet() => $_has(4);
  @$pb.TagNumber(5)
  void clearApiKeySet() => $_clearField(5);

  /// The last four characters of the key, when one is set.
  @$pb.TagNumber(6)
  $core.String get apiKeyLast4 => $_getSZ(5);
  @$pb.TagNumber(6)
  set apiKeyLast4($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasApiKeyLast4() => $_has(5);
  @$pb.TagNumber(6)
  void clearApiKeyLast4() => $_clearField(6);

  /// OpenAI-compatible only: the base URL's host may be a private (LAN) or
  /// loopback address. A deliberate exception to the outbound guard for that
  /// one host; link-local and every other special range stay refused, and
  /// every other address still goes through the guard.
  @$pb.TagNumber(7)
  $core.bool get allowPrivateHost => $_getBF(6);
  @$pb.TagNumber(7)
  set allowPrivateHost($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAllowPrivateHost() => $_has(6);
  @$pb.TagNumber(7)
  void clearAllowPrivateHost() => $_clearField(7);

  /// Never saved in the console: these are the environment's values.
  @$pb.TagNumber(8)
  $core.bool get fromEnvironment => $_getBF(7);
  @$pb.TagNumber(8)
  set fromEnvironment($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFromEnvironment() => $_has(7);
  @$pb.TagNumber(8)
  void clearFromEnvironment() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get updatedAt => $_getN(8);
  @$pb.TagNumber(9)
  set updatedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasUpdatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearUpdatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureUpdatedAt() => $_ensure(8);

  /// Enabled with what it needs: a key for Anthropic and OpenAI (users who
  /// brought their own key can use it without one), a base URL and a model.
  @$pb.TagNumber(10)
  $core.bool get ready => $_getBF(9);
  @$pb.TagNumber(10)
  set ready($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasReady() => $_has(9);
  @$pb.TagNumber(10)
  void clearReady() => $_clearField(10);
}

class AssistInstance extends $pb.GeneratedMessage {
  factory AssistInstance({
    $core.Iterable<AssistProviderConfig>? providers,
    AiProvider? defaultProvider,
    AiProvider? effectiveDefault,
  }) {
    final result = AssistInstance._();
    if (providers != null) result.providers.addAll(providers);
    if (defaultProvider != null) result.defaultProvider = defaultProvider;
    if (effectiveDefault != null) result.effectiveDefault = effectiveDefault;
    return result;
  }

  AssistInstance._();

  factory AssistInstance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistInstance()..mergeFromBuffer(data, registry);
  factory AssistInstance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssistInstance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssistInstance',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: AssistInstance.$_createMessage)
    ..pPM<AssistProviderConfig>(1, _omitFieldNames ? '' : 'providers',
        subBuilder: AssistProviderConfig.$_createMessage)
    ..aE<AiProvider>(2, _omitFieldNames ? '' : 'defaultProvider',
        enumValues: AiProvider.values)
    ..aE<AiProvider>(3, _omitFieldNames ? '' : 'effectiveDefault',
        enumValues: AiProvider.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistInstance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssistInstance copyWith(void Function(AssistInstance) updates) =>
      super.copyWith((message) => updates(message as AssistInstance))
          as AssistInstance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AssistInstance() / AssistInstance.new instead')
  static AssistInstance create() => AssistInstance._();
  static $pb.GeneratedMessage $_createMessage() => AssistInstance._();
  @$core.override
  AssistInstance createEmptyInstance() => AssistInstance._();
  @$core.pragma('dart2js:noInline')
  static AssistInstance getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AssistInstance>(
          AssistInstance.$_createMessage);
  static AssistInstance? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AssistProviderConfig> get providers => $_getList(0);

  /// The default as saved; UNSPECIFIED: the first enabled provider.
  @$pb.TagNumber(2)
  AiProvider get defaultProvider => $_getN(1);
  @$pb.TagNumber(2)
  set defaultProvider(AiProvider value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasDefaultProvider() => $_has(1);
  @$pb.TagNumber(2)
  void clearDefaultProvider() => $_clearField(2);

  /// What users without a choice of their own get now.
  @$pb.TagNumber(3)
  AiProvider get effectiveDefault => $_getN(2);
  @$pb.TagNumber(3)
  set effectiveDefault(AiProvider value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEffectiveDefault() => $_has(2);
  @$pb.TagNumber(3)
  void clearEffectiveDefault() => $_clearField(3);
}

class GetAssistInstanceRequest extends $pb.GeneratedMessage {
  factory GetAssistInstanceRequest() => GetAssistInstanceRequest._();

  GetAssistInstanceRequest._();

  factory GetAssistInstanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistInstanceRequest()..mergeFromBuffer(data, registry);
  factory GetAssistInstanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistInstanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssistInstanceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetAssistInstanceRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistInstanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistInstanceRequest copyWith(
          void Function(GetAssistInstanceRequest) updates) =>
      super.copyWith((message) => updates(message as GetAssistInstanceRequest))
          as GetAssistInstanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssistInstanceRequest() / GetAssistInstanceRequest.new instead')
  static GetAssistInstanceRequest create() => GetAssistInstanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAssistInstanceRequest._();
  @$core.override
  GetAssistInstanceRequest createEmptyInstance() =>
      GetAssistInstanceRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAssistInstanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssistInstanceRequest>(
          GetAssistInstanceRequest.$_createMessage);
  static GetAssistInstanceRequest? _defaultInstance;
}

class GetAssistInstanceResponse extends $pb.GeneratedMessage {
  factory GetAssistInstanceResponse({
    AssistInstance? instance,
  }) {
    final result = GetAssistInstanceResponse._();
    if (instance != null) result.instance = instance;
    return result;
  }

  GetAssistInstanceResponse._();

  factory GetAssistInstanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistInstanceResponse()..mergeFromBuffer(data, registry);
  factory GetAssistInstanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAssistInstanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAssistInstanceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: GetAssistInstanceResponse.$_createMessage)
    ..aOM<AssistInstance>(1, _omitFieldNames ? '' : 'instance',
        subBuilder: AssistInstance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistInstanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAssistInstanceResponse copyWith(
          void Function(GetAssistInstanceResponse) updates) =>
      super.copyWith((message) => updates(message as GetAssistInstanceResponse))
          as GetAssistInstanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAssistInstanceResponse() / GetAssistInstanceResponse.new instead')
  static GetAssistInstanceResponse create() => GetAssistInstanceResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetAssistInstanceResponse._();
  @$core.override
  GetAssistInstanceResponse createEmptyInstance() =>
      GetAssistInstanceResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAssistInstanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAssistInstanceResponse>(
          GetAssistInstanceResponse.$_createMessage);
  static GetAssistInstanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistInstance get instance => $_getN(0);
  @$pb.TagNumber(1)
  set instance(AssistInstance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInstance() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstance() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistInstance ensureInstance() => $_ensure(0);
}

class UpdateAssistProviderRequest extends $pb.GeneratedMessage {
  factory UpdateAssistProviderRequest({
    AiProvider? provider,
    $core.bool? enabled,
    $core.String? model,
    $core.String? baseUrl,
    ApiKeyChange? apiKeyChange,
    $core.String? apiKey,
    $core.bool? allowPrivateHost,
  }) {
    final result = UpdateAssistProviderRequest._();
    if (provider != null) result.provider = provider;
    if (enabled != null) result.enabled = enabled;
    if (model != null) result.model = model;
    if (baseUrl != null) result.baseUrl = baseUrl;
    if (apiKeyChange != null) result.apiKeyChange = apiKeyChange;
    if (apiKey != null) result.apiKey = apiKey;
    if (allowPrivateHost != null) result.allowPrivateHost = allowPrivateHost;
    return result;
  }

  UpdateAssistProviderRequest._();

  factory UpdateAssistProviderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssistProviderRequest()..mergeFromBuffer(data, registry);
  factory UpdateAssistProviderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssistProviderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAssistProviderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdateAssistProviderRequest.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..aOS(3, _omitFieldNames ? '' : 'model')
    ..aOS(4, _omitFieldNames ? '' : 'baseUrl')
    ..aE<ApiKeyChange>(5, _omitFieldNames ? '' : 'apiKeyChange',
        enumValues: ApiKeyChange.values)
    ..aOS(6, _omitFieldNames ? '' : 'apiKey')
    ..aOB(7, _omitFieldNames ? '' : 'allowPrivateHost')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssistProviderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssistProviderRequest copyWith(
          void Function(UpdateAssistProviderRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAssistProviderRequest))
          as UpdateAssistProviderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAssistProviderRequest() / UpdateAssistProviderRequest.new instead')
  static UpdateAssistProviderRequest create() =>
      UpdateAssistProviderRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAssistProviderRequest._();
  @$core.override
  UpdateAssistProviderRequest createEmptyInstance() =>
      UpdateAssistProviderRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAssistProviderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAssistProviderRequest>(
          UpdateAssistProviderRequest.$_createMessage);
  static UpdateAssistProviderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get model => $_getSZ(2);
  @$pb.TagNumber(3)
  set model($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasModel() => $_has(2);
  @$pb.TagNumber(3)
  void clearModel() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get baseUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set baseUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBaseUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearBaseUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  ApiKeyChange get apiKeyChange => $_getN(4);
  @$pb.TagNumber(5)
  set apiKeyChange(ApiKeyChange value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasApiKeyChange() => $_has(4);
  @$pb.TagNumber(5)
  void clearApiKeyChange() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get apiKey => $_getSZ(5);
  @$pb.TagNumber(6)
  set apiKey($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasApiKey() => $_has(5);
  @$pb.TagNumber(6)
  void clearApiKey() => $_clearField(6);

  /// See AssistProviderConfig.allow_private_host.
  @$pb.TagNumber(7)
  $core.bool get allowPrivateHost => $_getBF(6);
  @$pb.TagNumber(7)
  set allowPrivateHost($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAllowPrivateHost() => $_has(6);
  @$pb.TagNumber(7)
  void clearAllowPrivateHost() => $_clearField(7);
}

class UpdateAssistProviderResponse extends $pb.GeneratedMessage {
  factory UpdateAssistProviderResponse({
    AssistInstance? instance,
  }) {
    final result = UpdateAssistProviderResponse._();
    if (instance != null) result.instance = instance;
    return result;
  }

  UpdateAssistProviderResponse._();

  factory UpdateAssistProviderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssistProviderResponse()..mergeFromBuffer(data, registry);
  factory UpdateAssistProviderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAssistProviderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAssistProviderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: UpdateAssistProviderResponse.$_createMessage)
    ..aOM<AssistInstance>(1, _omitFieldNames ? '' : 'instance',
        subBuilder: AssistInstance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssistProviderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAssistProviderResponse copyWith(
          void Function(UpdateAssistProviderResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAssistProviderResponse))
          as UpdateAssistProviderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAssistProviderResponse() / UpdateAssistProviderResponse.new instead')
  static UpdateAssistProviderResponse create() =>
      UpdateAssistProviderResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAssistProviderResponse._();
  @$core.override
  UpdateAssistProviderResponse createEmptyInstance() =>
      UpdateAssistProviderResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAssistProviderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAssistProviderResponse>(
          UpdateAssistProviderResponse.$_createMessage);
  static UpdateAssistProviderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistInstance get instance => $_getN(0);
  @$pb.TagNumber(1)
  set instance(AssistInstance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInstance() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstance() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistInstance ensureInstance() => $_ensure(0);
}

class SetDefaultAssistProviderRequest extends $pb.GeneratedMessage {
  factory SetDefaultAssistProviderRequest({
    AiProvider? provider,
  }) {
    final result = SetDefaultAssistProviderRequest._();
    if (provider != null) result.provider = provider;
    return result;
  }

  SetDefaultAssistProviderRequest._();

  factory SetDefaultAssistProviderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultAssistProviderRequest()..mergeFromBuffer(data, registry);
  factory SetDefaultAssistProviderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultAssistProviderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDefaultAssistProviderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetDefaultAssistProviderRequest.$_createMessage)
    ..aE<AiProvider>(1, _omitFieldNames ? '' : 'provider',
        enumValues: AiProvider.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultAssistProviderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultAssistProviderRequest copyWith(
          void Function(SetDefaultAssistProviderRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetDefaultAssistProviderRequest))
          as SetDefaultAssistProviderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetDefaultAssistProviderRequest() / SetDefaultAssistProviderRequest.new instead')
  static SetDefaultAssistProviderRequest create() =>
      SetDefaultAssistProviderRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetDefaultAssistProviderRequest._();
  @$core.override
  SetDefaultAssistProviderRequest createEmptyInstance() =>
      SetDefaultAssistProviderRequest._();
  @$core.pragma('dart2js:noInline')
  static SetDefaultAssistProviderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetDefaultAssistProviderRequest>(
          SetDefaultAssistProviderRequest.$_createMessage);
  static SetDefaultAssistProviderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AiProvider get provider => $_getN(0);
  @$pb.TagNumber(1)
  set provider(AiProvider value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasProvider() => $_has(0);
  @$pb.TagNumber(1)
  void clearProvider() => $_clearField(1);
}

class SetDefaultAssistProviderResponse extends $pb.GeneratedMessage {
  factory SetDefaultAssistProviderResponse({
    AssistInstance? instance,
  }) {
    final result = SetDefaultAssistProviderResponse._();
    if (instance != null) result.instance = instance;
    return result;
  }

  SetDefaultAssistProviderResponse._();

  factory SetDefaultAssistProviderResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultAssistProviderResponse()..mergeFromBuffer(data, registry);
  factory SetDefaultAssistProviderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultAssistProviderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDefaultAssistProviderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SetDefaultAssistProviderResponse.$_createMessage)
    ..aOM<AssistInstance>(1, _omitFieldNames ? '' : 'instance',
        subBuilder: AssistInstance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultAssistProviderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultAssistProviderResponse copyWith(
          void Function(SetDefaultAssistProviderResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetDefaultAssistProviderResponse))
          as SetDefaultAssistProviderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetDefaultAssistProviderResponse() / SetDefaultAssistProviderResponse.new instead')
  static SetDefaultAssistProviderResponse create() =>
      SetDefaultAssistProviderResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetDefaultAssistProviderResponse._();
  @$core.override
  SetDefaultAssistProviderResponse createEmptyInstance() =>
      SetDefaultAssistProviderResponse._();
  @$core.pragma('dart2js:noInline')
  static SetDefaultAssistProviderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetDefaultAssistProviderResponse>(
          SetDefaultAssistProviderResponse.$_createMessage);
  static SetDefaultAssistProviderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AssistInstance get instance => $_getN(0);
  @$pb.TagNumber(1)
  set instance(AssistInstance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInstance() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstance() => $_clearField(1);
  @$pb.TagNumber(1)
  AssistInstance ensureInstance() => $_ensure(0);
}

class RewriteDraftRequest extends $pb.GeneratedMessage {
  factory RewriteDraftRequest({
    $core.String? text,
    RewriteTone? tone,
  }) {
    final result = RewriteDraftRequest._();
    if (text != null) result.text = text;
    if (tone != null) result.tone = tone;
    return result;
  }

  RewriteDraftRequest._();

  factory RewriteDraftRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RewriteDraftRequest()..mergeFromBuffer(data, registry);
  factory RewriteDraftRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RewriteDraftRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RewriteDraftRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RewriteDraftRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aE<RewriteTone>(2, _omitFieldNames ? '' : 'tone',
        enumValues: RewriteTone.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RewriteDraftRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RewriteDraftRequest copyWith(void Function(RewriteDraftRequest) updates) =>
      super.copyWith((message) => updates(message as RewriteDraftRequest))
          as RewriteDraftRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RewriteDraftRequest() / RewriteDraftRequest.new instead')
  static RewriteDraftRequest create() => RewriteDraftRequest._();
  static $pb.GeneratedMessage $_createMessage() => RewriteDraftRequest._();
  @$core.override
  RewriteDraftRequest createEmptyInstance() => RewriteDraftRequest._();
  @$core.pragma('dart2js:noInline')
  static RewriteDraftRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RewriteDraftRequest>(
          RewriteDraftRequest.$_createMessage);
  static RewriteDraftRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  RewriteTone get tone => $_getN(1);
  @$pb.TagNumber(2)
  set tone(RewriteTone value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTone() => $_has(1);
  @$pb.TagNumber(2)
  void clearTone() => $_clearField(2);
}

class RewriteDraftResponse extends $pb.GeneratedMessage {
  factory RewriteDraftResponse({
    $core.String? text,
  }) {
    final result = RewriteDraftResponse._();
    if (text != null) result.text = text;
    return result;
  }

  RewriteDraftResponse._();

  factory RewriteDraftResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RewriteDraftResponse()..mergeFromBuffer(data, registry);
  factory RewriteDraftResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RewriteDraftResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RewriteDraftResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: RewriteDraftResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RewriteDraftResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RewriteDraftResponse copyWith(void Function(RewriteDraftResponse) updates) =>
      super.copyWith((message) => updates(message as RewriteDraftResponse))
          as RewriteDraftResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RewriteDraftResponse() / RewriteDraftResponse.new instead')
  static RewriteDraftResponse create() => RewriteDraftResponse._();
  static $pb.GeneratedMessage $_createMessage() => RewriteDraftResponse._();
  @$core.override
  RewriteDraftResponse createEmptyInstance() => RewriteDraftResponse._();
  @$core.pragma('dart2js:noInline')
  static RewriteDraftResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RewriteDraftResponse>(
          RewriteDraftResponse.$_createMessage);
  static RewriteDraftResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);
}

class SuggestRepliesRequest extends $pb.GeneratedMessage {
  factory SuggestRepliesRequest({
    $core.String? conversationId,
  }) {
    final result = SuggestRepliesRequest._();
    if (conversationId != null) result.conversationId = conversationId;
    return result;
  }

  SuggestRepliesRequest._();

  factory SuggestRepliesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRepliesRequest()..mergeFromBuffer(data, registry);
  factory SuggestRepliesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRepliesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestRepliesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SuggestRepliesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRepliesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRepliesRequest copyWith(
          void Function(SuggestRepliesRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestRepliesRequest))
          as SuggestRepliesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestRepliesRequest() / SuggestRepliesRequest.new instead')
  static SuggestRepliesRequest create() => SuggestRepliesRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuggestRepliesRequest._();
  @$core.override
  SuggestRepliesRequest createEmptyInstance() => SuggestRepliesRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestRepliesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestRepliesRequest>(
          SuggestRepliesRequest.$_createMessage);
  static SuggestRepliesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);
}

class SuggestRepliesResponse extends $pb.GeneratedMessage {
  factory SuggestRepliesResponse({
    $core.Iterable<$core.String>? replies,
    $core.int? skippedMessages,
  }) {
    final result = SuggestRepliesResponse._();
    if (replies != null) result.replies.addAll(replies);
    if (skippedMessages != null) result.skippedMessages = skippedMessages;
    return result;
  }

  SuggestRepliesResponse._();

  factory SuggestRepliesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRepliesResponse()..mergeFromBuffer(data, registry);
  factory SuggestRepliesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRepliesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestRepliesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: SuggestRepliesResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'replies')
    ..aI(2, _omitFieldNames ? '' : 'skippedMessages')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRepliesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRepliesResponse copyWith(
          void Function(SuggestRepliesResponse) updates) =>
      super.copyWith((message) => updates(message as SuggestRepliesResponse))
          as SuggestRepliesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestRepliesResponse() / SuggestRepliesResponse.new instead')
  static SuggestRepliesResponse create() => SuggestRepliesResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuggestRepliesResponse._();
  @$core.override
  SuggestRepliesResponse createEmptyInstance() => SuggestRepliesResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestRepliesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestRepliesResponse>(
          SuggestRepliesResponse.$_createMessage);
  static SuggestRepliesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get replies => $_getList(0);

  /// Recent messages left out because their authors do not allow AI use of
  /// their messages.
  @$pb.TagNumber(2)
  $core.int get skippedMessages => $_getIZ(1);
  @$pb.TagNumber(2)
  set skippedMessages($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSkippedMessages() => $_has(1);
  @$pb.TagNumber(2)
  void clearSkippedMessages() => $_clearField(2);
}

class TranslateMessageRequest extends $pb.GeneratedMessage {
  factory TranslateMessageRequest({
    $core.String? messageId,
    $core.String? targetLanguage,
  }) {
    final result = TranslateMessageRequest._();
    if (messageId != null) result.messageId = messageId;
    if (targetLanguage != null) result.targetLanguage = targetLanguage;
    return result;
  }

  TranslateMessageRequest._();

  factory TranslateMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TranslateMessageRequest()..mergeFromBuffer(data, registry);
  factory TranslateMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TranslateMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TranslateMessageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: TranslateMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'messageId')
    ..aOS(2, _omitFieldNames ? '' : 'targetLanguage')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TranslateMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TranslateMessageRequest copyWith(
          void Function(TranslateMessageRequest) updates) =>
      super.copyWith((message) => updates(message as TranslateMessageRequest))
          as TranslateMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TranslateMessageRequest() / TranslateMessageRequest.new instead')
  static TranslateMessageRequest create() => TranslateMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => TranslateMessageRequest._();
  @$core.override
  TranslateMessageRequest createEmptyInstance() => TranslateMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static TranslateMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TranslateMessageRequest>(
          TranslateMessageRequest.$_createMessage);
  static TranslateMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get messageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set messageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageId() => $_clearField(1);

  /// Language to translate into, as a BCP 47 tag ("ja", "en", "ko",
  /// "zh-Hant"…). Empty: the language of the caller's account.
  @$pb.TagNumber(2)
  $core.String get targetLanguage => $_getSZ(1);
  @$pb.TagNumber(2)
  set targetLanguage($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTargetLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearTargetLanguage() => $_clearField(2);
}

class TranslateMessageResponse extends $pb.GeneratedMessage {
  factory TranslateMessageResponse({
    $core.String? text,
    $core.String? sourceLanguage,
    $core.String? targetLanguage,
  }) {
    final result = TranslateMessageResponse._();
    if (text != null) result.text = text;
    if (sourceLanguage != null) result.sourceLanguage = sourceLanguage;
    if (targetLanguage != null) result.targetLanguage = targetLanguage;
    return result;
  }

  TranslateMessageResponse._();

  factory TranslateMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TranslateMessageResponse()..mergeFromBuffer(data, registry);
  factory TranslateMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TranslateMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TranslateMessageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: TranslateMessageResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOS(2, _omitFieldNames ? '' : 'sourceLanguage')
    ..aOS(3, _omitFieldNames ? '' : 'targetLanguage')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TranslateMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TranslateMessageResponse copyWith(
          void Function(TranslateMessageResponse) updates) =>
      super.copyWith((message) => updates(message as TranslateMessageResponse))
          as TranslateMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TranslateMessageResponse() / TranslateMessageResponse.new instead')
  static TranslateMessageResponse create() => TranslateMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => TranslateMessageResponse._();
  @$core.override
  TranslateMessageResponse createEmptyInstance() =>
      TranslateMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static TranslateMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TranslateMessageResponse>(
          TranslateMessageResponse.$_createMessage);
  static TranslateMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  /// Detected language of the original, as a BCP 47 tag; empty when unknown.
  @$pb.TagNumber(2)
  $core.String get sourceLanguage => $_getSZ(1);
  @$pb.TagNumber(2)
  set sourceLanguage($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSourceLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearSourceLanguage() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get targetLanguage => $_getSZ(2);
  @$pb.TagNumber(3)
  set targetLanguage($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTargetLanguage() => $_has(2);
  @$pb.TagNumber(3)
  void clearTargetLanguage() => $_clearField(3);
}

enum ChatEvent_Event {
  messageCreated,
  messageUpdated,
  reactionChanged,
  readReceipt,
  typing,
  presence,
  conversationUpdated,
  conversationRemoved,
  call,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event) to
/// every device of the members concerned.
///
/// Events carry no per-recipient state unless stated: `Message.read_count`
/// and `ReactionCount.reacted_by_me` are zero/false, and `Conversation.viewer`
/// is only set in events built for one user. Clients keep unread counts
/// current themselves (a `message_created` from someone else adds one) and
/// resynchronize from the RPCs after a reconnect.
class ChatEvent extends $pb.GeneratedMessage {
  factory ChatEvent({
    MessageCreated? messageCreated,
    MessageUpdated? messageUpdated,
    ReactionChanged? reactionChanged,
    ReadReceiptChanged? readReceipt,
    TypingChanged? typing,
    PresenceChanged? presence,
    ConversationUpdated? conversationUpdated,
    ConversationRemoved? conversationRemoved,
    CallChanged? call,
  }) {
    final result = ChatEvent._();
    if (messageCreated != null) result.messageCreated = messageCreated;
    if (messageUpdated != null) result.messageUpdated = messageUpdated;
    if (reactionChanged != null) result.reactionChanged = reactionChanged;
    if (readReceipt != null) result.readReceipt = readReceipt;
    if (typing != null) result.typing = typing;
    if (presence != null) result.presence = presence;
    if (conversationUpdated != null)
      result.conversationUpdated = conversationUpdated;
    if (conversationRemoved != null)
      result.conversationRemoved = conversationRemoved;
    if (call != null) result.call = call;
    return result;
  }

  ChatEvent._();

  factory ChatEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatEvent()..mergeFromBuffer(data, registry);
  factory ChatEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChatEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ChatEvent_Event> _ChatEvent_EventByTag = {
    1: ChatEvent_Event.messageCreated,
    2: ChatEvent_Event.messageUpdated,
    3: ChatEvent_Event.reactionChanged,
    4: ChatEvent_Event.readReceipt,
    5: ChatEvent_Event.typing,
    6: ChatEvent_Event.presence,
    7: ChatEvent_Event.conversationUpdated,
    8: ChatEvent_Event.conversationRemoved,
    9: ChatEvent_Event.call,
    0: ChatEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChatEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ChatEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9])
    ..aOM<MessageCreated>(1, _omitFieldNames ? '' : 'messageCreated',
        subBuilder: MessageCreated.$_createMessage)
    ..aOM<MessageUpdated>(2, _omitFieldNames ? '' : 'messageUpdated',
        subBuilder: MessageUpdated.$_createMessage)
    ..aOM<ReactionChanged>(3, _omitFieldNames ? '' : 'reactionChanged',
        subBuilder: ReactionChanged.$_createMessage)
    ..aOM<ReadReceiptChanged>(4, _omitFieldNames ? '' : 'readReceipt',
        subBuilder: ReadReceiptChanged.$_createMessage)
    ..aOM<TypingChanged>(5, _omitFieldNames ? '' : 'typing',
        subBuilder: TypingChanged.$_createMessage)
    ..aOM<PresenceChanged>(6, _omitFieldNames ? '' : 'presence',
        subBuilder: PresenceChanged.$_createMessage)
    ..aOM<ConversationUpdated>(7, _omitFieldNames ? '' : 'conversationUpdated',
        subBuilder: ConversationUpdated.$_createMessage)
    ..aOM<ConversationRemoved>(8, _omitFieldNames ? '' : 'conversationRemoved',
        subBuilder: ConversationRemoved.$_createMessage)
    ..aOM<CallChanged>(9, _omitFieldNames ? '' : 'call',
        subBuilder: CallChanged.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChatEvent copyWith(void Function(ChatEvent) updates) =>
      super.copyWith((message) => updates(message as ChatEvent)) as ChatEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChatEvent() / ChatEvent.new instead')
  static ChatEvent create() => ChatEvent._();
  static $pb.GeneratedMessage $_createMessage() => ChatEvent._();
  @$core.override
  ChatEvent createEmptyInstance() => ChatEvent._();
  @$core.pragma('dart2js:noInline')
  static ChatEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChatEvent>(ChatEvent.$_createMessage);
  static ChatEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  ChatEvent_Event whichEvent() => _ChatEvent_EventByTag[$_whichOneof(0)]!;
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

  @$pb.TagNumber(1)
  MessageCreated get messageCreated => $_getN(0);
  @$pb.TagNumber(1)
  set messageCreated(MessageCreated value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessageCreated() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessageCreated() => $_clearField(1);
  @$pb.TagNumber(1)
  MessageCreated ensureMessageCreated() => $_ensure(0);

  @$pb.TagNumber(2)
  MessageUpdated get messageUpdated => $_getN(1);
  @$pb.TagNumber(2)
  set messageUpdated(MessageUpdated value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMessageUpdated() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessageUpdated() => $_clearField(2);
  @$pb.TagNumber(2)
  MessageUpdated ensureMessageUpdated() => $_ensure(1);

  @$pb.TagNumber(3)
  ReactionChanged get reactionChanged => $_getN(2);
  @$pb.TagNumber(3)
  set reactionChanged(ReactionChanged value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReactionChanged() => $_has(2);
  @$pb.TagNumber(3)
  void clearReactionChanged() => $_clearField(3);
  @$pb.TagNumber(3)
  ReactionChanged ensureReactionChanged() => $_ensure(2);

  @$pb.TagNumber(4)
  ReadReceiptChanged get readReceipt => $_getN(3);
  @$pb.TagNumber(4)
  set readReceipt(ReadReceiptChanged value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReadReceipt() => $_has(3);
  @$pb.TagNumber(4)
  void clearReadReceipt() => $_clearField(4);
  @$pb.TagNumber(4)
  ReadReceiptChanged ensureReadReceipt() => $_ensure(3);

  @$pb.TagNumber(5)
  TypingChanged get typing => $_getN(4);
  @$pb.TagNumber(5)
  set typing(TypingChanged value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTyping() => $_has(4);
  @$pb.TagNumber(5)
  void clearTyping() => $_clearField(5);
  @$pb.TagNumber(5)
  TypingChanged ensureTyping() => $_ensure(4);

  @$pb.TagNumber(6)
  PresenceChanged get presence => $_getN(5);
  @$pb.TagNumber(6)
  set presence(PresenceChanged value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPresence() => $_has(5);
  @$pb.TagNumber(6)
  void clearPresence() => $_clearField(6);
  @$pb.TagNumber(6)
  PresenceChanged ensurePresence() => $_ensure(5);

  @$pb.TagNumber(7)
  ConversationUpdated get conversationUpdated => $_getN(6);
  @$pb.TagNumber(7)
  set conversationUpdated(ConversationUpdated value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasConversationUpdated() => $_has(6);
  @$pb.TagNumber(7)
  void clearConversationUpdated() => $_clearField(7);
  @$pb.TagNumber(7)
  ConversationUpdated ensureConversationUpdated() => $_ensure(6);

  @$pb.TagNumber(8)
  ConversationRemoved get conversationRemoved => $_getN(7);
  @$pb.TagNumber(8)
  set conversationRemoved(ConversationRemoved value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasConversationRemoved() => $_has(7);
  @$pb.TagNumber(8)
  void clearConversationRemoved() => $_clearField(8);
  @$pb.TagNumber(8)
  ConversationRemoved ensureConversationRemoved() => $_ensure(7);

  @$pb.TagNumber(9)
  CallChanged get call => $_getN(8);
  @$pb.TagNumber(9)
  set call(CallChanged value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCall() => $_has(8);
  @$pb.TagNumber(9)
  void clearCall() => $_clearField(9);
  @$pb.TagNumber(9)
  CallChanged ensureCall() => $_ensure(8);
}

/// A new message. If the client does not know the conversation yet (a new
/// one, or one it had hidden), it fetches it with GetConversation.
class MessageCreated extends $pb.GeneratedMessage {
  factory MessageCreated({
    Message? message,
  }) {
    final result = MessageCreated._();
    if (message != null) result.message = message;
    return result;
  }

  MessageCreated._();

  factory MessageCreated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MessageCreated()..mergeFromBuffer(data, registry);
  factory MessageCreated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MessageCreated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MessageCreated',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: MessageCreated.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MessageCreated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MessageCreated copyWith(void Function(MessageCreated) updates) =>
      super.copyWith((message) => updates(message as MessageCreated))
          as MessageCreated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MessageCreated() / MessageCreated.new instead')
  static MessageCreated create() => MessageCreated._();
  static $pb.GeneratedMessage $_createMessage() => MessageCreated._();
  @$core.override
  MessageCreated createEmptyInstance() => MessageCreated._();
  @$core.pragma('dart2js:noInline')
  static MessageCreated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MessageCreated>(
          MessageCreated.$_createMessage);
  static MessageCreated? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);
}

/// A message changed; replace the local copy.
class MessageUpdated extends $pb.GeneratedMessage {
  factory MessageUpdated({
    Message? message,
    MessageUpdateReason? reason,
  }) {
    final result = MessageUpdated._();
    if (message != null) result.message = message;
    if (reason != null) result.reason = reason;
    return result;
  }

  MessageUpdated._();

  factory MessageUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MessageUpdated()..mergeFromBuffer(data, registry);
  factory MessageUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MessageUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MessageUpdated',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: MessageUpdated.$_createMessage)
    ..aOM<Message>(1, _omitFieldNames ? '' : 'message',
        subBuilder: Message.$_createMessage)
    ..aE<MessageUpdateReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: MessageUpdateReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MessageUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MessageUpdated copyWith(void Function(MessageUpdated) updates) =>
      super.copyWith((message) => updates(message as MessageUpdated))
          as MessageUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MessageUpdated() / MessageUpdated.new instead')
  static MessageUpdated create() => MessageUpdated._();
  static $pb.GeneratedMessage $_createMessage() => MessageUpdated._();
  @$core.override
  MessageUpdated createEmptyInstance() => MessageUpdated._();
  @$core.pragma('dart2js:noInline')
  static MessageUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MessageUpdated>(
          MessageUpdated.$_createMessage);
  static MessageUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  Message get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(Message value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  Message ensureMessage() => $_ensure(0);

  @$pb.TagNumber(2)
  MessageUpdateReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(MessageUpdateReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class ReactionChanged extends $pb.GeneratedMessage {
  factory ReactionChanged({
    $core.String? conversationId,
    $core.String? messageId,
    $core.String? emoji,
    $core.String? userId,
    $core.bool? added,
    $core.int? count,
  }) {
    final result = ReactionChanged._();
    if (conversationId != null) result.conversationId = conversationId;
    if (messageId != null) result.messageId = messageId;
    if (emoji != null) result.emoji = emoji;
    if (userId != null) result.userId = userId;
    if (added != null) result.added = added;
    if (count != null) result.count = count;
    return result;
  }

  ReactionChanged._();

  factory ReactionChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionChanged()..mergeFromBuffer(data, registry);
  factory ReactionChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReactionChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'messageId')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOS(4, _omitFieldNames ? '' : 'userId')
    ..aOB(5, _omitFieldNames ? '' : 'added')
    ..aI(6, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionChanged copyWith(void Function(ReactionChanged) updates) =>
      super.copyWith((message) => updates(message as ReactionChanged))
          as ReactionChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionChanged() / ReactionChanged.new instead')
  static ReactionChanged create() => ReactionChanged._();
  static $pb.GeneratedMessage $_createMessage() => ReactionChanged._();
  @$core.override
  ReactionChanged createEmptyInstance() => ReactionChanged._();
  @$core.pragma('dart2js:noInline')
  static ReactionChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionChanged>(
          ReactionChanged.$_createMessage);
  static ReactionChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get messageId => $_getSZ(1);
  @$pb.TagNumber(2)
  set messageId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessageId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessageId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// Who added or removed the reaction.
  @$pb.TagNumber(4)
  $core.String get userId => $_getSZ(3);
  @$pb.TagNumber(4)
  set userId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUserId() => $_has(3);
  @$pb.TagNumber(4)
  void clearUserId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get added => $_getBF(4);
  @$pb.TagNumber(5)
  set added($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAdded() => $_has(4);
  @$pb.TagNumber(5)
  void clearAdded() => $_clearField(5);

  /// How many people now react with this emoji.
  @$pb.TagNumber(6)
  $core.int get count => $_getIZ(5);
  @$pb.TagNumber(6)
  set count($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearCount() => $_clearField(6);
}

/// A member read up to `read_seq`. Also sent to the reader's own devices, so
/// unread badges clear everywhere.
class ReadReceiptChanged extends $pb.GeneratedMessage {
  factory ReadReceiptChanged({
    $core.String? conversationId,
    $core.String? userId,
    $fixnum.Int64? readSeq,
    $1.Timestamp? readAt,
  }) {
    final result = ReadReceiptChanged._();
    if (conversationId != null) result.conversationId = conversationId;
    if (userId != null) result.userId = userId;
    if (readSeq != null) result.readSeq = readSeq;
    if (readAt != null) result.readAt = readAt;
    return result;
  }

  ReadReceiptChanged._();

  factory ReadReceiptChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadReceiptChanged()..mergeFromBuffer(data, registry);
  factory ReadReceiptChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReadReceiptChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReadReceiptChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ReadReceiptChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aInt64(3, _omitFieldNames ? '' : 'readSeq')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'readAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadReceiptChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReadReceiptChanged copyWith(void Function(ReadReceiptChanged) updates) =>
      super.copyWith((message) => updates(message as ReadReceiptChanged))
          as ReadReceiptChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReadReceiptChanged() / ReadReceiptChanged.new instead')
  static ReadReceiptChanged create() => ReadReceiptChanged._();
  static $pb.GeneratedMessage $_createMessage() => ReadReceiptChanged._();
  @$core.override
  ReadReceiptChanged createEmptyInstance() => ReadReceiptChanged._();
  @$core.pragma('dart2js:noInline')
  static ReadReceiptChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReadReceiptChanged>(
          ReadReceiptChanged.$_createMessage);
  static ReadReceiptChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get readSeq => $_getI64(2);
  @$pb.TagNumber(3)
  set readSeq($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReadSeq() => $_has(2);
  @$pb.TagNumber(3)
  void clearReadSeq() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get readAt => $_getN(3);
  @$pb.TagNumber(4)
  set readAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReadAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearReadAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureReadAt() => $_ensure(3);
}

/// Someone started or stopped typing. Clients drop a typing indicator that
/// was not refreshed for 6 seconds.
class TypingChanged extends $pb.GeneratedMessage {
  factory TypingChanged({
    $core.String? conversationId,
    $core.String? userId,
    $core.bool? typing,
  }) {
    final result = TypingChanged._();
    if (conversationId != null) result.conversationId = conversationId;
    if (userId != null) result.userId = userId;
    if (typing != null) result.typing = typing;
    return result;
  }

  TypingChanged._();

  factory TypingChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TypingChanged()..mergeFromBuffer(data, registry);
  factory TypingChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TypingChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TypingChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: TypingChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOB(3, _omitFieldNames ? '' : 'typing')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TypingChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TypingChanged copyWith(void Function(TypingChanged) updates) =>
      super.copyWith((message) => updates(message as TypingChanged))
          as TypingChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TypingChanged() / TypingChanged.new instead')
  static TypingChanged create() => TypingChanged._();
  static $pb.GeneratedMessage $_createMessage() => TypingChanged._();
  @$core.override
  TypingChanged createEmptyInstance() => TypingChanged._();
  @$core.pragma('dart2js:noInline')
  static TypingChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TypingChanged>(
          TypingChanged.$_createMessage);
  static TypingChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get typing => $_getBF(2);
  @$pb.TagNumber(3)
  set typing($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTyping() => $_has(2);
  @$pb.TagNumber(3)
  void clearTyping() => $_clearField(3);
}

/// Who has the conversation open right now, sent whenever that set changes.
class PresenceChanged extends $pb.GeneratedMessage {
  factory PresenceChanged({
    $core.String? conversationId,
    $core.Iterable<$core.String>? presentUserIds,
  }) {
    final result = PresenceChanged._();
    if (conversationId != null) result.conversationId = conversationId;
    if (presentUserIds != null) result.presentUserIds.addAll(presentUserIds);
    return result;
  }

  PresenceChanged._();

  factory PresenceChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PresenceChanged()..mergeFromBuffer(data, registry);
  factory PresenceChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PresenceChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PresenceChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: PresenceChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..pPS(2, _omitFieldNames ? '' : 'presentUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PresenceChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PresenceChanged copyWith(void Function(PresenceChanged) updates) =>
      super.copyWith((message) => updates(message as PresenceChanged))
          as PresenceChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PresenceChanged() / PresenceChanged.new instead')
  static PresenceChanged create() => PresenceChanged._();
  static $pb.GeneratedMessage $_createMessage() => PresenceChanged._();
  @$core.override
  PresenceChanged createEmptyInstance() => PresenceChanged._();
  @$core.pragma('dart2js:noInline')
  static PresenceChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PresenceChanged>(
          PresenceChanged.$_createMessage);
  static PresenceChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// The complete current set.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get presentUserIds => $_getList(1);
}

/// The conversation changed: name, icon, members, roles, read-only state, or
/// the recipient's own state (joined, request accepted, preferences changed
/// on another device). `conversation.viewer` and `conversation.last_message`
/// are set when the event was built for the recipient alone; otherwise only
/// the shared fields changed and the client keeps both as it has them.
class ConversationUpdated extends $pb.GeneratedMessage {
  factory ConversationUpdated({
    Conversation? conversation,
  }) {
    final result = ConversationUpdated._();
    if (conversation != null) result.conversation = conversation;
    return result;
  }

  ConversationUpdated._();

  factory ConversationUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationUpdated()..mergeFromBuffer(data, registry);
  factory ConversationUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConversationUpdated',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ConversationUpdated.$_createMessage)
    ..aOM<Conversation>(1, _omitFieldNames ? '' : 'conversation',
        subBuilder: Conversation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationUpdated copyWith(void Function(ConversationUpdated) updates) =>
      super.copyWith((message) => updates(message as ConversationUpdated))
          as ConversationUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ConversationUpdated() / ConversationUpdated.new instead')
  static ConversationUpdated create() => ConversationUpdated._();
  static $pb.GeneratedMessage $_createMessage() => ConversationUpdated._();
  @$core.override
  ConversationUpdated createEmptyInstance() => ConversationUpdated._();
  @$core.pragma('dart2js:noInline')
  static ConversationUpdated getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ConversationUpdated>(
          ConversationUpdated.$_createMessage);
  static ConversationUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  Conversation get conversation => $_getN(0);
  @$pb.TagNumber(1)
  set conversation(Conversation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConversation() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversation() => $_clearField(1);
  @$pb.TagNumber(1)
  Conversation ensureConversation() => $_ensure(0);
}

/// The conversation left the recipient's list.
class ConversationRemoved extends $pb.GeneratedMessage {
  factory ConversationRemoved({
    $core.String? conversationId,
    ConversationRemovalReason? reason,
  }) {
    final result = ConversationRemoved._();
    if (conversationId != null) result.conversationId = conversationId;
    if (reason != null) result.reason = reason;
    return result;
  }

  ConversationRemoved._();

  factory ConversationRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationRemoved()..mergeFromBuffer(data, registry);
  factory ConversationRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConversationRemoved',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: ConversationRemoved.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aE<ConversationRemovalReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: ConversationRemovalReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationRemoved copyWith(void Function(ConversationRemoved) updates) =>
      super.copyWith((message) => updates(message as ConversationRemoved))
          as ConversationRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ConversationRemoved() / ConversationRemoved.new instead')
  static ConversationRemoved create() => ConversationRemoved._();
  static $pb.GeneratedMessage $_createMessage() => ConversationRemoved._();
  @$core.override
  ConversationRemoved createEmptyInstance() => ConversationRemoved._();
  @$core.pragma('dart2js:noInline')
  static ConversationRemoved getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ConversationRemoved>(
          ConversationRemoved.$_createMessage);
  static ConversationRemoved? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  ConversationRemovalReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(ConversationRemovalReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

/// A call started ringing, was answered, lost or gained a participant, or
/// ended. A client rings when `call.state` is RINGING and its user is among
/// the participants in state RINGING; it stops when that changes (the user
/// answered on another device, declined, or the call ended).
class CallChanged extends $pb.GeneratedMessage {
  factory CallChanged({
    Call? call,
  }) {
    final result = CallChanged._();
    if (call != null) result.call = call;
    return result;
  }

  CallChanged._();

  factory CallChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallChanged()..mergeFromBuffer(data, registry);
  factory CallChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CallChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CallChanged',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.chat.v1'),
      createEmptyInstance: CallChanged.$_createMessage)
    ..aOM<Call>(1, _omitFieldNames ? '' : 'call',
        subBuilder: Call.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CallChanged copyWith(void Function(CallChanged) updates) =>
      super.copyWith((message) => updates(message as CallChanged))
          as CallChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CallChanged() / CallChanged.new instead')
  static CallChanged create() => CallChanged._();
  static $pb.GeneratedMessage $_createMessage() => CallChanged._();
  @$core.override
  CallChanged createEmptyInstance() => CallChanged._();
  @$core.pragma('dart2js:noInline')
  static CallChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CallChanged>(
          CallChanged.$_createMessage);
  static CallChanged? _defaultInstance;

  @$pb.TagNumber(1)
  Call get call => $_getN(0);
  @$pb.TagNumber(1)
  set call(Call value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCall() => $_has(0);
  @$pb.TagNumber(1)
  void clearCall() => $_clearField(1);
  @$pb.TagNumber(1)
  Call ensureCall() => $_ensure(0);
}

/// Conversations, their members and each member's private state (unread
/// counts, pin, mute, archive, hide, message requests).
class ConversationServiceApi {
  final $pb.RpcClient _client;

  ConversationServiceApi(this._client);

  /// Limits and optional features of this server, so clients can adapt their
  /// UI (hide the call button, the AI assistant…).
  $async.Future<GetCapabilitiesResponse> getCapabilities(
          $pb.ClientContext? ctx, GetCapabilitiesRequest request) =>
      _client.invoke<GetCapabilitiesResponse>(ctx, 'ConversationService',
          'GetCapabilities', request, GetCapabilitiesResponse());

  /// Returns the direct conversation between the caller and another user,
  /// creating it when the two never talked. Whether a new one may be started
  /// is decided by the other user's `direct_messages_from` privacy setting.
  /// When the two are not friends but the setting allows the caller, the
  /// conversation starts as a message request on the other side.
  /// An existing conversation is always returned, whatever the settings (it
  /// may be read-only). With Tokuly Bot it is AssistService.OpenBotConversation.
  /// Errors: USER_NOT_FOUND (unknown or deleted user, or a block in either
  /// direction when the two have no conversation yet), CANNOT_MESSAGE_SELF,
  /// DM_NOT_ALLOWED (the other user's privacy), RATE_LIMITED.
  $async.Future<OpenDirectResponse> openDirect(
          $pb.ClientContext? ctx, OpenDirectRequest request) =>
      _client.invoke<OpenDirectResponse>(ctx, 'ConversationService',
          'OpenDirect', request, OpenDirectResponse());

  /// Creates a group with the caller as owner. Every initial member must be a
  /// friend of the caller.
  /// Errors: GROUP_NAME_INVALID (empty, longer than 50 characters or containing
  /// control characters), NO_MEMBERS, TOO_MANY_MEMBERS, NOT_FRIENDS,
  /// ASSET_NOT_FOUND / ASSET_WRONG_PURPOSE / ASSET_NOT_READY / ASSET_NOT_IMAGE
  /// (the icon), RATE_LIMITED.
  $async.Future<CreateGroupResponse> createGroup(
          $pb.ClientContext? ctx, CreateGroupRequest request) =>
      _client.invoke<CreateGroupResponse>(ctx, 'ConversationService',
          'CreateGroup', request, CreateGroupResponse());

  /// One conversation with the extras a chat screen needs when it opens: read
  /// cursors, who has it open right now, the open POV request and the live call.
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<GetConversationResponse> getConversation(
          $pb.ClientContext? ctx, GetConversationRequest request) =>
      _client.invoke<GetConversationResponse>(ctx, 'ConversationService',
          'GetConversation', request, GetConversationResponse());

  /// The caller's conversations: pinned ones first, then by latest activity.
  /// Direct conversations without any message are not listed.
  $async.Future<ListConversationsResponse> listConversations(
          $pb.ClientContext? ctx, ListConversationsRequest request) =>
      _client.invoke<ListConversationsResponse>(ctx, 'ConversationService',
          'ListConversations', request, ListConversationsResponse());

  /// Renames a group or changes its icon. Owner and admins only.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_GROUP, NOT_ALLOWED,
  /// GROUP_NAME_INVALID, ASSET_* (the icon).
  $async.Future<UpdateGroupResponse> updateGroup(
          $pb.ClientContext? ctx, UpdateGroupRequest request) =>
      _client.invoke<UpdateGroupResponse>(ctx, 'ConversationService',
          'UpdateGroup', request, UpdateGroupResponse());

  /// Members of a conversation: owner first, then admins, then by join time.
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<ListMembersResponse> listMembers(
          $pb.ClientContext? ctx, ListMembersRequest request) =>
      _client.invoke<ListMembersResponse>(ctx, 'ConversationService',
          'ListMembers', request, ListMembersResponse());

  /// Adds friends of the caller to a group. Any member may add their own
  /// friends, and Tokuly Bot (AssistService.OpenBotConversation); users who
  /// are already members are skipped. New members see the history from the
  /// moment they join.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_GROUP, NO_MEMBERS, NOT_FRIENDS,
  /// TOO_MANY_MEMBERS; for Tokuly Bot AI_DISABLED, BOT_TURNED_OFF (the
  /// caller's switch) and BOT_BLOCKED.
  $async.Future<AddMembersResponse> addMembers(
          $pb.ClientContext? ctx, AddMembersRequest request) =>
      _client.invoke<AddMembersResponse>(ctx, 'ConversationService',
          'AddMembers', request, AddMembersResponse());

  /// Removes a member from a group. The owner may remove anyone; admins may
  /// remove plain members.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_GROUP, NOT_ALLOWED, MEMBER_NOT_FOUND,
  /// CANNOT_REMOVE_SELF (use LeaveConversation).
  $async.Future<RemoveMemberResponse> removeMember(
          $pb.ClientContext? ctx, RemoveMemberRequest request) =>
      _client.invoke<RemoveMemberResponse>(ctx, 'ConversationService',
          'RemoveMember', request, RemoveMemberResponse());

  /// Changes a member's role. Owner only. Setting OWNER hands the group over:
  /// the caller becomes an admin.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_GROUP, NOT_ALLOWED, MEMBER_NOT_FOUND,
  /// ROLE_INVALID, CANNOT_CHANGE_OWN_ROLE.
  $async.Future<SetMemberRoleResponse> setMemberRole(
          $pb.ClientContext? ctx, SetMemberRoleRequest request) =>
      _client.invoke<SetMemberRoleResponse>(ctx, 'ConversationService',
          'SetMemberRole', request, SetMemberRoleResponse());

  /// Leaves a group. When the owner leaves, ownership passes to the longest
  /// standing admin, or else the longest standing member; a group nobody is
  /// left in is deleted.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_GROUP (direct conversations are
  /// hidden, not left).
  $async.Future<LeaveConversationResponse> leaveConversation(
          $pb.ClientContext? ctx, LeaveConversationRequest request) =>
      _client.invoke<LeaveConversationResponse>(ctx, 'ConversationService',
          'LeaveConversation', request, LeaveConversationResponse());

  /// Changes the caller's private preferences for a conversation: pin to the
  /// top, mute notifications (optionally until a time), archive.
  /// Errors: CONVERSATION_NOT_FOUND, TOO_MANY_PINNED (more than 20),
  /// MUTE_UNTIL_INVALID (in the past).
  $async.Future<UpdatePreferencesResponse> updatePreferences(
          $pb.ClientContext? ctx, UpdatePreferencesRequest request) =>
      _client.invoke<UpdatePreferencesResponse>(ctx, 'ConversationService',
          'UpdatePreferences', request, UpdatePreferencesResponse());

  /// Takes a conversation out of the caller's list until the next message
  /// arrives. With `clear_history` the messages so far are gone for the caller
  /// for good (nobody else is affected).
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<HideConversationResponse> hideConversation(
          $pb.ClientContext? ctx, HideConversationRequest request) =>
      _client.invoke<HideConversationResponse>(ctx, 'ConversationService',
          'HideConversation', request, HideConversationResponse());

  /// Answers a message request. Accepting moves the conversation to the inbox.
  /// Declining is silent: the conversation disappears for the caller, the
  /// sender is not told, and their later messages stay unnoticed.
  /// Errors: CONVERSATION_NOT_FOUND, NO_PENDING_REQUEST.
  $async.Future<RespondToRequestResponse> respondToRequest(
          $pb.ClientContext? ctx, RespondToRequestRequest request) =>
      _client.invoke<RespondToRequestResponse>(ctx, 'ConversationService',
          'RespondToRequest', request, RespondToRequestResponse());

  /// Moves the caller's read cursor forward (it never moves back) and tells
  /// the other members, who show "read" (direct) or a read count (group).
  /// Reading a message request does not produce a read receipt.
  /// Errors: CONVERSATION_NOT_FOUND, MESSAGE_NOT_FOUND.
  $async.Future<MarkReadResponse> markRead(
          $pb.ClientContext? ctx, MarkReadRequest request) =>
      _client.invoke<MarkReadResponse>(
          ctx, 'ConversationService', 'MarkRead', request, MarkReadResponse());

  /// Unread totals for the app badge and the tab bar.
  $async.Future<GetUnreadCountsResponse> getUnreadCounts(
          $pb.ClientContext? ctx, GetUnreadCountsRequest request) =>
      _client.invoke<GetUnreadCountsResponse>(ctx, 'ConversationService',
          'GetUnreadCounts', request, GetUnreadCountsResponse());
}

/// Sending, editing, deleting, listing and searching messages; reactions,
/// pins and read receipts.
class MessageServiceApi {
  final $pb.RpcClient _client;

  MessageServiceApi(this._client);

  /// Sends a message. Exactly one kind of content per message: text, a stamp,
  /// media attachments (with an optional caption in `text`), or a location.
  ///
  /// `client_id` makes retries safe: sending the same `client_id` again in the
  /// same conversation returns the message stored the first time
  /// (`duplicate = true`) instead of sending a second one.
  ///
  /// In a direct conversation the other side has not accepted yet (a message
  /// request), only text and stamps can be sent, and only
  /// `Capabilities.request_message_limit` of them.
  ///
  /// Errors: CONVERSATION_NOT_FOUND, CONVERSATION_READ_ONLY (a block between
  /// the two, or the other account is gone), REQUEST_PENDING (the limit or the
  /// content rule above), MESSAGE_EMPTY, MESSAGE_CONTENT_CONFLICT (more than one
  /// kind of content), TEXT_TOO_LONG, TOO_MANY_ATTACHMENTS, ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY (only videos may still be
  /// processing), ASSET_FAILED, STAMP_NOT_USABLE, LOCATION_INVALID,
  /// REPLY_NOT_FOUND, RATE_LIMITED.
  $async.Future<SendMessageResponse> sendMessage(
          $pb.ClientContext? ctx, SendMessageRequest request) =>
      _client.invoke<SendMessageResponse>(
          ctx, 'MessageService', 'SendMessage', request, SendMessageResponse());

  /// "First hello": waves at a user the caller never exchanged a message
  /// with, opening the direct conversation if needed (same rules as
  /// ConversationService.OpenDirect).
  /// Errors: USER_NOT_FOUND, CANNOT_MESSAGE_SELF, DM_NOT_ALLOWED,
  /// HELLO_NOT_FIRST (the two already talked), CONVERSATION_READ_ONLY,
  /// RATE_LIMITED.
  $async.Future<SendHelloResponse> sendHello(
          $pb.ClientContext? ctx, SendHelloRequest request) =>
      _client.invoke<SendHelloResponse>(
          ctx, 'MessageService', 'SendHello', request, SendHelloResponse());

  /// Replaces the text of one of the caller's own text messages or the
  /// caption of a media message (which may be emptied), within
  /// `Capabilities.edit_window_seconds` of sending. The message is marked as
  /// edited; mentions and the link preview are worked out again. The text it
  /// replaced stays reportable by the members for 30 days.
  /// Errors: MESSAGE_NOT_FOUND, NOT_ALLOWED (someone else's message),
  /// MESSAGE_NOT_EDITABLE (not text/media, deleted, forwarded, or the answer
  /// to a POV request), EDIT_WINDOW_CLOSED, MESSAGE_EMPTY, TEXT_TOO_LONG,
  /// CONVERSATION_READ_ONLY.
  $async.Future<EditMessageResponse> editMessage(
          $pb.ClientContext? ctx, EditMessageRequest request) =>
      _client.invoke<EditMessageResponse>(
          ctx, 'MessageService', 'EditMessage', request, EditMessageResponse());

  /// Deletes a message for everyone. It stays in the conversation as an empty
  /// tombstone (`deleted = true`). The sender may delete their own messages;
  /// in a group, the owner may delete anyone's and admins those of plain
  /// members (and of people who left). Deleting twice succeeds.
  /// The members it reached can still report it for 30 days: what it said is
  /// kept for that and for nothing else.
  /// Errors: MESSAGE_NOT_FOUND, NOT_ALLOWED, MESSAGE_NOT_DELETABLE (system,
  /// call and POV request messages).
  $async.Future<DeleteMessageResponse> deleteMessage(
          $pb.ClientContext? ctx, DeleteMessageRequest request) =>
      _client.invoke<DeleteMessageResponse>(ctx, 'MessageService',
          'DeleteMessage', request, DeleteMessageResponse());

  /// One message.
  /// Errors: MESSAGE_NOT_FOUND.
  $async.Future<GetMessageResponse> getMessage(
          $pb.ClientContext? ctx, GetMessageRequest request) =>
      _client.invoke<GetMessageResponse>(
          ctx, 'MessageService', 'GetMessage', request, GetMessageResponse());

  /// A window of messages, oldest first, with cursors to continue in both
  /// directions. Without a position: the newest messages.
  /// Errors: CONVERSATION_NOT_FOUND, MESSAGE_NOT_FOUND (`around_message_id`),
  /// INVALID_CURSOR.
  $async.Future<ListMessagesResponse> listMessages(
          $pb.ClientContext? ctx, ListMessagesRequest request) =>
      _client.invoke<ListMessagesResponse>(ctx, 'MessageService',
          'ListMessages', request, ListMessagesResponse());

  /// Finds messages of one conversation whose text contains the query
  /// (case-insensitive substring match), newest first.
  /// Errors: CONVERSATION_NOT_FOUND, QUERY_INVALID (empty or longer than 100
  /// characters), RATE_LIMITED.
  $async.Future<SearchMessagesResponse> searchMessages(
          $pb.ClientContext? ctx, SearchMessagesRequest request) =>
      _client.invoke<SearchMessagesResponse>(ctx, 'MessageService',
          'SearchMessages', request, SearchMessagesResponse());

  /// Copies up to 10 messages into up to 10 conversations, marked as
  /// forwarded. Text, stamp, media and location messages can be forwarded
  /// (not the answer to a POV request); a stamp only if the caller may use
  /// it. Idempotent on `client_id`.
  /// Errors: MESSAGE_NOT_FOUND, MESSAGE_NOT_FORWARDABLE, CONVERSATION_NOT_FOUND,
  /// CONVERSATION_READ_ONLY, REQUEST_PENDING, STAMP_NOT_USABLE, RATE_LIMITED.
  $async.Future<ForwardMessagesResponse> forwardMessages(
          $pb.ClientContext? ctx, ForwardMessagesRequest request) =>
      _client.invoke<ForwardMessagesResponse>(ctx, 'MessageService',
          'ForwardMessages', request, ForwardMessagesResponse());

  /// Adds an emoji reaction of the caller to a message. Adding the same emoji
  /// twice changes nothing. The author of the message is notified.
  /// Errors: MESSAGE_NOT_FOUND, EMOJI_INVALID (not a single emoji),
  /// TOO_MANY_REACTIONS (more than 20 different emoji on the message),
  /// MESSAGE_NOT_REACTABLE (deleted or system message), CONVERSATION_READ_ONLY,
  /// REQUEST_PENDING (the caller has not accepted the conversation),
  /// RATE_LIMITED.
  $async.Future<AddReactionResponse> addReaction(
          $pb.ClientContext? ctx, AddReactionRequest request) =>
      _client.invoke<AddReactionResponse>(
          ctx, 'MessageService', 'AddReaction', request, AddReactionResponse());

  /// Removes one of the caller's reactions. Succeeds when it is not there.
  /// Errors: MESSAGE_NOT_FOUND.
  $async.Future<RemoveReactionResponse> removeReaction(
          $pb.ClientContext? ctx, RemoveReactionRequest request) =>
      _client.invoke<RemoveReactionResponse>(ctx, 'MessageService',
          'RemoveReaction', request, RemoveReactionResponse());

  /// Who reacted to a message, newest first; optionally one emoji only.
  /// Errors: MESSAGE_NOT_FOUND.
  $async.Future<ListReactionsResponse> listReactions(
          $pb.ClientContext? ctx, ListReactionsRequest request) =>
      _client.invoke<ListReactionsResponse>(ctx, 'MessageService',
          'ListReactions', request, ListReactionsResponse());

  /// Pins a message for everyone in the conversation (any member may); a
  /// system message tells who pinned it. Pinning a pinned message changes
  /// nothing.
  /// Errors: MESSAGE_NOT_FOUND, MESSAGE_NOT_PINNABLE (deleted, system, call or
  /// POV messages), TOO_MANY_PINNED (more than
  /// `Capabilities.max_pinned_messages`), CONVERSATION_READ_ONLY,
  /// REQUEST_PENDING (the caller has not accepted the conversation).
  $async.Future<PinMessageResponse> pinMessage(
          $pb.ClientContext? ctx, PinMessageRequest request) =>
      _client.invoke<PinMessageResponse>(
          ctx, 'MessageService', 'PinMessage', request, PinMessageResponse());

  /// Unpins a message. Succeeds when it is not pinned.
  /// Errors: MESSAGE_NOT_FOUND, REQUEST_PENDING.
  $async.Future<UnpinMessageResponse> unpinMessage(
          $pb.ClientContext? ctx, UnpinMessageRequest request) =>
      _client.invoke<UnpinMessageResponse>(ctx, 'MessageService',
          'UnpinMessage', request, UnpinMessageResponse());

  /// Pinned messages of a conversation, most recently pinned first.
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<ListPinnedMessagesResponse> listPinnedMessages(
          $pb.ClientContext? ctx, ListPinnedMessagesRequest request) =>
      _client.invoke<ListPinnedMessagesResponse>(ctx, 'MessageService',
          'ListPinnedMessages', request, ListPinnedMessagesResponse());

  /// Which members have read a message (everyone except its sender whose read
  /// cursor is at or past it), most recent reader first.
  /// Errors: MESSAGE_NOT_FOUND.
  $async.Future<ListReadReceiptsResponse> listReadReceipts(
          $pb.ClientContext? ctx, ListReadReceiptsRequest request) =>
      _client.invoke<ListReadReceiptsResponse>(ctx, 'MessageService',
          'ListReadReceipts', request, ListReadReceiptsResponse());

  /// The photos, videos, voice messages and files shared in a conversation,
  /// newest first.
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<ListSharedMediaResponse> listSharedMedia(
          $pb.ClientContext? ctx, ListSharedMediaRequest request) =>
      _client.invoke<ListSharedMediaResponse>(ctx, 'MessageService',
          'ListSharedMedia', request, ListSharedMediaResponse());
}

/// "POV" (Bump): ask a friend to show where they are right now with a photo
/// or video taken on the spot.
///
/// A request can be answered for two hours and there is one open request per
/// conversation at a time. The answer is a media message that disappears
/// after 24 hours unless the requester saves it; the person who answered is
/// told when it is saved.
class PovServiceApi {
  final $pb.RpcClient _client;

  PovServiceApi(this._client);

  /// Asks the other member of a direct conversation for a POV. Appears in the
  /// conversation as a POV_REQUEST message.
  /// Errors: CONVERSATION_NOT_FOUND, NOT_A_DIRECT_CONVERSATION, NOT_FRIENDS,
  /// CONVERSATION_READ_ONLY, POV_ALREADY_OPEN, NOTE_TOO_LONG, RATE_LIMITED.
  $async.Future<RequestPovResponse> requestPov(
          $pb.ClientContext? ctx, RequestPovRequest request) =>
      _client.invoke<RequestPovResponse>(
          ctx, 'PovService', 'RequestPov', request, RequestPovResponse());

  /// Answers a request with one to four photos/videos uploaded after the
  /// request was made (the server cannot verify more than that they are new).
  /// Only the person asked may answer. Idempotent on `client_id`.
  /// Errors: POV_NOT_FOUND (also for people outside the conversation),
  /// NOT_ALLOWED (the caller is the requester), POV_NOT_OPEN (answered,
  /// declined, cancelled or expired), NO_ATTACHMENTS, TOO_MANY_ATTACHMENTS,
  /// ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE (not CHAT_IMAGE / CHAT_VIDEO),
  /// ASSET_NOT_READY (only videos may still be processing), ASSET_FAILED,
  /// POV_NOT_LIVE (an upload older than the request), CONVERSATION_READ_ONLY.
  $async.Future<AnswerPovResponse> answerPov(
          $pb.ClientContext? ctx, AnswerPovRequest request) =>
      _client.invoke<AnswerPovResponse>(
          ctx, 'PovService', 'AnswerPov', request, AnswerPovResponse());

  /// The person asked says no.
  /// Errors: POV_NOT_FOUND, NOT_ALLOWED (the caller is the requester),
  /// POV_NOT_OPEN.
  $async.Future<DeclinePovResponse> declinePov(
          $pb.ClientContext? ctx, DeclinePovRequest request) =>
      _client.invoke<DeclinePovResponse>(
          ctx, 'PovService', 'DeclinePov', request, DeclinePovResponse());

  /// The requester withdraws an open request.
  /// Errors: POV_NOT_FOUND, NOT_ALLOWED (the caller is the person asked),
  /// POV_NOT_OPEN.
  $async.Future<CancelPovResponse> cancelPov(
          $pb.ClientContext? ctx, CancelPovRequest request) =>
      _client.invoke<CancelPovResponse>(
          ctx, 'PovService', 'CancelPov', request, CancelPovResponse());

  /// The requester keeps the answer: it no longer expires, and the person who
  /// answered is notified. Saving twice succeeds.
  /// Errors: POV_NOT_FOUND, NOT_ALLOWED (the caller is the person asked),
  /// POV_NOT_ANSWERED, POV_REPLY_EXPIRED (not saved in time, or the answer
  /// was deleted).
  $async.Future<SavePovResponse> savePov(
          $pb.ClientContext? ctx, SavePovRequest request) =>
      _client.invoke<SavePovResponse>(
          ctx, 'PovService', 'SavePov', request, SavePovResponse());
}

/// Voice and video calls on LiveKit, one live call per conversation.
///
/// Flow: StartCall rings the other members (realtime `call` event plus an
/// urgent push) and returns credentials for the caller → a callee JoinCalls
/// (accept) or DeclineCalls → participants LeaveCall → the call ends.
///
/// - A direct call ends when either side leaves, when the callee declines, or
///   as missed when the callee does not answer within
///   `Capabilities.ring_seconds`.
/// - A group call rings for `Capabilities.ring_seconds`; members who did not
///   answer by then are marked missed, but the call stays open for any member
///   to join until everybody has left (or everybody declined). In groups of
///   more than 8 members nobody is rung: the members get an ordinary
///   notification and join from the conversation.
/// - A participant whose connection to the media server is gone for about a
///   minute is treated as having left.
///
/// The conversation shows one CALL message per call, updated with the outcome
/// (duration, missed, declined, cancelled).
///
/// Clients connect to `CallCredentials.url` with `CallCredentials.token` using
/// a LiveKit client SDK; media never passes through this API.
///
/// StartCall, JoinCall, DeclineCall and LeaveCall fail with CALLS_DISABLED
/// (unimplemented) when the server has no LiveKit configuration.
class CallServiceApi {
  final $pb.RpcClient _client;

  CallServiceApi(this._client);

  /// Starts a call and rings the other members. In a direct conversation the
  /// callee's `calls_from` privacy setting must allow the caller.
  /// Errors: CALLS_DISABLED, CONVERSATION_NOT_FOUND, CONVERSATION_READ_ONLY,
  /// REQUEST_PENDING (a message request that was not accepted),
  /// CALL_NOT_ALLOWED (the callee's privacy), CALL_IN_PROGRESS (the
  /// conversation already has a live call: JoinCall it), CALL_UNAVAILABLE (the
  /// media server cannot be reached; retry later), RATE_LIMITED.
  $async.Future<StartCallResponse> startCall(
          $pb.ClientContext? ctx, StartCallRequest request) =>
      _client.invoke<StartCallResponse>(
          ctx, 'CallService', 'StartCall', request, StartCallResponse());

  /// Accepts a ringing call or joins a running group call, and returns the
  /// credentials to connect. Joining again (another device, a reconnect)
  /// returns fresh credentials.
  /// Errors: CALLS_DISABLED, CALL_NOT_FOUND (also for people who are not, or
  /// no longer, accepted members of the conversation), CALL_ENDED,
  /// CONVERSATION_READ_ONLY, RATE_LIMITED.
  $async.Future<JoinCallResponse> joinCall(
          $pb.ClientContext? ctx, JoinCallRequest request) =>
      _client.invoke<JoinCallResponse>(
          ctx, 'CallService', 'JoinCall', request, JoinCallResponse());

  /// Declines a ringing call. A direct call ends; a group call goes on for
  /// the others. Declining twice succeeds.
  /// Errors: CALLS_DISABLED, CALL_NOT_FOUND, CALL_ENDED, ALREADY_JOINED (use
  /// LeaveCall).
  $async.Future<DeclineCallResponse> declineCall(
          $pb.ClientContext? ctx, DeclineCallRequest request) =>
      _client.invoke<DeclineCallResponse>(
          ctx, 'CallService', 'DeclineCall', request, DeclineCallResponse());

  /// Hangs up. The caller hanging up before anyone answered cancels the call.
  /// Succeeds when the call already ended.
  /// Errors: CALLS_DISABLED, CALL_NOT_FOUND.
  $async.Future<LeaveCallResponse> leaveCall(
          $pb.ClientContext? ctx, LeaveCallRequest request) =>
      _client.invoke<LeaveCallResponse>(
          ctx, 'CallService', 'LeaveCall', request, LeaveCallResponse());

  /// One call: of a conversation the caller is an accepted member of, or one
  /// they took part in once it is over. Does not need LiveKit to be configured.
  /// Errors: CALL_NOT_FOUND.
  $async.Future<GetCallResponse> getCall(
          $pb.ClientContext? ctx, GetCallRequest request) =>
      _client.invoke<GetCallResponse>(
          ctx, 'CallService', 'GetCall', request, GetCallResponse());

  /// The caller's call history across conversations, newest first: the calls
  /// they took part in (a live one only while they are still an accepted
  /// member of its conversation). Does not need LiveKit to be configured.
  $async.Future<ListCallsResponse> listCalls(
          $pb.ClientContext? ctx, ListCallsRequest request) =>
      _client.invoke<ListCallsResponse>(
          ctx, 'CallService', 'ListCalls', request, ListCallsResponse());
}

/// Optional writing help: rewrite a draft in another tone, suggest quick
/// replies, translate a message.
///
/// PRIVACY: these RPCs send message text to an AI service outside this
/// server: Anthropic (Claude), OpenAI, or an OpenAI-compatible server the
/// operator runs (LM Studio, Ollama, vLLM… on their network; the text still
/// leaves the user's device). Which one is the user's choice among those the
/// operator enabled (GetAssistSettings names the company or host that
/// receives the text). RewriteDraft sends the draft; SuggestReplies sends
/// the text of the last few text messages of the conversation, labelled only
/// "me" / "other" (no names, handles, IDs or attachments); TranslateMessage
/// sends the text of that one message. Nothing is sent unless one of these
/// RPCs is called, and clients must make that clear to the user before
/// offering them.
///
/// Consent of the people quoted: other people's messages are only sent when
/// their author allows it (AssistSettings.allow_message_use, default off for
/// accounts of minors and on for adults, fixed when the account is created).
/// SuggestReplies leaves out the messages of authors who do not allow it;
/// TranslateMessage refuses them (SENDER_DISALLOWS_AI). The caller's own
/// messages and drafts are always theirs to send.
///
/// Available only when the operator enabled at least one provider
/// (`Capabilities.assist_enabled`, which is also false for a user who turned
/// the assistant off or has no usable provider); otherwise the three
/// assistant RPCs fail with AI_DISABLED (unimplemented), or AI_TURNED_OFF
/// (failed_precondition) for a user who switched it off. Other shared
/// errors: AI_UNAVAILABLE (the AI service failed or timed out; retry later),
/// AI_REFUSED (the model declined the text), RATE_LIMITED (per user and
/// hour).
class AssistServiceApi {
  final $pb.RpcClient _client;

  AssistServiceApi(this._client);

  /// Rewrites a draft in the chosen tone, keeping its meaning and language.
  /// Errors: TEXT_EMPTY, TEXT_TOO_LONG (more than 2000 characters), TONE_INVALID.
  $async.Future<RewriteDraftResponse> rewriteDraft(
          $pb.ClientContext? ctx, RewriteDraftRequest request) =>
      _client.invoke<RewriteDraftResponse>(ctx, 'AssistService', 'RewriteDraft',
          request, RewriteDraftResponse());

  /// Up to three short replies the caller could send next, in the language of
  /// the conversation. Empty when there is no recent text to reply to (from
  /// people who allow AI use of their messages).
  /// Errors: CONVERSATION_NOT_FOUND.
  $async.Future<SuggestRepliesResponse> suggestReplies(
          $pb.ClientContext? ctx, SuggestRepliesRequest request) =>
      _client.invoke<SuggestRepliesResponse>(ctx, 'AssistService',
          'SuggestReplies', request, SuggestRepliesResponse());

  /// Translates the text of a message. Results are cached for a while (per
  /// provider and model).
  /// Errors: MESSAGE_NOT_FOUND, NOTHING_TO_TRANSLATE (no text),
  /// LANGUAGE_INVALID, SENDER_DISALLOWS_AI (the author does not allow AI use
  /// of their messages).
  $async.Future<TranslateMessageResponse> translateMessage(
          $pb.ClientContext? ctx, TranslateMessageRequest request) =>
      _client.invoke<TranslateMessageResponse>(ctx, 'AssistService',
          'TranslateMessage', request, TranslateMessageResponse());

  /// The caller's assistant settings: the providers they can choose, their
  /// choice, their own API keys (never the keys themselves) and their
  /// consent setting. Works when no provider is enabled too (empty list).
  $async.Future<GetAssistSettingsResponse> getAssistSettings(
          $pb.ClientContext? ctx, GetAssistSettingsRequest request) =>
      _client.invoke<GetAssistSettingsResponse>(ctx, 'AssistService',
          'GetAssistSettings', request, GetAssistSettingsResponse());

  /// Chooses the provider (UNSPECIFIED: the server's default) or switches
  /// the assistant off.
  /// Errors: PROVIDER_NOT_AVAILABLE (not enabled by the operator).
  $async.Future<ChooseAssistProviderResponse> chooseAssistProvider(
          $pb.ClientContext? ctx, ChooseAssistProviderRequest request) =>
      _client.invoke<ChooseAssistProviderResponse>(ctx, 'AssistService',
          'ChooseAssistProvider', request, ChooseAssistProviderResponse());

  /// Stores the caller's own API key for Anthropic or OpenAI, encrypted, for
  /// their own requests only (the operator's base URL and model are used; a
  /// user can never point the server at an address). The key is never
  /// returned.
  /// Errors: PROVIDER_INVALID (only Anthropic and OpenAI take users' keys),
  /// API_KEY_INVALID, RATE_LIMITED.
  $async.Future<SetOwnApiKeyResponse> setOwnApiKey(
          $pb.ClientContext? ctx, SetOwnApiKeyRequest request) =>
      _client.invoke<SetOwnApiKeyResponse>(ctx, 'AssistService', 'SetOwnApiKey',
          request, SetOwnApiKeyResponse());

  /// Forgets the caller's own key for a provider.
  /// Errors: PROVIDER_INVALID.
  $async.Future<RemoveOwnApiKeyResponse> removeOwnApiKey(
          $pb.ClientContext? ctx, RemoveOwnApiKeyRequest request) =>
      _client.invoke<RemoveOwnApiKeyResponse>(ctx, 'AssistService',
          'RemoveOwnApiKey', request, RemoveOwnApiKeyResponse());

  /// Whether other people's reply suggestions and translations, and Tokuly
  /// Bot's answers to them, may send the caller's messages to the AI service
  /// (`AssistSettings.allow_message_use`).
  $async.Future<SetAiMessageConsentResponse> setAiMessageConsent(
          $pb.ClientContext? ctx, SetAiMessageConsentRequest request) =>
      _client.invoke<SetAiMessageConsentResponse>(ctx, 'AssistService',
          'SetAiMessageConsent', request, SetAiMessageConsentResponse());

  /// Tokuly Bot, the AI account of the server (`AssistSettings.bot`). It
  /// answers a message in its direct conversation, and in a group a message
  /// that mentions it (`@tokuly_bot`), with the AI provider of whoever wrote
  /// the message, as a reply to it, a few seconds later. What the AI service
  /// receives: the latest text messages of the conversation, labelled by
  /// speaker, without names, handles or IDs; in a group only those of
  /// members who allow AI use of their messages and are not in a block with
  /// the asker. It does not answer a member whose bot switch is off (nor, in a
  /// group, whose AI assistant is off), past the hourly limits (it says so
  /// once), nor an account that is suspended.
  ///
  /// Opens (or creates) the caller's direct conversation with Tokuly Bot. To
  /// bring it into a group, add `bot.id` with ConversationService.AddMembers
  /// (no friendship needed).
  /// Errors: AI_DISABLED (no provider, or the bot is switched off on this
  /// server), BOT_TURNED_OFF (the caller's switch is off), BOT_BLOCKED (the
  /// caller blocked the bot), AI_TURNED_OFF and AI_PROVIDER_UNAVAILABLE (the
  /// caller's provider route).
  $async.Future<OpenBotConversationResponse> openBotConversation(
          $pb.ClientContext? ctx, OpenBotConversationRequest request) =>
      _client.invoke<OpenBotConversationResponse>(ctx, 'AssistService',
          'OpenBotConversation', request, OpenBotConversationResponse());

  /// Whether Tokuly Bot answers the caller (`AssistSettings.bot_enabled`).
  /// Off by default for a minor, on for an adult (stored when the account is
  /// made).
  $async.Future<SetBotEnabledResponse> setBotEnabled(
          $pb.ClientContext? ctx, SetBotEnabledRequest request) =>
      _client.invoke<SetBotEnabledResponse>(ctx, 'AssistService',
          'SetBotEnabled', request, SetBotEnabledResponse());

  /// Lets Tokuly Bot use one of the caller's own things (a BotTool) when it
  /// answers them, or stops it. Each is off until the caller turns it on, and
  /// used only in the caller's direct conversation with the bot: in a group
  /// the answer would show it to everyone there.
  /// Errors: BOT_TOOL_INVALID.
  $async.Future<SetBotToolAllowedResponse> setBotToolAllowed(
          $pb.ClientContext? ctx, SetBotToolAllowedRequest request) =>
      _client.invoke<SetBotToolAllowedResponse>(ctx, 'AssistService',
          'SetBotToolAllowed', request, SetBotToolAllowedResponse());
}

/// Operator settings of the AI assistant: which providers this server offers,
/// with which keys, models and addresses. Every RPC needs the `admin` role.
/// Environment values give the initial settings; once a provider is saved
/// here, the saved values win. API keys are stored encrypted and never
/// returned (only whether one is set and its last four characters). Every
/// change is recorded as a `chat.assist.*` event.
class AssistAdminServiceApi {
  final $pb.RpcClient _client;

  AssistAdminServiceApi(this._client);

  /// Every provider with its settings, and the default.
  $async.Future<GetAssistInstanceResponse> getAssistInstance(
          $pb.ClientContext? ctx, GetAssistInstanceRequest request) =>
      _client.invoke<GetAssistInstanceResponse>(ctx, 'AssistAdminService',
          'GetAssistInstance', request, GetAssistInstanceResponse());

  /// Saves one provider's settings as a whole.
  /// Errors: PROVIDER_INVALID, MODEL_INVALID, BASE_URL_INVALID (not an http(s)
  /// URL, credentials, query or fragment in it), BASE_URL_NOT_ALLOWED (a private
  /// address without the allowance), API_KEY_INVALID, PRIVATE_HOST_NOT_ALLOWED
  /// (the allowance is only for the compatible provider).
  $async.Future<UpdateAssistProviderResponse> updateAssistProvider(
          $pb.ClientContext? ctx, UpdateAssistProviderRequest request) =>
      _client.invoke<UpdateAssistProviderResponse>(ctx, 'AssistAdminService',
          'UpdateAssistProvider', request, UpdateAssistProviderResponse());

  /// Chooses the default provider (UNSPECIFIED: the first enabled one).
  /// Errors: PROVIDER_NOT_AVAILABLE (disabled).
  $async.Future<SetDefaultAssistProviderResponse> setDefaultAssistProvider(
          $pb.ClientContext? ctx, SetDefaultAssistProviderRequest request) =>
      _client.invoke<SetDefaultAssistProviderResponse>(
          ctx,
          'AssistAdminService',
          'SetDefaultAssistProvider',
          request,
          SetDefaultAssistProviderResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
