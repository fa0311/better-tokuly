// This is a generated file - do not edit.
//
// Generated from tokuly/feed/v1/feed.proto.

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
import 'feed.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'feed.pbenum.dart';

/// Something a user did.
class Activity extends $pb.GeneratedMessage {
  factory Activity({
    $core.String? id,
    $0.UserSummary? actor,
    $core.String? kind,
    $core.String? kindLabel,
    ActivityAudience? audience,
    $0.SubjectRef? subject,
    $core.Iterable<$0.UserSummary>? withUsers,
    $core.String? summary,
    $core.String? path,
    $core.String? imageUrl,
    $0.LatLng? location,
    $core.String? dataJson,
    $1.Timestamp? occurredAt,
    $core.bool? hiddenFromOthers,
  }) {
    final result = Activity._();
    if (id != null) result.id = id;
    if (actor != null) result.actor = actor;
    if (kind != null) result.kind = kind;
    if (kindLabel != null) result.kindLabel = kindLabel;
    if (audience != null) result.audience = audience;
    if (subject != null) result.subject = subject;
    if (withUsers != null) result.withUsers.addAll(withUsers);
    if (summary != null) result.summary = summary;
    if (path != null) result.path = path;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (location != null) result.location = location;
    if (dataJson != null) result.dataJson = dataJson;
    if (occurredAt != null) result.occurredAt = occurredAt;
    if (hiddenFromOthers != null) result.hiddenFromOthers = hiddenFromOthers;
    return result;
  }

  Activity._();

