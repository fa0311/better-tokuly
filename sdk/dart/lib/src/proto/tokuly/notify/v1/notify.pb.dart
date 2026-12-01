// This is a generated file - do not edit.
//
// Generated from tokuly/notify/v1/notify.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import 'notify.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'notify.pbenum.dart';

/// One inbox entry.
class Notification extends $pb.GeneratedMessage {
  factory Notification({
    $core.String? id,
    $core.String? kind,
    $core.String? category,
    $0.UserSummary? actor,
    $core.String? title,
    $core.String? body,
    $core.String? imageUrl,
    $core.String? path,
    $0.SubjectRef? subject,
    $core.String? collapseKey,
    $core.int? groupCount,
    $core.bool? read,
    $1.Timestamp? readAt,
    $1.Timestamp? occurredAt,
    $core.String? dataJson,
    $core.bool? urgent,
    $core.bool? actorUnnamed,
  }) {
    final result = Notification._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (category != null) result.category = category;
    if (actor != null) result.actor = actor;
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (path != null) result.path = path;
    if (subject != null) result.subject = subject;
    if (collapseKey != null) result.collapseKey = collapseKey;
    if (groupCount != null) result.groupCount = groupCount;
    if (read != null) result.read = read;
    if (readAt != null) result.readAt = readAt;
    if (occurredAt != null) result.occurredAt = occurredAt;
    if (dataJson != null) result.dataJson = dataJson;
    if (urgent != null) result.urgent = urgent;
    if (actorUnnamed != null) result.actorUnnamed = actorUnnamed;
    return result;
  }

  Notification._();

  factory Notification.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Notification()..mergeFromBuffer(data, registry);
  factory Notification.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Notification()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Notification',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: Notification.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'kind')
    ..aOS(3, _omitFieldNames ? '' : 'category')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'title')
    ..aOS(6, _omitFieldNames ? '' : 'body')
    ..aOS(7, _omitFieldNames ? '' : 'imageUrl')
    ..aOS(8, _omitFieldNames ? '' : 'path')
    ..aOM<$0.SubjectRef>(9, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'collapseKey')
    ..aI(11, _omitFieldNames ? '' : 'groupCount')
    ..aOB(12, _omitFieldNames ? '' : 'read')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'readAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'occurredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(15, _omitFieldNames ? '' : 'dataJson')
    ..aOB(16, _omitFieldNames ? '' : 'urgent')
    ..aOB(17, _omitFieldNames ? '' : 'actorUnnamed')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Notification clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Notification copyWith(void Function(Notification) updates) =>
      super.copyWith((message) => updates(message as Notification))
          as Notification;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Notification() / Notification.new instead')
  static Notification create() => Notification._();
  static $pb.GeneratedMessage $_createMessage() => Notification._();
  @$core.override
  Notification createEmptyInstance() => Notification._();
  @$core.pragma('dart2js:noInline')
  static Notification getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Notification>(
          Notification.$_createMessage);
  static Notification? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Dotted kind chosen by the producing domain, e.g. `chat.message`.
  @$pb.TagNumber(2)
  $core.String get kind => $_getSZ(1);
  @$pb.TagNumber(2)
  set kind($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Preference category the kind belongs to (`CategoryPreference.category`).
  @$pb.TagNumber(3)
  $core.String get category => $_getSZ(2);
  @$pb.TagNumber(3)
  set category($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);

  /// Who caused it (their avatar is shown); unset for system notices, and
  /// when `actor_unnamed`.
  @$pb.TagNumber(4)
  $0.UserSummary get actor => $_getN(3);
  @$pb.TagNumber(4)
  set actor($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasActor() => $_has(3);
  @$pb.TagNumber(4)
  void clearActor() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureActor() => $_ensure(3);

  /// Title and body in the recipient's language.
  @$pb.TagNumber(5)
  $core.String get title => $_getSZ(4);
  @$pb.TagNumber(5)
  set title($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTitle() => $_has(4);
  @$pb.TagNumber(5)
  void clearTitle() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get body => $_getSZ(5);
  @$pb.TagNumber(6)
  set body($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBody() => $_has(5);
  @$pb.TagNumber(6)
  void clearBody() => $_clearField(6);

  /// Optional preview image.
  @$pb.TagNumber(7)
  $core.String get imageUrl => $_getSZ(6);
  @$pb.TagNumber(7)
  set imageUrl($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasImageUrl() => $_has(6);
  @$pb.TagNumber(7)
  void clearImageUrl() => $_clearField(7);

  /// Path in the app to open when tapped, e.g. `/chat/<id>`.
  @$pb.TagNumber(8)
  $core.String get path => $_getSZ(7);
  @$pb.TagNumber(8)
  set path($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPath() => $_has(7);
  @$pb.TagNumber(8)
  void clearPath() => $_clearField(8);

  /// What the notification is about, when the producing domain said so.
  @$pb.TagNumber(9)
  $0.SubjectRef get subject => $_getN(8);
  @$pb.TagNumber(9)
  set subject($0.SubjectRef value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasSubject() => $_has(8);
  @$pb.TagNumber(9)
  void clearSubject() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.SubjectRef ensureSubject() => $_ensure(8);

  /// Entries sharing a key replace each other (e.g. one entry per chat).
  /// Empty when the entry stands alone.
  @$pb.TagNumber(10)
  $core.String get collapseKey => $_getSZ(9);
  @$pb.TagNumber(10)
  set collapseKey($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCollapseKey() => $_has(9);
  @$pb.TagNumber(10)
  void clearCollapseKey() => $_clearField(10);

  /// How many events were folded into this entry since it was last read (>= 1).
  @$pb.TagNumber(11)
  $core.int get groupCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set groupCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasGroupCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearGroupCount() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.bool get read => $_getBF(11);
  @$pb.TagNumber(12)
  set read($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasRead() => $_has(11);
  @$pb.TagNumber(12)
  void clearRead() => $_clearField(12);

  /// Unset while unread.
  @$pb.TagNumber(13)
  $1.Timestamp get readAt => $_getN(12);
  @$pb.TagNumber(13)
  set readAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasReadAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearReadAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureReadAt() => $_ensure(12);

  /// Time of the latest event folded into this entry; the inbox is sorted by it.
  @$pb.TagNumber(14)
  $1.Timestamp get occurredAt => $_getN(13);
  @$pb.TagNumber(14)
  set occurredAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasOccurredAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearOccurredAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureOccurredAt() => $_ensure(13);

  /// Extra structured data from the producing domain as a JSON document;
  /// empty when there is none.
  @$pb.TagNumber(15)
  $core.String get dataJson => $_getSZ(14);
  @$pb.TagNumber(15)
  set dataJson($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasDataJson() => $_has(14);
  @$pb.TagNumber(15)
  void clearDataJson() => $_clearField(15);

  /// The producing domain marked it urgent (an incoming call, an SOS): its
  /// push was sent even during quiet hours and while pushes were paused.
  /// Clients may present it more prominently.
  @$pb.TagNumber(16)
  $core.bool get urgent => $_getBF(15);
  @$pb.TagNumber(16)
  set urgent($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasUrgent() => $_has(15);
  @$pb.TagNumber(16)
  void clearUrgent() => $_clearField(16);

  /// Someone caused it, but the producing domain does not say who (a stamp
  /// pack bought by "someone"): nothing about them is sent. Clients show a
  /// neutral "someone" face instead of a system icon.
  @$pb.TagNumber(17)
  $core.bool get actorUnnamed => $_getBF(16);
  @$pb.TagNumber(17)
  set actorUnnamed($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasActorUnnamed() => $_has(16);
  @$pb.TagNumber(17)
  void clearActorUnnamed() => $_clearField(17);
}

/// Unread inbox entries. A grouped entry counts once.
class UnreadCount extends $pb.GeneratedMessage {
  factory UnreadCount({
    $core.int? total,
    $core.Iterable<$core.MapEntry<$core.String, $core.int>>? byCategory,
  }) {
    final result = UnreadCount._();
    if (total != null) result.total = total;
    if (byCategory != null) result.byCategory.addEntries(byCategory);
    return result;
  }

  UnreadCount._();

  factory UnreadCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnreadCount()..mergeFromBuffer(data, registry);
  factory UnreadCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnreadCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnreadCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UnreadCount.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'total')
    ..m<$core.String, $core.int>(2, _omitFieldNames ? '' : 'byCategory',
        entryClassName: 'UnreadCount.ByCategoryEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.O3,
        packageName: const $pb.PackageName('tokuly.notify.v1'))
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnreadCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnreadCount copyWith(void Function(UnreadCount) updates) =>
      super.copyWith((message) => updates(message as UnreadCount))
          as UnreadCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnreadCount() / UnreadCount.new instead')
  static UnreadCount create() => UnreadCount._();
  static $pb.GeneratedMessage $_createMessage() => UnreadCount._();
  @$core.override
  UnreadCount createEmptyInstance() => UnreadCount._();
  @$core.pragma('dart2js:noInline')
  static UnreadCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnreadCount>(
          UnreadCount.$_createMessage);
  static UnreadCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get total => $_getIZ(0);
  @$pb.TagNumber(1)
  set total($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTotal() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotal() => $_clearField(1);

  /// Per category; categories without unread entries are absent.
  @$pb.TagNumber(2)
  $pb.PbMap<$core.String, $core.int> get byCategory => $_getMap(1);
}

class ListNotificationsRequest extends $pb.GeneratedMessage {
  factory ListNotificationsRequest({
    $0.PageRequest? page,
    $core.String? category,
    $core.bool? unreadOnly,
  }) {
    final result = ListNotificationsRequest._();
    if (page != null) result.page = page;
    if (category != null) result.category = category;
    if (unreadOnly != null) result.unreadOnly = unreadOnly;
    return result;
  }

  ListNotificationsRequest._();

  factory ListNotificationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNotificationsRequest()..mergeFromBuffer(data, registry);
  factory ListNotificationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNotificationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNotificationsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListNotificationsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'category')
    ..aOB(3, _omitFieldNames ? '' : 'unreadOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNotificationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNotificationsRequest copyWith(
          void Function(ListNotificationsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNotificationsRequest))
          as ListNotificationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNotificationsRequest() / ListNotificationsRequest.new instead')
  static ListNotificationsRequest create() => ListNotificationsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNotificationsRequest._();
  @$core.override
  ListNotificationsRequest createEmptyInstance() =>
      ListNotificationsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNotificationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNotificationsRequest>(
          ListNotificationsRequest.$_createMessage);
  static ListNotificationsRequest? _defaultInstance;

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

  /// Only this category; empty = all.
  @$pb.TagNumber(2)
  $core.String get category => $_getSZ(1);
  @$pb.TagNumber(2)
  set category($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  /// Only unread entries.
  @$pb.TagNumber(3)
  $core.bool get unreadOnly => $_getBF(2);
  @$pb.TagNumber(3)
  set unreadOnly($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnreadOnly() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnreadOnly() => $_clearField(3);
}

class ListNotificationsResponse extends $pb.GeneratedMessage {
  factory ListNotificationsResponse({
    $core.Iterable<Notification>? notifications,
    $0.PageInfo? page,
    UnreadCount? unread,
  }) {
    final result = ListNotificationsResponse._();
    if (notifications != null) result.notifications.addAll(notifications);
    if (page != null) result.page = page;
    if (unread != null) result.unread = unread;
    return result;
  }

  ListNotificationsResponse._();

  factory ListNotificationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNotificationsResponse()..mergeFromBuffer(data, registry);
  factory ListNotificationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNotificationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNotificationsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListNotificationsResponse.$_createMessage)
    ..pPM<Notification>(1, _omitFieldNames ? '' : 'notifications',
        subBuilder: Notification.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOM<UnreadCount>(3, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNotificationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNotificationsResponse copyWith(
          void Function(ListNotificationsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNotificationsResponse))
          as ListNotificationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNotificationsResponse() / ListNotificationsResponse.new instead')
  static ListNotificationsResponse create() => ListNotificationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListNotificationsResponse._();
  @$core.override
  ListNotificationsResponse createEmptyInstance() =>
      ListNotificationsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNotificationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNotificationsResponse>(
          ListNotificationsResponse.$_createMessage);
  static ListNotificationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Notification> get notifications => $_getList(0);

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
  UnreadCount get unread => $_getN(2);
  @$pb.TagNumber(3)
  set unread(UnreadCount value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);
  @$pb.TagNumber(3)
  UnreadCount ensureUnread() => $_ensure(2);
}

class GetUnreadCountRequest extends $pb.GeneratedMessage {
  factory GetUnreadCountRequest() => GetUnreadCountRequest._();

  GetUnreadCountRequest._();

  factory GetUnreadCountRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountRequest()..mergeFromBuffer(data, registry);
  factory GetUnreadCountRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUnreadCountRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetUnreadCountRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountRequest copyWith(
          void Function(GetUnreadCountRequest) updates) =>
      super.copyWith((message) => updates(message as GetUnreadCountRequest))
          as GetUnreadCountRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUnreadCountRequest() / GetUnreadCountRequest.new instead')
  static GetUnreadCountRequest create() => GetUnreadCountRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUnreadCountRequest._();
  @$core.override
  GetUnreadCountRequest createEmptyInstance() => GetUnreadCountRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUnreadCountRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUnreadCountRequest>(
          GetUnreadCountRequest.$_createMessage);
  static GetUnreadCountRequest? _defaultInstance;
}

class GetUnreadCountResponse extends $pb.GeneratedMessage {
  factory GetUnreadCountResponse({
    UnreadCount? unread,
  }) {
    final result = GetUnreadCountResponse._();
    if (unread != null) result.unread = unread;
    return result;
  }

  GetUnreadCountResponse._();

  factory GetUnreadCountResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountResponse()..mergeFromBuffer(data, registry);
  factory GetUnreadCountResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUnreadCountResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUnreadCountResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetUnreadCountResponse.$_createMessage)
    ..aOM<UnreadCount>(1, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUnreadCountResponse copyWith(
          void Function(GetUnreadCountResponse) updates) =>
      super.copyWith((message) => updates(message as GetUnreadCountResponse))
          as GetUnreadCountResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUnreadCountResponse() / GetUnreadCountResponse.new instead')
  static GetUnreadCountResponse create() => GetUnreadCountResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUnreadCountResponse._();
  @$core.override
  GetUnreadCountResponse createEmptyInstance() => GetUnreadCountResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUnreadCountResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUnreadCountResponse>(
          GetUnreadCountResponse.$_createMessage);
  static GetUnreadCountResponse? _defaultInstance;

  @$pb.TagNumber(1)
  UnreadCount get unread => $_getN(0);
  @$pb.TagNumber(1)
  set unread(UnreadCount value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUnread() => $_has(0);
  @$pb.TagNumber(1)
  void clearUnread() => $_clearField(1);
  @$pb.TagNumber(1)
  UnreadCount ensureUnread() => $_ensure(0);
}

class NotificationIds extends $pb.GeneratedMessage {
  factory NotificationIds({
    $core.Iterable<$core.String>? ids,
  }) {
    final result = NotificationIds._();
    if (ids != null) result.ids.addAll(ids);
    return result;
  }

  NotificationIds._();

  factory NotificationIds.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationIds()..mergeFromBuffer(data, registry);
  factory NotificationIds.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationIds()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotificationIds',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: NotificationIds.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'ids')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationIds clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationIds copyWith(void Function(NotificationIds) updates) =>
      super.copyWith((message) => updates(message as NotificationIds))
          as NotificationIds;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NotificationIds() / NotificationIds.new instead')
  static NotificationIds create() => NotificationIds._();
  static $pb.GeneratedMessage $_createMessage() => NotificationIds._();
  @$core.override
  NotificationIds createEmptyInstance() => NotificationIds._();
  @$core.pragma('dart2js:noInline')
  static NotificationIds getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NotificationIds>(
          NotificationIds.$_createMessage);
  static NotificationIds? _defaultInstance;

  /// 1 to 200 IDs.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get ids => $_getList(0);
}

enum MarkReadRequest_Target { ids, upToId, all, notSet }

class MarkReadRequest extends $pb.GeneratedMessage {
  factory MarkReadRequest({
    NotificationIds? ids,
    $core.String? upToId,
    $core.bool? all,
    $core.String? category,
  }) {
    final result = MarkReadRequest._();
    if (ids != null) result.ids = ids;
    if (upToId != null) result.upToId = upToId;
    if (all != null) result.all = all;
    if (category != null) result.category = category;
    return result;
  }

  MarkReadRequest._();

  factory MarkReadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadRequest()..mergeFromBuffer(data, registry);
  factory MarkReadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkReadRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, MarkReadRequest_Target>
      _MarkReadRequest_TargetByTag = {
    1: MarkReadRequest_Target.ids,
    2: MarkReadRequest_Target.upToId,
    3: MarkReadRequest_Target.all,
    0: MarkReadRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkReadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: MarkReadRequest.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOM<NotificationIds>(1, _omitFieldNames ? '' : 'ids',
        subBuilder: NotificationIds.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'upToId')
    ..aOB(3, _omitFieldNames ? '' : 'all')
    ..aOS(4, _omitFieldNames ? '' : 'category')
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
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  MarkReadRequest_Target whichTarget() =>
      _MarkReadRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearTarget() => $_clearField($_whichOneof(0));

  /// Exactly these entries.
  @$pb.TagNumber(1)
  NotificationIds get ids => $_getN(0);
  @$pb.TagNumber(1)
  set ids(NotificationIds value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasIds() => $_has(0);
  @$pb.TagNumber(1)
  void clearIds() => $_clearField(1);
  @$pb.TagNumber(1)
  NotificationIds ensureIds() => $_ensure(0);

  /// This entry and everything older: what the user saw when they opened the
  /// inbox, without touching entries that arrived since.
  @$pb.TagNumber(2)
  $core.String get upToId => $_getSZ(1);
  @$pb.TagNumber(2)
  set upToId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUpToId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUpToId() => $_clearField(2);

  /// Everything.
  @$pb.TagNumber(3)
  $core.bool get all => $_getBF(2);
  @$pb.TagNumber(3)
  set all($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAll() => $_has(2);
  @$pb.TagNumber(3)
  void clearAll() => $_clearField(3);

  /// Restricts `up_to_id` and `all` to one category; empty = every category.
  @$pb.TagNumber(4)
  $core.String get category => $_getSZ(3);
  @$pb.TagNumber(4)
  set category($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);
}

class MarkReadResponse extends $pb.GeneratedMessage {
  factory MarkReadResponse({
    $core.int? markedCount,
    UnreadCount? unread,
  }) {
    final result = MarkReadResponse._();
    if (markedCount != null) result.markedCount = markedCount;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: MarkReadResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'markedCount')
    ..aOM<UnreadCount>(2, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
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

  /// Entries that changed from unread to read.
  @$pb.TagNumber(1)
  $core.int get markedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set markedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMarkedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearMarkedCount() => $_clearField(1);

  @$pb.TagNumber(2)
  UnreadCount get unread => $_getN(1);
  @$pb.TagNumber(2)
  set unread(UnreadCount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUnread() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnread() => $_clearField(2);
  @$pb.TagNumber(2)
  UnreadCount ensureUnread() => $_ensure(1);
}

class DeleteNotificationsRequest extends $pb.GeneratedMessage {
  factory DeleteNotificationsRequest({
    $core.Iterable<$core.String>? notificationIds,
  }) {
    final result = DeleteNotificationsRequest._();
    if (notificationIds != null) result.notificationIds.addAll(notificationIds);
    return result;
  }

  DeleteNotificationsRequest._();

  factory DeleteNotificationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNotificationsRequest()..mergeFromBuffer(data, registry);
  factory DeleteNotificationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNotificationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNotificationsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: DeleteNotificationsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'notificationIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNotificationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNotificationsRequest copyWith(
          void Function(DeleteNotificationsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteNotificationsRequest))
          as DeleteNotificationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteNotificationsRequest() / DeleteNotificationsRequest.new instead')
  static DeleteNotificationsRequest create() => DeleteNotificationsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteNotificationsRequest._();
  @$core.override
  DeleteNotificationsRequest createEmptyInstance() =>
      DeleteNotificationsRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteNotificationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteNotificationsRequest>(
          DeleteNotificationsRequest.$_createMessage);
  static DeleteNotificationsRequest? _defaultInstance;

  /// 1 to 200 IDs.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get notificationIds => $_getList(0);
}

class DeleteNotificationsResponse extends $pb.GeneratedMessage {
  factory DeleteNotificationsResponse({
    $core.int? deletedCount,
    UnreadCount? unread,
  }) {
    final result = DeleteNotificationsResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    if (unread != null) result.unread = unread;
    return result;
  }

  DeleteNotificationsResponse._();

  factory DeleteNotificationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNotificationsResponse()..mergeFromBuffer(data, registry);
  factory DeleteNotificationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNotificationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNotificationsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: DeleteNotificationsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..aOM<UnreadCount>(2, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNotificationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNotificationsResponse copyWith(
          void Function(DeleteNotificationsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteNotificationsResponse))
          as DeleteNotificationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteNotificationsResponse() / DeleteNotificationsResponse.new instead')
  static DeleteNotificationsResponse create() =>
      DeleteNotificationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteNotificationsResponse._();
  @$core.override
  DeleteNotificationsResponse createEmptyInstance() =>
      DeleteNotificationsResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteNotificationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteNotificationsResponse>(
          DeleteNotificationsResponse.$_createMessage);
  static DeleteNotificationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);

  @$pb.TagNumber(2)
  UnreadCount get unread => $_getN(1);
  @$pb.TagNumber(2)
  set unread(UnreadCount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUnread() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnread() => $_clearField(2);
  @$pb.TagNumber(2)
  UnreadCount ensureUnread() => $_ensure(1);
}

class ClearNotificationsRequest extends $pb.GeneratedMessage {
  factory ClearNotificationsRequest({
    $core.String? category,
    $core.bool? readOnly,
  }) {
    final result = ClearNotificationsRequest._();
    if (category != null) result.category = category;
    if (readOnly != null) result.readOnly = readOnly;
    return result;
  }

  ClearNotificationsRequest._();

  factory ClearNotificationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearNotificationsRequest()..mergeFromBuffer(data, registry);
  factory ClearNotificationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearNotificationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearNotificationsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ClearNotificationsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'category')
    ..aOB(2, _omitFieldNames ? '' : 'readOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearNotificationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearNotificationsRequest copyWith(
          void Function(ClearNotificationsRequest) updates) =>
      super.copyWith((message) => updates(message as ClearNotificationsRequest))
          as ClearNotificationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearNotificationsRequest() / ClearNotificationsRequest.new instead')
  static ClearNotificationsRequest create() => ClearNotificationsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearNotificationsRequest._();
  @$core.override
  ClearNotificationsRequest createEmptyInstance() =>
      ClearNotificationsRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearNotificationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearNotificationsRequest>(
          ClearNotificationsRequest.$_createMessage);
  static ClearNotificationsRequest? _defaultInstance;

  /// Only this category; empty = all.
  @$pb.TagNumber(1)
  $core.String get category => $_getSZ(0);
  @$pb.TagNumber(1)
  set category($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// Keep unread entries.
  @$pb.TagNumber(2)
  $core.bool get readOnly => $_getBF(1);
  @$pb.TagNumber(2)
  set readOnly($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReadOnly() => $_has(1);
  @$pb.TagNumber(2)
  void clearReadOnly() => $_clearField(2);
}

class ClearNotificationsResponse extends $pb.GeneratedMessage {
  factory ClearNotificationsResponse({
    $core.int? deletedCount,
    UnreadCount? unread,
  }) {
    final result = ClearNotificationsResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    if (unread != null) result.unread = unread;
    return result;
  }

  ClearNotificationsResponse._();

  factory ClearNotificationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearNotificationsResponse()..mergeFromBuffer(data, registry);
  factory ClearNotificationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearNotificationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearNotificationsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ClearNotificationsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..aOM<UnreadCount>(2, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearNotificationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearNotificationsResponse copyWith(
          void Function(ClearNotificationsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ClearNotificationsResponse))
          as ClearNotificationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearNotificationsResponse() / ClearNotificationsResponse.new instead')
  static ClearNotificationsResponse create() => ClearNotificationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearNotificationsResponse._();
  @$core.override
  ClearNotificationsResponse createEmptyInstance() =>
      ClearNotificationsResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearNotificationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearNotificationsResponse>(
          ClearNotificationsResponse.$_createMessage);
  static ClearNotificationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);

  @$pb.TagNumber(2)
  UnreadCount get unread => $_getN(1);
  @$pb.TagNumber(2)
  set unread(UnreadCount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUnread() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnread() => $_clearField(2);
  @$pb.TagNumber(2)
  UnreadCount ensureUnread() => $_ensure(1);
}

class Preferences extends $pb.GeneratedMessage {
  factory Preferences({
    $core.Iterable<CategoryPreference>? categories,
    QuietHours? quietHours,
    PushPause? pushPause,
    $core.String? timeZone,
    $core.bool? quietNow,
    PushPreview? pushPreview,
  }) {
    final result = Preferences._();
    if (categories != null) result.categories.addAll(categories);
    if (quietHours != null) result.quietHours = quietHours;
    if (pushPause != null) result.pushPause = pushPause;
    if (timeZone != null) result.timeZone = timeZone;
    if (quietNow != null) result.quietNow = quietNow;
    if (pushPreview != null) result.pushPreview = pushPreview;
    return result;
  }

  Preferences._();

  factory Preferences.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Preferences()..mergeFromBuffer(data, registry);
  factory Preferences.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Preferences()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Preferences',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: Preferences.$_createMessage)
    ..pPM<CategoryPreference>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: CategoryPreference.$_createMessage)
    ..aOM<QuietHours>(2, _omitFieldNames ? '' : 'quietHours',
        subBuilder: QuietHours.$_createMessage)
    ..aOM<PushPause>(3, _omitFieldNames ? '' : 'pushPause',
        subBuilder: PushPause.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'timeZone')
    ..aOB(5, _omitFieldNames ? '' : 'quietNow')
    ..aE<PushPreview>(6, _omitFieldNames ? '' : 'pushPreview',
        enumValues: PushPreview.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Preferences clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Preferences copyWith(void Function(Preferences) updates) =>
      super.copyWith((message) => updates(message as Preferences))
          as Preferences;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Preferences() / Preferences.new instead')
  static Preferences create() => Preferences._();
  static $pb.GeneratedMessage $_createMessage() => Preferences._();
  @$core.override
  Preferences createEmptyInstance() => Preferences._();
  @$core.pragma('dart2js:noInline')
  static Preferences getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Preferences>(
          Preferences.$_createMessage);
  static Preferences? _defaultInstance;

  /// One entry per category, in display order.
  @$pb.TagNumber(1)
  $pb.PbList<CategoryPreference> get categories => $_getList(0);

  @$pb.TagNumber(2)
  QuietHours get quietHours => $_getN(1);
  @$pb.TagNumber(2)
  set quietHours(QuietHours value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuietHours() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuietHours() => $_clearField(2);
  @$pb.TagNumber(2)
  QuietHours ensureQuietHours() => $_ensure(1);

  @$pb.TagNumber(3)
  PushPause get pushPause => $_getN(2);
  @$pb.TagNumber(3)
  set pushPause(PushPause value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPushPause() => $_has(2);
  @$pb.TagNumber(3)
  void clearPushPause() => $_clearField(3);
  @$pb.TagNumber(3)
  PushPause ensurePushPause() => $_ensure(2);

  /// IANA time zone the quiet hours are evaluated in: the account's time zone
  /// (changed with `AccountService.UpdateProfile`).
  @$pb.TagNumber(4)
  $core.String get timeZone => $_getSZ(3);
  @$pb.TagNumber(4)
  set timeZone($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTimeZone() => $_has(3);
  @$pb.TagNumber(4)
  void clearTimeZone() => $_clearField(4);

  /// Whether quiet hours are in effect right now.
  @$pb.TagNumber(5)
  $core.bool get quietNow => $_getBF(4);
  @$pb.TagNumber(5)
  set quietNow($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasQuietNow() => $_has(4);
  @$pb.TagNumber(5)
  void clearQuietNow() => $_clearField(5);

  /// What push notifications show on the lock screen (「通知に内容を表示」).
  /// Starts as FULL for adults and SENDER_ONLY for accounts of minors (decided
  /// when the account is created and stored, never recomputed from the
  /// birthdate).
  @$pb.TagNumber(6)
  PushPreview get pushPreview => $_getN(5);
  @$pb.TagNumber(6)
  set pushPreview(PushPreview value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPushPreview() => $_has(5);
  @$pb.TagNumber(6)
  void clearPushPreview() => $_clearField(6);
}

class CategoryPreference extends $pb.GeneratedMessage {
  factory CategoryPreference({
    $core.String? category,
    $core.String? label,
    $core.String? description,
    $core.bool? inbox,
    $core.bool? push,
    $core.bool? inboxLocked,
  }) {
    final result = CategoryPreference._();
    if (category != null) result.category = category;
    if (label != null) result.label = label;
    if (description != null) result.description = description;
    if (inbox != null) result.inbox = inbox;
    if (push != null) result.push = push;
    if (inboxLocked != null) result.inboxLocked = inboxLocked;
    return result;
  }

  CategoryPreference._();

  factory CategoryPreference.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CategoryPreference()..mergeFromBuffer(data, registry);
  factory CategoryPreference.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CategoryPreference()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CategoryPreference',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: CategoryPreference.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'category')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOB(4, _omitFieldNames ? '' : 'inbox')
    ..aOB(5, _omitFieldNames ? '' : 'push')
    ..aOB(6, _omitFieldNames ? '' : 'inboxLocked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CategoryPreference clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CategoryPreference copyWith(void Function(CategoryPreference) updates) =>
      super.copyWith((message) => updates(message as CategoryPreference))
          as CategoryPreference;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CategoryPreference() / CategoryPreference.new instead')
  static CategoryPreference create() => CategoryPreference._();
  static $pb.GeneratedMessage $_createMessage() => CategoryPreference._();
  @$core.override
  CategoryPreference createEmptyInstance() => CategoryPreference._();
  @$core.pragma('dart2js:noInline')
  static CategoryPreference getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CategoryPreference>(
          CategoryPreference.$_createMessage);
  static CategoryPreference? _defaultInstance;

  /// Stable ID: `social`, `chat`, `geo`, `notes`, `video`, `live`, `shorts`,
  /// `engagement`, `stamp`, `wallet`, `feed` or `system`.
  @$pb.TagNumber(1)
  $core.String get category => $_getSZ(0);
  @$pb.TagNumber(1)
  set category($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// Name and one-line explanation in the caller's language.
  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  /// Keep notifications of this category in the inbox.
  @$pb.TagNumber(4)
  $core.bool get inbox => $_getBF(3);
  @$pb.TagNumber(4)
  set inbox($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasInbox() => $_has(3);
  @$pb.TagNumber(4)
  void clearInbox() => $_clearField(4);

  /// Deliver push notifications for this category. Off means off: urgent
  /// notifications of the category are not pushed either.
  @$pb.TagNumber(5)
  $core.bool get push => $_getBF(4);
  @$pb.TagNumber(5)
  set push($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPush() => $_has(4);
  @$pb.TagNumber(5)
  void clearPush() => $_clearField(5);

  /// The inbox toggle cannot be turned off (account and security notices).
  @$pb.TagNumber(6)
  $core.bool get inboxLocked => $_getBF(5);
  @$pb.TagNumber(6)
  set inboxLocked($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasInboxLocked() => $_has(5);
  @$pb.TagNumber(6)
  void clearInboxLocked() => $_clearField(6);
}

/// A daily window, in the user's time zone, during which push notifications
/// are suppressed. The inbox keeps recording. Notifications the producing
/// domain marks urgent (incoming calls, SOS) are pushed regardless, unless
/// their category's push toggle is off or the person behind them is muted.
class QuietHours extends $pb.GeneratedMessage {
  factory QuietHours({
    $core.bool? enabled,
    $core.int? startMinute,
    $core.int? endMinute,
  }) {
    final result = QuietHours._();
    if (enabled != null) result.enabled = enabled;
    if (startMinute != null) result.startMinute = startMinute;
    if (endMinute != null) result.endMinute = endMinute;
    return result;
  }

  QuietHours._();

  factory QuietHours.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuietHours()..mergeFromBuffer(data, registry);
  factory QuietHours.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuietHours()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuietHours',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: QuietHours.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..aI(2, _omitFieldNames ? '' : 'startMinute')
    ..aI(3, _omitFieldNames ? '' : 'endMinute')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuietHours clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuietHours copyWith(void Function(QuietHours) updates) =>
      super.copyWith((message) => updates(message as QuietHours)) as QuietHours;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuietHours() / QuietHours.new instead')
  static QuietHours create() => QuietHours._();
  static $pb.GeneratedMessage $_createMessage() => QuietHours._();
  @$core.override
  QuietHours createEmptyInstance() => QuietHours._();
  @$core.pragma('dart2js:noInline')
  static QuietHours getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QuietHours>(QuietHours.$_createMessage);
  static QuietHours? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);

  /// Minutes after local midnight (0-1439). When the end is before the start
  /// the window wraps past midnight: 22:00-07:00 is 1320 and 420.
  @$pb.TagNumber(2)
  $core.int get startMinute => $_getIZ(1);
  @$pb.TagNumber(2)
  set startMinute($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStartMinute() => $_has(1);
  @$pb.TagNumber(2)
  void clearStartMinute() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get endMinute => $_getIZ(2);
  @$pb.TagNumber(3)
  set endMinute($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEndMinute() => $_has(2);
  @$pb.TagNumber(3)
  void clearEndMinute() => $_clearField(3);
}

/// The global pause. Like quiet hours, it does not hold back urgent
/// notifications.
class PushPause extends $pb.GeneratedMessage {
  factory PushPause({
    $core.bool? paused,
    $1.Timestamp? until,
  }) {
    final result = PushPause._();
    if (paused != null) result.paused = paused;
    if (until != null) result.until = until;
    return result;
  }

  PushPause._();

  factory PushPause.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PushPause()..mergeFromBuffer(data, registry);
  factory PushPause.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PushPause()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PushPause',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: PushPause.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'until',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PushPause clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PushPause copyWith(void Function(PushPause) updates) =>
      super.copyWith((message) => updates(message as PushPause)) as PushPause;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PushPause() / PushPause.new instead')
  static PushPause create() => PushPause._();
  static $pb.GeneratedMessage $_createMessage() => PushPause._();
  @$core.override
  PushPause createEmptyInstance() => PushPause._();
  @$core.pragma('dart2js:noInline')
  static PushPause getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PushPause>(PushPause.$_createMessage);
  static PushPause? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);

  /// When pushes resume by themselves; unset while paused until `ResumePush`.
  @$pb.TagNumber(2)
  $1.Timestamp get until => $_getN(1);
  @$pb.TagNumber(2)
  set until($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUntil() => $_has(1);
  @$pb.TagNumber(2)
  void clearUntil() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureUntil() => $_ensure(1);
}

class GetPreferencesRequest extends $pb.GeneratedMessage {
  factory GetPreferencesRequest() => GetPreferencesRequest._();

  GetPreferencesRequest._();

  factory GetPreferencesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesRequest()..mergeFromBuffer(data, registry);
  factory GetPreferencesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPreferencesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetPreferencesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesRequest copyWith(
          void Function(GetPreferencesRequest) updates) =>
      super.copyWith((message) => updates(message as GetPreferencesRequest))
          as GetPreferencesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPreferencesRequest() / GetPreferencesRequest.new instead')
  static GetPreferencesRequest create() => GetPreferencesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPreferencesRequest._();
  @$core.override
  GetPreferencesRequest createEmptyInstance() => GetPreferencesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPreferencesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPreferencesRequest>(
          GetPreferencesRequest.$_createMessage);
  static GetPreferencesRequest? _defaultInstance;
}

class GetPreferencesResponse extends $pb.GeneratedMessage {
  factory GetPreferencesResponse({
    Preferences? preferences,
  }) {
    final result = GetPreferencesResponse._();
    if (preferences != null) result.preferences = preferences;
    return result;
  }

  GetPreferencesResponse._();

  factory GetPreferencesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesResponse()..mergeFromBuffer(data, registry);
  factory GetPreferencesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPreferencesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPreferencesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetPreferencesResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPreferencesResponse copyWith(
          void Function(GetPreferencesResponse) updates) =>
      super.copyWith((message) => updates(message as GetPreferencesResponse))
          as GetPreferencesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPreferencesResponse() / GetPreferencesResponse.new instead')
  static GetPreferencesResponse create() => GetPreferencesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPreferencesResponse._();
  @$core.override
  GetPreferencesResponse createEmptyInstance() => GetPreferencesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPreferencesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPreferencesResponse>(
          GetPreferencesResponse.$_createMessage);
  static GetPreferencesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

/// One category's toggles; unset toggles keep their value.
class CategoryChange extends $pb.GeneratedMessage {
  factory CategoryChange({
    $core.String? category,
    $core.bool? inbox,
    $core.bool? push,
  }) {
    final result = CategoryChange._();
    if (category != null) result.category = category;
    if (inbox != null) result.inbox = inbox;
    if (push != null) result.push = push;
    return result;
  }

  CategoryChange._();

  factory CategoryChange.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CategoryChange()..mergeFromBuffer(data, registry);
  factory CategoryChange.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CategoryChange()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CategoryChange',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: CategoryChange.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'category')
    ..aOB(2, _omitFieldNames ? '' : 'inbox')
    ..aOB(3, _omitFieldNames ? '' : 'push')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CategoryChange clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CategoryChange copyWith(void Function(CategoryChange) updates) =>
      super.copyWith((message) => updates(message as CategoryChange))
          as CategoryChange;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CategoryChange() / CategoryChange.new instead')
  static CategoryChange create() => CategoryChange._();
  static $pb.GeneratedMessage $_createMessage() => CategoryChange._();
  @$core.override
  CategoryChange createEmptyInstance() => CategoryChange._();
  @$core.pragma('dart2js:noInline')
  static CategoryChange getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CategoryChange>(
          CategoryChange.$_createMessage);
  static CategoryChange? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get category => $_getSZ(0);
  @$pb.TagNumber(1)
  set category($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get inbox => $_getBF(1);
  @$pb.TagNumber(2)
  set inbox($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInbox() => $_has(1);
  @$pb.TagNumber(2)
  void clearInbox() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get push => $_getBF(2);
  @$pb.TagNumber(3)
  set push($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPush() => $_has(2);
  @$pb.TagNumber(3)
  void clearPush() => $_clearField(3);
}

class UpdatePreferencesRequest extends $pb.GeneratedMessage {
  factory UpdatePreferencesRequest({
    $core.Iterable<CategoryChange>? categories,
    QuietHours? quietHours,
    PushPreview? pushPreview,
  }) {
    final result = UpdatePreferencesRequest._();
    if (categories != null) result.categories.addAll(categories);
    if (quietHours != null) result.quietHours = quietHours;
    if (pushPreview != null) result.pushPreview = pushPreview;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UpdatePreferencesRequest.$_createMessage)
    ..pPM<CategoryChange>(1, _omitFieldNames ? '' : 'categories',
        subBuilder: CategoryChange.$_createMessage)
    ..aOM<QuietHours>(2, _omitFieldNames ? '' : 'quietHours',
        subBuilder: QuietHours.$_createMessage)
    ..aE<PushPreview>(3, _omitFieldNames ? '' : 'pushPreview',
        enumValues: PushPreview.values)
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
  $pb.PbList<CategoryChange> get categories => $_getList(0);

  /// Replaces the quiet hours when set. A disabled window keeps its times so
  /// the user can switch it back on.
  @$pb.TagNumber(2)
  QuietHours get quietHours => $_getN(1);
  @$pb.TagNumber(2)
  set quietHours(QuietHours value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuietHours() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuietHours() => $_clearField(2);
  @$pb.TagNumber(2)
  QuietHours ensureQuietHours() => $_ensure(1);

  /// Changes what pushes show; UNSPECIFIED keeps it.
  @$pb.TagNumber(3)
  PushPreview get pushPreview => $_getN(2);
  @$pb.TagNumber(3)
  set pushPreview(PushPreview value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPushPreview() => $_has(2);
  @$pb.TagNumber(3)
  void clearPushPreview() => $_clearField(3);
}

class UpdatePreferencesResponse extends $pb.GeneratedMessage {
  factory UpdatePreferencesResponse({
    Preferences? preferences,
  }) {
    final result = UpdatePreferencesResponse._();
    if (preferences != null) result.preferences = preferences;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UpdatePreferencesResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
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
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

class PausePushRequest extends $pb.GeneratedMessage {
  factory PausePushRequest({
    $core.int? durationSeconds,
  }) {
    final result = PausePushRequest._();
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  PausePushRequest._();

  factory PausePushRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PausePushRequest()..mergeFromBuffer(data, registry);
  factory PausePushRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PausePushRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PausePushRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: PausePushRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PausePushRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PausePushRequest copyWith(void Function(PausePushRequest) updates) =>
      super.copyWith((message) => updates(message as PausePushRequest))
          as PausePushRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PausePushRequest() / PausePushRequest.new instead')
  static PausePushRequest create() => PausePushRequest._();
  static $pb.GeneratedMessage $_createMessage() => PausePushRequest._();
  @$core.override
  PausePushRequest createEmptyInstance() => PausePushRequest._();
  @$core.pragma('dart2js:noInline')
  static PausePushRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PausePushRequest>(
          PausePushRequest.$_createMessage);
  static PausePushRequest? _defaultInstance;

  /// How long to pause, up to 30 days. 0 = until `ResumePush`.
  @$pb.TagNumber(1)
  $core.int get durationSeconds => $_getIZ(0);
  @$pb.TagNumber(1)
  set durationSeconds($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDurationSeconds() => $_has(0);
  @$pb.TagNumber(1)
  void clearDurationSeconds() => $_clearField(1);
}

class PausePushResponse extends $pb.GeneratedMessage {
  factory PausePushResponse({
    Preferences? preferences,
  }) {
    final result = PausePushResponse._();
    if (preferences != null) result.preferences = preferences;
    return result;
  }

  PausePushResponse._();

  factory PausePushResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PausePushResponse()..mergeFromBuffer(data, registry);
  factory PausePushResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PausePushResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PausePushResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: PausePushResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PausePushResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PausePushResponse copyWith(void Function(PausePushResponse) updates) =>
      super.copyWith((message) => updates(message as PausePushResponse))
          as PausePushResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PausePushResponse() / PausePushResponse.new instead')
  static PausePushResponse create() => PausePushResponse._();
  static $pb.GeneratedMessage $_createMessage() => PausePushResponse._();
  @$core.override
  PausePushResponse createEmptyInstance() => PausePushResponse._();
  @$core.pragma('dart2js:noInline')
  static PausePushResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PausePushResponse>(
          PausePushResponse.$_createMessage);
  static PausePushResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

class ResumePushRequest extends $pb.GeneratedMessage {
  factory ResumePushRequest() => ResumePushRequest._();

  ResumePushRequest._();

  factory ResumePushRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumePushRequest()..mergeFromBuffer(data, registry);
  factory ResumePushRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumePushRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResumePushRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ResumePushRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumePushRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumePushRequest copyWith(void Function(ResumePushRequest) updates) =>
      super.copyWith((message) => updates(message as ResumePushRequest))
          as ResumePushRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResumePushRequest() / ResumePushRequest.new instead')
  static ResumePushRequest create() => ResumePushRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResumePushRequest._();
  @$core.override
  ResumePushRequest createEmptyInstance() => ResumePushRequest._();
  @$core.pragma('dart2js:noInline')
  static ResumePushRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ResumePushRequest>(
          ResumePushRequest.$_createMessage);
  static ResumePushRequest? _defaultInstance;
}

class ResumePushResponse extends $pb.GeneratedMessage {
  factory ResumePushResponse({
    Preferences? preferences,
  }) {
    final result = ResumePushResponse._();
    if (preferences != null) result.preferences = preferences;
    return result;
  }

  ResumePushResponse._();

  factory ResumePushResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumePushResponse()..mergeFromBuffer(data, registry);
  factory ResumePushResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResumePushResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResumePushResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ResumePushResponse.$_createMessage)
    ..aOM<Preferences>(1, _omitFieldNames ? '' : 'preferences',
        subBuilder: Preferences.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumePushResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResumePushResponse copyWith(void Function(ResumePushResponse) updates) =>
      super.copyWith((message) => updates(message as ResumePushResponse))
          as ResumePushResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResumePushResponse() / ResumePushResponse.new instead')
  static ResumePushResponse create() => ResumePushResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResumePushResponse._();
  @$core.override
  ResumePushResponse createEmptyInstance() => ResumePushResponse._();
  @$core.pragma('dart2js:noInline')
  static ResumePushResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResumePushResponse>(
          ResumePushResponse.$_createMessage);
  static ResumePushResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Preferences get preferences => $_getN(0);
  @$pb.TagNumber(1)
  set preferences(Preferences value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPreferences() => $_has(0);
  @$pb.TagNumber(1)
  void clearPreferences() => $_clearField(1);
  @$pb.TagNumber(1)
  Preferences ensurePreferences() => $_ensure(0);
}

class MuteUserRequest extends $pb.GeneratedMessage {
  factory MuteUserRequest({
    $core.String? userId,
  }) {
    final result = MuteUserRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  MuteUserRequest._();

  factory MuteUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteUserRequest()..mergeFromBuffer(data, registry);
  factory MuteUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: MuteUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteUserRequest copyWith(void Function(MuteUserRequest) updates) =>
      super.copyWith((message) => updates(message as MuteUserRequest))
          as MuteUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MuteUserRequest() / MuteUserRequest.new instead')
  static MuteUserRequest create() => MuteUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => MuteUserRequest._();
  @$core.override
  MuteUserRequest createEmptyInstance() => MuteUserRequest._();
  @$core.pragma('dart2js:noInline')
  static MuteUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MuteUserRequest>(
          MuteUserRequest.$_createMessage);
  static MuteUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class MuteUserResponse extends $pb.GeneratedMessage {
  factory MuteUserResponse() => MuteUserResponse._();

  MuteUserResponse._();

  factory MuteUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteUserResponse()..mergeFromBuffer(data, registry);
  factory MuteUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: MuteUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteUserResponse copyWith(void Function(MuteUserResponse) updates) =>
      super.copyWith((message) => updates(message as MuteUserResponse))
          as MuteUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MuteUserResponse() / MuteUserResponse.new instead')
  static MuteUserResponse create() => MuteUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => MuteUserResponse._();
  @$core.override
  MuteUserResponse createEmptyInstance() => MuteUserResponse._();
  @$core.pragma('dart2js:noInline')
  static MuteUserResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MuteUserResponse>(
          MuteUserResponse.$_createMessage);
  static MuteUserResponse? _defaultInstance;
}

class UnmuteUserRequest extends $pb.GeneratedMessage {
  factory UnmuteUserRequest({
    $core.String? userId,
  }) {
    final result = UnmuteUserRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  UnmuteUserRequest._();

  factory UnmuteUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteUserRequest()..mergeFromBuffer(data, registry);
  factory UnmuteUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnmuteUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UnmuteUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteUserRequest copyWith(void Function(UnmuteUserRequest) updates) =>
      super.copyWith((message) => updates(message as UnmuteUserRequest))
          as UnmuteUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnmuteUserRequest() / UnmuteUserRequest.new instead')
  static UnmuteUserRequest create() => UnmuteUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnmuteUserRequest._();
  @$core.override
  UnmuteUserRequest createEmptyInstance() => UnmuteUserRequest._();
  @$core.pragma('dart2js:noInline')
  static UnmuteUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnmuteUserRequest>(
          UnmuteUserRequest.$_createMessage);
  static UnmuteUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class UnmuteUserResponse extends $pb.GeneratedMessage {
  factory UnmuteUserResponse() => UnmuteUserResponse._();

  UnmuteUserResponse._();

  factory UnmuteUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteUserResponse()..mergeFromBuffer(data, registry);
  factory UnmuteUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnmuteUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnmuteUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UnmuteUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnmuteUserResponse copyWith(void Function(UnmuteUserResponse) updates) =>
      super.copyWith((message) => updates(message as UnmuteUserResponse))
          as UnmuteUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnmuteUserResponse() / UnmuteUserResponse.new instead')
  static UnmuteUserResponse create() => UnmuteUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnmuteUserResponse._();
  @$core.override
  UnmuteUserResponse createEmptyInstance() => UnmuteUserResponse._();
  @$core.pragma('dart2js:noInline')
  static UnmuteUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnmuteUserResponse>(
          UnmuteUserResponse.$_createMessage);
  static UnmuteUserResponse? _defaultInstance;
}

class MutedUser extends $pb.GeneratedMessage {
  factory MutedUser({
    $0.UserSummary? user,
    $1.Timestamp? mutedAt,
  }) {
    final result = MutedUser._();
    if (user != null) result.user = user;
    if (mutedAt != null) result.mutedAt = mutedAt;
    return result;
  }

  MutedUser._();

  factory MutedUser.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedUser()..mergeFromBuffer(data, registry);
  factory MutedUser.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedUser()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MutedUser',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: MutedUser.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'mutedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedUser clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedUser copyWith(void Function(MutedUser) updates) =>
      super.copyWith((message) => updates(message as MutedUser)) as MutedUser;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MutedUser() / MutedUser.new instead')
  static MutedUser create() => MutedUser._();
  static $pb.GeneratedMessage $_createMessage() => MutedUser._();
  @$core.override
  MutedUser createEmptyInstance() => MutedUser._();
  @$core.pragma('dart2js:noInline')
  static MutedUser getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MutedUser>(MutedUser.$_createMessage);
  static MutedUser? _defaultInstance;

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
  $1.Timestamp get mutedAt => $_getN(1);
  @$pb.TagNumber(2)
  set mutedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMutedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearMutedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureMutedAt() => $_ensure(1);
}

class ListMutedUsersRequest extends $pb.GeneratedMessage {
  factory ListMutedUsersRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMutedUsersRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMutedUsersRequest._();

  factory ListMutedUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMutedUsersRequest()..mergeFromBuffer(data, registry);
  factory ListMutedUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMutedUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMutedUsersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListMutedUsersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMutedUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMutedUsersRequest copyWith(
          void Function(ListMutedUsersRequest) updates) =>
      super.copyWith((message) => updates(message as ListMutedUsersRequest))
          as ListMutedUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMutedUsersRequest() / ListMutedUsersRequest.new instead')
  static ListMutedUsersRequest create() => ListMutedUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMutedUsersRequest._();
  @$core.override
  ListMutedUsersRequest createEmptyInstance() => ListMutedUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMutedUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMutedUsersRequest>(
          ListMutedUsersRequest.$_createMessage);
  static ListMutedUsersRequest? _defaultInstance;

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

class ListMutedUsersResponse extends $pb.GeneratedMessage {
  factory ListMutedUsersResponse({
    $core.Iterable<MutedUser>? users,
    $0.PageInfo? page,
  }) {
    final result = ListMutedUsersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListMutedUsersResponse._();

  factory ListMutedUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMutedUsersResponse()..mergeFromBuffer(data, registry);
  factory ListMutedUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMutedUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMutedUsersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListMutedUsersResponse.$_createMessage)
    ..pPM<MutedUser>(1, _omitFieldNames ? '' : 'users',
        subBuilder: MutedUser.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMutedUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMutedUsersResponse copyWith(
          void Function(ListMutedUsersResponse) updates) =>
      super.copyWith((message) => updates(message as ListMutedUsersResponse))
          as ListMutedUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMutedUsersResponse() / ListMutedUsersResponse.new instead')
  static ListMutedUsersResponse create() => ListMutedUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMutedUsersResponse._();
  @$core.override
  ListMutedUsersResponse createEmptyInstance() => ListMutedUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMutedUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMutedUsersResponse>(
          ListMutedUsersResponse.$_createMessage);
  static ListMutedUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MutedUser> get users => $_getList(0);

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

class GetPushConfigRequest extends $pb.GeneratedMessage {
  factory GetPushConfigRequest() => GetPushConfigRequest._();

  GetPushConfigRequest._();

  factory GetPushConfigRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPushConfigRequest()..mergeFromBuffer(data, registry);
  factory GetPushConfigRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPushConfigRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPushConfigRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetPushConfigRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPushConfigRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPushConfigRequest copyWith(void Function(GetPushConfigRequest) updates) =>
      super.copyWith((message) => updates(message as GetPushConfigRequest))
          as GetPushConfigRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPushConfigRequest() / GetPushConfigRequest.new instead')
  static GetPushConfigRequest create() => GetPushConfigRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPushConfigRequest._();
  @$core.override
  GetPushConfigRequest createEmptyInstance() => GetPushConfigRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPushConfigRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPushConfigRequest>(
          GetPushConfigRequest.$_createMessage);
  static GetPushConfigRequest? _defaultInstance;
}

class GetPushConfigResponse extends $pb.GeneratedMessage {
  factory GetPushConfigResponse({
    $core.String? vapidPublicKey,
    $core.Iterable<PushChannelKind>? channels,
  }) {
    final result = GetPushConfigResponse._();
    if (vapidPublicKey != null) result.vapidPublicKey = vapidPublicKey;
    if (channels != null) result.channels.addAll(channels);
    return result;
  }

  GetPushConfigResponse._();

  factory GetPushConfigResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPushConfigResponse()..mergeFromBuffer(data, registry);
  factory GetPushConfigResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPushConfigResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPushConfigResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: GetPushConfigResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'vapidPublicKey')
    ..pc<PushChannelKind>(
        2, _omitFieldNames ? '' : 'channels', $pb.PbFieldType.KE,
        valueOf: PushChannelKind.valueOf,
        enumValues: PushChannelKind.values,
        defaultEnumValue: PushChannelKind.PUSH_CHANNEL_KIND_UNSPECIFIED)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPushConfigResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPushConfigResponse copyWith(
          void Function(GetPushConfigResponse) updates) =>
      super.copyWith((message) => updates(message as GetPushConfigResponse))
          as GetPushConfigResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPushConfigResponse() / GetPushConfigResponse.new instead')
  static GetPushConfigResponse create() => GetPushConfigResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPushConfigResponse._();
  @$core.override
  GetPushConfigResponse createEmptyInstance() => GetPushConfigResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPushConfigResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPushConfigResponse>(
          GetPushConfigResponse.$_createMessage);
  static GetPushConfigResponse? _defaultInstance;

  /// VAPID public key (uncompressed P-256 point, base64url) to pass as
  /// `applicationServerKey` to `PushManager.subscribe`.
  @$pb.TagNumber(1)
  $core.String get vapidPublicKey => $_getSZ(0);
  @$pb.TagNumber(1)
  set vapidPublicKey($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVapidPublicKey() => $_has(0);
  @$pb.TagNumber(1)
  void clearVapidPublicKey() => $_clearField(1);

  /// Channels this server can deliver through. Web Push is always available;
  /// FCM and APNs only when the server has credentials for them.
  @$pb.TagNumber(2)
  $pb.PbList<PushChannelKind> get channels => $_getList(1);
}

/// A browser `PushSubscription`.
class WebPushSubscription extends $pb.GeneratedMessage {
  factory WebPushSubscription({
    $core.String? endpoint,
    $core.String? p256dh,
    $core.String? auth,
  }) {
    final result = WebPushSubscription._();
    if (endpoint != null) result.endpoint = endpoint;
    if (p256dh != null) result.p256dh = p256dh;
    if (auth != null) result.auth = auth;
    return result;
  }

  WebPushSubscription._();

  factory WebPushSubscription.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WebPushSubscription()..mergeFromBuffer(data, registry);
  factory WebPushSubscription.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WebPushSubscription()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WebPushSubscription',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: WebPushSubscription.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'endpoint')
    ..aOS(2, _omitFieldNames ? '' : 'p256dh')
    ..aOS(3, _omitFieldNames ? '' : 'auth')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WebPushSubscription clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WebPushSubscription copyWith(void Function(WebPushSubscription) updates) =>
      super.copyWith((message) => updates(message as WebPushSubscription))
          as WebPushSubscription;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use WebPushSubscription() / WebPushSubscription.new instead')
  static WebPushSubscription create() => WebPushSubscription._();
  static $pb.GeneratedMessage $_createMessage() => WebPushSubscription._();
  @$core.override
  WebPushSubscription createEmptyInstance() => WebPushSubscription._();
  @$core.pragma('dart2js:noInline')
  static WebPushSubscription getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WebPushSubscription>(
          WebPushSubscription.$_createMessage);
  static WebPushSubscription? _defaultInstance;

  /// `PushSubscription.endpoint`.
  @$pb.TagNumber(1)
  $core.String get endpoint => $_getSZ(0);
  @$pb.TagNumber(1)
  set endpoint($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEndpoint() => $_has(0);
  @$pb.TagNumber(1)
  void clearEndpoint() => $_clearField(1);

  /// `PushSubscription.getKey("p256dh")`, base64url.
  @$pb.TagNumber(2)
  $core.String get p256dh => $_getSZ(1);
  @$pb.TagNumber(2)
  set p256dh($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasP256dh() => $_has(1);
  @$pb.TagNumber(2)
  void clearP256dh() => $_clearField(2);

  /// `PushSubscription.getKey("auth")`, base64url.
  @$pb.TagNumber(3)
  $core.String get auth => $_getSZ(2);
  @$pb.TagNumber(3)
  set auth($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAuth() => $_has(2);
  @$pb.TagNumber(3)
  void clearAuth() => $_clearField(3);
}

class ApnsToken extends $pb.GeneratedMessage {
  factory ApnsToken({
    $core.String? token,
    $core.bool? sandbox,
  }) {
    final result = ApnsToken._();
    if (token != null) result.token = token;
    if (sandbox != null) result.sandbox = sandbox;
    return result;
  }

  ApnsToken._();

  factory ApnsToken.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApnsToken()..mergeFromBuffer(data, registry);
  factory ApnsToken.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApnsToken()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApnsToken',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ApnsToken.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..aOB(2, _omitFieldNames ? '' : 'sandbox')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApnsToken clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApnsToken copyWith(void Function(ApnsToken) updates) =>
      super.copyWith((message) => updates(message as ApnsToken)) as ApnsToken;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ApnsToken() / ApnsToken.new instead')
  static ApnsToken create() => ApnsToken._();
  static $pb.GeneratedMessage $_createMessage() => ApnsToken._();
  @$core.override
  ApnsToken createEmptyInstance() => ApnsToken._();
  @$core.pragma('dart2js:noInline')
  static ApnsToken getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApnsToken>(ApnsToken.$_createMessage);
  static ApnsToken? _defaultInstance;

  /// Device token as hex: 32 bytes today, Apple may make them longer.
  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);

  /// The token comes from a development build (APNs sandbox environment).
  @$pb.TagNumber(2)
  $core.bool get sandbox => $_getBF(1);
  @$pb.TagNumber(2)
  set sandbox($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSandbox() => $_has(1);
  @$pb.TagNumber(2)
  void clearSandbox() => $_clearField(2);
}

enum RegisterDeviceRequest_Token { webPush, fcmToken, apns, apnsVoip, notSet }

class RegisterDeviceRequest extends $pb.GeneratedMessage {
  factory RegisterDeviceRequest({
    WebPushSubscription? webPush,
    $core.String? fcmToken,
    ApnsToken? apns,
    $0.Platform? platform,
    $core.String? locale,
    $core.String? deviceName,
    ApnsToken? apnsVoip,
  }) {
    final result = RegisterDeviceRequest._();
    if (webPush != null) result.webPush = webPush;
    if (fcmToken != null) result.fcmToken = fcmToken;
    if (apns != null) result.apns = apns;
    if (platform != null) result.platform = platform;
    if (locale != null) result.locale = locale;
    if (deviceName != null) result.deviceName = deviceName;
    if (apnsVoip != null) result.apnsVoip = apnsVoip;
    return result;
  }

  RegisterDeviceRequest._();

  factory RegisterDeviceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegisterDeviceRequest()..mergeFromBuffer(data, registry);
  factory RegisterDeviceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegisterDeviceRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, RegisterDeviceRequest_Token>
      _RegisterDeviceRequest_TokenByTag = {
    1: RegisterDeviceRequest_Token.webPush,
    2: RegisterDeviceRequest_Token.fcmToken,
    3: RegisterDeviceRequest_Token.apns,
    7: RegisterDeviceRequest_Token.apnsVoip,
    0: RegisterDeviceRequest_Token.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RegisterDeviceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: RegisterDeviceRequest.$_createMessage)
    ..oo(0, [1, 2, 3, 7])
    ..aOM<WebPushSubscription>(1, _omitFieldNames ? '' : 'webPush',
        subBuilder: WebPushSubscription.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'fcmToken')
    ..aOM<ApnsToken>(3, _omitFieldNames ? '' : 'apns',
        subBuilder: ApnsToken.$_createMessage)
    ..aE<$0.Platform>(4, _omitFieldNames ? '' : 'platform',
        enumValues: $0.Platform.values)
    ..aOS(5, _omitFieldNames ? '' : 'locale')
    ..aOS(6, _omitFieldNames ? '' : 'deviceName')
    ..aOM<ApnsToken>(7, _omitFieldNames ? '' : 'apnsVoip',
        subBuilder: ApnsToken.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegisterDeviceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegisterDeviceRequest copyWith(
          void Function(RegisterDeviceRequest) updates) =>
      super.copyWith((message) => updates(message as RegisterDeviceRequest))
          as RegisterDeviceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RegisterDeviceRequest() / RegisterDeviceRequest.new instead')
  static RegisterDeviceRequest create() => RegisterDeviceRequest._();
  static $pb.GeneratedMessage $_createMessage() => RegisterDeviceRequest._();
  @$core.override
  RegisterDeviceRequest createEmptyInstance() => RegisterDeviceRequest._();
  @$core.pragma('dart2js:noInline')
  static RegisterDeviceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RegisterDeviceRequest>(
          RegisterDeviceRequest.$_createMessage);
  static RegisterDeviceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(7)
  RegisterDeviceRequest_Token whichToken() =>
      _RegisterDeviceRequest_TokenByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(7)
  void clearToken() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  WebPushSubscription get webPush => $_getN(0);
  @$pb.TagNumber(1)
  set webPush(WebPushSubscription value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWebPush() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebPush() => $_clearField(1);
  @$pb.TagNumber(1)
  WebPushSubscription ensureWebPush() => $_ensure(0);

  /// Firebase Cloud Messaging registration token.
  @$pb.TagNumber(2)
  $core.String get fcmToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set fcmToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFcmToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearFcmToken() => $_clearField(2);

  @$pb.TagNumber(3)
  ApnsToken get apns => $_getN(2);
  @$pb.TagNumber(3)
  set apns(ApnsToken value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasApns() => $_has(2);
  @$pb.TagNumber(3)
  void clearApns() => $_clearField(3);
  @$pb.TagNumber(3)
  ApnsToken ensureApns() => $_ensure(2);

  @$pb.TagNumber(4)
  $0.Platform get platform => $_getN(3);
  @$pb.TagNumber(4)
  set platform($0.Platform value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPlatform() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlatform() => $_clearField(4);

  /// BCP 47 language of the device; its notifications are written in it.
  /// Empty = the account's language.
  @$pb.TagNumber(5)
  $core.String get locale => $_getSZ(4);
  @$pb.TagNumber(5)
  set locale($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLocale() => $_has(4);
  @$pb.TagNumber(5)
  void clearLocale() => $_clearField(5);

  /// Shown in the device list, e.g. "Pixel 10" or "Chrome on macOS".
  /// Empty = the name of the session's device.
  @$pb.TagNumber(6)
  $core.String get deviceName => $_getSZ(5);
  @$pb.TagNumber(6)
  set deviceName($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDeviceName() => $_has(5);
  @$pb.TagNumber(6)
  void clearDeviceName() => $_clearField(6);

  /// PushKit's VoIP token: ringing calls come to it instead of `apns`
  /// (registered next to it, by the same session), and nothing else does.
  /// The app must report every VoIP push to CallKit as an incoming call.
  @$pb.TagNumber(7)
  ApnsToken get apnsVoip => $_getN(6);
  @$pb.TagNumber(7)
  set apnsVoip(ApnsToken value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasApnsVoip() => $_has(6);
  @$pb.TagNumber(7)
  void clearApnsVoip() => $_clearField(7);
  @$pb.TagNumber(7)
  ApnsToken ensureApnsVoip() => $_ensure(6);
}

class RegisterDeviceResponse extends $pb.GeneratedMessage {
  factory RegisterDeviceResponse({
    PushDevice? device,
  }) {
    final result = RegisterDeviceResponse._();
    if (device != null) result.device = device;
    return result;
  }

  RegisterDeviceResponse._();

  factory RegisterDeviceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegisterDeviceResponse()..mergeFromBuffer(data, registry);
  factory RegisterDeviceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegisterDeviceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RegisterDeviceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: RegisterDeviceResponse.$_createMessage)
    ..aOM<PushDevice>(1, _omitFieldNames ? '' : 'device',
        subBuilder: PushDevice.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegisterDeviceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegisterDeviceResponse copyWith(
          void Function(RegisterDeviceResponse) updates) =>
      super.copyWith((message) => updates(message as RegisterDeviceResponse))
          as RegisterDeviceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RegisterDeviceResponse() / RegisterDeviceResponse.new instead')
  static RegisterDeviceResponse create() => RegisterDeviceResponse._();
  static $pb.GeneratedMessage $_createMessage() => RegisterDeviceResponse._();
  @$core.override
  RegisterDeviceResponse createEmptyInstance() => RegisterDeviceResponse._();
  @$core.pragma('dart2js:noInline')
  static RegisterDeviceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RegisterDeviceResponse>(
          RegisterDeviceResponse.$_createMessage);
  static RegisterDeviceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PushDevice get device => $_getN(0);
  @$pb.TagNumber(1)
  set device(PushDevice value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDevice() => $_has(0);
  @$pb.TagNumber(1)
  void clearDevice() => $_clearField(1);
  @$pb.TagNumber(1)
  PushDevice ensureDevice() => $_ensure(0);
}

/// A push registration. Tokens are never returned.
class PushDevice extends $pb.GeneratedMessage {
  factory PushDevice({
    $core.String? id,
    PushChannelKind? channel,
    $0.Platform? platform,
    $core.String? locale,
    $core.String? deviceName,
    $core.bool? current,
    $1.Timestamp? createdAt,
    $1.Timestamp? lastDeliveredAt,
  }) {
    final result = PushDevice._();
    if (id != null) result.id = id;
    if (channel != null) result.channel = channel;
    if (platform != null) result.platform = platform;
    if (locale != null) result.locale = locale;
    if (deviceName != null) result.deviceName = deviceName;
    if (current != null) result.current = current;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastDeliveredAt != null) result.lastDeliveredAt = lastDeliveredAt;
    return result;
  }

  PushDevice._();

  factory PushDevice.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PushDevice()..mergeFromBuffer(data, registry);
  factory PushDevice.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PushDevice()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PushDevice',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: PushDevice.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<PushChannelKind>(2, _omitFieldNames ? '' : 'channel',
        enumValues: PushChannelKind.values)
    ..aE<$0.Platform>(3, _omitFieldNames ? '' : 'platform',
        enumValues: $0.Platform.values)
    ..aOS(4, _omitFieldNames ? '' : 'locale')
    ..aOS(5, _omitFieldNames ? '' : 'deviceName')
    ..aOB(6, _omitFieldNames ? '' : 'current')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'lastDeliveredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PushDevice clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PushDevice copyWith(void Function(PushDevice) updates) =>
      super.copyWith((message) => updates(message as PushDevice)) as PushDevice;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PushDevice() / PushDevice.new instead')
  static PushDevice create() => PushDevice._();
  static $pb.GeneratedMessage $_createMessage() => PushDevice._();
  @$core.override
  PushDevice createEmptyInstance() => PushDevice._();
  @$core.pragma('dart2js:noInline')
  static PushDevice getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PushDevice>(PushDevice.$_createMessage);
  static PushDevice? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  PushChannelKind get channel => $_getN(1);
  @$pb.TagNumber(2)
  set channel(PushChannelKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasChannel() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannel() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Platform get platform => $_getN(2);
  @$pb.TagNumber(3)
  set platform($0.Platform value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPlatform() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlatform() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get locale => $_getSZ(3);
  @$pb.TagNumber(4)
  set locale($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLocale() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocale() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get deviceName => $_getSZ(4);
  @$pb.TagNumber(5)
  set deviceName($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDeviceName() => $_has(4);
  @$pb.TagNumber(5)
  void clearDeviceName() => $_clearField(5);

  /// Registered by the session making the call.
  @$pb.TagNumber(6)
  $core.bool get current => $_getBF(5);
  @$pb.TagNumber(6)
  set current($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCurrent() => $_has(5);
  @$pb.TagNumber(6)
  void clearCurrent() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureCreatedAt() => $_ensure(6);

  /// Last time a push service accepted a notification for this device.
  @$pb.TagNumber(8)
  $1.Timestamp get lastDeliveredAt => $_getN(7);
  @$pb.TagNumber(8)
  set lastDeliveredAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasLastDeliveredAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearLastDeliveredAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureLastDeliveredAt() => $_ensure(7);
}

class UnregisterDeviceRequest extends $pb.GeneratedMessage {
  factory UnregisterDeviceRequest({
    $core.String? deviceId,
  }) {
    final result = UnregisterDeviceRequest._();
    if (deviceId != null) result.deviceId = deviceId;
    return result;
  }

  UnregisterDeviceRequest._();

  factory UnregisterDeviceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnregisterDeviceRequest()..mergeFromBuffer(data, registry);
  factory UnregisterDeviceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnregisterDeviceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnregisterDeviceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UnregisterDeviceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'deviceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnregisterDeviceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnregisterDeviceRequest copyWith(
          void Function(UnregisterDeviceRequest) updates) =>
      super.copyWith((message) => updates(message as UnregisterDeviceRequest))
          as UnregisterDeviceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnregisterDeviceRequest() / UnregisterDeviceRequest.new instead')
  static UnregisterDeviceRequest create() => UnregisterDeviceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnregisterDeviceRequest._();
  @$core.override
  UnregisterDeviceRequest createEmptyInstance() => UnregisterDeviceRequest._();
  @$core.pragma('dart2js:noInline')
  static UnregisterDeviceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnregisterDeviceRequest>(
          UnregisterDeviceRequest.$_createMessage);
  static UnregisterDeviceRequest? _defaultInstance;

  /// Empty = every registration of the calling session.
  @$pb.TagNumber(1)
  $core.String get deviceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set deviceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeviceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeviceId() => $_clearField(1);
}

class UnregisterDeviceResponse extends $pb.GeneratedMessage {
  factory UnregisterDeviceResponse() => UnregisterDeviceResponse._();

  UnregisterDeviceResponse._();

  factory UnregisterDeviceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnregisterDeviceResponse()..mergeFromBuffer(data, registry);
  factory UnregisterDeviceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnregisterDeviceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnregisterDeviceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: UnregisterDeviceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnregisterDeviceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnregisterDeviceResponse copyWith(
          void Function(UnregisterDeviceResponse) updates) =>
      super.copyWith((message) => updates(message as UnregisterDeviceResponse))
          as UnregisterDeviceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnregisterDeviceResponse() / UnregisterDeviceResponse.new instead')
  static UnregisterDeviceResponse create() => UnregisterDeviceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnregisterDeviceResponse._();
  @$core.override
  UnregisterDeviceResponse createEmptyInstance() =>
      UnregisterDeviceResponse._();
  @$core.pragma('dart2js:noInline')
  static UnregisterDeviceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnregisterDeviceResponse>(
          UnregisterDeviceResponse.$_createMessage);
  static UnregisterDeviceResponse? _defaultInstance;
}

class ListDevicesRequest extends $pb.GeneratedMessage {
  factory ListDevicesRequest() => ListDevicesRequest._();

  ListDevicesRequest._();

  factory ListDevicesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDevicesRequest()..mergeFromBuffer(data, registry);
  factory ListDevicesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDevicesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDevicesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListDevicesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDevicesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDevicesRequest copyWith(void Function(ListDevicesRequest) updates) =>
      super.copyWith((message) => updates(message as ListDevicesRequest))
          as ListDevicesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListDevicesRequest() / ListDevicesRequest.new instead')
  static ListDevicesRequest create() => ListDevicesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDevicesRequest._();
  @$core.override
  ListDevicesRequest createEmptyInstance() => ListDevicesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDevicesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDevicesRequest>(
          ListDevicesRequest.$_createMessage);
  static ListDevicesRequest? _defaultInstance;
}

class ListDevicesResponse extends $pb.GeneratedMessage {
  factory ListDevicesResponse({
    $core.Iterable<PushDevice>? devices,
  }) {
    final result = ListDevicesResponse._();
    if (devices != null) result.devices.addAll(devices);
    return result;
  }

  ListDevicesResponse._();

  factory ListDevicesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDevicesResponse()..mergeFromBuffer(data, registry);
  factory ListDevicesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDevicesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDevicesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: ListDevicesResponse.$_createMessage)
    ..pPM<PushDevice>(1, _omitFieldNames ? '' : 'devices',
        subBuilder: PushDevice.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDevicesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDevicesResponse copyWith(void Function(ListDevicesResponse) updates) =>
      super.copyWith((message) => updates(message as ListDevicesResponse))
          as ListDevicesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListDevicesResponse() / ListDevicesResponse.new instead')
  static ListDevicesResponse create() => ListDevicesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDevicesResponse._();
  @$core.override
  ListDevicesResponse createEmptyInstance() => ListDevicesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDevicesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDevicesResponse>(
          ListDevicesResponse.$_createMessage);
  static ListDevicesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PushDevice> get devices => $_getList(0);
}

class SendTestPushRequest extends $pb.GeneratedMessage {
  factory SendTestPushRequest() => SendTestPushRequest._();

  SendTestPushRequest._();

  factory SendTestPushRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestPushRequest()..mergeFromBuffer(data, registry);
  factory SendTestPushRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestPushRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendTestPushRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: SendTestPushRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestPushRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestPushRequest copyWith(void Function(SendTestPushRequest) updates) =>
      super.copyWith((message) => updates(message as SendTestPushRequest))
          as SendTestPushRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SendTestPushRequest() / SendTestPushRequest.new instead')
  static SendTestPushRequest create() => SendTestPushRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendTestPushRequest._();
  @$core.override
  SendTestPushRequest createEmptyInstance() => SendTestPushRequest._();
  @$core.pragma('dart2js:noInline')
  static SendTestPushRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendTestPushRequest>(
          SendTestPushRequest.$_createMessage);
  static SendTestPushRequest? _defaultInstance;
}

class SendTestPushResponse extends $pb.GeneratedMessage {
  factory SendTestPushResponse({
    $core.int? deviceCount,
  }) {
    final result = SendTestPushResponse._();
    if (deviceCount != null) result.deviceCount = deviceCount;
    return result;
  }

  SendTestPushResponse._();

  factory SendTestPushResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestPushResponse()..mergeFromBuffer(data, registry);
  factory SendTestPushResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendTestPushResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendTestPushResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: SendTestPushResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deviceCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestPushResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendTestPushResponse copyWith(void Function(SendTestPushResponse) updates) =>
      super.copyWith((message) => updates(message as SendTestPushResponse))
          as SendTestPushResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendTestPushResponse() / SendTestPushResponse.new instead')
  static SendTestPushResponse create() => SendTestPushResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendTestPushResponse._();
  @$core.override
  SendTestPushResponse createEmptyInstance() => SendTestPushResponse._();
  @$core.pragma('dart2js:noInline')
  static SendTestPushResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendTestPushResponse>(
          SendTestPushResponse.$_createMessage);
  static SendTestPushResponse? _defaultInstance;

  /// Devices the test notification was queued for.
  @$pb.TagNumber(1)
  $core.int get deviceCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deviceCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeviceCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeviceCount() => $_clearField(1);
}

enum NotifyEvent_Event { received, read, removed, notSet }

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event) to
/// every connection of the user.
class NotifyEvent extends $pb.GeneratedMessage {
  factory NotifyEvent({
    NotificationReceived? received,
    NotificationsRead? read,
    NotificationsRemoved? removed,
  }) {
    final result = NotifyEvent._();
    if (received != null) result.received = received;
    if (read != null) result.read = read;
    if (removed != null) result.removed = removed;
    return result;
  }

  NotifyEvent._();

  factory NotifyEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotifyEvent()..mergeFromBuffer(data, registry);
  factory NotifyEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotifyEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, NotifyEvent_Event> _NotifyEvent_EventByTag =
      {
    1: NotifyEvent_Event.received,
    2: NotifyEvent_Event.read,
    3: NotifyEvent_Event.removed,
    0: NotifyEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotifyEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: NotifyEvent.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOM<NotificationReceived>(1, _omitFieldNames ? '' : 'received',
        subBuilder: NotificationReceived.$_createMessage)
    ..aOM<NotificationsRead>(2, _omitFieldNames ? '' : 'read',
        subBuilder: NotificationsRead.$_createMessage)
    ..aOM<NotificationsRemoved>(3, _omitFieldNames ? '' : 'removed',
        subBuilder: NotificationsRemoved.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotifyEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotifyEvent copyWith(void Function(NotifyEvent) updates) =>
      super.copyWith((message) => updates(message as NotifyEvent))
          as NotifyEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NotifyEvent() / NotifyEvent.new instead')
  static NotifyEvent create() => NotifyEvent._();
  static $pb.GeneratedMessage $_createMessage() => NotifyEvent._();
  @$core.override
  NotifyEvent createEmptyInstance() => NotifyEvent._();
  @$core.pragma('dart2js:noInline')
  static NotifyEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NotifyEvent>(
          NotifyEvent.$_createMessage);
  static NotifyEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  NotifyEvent_Event whichEvent() => _NotifyEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearEvent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  NotificationReceived get received => $_getN(0);
  @$pb.TagNumber(1)
  set received(NotificationReceived value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReceived() => $_has(0);
  @$pb.TagNumber(1)
  void clearReceived() => $_clearField(1);
  @$pb.TagNumber(1)
  NotificationReceived ensureReceived() => $_ensure(0);

  @$pb.TagNumber(2)
  NotificationsRead get read => $_getN(1);
  @$pb.TagNumber(2)
  set read(NotificationsRead value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRead() => $_has(1);
  @$pb.TagNumber(2)
  void clearRead() => $_clearField(2);
  @$pb.TagNumber(2)
  NotificationsRead ensureRead() => $_ensure(1);

  @$pb.TagNumber(3)
  NotificationsRemoved get removed => $_getN(2);
  @$pb.TagNumber(3)
  set removed(NotificationsRemoved value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRemoved() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemoved() => $_clearField(3);
  @$pb.TagNumber(3)
  NotificationsRemoved ensureRemoved() => $_ensure(2);
}

/// A notification arrived, or an existing grouped entry was replaced by a
/// newer event (same `id`: move it to the top).
class NotificationReceived extends $pb.GeneratedMessage {
  factory NotificationReceived({
    Notification? notification,
    UnreadCount? unread,
  }) {
    final result = NotificationReceived._();
    if (notification != null) result.notification = notification;
    if (unread != null) result.unread = unread;
    return result;
  }

  NotificationReceived._();

  factory NotificationReceived.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationReceived()..mergeFromBuffer(data, registry);
  factory NotificationReceived.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationReceived()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotificationReceived',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: NotificationReceived.$_createMessage)
    ..aOM<Notification>(1, _omitFieldNames ? '' : 'notification',
        subBuilder: Notification.$_createMessage)
    ..aOM<UnreadCount>(2, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationReceived clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationReceived copyWith(void Function(NotificationReceived) updates) =>
      super.copyWith((message) => updates(message as NotificationReceived))
          as NotificationReceived;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use NotificationReceived() / NotificationReceived.new instead')
  static NotificationReceived create() => NotificationReceived._();
  static $pb.GeneratedMessage $_createMessage() => NotificationReceived._();
  @$core.override
  NotificationReceived createEmptyInstance() => NotificationReceived._();
  @$core.pragma('dart2js:noInline')
  static NotificationReceived getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NotificationReceived>(
          NotificationReceived.$_createMessage);
  static NotificationReceived? _defaultInstance;

  @$pb.TagNumber(1)
  Notification get notification => $_getN(0);
  @$pb.TagNumber(1)
  set notification(Notification value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNotification() => $_has(0);
  @$pb.TagNumber(1)
  void clearNotification() => $_clearField(1);
  @$pb.TagNumber(1)
  Notification ensureNotification() => $_ensure(0);

  @$pb.TagNumber(2)
  UnreadCount get unread => $_getN(1);
  @$pb.TagNumber(2)
  set unread(UnreadCount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUnread() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnread() => $_clearField(2);
  @$pb.TagNumber(2)
  UnreadCount ensureUnread() => $_ensure(1);
}

/// Entries were marked read, possibly on another device.
class NotificationsRead extends $pb.GeneratedMessage {
  factory NotificationsRead({
    $core.Iterable<$core.String>? notificationIds,
    $core.bool? bulk,
    UnreadCount? unread,
  }) {
    final result = NotificationsRead._();
    if (notificationIds != null) result.notificationIds.addAll(notificationIds);
    if (bulk != null) result.bulk = bulk;
    if (unread != null) result.unread = unread;
    return result;
  }

  NotificationsRead._();

  factory NotificationsRead.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationsRead()..mergeFromBuffer(data, registry);
  factory NotificationsRead.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationsRead()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotificationsRead',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: NotificationsRead.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'notificationIds')
    ..aOB(2, _omitFieldNames ? '' : 'bulk')
    ..aOM<UnreadCount>(3, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationsRead clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationsRead copyWith(void Function(NotificationsRead) updates) =>
      super.copyWith((message) => updates(message as NotificationsRead))
          as NotificationsRead;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NotificationsRead() / NotificationsRead.new instead')
  static NotificationsRead create() => NotificationsRead._();
  static $pb.GeneratedMessage $_createMessage() => NotificationsRead._();
  @$core.override
  NotificationsRead createEmptyInstance() => NotificationsRead._();
  @$core.pragma('dart2js:noInline')
  static NotificationsRead getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NotificationsRead>(
          NotificationsRead.$_createMessage);
  static NotificationsRead? _defaultInstance;

  /// The entries that became read. Empty when `bulk` is set.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get notificationIds => $_getList(0);

  /// More entries changed than fit in this event; refetch the inbox.
  @$pb.TagNumber(2)
  $core.bool get bulk => $_getBF(1);
  @$pb.TagNumber(2)
  set bulk($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBulk() => $_has(1);
  @$pb.TagNumber(2)
  void clearBulk() => $_clearField(2);

  @$pb.TagNumber(3)
  UnreadCount get unread => $_getN(2);
  @$pb.TagNumber(3)
  set unread(UnreadCount value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);
  @$pb.TagNumber(3)
  UnreadCount ensureUnread() => $_ensure(2);
}

/// Entries were deleted, possibly on another device.
class NotificationsRemoved extends $pb.GeneratedMessage {
  factory NotificationsRemoved({
    $core.Iterable<$core.String>? notificationIds,
    $core.bool? bulk,
    UnreadCount? unread,
  }) {
    final result = NotificationsRemoved._();
    if (notificationIds != null) result.notificationIds.addAll(notificationIds);
    if (bulk != null) result.bulk = bulk;
    if (unread != null) result.unread = unread;
    return result;
  }

  NotificationsRemoved._();

  factory NotificationsRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationsRemoved()..mergeFromBuffer(data, registry);
  factory NotificationsRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NotificationsRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NotificationsRemoved',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.notify.v1'),
      createEmptyInstance: NotificationsRemoved.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'notificationIds')
    ..aOB(2, _omitFieldNames ? '' : 'bulk')
    ..aOM<UnreadCount>(3, _omitFieldNames ? '' : 'unread',
        subBuilder: UnreadCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationsRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NotificationsRemoved copyWith(void Function(NotificationsRemoved) updates) =>
      super.copyWith((message) => updates(message as NotificationsRemoved))
          as NotificationsRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use NotificationsRemoved() / NotificationsRemoved.new instead')
  static NotificationsRemoved create() => NotificationsRemoved._();
  static $pb.GeneratedMessage $_createMessage() => NotificationsRemoved._();
  @$core.override
  NotificationsRemoved createEmptyInstance() => NotificationsRemoved._();
  @$core.pragma('dart2js:noInline')
  static NotificationsRemoved getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NotificationsRemoved>(
          NotificationsRemoved.$_createMessage);
  static NotificationsRemoved? _defaultInstance;

  /// The removed entries. Empty when `bulk` is set.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get notificationIds => $_getList(0);

  /// More entries were removed than fit in this event; refetch the inbox.
  @$pb.TagNumber(2)
  $core.bool get bulk => $_getBF(1);
  @$pb.TagNumber(2)
  set bulk($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBulk() => $_has(1);
  @$pb.TagNumber(2)
  void clearBulk() => $_clearField(2);

  @$pb.TagNumber(3)
  UnreadCount get unread => $_getN(2);
  @$pb.TagNumber(3)
  set unread(UnreadCount value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);
  @$pb.TagNumber(3)
  UnreadCount ensureUnread() => $_ensure(2);
}

/// The signed-in user's notification inbox. Old entries are removed
/// automatically after the server's retention period.
class InboxServiceApi {
  final $pb.RpcClient _client;

  InboxServiceApi(this._client);

  /// Newest first. Errors: CATEGORY_UNKNOWN.
  $async.Future<ListNotificationsResponse> listNotifications(
          $pb.ClientContext? ctx, ListNotificationsRequest request) =>
      _client.invoke<ListNotificationsResponse>(ctx, 'InboxService',
          'ListNotifications', request, ListNotificationsResponse());

  /// Unread entries in total and per category (the app badge).
  $async.Future<GetUnreadCountResponse> getUnreadCount(
          $pb.ClientContext? ctx, GetUnreadCountRequest request) =>
      _client.invoke<GetUnreadCountResponse>(ctx, 'InboxService',
          'GetUnreadCount', request, GetUnreadCountResponse());

  /// Marks entries as read: specific ones, everything up to an entry, or all.
  /// Other devices of the user learn about it through `NotifyEvent.read`.
  /// Errors: TARGET_REQUIRED (no target, or `all` set to false),
  /// CATEGORY_UNKNOWN, NOTIFICATION_NOT_FOUND (the `up_to_id` entry is not in
  /// the caller's inbox).
  $async.Future<MarkReadResponse> markRead(
          $pb.ClientContext? ctx, MarkReadRequest request) =>
      _client.invoke<MarkReadResponse>(
          ctx, 'InboxService', 'MarkRead', request, MarkReadResponse());

  /// Removes specific entries. IDs that are not in the caller's inbox are
  /// ignored.
  $async.Future<DeleteNotificationsResponse> deleteNotifications(
          $pb.ClientContext? ctx, DeleteNotificationsRequest request) =>
      _client.invoke<DeleteNotificationsResponse>(ctx, 'InboxService',
          'DeleteNotifications', request, DeleteNotificationsResponse());

  /// Empties the inbox, optionally only one category and/or only read entries.
  /// Errors: CATEGORY_UNKNOWN.
  $async.Future<ClearNotificationsResponse> clearNotifications(
          $pb.ClientContext? ctx, ClearNotificationsRequest request) =>
      _client.invoke<ClearNotificationsResponse>(ctx, 'InboxService',
          'ClearNotifications', request, ClearNotificationsResponse());
}

/// What the signed-in user wants to be notified about, and when. Everything is
/// on by default.
class PreferencesServiceApi {
  final $pb.RpcClient _client;

  PreferencesServiceApi(this._client);

  /// The caller's preferences, with the defaults for what they never changed.
  $async.Future<GetPreferencesResponse> getPreferences(
          $pb.ClientContext? ctx, GetPreferencesRequest request) =>
      _client.invoke<GetPreferencesResponse>(ctx, 'PreferencesService',
          'GetPreferences', request, GetPreferencesResponse());

  /// Changes category toggles, quiet hours and/or what pushes show; anything
  /// not mentioned keeps its value. Errors: CATEGORY_UNKNOWN, CATEGORY_LOCKED
  /// (the inbox toggle of that category cannot be turned off).
  $async.Future<UpdatePreferencesResponse> updatePreferences(
          $pb.ClientContext? ctx, UpdatePreferencesRequest request) =>
      _client.invoke<UpdatePreferencesResponse>(ctx, 'PreferencesService',
          'UpdatePreferences', request, UpdatePreferencesResponse());

  /// Stops push notifications for a while or until `ResumePush`. The inbox
  /// keeps recording, and urgent notifications (incoming calls, SOS) are
  /// still pushed.
  $async.Future<PausePushResponse> pausePush(
          $pb.ClientContext? ctx, PausePushRequest request) =>
      _client.invoke<PausePushResponse>(
          ctx, 'PreferencesService', 'PausePush', request, PausePushResponse());

  /// Ends a push pause early.
  $async.Future<ResumePushResponse> resumePush(
          $pb.ClientContext? ctx, ResumePushRequest request) =>
      _client.invoke<ResumePushResponse>(ctx, 'PreferencesService',
          'ResumePush', request, ResumePushResponse());

  /// Stops notifications caused by one person: nothing they do reaches the
  /// caller's inbox or devices, urgent notifications included. Muting a
  /// friend in the friends list
  /// (`SocialService.UpdateFriendPrefs`) has the same effect and shows up
  /// here. Idempotent. Errors: CANNOT_MUTE_SELF, USER_NOT_FOUND, RATE_LIMITED.
  $async.Future<MuteUserResponse> muteUser(
          $pb.ClientContext? ctx, MuteUserRequest request) =>
      _client.invoke<MuteUserResponse>(
          ctx, 'PreferencesService', 'MuteUser', request, MuteUserResponse());

  /// Idempotent. Errors: RATE_LIMITED (shared with MuteUser).
  $async.Future<UnmuteUserResponse> unmuteUser(
          $pb.ClientContext? ctx, UnmuteUserRequest request) =>
      _client.invoke<UnmuteUserResponse>(ctx, 'PreferencesService',
          'UnmuteUser', request, UnmuteUserResponse());

  /// Most recently muted first.
  $async.Future<ListMutedUsersResponse> listMutedUsers(
          $pb.ClientContext? ctx, ListMutedUsersRequest request) =>
      _client.invoke<ListMutedUsersResponse>(ctx, 'PreferencesService',
          'ListMutedUsers', request, ListMutedUsersResponse());
}

/// Where push notifications go. A registration belongs to the session that
/// made it and disappears when that session signs out or is revoked.
class PushServiceApi {
  final $pb.RpcClient _client;

  PushServiceApi(this._client);

  /// Public: which push channels this server offers and the key browsers
  /// subscribe with.
  $async.Future<GetPushConfigResponse> getPushConfig(
          $pb.ClientContext? ctx, GetPushConfigRequest request) =>
      _client.invoke<GetPushConfigResponse>(ctx, 'PushService', 'GetPushConfig',
          request, GetPushConfigResponse());

  /// Registers (or refreshes) the push token of the calling session. A session
  /// holds one registration per channel; registering again replaces it, and a
  /// token that was registered by another session moves to this one.
  /// Errors: TOKEN_REQUIRED, PUSH_CHANNEL_UNAVAILABLE (FCM/APNs credentials
  /// are not configured), ENDPOINT_INVALID, ENDPOINT_NOT_ALLOWED (not a known
  /// push service), SUBSCRIPTION_KEYS_INVALID, LOCALE_INVALID, SESSION_REVOKED
  /// (the calling session has ended), RATE_LIMITED.
  $async.Future<RegisterDeviceResponse> registerDevice(
          $pb.ClientContext? ctx, RegisterDeviceRequest request) =>
      _client.invoke<RegisterDeviceResponse>(ctx, 'PushService',
          'RegisterDevice', request, RegisterDeviceResponse());

  /// Removes one registration of the caller, or every registration of the
  /// calling session when `device_id` is empty (call it before signing out).
  /// Errors: DEVICE_NOT_FOUND.
  $async.Future<UnregisterDeviceResponse> unregisterDevice(
          $pb.ClientContext? ctx, UnregisterDeviceRequest request) =>
      _client.invoke<UnregisterDeviceResponse>(ctx, 'PushService',
          'UnregisterDevice', request, UnregisterDeviceResponse());

  /// The caller's registrations across all of their sessions.
  $async.Future<ListDevicesResponse> listDevices(
          $pb.ClientContext? ctx, ListDevicesRequest request) =>
      _client.invoke<ListDevicesResponse>(
          ctx, 'PushService', 'ListDevices', request, ListDevicesResponse());

  /// Sends a test notification to the caller's devices, ignoring quiet hours,
  /// the push pause and category toggles; it leaves no inbox entry.
  /// Errors: NO_PUSH_DEVICES, RATE_LIMITED.
  $async.Future<SendTestPushResponse> sendTestPush(
          $pb.ClientContext? ctx, SendTestPushRequest request) =>
      _client.invoke<SendTestPushResponse>(
          ctx, 'PushService', 'SendTestPush', request, SendTestPushResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