  factory Activity.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Activity()..mergeFromBuffer(data, registry);
  factory Activity.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Activity()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Activity',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: Activity.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'kind')
    ..aOS(4, _omitFieldNames ? '' : 'kindLabel')
    ..aE<ActivityAudience>(5, _omitFieldNames ? '' : 'audience',
        enumValues: ActivityAudience.values)
    ..aOM<$0.SubjectRef>(6, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..pPM<$0.UserSummary>(7, _omitFieldNames ? '' : 'withUsers',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'summary')
    ..aOS(9, _omitFieldNames ? '' : 'path')
    ..aOS(10, _omitFieldNames ? '' : 'imageUrl')
    ..aOM<$0.LatLng>(11, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(12, _omitFieldNames ? '' : 'dataJson')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'occurredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(14, _omitFieldNames ? '' : 'hiddenFromOthers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Activity clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Activity copyWith(void Function(Activity) updates) =>
      super.copyWith((message) => updates(message as Activity)) as Activity;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Activity() / Activity.new instead')
  static Activity create() => Activity._();
  static $pb.GeneratedMessage $_createMessage() => Activity._();
  @$core.override
  Activity createEmptyInstance() => Activity._();
  @$core.pragma('dart2js:noInline')
  static Activity getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Activity>(Activity.$_createMessage);
  static Activity? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Who did it.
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

  /// Dotted kind chosen by the producing domain, e.g. `social.bumped`.
  @$pb.TagNumber(3)
  $core.String get kind => $_getSZ(2);
  @$pb.TagNumber(3)
  set kind($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// Name of the kind in the caller's language, e.g. "バンプ".
  @$pb.TagNumber(4)
  $core.String get kindLabel => $_getSZ(3);
  @$pb.TagNumber(4)
  set kindLabel($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasKindLabel() => $_has(3);
  @$pb.TagNumber(4)
  void clearKindLabel() => $_clearField(4);

  @$pb.TagNumber(5)
  ActivityAudience get audience => $_getN(4);
  @$pb.TagNumber(5)
  set audience(ActivityAudience value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAudience() => $_has(4);
  @$pb.TagNumber(5)
  void clearAudience() => $_clearField(5);

  /// What it is about, when the producing domain said so. This domain does
  /// not load the subject; clients link to it through `path`.
  @$pb.TagNumber(6)
  $0.SubjectRef get subject => $_getN(5);
  @$pb.TagNumber(6)
  set subject($0.SubjectRef value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSubject() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubject() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.SubjectRef ensureSubject() => $_ensure(5);

  /// Other people involved (e.g. the friend who was bumped). People hidden
  /// from the caller by a block are left out.
  @$pb.TagNumber(7)
  $pb.PbList<$0.UserSummary> get withUsers => $_getList(6);

  /// One-line description in the caller's language, shown as-is by clients
  /// that have no template of their own for `kind`.
  @$pb.TagNumber(8)
  $core.String get summary => $_getSZ(7);
  @$pb.TagNumber(8)
  set summary($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSummary() => $_has(7);
  @$pb.TagNumber(8)
  void clearSummary() => $_clearField(8);

  /// Path in the app to open when tapped, e.g. `/watch/<id>`. May be empty.
  @$pb.TagNumber(9)
  $core.String get path => $_getSZ(8);
  @$pb.TagNumber(9)
  set path($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPath() => $_has(8);
  @$pb.TagNumber(9)
  void clearPath() => $_clearField(9);

  /// Optional preview image.
  @$pb.TagNumber(10)
  $core.String get imageUrl => $_getSZ(9);
  @$pb.TagNumber(10)
  set imageUrl($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasImageUrl() => $_has(9);
  @$pb.TagNumber(10)
  void clearImageUrl() => $_clearField(10);

  /// Where it happened; unset when the entry has no location.
  @$pb.TagNumber(11)
  $0.LatLng get location => $_getN(10);
  @$pb.TagNumber(11)
  set location($0.LatLng value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLocation() => $_has(10);
  @$pb.TagNumber(11)
  void clearLocation() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.LatLng ensureLocation() => $_ensure(10);

  /// Extra structured data from the producing domain as a JSON document;
  /// empty when there is none.
  @$pb.TagNumber(12)
  $core.String get dataJson => $_getSZ(11);
  @$pb.TagNumber(12)
  set dataJson($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasDataJson() => $_has(11);
  @$pb.TagNumber(12)
  void clearDataJson() => $_clearField(12);

  @$pb.TagNumber(13)
  $1.Timestamp get occurredAt => $_getN(12);
  @$pb.TagNumber(13)
  set occurredAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasOccurredAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearOccurredAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureOccurredAt() => $_ensure(12);

  /// Only set in the caller's own log: the caller hid this kind, so nobody
  /// else sees the entry whatever its audience.
  @$pb.TagNumber(14)
  $core.bool get hiddenFromOthers => $_getBF(13);
  @$pb.TagNumber(14)
  set hiddenFromOthers($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasHiddenFromOthers() => $_has(13);
  @$pb.TagNumber(14)
  void clearHiddenFromOthers() => $_clearField(14);
}

/// One card of the friends' feed or the home feed: an entry, plus the older
/// entries of the same kind by the same person that were collapsed into it.
class ActivityCard extends $pb.GeneratedMessage {
  factory ActivityCard({
    ActivityCardType? type,
    Activity? activity,
    $core.int? count,
    $core.Iterable<Activity>? more,
  }) {
    final result = ActivityCard._();
    if (type != null) result.type = type;
    if (activity != null) result.activity = activity;
    if (count != null) result.count = count;
    if (more != null) result.more.addAll(more);
    return result;
  }

  ActivityCard._();

  factory ActivityCard.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityCard()..mergeFromBuffer(data, registry);
  factory ActivityCard.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityCard()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ActivityCard',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ActivityCard.$_createMessage)
    ..aE<ActivityCardType>(1, _omitFieldNames ? '' : 'type',
        enumValues: ActivityCardType.values)
    ..aOM<Activity>(2, _omitFieldNames ? '' : 'activity',
        subBuilder: Activity.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'count')
    ..pPM<Activity>(4, _omitFieldNames ? '' : 'more',
        subBuilder: Activity.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityCard clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityCard copyWith(void Function(ActivityCard) updates) =>
      super.copyWith((message) => updates(message as ActivityCard))
          as ActivityCard;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ActivityCard() / ActivityCard.new instead')
  static ActivityCard create() => ActivityCard._();
  static $pb.GeneratedMessage $_createMessage() => ActivityCard._();
  @$core.override
  ActivityCard createEmptyInstance() => ActivityCard._();
  @$core.pragma('dart2js:noInline')
  static ActivityCard getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ActivityCard>(
          ActivityCard.$_createMessage);
  static ActivityCard? _defaultInstance;

  @$pb.TagNumber(1)
  ActivityCardType get type => $_getN(0);
  @$pb.TagNumber(1)
  set type(ActivityCardType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  /// The newest entry of the burst.
  @$pb.TagNumber(2)
  Activity get activity => $_getN(1);
  @$pb.TagNumber(2)
  set activity(Activity value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasActivity() => $_has(1);
  @$pb.TagNumber(2)
  void clearActivity() => $_clearField(2);
  @$pb.TagNumber(2)
  Activity ensureActivity() => $_ensure(1);

  /// How many entries the card stands for (1 when nothing was collapsed).
  @$pb.TagNumber(3)
  $core.int get count => $_getIZ(2);
  @$pb.TagNumber(3)
  set count($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearCount() => $_clearField(3);

  /// The next few older entries of the burst, newest first (at most 4), for
  /// layouts such as a row of thumbnails.
  @$pb.TagNumber(4)
  $pb.PbList<Activity> get more => $_getList(3);
}

class ListMyActivityRequest extends $pb.GeneratedMessage {
  factory ListMyActivityRequest({
    $core.String? kindPrefix,
    $1.Timestamp? from,
    $1.Timestamp? to,
    $0.PageRequest? page,
  }) {
    final result = ListMyActivityRequest._();
    if (kindPrefix != null) result.kindPrefix = kindPrefix;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (page != null) result.page = page;
    return result;
  }

  ListMyActivityRequest._();

  factory ListMyActivityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyActivityRequest()..mergeFromBuffer(data, registry);
  factory ListMyActivityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyActivityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyActivityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListMyActivityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kindPrefix')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyActivityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyActivityRequest copyWith(
          void Function(ListMyActivityRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyActivityRequest))
          as ListMyActivityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyActivityRequest() / ListMyActivityRequest.new instead')
  static ListMyActivityRequest create() => ListMyActivityRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyActivityRequest._();
  @$core.override
  ListMyActivityRequest createEmptyInstance() => ListMyActivityRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyActivityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyActivityRequest>(
          ListMyActivityRequest.$_createMessage);
  static ListMyActivityRequest? _defaultInstance;

  /// Optional: only kinds matching this prefix (see the file comment).
  @$pb.TagNumber(1)
  $core.String get kindPrefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set kindPrefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKindPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearKindPrefix() => $_clearField(1);

  /// Optional time range: `from` inclusive, `to` exclusive.
  @$pb.TagNumber(2)
  $1.Timestamp get from => $_getN(1);
  @$pb.TagNumber(2)
  set from($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFrom() => $_has(1);
  @$pb.TagNumber(2)
  void clearFrom() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureFrom() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get to => $_getN(2);
  @$pb.TagNumber(3)
  set to($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTo() => $_has(2);
  @$pb.TagNumber(3)
  void clearTo() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureTo() => $_ensure(2);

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

class ListMyActivityResponse extends $pb.GeneratedMessage {
  factory ListMyActivityResponse({
    $core.Iterable<Activity>? activities,
    $0.PageInfo? page,
  }) {
    final result = ListMyActivityResponse._();
    if (activities != null) result.activities.addAll(activities);
    if (page != null) result.page = page;
    return result;
  }

  ListMyActivityResponse._();

  factory ListMyActivityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyActivityResponse()..mergeFromBuffer(data, registry);
  factory ListMyActivityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyActivityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyActivityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListMyActivityResponse.$_createMessage)
    ..pPM<Activity>(1, _omitFieldNames ? '' : 'activities',
        subBuilder: Activity.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyActivityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyActivityResponse copyWith(
          void Function(ListMyActivityResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyActivityResponse))
          as ListMyActivityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyActivityResponse() / ListMyActivityResponse.new instead')
  static ListMyActivityResponse create() => ListMyActivityResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyActivityResponse._();
  @$core.override
  ListMyActivityResponse createEmptyInstance() => ListMyActivityResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyActivityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyActivityResponse>(
          ListMyActivityResponse.$_createMessage);
  static ListMyActivityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Activity> get activities => $_getList(0);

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

class DeleteActivityRequest extends $pb.GeneratedMessage {
  factory DeleteActivityRequest({
    $core.String? activityId,
  }) {
    final result = DeleteActivityRequest._();
    if (activityId != null) result.activityId = activityId;
    return result;
  }

  DeleteActivityRequest._();

  factory DeleteActivityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteActivityRequest()..mergeFromBuffer(data, registry);
  factory DeleteActivityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteActivityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteActivityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: DeleteActivityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'activityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteActivityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteActivityRequest copyWith(
          void Function(DeleteActivityRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteActivityRequest))
          as DeleteActivityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteActivityRequest() / DeleteActivityRequest.new instead')
  static DeleteActivityRequest create() => DeleteActivityRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteActivityRequest._();
  @$core.override
  DeleteActivityRequest createEmptyInstance() => DeleteActivityRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteActivityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteActivityRequest>(
          DeleteActivityRequest.$_createMessage);
  static DeleteActivityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get activityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set activityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasActivityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearActivityId() => $_clearField(1);
}

class DeleteActivityResponse extends $pb.GeneratedMessage {
  factory DeleteActivityResponse() => DeleteActivityResponse._();

  DeleteActivityResponse._();

  factory DeleteActivityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteActivityResponse()..mergeFromBuffer(data, registry);
  factory DeleteActivityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteActivityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteActivityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: DeleteActivityResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteActivityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteActivityResponse copyWith(
          void Function(DeleteActivityResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteActivityResponse))
          as DeleteActivityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteActivityResponse() / DeleteActivityResponse.new instead')
  static DeleteActivityResponse create() => DeleteActivityResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteActivityResponse._();
  @$core.override
  DeleteActivityResponse createEmptyInstance() => DeleteActivityResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteActivityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteActivityResponse>(
          DeleteActivityResponse.$_createMessage);
  static DeleteActivityResponse? _defaultInstance;
}

class ClearActivityRequest extends $pb.GeneratedMessage {
  factory ClearActivityRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.String? kindPrefix,
    $core.bool? everything,
  }) {
    final result = ClearActivityRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (kindPrefix != null) result.kindPrefix = kindPrefix;
    if (everything != null) result.everything = everything;
    return result;
  }

  ClearActivityRequest._();

  factory ClearActivityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearActivityRequest()..mergeFromBuffer(data, registry);
  factory ClearActivityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearActivityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearActivityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ClearActivityRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'kindPrefix')
    ..aOB(4, _omitFieldNames ? '' : 'everything')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearActivityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearActivityRequest copyWith(void Function(ClearActivityRequest) updates) =>
      super.copyWith((message) => updates(message as ClearActivityRequest))
          as ClearActivityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearActivityRequest() / ClearActivityRequest.new instead')
  static ClearActivityRequest create() => ClearActivityRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearActivityRequest._();
  @$core.override
  ClearActivityRequest createEmptyInstance() => ClearActivityRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearActivityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearActivityRequest>(
          ClearActivityRequest.$_createMessage);
  static ClearActivityRequest? _defaultInstance;

  /// `from` inclusive, `to` exclusive. Either may be left unset for an open
  /// end; leaving both unset needs `everything`.
  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);

  /// Optional: only kinds matching this prefix.
  @$pb.TagNumber(3)
  $core.String get kindPrefix => $_getSZ(2);
  @$pb.TagNumber(3)
  set kindPrefix($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasKindPrefix() => $_has(2);
  @$pb.TagNumber(3)
  void clearKindPrefix() => $_clearField(3);

  /// Confirms that the whole log is meant when no range is given.
  @$pb.TagNumber(4)
  $core.bool get everything => $_getBF(3);
  @$pb.TagNumber(4)
  set everything($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEverything() => $_has(3);
  @$pb.TagNumber(4)
  void clearEverything() => $_clearField(4);
}

class ClearActivityResponse extends $pb.GeneratedMessage {
  factory ClearActivityResponse({
    $core.int? deletedCount,
  }) {
    final result = ClearActivityResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    return result;
  }

  ClearActivityResponse._();

  factory ClearActivityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearActivityResponse()..mergeFromBuffer(data, registry);
  factory ClearActivityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearActivityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearActivityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ClearActivityResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearActivityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearActivityResponse copyWith(
          void Function(ClearActivityResponse) updates) =>
      super.copyWith((message) => updates(message as ClearActivityResponse))
          as ClearActivityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearActivityResponse() / ClearActivityResponse.new instead')
  static ClearActivityResponse create() => ClearActivityResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClearActivityResponse._();
  @$core.override
  ClearActivityResponse createEmptyInstance() => ClearActivityResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearActivityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearActivityResponse>(
          ClearActivityResponse.$_createMessage);
  static ClearActivityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);
}

class ListUserActivityRequest extends $pb.GeneratedMessage {
  factory ListUserActivityRequest({
    $core.String? userId,
    $core.String? kindPrefix,
    $0.PageRequest? page,
  }) {
    final result = ListUserActivityRequest._();
    if (userId != null) result.userId = userId;
    if (kindPrefix != null) result.kindPrefix = kindPrefix;
    if (page != null) result.page = page;
    return result;
  }

  ListUserActivityRequest._();

  factory ListUserActivityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserActivityRequest()..mergeFromBuffer(data, registry);
  factory ListUserActivityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserActivityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserActivityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListUserActivityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'kindPrefix')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserActivityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserActivityRequest copyWith(
          void Function(ListUserActivityRequest) updates) =>
      super.copyWith((message) => updates(message as ListUserActivityRequest))
          as ListUserActivityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserActivityRequest() / ListUserActivityRequest.new instead')
  static ListUserActivityRequest create() => ListUserActivityRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListUserActivityRequest._();
  @$core.override
  ListUserActivityRequest createEmptyInstance() => ListUserActivityRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserActivityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserActivityRequest>(
          ListUserActivityRequest.$_createMessage);
  static ListUserActivityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Optional: only kinds matching this prefix.
  @$pb.TagNumber(2)
  $core.String get kindPrefix => $_getSZ(1);
  @$pb.TagNumber(2)
  set kindPrefix($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKindPrefix() => $_has(1);
  @$pb.TagNumber(2)
  void clearKindPrefix() => $_clearField(2);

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

class ListUserActivityResponse extends $pb.GeneratedMessage {
  factory ListUserActivityResponse({
    $core.Iterable<Activity>? activities,
    $0.PageInfo? page,
  }) {
    final result = ListUserActivityResponse._();
    if (activities != null) result.activities.addAll(activities);
    if (page != null) result.page = page;
    return result;
  }

  ListUserActivityResponse._();

  factory ListUserActivityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserActivityResponse()..mergeFromBuffer(data, registry);
  factory ListUserActivityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserActivityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserActivityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListUserActivityResponse.$_createMessage)
    ..pPM<Activity>(1, _omitFieldNames ? '' : 'activities',
        subBuilder: Activity.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserActivityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserActivityResponse copyWith(
          void Function(ListUserActivityResponse) updates) =>
      super.copyWith((message) => updates(message as ListUserActivityResponse))
          as ListUserActivityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserActivityResponse() / ListUserActivityResponse.new instead')
  static ListUserActivityResponse create() => ListUserActivityResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListUserActivityResponse._();
  @$core.override
  ListUserActivityResponse createEmptyInstance() =>
      ListUserActivityResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserActivityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserActivityResponse>(
          ListUserActivityResponse.$_createMessage);
  static ListUserActivityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Activity> get activities => $_getList(0);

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

class ListFriendsActivityRequest extends $pb.GeneratedMessage {
  factory ListFriendsActivityRequest({
    $core.String? kindPrefix,
    $0.PageRequest? page,
  }) {
    final result = ListFriendsActivityRequest._();
    if (kindPrefix != null) result.kindPrefix = kindPrefix;
    if (page != null) result.page = page;
    return result;
  }

  ListFriendsActivityRequest._();

  factory ListFriendsActivityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsActivityRequest()..mergeFromBuffer(data, registry);
  factory ListFriendsActivityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsActivityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsActivityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListFriendsActivityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kindPrefix')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsActivityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsActivityRequest copyWith(
          void Function(ListFriendsActivityRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendsActivityRequest))
          as ListFriendsActivityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsActivityRequest() / ListFriendsActivityRequest.new instead')
  static ListFriendsActivityRequest create() => ListFriendsActivityRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsActivityRequest._();
  @$core.override
  ListFriendsActivityRequest createEmptyInstance() =>
      ListFriendsActivityRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsActivityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsActivityRequest>(
          ListFriendsActivityRequest.$_createMessage);
  static ListFriendsActivityRequest? _defaultInstance;

  /// Optional: only kinds matching this prefix.
  @$pb.TagNumber(1)
  $core.String get kindPrefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set kindPrefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKindPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearKindPrefix() => $_clearField(1);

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

class ListFriendsActivityResponse extends $pb.GeneratedMessage {
  factory ListFriendsActivityResponse({
    $core.Iterable<ActivityCard>? cards,
    $0.PageInfo? page,
  }) {
    final result = ListFriendsActivityResponse._();
    if (cards != null) result.cards.addAll(cards);
    if (page != null) result.page = page;
    return result;
  }

  ListFriendsActivityResponse._();

  factory ListFriendsActivityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsActivityResponse()..mergeFromBuffer(data, registry);
  factory ListFriendsActivityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsActivityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsActivityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListFriendsActivityResponse.$_createMessage)
    ..pPM<ActivityCard>(1, _omitFieldNames ? '' : 'cards',
        subBuilder: ActivityCard.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsActivityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsActivityResponse copyWith(
          void Function(ListFriendsActivityResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendsActivityResponse))
          as ListFriendsActivityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsActivityResponse() / ListFriendsActivityResponse.new instead')
  static ListFriendsActivityResponse create() =>
      ListFriendsActivityResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsActivityResponse._();
  @$core.override
  ListFriendsActivityResponse createEmptyInstance() =>
      ListFriendsActivityResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsActivityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsActivityResponse>(
          ListFriendsActivityResponse.$_createMessage);
  static ListFriendsActivityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ActivityCard> get cards => $_getList(0);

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

/// Whether one kind of the caller's activity is shown to other people.
class ActivityKindPreference extends $pb.GeneratedMessage {
  factory ActivityKindPreference({
    $core.String? kind,
    $core.String? label,
    $core.bool? visibleToOthers,
    $core.int? entryCount,
  }) {
    final result = ActivityKindPreference._();
    if (kind != null) result.kind = kind;
    if (label != null) result.label = label;
    if (visibleToOthers != null) result.visibleToOthers = visibleToOthers;
    if (entryCount != null) result.entryCount = entryCount;
    return result;
  }

  ActivityKindPreference._();

  factory ActivityKindPreference.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityKindPreference()..mergeFromBuffer(data, registry);
  factory ActivityKindPreference.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityKindPreference()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ActivityKindPreference',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ActivityKindPreference.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kind')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aOB(3, _omitFieldNames ? '' : 'visibleToOthers')
    ..aI(4, _omitFieldNames ? '' : 'entryCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityKindPreference clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityKindPreference copyWith(
          void Function(ActivityKindPreference) updates) =>
      super.copyWith((message) => updates(message as ActivityKindPreference))
          as ActivityKindPreference;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ActivityKindPreference() / ActivityKindPreference.new instead')
  static ActivityKindPreference create() => ActivityKindPreference._();
  static $pb.GeneratedMessage $_createMessage() => ActivityKindPreference._();
  @$core.override
  ActivityKindPreference createEmptyInstance() => ActivityKindPreference._();
  @$core.pragma('dart2js:noInline')
  static ActivityKindPreference getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ActivityKindPreference>(
          ActivityKindPreference.$_createMessage);
  static ActivityKindPreference? _defaultInstance;

  /// A kind (`social.bumped`) or a kind prefix (`geo`).
  @$pb.TagNumber(1)
  $core.String get kind => $_getSZ(0);
  @$pb.TagNumber(1)
  set kind($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Name of the kind in the caller's language.
  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  /// False: only the caller sees entries of this kind.
  @$pb.TagNumber(3)
  $core.bool get visibleToOthers => $_getBF(2);
  @$pb.TagNumber(3)
  set visibleToOthers($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasVisibleToOthers() => $_has(2);
  @$pb.TagNumber(3)
  void clearVisibleToOthers() => $_clearField(3);

  /// How many entries of this kind the caller's log holds.
  @$pb.TagNumber(4)
  $core.int get entryCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set entryCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEntryCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearEntryCount() => $_clearField(4);
}

class GetActivityPreferencesRequest extends $pb.GeneratedMessage {
  factory GetActivityPreferencesRequest() => GetActivityPreferencesRequest._();

  GetActivityPreferencesRequest._();

  factory GetActivityPreferencesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActivityPreferencesRequest()..mergeFromBuffer(data, registry);
  factory GetActivityPreferencesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActivityPreferencesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetActivityPreferencesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetActivityPreferencesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActivityPreferencesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActivityPreferencesRequest copyWith(
          void Function(GetActivityPreferencesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetActivityPreferencesRequest))
          as GetActivityPreferencesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetActivityPreferencesRequest() / GetActivityPreferencesRequest.new instead')
  static GetActivityPreferencesRequest create() =>
      GetActivityPreferencesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetActivityPreferencesRequest._();
  @$core.override
  GetActivityPreferencesRequest createEmptyInstance() =>
      GetActivityPreferencesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetActivityPreferencesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetActivityPreferencesRequest>(
          GetActivityPreferencesRequest.$_createMessage);
  static GetActivityPreferencesRequest? _defaultInstance;
}

class GetActivityPreferencesResponse extends $pb.GeneratedMessage {
  factory GetActivityPreferencesResponse({
    $core.Iterable<ActivityKindPreference>? kinds,
  }) {
    final result = GetActivityPreferencesResponse._();
    if (kinds != null) result.kinds.addAll(kinds);
    return result;
  }

  GetActivityPreferencesResponse._();

  factory GetActivityPreferencesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActivityPreferencesResponse()..mergeFromBuffer(data, registry);
  factory GetActivityPreferencesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActivityPreferencesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetActivityPreferencesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetActivityPreferencesResponse.$_createMessage)
    ..pPM<ActivityKindPreference>(1, _omitFieldNames ? '' : 'kinds',
        subBuilder: ActivityKindPreference.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActivityPreferencesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActivityPreferencesResponse copyWith(
          void Function(GetActivityPreferencesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetActivityPreferencesResponse))
          as GetActivityPreferencesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetActivityPreferencesResponse() / GetActivityPreferencesResponse.new instead')
  static GetActivityPreferencesResponse create() =>
      GetActivityPreferencesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetActivityPreferencesResponse._();
  @$core.override
  GetActivityPreferencesResponse createEmptyInstance() =>
      GetActivityPreferencesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetActivityPreferencesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetActivityPreferencesResponse>(
          GetActivityPreferencesResponse.$_createMessage);
  static GetActivityPreferencesResponse? _defaultInstance;

  /// Well-known kinds, every kind found in the caller's log and every kind
  /// the caller hid, sorted by label.
  @$pb.TagNumber(1)
  $pb.PbList<ActivityKindPreference> get kinds => $_getList(0);
}

class SetActivityKindVisibilityRequest extends $pb.GeneratedMessage {
  factory SetActivityKindVisibilityRequest({
    $core.String? kind,
    $core.bool? visibleToOthers,
  }) {
    final result = SetActivityKindVisibilityRequest._();
    if (kind != null) result.kind = kind;
    if (visibleToOthers != null) result.visibleToOthers = visibleToOthers;
    return result;
  }

  SetActivityKindVisibilityRequest._();

  factory SetActivityKindVisibilityRequest.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetActivityKindVisibilityRequest()..mergeFromBuffer(data, registry);
  factory SetActivityKindVisibilityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetActivityKindVisibilityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetActivityKindVisibilityRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SetActivityKindVisibilityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kind')
    ..aOB(2, _omitFieldNames ? '' : 'visibleToOthers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetActivityKindVisibilityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetActivityKindVisibilityRequest copyWith(
          void Function(SetActivityKindVisibilityRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetActivityKindVisibilityRequest))
          as SetActivityKindVisibilityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetActivityKindVisibilityRequest() / SetActivityKindVisibilityRequest.new instead')
  static SetActivityKindVisibilityRequest create() =>
      SetActivityKindVisibilityRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetActivityKindVisibilityRequest._();
  @$core.override
  SetActivityKindVisibilityRequest createEmptyInstance() =>
      SetActivityKindVisibilityRequest._();
  @$core.pragma('dart2js:noInline')
  static SetActivityKindVisibilityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetActivityKindVisibilityRequest>(
          SetActivityKindVisibilityRequest.$_createMessage);
  static SetActivityKindVisibilityRequest? _defaultInstance;

  /// A kind or a kind prefix.
  @$pb.TagNumber(1)
  $core.String get kind => $_getSZ(0);
  @$pb.TagNumber(1)
  set kind($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get visibleToOthers => $_getBF(1);
  @$pb.TagNumber(2)
  set visibleToOthers($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVisibleToOthers() => $_has(1);
  @$pb.TagNumber(2)
  void clearVisibleToOthers() => $_clearField(2);
}

class SetActivityKindVisibilityResponse extends $pb.GeneratedMessage {
  factory SetActivityKindVisibilityResponse({
    $core.Iterable<ActivityKindPreference>? kinds,
  }) {
    final result = SetActivityKindVisibilityResponse._();
    if (kinds != null) result.kinds.addAll(kinds);
    return result;
  }

  SetActivityKindVisibilityResponse._();

  factory SetActivityKindVisibilityResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetActivityKindVisibilityResponse()..mergeFromBuffer(data, registry);
  factory SetActivityKindVisibilityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetActivityKindVisibilityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetActivityKindVisibilityResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SetActivityKindVisibilityResponse.$_createMessage)
    ..pPM<ActivityKindPreference>(1, _omitFieldNames ? '' : 'kinds',
        subBuilder: ActivityKindPreference.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetActivityKindVisibilityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetActivityKindVisibilityResponse copyWith(
          void Function(SetActivityKindVisibilityResponse) updates) =>
      super.copyWith((message) =>
              updates(message as SetActivityKindVisibilityResponse))
          as SetActivityKindVisibilityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetActivityKindVisibilityResponse() / SetActivityKindVisibilityResponse.new instead')
  static SetActivityKindVisibilityResponse create() =>
      SetActivityKindVisibilityResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetActivityKindVisibilityResponse._();
  @$core.override
  SetActivityKindVisibilityResponse createEmptyInstance() =>
      SetActivityKindVisibilityResponse._();
  @$core.pragma('dart2js:noInline')
  static SetActivityKindVisibilityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetActivityKindVisibilityResponse>(
          SetActivityKindVisibilityResponse.$_createMessage);
  static SetActivityKindVisibilityResponse? _defaultInstance;

  /// The preferences after the change.
  @$pb.TagNumber(1)
  $pb.PbList<ActivityKindPreference> get kinds => $_getList(0);
}

/// One activity in a reel.
class MapStoryItem extends $pb.GeneratedMessage {
  factory MapStoryItem({
    Activity? activity,
    $core.bool? seen,
  }) {
    final result = MapStoryItem._();
    if (activity != null) result.activity = activity;
    if (seen != null) result.seen = seen;
    return result;
  }

  MapStoryItem._();

  factory MapStoryItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryItem()..mergeFromBuffer(data, registry);
  factory MapStoryItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MapStoryItem',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: MapStoryItem.$_createMessage)
    ..aOM<Activity>(1, _omitFieldNames ? '' : 'activity',
        subBuilder: Activity.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'seen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryItem copyWith(void Function(MapStoryItem) updates) =>
      super.copyWith((message) => updates(message as MapStoryItem))
          as MapStoryItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MapStoryItem() / MapStoryItem.new instead')
  static MapStoryItem create() => MapStoryItem._();
  static $pb.GeneratedMessage $_createMessage() => MapStoryItem._();
  @$core.override
  MapStoryItem createEmptyInstance() => MapStoryItem._();
  @$core.pragma('dart2js:noInline')
  static MapStoryItem getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MapStoryItem>(
          MapStoryItem.$_createMessage);
  static MapStoryItem? _defaultInstance;

  /// Always has a location.
  @$pb.TagNumber(1)
  Activity get activity => $_getN(0);
  @$pb.TagNumber(1)
  set activity(Activity value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasActivity() => $_has(0);
  @$pb.TagNumber(1)
  void clearActivity() => $_clearField(1);
  @$pb.TagNumber(1)
  Activity ensureActivity() => $_ensure(0);

  /// The caller watched it before.
  @$pb.TagNumber(2)
  $core.bool get seen => $_getBF(1);
  @$pb.TagNumber(2)
  set seen($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeen() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeen() => $_clearField(2);
}

/// One person's map stories.
class MapStoryReel extends $pb.GeneratedMessage {
  factory MapStoryReel({
    $0.UserSummary? user,
    $core.Iterable<MapStoryItem>? items,
    $core.int? unseenCount,
    $1.Timestamp? latestAt,
    $0.LatLng? latestLocation,
  }) {
    final result = MapStoryReel._();
    if (user != null) result.user = user;
    if (items != null) result.items.addAll(items);
    if (unseenCount != null) result.unseenCount = unseenCount;
    if (latestAt != null) result.latestAt = latestAt;
    if (latestLocation != null) result.latestLocation = latestLocation;
    return result;
  }

  MapStoryReel._();

  factory MapStoryReel.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryReel()..mergeFromBuffer(data, registry);
  factory MapStoryReel.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryReel()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MapStoryReel',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: MapStoryReel.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPM<MapStoryItem>(2, _omitFieldNames ? '' : 'items',
        subBuilder: MapStoryItem.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'unseenCount')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'latestAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'latestLocation',
        subBuilder: $0.LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryReel clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryReel copyWith(void Function(MapStoryReel) updates) =>
      super.copyWith((message) => updates(message as MapStoryReel))
          as MapStoryReel;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MapStoryReel() / MapStoryReel.new instead')
  static MapStoryReel create() => MapStoryReel._();
  static $pb.GeneratedMessage $_createMessage() => MapStoryReel._();
  @$core.override
  MapStoryReel createEmptyInstance() => MapStoryReel._();
  @$core.pragma('dart2js:noInline')
  static MapStoryReel getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MapStoryReel>(
          MapStoryReel.$_createMessage);
  static MapStoryReel? _defaultInstance;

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

  /// Oldest first, the order a reel plays in.
  @$pb.TagNumber(2)
  $pb.PbList<MapStoryItem> get items => $_getList(1);

  @$pb.TagNumber(3)
  $core.int get unseenCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set unseenCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnseenCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnseenCount() => $_clearField(3);

  /// Time and place of the newest item: where the reel sits on the map.
  @$pb.TagNumber(4)
  $1.Timestamp get latestAt => $_getN(3);
  @$pb.TagNumber(4)
  set latestAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLatestAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLatestAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLatestAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.LatLng get latestLocation => $_getN(4);
  @$pb.TagNumber(5)
  set latestLocation($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLatestLocation() => $_has(4);
  @$pb.TagNumber(5)
  void clearLatestLocation() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureLatestLocation() => $_ensure(4);
}

class ListMapStoriesRequest extends $pb.GeneratedMessage {
  factory ListMapStoriesRequest({
    $core.String? userId,
  }) {
    final result = ListMapStoriesRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  ListMapStoriesRequest._();

  factory ListMapStoriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapStoriesRequest()..mergeFromBuffer(data, registry);
  factory ListMapStoriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapStoriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMapStoriesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListMapStoriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapStoriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapStoriesRequest copyWith(
          void Function(ListMapStoriesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMapStoriesRequest))
          as ListMapStoriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMapStoriesRequest() / ListMapStoriesRequest.new instead')
  static ListMapStoriesRequest create() => ListMapStoriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMapStoriesRequest._();
  @$core.override
  ListMapStoriesRequest createEmptyInstance() => ListMapStoriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMapStoriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMapStoriesRequest>(
          ListMapStoriesRequest.$_createMessage);
  static ListMapStoriesRequest? _defaultInstance;

  /// Optional: only the reel of this friend (or of the caller).
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class ListMapStoriesResponse extends $pb.GeneratedMessage {
  factory ListMapStoriesResponse({
    $core.Iterable<MapStoryReel>? reels,
    MapStoryReel? myReel,
    $core.int? windowHours,
  }) {
    final result = ListMapStoriesResponse._();
    if (reels != null) result.reels.addAll(reels);
    if (myReel != null) result.myReel = myReel;
    if (windowHours != null) result.windowHours = windowHours;
    return result;
  }

  ListMapStoriesResponse._();

  factory ListMapStoriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapStoriesResponse()..mergeFromBuffer(data, registry);
  factory ListMapStoriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapStoriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMapStoriesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListMapStoriesResponse.$_createMessage)
    ..pPM<MapStoryReel>(1, _omitFieldNames ? '' : 'reels',
        subBuilder: MapStoryReel.$_createMessage)
    ..aOM<MapStoryReel>(2, _omitFieldNames ? '' : 'myReel',
        subBuilder: MapStoryReel.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'windowHours')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapStoriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapStoriesResponse copyWith(
          void Function(ListMapStoriesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMapStoriesResponse))
          as ListMapStoriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMapStoriesResponse() / ListMapStoriesResponse.new instead')
  static ListMapStoriesResponse create() => ListMapStoriesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMapStoriesResponse._();
  @$core.override
  ListMapStoriesResponse createEmptyInstance() => ListMapStoriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMapStoriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMapStoriesResponse>(
          ListMapStoriesResponse.$_createMessage);
  static ListMapStoriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MapStoryReel> get reels => $_getList(0);

  /// The caller's own reel as their friends see it; unset when empty. Its
  /// items are never counted as unseen.
  @$pb.TagNumber(2)
  MapStoryReel get myReel => $_getN(1);
  @$pb.TagNumber(2)
  set myReel(MapStoryReel value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMyReel() => $_has(1);
  @$pb.TagNumber(2)
  void clearMyReel() => $_clearField(2);
  @$pb.TagNumber(2)
  MapStoryReel ensureMyReel() => $_ensure(1);

  /// How far back map stories reach, in hours.
  @$pb.TagNumber(3)
  $core.int get windowHours => $_getIZ(2);
  @$pb.TagNumber(3)
  set windowHours($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWindowHours() => $_has(2);
  @$pb.TagNumber(3)
  void clearWindowHours() => $_clearField(3);
}

/// A friend in the story tray.
class MapStoryTrayEntry extends $pb.GeneratedMessage {
  factory MapStoryTrayEntry({
    $0.UserSummary? user,
    $core.int? itemCount,
    $core.int? unseenCount,
    $1.Timestamp? latestAt,
    $0.LatLng? latestLocation,
    $core.String? previewImageUrl,
  }) {
    final result = MapStoryTrayEntry._();
    if (user != null) result.user = user;
    if (itemCount != null) result.itemCount = itemCount;
    if (unseenCount != null) result.unseenCount = unseenCount;
    if (latestAt != null) result.latestAt = latestAt;
    if (latestLocation != null) result.latestLocation = latestLocation;
    if (previewImageUrl != null) result.previewImageUrl = previewImageUrl;
    return result;
  }

  MapStoryTrayEntry._();

  factory MapStoryTrayEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryTrayEntry()..mergeFromBuffer(data, registry);
  factory MapStoryTrayEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MapStoryTrayEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MapStoryTrayEntry',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: MapStoryTrayEntry.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'itemCount')
    ..aI(3, _omitFieldNames ? '' : 'unseenCount')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'latestAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'latestLocation',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'previewImageUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryTrayEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MapStoryTrayEntry copyWith(void Function(MapStoryTrayEntry) updates) =>
      super.copyWith((message) => updates(message as MapStoryTrayEntry))
          as MapStoryTrayEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MapStoryTrayEntry() / MapStoryTrayEntry.new instead')
  static MapStoryTrayEntry create() => MapStoryTrayEntry._();
  static $pb.GeneratedMessage $_createMessage() => MapStoryTrayEntry._();
  @$core.override
  MapStoryTrayEntry createEmptyInstance() => MapStoryTrayEntry._();
  @$core.pragma('dart2js:noInline')
  static MapStoryTrayEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MapStoryTrayEntry>(
          MapStoryTrayEntry.$_createMessage);
  static MapStoryTrayEntry? _defaultInstance;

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
  $core.int get itemCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set itemCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasItemCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearItemCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get unseenCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set unseenCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnseenCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnseenCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get latestAt => $_getN(3);
  @$pb.TagNumber(4)
  set latestAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLatestAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLatestAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLatestAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.LatLng get latestLocation => $_getN(4);
  @$pb.TagNumber(5)
  set latestLocation($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLatestLocation() => $_has(4);
  @$pb.TagNumber(5)
  void clearLatestLocation() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureLatestLocation() => $_ensure(4);

  /// Image of the newest item that has one; may be empty.
  @$pb.TagNumber(6)
  $core.String get previewImageUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set previewImageUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPreviewImageUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearPreviewImageUrl() => $_clearField(6);
}

class GetMapStoryTrayRequest extends $pb.GeneratedMessage {
  factory GetMapStoryTrayRequest() => GetMapStoryTrayRequest._();

  GetMapStoryTrayRequest._();

  factory GetMapStoryTrayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapStoryTrayRequest()..mergeFromBuffer(data, registry);
  factory GetMapStoryTrayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapStoryTrayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMapStoryTrayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetMapStoryTrayRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapStoryTrayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapStoryTrayRequest copyWith(
          void Function(GetMapStoryTrayRequest) updates) =>
      super.copyWith((message) => updates(message as GetMapStoryTrayRequest))
          as GetMapStoryTrayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMapStoryTrayRequest() / GetMapStoryTrayRequest.new instead')
  static GetMapStoryTrayRequest create() => GetMapStoryTrayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMapStoryTrayRequest._();
  @$core.override
  GetMapStoryTrayRequest createEmptyInstance() => GetMapStoryTrayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMapStoryTrayRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMapStoryTrayRequest>(
          GetMapStoryTrayRequest.$_createMessage);
  static GetMapStoryTrayRequest? _defaultInstance;
}

class GetMapStoryTrayResponse extends $pb.GeneratedMessage {
  factory GetMapStoryTrayResponse({
    $core.Iterable<MapStoryTrayEntry>? entries,
    $core.int? unseenReelCount,
  }) {
    final result = GetMapStoryTrayResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (unseenReelCount != null) result.unseenReelCount = unseenReelCount;
    return result;
  }

  GetMapStoryTrayResponse._();

  factory GetMapStoryTrayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapStoryTrayResponse()..mergeFromBuffer(data, registry);
  factory GetMapStoryTrayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMapStoryTrayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMapStoryTrayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetMapStoryTrayResponse.$_createMessage)
    ..pPM<MapStoryTrayEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: MapStoryTrayEntry.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'unseenReelCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapStoryTrayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMapStoryTrayResponse copyWith(
          void Function(GetMapStoryTrayResponse) updates) =>
      super.copyWith((message) => updates(message as GetMapStoryTrayResponse))
          as GetMapStoryTrayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMapStoryTrayResponse() / GetMapStoryTrayResponse.new instead')
  static GetMapStoryTrayResponse create() => GetMapStoryTrayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMapStoryTrayResponse._();
  @$core.override
  GetMapStoryTrayResponse createEmptyInstance() => GetMapStoryTrayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMapStoryTrayResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMapStoryTrayResponse>(
          GetMapStoryTrayResponse.$_createMessage);
  static GetMapStoryTrayResponse? _defaultInstance;

  /// Friends with something unseen first, then by recency.
  @$pb.TagNumber(1)
  $pb.PbList<MapStoryTrayEntry> get entries => $_getList(0);

  /// How many friends have at least one unseen item (the badge).
  @$pb.TagNumber(2)
  $core.int get unseenReelCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set unseenReelCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnseenReelCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnseenReelCount() => $_clearField(2);
}

class MarkMapStorySeenRequest extends $pb.GeneratedMessage {
  factory MarkMapStorySeenRequest({
    $core.Iterable<$core.String>? activityIds,
  }) {
    final result = MarkMapStorySeenRequest._();
    if (activityIds != null) result.activityIds.addAll(activityIds);
    return result;
  }

  MarkMapStorySeenRequest._();

  factory MarkMapStorySeenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkMapStorySeenRequest()..mergeFromBuffer(data, registry);
  factory MarkMapStorySeenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkMapStorySeenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkMapStorySeenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: MarkMapStorySeenRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'activityIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkMapStorySeenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkMapStorySeenRequest copyWith(
          void Function(MarkMapStorySeenRequest) updates) =>
      super.copyWith((message) => updates(message as MarkMapStorySeenRequest))
          as MarkMapStorySeenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkMapStorySeenRequest() / MarkMapStorySeenRequest.new instead')
  static MarkMapStorySeenRequest create() => MarkMapStorySeenRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkMapStorySeenRequest._();
  @$core.override
  MarkMapStorySeenRequest createEmptyInstance() => MarkMapStorySeenRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkMapStorySeenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkMapStorySeenRequest>(
          MarkMapStorySeenRequest.$_createMessage);
  static MarkMapStorySeenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get activityIds => $_getList(0);
}

class MarkMapStorySeenResponse extends $pb.GeneratedMessage {
  factory MarkMapStorySeenResponse({
    $core.int? markedCount,
  }) {
    final result = MarkMapStorySeenResponse._();
    if (markedCount != null) result.markedCount = markedCount;
    return result;
  }

  MarkMapStorySeenResponse._();

  factory MarkMapStorySeenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkMapStorySeenResponse()..mergeFromBuffer(data, registry);
  factory MarkMapStorySeenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkMapStorySeenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkMapStorySeenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: MarkMapStorySeenResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'markedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkMapStorySeenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkMapStorySeenResponse copyWith(
          void Function(MarkMapStorySeenResponse) updates) =>
      super.copyWith((message) => updates(message as MarkMapStorySeenResponse))
          as MarkMapStorySeenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkMapStorySeenResponse() / MarkMapStorySeenResponse.new instead')
  static MarkMapStorySeenResponse create() => MarkMapStorySeenResponse._();
  static $pb.GeneratedMessage $_createMessage() => MarkMapStorySeenResponse._();
  @$core.override
  MarkMapStorySeenResponse createEmptyInstance() =>
      MarkMapStorySeenResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkMapStorySeenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkMapStorySeenResponse>(
          MarkMapStorySeenResponse.$_createMessage);
  static MarkMapStorySeenResponse? _defaultInstance;

  /// Items newly marked as seen.
  @$pb.TagNumber(1)
  $core.int get markedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set markedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMarkedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearMarkedCount() => $_clearField(1);
}

class ListHomeFeedRequest extends $pb.GeneratedMessage {
  factory ListHomeFeedRequest({
    $0.PageRequest? page,
  }) {
    final result = ListHomeFeedRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListHomeFeedRequest._();

  factory ListHomeFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHomeFeedRequest()..mergeFromBuffer(data, registry);
  factory ListHomeFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHomeFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHomeFeedRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListHomeFeedRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHomeFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHomeFeedRequest copyWith(void Function(ListHomeFeedRequest) updates) =>
      super.copyWith((message) => updates(message as ListHomeFeedRequest))
          as ListHomeFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListHomeFeedRequest() / ListHomeFeedRequest.new instead')
  static ListHomeFeedRequest create() => ListHomeFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListHomeFeedRequest._();
  @$core.override
  ListHomeFeedRequest createEmptyInstance() => ListHomeFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static ListHomeFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHomeFeedRequest>(
          ListHomeFeedRequest.$_createMessage);
  static ListHomeFeedRequest? _defaultInstance;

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

class ListHomeFeedResponse extends $pb.GeneratedMessage {
  factory ListHomeFeedResponse({
    $core.Iterable<ActivityCard>? cards,
    $0.PageInfo? page,
  }) {
    final result = ListHomeFeedResponse._();
    if (cards != null) result.cards.addAll(cards);
    if (page != null) result.page = page;
    return result;
  }

  ListHomeFeedResponse._();

  factory ListHomeFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHomeFeedResponse()..mergeFromBuffer(data, registry);
  factory ListHomeFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHomeFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHomeFeedResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListHomeFeedResponse.$_createMessage)
    ..pPM<ActivityCard>(1, _omitFieldNames ? '' : 'cards',
        subBuilder: ActivityCard.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHomeFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHomeFeedResponse copyWith(void Function(ListHomeFeedResponse) updates) =>
      super.copyWith((message) => updates(message as ListHomeFeedResponse))
          as ListHomeFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHomeFeedResponse() / ListHomeFeedResponse.new instead')
  static ListHomeFeedResponse create() => ListHomeFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListHomeFeedResponse._();
  @$core.override
  ListHomeFeedResponse createEmptyInstance() => ListHomeFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static ListHomeFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHomeFeedResponse>(
          ListHomeFeedResponse.$_createMessage);
  static ListHomeFeedResponse? _defaultInstance;

  /// Every card has a type other than UNSPECIFIED.
  @$pb.TagNumber(1)
  $pb.PbList<ActivityCard> get cards => $_getList(0);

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

/// Where an article comes from.
class NewsSource extends $pb.GeneratedMessage {
  factory NewsSource({
    $core.String? id,
    $core.String? name,
    $core.String? siteUrl,
    $core.String? faviconUrl,
    $core.String? language,
  }) {
    final result = NewsSource._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (siteUrl != null) result.siteUrl = siteUrl;
    if (faviconUrl != null) result.faviconUrl = faviconUrl;
    if (language != null) result.language = language;
    return result;
  }

  NewsSource._();

  factory NewsSource.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsSource()..mergeFromBuffer(data, registry);
  factory NewsSource.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsSource()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsSource',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsSource.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'siteUrl')
    ..aOS(4, _omitFieldNames ? '' : 'faviconUrl')
    ..aOS(5, _omitFieldNames ? '' : 'language')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsSource clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsSource copyWith(void Function(NewsSource) updates) =>
      super.copyWith((message) => updates(message as NewsSource)) as NewsSource;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewsSource() / NewsSource.new instead')
  static NewsSource create() => NewsSource._();
  static $pb.GeneratedMessage $_createMessage() => NewsSource._();
  @$core.override
  NewsSource createEmptyInstance() => NewsSource._();
  @$core.pragma('dart2js:noInline')
  static NewsSource getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NewsSource>(NewsSource.$_createMessage);
  static NewsSource? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Name of the site, e.g. "ITmedia NEWS".
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Home page of the site.
  @$pb.TagNumber(3)
  $core.String get siteUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set siteUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSiteUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearSiteUrl() => $_clearField(3);

  /// Icon of the site, served by this instance's image proxy; may be empty.
  @$pb.TagNumber(4)
  $core.String get faviconUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set faviconUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasFaviconUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearFaviconUrl() => $_clearField(4);

  /// Language of the source as a BCP 47 tag, e.g. "ja".
  @$pb.TagNumber(5)
  $core.String get language => $_getSZ(4);
  @$pb.TagNumber(5)
  set language($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLanguage() => $_has(4);
  @$pb.TagNumber(5)
  void clearLanguage() => $_clearField(5);
}

class NewsArticle extends $pb.GeneratedMessage {
  factory NewsArticle({
    $core.String? id,
    $core.String? title,
    $core.String? url,
    $core.String? summary,
    $core.String? imageUrl,
    NewsSource? source,
    $core.Iterable<$core.String>? tags,
    $1.Timestamp? publishedAt,
    $core.bool? randomPick,
    $core.bool? clicked,
    NewsFeedback? feedback,
    $core.String? path,
    $fixnum.Int64? clickCount,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? commentCount,
  }) {
    final result = NewsArticle._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (url != null) result.url = url;
    if (summary != null) result.summary = summary;
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (source != null) result.source = source;
    if (tags != null) result.tags.addAll(tags);
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (randomPick != null) result.randomPick = randomPick;
    if (clicked != null) result.clicked = clicked;
    if (feedback != null) result.feedback = feedback;
    if (path != null) result.path = path;
    if (clickCount != null) result.clickCount = clickCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    return result;
  }

  NewsArticle._();

  factory NewsArticle.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsArticle()..mergeFromBuffer(data, registry);
  factory NewsArticle.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsArticle()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsArticle',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsArticle.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOS(4, _omitFieldNames ? '' : 'summary')
    ..aOS(5, _omitFieldNames ? '' : 'imageUrl')
    ..aOM<NewsSource>(6, _omitFieldNames ? '' : 'source',
        subBuilder: NewsSource.$_createMessage)
    ..pPS(7, _omitFieldNames ? '' : 'tags')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'randomPick')
    ..aOB(10, _omitFieldNames ? '' : 'clicked')
    ..aE<NewsFeedback>(11, _omitFieldNames ? '' : 'feedback',
        enumValues: NewsFeedback.values)
    ..aOS(12, _omitFieldNames ? '' : 'path')
    ..aInt64(13, _omitFieldNames ? '' : 'clickCount')
    ..aInt64(14, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(15, _omitFieldNames ? '' : 'commentCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsArticle clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsArticle copyWith(void Function(NewsArticle) updates) =>
      super.copyWith((message) => updates(message as NewsArticle))
          as NewsArticle;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewsArticle() / NewsArticle.new instead')
  static NewsArticle create() => NewsArticle._();
  static $pb.GeneratedMessage $_createMessage() => NewsArticle._();
  @$core.override
  NewsArticle createEmptyInstance() => NewsArticle._();
  @$core.pragma('dart2js:noInline')
  static NewsArticle getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NewsArticle>(
          NewsArticle.$_createMessage);
  static NewsArticle? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// The article on the source's site.
  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  /// Plain-text excerpt; may be empty.
  @$pb.TagNumber(4)
  $core.String get summary => $_getSZ(3);
  @$pb.TagNumber(4)
  set summary($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSummary() => $_has(3);
  @$pb.TagNumber(4)
  void clearSummary() => $_clearField(4);

  /// Lead image taken from the feed, served by this instance's image proxy;
  /// may be empty.
  @$pb.TagNumber(5)
  $core.String get imageUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set imageUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasImageUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearImageUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  NewsSource get source => $_getN(5);
  @$pb.TagNumber(6)
  set source(NewsSource value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSource() => $_has(5);
  @$pb.TagNumber(6)
  void clearSource() => $_clearField(6);
  @$pb.TagNumber(6)
  NewsSource ensureSource() => $_ensure(5);

  /// Lowercase tags: the source's tags, the feed's categories and keyword matches.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get tags => $_getList(6);

  @$pb.TagNumber(8)
  $1.Timestamp get publishedAt => $_getN(7);
  @$pb.TagNumber(8)
  set publishedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPublishedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearPublishedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensurePublishedAt() => $_ensure(7);

  /// The article was picked at random rather than for the reader's interests
  /// ("このニュースはあなたの好みとは別にランダムに取得されたニュースです。").
  @$pb.TagNumber(9)
  $core.bool get randomPick => $_getBF(8);
  @$pb.TagNumber(9)
  set randomPick($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRandomPick() => $_has(8);
  @$pb.TagNumber(9)
  void clearRandomPick() => $_clearField(9);

  /// The reader opened it before.
  @$pb.TagNumber(10)
  $core.bool get clicked => $_getBF(9);
  @$pb.TagNumber(10)
  set clicked($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasClicked() => $_has(9);
  @$pb.TagNumber(10)
  void clearClicked() => $_clearField(10);

  /// The reader's explicit feedback.
  @$pb.TagNumber(11)
  NewsFeedback get feedback => $_getN(10);
  @$pb.TagNumber(11)
  set feedback(NewsFeedback value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasFeedback() => $_has(10);
  @$pb.TagNumber(11)
  void clearFeedback() => $_clearField(11);

  /// Path of the article page in the app: `/news/articles/<id>`.
  @$pb.TagNumber(12)
  $core.String get path => $_getSZ(11);
  @$pb.TagNumber(12)
  set path($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasPath() => $_has(11);
  @$pb.TagNumber(12)
  void clearPath() => $_clearField(12);

  /// How often the article was opened.
  @$pb.TagNumber(13)
  $fixnum.Int64 get clickCount => $_getI64(12);
  @$pb.TagNumber(13)
  set clickCount($fixnum.Int64 value) => $_setInt64(12, value);
  @$pb.TagNumber(13)
  $core.bool hasClickCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearClickCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $fixnum.Int64 get likeCount => $_getI64(13);
  @$pb.TagNumber(14)
  set likeCount($fixnum.Int64 value) => $_setInt64(13, value);
  @$pb.TagNumber(14)
  $core.bool hasLikeCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearLikeCount() => $_clearField(14);

  @$pb.TagNumber(15)
  $fixnum.Int64 get commentCount => $_getI64(14);
  @$pb.TagNumber(15)
  set commentCount($fixnum.Int64 value) => $_setInt64(14, value);
  @$pb.TagNumber(15)
  $core.bool hasCommentCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearCommentCount() => $_clearField(15);
}

class ListNewsRequest extends $pb.GeneratedMessage {
  factory ListNewsRequest({
    $0.PageRequest? page,
    NewsOrder? order,
    $core.String? tag,
    $core.String? sourceId,
    $core.String? language,
  }) {
    final result = ListNewsRequest._();
    if (page != null) result.page = page;
    if (order != null) result.order = order;
    if (tag != null) result.tag = tag;
    if (sourceId != null) result.sourceId = sourceId;
    if (language != null) result.language = language;
    return result;
  }

  ListNewsRequest._();

  factory ListNewsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsRequest()..mergeFromBuffer(data, registry);
  factory ListNewsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aE<NewsOrder>(2, _omitFieldNames ? '' : 'order',
        enumValues: NewsOrder.values)
    ..aOS(3, _omitFieldNames ? '' : 'tag')
    ..aOS(4, _omitFieldNames ? '' : 'sourceId')
    ..aOS(5, _omitFieldNames ? '' : 'language')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsRequest copyWith(void Function(ListNewsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNewsRequest))
          as ListNewsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListNewsRequest() / ListNewsRequest.new instead')
  static ListNewsRequest create() => ListNewsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsRequest._();
  @$core.override
  ListNewsRequest createEmptyInstance() => ListNewsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNewsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListNewsRequest>(
          ListNewsRequest.$_createMessage);
  static ListNewsRequest? _defaultInstance;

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
  NewsOrder get order => $_getN(1);
  @$pb.TagNumber(2)
  set order(NewsOrder value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOrder() => $_has(1);
  @$pb.TagNumber(2)
  void clearOrder() => $_clearField(2);

  /// Optional: only articles carrying this tag (always newest first).
  @$pb.TagNumber(3)
  $core.String get tag => $_getSZ(2);
  @$pb.TagNumber(3)
  set tag($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTag() => $_has(2);
  @$pb.TagNumber(3)
  void clearTag() => $_clearField(3);

  /// Optional: only articles of this source (always newest first).
  @$pb.TagNumber(4)
  $core.String get sourceId => $_getSZ(3);
  @$pb.TagNumber(4)
  set sourceId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSourceId() => $_has(3);
  @$pb.TagNumber(4)
  void clearSourceId() => $_clearField(4);

  /// Optional: only articles of sources in this language, e.g. "ja".
  @$pb.TagNumber(5)
  $core.String get language => $_getSZ(4);
  @$pb.TagNumber(5)
  set language($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLanguage() => $_has(4);
  @$pb.TagNumber(5)
  void clearLanguage() => $_clearField(5);
}

class ListNewsResponse extends $pb.GeneratedMessage {
  factory ListNewsResponse({
    $core.Iterable<NewsArticle>? articles,
    $0.PageInfo? page,
    $core.bool? recommended,
  }) {
    final result = ListNewsResponse._();
    if (articles != null) result.articles.addAll(articles);
    if (page != null) result.page = page;
    if (recommended != null) result.recommended = recommended;
    return result;
  }

  ListNewsResponse._();

  factory ListNewsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsResponse()..mergeFromBuffer(data, registry);
  factory ListNewsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsResponse.$_createMessage)
    ..pPM<NewsArticle>(1, _omitFieldNames ? '' : 'articles',
        subBuilder: NewsArticle.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'recommended')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsResponse copyWith(void Function(ListNewsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNewsResponse))
          as ListNewsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListNewsResponse() / ListNewsResponse.new instead')
  static ListNewsResponse create() => ListNewsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsResponse._();
  @$core.override
  ListNewsResponse createEmptyInstance() => ListNewsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNewsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListNewsResponse>(
          ListNewsResponse.$_createMessage);
  static ListNewsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<NewsArticle> get articles => $_getList(0);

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

  /// The page is in the recommended order.
  @$pb.TagNumber(3)
  $core.bool get recommended => $_getBF(2);
  @$pb.TagNumber(3)
  set recommended($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRecommended() => $_has(2);
  @$pb.TagNumber(3)
  void clearRecommended() => $_clearField(3);
}

class GetNewsArticleRequest extends $pb.GeneratedMessage {
  factory GetNewsArticleRequest({
    $core.String? articleId,
  }) {
    final result = GetNewsArticleRequest._();
    if (articleId != null) result.articleId = articleId;
    return result;
  }

  GetNewsArticleRequest._();

  factory GetNewsArticleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsArticleRequest()..mergeFromBuffer(data, registry);
  factory GetNewsArticleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsArticleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNewsArticleRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetNewsArticleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'articleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsArticleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsArticleRequest copyWith(
          void Function(GetNewsArticleRequest) updates) =>
      super.copyWith((message) => updates(message as GetNewsArticleRequest))
          as GetNewsArticleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNewsArticleRequest() / GetNewsArticleRequest.new instead')
  static GetNewsArticleRequest create() => GetNewsArticleRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetNewsArticleRequest._();
  @$core.override
  GetNewsArticleRequest createEmptyInstance() => GetNewsArticleRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNewsArticleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNewsArticleRequest>(
          GetNewsArticleRequest.$_createMessage);
  static GetNewsArticleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get articleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set articleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasArticleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearArticleId() => $_clearField(1);
}

class GetNewsArticleResponse extends $pb.GeneratedMessage {
  factory GetNewsArticleResponse({
    NewsArticle? article,
  }) {
    final result = GetNewsArticleResponse._();
    if (article != null) result.article = article;
    return result;
  }

  GetNewsArticleResponse._();

  factory GetNewsArticleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsArticleResponse()..mergeFromBuffer(data, registry);
  factory GetNewsArticleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsArticleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNewsArticleResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetNewsArticleResponse.$_createMessage)
    ..aOM<NewsArticle>(1, _omitFieldNames ? '' : 'article',
        subBuilder: NewsArticle.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsArticleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsArticleResponse copyWith(
          void Function(GetNewsArticleResponse) updates) =>
      super.copyWith((message) => updates(message as GetNewsArticleResponse))
          as GetNewsArticleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNewsArticleResponse() / GetNewsArticleResponse.new instead')
  static GetNewsArticleResponse create() => GetNewsArticleResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetNewsArticleResponse._();
  @$core.override
  GetNewsArticleResponse createEmptyInstance() => GetNewsArticleResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNewsArticleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNewsArticleResponse>(
          GetNewsArticleResponse.$_createMessage);
  static GetNewsArticleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NewsArticle get article => $_getN(0);
  @$pb.TagNumber(1)
  set article(NewsArticle value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasArticle() => $_has(0);
  @$pb.TagNumber(1)
  void clearArticle() => $_clearField(1);
  @$pb.TagNumber(1)
  NewsArticle ensureArticle() => $_ensure(0);
}

class RecordNewsClickRequest extends $pb.GeneratedMessage {
  factory RecordNewsClickRequest({
    $core.String? articleId,
  }) {
    final result = RecordNewsClickRequest._();
    if (articleId != null) result.articleId = articleId;
    return result;
  }

  RecordNewsClickRequest._();

  factory RecordNewsClickRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNewsClickRequest()..mergeFromBuffer(data, registry);
  factory RecordNewsClickRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNewsClickRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordNewsClickRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecordNewsClickRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'articleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNewsClickRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNewsClickRequest copyWith(
          void Function(RecordNewsClickRequest) updates) =>
      super.copyWith((message) => updates(message as RecordNewsClickRequest))
          as RecordNewsClickRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordNewsClickRequest() / RecordNewsClickRequest.new instead')
  static RecordNewsClickRequest create() => RecordNewsClickRequest._();
  static $pb.GeneratedMessage $_createMessage() => RecordNewsClickRequest._();
  @$core.override
  RecordNewsClickRequest createEmptyInstance() => RecordNewsClickRequest._();
  @$core.pragma('dart2js:noInline')
  static RecordNewsClickRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordNewsClickRequest>(
          RecordNewsClickRequest.$_createMessage);
  static RecordNewsClickRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get articleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set articleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasArticleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearArticleId() => $_clearField(1);
}

class RecordNewsClickResponse extends $pb.GeneratedMessage {
  factory RecordNewsClickResponse() => RecordNewsClickResponse._();

  RecordNewsClickResponse._();

  factory RecordNewsClickResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNewsClickResponse()..mergeFromBuffer(data, registry);
  factory RecordNewsClickResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecordNewsClickResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecordNewsClickResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecordNewsClickResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNewsClickResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecordNewsClickResponse copyWith(
          void Function(RecordNewsClickResponse) updates) =>
      super.copyWith((message) => updates(message as RecordNewsClickResponse))
          as RecordNewsClickResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RecordNewsClickResponse() / RecordNewsClickResponse.new instead')
  static RecordNewsClickResponse create() => RecordNewsClickResponse._();
  static $pb.GeneratedMessage $_createMessage() => RecordNewsClickResponse._();
  @$core.override
  RecordNewsClickResponse createEmptyInstance() => RecordNewsClickResponse._();
  @$core.pragma('dart2js:noInline')
  static RecordNewsClickResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecordNewsClickResponse>(
          RecordNewsClickResponse.$_createMessage);
  static RecordNewsClickResponse? _defaultInstance;
}

class SendNewsFeedbackRequest extends $pb.GeneratedMessage {
  factory SendNewsFeedbackRequest({
    $core.String? articleId,
    NewsFeedback? feedback,
  }) {
    final result = SendNewsFeedbackRequest._();
    if (articleId != null) result.articleId = articleId;
    if (feedback != null) result.feedback = feedback;
    return result;
  }

  SendNewsFeedbackRequest._();

  factory SendNewsFeedbackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendNewsFeedbackRequest()..mergeFromBuffer(data, registry);
  factory SendNewsFeedbackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendNewsFeedbackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendNewsFeedbackRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SendNewsFeedbackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'articleId')
    ..aE<NewsFeedback>(2, _omitFieldNames ? '' : 'feedback',
        enumValues: NewsFeedback.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendNewsFeedbackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendNewsFeedbackRequest copyWith(
          void Function(SendNewsFeedbackRequest) updates) =>
      super.copyWith((message) => updates(message as SendNewsFeedbackRequest))
          as SendNewsFeedbackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendNewsFeedbackRequest() / SendNewsFeedbackRequest.new instead')
  static SendNewsFeedbackRequest create() => SendNewsFeedbackRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendNewsFeedbackRequest._();
  @$core.override
  SendNewsFeedbackRequest createEmptyInstance() => SendNewsFeedbackRequest._();
  @$core.pragma('dart2js:noInline')
  static SendNewsFeedbackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendNewsFeedbackRequest>(
          SendNewsFeedbackRequest.$_createMessage);
  static SendNewsFeedbackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get articleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set articleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasArticleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearArticleId() => $_clearField(1);

  @$pb.TagNumber(2)
  NewsFeedback get feedback => $_getN(1);
  @$pb.TagNumber(2)
  set feedback(NewsFeedback value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFeedback() => $_has(1);
  @$pb.TagNumber(2)
  void clearFeedback() => $_clearField(2);
}

class SendNewsFeedbackResponse extends $pb.GeneratedMessage {
  factory SendNewsFeedbackResponse() => SendNewsFeedbackResponse._();

  SendNewsFeedbackResponse._();

  factory SendNewsFeedbackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendNewsFeedbackResponse()..mergeFromBuffer(data, registry);
  factory SendNewsFeedbackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendNewsFeedbackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendNewsFeedbackResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SendNewsFeedbackResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendNewsFeedbackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendNewsFeedbackResponse copyWith(
          void Function(SendNewsFeedbackResponse) updates) =>
      super.copyWith((message) => updates(message as SendNewsFeedbackResponse))
          as SendNewsFeedbackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendNewsFeedbackResponse() / SendNewsFeedbackResponse.new instead')
  static SendNewsFeedbackResponse create() => SendNewsFeedbackResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendNewsFeedbackResponse._();
  @$core.override
  SendNewsFeedbackResponse createEmptyInstance() =>
      SendNewsFeedbackResponse._();
  @$core.pragma('dart2js:noInline')
  static SendNewsFeedbackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendNewsFeedbackResponse>(
          SendNewsFeedbackResponse.$_createMessage);
  static SendNewsFeedbackResponse? _defaultInstance;
}

/// How much a reader cares about a tag.
class NewsInterest extends $pb.GeneratedMessage {
  factory NewsInterest({
    $core.String? tag,
    $core.double? score,
  }) {
    final result = NewsInterest._();
    if (tag != null) result.tag = tag;
    if (score != null) result.score = score;
    return result;
  }

  NewsInterest._();

  factory NewsInterest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsInterest()..mergeFromBuffer(data, registry);
  factory NewsInterest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsInterest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsInterest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsInterest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aD(2, _omitFieldNames ? '' : 'score')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsInterest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsInterest copyWith(void Function(NewsInterest) updates) =>
      super.copyWith((message) => updates(message as NewsInterest))
          as NewsInterest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewsInterest() / NewsInterest.new instead')
  static NewsInterest create() => NewsInterest._();
  static $pb.GeneratedMessage $_createMessage() => NewsInterest._();
  @$core.override
  NewsInterest createEmptyInstance() => NewsInterest._();
  @$core.pragma('dart2js:noInline')
  static NewsInterest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NewsInterest>(
          NewsInterest.$_createMessage);
  static NewsInterest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Current strength after time decay; negative for tags the reader asked to
  /// see less of.
  @$pb.TagNumber(2)
  $core.double get score => $_getN(1);
  @$pb.TagNumber(2)
  set score($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasScore() => $_has(1);
  @$pb.TagNumber(2)
  void clearScore() => $_clearField(2);
}

/// How common a tag is among recent articles.
class NewsTagCount extends $pb.GeneratedMessage {
  factory NewsTagCount({
    $core.String? tag,
    $core.int? articleCount,
  }) {
    final result = NewsTagCount._();
    if (tag != null) result.tag = tag;
    if (articleCount != null) result.articleCount = articleCount;
    return result;
  }

  NewsTagCount._();

  factory NewsTagCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTagCount()..mergeFromBuffer(data, registry);
  factory NewsTagCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTagCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsTagCount',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsTagCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aI(2, _omitFieldNames ? '' : 'articleCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTagCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTagCount copyWith(void Function(NewsTagCount) updates) =>
      super.copyWith((message) => updates(message as NewsTagCount))
          as NewsTagCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewsTagCount() / NewsTagCount.new instead')
  static NewsTagCount create() => NewsTagCount._();
  static $pb.GeneratedMessage $_createMessage() => NewsTagCount._();
  @$core.override
  NewsTagCount createEmptyInstance() => NewsTagCount._();
  @$core.pragma('dart2js:noInline')
  static NewsTagCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NewsTagCount>(
          NewsTagCount.$_createMessage);
  static NewsTagCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get articleCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set articleCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasArticleCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearArticleCount() => $_clearField(2);
}

class ListNewsTagsRequest extends $pb.GeneratedMessage {
  factory ListNewsTagsRequest({
    $core.int? limit,
  }) {
    final result = ListNewsTagsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListNewsTagsRequest._();

  factory ListNewsTagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsTagsRequest()..mergeFromBuffer(data, registry);
  factory ListNewsTagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsTagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsTagsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsTagsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsTagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsTagsRequest copyWith(void Function(ListNewsTagsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNewsTagsRequest))
          as ListNewsTagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListNewsTagsRequest() / ListNewsTagsRequest.new instead')
  static ListNewsTagsRequest create() => ListNewsTagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsTagsRequest._();
  @$core.override
  ListNewsTagsRequest createEmptyInstance() => ListNewsTagsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNewsTagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewsTagsRequest>(
          ListNewsTagsRequest.$_createMessage);
  static ListNewsTagsRequest? _defaultInstance;

  /// Most entries per list; 0 means 20, at most 100.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListNewsTagsResponse extends $pb.GeneratedMessage {
  factory ListNewsTagsResponse({
    $core.Iterable<NewsInterest>? interests,
    $core.Iterable<NewsInterest>? avoided,
    $core.Iterable<NewsTagCount>? popular,
  }) {
    final result = ListNewsTagsResponse._();
    if (interests != null) result.interests.addAll(interests);
    if (avoided != null) result.avoided.addAll(avoided);
    if (popular != null) result.popular.addAll(popular);
    return result;
  }

  ListNewsTagsResponse._();

  factory ListNewsTagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsTagsResponse()..mergeFromBuffer(data, registry);
  factory ListNewsTagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsTagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsTagsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsTagsResponse.$_createMessage)
    ..pPM<NewsInterest>(1, _omitFieldNames ? '' : 'interests',
        subBuilder: NewsInterest.$_createMessage)
    ..pPM<NewsInterest>(2, _omitFieldNames ? '' : 'avoided',
        subBuilder: NewsInterest.$_createMessage)
    ..pPM<NewsTagCount>(3, _omitFieldNames ? '' : 'popular',
        subBuilder: NewsTagCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsTagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsTagsResponse copyWith(void Function(ListNewsTagsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNewsTagsResponse))
          as ListNewsTagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNewsTagsResponse() / ListNewsTagsResponse.new instead')
  static ListNewsTagsResponse create() => ListNewsTagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsTagsResponse._();
  @$core.override
  ListNewsTagsResponse createEmptyInstance() => ListNewsTagsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNewsTagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewsTagsResponse>(
          ListNewsTagsResponse.$_createMessage);
  static ListNewsTagsResponse? _defaultInstance;

  /// The reader's interests, strongest first. Empty for anonymous readers.
  @$pb.TagNumber(1)
  $pb.PbList<NewsInterest> get interests => $_getList(0);

  /// Tags the reader asked to see less of, most avoided first.
  @$pb.TagNumber(2)
  $pb.PbList<NewsInterest> get avoided => $_getList(1);

  /// Most common tags among recent articles.
  @$pb.TagNumber(3)
  $pb.PbList<NewsTagCount> get popular => $_getList(2);
}

class ResetNewsInterestsRequest extends $pb.GeneratedMessage {
  factory ResetNewsInterestsRequest({
    $core.bool? clearHistory,
  }) {
    final result = ResetNewsInterestsRequest._();
    if (clearHistory != null) result.clearHistory = clearHistory;
    return result;
  }

  ResetNewsInterestsRequest._();

  factory ResetNewsInterestsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetNewsInterestsRequest()..mergeFromBuffer(data, registry);
  factory ResetNewsInterestsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetNewsInterestsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetNewsInterestsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ResetNewsInterestsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'clearHistory')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetNewsInterestsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetNewsInterestsRequest copyWith(
          void Function(ResetNewsInterestsRequest) updates) =>
      super.copyWith((message) => updates(message as ResetNewsInterestsRequest))
          as ResetNewsInterestsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetNewsInterestsRequest() / ResetNewsInterestsRequest.new instead')
  static ResetNewsInterestsRequest create() => ResetNewsInterestsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ResetNewsInterestsRequest._();
  @$core.override
  ResetNewsInterestsRequest createEmptyInstance() =>
      ResetNewsInterestsRequest._();
  @$core.pragma('dart2js:noInline')
  static ResetNewsInterestsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetNewsInterestsRequest>(
          ResetNewsInterestsRequest.$_createMessage);
  static ResetNewsInterestsRequest? _defaultInstance;

  /// Also forget which articles the reader opened.
  @$pb.TagNumber(1)
  $core.bool get clearHistory => $_getBF(0);
  @$pb.TagNumber(1)
  set clearHistory($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClearHistory() => $_has(0);
  @$pb.TagNumber(1)
  void clearClearHistory() => $_clearField(1);
}

class ResetNewsInterestsResponse extends $pb.GeneratedMessage {
  factory ResetNewsInterestsResponse() => ResetNewsInterestsResponse._();

  ResetNewsInterestsResponse._();

  factory ResetNewsInterestsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetNewsInterestsResponse()..mergeFromBuffer(data, registry);
  factory ResetNewsInterestsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResetNewsInterestsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResetNewsInterestsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ResetNewsInterestsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetNewsInterestsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResetNewsInterestsResponse copyWith(
          void Function(ResetNewsInterestsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ResetNewsInterestsResponse))
          as ResetNewsInterestsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ResetNewsInterestsResponse() / ResetNewsInterestsResponse.new instead')
  static ResetNewsInterestsResponse create() => ResetNewsInterestsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ResetNewsInterestsResponse._();
  @$core.override
  ResetNewsInterestsResponse createEmptyInstance() =>
      ResetNewsInterestsResponse._();
  @$core.pragma('dart2js:noInline')
  static ResetNewsInterestsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResetNewsInterestsResponse>(
          ResetNewsInterestsResponse.$_createMessage);
  static ResetNewsInterestsResponse? _defaultInstance;
}

class ListNewsSourcesRequest extends $pb.GeneratedMessage {
  factory ListNewsSourcesRequest() => ListNewsSourcesRequest._();

  ListNewsSourcesRequest._();

  factory ListNewsSourcesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsSourcesRequest()..mergeFromBuffer(data, registry);
  factory ListNewsSourcesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsSourcesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsSourcesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsSourcesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsSourcesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsSourcesRequest copyWith(
          void Function(ListNewsSourcesRequest) updates) =>
      super.copyWith((message) => updates(message as ListNewsSourcesRequest))
          as ListNewsSourcesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNewsSourcesRequest() / ListNewsSourcesRequest.new instead')
  static ListNewsSourcesRequest create() => ListNewsSourcesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsSourcesRequest._();
  @$core.override
  ListNewsSourcesRequest createEmptyInstance() => ListNewsSourcesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNewsSourcesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewsSourcesRequest>(
          ListNewsSourcesRequest.$_createMessage);
  static ListNewsSourcesRequest? _defaultInstance;
}

class ListNewsSourcesResponse extends $pb.GeneratedMessage {
  factory ListNewsSourcesResponse({
    $core.Iterable<NewsSource>? sources,
  }) {
    final result = ListNewsSourcesResponse._();
    if (sources != null) result.sources.addAll(sources);
    return result;
  }

  ListNewsSourcesResponse._();

  factory ListNewsSourcesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsSourcesResponse()..mergeFromBuffer(data, registry);
  factory ListNewsSourcesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNewsSourcesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNewsSourcesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListNewsSourcesResponse.$_createMessage)
    ..pPM<NewsSource>(1, _omitFieldNames ? '' : 'sources',
        subBuilder: NewsSource.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsSourcesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNewsSourcesResponse copyWith(
          void Function(ListNewsSourcesResponse) updates) =>
      super.copyWith((message) => updates(message as ListNewsSourcesResponse))
          as ListNewsSourcesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListNewsSourcesResponse() / ListNewsSourcesResponse.new instead')
  static ListNewsSourcesResponse create() => ListNewsSourcesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNewsSourcesResponse._();
  @$core.override
  ListNewsSourcesResponse createEmptyInstance() => ListNewsSourcesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNewsSourcesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNewsSourcesResponse>(
          ListNewsSourcesResponse.$_createMessage);
  static ListNewsSourcesResponse? _defaultInstance;

  /// Enabled sources by name.
  @$pb.TagNumber(1)
  $pb.PbList<NewsSource> get sources => $_getList(0);
}

/// Whether a reader's news clicks go into the data the recommender is trained
/// on (`tokuly news-training-export`): which articles they opened and when,
/// under a name that changes every export, nothing else about them. Off until
/// the reader turns it on; never for minors.
class NewsTrainingConsent extends $pb.GeneratedMessage {
  factory NewsTrainingConsent({
    $core.bool? enabled,
    $core.bool? available,
  }) {
    final result = NewsTrainingConsent._();
    if (enabled != null) result.enabled = enabled;
    if (available != null) result.available = available;
    return result;
  }

  NewsTrainingConsent._();

  factory NewsTrainingConsent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTrainingConsent()..mergeFromBuffer(data, registry);
  factory NewsTrainingConsent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTrainingConsent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsTrainingConsent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsTrainingConsent.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..aOB(2, _omitFieldNames ? '' : 'available')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTrainingConsent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTrainingConsent copyWith(void Function(NewsTrainingConsent) updates) =>
      super.copyWith((message) => updates(message as NewsTrainingConsent))
          as NewsTrainingConsent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use NewsTrainingConsent() / NewsTrainingConsent.new instead')
  static NewsTrainingConsent create() => NewsTrainingConsent._();
  static $pb.GeneratedMessage $_createMessage() => NewsTrainingConsent._();
  @$core.override
  NewsTrainingConsent createEmptyInstance() => NewsTrainingConsent._();
  @$core.pragma('dart2js:noInline')
  static NewsTrainingConsent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<NewsTrainingConsent>(
          NewsTrainingConsent.$_createMessage);
  static NewsTrainingConsent? _defaultInstance;

  /// The reader turned it on (always false for a minor).
  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);

  /// The reader may turn it on: false for minors.
  @$pb.TagNumber(2)
  $core.bool get available => $_getBF(1);
  @$pb.TagNumber(2)
  set available($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAvailable() => $_has(1);
  @$pb.TagNumber(2)
  void clearAvailable() => $_clearField(2);
}

class GetNewsTrainingConsentRequest extends $pb.GeneratedMessage {
  factory GetNewsTrainingConsentRequest() => GetNewsTrainingConsentRequest._();

  GetNewsTrainingConsentRequest._();

  factory GetNewsTrainingConsentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsTrainingConsentRequest()..mergeFromBuffer(data, registry);
  factory GetNewsTrainingConsentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsTrainingConsentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNewsTrainingConsentRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetNewsTrainingConsentRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsTrainingConsentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsTrainingConsentRequest copyWith(
          void Function(GetNewsTrainingConsentRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetNewsTrainingConsentRequest))
          as GetNewsTrainingConsentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNewsTrainingConsentRequest() / GetNewsTrainingConsentRequest.new instead')
  static GetNewsTrainingConsentRequest create() =>
      GetNewsTrainingConsentRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetNewsTrainingConsentRequest._();
  @$core.override
  GetNewsTrainingConsentRequest createEmptyInstance() =>
      GetNewsTrainingConsentRequest._();
  @$core.pragma('dart2js:noInline')
  static GetNewsTrainingConsentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNewsTrainingConsentRequest>(
          GetNewsTrainingConsentRequest.$_createMessage);
  static GetNewsTrainingConsentRequest? _defaultInstance;
}

class GetNewsTrainingConsentResponse extends $pb.GeneratedMessage {
  factory GetNewsTrainingConsentResponse({
    NewsTrainingConsent? consent,
  }) {
    final result = GetNewsTrainingConsentResponse._();
    if (consent != null) result.consent = consent;
    return result;
  }

  GetNewsTrainingConsentResponse._();

  factory GetNewsTrainingConsentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsTrainingConsentResponse()..mergeFromBuffer(data, registry);
  factory GetNewsTrainingConsentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetNewsTrainingConsentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetNewsTrainingConsentResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetNewsTrainingConsentResponse.$_createMessage)
    ..aOM<NewsTrainingConsent>(1, _omitFieldNames ? '' : 'consent',
        subBuilder: NewsTrainingConsent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsTrainingConsentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetNewsTrainingConsentResponse copyWith(
          void Function(GetNewsTrainingConsentResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetNewsTrainingConsentResponse))
          as GetNewsTrainingConsentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetNewsTrainingConsentResponse() / GetNewsTrainingConsentResponse.new instead')
  static GetNewsTrainingConsentResponse create() =>
      GetNewsTrainingConsentResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetNewsTrainingConsentResponse._();
  @$core.override
  GetNewsTrainingConsentResponse createEmptyInstance() =>
      GetNewsTrainingConsentResponse._();
  @$core.pragma('dart2js:noInline')
  static GetNewsTrainingConsentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetNewsTrainingConsentResponse>(
          GetNewsTrainingConsentResponse.$_createMessage);
  static GetNewsTrainingConsentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NewsTrainingConsent get consent => $_getN(0);
  @$pb.TagNumber(1)
  set consent(NewsTrainingConsent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConsent() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsent() => $_clearField(1);
  @$pb.TagNumber(1)
  NewsTrainingConsent ensureConsent() => $_ensure(0);
}

class SetNewsTrainingConsentRequest extends $pb.GeneratedMessage {
  factory SetNewsTrainingConsentRequest({
    $core.bool? enabled,
  }) {
    final result = SetNewsTrainingConsentRequest._();
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetNewsTrainingConsentRequest._();

  factory SetNewsTrainingConsentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNewsTrainingConsentRequest()..mergeFromBuffer(data, registry);
  factory SetNewsTrainingConsentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNewsTrainingConsentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetNewsTrainingConsentRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SetNewsTrainingConsentRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNewsTrainingConsentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNewsTrainingConsentRequest copyWith(
          void Function(SetNewsTrainingConsentRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetNewsTrainingConsentRequest))
          as SetNewsTrainingConsentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetNewsTrainingConsentRequest() / SetNewsTrainingConsentRequest.new instead')
  static SetNewsTrainingConsentRequest create() =>
      SetNewsTrainingConsentRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetNewsTrainingConsentRequest._();
  @$core.override
  SetNewsTrainingConsentRequest createEmptyInstance() =>
      SetNewsTrainingConsentRequest._();
  @$core.pragma('dart2js:noInline')
  static SetNewsTrainingConsentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetNewsTrainingConsentRequest>(
          SetNewsTrainingConsentRequest.$_createMessage);
  static SetNewsTrainingConsentRequest? _defaultInstance;

  /// On or off: required, so a client that leaves it out turns nothing off.
  @$pb.TagNumber(1)
  $core.bool get enabled => $_getBF(0);
  @$pb.TagNumber(1)
  set enabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearEnabled() => $_clearField(1);
}

class SetNewsTrainingConsentResponse extends $pb.GeneratedMessage {
  factory SetNewsTrainingConsentResponse({
    NewsTrainingConsent? consent,
  }) {
    final result = SetNewsTrainingConsentResponse._();
    if (consent != null) result.consent = consent;
    return result;
  }

  SetNewsTrainingConsentResponse._();

  factory SetNewsTrainingConsentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNewsTrainingConsentResponse()..mergeFromBuffer(data, registry);
  factory SetNewsTrainingConsentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetNewsTrainingConsentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetNewsTrainingConsentResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: SetNewsTrainingConsentResponse.$_createMessage)
    ..aOM<NewsTrainingConsent>(1, _omitFieldNames ? '' : 'consent',
        subBuilder: NewsTrainingConsent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNewsTrainingConsentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetNewsTrainingConsentResponse copyWith(
          void Function(SetNewsTrainingConsentResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetNewsTrainingConsentResponse))
          as SetNewsTrainingConsentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetNewsTrainingConsentResponse() / SetNewsTrainingConsentResponse.new instead')
  static SetNewsTrainingConsentResponse create() =>
      SetNewsTrainingConsentResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetNewsTrainingConsentResponse._();
  @$core.override
  SetNewsTrainingConsentResponse createEmptyInstance() =>
      SetNewsTrainingConsentResponse._();
  @$core.pragma('dart2js:noInline')
  static SetNewsTrainingConsentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetNewsTrainingConsentResponse>(
          SetNewsTrainingConsentResponse.$_createMessage);
  static SetNewsTrainingConsentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  NewsTrainingConsent get consent => $_getN(0);
  @$pb.TagNumber(1)
  set consent(NewsTrainingConsent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConsent() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsent() => $_clearField(1);
  @$pb.TagNumber(1)
  NewsTrainingConsent ensureConsent() => $_ensure(0);
}

/// A source as admins see it.
class ManagedNewsSource extends $pb.GeneratedMessage {
  factory ManagedNewsSource({
    $core.String? id,
    $core.String? name,
    $core.String? feedUrl,
    $core.String? siteUrl,
    $core.String? faviconUrl,
    $core.String? language,
    $core.Iterable<$core.String>? defaultTags,
    $core.bool? enabled,
    $core.bool? fromConfig,
    $1.Timestamp? lastFetchedAt,
    $1.Timestamp? lastSuccessAt,
    $core.String? lastError,
    $core.int? consecutiveFailures,
    $1.Timestamp? nextFetchAt,
    $core.int? articleCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    $core.bool? configured,
  }) {
    final result = ManagedNewsSource._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (feedUrl != null) result.feedUrl = feedUrl;
    if (siteUrl != null) result.siteUrl = siteUrl;
    if (faviconUrl != null) result.faviconUrl = faviconUrl;
    if (language != null) result.language = language;
    if (defaultTags != null) result.defaultTags.addAll(defaultTags);
    if (enabled != null) result.enabled = enabled;
    if (fromConfig != null) result.fromConfig = fromConfig;
    if (lastFetchedAt != null) result.lastFetchedAt = lastFetchedAt;
    if (lastSuccessAt != null) result.lastSuccessAt = lastSuccessAt;
    if (lastError != null) result.lastError = lastError;
    if (consecutiveFailures != null)
      result.consecutiveFailures = consecutiveFailures;
    if (nextFetchAt != null) result.nextFetchAt = nextFetchAt;
    if (articleCount != null) result.articleCount = articleCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (configured != null) result.configured = configured;
    return result;
  }

  ManagedNewsSource._();

  factory ManagedNewsSource.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ManagedNewsSource()..mergeFromBuffer(data, registry);
  factory ManagedNewsSource.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ManagedNewsSource()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ManagedNewsSource',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ManagedNewsSource.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'feedUrl')
    ..aOS(4, _omitFieldNames ? '' : 'siteUrl')
    ..aOS(5, _omitFieldNames ? '' : 'faviconUrl')
    ..aOS(6, _omitFieldNames ? '' : 'language')
    ..pPS(7, _omitFieldNames ? '' : 'defaultTags')
    ..aOB(8, _omitFieldNames ? '' : 'enabled')
    ..aOB(9, _omitFieldNames ? '' : 'fromConfig')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'lastFetchedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'lastSuccessAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(12, _omitFieldNames ? '' : 'lastError')
    ..aI(13, _omitFieldNames ? '' : 'consecutiveFailures')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'nextFetchAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(15, _omitFieldNames ? '' : 'articleCount')
    ..aOM<$1.Timestamp>(16, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(18, _omitFieldNames ? '' : 'configured')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ManagedNewsSource clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ManagedNewsSource copyWith(void Function(ManagedNewsSource) updates) =>
      super.copyWith((message) => updates(message as ManagedNewsSource))
          as ManagedNewsSource;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ManagedNewsSource() / ManagedNewsSource.new instead')
  static ManagedNewsSource create() => ManagedNewsSource._();
  static $pb.GeneratedMessage $_createMessage() => ManagedNewsSource._();
  @$core.override
  ManagedNewsSource createEmptyInstance() => ManagedNewsSource._();
  @$core.pragma('dart2js:noInline')
  static ManagedNewsSource getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ManagedNewsSource>(
          ManagedNewsSource.$_createMessage);
  static ManagedNewsSource? _defaultInstance;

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

  /// The RSS/Atom feed that is fetched.
  @$pb.TagNumber(3)
  $core.String get feedUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set feedUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFeedUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearFeedUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get siteUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set siteUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSiteUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearSiteUrl() => $_clearField(4);

  /// Served by this instance's image proxy, like NewsSource.favicon_url.
  @$pb.TagNumber(5)
  $core.String get faviconUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set faviconUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasFaviconUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearFaviconUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get language => $_getSZ(5);
  @$pb.TagNumber(6)
  set language($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLanguage() => $_has(5);
  @$pb.TagNumber(6)
  void clearLanguage() => $_clearField(6);

  /// Tags given to every article of the source.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get defaultTags => $_getList(6);

  /// Disabled sources are not fetched and their articles are not listed.
  @$pb.TagNumber(8)
  $core.bool get enabled => $_getBF(7);
  @$pb.TagNumber(8)
  set enabled($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasEnabled() => $_has(7);
  @$pb.TagNumber(8)
  void clearEnabled() => $_clearField(8);

  /// The source was created from `TOKULY_NEWS_FEEDS`.
  @$pb.TagNumber(9)
  $core.bool get fromConfig => $_getBF(8);
  @$pb.TagNumber(9)
  set fromConfig($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasFromConfig() => $_has(8);
  @$pb.TagNumber(9)
  void clearFromConfig() => $_clearField(9);

  /// Last attempt, successful or not.
  @$pb.TagNumber(10)
  $1.Timestamp get lastFetchedAt => $_getN(9);
  @$pb.TagNumber(10)
  set lastFetchedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLastFetchedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearLastFetchedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureLastFetchedAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get lastSuccessAt => $_getN(10);
  @$pb.TagNumber(11)
  set lastSuccessAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLastSuccessAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearLastSuccessAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureLastSuccessAt() => $_ensure(10);

  /// Why the last attempt failed; empty after a success.
  @$pb.TagNumber(12)
  $core.String get lastError => $_getSZ(11);
  @$pb.TagNumber(12)
  set lastError($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasLastError() => $_has(11);
  @$pb.TagNumber(12)
  void clearLastError() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.int get consecutiveFailures => $_getIZ(12);
  @$pb.TagNumber(13)
  set consecutiveFailures($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasConsecutiveFailures() => $_has(12);
  @$pb.TagNumber(13)
  void clearConsecutiveFailures() => $_clearField(13);

  @$pb.TagNumber(14)
  $1.Timestamp get nextFetchAt => $_getN(13);
  @$pb.TagNumber(14)
  set nextFetchAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasNextFetchAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearNextFetchAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureNextFetchAt() => $_ensure(13);

  /// Articles currently stored for the source.
  @$pb.TagNumber(15)
  $core.int get articleCount => $_getIZ(14);
  @$pb.TagNumber(15)
  set articleCount($core.int value) => $_setSignedInt32(14, value);
  @$pb.TagNumber(15)
  $core.bool hasArticleCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearArticleCount() => $_clearField(15);

  @$pb.TagNumber(16)
  $1.Timestamp get createdAt => $_getN(15);
  @$pb.TagNumber(16)
  set createdAt($1.Timestamp value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasCreatedAt() => $_has(15);
  @$pb.TagNumber(16)
  void clearCreatedAt() => $_clearField(16);
  @$pb.TagNumber(16)
  $1.Timestamp ensureCreatedAt() => $_ensure(15);

  @$pb.TagNumber(17)
  $1.Timestamp get updatedAt => $_getN(16);
  @$pb.TagNumber(17)
  set updatedAt($1.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasUpdatedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearUpdatedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $1.Timestamp ensureUpdatedAt() => $_ensure(16);

  /// The feed is listed in `TOKULY_NEWS_FEEDS` right now, whoever created
  /// the source: it cannot be deleted (`NEWS_SOURCE_CONFIGURED`), only
  /// disabled.
  @$pb.TagNumber(18)
  $core.bool get configured => $_getBF(17);
  @$pb.TagNumber(18)
  set configured($core.bool value) => $_setBool(17, value);
  @$pb.TagNumber(18)
  $core.bool hasConfigured() => $_has(17);
  @$pb.TagNumber(18)
  void clearConfigured() => $_clearField(18);
}

class ListManagedNewsSourcesRequest extends $pb.GeneratedMessage {
  factory ListManagedNewsSourcesRequest() => ListManagedNewsSourcesRequest._();

  ListManagedNewsSourcesRequest._();

  factory ListManagedNewsSourcesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedNewsSourcesRequest()..mergeFromBuffer(data, registry);
  factory ListManagedNewsSourcesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedNewsSourcesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListManagedNewsSourcesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListManagedNewsSourcesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedNewsSourcesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedNewsSourcesRequest copyWith(
          void Function(ListManagedNewsSourcesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListManagedNewsSourcesRequest))
          as ListManagedNewsSourcesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListManagedNewsSourcesRequest() / ListManagedNewsSourcesRequest.new instead')
  static ListManagedNewsSourcesRequest create() =>
      ListManagedNewsSourcesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListManagedNewsSourcesRequest._();
  @$core.override
  ListManagedNewsSourcesRequest createEmptyInstance() =>
      ListManagedNewsSourcesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListManagedNewsSourcesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListManagedNewsSourcesRequest>(
          ListManagedNewsSourcesRequest.$_createMessage);
  static ListManagedNewsSourcesRequest? _defaultInstance;
}

class ListManagedNewsSourcesResponse extends $pb.GeneratedMessage {
  factory ListManagedNewsSourcesResponse({
    $core.Iterable<ManagedNewsSource>? sources,
  }) {
    final result = ListManagedNewsSourcesResponse._();
    if (sources != null) result.sources.addAll(sources);
    return result;
  }

  ListManagedNewsSourcesResponse._();

  factory ListManagedNewsSourcesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedNewsSourcesResponse()..mergeFromBuffer(data, registry);
  factory ListManagedNewsSourcesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedNewsSourcesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListManagedNewsSourcesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: ListManagedNewsSourcesResponse.$_createMessage)
    ..pPM<ManagedNewsSource>(1, _omitFieldNames ? '' : 'sources',
        subBuilder: ManagedNewsSource.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedNewsSourcesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedNewsSourcesResponse copyWith(
          void Function(ListManagedNewsSourcesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListManagedNewsSourcesResponse))
          as ListManagedNewsSourcesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListManagedNewsSourcesResponse() / ListManagedNewsSourcesResponse.new instead')
  static ListManagedNewsSourcesResponse create() =>
      ListManagedNewsSourcesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListManagedNewsSourcesResponse._();
  @$core.override
  ListManagedNewsSourcesResponse createEmptyInstance() =>
      ListManagedNewsSourcesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListManagedNewsSourcesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListManagedNewsSourcesResponse>(
          ListManagedNewsSourcesResponse.$_createMessage);
  static ListManagedNewsSourcesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ManagedNewsSource> get sources => $_getList(0);
}

class CreateNewsSourceRequest extends $pb.GeneratedMessage {
  factory CreateNewsSourceRequest({
    $core.String? feedUrl,
    $core.String? name,
    $core.String? siteUrl,
    $core.String? language,
    $core.Iterable<$core.String>? defaultTags,
    $core.bool? disabled,
  }) {
    final result = CreateNewsSourceRequest._();
    if (feedUrl != null) result.feedUrl = feedUrl;
    if (name != null) result.name = name;
    if (siteUrl != null) result.siteUrl = siteUrl;
    if (language != null) result.language = language;
    if (defaultTags != null) result.defaultTags.addAll(defaultTags);
    if (disabled != null) result.disabled = disabled;
    return result;
  }

  CreateNewsSourceRequest._();

  factory CreateNewsSourceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNewsSourceRequest()..mergeFromBuffer(data, registry);
  factory CreateNewsSourceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNewsSourceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateNewsSourceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: CreateNewsSourceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'feedUrl')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'siteUrl')
    ..aOS(4, _omitFieldNames ? '' : 'language')
    ..pPS(5, _omitFieldNames ? '' : 'defaultTags')
    ..aOB(6, _omitFieldNames ? '' : 'disabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNewsSourceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNewsSourceRequest copyWith(
          void Function(CreateNewsSourceRequest) updates) =>
      super.copyWith((message) => updates(message as CreateNewsSourceRequest))
          as CreateNewsSourceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateNewsSourceRequest() / CreateNewsSourceRequest.new instead')
  static CreateNewsSourceRequest create() => CreateNewsSourceRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateNewsSourceRequest._();
  @$core.override
  CreateNewsSourceRequest createEmptyInstance() => CreateNewsSourceRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateNewsSourceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateNewsSourceRequest>(
          CreateNewsSourceRequest.$_createMessage);
  static CreateNewsSourceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get feedUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set feedUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFeedUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearFeedUrl() => $_clearField(1);

  /// Empty: the feed's host name until the first fetch, then the feed's title.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// Empty: taken from the feed on the first fetch.
  @$pb.TagNumber(3)
  $core.String get siteUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set siteUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSiteUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearSiteUrl() => $_clearField(3);

  /// BCP 47 tag; empty means "ja".
  @$pb.TagNumber(4)
  $core.String get language => $_getSZ(3);
  @$pb.TagNumber(4)
  set language($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLanguage() => $_has(3);
  @$pb.TagNumber(4)
  void clearLanguage() => $_clearField(4);

  /// Tags given to every article of the source.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get defaultTags => $_getList(4);

  /// Create the source without fetching it yet.
  @$pb.TagNumber(6)
  $core.bool get disabled => $_getBF(5);
  @$pb.TagNumber(6)
  set disabled($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDisabled() => $_has(5);
  @$pb.TagNumber(6)
  void clearDisabled() => $_clearField(6);
}

class CreateNewsSourceResponse extends $pb.GeneratedMessage {
  factory CreateNewsSourceResponse({
    ManagedNewsSource? source,
  }) {
    final result = CreateNewsSourceResponse._();
    if (source != null) result.source = source;
    return result;
  }

  CreateNewsSourceResponse._();

  factory CreateNewsSourceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNewsSourceResponse()..mergeFromBuffer(data, registry);
  factory CreateNewsSourceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateNewsSourceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateNewsSourceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: CreateNewsSourceResponse.$_createMessage)
    ..aOM<ManagedNewsSource>(1, _omitFieldNames ? '' : 'source',
        subBuilder: ManagedNewsSource.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNewsSourceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateNewsSourceResponse copyWith(
          void Function(CreateNewsSourceResponse) updates) =>
      super.copyWith((message) => updates(message as CreateNewsSourceResponse))
          as CreateNewsSourceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateNewsSourceResponse() / CreateNewsSourceResponse.new instead')
  static CreateNewsSourceResponse create() => CreateNewsSourceResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateNewsSourceResponse._();
  @$core.override
  CreateNewsSourceResponse createEmptyInstance() =>
      CreateNewsSourceResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateNewsSourceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateNewsSourceResponse>(
          CreateNewsSourceResponse.$_createMessage);
  static CreateNewsSourceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedNewsSource get source => $_getN(0);
  @$pb.TagNumber(1)
  set source(ManagedNewsSource value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedNewsSource ensureSource() => $_ensure(0);
}

/// A list of tags that can be told apart from "not set".
class NewsTagList extends $pb.GeneratedMessage {
  factory NewsTagList({
    $core.Iterable<$core.String>? tags,
  }) {
    final result = NewsTagList._();
    if (tags != null) result.tags.addAll(tags);
    return result;
  }

  NewsTagList._();

  factory NewsTagList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTagList()..mergeFromBuffer(data, registry);
  factory NewsTagList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      NewsTagList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'NewsTagList',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: NewsTagList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'tags')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTagList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  NewsTagList copyWith(void Function(NewsTagList) updates) =>
      super.copyWith((message) => updates(message as NewsTagList))
          as NewsTagList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use NewsTagList() / NewsTagList.new instead')
  static NewsTagList create() => NewsTagList._();
  static $pb.GeneratedMessage $_createMessage() => NewsTagList._();
  @$core.override
  NewsTagList createEmptyInstance() => NewsTagList._();
  @$core.pragma('dart2js:noInline')
  static NewsTagList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<NewsTagList>(
          NewsTagList.$_createMessage);
  static NewsTagList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get tags => $_getList(0);
}

class UpdateNewsSourceRequest extends $pb.GeneratedMessage {
  factory UpdateNewsSourceRequest({
    $core.String? sourceId,
    $core.String? name,
    $core.String? feedUrl,
    $core.String? siteUrl,
    $core.String? language,
    NewsTagList? defaultTags,
    $core.bool? enabled,
  }) {
    final result = UpdateNewsSourceRequest._();
    if (sourceId != null) result.sourceId = sourceId;
    if (name != null) result.name = name;
    if (feedUrl != null) result.feedUrl = feedUrl;
    if (siteUrl != null) result.siteUrl = siteUrl;
    if (language != null) result.language = language;
    if (defaultTags != null) result.defaultTags = defaultTags;
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  UpdateNewsSourceRequest._();

  factory UpdateNewsSourceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateNewsSourceRequest()..mergeFromBuffer(data, registry);
  factory UpdateNewsSourceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateNewsSourceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateNewsSourceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: UpdateNewsSourceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sourceId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'feedUrl')
    ..aOS(4, _omitFieldNames ? '' : 'siteUrl')
    ..aOS(5, _omitFieldNames ? '' : 'language')
    ..aOM<NewsTagList>(6, _omitFieldNames ? '' : 'defaultTags',
        subBuilder: NewsTagList.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateNewsSourceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateNewsSourceRequest copyWith(
          void Function(UpdateNewsSourceRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateNewsSourceRequest))
          as UpdateNewsSourceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateNewsSourceRequest() / UpdateNewsSourceRequest.new instead')
  static UpdateNewsSourceRequest create() => UpdateNewsSourceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateNewsSourceRequest._();
  @$core.override
  UpdateNewsSourceRequest createEmptyInstance() => UpdateNewsSourceRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateNewsSourceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateNewsSourceRequest>(
          UpdateNewsSourceRequest.$_createMessage);
  static UpdateNewsSourceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sourceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sourceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSourceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSourceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get feedUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set feedUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFeedUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearFeedUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get siteUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set siteUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSiteUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearSiteUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get language => $_getSZ(4);
  @$pb.TagNumber(5)
  set language($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLanguage() => $_has(4);
  @$pb.TagNumber(5)
  void clearLanguage() => $_clearField(5);

  /// Replaces the default tags when set.
  @$pb.TagNumber(6)
  NewsTagList get defaultTags => $_getN(5);
  @$pb.TagNumber(6)
  set defaultTags(NewsTagList value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDefaultTags() => $_has(5);
  @$pb.TagNumber(6)
  void clearDefaultTags() => $_clearField(6);
  @$pb.TagNumber(6)
  NewsTagList ensureDefaultTags() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get enabled => $_getBF(6);
  @$pb.TagNumber(7)
  set enabled($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEnabled() => $_has(6);
  @$pb.TagNumber(7)
  void clearEnabled() => $_clearField(7);
}

class UpdateNewsSourceResponse extends $pb.GeneratedMessage {
  factory UpdateNewsSourceResponse({
    ManagedNewsSource? source,
  }) {
    final result = UpdateNewsSourceResponse._();
    if (source != null) result.source = source;
    return result;
  }

  UpdateNewsSourceResponse._();

  factory UpdateNewsSourceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateNewsSourceResponse()..mergeFromBuffer(data, registry);
  factory UpdateNewsSourceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateNewsSourceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateNewsSourceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: UpdateNewsSourceResponse.$_createMessage)
    ..aOM<ManagedNewsSource>(1, _omitFieldNames ? '' : 'source',
        subBuilder: ManagedNewsSource.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateNewsSourceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateNewsSourceResponse copyWith(
          void Function(UpdateNewsSourceResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateNewsSourceResponse))
          as UpdateNewsSourceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateNewsSourceResponse() / UpdateNewsSourceResponse.new instead')
  static UpdateNewsSourceResponse create() => UpdateNewsSourceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateNewsSourceResponse._();
  @$core.override
  UpdateNewsSourceResponse createEmptyInstance() =>
      UpdateNewsSourceResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateNewsSourceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateNewsSourceResponse>(
          UpdateNewsSourceResponse.$_createMessage);
  static UpdateNewsSourceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedNewsSource get source => $_getN(0);
  @$pb.TagNumber(1)
  set source(ManagedNewsSource value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedNewsSource ensureSource() => $_ensure(0);
}

class DeleteNewsSourceRequest extends $pb.GeneratedMessage {
  factory DeleteNewsSourceRequest({
    $core.String? sourceId,
  }) {
    final result = DeleteNewsSourceRequest._();
    if (sourceId != null) result.sourceId = sourceId;
    return result;
  }

  DeleteNewsSourceRequest._();

  factory DeleteNewsSourceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNewsSourceRequest()..mergeFromBuffer(data, registry);
  factory DeleteNewsSourceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNewsSourceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNewsSourceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: DeleteNewsSourceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sourceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNewsSourceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNewsSourceRequest copyWith(
          void Function(DeleteNewsSourceRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteNewsSourceRequest))
          as DeleteNewsSourceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteNewsSourceRequest() / DeleteNewsSourceRequest.new instead')
  static DeleteNewsSourceRequest create() => DeleteNewsSourceRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteNewsSourceRequest._();
  @$core.override
  DeleteNewsSourceRequest createEmptyInstance() => DeleteNewsSourceRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteNewsSourceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteNewsSourceRequest>(
          DeleteNewsSourceRequest.$_createMessage);
  static DeleteNewsSourceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sourceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sourceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSourceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSourceId() => $_clearField(1);
}

class DeleteNewsSourceResponse extends $pb.GeneratedMessage {
  factory DeleteNewsSourceResponse() => DeleteNewsSourceResponse._();

  DeleteNewsSourceResponse._();

  factory DeleteNewsSourceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNewsSourceResponse()..mergeFromBuffer(data, registry);
  factory DeleteNewsSourceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteNewsSourceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteNewsSourceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: DeleteNewsSourceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNewsSourceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteNewsSourceResponse copyWith(
          void Function(DeleteNewsSourceResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteNewsSourceResponse))
          as DeleteNewsSourceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteNewsSourceResponse() / DeleteNewsSourceResponse.new instead')
  static DeleteNewsSourceResponse create() => DeleteNewsSourceResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteNewsSourceResponse._();
  @$core.override
  DeleteNewsSourceResponse createEmptyInstance() =>
      DeleteNewsSourceResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteNewsSourceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteNewsSourceResponse>(
          DeleteNewsSourceResponse.$_createMessage);
  static DeleteNewsSourceResponse? _defaultInstance;
}

class RefreshNewsSourcesRequest extends $pb.GeneratedMessage {
  factory RefreshNewsSourcesRequest({
    $core.String? sourceId,
  }) {
    final result = RefreshNewsSourcesRequest._();
    if (sourceId != null) result.sourceId = sourceId;
    return result;
  }

  RefreshNewsSourcesRequest._();

  factory RefreshNewsSourcesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshNewsSourcesRequest()..mergeFromBuffer(data, registry);
  factory RefreshNewsSourcesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshNewsSourcesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RefreshNewsSourcesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RefreshNewsSourcesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sourceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshNewsSourcesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshNewsSourcesRequest copyWith(
          void Function(RefreshNewsSourcesRequest) updates) =>
      super.copyWith((message) => updates(message as RefreshNewsSourcesRequest))
          as RefreshNewsSourcesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RefreshNewsSourcesRequest() / RefreshNewsSourcesRequest.new instead')
  static RefreshNewsSourcesRequest create() => RefreshNewsSourcesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RefreshNewsSourcesRequest._();
  @$core.override
  RefreshNewsSourcesRequest createEmptyInstance() =>
      RefreshNewsSourcesRequest._();
  @$core.pragma('dart2js:noInline')
  static RefreshNewsSourcesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RefreshNewsSourcesRequest>(
          RefreshNewsSourcesRequest.$_createMessage);
  static RefreshNewsSourcesRequest? _defaultInstance;

  /// Empty: every enabled source.
  @$pb.TagNumber(1)
  $core.String get sourceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sourceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSourceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSourceId() => $_clearField(1);
}

class RefreshNewsSourcesResponse extends $pb.GeneratedMessage {
  factory RefreshNewsSourcesResponse({
    $core.int? queuedCount,
  }) {
    final result = RefreshNewsSourcesResponse._();
    if (queuedCount != null) result.queuedCount = queuedCount;
    return result;
  }

  RefreshNewsSourcesResponse._();

  factory RefreshNewsSourcesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshNewsSourcesResponse()..mergeFromBuffer(data, registry);
  factory RefreshNewsSourcesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RefreshNewsSourcesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RefreshNewsSourcesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RefreshNewsSourcesResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'queuedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshNewsSourcesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RefreshNewsSourcesResponse copyWith(
          void Function(RefreshNewsSourcesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RefreshNewsSourcesResponse))
          as RefreshNewsSourcesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RefreshNewsSourcesResponse() / RefreshNewsSourcesResponse.new instead')
  static RefreshNewsSourcesResponse create() => RefreshNewsSourcesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RefreshNewsSourcesResponse._();
  @$core.override
  RefreshNewsSourcesResponse createEmptyInstance() =>
      RefreshNewsSourcesResponse._();
  @$core.pragma('dart2js:noInline')
  static RefreshNewsSourcesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RefreshNewsSourcesResponse>(
          RefreshNewsSourcesResponse.$_createMessage);
  static RefreshNewsSourcesResponse? _defaultInstance;

  /// Fetches queued.
  @$pb.TagNumber(1)
  $core.int get queuedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set queuedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQueuedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearQueuedCount() => $_clearField(1);
}

class RemoveNewsArticleRequest extends $pb.GeneratedMessage {
  factory RemoveNewsArticleRequest({
    $core.String? articleId,
  }) {
    final result = RemoveNewsArticleRequest._();
    if (articleId != null) result.articleId = articleId;
    return result;
  }

  RemoveNewsArticleRequest._();

  factory RemoveNewsArticleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNewsArticleRequest()..mergeFromBuffer(data, registry);
  factory RemoveNewsArticleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNewsArticleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveNewsArticleRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RemoveNewsArticleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'articleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNewsArticleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNewsArticleRequest copyWith(
          void Function(RemoveNewsArticleRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveNewsArticleRequest))
          as RemoveNewsArticleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveNewsArticleRequest() / RemoveNewsArticleRequest.new instead')
  static RemoveNewsArticleRequest create() => RemoveNewsArticleRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveNewsArticleRequest._();
  @$core.override
  RemoveNewsArticleRequest createEmptyInstance() =>
      RemoveNewsArticleRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveNewsArticleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveNewsArticleRequest>(
          RemoveNewsArticleRequest.$_createMessage);
  static RemoveNewsArticleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get articleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set articleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasArticleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearArticleId() => $_clearField(1);
}

class RemoveNewsArticleResponse extends $pb.GeneratedMessage {
  factory RemoveNewsArticleResponse() => RemoveNewsArticleResponse._();

  RemoveNewsArticleResponse._();

  factory RemoveNewsArticleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNewsArticleResponse()..mergeFromBuffer(data, registry);
  factory RemoveNewsArticleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveNewsArticleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveNewsArticleResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RemoveNewsArticleResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNewsArticleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveNewsArticleResponse copyWith(
          void Function(RemoveNewsArticleResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveNewsArticleResponse))
          as RemoveNewsArticleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveNewsArticleResponse() / RemoveNewsArticleResponse.new instead')
  static RemoveNewsArticleResponse create() => RemoveNewsArticleResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveNewsArticleResponse._();
  @$core.override
  RemoveNewsArticleResponse createEmptyInstance() =>
      RemoveNewsArticleResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveNewsArticleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveNewsArticleResponse>(
          RemoveNewsArticleResponse.$_createMessage);
  static RemoveNewsArticleResponse? _defaultInstance;
}

class GetRecapRequest extends $pb.GeneratedMessage {
  factory GetRecapRequest({
    RecapPeriod? period,
    $core.String? anchorDate,
  }) {
    final result = GetRecapRequest._();
    if (period != null) result.period = period;
    if (anchorDate != null) result.anchorDate = anchorDate;
    return result;
  }

  GetRecapRequest._();

  factory GetRecapRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapRequest()..mergeFromBuffer(data, registry);
  factory GetRecapRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRecapRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetRecapRequest.$_createMessage)
    ..aE<RecapPeriod>(1, _omitFieldNames ? '' : 'period',
        enumValues: RecapPeriod.values)
    ..aOS(2, _omitFieldNames ? '' : 'anchorDate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapRequest copyWith(void Function(GetRecapRequest) updates) =>
      super.copyWith((message) => updates(message as GetRecapRequest))
          as GetRecapRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRecapRequest() / GetRecapRequest.new instead')
  static GetRecapRequest create() => GetRecapRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRecapRequest._();
  @$core.override
  GetRecapRequest createEmptyInstance() => GetRecapRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRecapRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRecapRequest>(
          GetRecapRequest.$_createMessage);
  static GetRecapRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RecapPeriod get period => $_getN(0);
  @$pb.TagNumber(1)
  set period(RecapPeriod value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPeriod() => $_has(0);
  @$pb.TagNumber(1)
  void clearPeriod() => $_clearField(1);

  /// Any day inside the period as `YYYY-MM-DD`; empty means today.
  @$pb.TagNumber(2)
  $core.String get anchorDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set anchorDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAnchorDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnchorDate() => $_clearField(2);
}

class GetRecapResponse extends $pb.GeneratedMessage {
  factory GetRecapResponse({
    Recap? recap,
  }) {
    final result = GetRecapResponse._();
    if (recap != null) result.recap = recap;
    return result;
  }

  GetRecapResponse._();

  factory GetRecapResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapResponse()..mergeFromBuffer(data, registry);
  factory GetRecapResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRecapResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: GetRecapResponse.$_createMessage)
    ..aOM<Recap>(1, _omitFieldNames ? '' : 'recap',
        subBuilder: Recap.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapResponse copyWith(void Function(GetRecapResponse) updates) =>
      super.copyWith((message) => updates(message as GetRecapResponse))
          as GetRecapResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRecapResponse() / GetRecapResponse.new instead')
  static GetRecapResponse create() => GetRecapResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRecapResponse._();
  @$core.override
  GetRecapResponse createEmptyInstance() => GetRecapResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRecapResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRecapResponse>(
          GetRecapResponse.$_createMessage);
  static GetRecapResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Recap get recap => $_getN(0);
  @$pb.TagNumber(1)
  set recap(Recap value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRecap() => $_has(0);
  @$pb.TagNumber(1)
  void clearRecap() => $_clearField(1);
  @$pb.TagNumber(1)
  Recap ensureRecap() => $_ensure(0);
}

class Recap extends $pb.GeneratedMessage {
  factory Recap({
    RecapPeriod? period,
    $core.String? title,
    $core.String? startDate,
    $core.String? endDate,
    $core.String? timeZone,
    $core.bool? complete,
    $core.int? activityCount,
    $core.int? activeDayCount,
    $core.Iterable<RecapKindCount>? kinds,
    $core.int? bumpCount,
    RecapFriend? mostBumpedFriend,
    $core.Iterable<RecapFriend>? topBumpFriends,
    $core.int? newFriendCount,
    $core.Iterable<$0.UserSummary>? newFriends,
    $core.int? placeCount,
    $core.Iterable<$core.String>? placeNames,
    $core.int? regionCount,
    $core.Iterable<$core.String>? regionNames,
    $core.int? areaCount,
    RecapDay? busiestDay,
    $core.Iterable<RecapDay>? days,
    $core.Iterable<RecapHighlight>? highlights,
    $1.Timestamp? generatedAt,
  }) {
    final result = Recap._();
    if (period != null) result.period = period;
    if (title != null) result.title = title;
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (timeZone != null) result.timeZone = timeZone;
    if (complete != null) result.complete = complete;
    if (activityCount != null) result.activityCount = activityCount;
    if (activeDayCount != null) result.activeDayCount = activeDayCount;
    if (kinds != null) result.kinds.addAll(kinds);
    if (bumpCount != null) result.bumpCount = bumpCount;
    if (mostBumpedFriend != null) result.mostBumpedFriend = mostBumpedFriend;
    if (topBumpFriends != null) result.topBumpFriends.addAll(topBumpFriends);
    if (newFriendCount != null) result.newFriendCount = newFriendCount;
    if (newFriends != null) result.newFriends.addAll(newFriends);
    if (placeCount != null) result.placeCount = placeCount;
    if (placeNames != null) result.placeNames.addAll(placeNames);
    if (regionCount != null) result.regionCount = regionCount;
    if (regionNames != null) result.regionNames.addAll(regionNames);
    if (areaCount != null) result.areaCount = areaCount;
    if (busiestDay != null) result.busiestDay = busiestDay;
    if (days != null) result.days.addAll(days);
    if (highlights != null) result.highlights.addAll(highlights);
    if (generatedAt != null) result.generatedAt = generatedAt;
    return result;
  }

  Recap._();

  factory Recap.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Recap()..mergeFromBuffer(data, registry);
  factory Recap.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Recap()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Recap',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: Recap.$_createMessage)
    ..aE<RecapPeriod>(1, _omitFieldNames ? '' : 'period',
        enumValues: RecapPeriod.values)
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'startDate')
    ..aOS(4, _omitFieldNames ? '' : 'endDate')
    ..aOS(5, _omitFieldNames ? '' : 'timeZone')
    ..aOB(6, _omitFieldNames ? '' : 'complete')
    ..aI(7, _omitFieldNames ? '' : 'activityCount')
    ..aI(8, _omitFieldNames ? '' : 'activeDayCount')
    ..pPM<RecapKindCount>(9, _omitFieldNames ? '' : 'kinds',
        subBuilder: RecapKindCount.$_createMessage)
    ..aI(10, _omitFieldNames ? '' : 'bumpCount')
    ..aOM<RecapFriend>(11, _omitFieldNames ? '' : 'mostBumpedFriend',
        subBuilder: RecapFriend.$_createMessage)
    ..pPM<RecapFriend>(12, _omitFieldNames ? '' : 'topBumpFriends',
        subBuilder: RecapFriend.$_createMessage)
    ..aI(13, _omitFieldNames ? '' : 'newFriendCount')
    ..pPM<$0.UserSummary>(14, _omitFieldNames ? '' : 'newFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(15, _omitFieldNames ? '' : 'placeCount')
    ..pPS(16, _omitFieldNames ? '' : 'placeNames')
    ..aI(17, _omitFieldNames ? '' : 'regionCount')
    ..pPS(18, _omitFieldNames ? '' : 'regionNames')
    ..aI(19, _omitFieldNames ? '' : 'areaCount')
    ..aOM<RecapDay>(20, _omitFieldNames ? '' : 'busiestDay',
        subBuilder: RecapDay.$_createMessage)
    ..pPM<RecapDay>(21, _omitFieldNames ? '' : 'days',
        subBuilder: RecapDay.$_createMessage)
    ..pPM<RecapHighlight>(22, _omitFieldNames ? '' : 'highlights',
        subBuilder: RecapHighlight.$_createMessage)
    ..aOM<$1.Timestamp>(23, _omitFieldNames ? '' : 'generatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Recap clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Recap copyWith(void Function(Recap) updates) =>
      super.copyWith((message) => updates(message as Recap)) as Recap;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Recap() / Recap.new instead')
  static Recap create() => Recap._();
  static $pb.GeneratedMessage $_createMessage() => Recap._();
  @$core.override
  Recap createEmptyInstance() => Recap._();
  @$core.pragma('dart2js:noInline')
  static Recap getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Recap>(Recap.$_createMessage);
  static Recap? _defaultInstance;

  @$pb.TagNumber(1)
  RecapPeriod get period => $_getN(0);
  @$pb.TagNumber(1)
  set period(RecapPeriod value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPeriod() => $_has(0);
  @$pb.TagNumber(1)
  void clearPeriod() => $_clearField(1);

  /// Title in the caller's language, e.g. "2026年10月のまとめ".
  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// First and last day of the period (`YYYY-MM-DD`, both inclusive) in `time_zone`.
  @$pb.TagNumber(3)
  $core.String get startDate => $_getSZ(2);
  @$pb.TagNumber(3)
  set startDate($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStartDate() => $_has(2);
  @$pb.TagNumber(3)
  void clearStartDate() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get endDate => $_getSZ(3);
  @$pb.TagNumber(4)
  set endDate($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEndDate() => $_has(3);
  @$pb.TagNumber(4)
  void clearEndDate() => $_clearField(4);

  /// IANA time zone the days are counted in (the caller's).
  @$pb.TagNumber(5)
  $core.String get timeZone => $_getSZ(4);
  @$pb.TagNumber(5)
  set timeZone($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTimeZone() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimeZone() => $_clearField(5);

  /// The period is over; the numbers will not grow anymore.
  @$pb.TagNumber(6)
  $core.bool get complete => $_getBF(5);
  @$pb.TagNumber(6)
  set complete($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasComplete() => $_has(5);
  @$pb.TagNumber(6)
  void clearComplete() => $_clearField(6);

  /// Entries in the caller's log during the period.
  @$pb.TagNumber(7)
  $core.int get activityCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set activityCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasActivityCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearActivityCount() => $_clearField(7);

  /// Days with at least one entry.
  @$pb.TagNumber(8)
  $core.int get activeDayCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set activeDayCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasActiveDayCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearActiveDayCount() => $_clearField(8);

  /// Entries per kind, most frequent first.
  @$pb.TagNumber(9)
  $pb.PbList<RecapKindCount> get kinds => $_getList(8);

  @$pb.TagNumber(10)
  $core.int get bumpCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set bumpCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasBumpCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearBumpCount() => $_clearField(10);

  /// The friend the caller bumped most; unset without bumps.
  @$pb.TagNumber(11)
  RecapFriend get mostBumpedFriend => $_getN(10);
  @$pb.TagNumber(11)
  set mostBumpedFriend(RecapFriend value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasMostBumpedFriend() => $_has(10);
  @$pb.TagNumber(11)
  void clearMostBumpedFriend() => $_clearField(11);
  @$pb.TagNumber(11)
  RecapFriend ensureMostBumpedFriend() => $_ensure(10);

  /// Up to 5 friends by number of bumps, the most bumped first.
  @$pb.TagNumber(12)
  $pb.PbList<RecapFriend> get topBumpFriends => $_getList(11);

  @$pb.TagNumber(13)
  $core.int get newFriendCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set newFriendCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasNewFriendCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearNewFriendCount() => $_clearField(13);

  /// Up to 12 of the new friends, the most recent first.
  @$pb.TagNumber(14)
  $pb.PbList<$0.UserSummary> get newFriends => $_getList(13);

  /// Distinct places the caller's entries refer to.
  @$pb.TagNumber(15)
  $core.int get placeCount => $_getIZ(14);
  @$pb.TagNumber(15)
  set placeCount($core.int value) => $_setSignedInt32(14, value);
  @$pb.TagNumber(15)
  $core.bool hasPlaceCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearPlaceCount() => $_clearField(15);

  /// Names of up to 10 of those places, the most frequent first.
  @$pb.TagNumber(16)
  $pb.PbList<$core.String> get placeNames => $_getList(15);

  /// Distinct regions newly explored.
  @$pb.TagNumber(17)
  $core.int get regionCount => $_getIZ(16);
  @$pb.TagNumber(17)
  set regionCount($core.int value) => $_setSignedInt32(16, value);
  @$pb.TagNumber(17)
  $core.bool hasRegionCount() => $_has(16);
  @$pb.TagNumber(17)
  void clearRegionCount() => $_clearField(17);

  @$pb.TagNumber(18)
  $pb.PbList<$core.String> get regionNames => $_getList(17);

  /// Distinct areas (roughly 1 km cells) where something happened.
  @$pb.TagNumber(19)
  $core.int get areaCount => $_getIZ(18);
  @$pb.TagNumber(19)
  set areaCount($core.int value) => $_setSignedInt32(18, value);
  @$pb.TagNumber(19)
  $core.bool hasAreaCount() => $_has(18);
  @$pb.TagNumber(19)
  void clearAreaCount() => $_clearField(19);

  /// The day with the most entries; unset for an empty period.
  @$pb.TagNumber(20)
  RecapDay get busiestDay => $_getN(19);
  @$pb.TagNumber(20)
  set busiestDay(RecapDay value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasBusiestDay() => $_has(19);
  @$pb.TagNumber(20)
  void clearBusiestDay() => $_clearField(20);
  @$pb.TagNumber(20)
  RecapDay ensureBusiestDay() => $_ensure(19);

  /// Every day with at least one entry, in order (for a calendar heat map).
  @$pb.TagNumber(21)
  $pb.PbList<RecapDay> get days => $_getList(20);

  /// Ready-made sentences in the caller's language, most interesting first.
  @$pb.TagNumber(22)
  $pb.PbList<RecapHighlight> get highlights => $_getList(21);

  @$pb.TagNumber(23)
  $1.Timestamp get generatedAt => $_getN(22);
  @$pb.TagNumber(23)
  set generatedAt($1.Timestamp value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasGeneratedAt() => $_has(22);
  @$pb.TagNumber(23)
  void clearGeneratedAt() => $_clearField(23);
  @$pb.TagNumber(23)
  $1.Timestamp ensureGeneratedAt() => $_ensure(22);
}

class RecapKindCount extends $pb.GeneratedMessage {
  factory RecapKindCount({
    $core.String? kind,
    $core.String? label,
    $core.int? count,
  }) {
    final result = RecapKindCount._();
    if (kind != null) result.kind = kind;
    if (label != null) result.label = label;
    if (count != null) result.count = count;
    return result;
  }

  RecapKindCount._();

  factory RecapKindCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapKindCount()..mergeFromBuffer(data, registry);
  factory RecapKindCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapKindCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecapKindCount',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecapKindCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'kind')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aI(3, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapKindCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapKindCount copyWith(void Function(RecapKindCount) updates) =>
      super.copyWith((message) => updates(message as RecapKindCount))
          as RecapKindCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecapKindCount() / RecapKindCount.new instead')
  static RecapKindCount create() => RecapKindCount._();
  static $pb.GeneratedMessage $_createMessage() => RecapKindCount._();
  @$core.override
  RecapKindCount createEmptyInstance() => RecapKindCount._();
  @$core.pragma('dart2js:noInline')
  static RecapKindCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecapKindCount>(
          RecapKindCount.$_createMessage);
  static RecapKindCount? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get kind => $_getSZ(0);
  @$pb.TagNumber(1)
  set kind($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Name of the kind in the caller's language.
  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get count => $_getIZ(2);
  @$pb.TagNumber(3)
  set count($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearCount() => $_clearField(3);
}

class RecapFriend extends $pb.GeneratedMessage {
  factory RecapFriend({
    $0.UserSummary? user,
    $core.int? count,
  }) {
    final result = RecapFriend._();
    if (user != null) result.user = user;
    if (count != null) result.count = count;
    return result;
  }

  RecapFriend._();

  factory RecapFriend.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapFriend()..mergeFromBuffer(data, registry);
  factory RecapFriend.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapFriend()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecapFriend',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecapFriend.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapFriend clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapFriend copyWith(void Function(RecapFriend) updates) =>
      super.copyWith((message) => updates(message as RecapFriend))
          as RecapFriend;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecapFriend() / RecapFriend.new instead')
  static RecapFriend create() => RecapFriend._();
  static $pb.GeneratedMessage $_createMessage() => RecapFriend._();
  @$core.override
  RecapFriend createEmptyInstance() => RecapFriend._();
  @$core.pragma('dart2js:noInline')
  static RecapFriend getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecapFriend>(
          RecapFriend.$_createMessage);
  static RecapFriend? _defaultInstance;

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
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class RecapDay extends $pb.GeneratedMessage {
  factory RecapDay({
    $core.String? date,
    $core.int? count,
  }) {
    final result = RecapDay._();
    if (date != null) result.date = date;
    if (count != null) result.count = count;
    return result;
  }

  RecapDay._();

  factory RecapDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapDay()..mergeFromBuffer(data, registry);
  factory RecapDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecapDay',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecapDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapDay copyWith(void Function(RecapDay) updates) =>
      super.copyWith((message) => updates(message as RecapDay)) as RecapDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecapDay() / RecapDay.new instead')
  static RecapDay create() => RecapDay._();
  static $pb.GeneratedMessage $_createMessage() => RecapDay._();
  @$core.override
  RecapDay createEmptyInstance() => RecapDay._();
  @$core.pragma('dart2js:noInline')
  static RecapDay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RecapDay>(RecapDay.$_createMessage);
  static RecapDay? _defaultInstance;

  /// `YYYY-MM-DD` in the recap's time zone.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

/// One line of a recap, e.g. "一番バンプした友達はさくらさん！(12回)".
class RecapHighlight extends $pb.GeneratedMessage {
  factory RecapHighlight({
    RecapHighlightType? type,
    $core.String? text,
    $core.int? value,
  }) {
    final result = RecapHighlight._();
    if (type != null) result.type = type;
    if (text != null) result.text = text;
    if (value != null) result.value = value;
    return result;
  }

  RecapHighlight._();

  factory RecapHighlight.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapHighlight()..mergeFromBuffer(data, registry);
  factory RecapHighlight.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecapHighlight()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecapHighlight',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.feed.v1'),
      createEmptyInstance: RecapHighlight.$_createMessage)
    ..aE<RecapHighlightType>(1, _omitFieldNames ? '' : 'type',
        enumValues: RecapHighlightType.values)
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aI(3, _omitFieldNames ? '' : 'value')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapHighlight clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecapHighlight copyWith(void Function(RecapHighlight) updates) =>
      super.copyWith((message) => updates(message as RecapHighlight))
          as RecapHighlight;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecapHighlight() / RecapHighlight.new instead')
  static RecapHighlight create() => RecapHighlight._();
  static $pb.GeneratedMessage $_createMessage() => RecapHighlight._();
  @$core.override
  RecapHighlight createEmptyInstance() => RecapHighlight._();
  @$core.pragma('dart2js:noInline')
  static RecapHighlight getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecapHighlight>(
          RecapHighlight.$_createMessage);
  static RecapHighlight? _defaultInstance;

  @$pb.TagNumber(1)
  RecapHighlightType get type => $_getN(0);
  @$pb.TagNumber(1)
  set type(RecapHighlightType value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// The number the sentence is about, for count-up animations.
  @$pb.TagNumber(3)
  $core.int get value => $_getIZ(2);
  @$pb.TagNumber(3)
  set value($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasValue() => $_has(2);
  @$pb.TagNumber(3)
  void clearValue() => $_clearField(3);
}

/// The activity log, the profile activity list and the friends' feed.
class ActivityServiceApi {
  final $pb.RpcClient _client;

  ActivityServiceApi(this._client);

  /// The caller's own log: everything they did, private entries included,
  /// newest first. Clients group the entries by day.
  /// Errors: INVALID_KIND, INVALID_RANGE.
  $async.Future<ListMyActivityResponse> listMyActivity(
          $pb.ClientContext? ctx, ListMyActivityRequest request) =>
      _client.invoke<ListMyActivityResponse>(ctx, 'ActivityService',
          'ListMyActivity', request, ListMyActivityResponse());

  /// Removes one entry of the caller's log. It disappears everywhere: the
  /// profile, friends' feeds, map stories and recaps.
  /// Errors: ACTIVITY_NOT_FOUND.
  $async.Future<DeleteActivityResponse> deleteActivity(
          $pb.ClientContext? ctx, DeleteActivityRequest request) =>
      _client.invoke<DeleteActivityResponse>(ctx, 'ActivityService',
          'DeleteActivity', request, DeleteActivityResponse());

  /// Removes the caller's entries inside a time range, optionally only those
  /// of one kind. Errors: RANGE_REQUIRED, INVALID_RANGE, INVALID_KIND,
  /// RATE_LIMITED.
  $async.Future<ClearActivityResponse> clearActivity(
          $pb.ClientContext? ctx, ClearActivityRequest request) =>
      _client.invoke<ClearActivityResponse>(ctx, 'ActivityService',
          'ClearActivity', request, ClearActivityResponse());

  /// The activity list on a profile, newest first, as far as the caller may
  /// see it: the owner sees everything, friends see friends-only and public
  /// entries, everyone else (signed in or not) only public ones. Kinds the
  /// owner hid are left out for everyone but the owner.
  /// Errors: INVALID_KIND, USER_NOT_FOUND (also when either side blocked the
  /// other).
  $async.Future<ListUserActivityResponse> listUserActivity(
          $pb.ClientContext? ctx, ListUserActivityRequest request) =>
      _client.invoke<ListUserActivityResponse>(ctx, 'ActivityService',
          'ListUserActivity', request, ListUserActivityResponse());

  /// What the caller's friends have been doing, newest first. Entries of the
  /// same kind by the same friend in quick succession are collapsed into one
  /// card. Errors: INVALID_KIND.
  $async.Future<ListFriendsActivityResponse> listFriendsActivity(
          $pb.ClientContext? ctx, ListFriendsActivityRequest request) =>
      _client.invoke<ListFriendsActivityResponse>(ctx, 'ActivityService',
          'ListFriendsActivity', request, ListFriendsActivityResponse());

  /// Which kinds of the caller's activity friends get to see.
  $async.Future<GetActivityPreferencesResponse> getActivityPreferences(
          $pb.ClientContext? ctx, GetActivityPreferencesRequest request) =>
      _client.invoke<GetActivityPreferencesResponse>(ctx, 'ActivityService',
          'GetActivityPreferences', request, GetActivityPreferencesResponse());

  /// Hides a kind of activity from everyone but the caller, or shows it
  /// again. Applies to past entries too; nothing is deleted. Hiding a kind
  /// prefix (`geo`) covers everything below it; a kind covered that way can
  /// only be shown again by showing the prefix.
  /// Errors: INVALID_KIND, TOO_MANY_HIDDEN_KINDS, KIND_HIDDEN_BY_PREFIX,
  /// RATE_LIMITED.
  $async.Future<SetActivityKindVisibilityResponse> setActivityKindVisibility(
          $pb.ClientContext? ctx, SetActivityKindVisibilityRequest request) =>
      _client.invoke<SetActivityKindVisibilityResponse>(
          ctx,
          'ActivityService',
          'SetActivityKindVisibility',
          request,
          SetActivityKindVisibilityResponse());
}

/// Map stories: what friends did somewhere during the last 48 hours, built
/// automatically from their activity. Nobody is told who watched.
class MapStoryServiceApi {
  final $pb.RpcClient _client;

  MapStoryServiceApi(this._client);

  /// The reels of the caller's friends: reels with something unseen first,
  /// then by recency. Also returns the caller's own reel, as friends see it.
  /// Errors: USER_NOT_FOUND (the requested user is neither the caller nor a
  /// friend of theirs; a friend without stories gives an empty list).
  $async.Future<ListMapStoriesResponse> listMapStories(
          $pb.ClientContext? ctx, ListMapStoriesRequest request) =>
      _client.invoke<ListMapStoriesResponse>(ctx, 'MapStoryService',
          'ListMapStories', request, ListMapStoriesResponse());

  /// Which friends have map stories, and how many the caller has not seen:
  /// the row of avatars above the map.
  $async.Future<GetMapStoryTrayResponse> getMapStoryTray(
          $pb.ClientContext? ctx, GetMapStoryTrayRequest request) =>
      _client.invoke<GetMapStoryTrayResponse>(ctx, 'MapStoryService',
          'GetMapStoryTray', request, GetMapStoryTrayResponse());

  /// Remembers that the caller watched these story items. Items that are not
  /// (or no longer) visible to the caller as a map story are ignored.
  /// Errors: RATE_LIMITED.
  $async.Future<MarkMapStorySeenResponse> markMapStorySeen(
          $pb.ClientContext? ctx, MarkMapStorySeenRequest request) =>
      _client.invoke<MarkMapStorySeenResponse>(ctx, 'MapStoryService',
          'MarkMapStorySeen', request, MarkMapStorySeenResponse());
}

/// The home screen timeline.
class HomeFeedServiceApi {
  final $pb.RpcClient _client;

  HomeFeedServiceApi(this._client);

  /// One mixed timeline of the caller's friends' notes, stories, lives,
  /// videos, shorts, bumps and new places, as typed cards. Ordered by recency,
  /// with bursts collapsed, duplicates of the same subject dropped and cards
  /// of one person spread out so nobody fills the screen alone.
  $async.Future<ListHomeFeedResponse> listHomeFeed(
          $pb.ClientContext? ctx, ListHomeFeedRequest request) =>
      _client.invoke<ListHomeFeedResponse>(ctx, 'HomeFeedService',
          'ListHomeFeed', request, ListHomeFeedResponse());
}

/// News articles collected from RSS/Atom feeds, ranked for each reader.
///
/// Opening an article (`RecordNewsClick`) and explicit feedback raise or lower
/// the reader's interest in the article's tags; interests fade over time. The
/// recommended order mixes in a share of random recent articles, each flagged
/// `random_pick`, so readers keep seeing things outside their bubble.
class NewsServiceApi {
  final $pb.RpcClient _client;

  NewsServiceApi(this._client);

  /// A page of articles. Signed-in readers get the recommended order unless
  /// they ask for the latest; anonymous readers, and any request filtered by
  /// tag or source, get the latest first. A cursor continues the list it came
  /// from: keep the order and the filters the same while paging.
  /// Errors: INVALID_TAG, INVALID_LANGUAGE.
  $async.Future<ListNewsResponse> listNews(
          $pb.ClientContext? ctx, ListNewsRequest request) =>
      _client.invoke<ListNewsResponse>(
          ctx, 'NewsService', 'ListNews', request, ListNewsResponse());

  /// One article with its tags and source (the "about this news" sheet).
  /// Public. Errors: NEWS_ARTICLE_NOT_FOUND.
  $async.Future<GetNewsArticleResponse> getNewsArticle(
          $pb.ClientContext? ctx, GetNewsArticleRequest request) =>
      _client.invoke<GetNewsArticleResponse>(ctx, 'NewsService',
          'GetNewsArticle', request, GetNewsArticleResponse());

  /// Records that the reader opened an article. For signed-in readers the
  /// first click on an article raises their interest in its tags. Public.
  /// Errors: NEWS_ARTICLE_NOT_FOUND, RATE_LIMITED.
  $async.Future<RecordNewsClickResponse> recordNewsClick(
          $pb.ClientContext? ctx, RecordNewsClickRequest request) =>
      _client.invoke<RecordNewsClickResponse>(ctx, 'NewsService',
          'RecordNewsClick', request, RecordNewsClickResponse());

  /// "More like this" / "less like this" on an article; UNSPECIFIED takes the
  /// feedback back. Errors: INVALID_FEEDBACK, NEWS_ARTICLE_NOT_FOUND,
  /// RATE_LIMITED.
  $async.Future<SendNewsFeedbackResponse> sendNewsFeedback(
          $pb.ClientContext? ctx, SendNewsFeedbackRequest request) =>
      _client.invoke<SendNewsFeedbackResponse>(ctx, 'NewsService',
          'SendNewsFeedback', request, SendNewsFeedbackResponse());

  /// The reader's strongest interests (signed in), and the tags most common
  /// among recent articles (everyone).
  $async.Future<ListNewsTagsResponse> listNewsTags(
          $pb.ClientContext? ctx, ListNewsTagsRequest request) =>
      _client.invoke<ListNewsTagsResponse>(
          ctx, 'NewsService', 'ListNewsTags', request, ListNewsTagsResponse());

  /// Forgets the reader's interests and feedback, optionally the click
  /// history too. Recommendations start from scratch.
  $async.Future<ResetNewsInterestsResponse> resetNewsInterests(
          $pb.ClientContext? ctx, ResetNewsInterestsRequest request) =>
      _client.invoke<ResetNewsInterestsResponse>(ctx, 'NewsService',
          'ResetNewsInterests', request, ResetNewsInterestsResponse());

  /// The sources articles come from, for filters. Public.
  $async.Future<ListNewsSourcesResponse> listNewsSources(
          $pb.ClientContext? ctx, ListNewsSourcesRequest request) =>
      _client.invoke<ListNewsSourcesResponse>(ctx, 'NewsService',
          'ListNewsSources', request, ListNewsSourcesResponse());

  /// Whether the reader lets their clicks train the recommender.
  $async.Future<GetNewsTrainingConsentResponse> getNewsTrainingConsent(
          $pb.ClientContext? ctx, GetNewsTrainingConsentRequest request) =>
      _client.invoke<GetNewsTrainingConsentResponse>(ctx, 'NewsService',
          'GetNewsTrainingConsent', request, GetNewsTrainingConsentResponse());

  /// Turns it on or off. Off holds for every export made afterwards; on again
  /// counts only the clicks from then on.
  /// Errors: NEWS_TRAINING_MINORS.
  $async.Future<SetNewsTrainingConsentResponse> setNewsTrainingConsent(
          $pb.ClientContext? ctx, SetNewsTrainingConsentRequest request) =>
      _client.invoke<SetNewsTrainingConsentResponse>(ctx, 'NewsService',
          'SetNewsTrainingConsent', request, SetNewsTrainingConsentResponse());
}

/// News source management. Every RPC needs the `admin` role, except
/// `RemoveNewsArticle`, which moderators may call too.
class NewsAdminServiceApi {
  final $pb.RpcClient _client;

  NewsAdminServiceApi(this._client);

  /// Every source with its fetch state.
  $async.Future<ListManagedNewsSourcesResponse> listManagedNewsSources(
          $pb.ClientContext? ctx, ListManagedNewsSourcesRequest request) =>
      _client.invoke<ListManagedNewsSourcesResponse>(ctx, 'NewsAdminService',
          'ListManagedNewsSources', request, ListManagedNewsSourcesResponse());

  /// Adds an RSS/Atom feed and queues its first fetch.
  /// Errors: INVALID_FEED_URL, FEED_URL_NOT_ALLOWED (not http(s), credentials
  /// in the URL, a non-default port, or a private address), INVALID_NAME,
  /// INVALID_SITE_URL, INVALID_LANGUAGE, INVALID_TAG, TOO_MANY_TAGS,
  /// NEWS_SOURCE_EXISTS, TOO_MANY_NEWS_SOURCES.
  $async.Future<CreateNewsSourceResponse> createNewsSource(
          $pb.ClientContext? ctx, CreateNewsSourceRequest request) =>
      _client.invoke<CreateNewsSourceResponse>(ctx, 'NewsAdminService',
          'CreateNewsSource', request, CreateNewsSourceResponse());

  /// Changes a source. A new feed URL forgets the conditional-request state
  /// and queues a fetch; so does switching a source back on. An empty name or
  /// site URL hands that field back to the feed. Errors: NEWS_SOURCE_NOT_FOUND
  /// plus those of CreateNewsSource.
  $async.Future<UpdateNewsSourceResponse> updateNewsSource(
          $pb.ClientContext? ctx, UpdateNewsSourceRequest request) =>
      _client.invoke<UpdateNewsSourceResponse>(ctx, 'NewsAdminService',
          'UpdateNewsSource', request, UpdateNewsSourceResponse());

  /// Removes a source together with its articles. A source whose feed is
  /// listed in the `TOKULY_NEWS_FEEDS` setting (`configured`) cannot be
  /// deleted: the server creates those on every start, so it would come back
  /// empty. Disable it instead (`UpdateNewsSource` with `enabled = false`: it
  /// is no longer fetched and its articles are no longer listed), or take
  /// the feed out of the setting first.
  /// Errors: NEWS_SOURCE_NOT_FOUND, NEWS_SOURCE_CONFIGURED (failed
  /// precondition).
  $async.Future<DeleteNewsSourceResponse> deleteNewsSource(
          $pb.ClientContext? ctx, DeleteNewsSourceRequest request) =>
      _client.invoke<DeleteNewsSourceResponse>(ctx, 'NewsAdminService',
          'DeleteNewsSource', request, DeleteNewsSourceResponse());

  /// Queues a fetch of one source, or of every enabled source, right away.
  /// Errors: NEWS_SOURCE_NOT_FOUND, NEWS_SOURCE_DISABLED, RATE_LIMITED.
  $async.Future<RefreshNewsSourcesResponse> refreshNewsSources(
          $pb.ClientContext? ctx, RefreshNewsSourcesRequest request) =>
      _client.invoke<RefreshNewsSourcesResponse>(ctx, 'NewsAdminService',
          'RefreshNewsSources', request, RefreshNewsSourcesResponse());

  /// Takes one article out of every list and out of search (roles: `admin`,
  /// `moderator`). It is not fetched again. Errors: NEWS_ARTICLE_NOT_FOUND.
  $async.Future<RemoveNewsArticleResponse> removeNewsArticle(
          $pb.ClientContext? ctx, RemoveNewsArticleRequest request) =>
      _client.invoke<RemoveNewsArticleResponse>(ctx, 'NewsAdminService',
          'RemoveNewsArticle', request, RemoveNewsArticleResponse());
}

/// "Your month / your year on Tokuly": numbers and highlights from the
/// caller's own activity log.
class RecapServiceApi {
  final $pb.RpcClient _client;

  RecapServiceApi(this._client);

  /// The recap of the month or year containing `anchor_date`, in the caller's
  /// time zone. A period that is still running is recapped so far.
  /// Errors: PERIOD_REQUIRED, INVALID_DATE, RECAP_IN_FUTURE, RATE_LIMITED (too
  /// many recaps that were not cached and had to be computed).
  $async.Future<GetRecapResponse> getRecap(
          $pb.ClientContext? ctx, GetRecapRequest request) =>
      _client.invoke<GetRecapResponse>(
          ctx, 'RecapService', 'GetRecap', request, GetRecapResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
