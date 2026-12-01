// This is a generated file - do not edit.
//
// Generated from tokuly/spaces/v1/spaces.proto.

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
import 'spaces.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'spaces.pbenum.dart';

/// An audio room.
class Space extends $pb.GeneratedMessage {
  factory Space({
    $core.String? id,
    $core.String? title,
    $core.Iterable<$core.String>? tags,
    $core.String? language,
    SpaceAudience? audience,
    SpaceState? state,
    $0.UserSummary? host,
    $1.Timestamp? scheduledAt,
    $1.Timestamp? startedAt,
    $1.Timestamp? endedAt,
    SpaceEndReason? endReason,
    $core.int? listenerCount,
    $core.int? speakerCount,
    $core.int? handCount,
    $core.int? peakListeners,
    $core.int? totalListeners,
    $core.int? maxSpeakers,
    SpacePin? pin,
    $core.Iterable<SpaceParticipant>? stage,
    $core.int? reminderCount,
    $1.Timestamp? createdAt,
    SpaceViewer? viewer,
    $core.Iterable<$0.UserSummary>? friendsInside,
  }) {
    final result = Space._();
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (tags != null) result.tags.addAll(tags);
    if (language != null) result.language = language;
    if (audience != null) result.audience = audience;
    if (state != null) result.state = state;
    if (host != null) result.host = host;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (startedAt != null) result.startedAt = startedAt;
    if (endedAt != null) result.endedAt = endedAt;
    if (endReason != null) result.endReason = endReason;
    if (listenerCount != null) result.listenerCount = listenerCount;
    if (speakerCount != null) result.speakerCount = speakerCount;
    if (handCount != null) result.handCount = handCount;
    if (peakListeners != null) result.peakListeners = peakListeners;
    if (totalListeners != null) result.totalListeners = totalListeners;
    if (maxSpeakers != null) result.maxSpeakers = maxSpeakers;
    if (pin != null) result.pin = pin;
    if (stage != null) result.stage.addAll(stage);
    if (reminderCount != null) result.reminderCount = reminderCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (viewer != null) result.viewer = viewer;
    if (friendsInside != null) result.friendsInside.addAll(friendsInside);
    return result;
  }

  Space._();

  factory Space.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Space()..mergeFromBuffer(data, registry);
  factory Space.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Space()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Space',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: Space.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..pPS(3, _omitFieldNames ? '' : 'tags')
    ..aOS(4, _omitFieldNames ? '' : 'language')
    ..aE<SpaceAudience>(5, _omitFieldNames ? '' : 'audience',
        enumValues: SpaceAudience.values)
    ..aE<SpaceState>(6, _omitFieldNames ? '' : 'state',
        enumValues: SpaceState.values)
    ..aOM<$0.UserSummary>(7, _omitFieldNames ? '' : 'host',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<SpaceEndReason>(11, _omitFieldNames ? '' : 'endReason',
        enumValues: SpaceEndReason.values)
    ..aI(12, _omitFieldNames ? '' : 'listenerCount')
    ..aI(13, _omitFieldNames ? '' : 'speakerCount')
    ..aI(14, _omitFieldNames ? '' : 'handCount')
    ..aI(15, _omitFieldNames ? '' : 'peakListeners')
    ..aI(16, _omitFieldNames ? '' : 'totalListeners')
    ..aI(17, _omitFieldNames ? '' : 'maxSpeakers')
    ..aOM<SpacePin>(18, _omitFieldNames ? '' : 'pin',
        subBuilder: SpacePin.$_createMessage)
    ..pPM<SpaceParticipant>(19, _omitFieldNames ? '' : 'stage',
        subBuilder: SpaceParticipant.$_createMessage)
    ..aI(20, _omitFieldNames ? '' : 'reminderCount')
    ..aOM<$1.Timestamp>(21, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<SpaceViewer>(22, _omitFieldNames ? '' : 'viewer',
        subBuilder: SpaceViewer.$_createMessage)
    ..pPM<$0.UserSummary>(23, _omitFieldNames ? '' : 'friendsInside',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Space clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Space copyWith(void Function(Space) updates) =>
      super.copyWith((message) => updates(message as Space)) as Space;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Space() / Space.new instead')
  static Space create() => Space._();
  static $pb.GeneratedMessage $_createMessage() => Space._();
  @$core.override
  Space createEmptyInstance() => Space._();
  @$core.pragma('dart2js:noInline')
  static Space getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Space>(Space.$_createMessage);
  static Space? _defaultInstance;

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

  /// Topic tags without the leading '#', lowercase.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get tags => $_getList(2);

  /// Language the room is held in: a BCP 47 primary tag ("ja", "en"), or
  /// empty when the host did not say.
  @$pb.TagNumber(4)
  $core.String get language => $_getSZ(3);
  @$pb.TagNumber(4)
  set language($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLanguage() => $_has(3);
  @$pb.TagNumber(4)
  void clearLanguage() => $_clearField(4);

  @$pb.TagNumber(5)
  SpaceAudience get audience => $_getN(4);
  @$pb.TagNumber(5)
  set audience(SpaceAudience value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAudience() => $_has(4);
  @$pb.TagNumber(5)
  void clearAudience() => $_clearField(5);

  @$pb.TagNumber(6)
  SpaceState get state => $_getN(5);
  @$pb.TagNumber(6)
  set state(SpaceState value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasState() => $_has(5);
  @$pb.TagNumber(6)
  void clearState() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.UserSummary get host => $_getN(6);
  @$pb.TagNumber(7)
  set host($0.UserSummary value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasHost() => $_has(6);
  @$pb.TagNumber(7)
  void clearHost() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.UserSummary ensureHost() => $_ensure(6);

  /// Planned start; unset for rooms started on the spot.
  @$pb.TagNumber(8)
  $1.Timestamp get scheduledAt => $_getN(7);
  @$pb.TagNumber(8)
  set scheduledAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasScheduledAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearScheduledAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureScheduledAt() => $_ensure(7);

  @$pb.TagNumber(9)
  $1.Timestamp get startedAt => $_getN(8);
  @$pb.TagNumber(9)
  set startedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasStartedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearStartedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureStartedAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $1.Timestamp get endedAt => $_getN(9);
  @$pb.TagNumber(10)
  set endedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasEndedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearEndedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureEndedAt() => $_ensure(9);

  /// Set once the room ended or was cancelled.
  @$pb.TagNumber(11)
  SpaceEndReason get endReason => $_getN(10);
  @$pb.TagNumber(11)
  set endReason(SpaceEndReason value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasEndReason() => $_has(10);
  @$pb.TagNumber(11)
  void clearEndReason() => $_clearField(11);

  /// Everyone inside right now, the stage included.
  @$pb.TagNumber(12)
  $core.int get listenerCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set listenerCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasListenerCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearListenerCount() => $_clearField(12);

  /// People on stage right now (host, co-hosts, speakers).
  @$pb.TagNumber(13)
  $core.int get speakerCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set speakerCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasSpeakerCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearSpeakerCount() => $_clearField(13);

  /// Hands that are up right now.
  @$pb.TagNumber(14)
  $core.int get handCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set handCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasHandCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearHandCount() => $_clearField(14);

  /// The most people that were inside at once.
  @$pb.TagNumber(15)
  $core.int get peakListeners => $_getIZ(14);
  @$pb.TagNumber(15)
  set peakListeners($core.int value) => $_setSignedInt32(14, value);
  @$pb.TagNumber(15)
  $core.bool hasPeakListeners() => $_has(14);
  @$pb.TagNumber(15)
  void clearPeakListeners() => $_clearField(15);

  /// Different people who entered the room at some point.
  @$pb.TagNumber(16)
  $core.int get totalListeners => $_getIZ(15);
  @$pb.TagNumber(16)
  set totalListeners($core.int value) => $_setSignedInt32(15, value);
  @$pb.TagNumber(16)
  $core.bool hasTotalListeners() => $_has(15);
  @$pb.TagNumber(16)
  void clearTotalListeners() => $_clearField(16);

  /// Seats on stage, the host's included.
  @$pb.TagNumber(17)
  $core.int get maxSpeakers => $_getIZ(16);
  @$pb.TagNumber(17)
  set maxSpeakers($core.int value) => $_setSignedInt32(16, value);
  @$pb.TagNumber(17)
  $core.bool hasMaxSpeakers() => $_has(16);
  @$pb.TagNumber(17)
  void clearMaxSpeakers() => $_clearField(17);

  @$pb.TagNumber(18)
  SpacePin get pin => $_getN(17);
  @$pb.TagNumber(18)
  set pin(SpacePin value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasPin() => $_has(17);
  @$pb.TagNumber(18)
  void clearPin() => $_clearField(18);
  @$pb.TagNumber(18)
  SpacePin ensurePin() => $_ensure(17);

  /// Who is on stage right now, host first. Filled in GetSpace, in the
  /// responses of RPCs that act on one room, and in realtime pushes; lists
  /// carry at most a few for avatars.
  @$pb.TagNumber(19)
  $pb.PbList<SpaceParticipant> get stage => $_getList(18);

  /// People who asked to be reminded of an upcoming room.
  @$pb.TagNumber(20)
  $core.int get reminderCount => $_getIZ(19);
  @$pb.TagNumber(20)
  set reminderCount($core.int value) => $_setSignedInt32(19, value);
  @$pb.TagNumber(20)
  $core.bool hasReminderCount() => $_has(19);
  @$pb.TagNumber(20)
  void clearReminderCount() => $_clearField(20);

  @$pb.TagNumber(21)
  $1.Timestamp get createdAt => $_getN(20);
  @$pb.TagNumber(21)
  set createdAt($1.Timestamp value) => $_setField(21, value);
  @$pb.TagNumber(21)
  $core.bool hasCreatedAt() => $_has(20);
  @$pb.TagNumber(21)
  void clearCreatedAt() => $_clearField(21);
  @$pb.TagNumber(21)
  $1.Timestamp ensureCreatedAt() => $_ensure(20);

  /// The caller's own relation to the room. Unset in realtime pushes and
  /// for anonymous callers.
  @$pb.TagNumber(22)
  SpaceViewer get viewer => $_getN(21);
  @$pb.TagNumber(22)
  set viewer(SpaceViewer value) => $_setField(22, value);
  @$pb.TagNumber(22)
  $core.bool hasViewer() => $_has(21);
  @$pb.TagNumber(22)
  void clearViewer() => $_clearField(22);
  @$pb.TagNumber(22)
  SpaceViewer ensureViewer() => $_ensure(21);

  /// Friends of the caller who are inside (ListLiveSpaces only).
  @$pb.TagNumber(23)
  $pb.PbList<$0.UserSummary> get friendsInside => $_getList(22);
}

/// A note or a link pinned at the top of a room.
class SpacePin extends $pb.GeneratedMessage {
  factory SpacePin({
    $core.String? text,
    $core.String? url,
    $1.Timestamp? pinnedAt,
    $core.String? pinnedById,
  }) {
    final result = SpacePin._();
    if (text != null) result.text = text;
    if (url != null) result.url = url;
    if (pinnedAt != null) result.pinnedAt = pinnedAt;
    if (pinnedById != null) result.pinnedById = pinnedById;
    return result;
  }

  SpacePin._();

  factory SpacePin.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacePin()..mergeFromBuffer(data, registry);
  factory SpacePin.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacePin()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpacePin',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpacePin.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'pinnedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'pinnedById')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacePin clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacePin copyWith(void Function(SpacePin) updates) =>
      super.copyWith((message) => updates(message as SpacePin)) as SpacePin;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpacePin() / SpacePin.new instead')
  static SpacePin create() => SpacePin._();
  static $pb.GeneratedMessage $_createMessage() => SpacePin._();
  @$core.override
  SpacePin createEmptyInstance() => SpacePin._();
  @$core.pragma('dart2js:noInline')
  static SpacePin getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SpacePin>(SpacePin.$_createMessage);
  static SpacePin? _defaultInstance;

  /// Up to 200 characters.
  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  /// An http(s) link, or empty.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get pinnedAt => $_getN(2);
  @$pb.TagNumber(3)
  set pinnedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPinnedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearPinnedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensurePinnedAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get pinnedById => $_getSZ(3);
  @$pb.TagNumber(4)
  set pinnedById($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPinnedById() => $_has(3);
  @$pb.TagNumber(4)
  void clearPinnedById() => $_clearField(4);
}

/// The caller's relation to a room.
class SpaceViewer extends $pb.GeneratedMessage {
  factory SpaceViewer({
    $core.bool? inside,
    SpaceRole? role,
    $core.bool? handRaised,
    $core.bool? stageInvited,
    $core.bool? reminderSet,
    $core.bool? invited,
  }) {
    final result = SpaceViewer._();
    if (inside != null) result.inside = inside;
    if (role != null) result.role = role;
    if (handRaised != null) result.handRaised = handRaised;
    if (stageInvited != null) result.stageInvited = stageInvited;
    if (reminderSet != null) result.reminderSet = reminderSet;
    if (invited != null) result.invited = invited;
    return result;
  }

  SpaceViewer._();

  factory SpaceViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceViewer()..mergeFromBuffer(data, registry);
  factory SpaceViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceViewer.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'inside')
    ..aE<SpaceRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: SpaceRole.values)
    ..aOB(3, _omitFieldNames ? '' : 'handRaised')
    ..aOB(4, _omitFieldNames ? '' : 'stageInvited')
    ..aOB(5, _omitFieldNames ? '' : 'reminderSet')
    ..aOB(6, _omitFieldNames ? '' : 'invited')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceViewer copyWith(void Function(SpaceViewer) updates) =>
      super.copyWith((message) => updates(message as SpaceViewer))
          as SpaceViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceViewer() / SpaceViewer.new instead')
  static SpaceViewer create() => SpaceViewer._();
  static $pb.GeneratedMessage $_createMessage() => SpaceViewer._();
  @$core.override
  SpaceViewer createEmptyInstance() => SpaceViewer._();
  @$core.pragma('dart2js:noInline')
  static SpaceViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceViewer>(
          SpaceViewer.$_createMessage);
  static SpaceViewer? _defaultInstance;

  /// Inside right now.
  @$pb.TagNumber(1)
  $core.bool get inside => $_getBF(0);
  @$pb.TagNumber(1)
  set inside($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInside() => $_has(0);
  @$pb.TagNumber(1)
  void clearInside() => $_clearField(1);

  /// The role the caller has, or would enter with (the host and co-hosts
  /// keep theirs while away).
  @$pb.TagNumber(2)
  SpaceRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(SpaceRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get handRaised => $_getBF(2);
  @$pb.TagNumber(3)
  set handRaised($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHandRaised() => $_has(2);
  @$pb.TagNumber(3)
  void clearHandRaised() => $_clearField(3);

  /// A moderator invited the caller on stage; answer with
  /// RespondToStageInvite.
  @$pb.TagNumber(4)
  $core.bool get stageInvited => $_getBF(3);
  @$pb.TagNumber(4)
  set stageInvited($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStageInvited() => $_has(3);
  @$pb.TagNumber(4)
  void clearStageInvited() => $_clearField(4);

  /// The caller asked to be reminded when the room starts.
  @$pb.TagNumber(5)
  $core.bool get reminderSet => $_getBF(4);
  @$pb.TagNumber(5)
  set reminderSet($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReminderSet() => $_has(4);
  @$pb.TagNumber(5)
  void clearReminderSet() => $_clearField(5);

  /// The caller holds an invitation to the room.
  @$pb.TagNumber(6)
  $core.bool get invited => $_getBF(5);
  @$pb.TagNumber(6)
  set invited($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasInvited() => $_has(5);
  @$pb.TagNumber(6)
  void clearInvited() => $_clearField(6);
}

/// Someone inside a room.
class SpaceParticipant extends $pb.GeneratedMessage {
  factory SpaceParticipant({
    $0.UserSummary? user,
    SpaceRole? role,
    $1.Timestamp? handRaisedAt,
    $core.bool? stageInvited,
    $1.Timestamp? joinedAt,
    $1.Timestamp? leftAt,
    SpaceLeaveReason? leaveReason,
  }) {
    final result = SpaceParticipant._();
    if (user != null) result.user = user;
    if (role != null) result.role = role;
    if (handRaisedAt != null) result.handRaisedAt = handRaisedAt;
    if (stageInvited != null) result.stageInvited = stageInvited;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (leftAt != null) result.leftAt = leftAt;
    if (leaveReason != null) result.leaveReason = leaveReason;
    return result;
  }

  SpaceParticipant._();

  factory SpaceParticipant.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipant()..mergeFromBuffer(data, registry);
  factory SpaceParticipant.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipant()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceParticipant',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceParticipant.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<SpaceRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: SpaceRole.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'handRaisedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'stageInvited')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'leftAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<SpaceLeaveReason>(7, _omitFieldNames ? '' : 'leaveReason',
        enumValues: SpaceLeaveReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipant clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipant copyWith(void Function(SpaceParticipant) updates) =>
      super.copyWith((message) => updates(message as SpaceParticipant))
          as SpaceParticipant;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceParticipant() / SpaceParticipant.new instead')
  static SpaceParticipant create() => SpaceParticipant._();
  static $pb.GeneratedMessage $_createMessage() => SpaceParticipant._();
  @$core.override
  SpaceParticipant createEmptyInstance() => SpaceParticipant._();
  @$core.pragma('dart2js:noInline')
  static SpaceParticipant getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceParticipant>(
          SpaceParticipant.$_createMessage);
  static SpaceParticipant? _defaultInstance;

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
  SpaceRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(SpaceRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  /// Set while their hand is up. For anyone but moderators and the person
  /// themselves only when the hand went up while they were visible (on
  /// stage, or sharing their online status).
  @$pb.TagNumber(3)
  $1.Timestamp get handRaisedAt => $_getN(2);
  @$pb.TagNumber(3)
  set handRaisedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasHandRaisedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearHandRaisedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureHandRaisedAt() => $_ensure(2);

  /// A stage invitation is waiting for their answer. Only shown to
  /// moderators and to the person themselves; never set in realtime pushes.
  @$pb.TagNumber(4)
  $core.bool get stageInvited => $_getBF(3);
  @$pb.TagNumber(4)
  set stageInvited($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStageInvited() => $_has(3);
  @$pb.TagNumber(4)
  void clearStageInvited() => $_clearField(4);

  /// For moderators and the person themselves: when they entered (this
  /// time). For everyone else: when they came on stage, and unset for
  /// listeners, so a listener who was hidden for a while does not show
  /// since when they are inside.
  @$pb.TagNumber(5)
  $1.Timestamp get joinedAt => $_getN(4);
  @$pb.TagNumber(5)
  set joinedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasJoinedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearJoinedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureJoinedAt() => $_ensure(4);

  /// PARTICIPANT_FILTER_PAST only: when and why they are no longer inside
  /// (for anyone but moderators and the person: when and why they last left
  /// the room from the stage). `role` is then the highest role they held in
  /// the room.
  @$pb.TagNumber(6)
  $1.Timestamp get leftAt => $_getN(5);
  @$pb.TagNumber(6)
  set leftAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasLeftAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearLeftAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureLeftAt() => $_ensure(5);

  @$pb.TagNumber(7)
  SpaceLeaveReason get leaveReason => $_getN(6);
  @$pb.TagNumber(7)
  set leaveReason(SpaceLeaveReason value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLeaveReason() => $_has(6);
  @$pb.TagNumber(7)
  void clearLeaveReason() => $_clearField(7);
}

/// What a LiveKit client needs to connect to a room's audio.
class AudioCredentials extends $pb.GeneratedMessage {
  factory AudioCredentials({
    $core.String? url,
    $core.String? room,
    $core.String? token,
    $1.Timestamp? expiresAt,
    $core.bool? canPublish,
  }) {
    final result = AudioCredentials._();
    if (url != null) result.url = url;
    if (room != null) result.room = room;
    if (token != null) result.token = token;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (canPublish != null) result.canPublish = canPublish;
    return result;
  }

  AudioCredentials._();

  factory AudioCredentials.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AudioCredentials()..mergeFromBuffer(data, registry);
  factory AudioCredentials.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AudioCredentials()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AudioCredentials',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: AudioCredentials.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aOS(2, _omitFieldNames ? '' : 'room')
    ..aOS(3, _omitFieldNames ? '' : 'token')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'canPublish')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AudioCredentials clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AudioCredentials copyWith(void Function(AudioCredentials) updates) =>
      super.copyWith((message) => updates(message as AudioCredentials))
          as AudioCredentials;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AudioCredentials() / AudioCredentials.new instead')
  static AudioCredentials create() => AudioCredentials._();
  static $pb.GeneratedMessage $_createMessage() => AudioCredentials._();
  @$core.override
  AudioCredentials createEmptyInstance() => AudioCredentials._();
  @$core.pragma('dart2js:noInline')
  static AudioCredentials getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AudioCredentials>(
          AudioCredentials.$_createMessage);
  static AudioCredentials? _defaultInstance;

  /// LiveKit server URL (`ws://` / `wss://`).
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  /// LiveKit room name.
  @$pb.TagNumber(2)
  $core.String get room => $_getSZ(1);
  @$pb.TagNumber(2)
  set room($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRoom() => $_has(1);
  @$pb.TagNumber(2)
  void clearRoom() => $_clearField(2);

  /// Access token for this user, room and role. Connect before `expires_at`;
  /// an established connection outlives it.
  @$pb.TagNumber(3)
  $core.String get token => $_getSZ(2);
  @$pb.TagNumber(3)
  set token($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasToken() => $_has(2);
  @$pb.TagNumber(3)
  void clearToken() => $_clearField(3);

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

  /// What the token allows; changes later arrive through LiveKit itself.
  @$pb.TagNumber(5)
  $core.bool get canPublish => $_getBF(4);
  @$pb.TagNumber(5)
  set canPublish($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanPublish() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanPublish() => $_clearField(5);
}

class GetSpacesConfigRequest extends $pb.GeneratedMessage {
  factory GetSpacesConfigRequest() => GetSpacesConfigRequest._();

  GetSpacesConfigRequest._();

  factory GetSpacesConfigRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpacesConfigRequest()..mergeFromBuffer(data, registry);
  factory GetSpacesConfigRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpacesConfigRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpacesConfigRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetSpacesConfigRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpacesConfigRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpacesConfigRequest copyWith(
          void Function(GetSpacesConfigRequest) updates) =>
      super.copyWith((message) => updates(message as GetSpacesConfigRequest))
          as GetSpacesConfigRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSpacesConfigRequest() / GetSpacesConfigRequest.new instead')
  static GetSpacesConfigRequest create() => GetSpacesConfigRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSpacesConfigRequest._();
  @$core.override
  GetSpacesConfigRequest createEmptyInstance() => GetSpacesConfigRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSpacesConfigRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSpacesConfigRequest>(
          GetSpacesConfigRequest.$_createMessage);
  static GetSpacesConfigRequest? _defaultInstance;
}

/// Limits of this server.
class SpacesConfig extends $pb.GeneratedMessage {
  factory SpacesConfig({
    $core.bool? audioEnabled,
    $core.int? maxSpeakers,
    $core.int? maxCohosts,
    $core.int? maxListeners,
    $core.int? maxTitleLength,
    $core.int? maxTags,
    $core.int? maxScheduleDays,
    $core.int? hostGraceSeconds,
    $core.int? maxHangouts,
    $core.int? maxHangoutMembers,
  }) {
    final result = SpacesConfig._();
    if (audioEnabled != null) result.audioEnabled = audioEnabled;
    if (maxSpeakers != null) result.maxSpeakers = maxSpeakers;
    if (maxCohosts != null) result.maxCohosts = maxCohosts;
    if (maxListeners != null) result.maxListeners = maxListeners;
    if (maxTitleLength != null) result.maxTitleLength = maxTitleLength;
    if (maxTags != null) result.maxTags = maxTags;
    if (maxScheduleDays != null) result.maxScheduleDays = maxScheduleDays;
    if (hostGraceSeconds != null) result.hostGraceSeconds = hostGraceSeconds;
    if (maxHangouts != null) result.maxHangouts = maxHangouts;
    if (maxHangoutMembers != null) result.maxHangoutMembers = maxHangoutMembers;
    return result;
  }

  SpacesConfig._();

  factory SpacesConfig.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacesConfig()..mergeFromBuffer(data, registry);
  factory SpacesConfig.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacesConfig()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpacesConfig',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpacesConfig.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'audioEnabled')
    ..aI(2, _omitFieldNames ? '' : 'maxSpeakers')
    ..aI(3, _omitFieldNames ? '' : 'maxCohosts')
    ..aI(4, _omitFieldNames ? '' : 'maxListeners')
    ..aI(5, _omitFieldNames ? '' : 'maxTitleLength')
    ..aI(6, _omitFieldNames ? '' : 'maxTags')
    ..aI(7, _omitFieldNames ? '' : 'maxScheduleDays')
    ..aI(8, _omitFieldNames ? '' : 'hostGraceSeconds')
    ..aI(9, _omitFieldNames ? '' : 'maxHangouts')
    ..aI(10, _omitFieldNames ? '' : 'maxHangoutMembers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacesConfig clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacesConfig copyWith(void Function(SpacesConfig) updates) =>
      super.copyWith((message) => updates(message as SpacesConfig))
          as SpacesConfig;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpacesConfig() / SpacesConfig.new instead')
  static SpacesConfig create() => SpacesConfig._();
  static $pb.GeneratedMessage $_createMessage() => SpacesConfig._();
  @$core.override
  SpacesConfig createEmptyInstance() => SpacesConfig._();
  @$core.pragma('dart2js:noInline')
  static SpacesConfig getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpacesConfig>(
          SpacesConfig.$_createMessage);
  static SpacesConfig? _defaultInstance;

  /// False when the server runs without LiveKit: rooms cannot go live and
  /// nobody can enter a hangout.
  @$pb.TagNumber(1)
  $core.bool get audioEnabled => $_getBF(0);
  @$pb.TagNumber(1)
  set audioEnabled($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAudioEnabled() => $_has(0);
  @$pb.TagNumber(1)
  void clearAudioEnabled() => $_clearField(1);

  /// Seats on stage, the host's included.
  @$pb.TagNumber(2)
  $core.int get maxSpeakers => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxSpeakers($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxSpeakers() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxSpeakers() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get maxCohosts => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxCohosts($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxCohosts() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxCohosts() => $_clearField(3);

  /// People a room holds, the stage included.
  @$pb.TagNumber(4)
  $core.int get maxListeners => $_getIZ(3);
  @$pb.TagNumber(4)
  set maxListeners($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMaxListeners() => $_has(3);
  @$pb.TagNumber(4)
  void clearMaxListeners() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get maxTitleLength => $_getIZ(4);
  @$pb.TagNumber(5)
  set maxTitleLength($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMaxTitleLength() => $_has(4);
  @$pb.TagNumber(5)
  void clearMaxTitleLength() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get maxTags => $_getIZ(5);
  @$pb.TagNumber(6)
  set maxTags($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMaxTags() => $_has(5);
  @$pb.TagNumber(6)
  void clearMaxTags() => $_clearField(6);

  /// How far ahead a room can be scheduled.
  @$pb.TagNumber(7)
  $core.int get maxScheduleDays => $_getIZ(6);
  @$pb.TagNumber(7)
  set maxScheduleDays($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMaxScheduleDays() => $_has(6);
  @$pb.TagNumber(7)
  void clearMaxScheduleDays() => $_clearField(7);

  /// How long a room waits for its host before it is handed to a co-host
  /// or ended.
  @$pb.TagNumber(8)
  $core.int get hostGraceSeconds => $_getIZ(7);
  @$pb.TagNumber(8)
  set hostGraceSeconds($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasHostGraceSeconds() => $_has(7);
  @$pb.TagNumber(8)
  void clearHostGraceSeconds() => $_clearField(8);

  /// Hangouts one person may own.
  @$pb.TagNumber(9)
  $core.int get maxHangouts => $_getIZ(8);
  @$pb.TagNumber(9)
  set maxHangouts($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMaxHangouts() => $_has(8);
  @$pb.TagNumber(9)
  void clearMaxHangouts() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get maxHangoutMembers => $_getIZ(9);
  @$pb.TagNumber(10)
  set maxHangoutMembers($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMaxHangoutMembers() => $_has(9);
  @$pb.TagNumber(10)
  void clearMaxHangoutMembers() => $_clearField(10);
}

class GetSpacesConfigResponse extends $pb.GeneratedMessage {
  factory GetSpacesConfigResponse({
    SpacesConfig? config,
  }) {
    final result = GetSpacesConfigResponse._();
    if (config != null) result.config = config;
    return result;
  }

  GetSpacesConfigResponse._();

  factory GetSpacesConfigResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpacesConfigResponse()..mergeFromBuffer(data, registry);
  factory GetSpacesConfigResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpacesConfigResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpacesConfigResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetSpacesConfigResponse.$_createMessage)
    ..aOM<SpacesConfig>(1, _omitFieldNames ? '' : 'config',
        subBuilder: SpacesConfig.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpacesConfigResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpacesConfigResponse copyWith(
          void Function(GetSpacesConfigResponse) updates) =>
      super.copyWith((message) => updates(message as GetSpacesConfigResponse))
          as GetSpacesConfigResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSpacesConfigResponse() / GetSpacesConfigResponse.new instead')
  static GetSpacesConfigResponse create() => GetSpacesConfigResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSpacesConfigResponse._();
  @$core.override
  GetSpacesConfigResponse createEmptyInstance() => GetSpacesConfigResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSpacesConfigResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSpacesConfigResponse>(
          GetSpacesConfigResponse.$_createMessage);
  static GetSpacesConfigResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpacesConfig get config => $_getN(0);
  @$pb.TagNumber(1)
  set config(SpacesConfig value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConfig() => $_has(0);
  @$pb.TagNumber(1)
  void clearConfig() => $_clearField(1);
  @$pb.TagNumber(1)
  SpacesConfig ensureConfig() => $_ensure(0);
}

class CreateSpaceRequest extends $pb.GeneratedMessage {
  factory CreateSpaceRequest({
    $core.String? title,
    $core.Iterable<$core.String>? tags,
    $core.String? language,
    SpaceAudience? audience,
    $1.Timestamp? scheduledAt,
    $core.Iterable<$core.String>? inviteeIds,
  }) {
    final result = CreateSpaceRequest._();
    if (title != null) result.title = title;
    if (tags != null) result.tags.addAll(tags);
    if (language != null) result.language = language;
    if (audience != null) result.audience = audience;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    if (inviteeIds != null) result.inviteeIds.addAll(inviteeIds);
    return result;
  }

  CreateSpaceRequest._();

  factory CreateSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSpaceRequest()..mergeFromBuffer(data, registry);
  factory CreateSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CreateSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..pPS(2, _omitFieldNames ? '' : 'tags')
    ..aOS(3, _omitFieldNames ? '' : 'language')
    ..aE<SpaceAudience>(4, _omitFieldNames ? '' : 'audience',
        enumValues: SpaceAudience.values)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPS(6, _omitFieldNames ? '' : 'inviteeIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSpaceRequest copyWith(void Function(CreateSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as CreateSpaceRequest))
          as CreateSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateSpaceRequest() / CreateSpaceRequest.new instead')
  static CreateSpaceRequest create() => CreateSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateSpaceRequest._();
  @$core.override
  CreateSpaceRequest createEmptyInstance() => CreateSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateSpaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateSpaceRequest>(
          CreateSpaceRequest.$_createMessage);
  static CreateSpaceRequest? _defaultInstance;

  /// 1–80 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// Up to 5 tags of up to 30 characters; a leading '#' is dropped.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get tags => $_getList(1);

  /// BCP 47 primary tag ("ja"), or empty.
  @$pb.TagNumber(3)
  $core.String get language => $_getSZ(2);
  @$pb.TagNumber(3)
  set language($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLanguage() => $_has(2);
  @$pb.TagNumber(3)
  void clearLanguage() => $_clearField(3);

  /// UNSPECIFIED means FRIENDS.
  @$pb.TagNumber(4)
  SpaceAudience get audience => $_getN(3);
  @$pb.TagNumber(4)
  set audience(SpaceAudience value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAudience() => $_has(3);
  @$pb.TagNumber(4)
  void clearAudience() => $_clearField(4);

  /// Unset: start now. Otherwise at least a minute from now.
  @$pb.TagNumber(5)
  $1.Timestamp get scheduledAt => $_getN(4);
  @$pb.TagNumber(5)
  set scheduledAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasScheduledAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearScheduledAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureScheduledAt() => $_ensure(4);

  /// Friends to invite right away (see InviteToSpace).
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get inviteeIds => $_getList(5);
}

class CreateSpaceResponse extends $pb.GeneratedMessage {
  factory CreateSpaceResponse({
    Space? space,
    AudioCredentials? credentials,
  }) {
    final result = CreateSpaceResponse._();
    if (space != null) result.space = space;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  CreateSpaceResponse._();

  factory CreateSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSpaceResponse()..mergeFromBuffer(data, registry);
  factory CreateSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CreateSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..aOM<AudioCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: AudioCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateSpaceResponse copyWith(void Function(CreateSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as CreateSpaceResponse))
          as CreateSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateSpaceResponse() / CreateSpaceResponse.new instead')
  static CreateSpaceResponse create() => CreateSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateSpaceResponse._();
  @$core.override
  CreateSpaceResponse createEmptyInstance() => CreateSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateSpaceResponse>(
          CreateSpaceResponse.$_createMessage);
  static CreateSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);

  /// Set when the room went live at once.
  @$pb.TagNumber(2)
  AudioCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(AudioCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  AudioCredentials ensureCredentials() => $_ensure(1);
}

class UpdateSpaceRequest extends $pb.GeneratedMessage {
  factory UpdateSpaceRequest({
    $core.String? spaceId,
    $core.String? title,
    $core.Iterable<$core.String>? tags,
    $core.bool? setTags,
    $core.String? language,
    SpaceAudience? audience,
    $1.Timestamp? scheduledAt,
  }) {
    final result = UpdateSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (title != null) result.title = title;
    if (tags != null) result.tags.addAll(tags);
    if (setTags != null) result.setTags = setTags;
    if (language != null) result.language = language;
    if (audience != null) result.audience = audience;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    return result;
  }

  UpdateSpaceRequest._();

  factory UpdateSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSpaceRequest()..mergeFromBuffer(data, registry);
  factory UpdateSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UpdateSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..pPS(3, _omitFieldNames ? '' : 'tags')
    ..aOB(4, _omitFieldNames ? '' : 'setTags')
    ..aOS(5, _omitFieldNames ? '' : 'language')
    ..aE<SpaceAudience>(6, _omitFieldNames ? '' : 'audience',
        enumValues: SpaceAudience.values)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSpaceRequest copyWith(void Function(UpdateSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSpaceRequest))
          as UpdateSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateSpaceRequest() / UpdateSpaceRequest.new instead')
  static UpdateSpaceRequest create() => UpdateSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSpaceRequest._();
  @$core.override
  UpdateSpaceRequest createEmptyInstance() => UpdateSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSpaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSpaceRequest>(
          UpdateSpaceRequest.$_createMessage);
  static UpdateSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  /// Replaces the tags when `set_tags` is true.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get tags => $_getList(2);

  @$pb.TagNumber(4)
  $core.bool get setTags => $_getBF(3);
  @$pb.TagNumber(4)
  set setTags($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSetTags() => $_has(3);
  @$pb.TagNumber(4)
  void clearSetTags() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get language => $_getSZ(4);
  @$pb.TagNumber(5)
  set language($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLanguage() => $_has(4);
  @$pb.TagNumber(5)
  void clearLanguage() => $_clearField(5);

  @$pb.TagNumber(6)
  SpaceAudience get audience => $_getN(5);
  @$pb.TagNumber(6)
  set audience(SpaceAudience value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasAudience() => $_has(5);
  @$pb.TagNumber(6)
  void clearAudience() => $_clearField(6);

  /// Moves the planned start.
  @$pb.TagNumber(7)
  $1.Timestamp get scheduledAt => $_getN(6);
  @$pb.TagNumber(7)
  set scheduledAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasScheduledAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearScheduledAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureScheduledAt() => $_ensure(6);
}

class UpdateSpaceResponse extends $pb.GeneratedMessage {
  factory UpdateSpaceResponse({
    Space? space,
  }) {
    final result = UpdateSpaceResponse._();
    if (space != null) result.space = space;
    return result;
  }

  UpdateSpaceResponse._();

  factory UpdateSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSpaceResponse()..mergeFromBuffer(data, registry);
  factory UpdateSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UpdateSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSpaceResponse copyWith(void Function(UpdateSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSpaceResponse))
          as UpdateSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateSpaceResponse() / UpdateSpaceResponse.new instead')
  static UpdateSpaceResponse create() => UpdateSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSpaceResponse._();
  @$core.override
  UpdateSpaceResponse createEmptyInstance() => UpdateSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSpaceResponse>(
          UpdateSpaceResponse.$_createMessage);
  static UpdateSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class StartSpaceRequest extends $pb.GeneratedMessage {
  factory StartSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = StartSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  StartSpaceRequest._();

  factory StartSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartSpaceRequest()..mergeFromBuffer(data, registry);
  factory StartSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: StartSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartSpaceRequest copyWith(void Function(StartSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as StartSpaceRequest))
          as StartSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartSpaceRequest() / StartSpaceRequest.new instead')
  static StartSpaceRequest create() => StartSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartSpaceRequest._();
  @$core.override
  StartSpaceRequest createEmptyInstance() => StartSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static StartSpaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StartSpaceRequest>(
          StartSpaceRequest.$_createMessage);
  static StartSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class StartSpaceResponse extends $pb.GeneratedMessage {
  factory StartSpaceResponse({
    Space? space,
    AudioCredentials? credentials,
  }) {
    final result = StartSpaceResponse._();
    if (space != null) result.space = space;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  StartSpaceResponse._();

  factory StartSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartSpaceResponse()..mergeFromBuffer(data, registry);
  factory StartSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: StartSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..aOM<AudioCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: AudioCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartSpaceResponse copyWith(void Function(StartSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as StartSpaceResponse))
          as StartSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartSpaceResponse() / StartSpaceResponse.new instead')
  static StartSpaceResponse create() => StartSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartSpaceResponse._();
  @$core.override
  StartSpaceResponse createEmptyInstance() => StartSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static StartSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartSpaceResponse>(
          StartSpaceResponse.$_createMessage);
  static StartSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);

  @$pb.TagNumber(2)
  AudioCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(AudioCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  AudioCredentials ensureCredentials() => $_ensure(1);
}

class CancelSpaceRequest extends $pb.GeneratedMessage {
  factory CancelSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = CancelSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  CancelSpaceRequest._();

  factory CancelSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelSpaceRequest()..mergeFromBuffer(data, registry);
  factory CancelSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CancelSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelSpaceRequest copyWith(void Function(CancelSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as CancelSpaceRequest))
          as CancelSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelSpaceRequest() / CancelSpaceRequest.new instead')
  static CancelSpaceRequest create() => CancelSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelSpaceRequest._();
  @$core.override
  CancelSpaceRequest createEmptyInstance() => CancelSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelSpaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelSpaceRequest>(
          CancelSpaceRequest.$_createMessage);
  static CancelSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class CancelSpaceResponse extends $pb.GeneratedMessage {
  factory CancelSpaceResponse({
    Space? space,
  }) {
    final result = CancelSpaceResponse._();
    if (space != null) result.space = space;
    return result;
  }

  CancelSpaceResponse._();

  factory CancelSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelSpaceResponse()..mergeFromBuffer(data, registry);
  factory CancelSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CancelSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelSpaceResponse copyWith(void Function(CancelSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as CancelSpaceResponse))
          as CancelSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CancelSpaceResponse() / CancelSpaceResponse.new instead')
  static CancelSpaceResponse create() => CancelSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelSpaceResponse._();
  @$core.override
  CancelSpaceResponse createEmptyInstance() => CancelSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelSpaceResponse>(
          CancelSpaceResponse.$_createMessage);
  static CancelSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class EndSpaceRequest extends $pb.GeneratedMessage {
  factory EndSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = EndSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  EndSpaceRequest._();

  factory EndSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndSpaceRequest()..mergeFromBuffer(data, registry);
  factory EndSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: EndSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndSpaceRequest copyWith(void Function(EndSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as EndSpaceRequest))
          as EndSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndSpaceRequest() / EndSpaceRequest.new instead')
  static EndSpaceRequest create() => EndSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndSpaceRequest._();
  @$core.override
  EndSpaceRequest createEmptyInstance() => EndSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static EndSpaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndSpaceRequest>(
          EndSpaceRequest.$_createMessage);
  static EndSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class EndSpaceResponse extends $pb.GeneratedMessage {
  factory EndSpaceResponse({
    Space? space,
  }) {
    final result = EndSpaceResponse._();
    if (space != null) result.space = space;
    return result;
  }

  EndSpaceResponse._();

  factory EndSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndSpaceResponse()..mergeFromBuffer(data, registry);
  factory EndSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: EndSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndSpaceResponse copyWith(void Function(EndSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as EndSpaceResponse))
          as EndSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndSpaceResponse() / EndSpaceResponse.new instead')
  static EndSpaceResponse create() => EndSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndSpaceResponse._();
  @$core.override
  EndSpaceResponse createEmptyInstance() => EndSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static EndSpaceResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndSpaceResponse>(
          EndSpaceResponse.$_createMessage);
  static EndSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class DeleteSpaceRequest extends $pb.GeneratedMessage {
  factory DeleteSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = DeleteSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  DeleteSpaceRequest._();

  factory DeleteSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSpaceRequest()..mergeFromBuffer(data, registry);
  factory DeleteSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: DeleteSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSpaceRequest copyWith(void Function(DeleteSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteSpaceRequest))
          as DeleteSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteSpaceRequest() / DeleteSpaceRequest.new instead')
  static DeleteSpaceRequest create() => DeleteSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSpaceRequest._();
  @$core.override
  DeleteSpaceRequest createEmptyInstance() => DeleteSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteSpaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSpaceRequest>(
          DeleteSpaceRequest.$_createMessage);
  static DeleteSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class DeleteSpaceResponse extends $pb.GeneratedMessage {
  factory DeleteSpaceResponse() => DeleteSpaceResponse._();

  DeleteSpaceResponse._();

  factory DeleteSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSpaceResponse()..mergeFromBuffer(data, registry);
  factory DeleteSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: DeleteSpaceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSpaceResponse copyWith(void Function(DeleteSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteSpaceResponse))
          as DeleteSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteSpaceResponse() / DeleteSpaceResponse.new instead')
  static DeleteSpaceResponse create() => DeleteSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSpaceResponse._();
  @$core.override
  DeleteSpaceResponse createEmptyInstance() => DeleteSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSpaceResponse>(
          DeleteSpaceResponse.$_createMessage);
  static DeleteSpaceResponse? _defaultInstance;
}

class GetSpaceRequest extends $pb.GeneratedMessage {
  factory GetSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = GetSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  GetSpaceRequest._();

  factory GetSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpaceRequest()..mergeFromBuffer(data, registry);
  factory GetSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpaceRequest copyWith(void Function(GetSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as GetSpaceRequest))
          as GetSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSpaceRequest() / GetSpaceRequest.new instead')
  static GetSpaceRequest create() => GetSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSpaceRequest._();
  @$core.override
  GetSpaceRequest createEmptyInstance() => GetSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSpaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSpaceRequest>(
          GetSpaceRequest.$_createMessage);
  static GetSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class GetSpaceResponse extends $pb.GeneratedMessage {
  factory GetSpaceResponse({
    Space? space,
  }) {
    final result = GetSpaceResponse._();
    if (space != null) result.space = space;
    return result;
  }

  GetSpaceResponse._();

  factory GetSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpaceResponse()..mergeFromBuffer(data, registry);
  factory GetSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpaceResponse copyWith(void Function(GetSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as GetSpaceResponse))
          as GetSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSpaceResponse() / GetSpaceResponse.new instead')
  static GetSpaceResponse create() => GetSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSpaceResponse._();
  @$core.override
  GetSpaceResponse createEmptyInstance() => GetSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSpaceResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetSpaceResponse>(
          GetSpaceResponse.$_createMessage);
  static GetSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class JoinSpaceRequest extends $pb.GeneratedMessage {
  factory JoinSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = JoinSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  JoinSpaceRequest._();

  factory JoinSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinSpaceRequest()..mergeFromBuffer(data, registry);
  factory JoinSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: JoinSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinSpaceRequest copyWith(void Function(JoinSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as JoinSpaceRequest))
          as JoinSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinSpaceRequest() / JoinSpaceRequest.new instead')
  static JoinSpaceRequest create() => JoinSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinSpaceRequest._();
  @$core.override
  JoinSpaceRequest createEmptyInstance() => JoinSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinSpaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinSpaceRequest>(
          JoinSpaceRequest.$_createMessage);
  static JoinSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class JoinSpaceResponse extends $pb.GeneratedMessage {
  factory JoinSpaceResponse({
    Space? space,
    AudioCredentials? credentials,
    SpaceParticipant? me,
  }) {
    final result = JoinSpaceResponse._();
    if (space != null) result.space = space;
    if (credentials != null) result.credentials = credentials;
    if (me != null) result.me = me;
    return result;
  }

  JoinSpaceResponse._();

  factory JoinSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinSpaceResponse()..mergeFromBuffer(data, registry);
  factory JoinSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: JoinSpaceResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..aOM<AudioCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: AudioCredentials.$_createMessage)
    ..aOM<SpaceParticipant>(3, _omitFieldNames ? '' : 'me',
        subBuilder: SpaceParticipant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinSpaceResponse copyWith(void Function(JoinSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as JoinSpaceResponse))
          as JoinSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinSpaceResponse() / JoinSpaceResponse.new instead')
  static JoinSpaceResponse create() => JoinSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinSpaceResponse._();
  @$core.override
  JoinSpaceResponse createEmptyInstance() => JoinSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinSpaceResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinSpaceResponse>(
          JoinSpaceResponse.$_createMessage);
  static JoinSpaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);

  @$pb.TagNumber(2)
  AudioCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(AudioCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  AudioCredentials ensureCredentials() => $_ensure(1);

  /// The caller as a participant.
  @$pb.TagNumber(3)
  SpaceParticipant get me => $_getN(2);
  @$pb.TagNumber(3)
  set me(SpaceParticipant value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasMe() => $_has(2);
  @$pb.TagNumber(3)
  void clearMe() => $_clearField(3);
  @$pb.TagNumber(3)
  SpaceParticipant ensureMe() => $_ensure(2);
}

class LeaveSpaceRequest extends $pb.GeneratedMessage {
  factory LeaveSpaceRequest({
    $core.String? spaceId,
  }) {
    final result = LeaveSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    return result;
  }

  LeaveSpaceRequest._();

  factory LeaveSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveSpaceRequest()..mergeFromBuffer(data, registry);
  factory LeaveSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: LeaveSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveSpaceRequest copyWith(void Function(LeaveSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveSpaceRequest))
          as LeaveSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveSpaceRequest() / LeaveSpaceRequest.new instead')
  static LeaveSpaceRequest create() => LeaveSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveSpaceRequest._();
  @$core.override
  LeaveSpaceRequest createEmptyInstance() => LeaveSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveSpaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaveSpaceRequest>(
          LeaveSpaceRequest.$_createMessage);
  static LeaveSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);
}

class LeaveSpaceResponse extends $pb.GeneratedMessage {
  factory LeaveSpaceResponse() => LeaveSpaceResponse._();

  LeaveSpaceResponse._();

  factory LeaveSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveSpaceResponse()..mergeFromBuffer(data, registry);
  factory LeaveSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: LeaveSpaceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveSpaceResponse copyWith(void Function(LeaveSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveSpaceResponse))
          as LeaveSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaveSpaceResponse() / LeaveSpaceResponse.new instead')
  static LeaveSpaceResponse create() => LeaveSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveSpaceResponse._();
  @$core.override
  LeaveSpaceResponse createEmptyInstance() => LeaveSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveSpaceResponse>(
          LeaveSpaceResponse.$_createMessage);
  static LeaveSpaceResponse? _defaultInstance;
}

class ListParticipantsRequest extends $pb.GeneratedMessage {
  factory ListParticipantsRequest({
    $core.String? spaceId,
    ParticipantFilter? filter,
    $0.PageRequest? page,
  }) {
    final result = ListParticipantsRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (filter != null) result.filter = filter;
    if (page != null) result.page = page;
    return result;
  }

  ListParticipantsRequest._();

  factory ListParticipantsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListParticipantsRequest()..mergeFromBuffer(data, registry);
  factory ListParticipantsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListParticipantsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListParticipantsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListParticipantsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aE<ParticipantFilter>(2, _omitFieldNames ? '' : 'filter',
        enumValues: ParticipantFilter.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListParticipantsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListParticipantsRequest copyWith(
          void Function(ListParticipantsRequest) updates) =>
      super.copyWith((message) => updates(message as ListParticipantsRequest))
          as ListParticipantsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListParticipantsRequest() / ListParticipantsRequest.new instead')
  static ListParticipantsRequest create() => ListParticipantsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListParticipantsRequest._();
  @$core.override
  ListParticipantsRequest createEmptyInstance() => ListParticipantsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListParticipantsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListParticipantsRequest>(
          ListParticipantsRequest.$_createMessage);
  static ListParticipantsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  ParticipantFilter get filter => $_getN(1);
  @$pb.TagNumber(2)
  set filter(ParticipantFilter value) => $_setField(2, value);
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

class ListParticipantsResponse extends $pb.GeneratedMessage {
  factory ListParticipantsResponse({
    $core.Iterable<SpaceParticipant>? participants,
    $0.PageInfo? page,
    $core.int? hiddenCount,
  }) {
    final result = ListParticipantsResponse._();
    if (participants != null) result.participants.addAll(participants);
    if (page != null) result.page = page;
    if (hiddenCount != null) result.hiddenCount = hiddenCount;
    return result;
  }

  ListParticipantsResponse._();

  factory ListParticipantsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListParticipantsResponse()..mergeFromBuffer(data, registry);
  factory ListParticipantsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListParticipantsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListParticipantsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListParticipantsResponse.$_createMessage)
    ..pPM<SpaceParticipant>(1, _omitFieldNames ? '' : 'participants',
        subBuilder: SpaceParticipant.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'hiddenCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListParticipantsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListParticipantsResponse copyWith(
          void Function(ListParticipantsResponse) updates) =>
      super.copyWith((message) => updates(message as ListParticipantsResponse))
          as ListParticipantsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListParticipantsResponse() / ListParticipantsResponse.new instead')
  static ListParticipantsResponse create() => ListParticipantsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListParticipantsResponse._();
  @$core.override
  ListParticipantsResponse createEmptyInstance() =>
      ListParticipantsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListParticipantsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListParticipantsResponse>(
          ListParticipantsResponse.$_createMessage);
  static ListParticipantsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SpaceParticipant> get participants => $_getList(0);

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

  /// Listeners left out of this page because they do not share their online
  /// status. Always 0 for moderators, who see everyone.
  @$pb.TagNumber(3)
  $core.int get hiddenCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set hiddenCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHiddenCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearHiddenCount() => $_clearField(3);
}

class SetHandRaisedRequest extends $pb.GeneratedMessage {
  factory SetHandRaisedRequest({
    $core.String? spaceId,
    $core.bool? raised,
  }) {
    final result = SetHandRaisedRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (raised != null) result.raised = raised;
    return result;
  }

  SetHandRaisedRequest._();

  factory SetHandRaisedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHandRaisedRequest()..mergeFromBuffer(data, registry);
  factory SetHandRaisedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHandRaisedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHandRaisedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetHandRaisedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOB(2, _omitFieldNames ? '' : 'raised')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHandRaisedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHandRaisedRequest copyWith(void Function(SetHandRaisedRequest) updates) =>
      super.copyWith((message) => updates(message as SetHandRaisedRequest))
          as SetHandRaisedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHandRaisedRequest() / SetHandRaisedRequest.new instead')
  static SetHandRaisedRequest create() => SetHandRaisedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetHandRaisedRequest._();
  @$core.override
  SetHandRaisedRequest createEmptyInstance() => SetHandRaisedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetHandRaisedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHandRaisedRequest>(
          SetHandRaisedRequest.$_createMessage);
  static SetHandRaisedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get raised => $_getBF(1);
  @$pb.TagNumber(2)
  set raised($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRaised() => $_has(1);
  @$pb.TagNumber(2)
  void clearRaised() => $_clearField(2);
}

class SetHandRaisedResponse extends $pb.GeneratedMessage {
  factory SetHandRaisedResponse({
    SpaceParticipant? me,
  }) {
    final result = SetHandRaisedResponse._();
    if (me != null) result.me = me;
    return result;
  }

  SetHandRaisedResponse._();

  factory SetHandRaisedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHandRaisedResponse()..mergeFromBuffer(data, registry);
  factory SetHandRaisedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHandRaisedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHandRaisedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetHandRaisedResponse.$_createMessage)
    ..aOM<SpaceParticipant>(1, _omitFieldNames ? '' : 'me',
        subBuilder: SpaceParticipant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHandRaisedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHandRaisedResponse copyWith(
          void Function(SetHandRaisedResponse) updates) =>
      super.copyWith((message) => updates(message as SetHandRaisedResponse))
          as SetHandRaisedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHandRaisedResponse() / SetHandRaisedResponse.new instead')
  static SetHandRaisedResponse create() => SetHandRaisedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetHandRaisedResponse._();
  @$core.override
  SetHandRaisedResponse createEmptyInstance() => SetHandRaisedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetHandRaisedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHandRaisedResponse>(
          SetHandRaisedResponse.$_createMessage);
  static SetHandRaisedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpaceParticipant get me => $_getN(0);
  @$pb.TagNumber(1)
  set me(SpaceParticipant value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMe() => $_has(0);
  @$pb.TagNumber(1)
  void clearMe() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceParticipant ensureMe() => $_ensure(0);
}

class InviteToStageRequest extends $pb.GeneratedMessage {
  factory InviteToStageRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = InviteToStageRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  InviteToStageRequest._();

  factory InviteToStageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStageRequest()..mergeFromBuffer(data, registry);
  factory InviteToStageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToStageRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToStageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStageRequest copyWith(void Function(InviteToStageRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToStageRequest))
          as InviteToStageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToStageRequest() / InviteToStageRequest.new instead')
  static InviteToStageRequest create() => InviteToStageRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToStageRequest._();
  @$core.override
  InviteToStageRequest createEmptyInstance() => InviteToStageRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToStageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToStageRequest>(
          InviteToStageRequest.$_createMessage);
  static InviteToStageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class InviteToStageResponse extends $pb.GeneratedMessage {
  factory InviteToStageResponse({
    SpaceParticipant? participant,
    $core.bool? onStage,
  }) {
    final result = InviteToStageResponse._();
    if (participant != null) result.participant = participant;
    if (onStage != null) result.onStage = onStage;
    return result;
  }

  InviteToStageResponse._();

  factory InviteToStageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStageResponse()..mergeFromBuffer(data, registry);
  factory InviteToStageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToStageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToStageResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToStageResponse.$_createMessage)
    ..aOM<SpaceParticipant>(1, _omitFieldNames ? '' : 'participant',
        subBuilder: SpaceParticipant.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'onStage')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToStageResponse copyWith(
          void Function(InviteToStageResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToStageResponse))
          as InviteToStageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToStageResponse() / InviteToStageResponse.new instead')
  static InviteToStageResponse create() => InviteToStageResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToStageResponse._();
  @$core.override
  InviteToStageResponse createEmptyInstance() => InviteToStageResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToStageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToStageResponse>(
          InviteToStageResponse.$_createMessage);
  static InviteToStageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpaceParticipant get participant => $_getN(0);
  @$pb.TagNumber(1)
  set participant(SpaceParticipant value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParticipant() => $_has(0);
  @$pb.TagNumber(1)
  void clearParticipant() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceParticipant ensureParticipant() => $_ensure(0);

  /// True when their hand was up and they are a speaker now; false when an
  /// invitation was sent.
  @$pb.TagNumber(2)
  $core.bool get onStage => $_getBF(1);
  @$pb.TagNumber(2)
  set onStage($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOnStage() => $_has(1);
  @$pb.TagNumber(2)
  void clearOnStage() => $_clearField(2);
}

class RespondToStageInviteRequest extends $pb.GeneratedMessage {
  factory RespondToStageInviteRequest({
    $core.String? spaceId,
    $core.bool? accept,
  }) {
    final result = RespondToStageInviteRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (accept != null) result.accept = accept;
    return result;
  }

  RespondToStageInviteRequest._();

  factory RespondToStageInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToStageInviteRequest()..mergeFromBuffer(data, registry);
  factory RespondToStageInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToStageInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToStageInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RespondToStageInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOB(2, _omitFieldNames ? '' : 'accept')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToStageInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToStageInviteRequest copyWith(
          void Function(RespondToStageInviteRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToStageInviteRequest))
          as RespondToStageInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToStageInviteRequest() / RespondToStageInviteRequest.new instead')
  static RespondToStageInviteRequest create() =>
      RespondToStageInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToStageInviteRequest._();
  @$core.override
  RespondToStageInviteRequest createEmptyInstance() =>
      RespondToStageInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToStageInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToStageInviteRequest>(
          RespondToStageInviteRequest.$_createMessage);
  static RespondToStageInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accept => $_getBF(1);
  @$pb.TagNumber(2)
  set accept($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccept() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccept() => $_clearField(2);
}

class RespondToStageInviteResponse extends $pb.GeneratedMessage {
  factory RespondToStageInviteResponse({
    SpaceParticipant? me,
    AudioCredentials? credentials,
  }) {
    final result = RespondToStageInviteResponse._();
    if (me != null) result.me = me;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  RespondToStageInviteResponse._();

  factory RespondToStageInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToStageInviteResponse()..mergeFromBuffer(data, registry);
  factory RespondToStageInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToStageInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToStageInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RespondToStageInviteResponse.$_createMessage)
    ..aOM<SpaceParticipant>(1, _omitFieldNames ? '' : 'me',
        subBuilder: SpaceParticipant.$_createMessage)
    ..aOM<AudioCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: AudioCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToStageInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToStageInviteResponse copyWith(
          void Function(RespondToStageInviteResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToStageInviteResponse))
          as RespondToStageInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToStageInviteResponse() / RespondToStageInviteResponse.new instead')
  static RespondToStageInviteResponse create() =>
      RespondToStageInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToStageInviteResponse._();
  @$core.override
  RespondToStageInviteResponse createEmptyInstance() =>
      RespondToStageInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToStageInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToStageInviteResponse>(
          RespondToStageInviteResponse.$_createMessage);
  static RespondToStageInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpaceParticipant get me => $_getN(0);
  @$pb.TagNumber(1)
  set me(SpaceParticipant value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMe() => $_has(0);
  @$pb.TagNumber(1)
  void clearMe() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceParticipant ensureMe() => $_ensure(0);

  /// Fresh credentials for the new role are not needed: the connection's
  /// permissions change in place. Set anyway for clients that reconnect.
  @$pb.TagNumber(2)
  AudioCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(AudioCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  AudioCredentials ensureCredentials() => $_ensure(1);
}

class MoveToAudienceRequest extends $pb.GeneratedMessage {
  factory MoveToAudienceRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = MoveToAudienceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  MoveToAudienceRequest._();

  factory MoveToAudienceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveToAudienceRequest()..mergeFromBuffer(data, registry);
  factory MoveToAudienceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveToAudienceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MoveToAudienceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: MoveToAudienceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveToAudienceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveToAudienceRequest copyWith(
          void Function(MoveToAudienceRequest) updates) =>
      super.copyWith((message) => updates(message as MoveToAudienceRequest))
          as MoveToAudienceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MoveToAudienceRequest() / MoveToAudienceRequest.new instead')
  static MoveToAudienceRequest create() => MoveToAudienceRequest._();
  static $pb.GeneratedMessage $_createMessage() => MoveToAudienceRequest._();
  @$core.override
  MoveToAudienceRequest createEmptyInstance() => MoveToAudienceRequest._();
  @$core.pragma('dart2js:noInline')
  static MoveToAudienceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MoveToAudienceRequest>(
          MoveToAudienceRequest.$_createMessage);
  static MoveToAudienceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  /// Empty: the caller themselves.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class MoveToAudienceResponse extends $pb.GeneratedMessage {
  factory MoveToAudienceResponse({
    SpaceParticipant? participant,
  }) {
    final result = MoveToAudienceResponse._();
    if (participant != null) result.participant = participant;
    return result;
  }

  MoveToAudienceResponse._();

  factory MoveToAudienceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveToAudienceResponse()..mergeFromBuffer(data, registry);
  factory MoveToAudienceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveToAudienceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MoveToAudienceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: MoveToAudienceResponse.$_createMessage)
    ..aOM<SpaceParticipant>(1, _omitFieldNames ? '' : 'participant',
        subBuilder: SpaceParticipant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveToAudienceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveToAudienceResponse copyWith(
          void Function(MoveToAudienceResponse) updates) =>
      super.copyWith((message) => updates(message as MoveToAudienceResponse))
          as MoveToAudienceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MoveToAudienceResponse() / MoveToAudienceResponse.new instead')
  static MoveToAudienceResponse create() => MoveToAudienceResponse._();
  static $pb.GeneratedMessage $_createMessage() => MoveToAudienceResponse._();
  @$core.override
  MoveToAudienceResponse createEmptyInstance() => MoveToAudienceResponse._();
  @$core.pragma('dart2js:noInline')
  static MoveToAudienceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MoveToAudienceResponse>(
          MoveToAudienceResponse.$_createMessage);
  static MoveToAudienceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpaceParticipant get participant => $_getN(0);
  @$pb.TagNumber(1)
  set participant(SpaceParticipant value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParticipant() => $_has(0);
  @$pb.TagNumber(1)
  void clearParticipant() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceParticipant ensureParticipant() => $_ensure(0);
}

class SetCohostRequest extends $pb.GeneratedMessage {
  factory SetCohostRequest({
    $core.String? spaceId,
    $core.String? userId,
    $core.bool? cohost,
  }) {
    final result = SetCohostRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    if (cohost != null) result.cohost = cohost;
    return result;
  }

  SetCohostRequest._();

  factory SetCohostRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCohostRequest()..mergeFromBuffer(data, registry);
  factory SetCohostRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCohostRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCohostRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetCohostRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOB(3, _omitFieldNames ? '' : 'cohost')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCohostRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCohostRequest copyWith(void Function(SetCohostRequest) updates) =>
      super.copyWith((message) => updates(message as SetCohostRequest))
          as SetCohostRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetCohostRequest() / SetCohostRequest.new instead')
  static SetCohostRequest create() => SetCohostRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetCohostRequest._();
  @$core.override
  SetCohostRequest createEmptyInstance() => SetCohostRequest._();
  @$core.pragma('dart2js:noInline')
  static SetCohostRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetCohostRequest>(
          SetCohostRequest.$_createMessage);
  static SetCohostRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get cohost => $_getBF(2);
  @$pb.TagNumber(3)
  set cohost($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCohost() => $_has(2);
  @$pb.TagNumber(3)
  void clearCohost() => $_clearField(3);
}

class SetCohostResponse extends $pb.GeneratedMessage {
  factory SetCohostResponse({
    SpaceParticipant? participant,
  }) {
    final result = SetCohostResponse._();
    if (participant != null) result.participant = participant;
    return result;
  }

  SetCohostResponse._();

  factory SetCohostResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCohostResponse()..mergeFromBuffer(data, registry);
  factory SetCohostResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetCohostResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetCohostResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetCohostResponse.$_createMessage)
    ..aOM<SpaceParticipant>(1, _omitFieldNames ? '' : 'participant',
        subBuilder: SpaceParticipant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCohostResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetCohostResponse copyWith(void Function(SetCohostResponse) updates) =>
      super.copyWith((message) => updates(message as SetCohostResponse))
          as SetCohostResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetCohostResponse() / SetCohostResponse.new instead')
  static SetCohostResponse create() => SetCohostResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetCohostResponse._();
  @$core.override
  SetCohostResponse createEmptyInstance() => SetCohostResponse._();
  @$core.pragma('dart2js:noInline')
  static SetCohostResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetCohostResponse>(
          SetCohostResponse.$_createMessage);
  static SetCohostResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpaceParticipant get participant => $_getN(0);
  @$pb.TagNumber(1)
  set participant(SpaceParticipant value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParticipant() => $_has(0);
  @$pb.TagNumber(1)
  void clearParticipant() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceParticipant ensureParticipant() => $_ensure(0);
}

class TransferHostRequest extends $pb.GeneratedMessage {
  factory TransferHostRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = TransferHostRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  TransferHostRequest._();

  factory TransferHostRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHostRequest()..mergeFromBuffer(data, registry);
  factory TransferHostRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHostRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferHostRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: TransferHostRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHostRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHostRequest copyWith(void Function(TransferHostRequest) updates) =>
      super.copyWith((message) => updates(message as TransferHostRequest))
          as TransferHostRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use TransferHostRequest() / TransferHostRequest.new instead')
  static TransferHostRequest create() => TransferHostRequest._();
  static $pb.GeneratedMessage $_createMessage() => TransferHostRequest._();
  @$core.override
  TransferHostRequest createEmptyInstance() => TransferHostRequest._();
  @$core.pragma('dart2js:noInline')
  static TransferHostRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferHostRequest>(
          TransferHostRequest.$_createMessage);
  static TransferHostRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class TransferHostResponse extends $pb.GeneratedMessage {
  factory TransferHostResponse({
    Space? space,
  }) {
    final result = TransferHostResponse._();
    if (space != null) result.space = space;
    return result;
  }

  TransferHostResponse._();

  factory TransferHostResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHostResponse()..mergeFromBuffer(data, registry);
  factory TransferHostResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHostResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferHostResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: TransferHostResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHostResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHostResponse copyWith(void Function(TransferHostResponse) updates) =>
      super.copyWith((message) => updates(message as TransferHostResponse))
          as TransferHostResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TransferHostResponse() / TransferHostResponse.new instead')
  static TransferHostResponse create() => TransferHostResponse._();
  static $pb.GeneratedMessage $_createMessage() => TransferHostResponse._();
  @$core.override
  TransferHostResponse createEmptyInstance() => TransferHostResponse._();
  @$core.pragma('dart2js:noInline')
  static TransferHostResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferHostResponse>(
          TransferHostResponse.$_createMessage);
  static TransferHostResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class MuteSpeakerRequest extends $pb.GeneratedMessage {
  factory MuteSpeakerRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = MuteSpeakerRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  MuteSpeakerRequest._();

  factory MuteSpeakerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteSpeakerRequest()..mergeFromBuffer(data, registry);
  factory MuteSpeakerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteSpeakerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteSpeakerRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: MuteSpeakerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteSpeakerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteSpeakerRequest copyWith(void Function(MuteSpeakerRequest) updates) =>
      super.copyWith((message) => updates(message as MuteSpeakerRequest))
          as MuteSpeakerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MuteSpeakerRequest() / MuteSpeakerRequest.new instead')
  static MuteSpeakerRequest create() => MuteSpeakerRequest._();
  static $pb.GeneratedMessage $_createMessage() => MuteSpeakerRequest._();
  @$core.override
  MuteSpeakerRequest createEmptyInstance() => MuteSpeakerRequest._();
  @$core.pragma('dart2js:noInline')
  static MuteSpeakerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MuteSpeakerRequest>(
          MuteSpeakerRequest.$_createMessage);
  static MuteSpeakerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class MuteSpeakerResponse extends $pb.GeneratedMessage {
  factory MuteSpeakerResponse({
    $core.int? mutedTracks,
  }) {
    final result = MuteSpeakerResponse._();
    if (mutedTracks != null) result.mutedTracks = mutedTracks;
    return result;
  }

  MuteSpeakerResponse._();

  factory MuteSpeakerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteSpeakerResponse()..mergeFromBuffer(data, registry);
  factory MuteSpeakerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MuteSpeakerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MuteSpeakerResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: MuteSpeakerResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'mutedTracks')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteSpeakerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MuteSpeakerResponse copyWith(void Function(MuteSpeakerResponse) updates) =>
      super.copyWith((message) => updates(message as MuteSpeakerResponse))
          as MuteSpeakerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use MuteSpeakerResponse() / MuteSpeakerResponse.new instead')
  static MuteSpeakerResponse create() => MuteSpeakerResponse._();
  static $pb.GeneratedMessage $_createMessage() => MuteSpeakerResponse._();
  @$core.override
  MuteSpeakerResponse createEmptyInstance() => MuteSpeakerResponse._();
  @$core.pragma('dart2js:noInline')
  static MuteSpeakerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MuteSpeakerResponse>(
          MuteSpeakerResponse.$_createMessage);
  static MuteSpeakerResponse? _defaultInstance;

  /// Microphone tracks that were muted; 0 when they were not publishing.
  @$pb.TagNumber(1)
  $core.int get mutedTracks => $_getIZ(0);
  @$pb.TagNumber(1)
  set mutedTracks($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMutedTracks() => $_has(0);
  @$pb.TagNumber(1)
  void clearMutedTracks() => $_clearField(1);
}

class RemoveParticipantRequest extends $pb.GeneratedMessage {
  factory RemoveParticipantRequest({
    $core.String? spaceId,
    $core.String? userId,
    $core.bool? ban,
  }) {
    final result = RemoveParticipantRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    if (ban != null) result.ban = ban;
    return result;
  }

  RemoveParticipantRequest._();

  factory RemoveParticipantRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveParticipantRequest()..mergeFromBuffer(data, registry);
  factory RemoveParticipantRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveParticipantRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveParticipantRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RemoveParticipantRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOB(3, _omitFieldNames ? '' : 'ban')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveParticipantRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveParticipantRequest copyWith(
          void Function(RemoveParticipantRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveParticipantRequest))
          as RemoveParticipantRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveParticipantRequest() / RemoveParticipantRequest.new instead')
  static RemoveParticipantRequest create() => RemoveParticipantRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveParticipantRequest._();
  @$core.override
  RemoveParticipantRequest createEmptyInstance() =>
      RemoveParticipantRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveParticipantRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveParticipantRequest>(
          RemoveParticipantRequest.$_createMessage);
  static RemoveParticipantRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// Also keep them from coming back.
  @$pb.TagNumber(3)
  $core.bool get ban => $_getBF(2);
  @$pb.TagNumber(3)
  set ban($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBan() => $_has(2);
  @$pb.TagNumber(3)
  void clearBan() => $_clearField(3);
}

class RemoveParticipantResponse extends $pb.GeneratedMessage {
  factory RemoveParticipantResponse() => RemoveParticipantResponse._();

  RemoveParticipantResponse._();

  factory RemoveParticipantResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveParticipantResponse()..mergeFromBuffer(data, registry);
  factory RemoveParticipantResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveParticipantResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveParticipantResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RemoveParticipantResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveParticipantResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveParticipantResponse copyWith(
          void Function(RemoveParticipantResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveParticipantResponse))
          as RemoveParticipantResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveParticipantResponse() / RemoveParticipantResponse.new instead')
  static RemoveParticipantResponse create() => RemoveParticipantResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveParticipantResponse._();
  @$core.override
  RemoveParticipantResponse createEmptyInstance() =>
      RemoveParticipantResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveParticipantResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveParticipantResponse>(
          RemoveParticipantResponse.$_createMessage);
  static RemoveParticipantResponse? _defaultInstance;
}

class UnbanUserRequest extends $pb.GeneratedMessage {
  factory UnbanUserRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = UnbanUserRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  UnbanUserRequest._();

  factory UnbanUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanUserRequest()..mergeFromBuffer(data, registry);
  factory UnbanUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnbanUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UnbanUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanUserRequest copyWith(void Function(UnbanUserRequest) updates) =>
      super.copyWith((message) => updates(message as UnbanUserRequest))
          as UnbanUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnbanUserRequest() / UnbanUserRequest.new instead')
  static UnbanUserRequest create() => UnbanUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnbanUserRequest._();
  @$core.override
  UnbanUserRequest createEmptyInstance() => UnbanUserRequest._();
  @$core.pragma('dart2js:noInline')
  static UnbanUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnbanUserRequest>(
          UnbanUserRequest.$_createMessage);
  static UnbanUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class UnbanUserResponse extends $pb.GeneratedMessage {
  factory UnbanUserResponse() => UnbanUserResponse._();

  UnbanUserResponse._();

  factory UnbanUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanUserResponse()..mergeFromBuffer(data, registry);
  factory UnbanUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnbanUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UnbanUserResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanUserResponse copyWith(void Function(UnbanUserResponse) updates) =>
      super.copyWith((message) => updates(message as UnbanUserResponse))
          as UnbanUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnbanUserResponse() / UnbanUserResponse.new instead')
  static UnbanUserResponse create() => UnbanUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnbanUserResponse._();
  @$core.override
  UnbanUserResponse createEmptyInstance() => UnbanUserResponse._();
  @$core.pragma('dart2js:noInline')
  static UnbanUserResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UnbanUserResponse>(
          UnbanUserResponse.$_createMessage);
  static UnbanUserResponse? _defaultInstance;
}

class ListBansRequest extends $pb.GeneratedMessage {
  factory ListBansRequest({
    $core.String? spaceId,
    $0.PageRequest? page,
  }) {
    final result = ListBansRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (page != null) result.page = page;
    return result;
  }

  ListBansRequest._();

  factory ListBansRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBansRequest()..mergeFromBuffer(data, registry);
  factory ListBansRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBansRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBansRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListBansRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBansRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBansRequest copyWith(void Function(ListBansRequest) updates) =>
      super.copyWith((message) => updates(message as ListBansRequest))
          as ListBansRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBansRequest() / ListBansRequest.new instead')
  static ListBansRequest create() => ListBansRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBansRequest._();
  @$core.override
  ListBansRequest createEmptyInstance() => ListBansRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBansRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBansRequest>(
          ListBansRequest.$_createMessage);
  static ListBansRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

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

/// Someone banned from a room.
class SpaceBan extends $pb.GeneratedMessage {
  factory SpaceBan({
    $0.UserSummary? user,
    $core.String? bannedById,
    $1.Timestamp? bannedAt,
  }) {
    final result = SpaceBan._();
    if (user != null) result.user = user;
    if (bannedById != null) result.bannedById = bannedById;
    if (bannedAt != null) result.bannedAt = bannedAt;
    return result;
  }

  SpaceBan._();

  factory SpaceBan.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceBan()..mergeFromBuffer(data, registry);
  factory SpaceBan.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceBan()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceBan',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceBan.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'bannedById')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'bannedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceBan clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceBan copyWith(void Function(SpaceBan) updates) =>
      super.copyWith((message) => updates(message as SpaceBan)) as SpaceBan;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceBan() / SpaceBan.new instead')
  static SpaceBan create() => SpaceBan._();
  static $pb.GeneratedMessage $_createMessage() => SpaceBan._();
  @$core.override
  SpaceBan createEmptyInstance() => SpaceBan._();
  @$core.pragma('dart2js:noInline')
  static SpaceBan getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SpaceBan>(SpaceBan.$_createMessage);
  static SpaceBan? _defaultInstance;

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
  $core.String get bannedById => $_getSZ(1);
  @$pb.TagNumber(2)
  set bannedById($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBannedById() => $_has(1);
  @$pb.TagNumber(2)
  void clearBannedById() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get bannedAt => $_getN(2);
  @$pb.TagNumber(3)
  set bannedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBannedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearBannedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureBannedAt() => $_ensure(2);
}

class ListBansResponse extends $pb.GeneratedMessage {
  factory ListBansResponse({
    $core.Iterable<SpaceBan>? bans,
    $0.PageInfo? page,
  }) {
    final result = ListBansResponse._();
    if (bans != null) result.bans.addAll(bans);
    if (page != null) result.page = page;
    return result;
  }

  ListBansResponse._();

  factory ListBansResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBansResponse()..mergeFromBuffer(data, registry);
  factory ListBansResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBansResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBansResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListBansResponse.$_createMessage)
    ..pPM<SpaceBan>(1, _omitFieldNames ? '' : 'bans',
        subBuilder: SpaceBan.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBansResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBansResponse copyWith(void Function(ListBansResponse) updates) =>
      super.copyWith((message) => updates(message as ListBansResponse))
          as ListBansResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBansResponse() / ListBansResponse.new instead')
  static ListBansResponse create() => ListBansResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBansResponse._();
  @$core.override
  ListBansResponse createEmptyInstance() => ListBansResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBansResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBansResponse>(
          ListBansResponse.$_createMessage);
  static ListBansResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SpaceBan> get bans => $_getList(0);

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

class SendReactionRequest extends $pb.GeneratedMessage {
  factory SendReactionRequest({
    $core.String? spaceId,
    $core.String? emoji,
    $core.String? nonce,
  }) {
    final result = SendReactionRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (emoji != null) result.emoji = emoji;
    if (nonce != null) result.nonce = nonce;
    return result;
  }

  SendReactionRequest._();

  factory SendReactionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendReactionRequest()..mergeFromBuffer(data, registry);
  factory SendReactionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendReactionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendReactionRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SendReactionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOS(3, _omitFieldNames ? '' : 'nonce')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendReactionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendReactionRequest copyWith(void Function(SendReactionRequest) updates) =>
      super.copyWith((message) => updates(message as SendReactionRequest))
          as SendReactionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SendReactionRequest() / SendReactionRequest.new instead')
  static SendReactionRequest create() => SendReactionRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendReactionRequest._();
  @$core.override
  SendReactionRequest createEmptyInstance() => SendReactionRequest._();
  @$core.pragma('dart2js:noInline')
  static SendReactionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendReactionRequest>(
          SendReactionRequest.$_createMessage);
  static SendReactionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  /// One emoji, or a custom emoji as `:shortcode:`.
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// Optional: handed back in `SpaceReaction.nonce` so the sender's client can
  /// tell its own burst from the others. Everyone following the room sees it,
  /// so pick a fresh random value for every burst.
  @$pb.TagNumber(3)
  $core.String get nonce => $_getSZ(2);
  @$pb.TagNumber(3)
  set nonce($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNonce() => $_has(2);
  @$pb.TagNumber(3)
  void clearNonce() => $_clearField(3);
}

class SendReactionResponse extends $pb.GeneratedMessage {
  factory SendReactionResponse() => SendReactionResponse._();

  SendReactionResponse._();

  factory SendReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendReactionResponse()..mergeFromBuffer(data, registry);
  factory SendReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendReactionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SendReactionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendReactionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendReactionResponse copyWith(void Function(SendReactionResponse) updates) =>
      super.copyWith((message) => updates(message as SendReactionResponse))
          as SendReactionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendReactionResponse() / SendReactionResponse.new instead')
  static SendReactionResponse create() => SendReactionResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendReactionResponse._();
  @$core.override
  SendReactionResponse createEmptyInstance() => SendReactionResponse._();
  @$core.pragma('dart2js:noInline')
  static SendReactionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendReactionResponse>(
          SendReactionResponse.$_createMessage);
  static SendReactionResponse? _defaultInstance;
}

class SetPinRequest extends $pb.GeneratedMessage {
  factory SetPinRequest({
    $core.String? spaceId,
    $core.String? text,
    $core.String? url,
  }) {
    final result = SetPinRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (text != null) result.text = text;
    if (url != null) result.url = url;
    return result;
  }

  SetPinRequest._();

  factory SetPinRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPinRequest()..mergeFromBuffer(data, registry);
  factory SetPinRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPinRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPinRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetPinRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPinRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPinRequest copyWith(void Function(SetPinRequest) updates) =>
      super.copyWith((message) => updates(message as SetPinRequest))
          as SetPinRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetPinRequest() / SetPinRequest.new instead')
  static SetPinRequest create() => SetPinRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetPinRequest._();
  @$core.override
  SetPinRequest createEmptyInstance() => SetPinRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPinRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetPinRequest>(
          SetPinRequest.$_createMessage);
  static SetPinRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  /// Up to 200 characters.
  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// An http(s) link of up to 2000 characters.
  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);
}

class SetPinResponse extends $pb.GeneratedMessage {
  factory SetPinResponse({
    Space? space,
  }) {
    final result = SetPinResponse._();
    if (space != null) result.space = space;
    return result;
  }

  SetPinResponse._();

  factory SetPinResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPinResponse()..mergeFromBuffer(data, registry);
  factory SetPinResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPinResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPinResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetPinResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPinResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPinResponse copyWith(void Function(SetPinResponse) updates) =>
      super.copyWith((message) => updates(message as SetPinResponse))
          as SetPinResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetPinResponse() / SetPinResponse.new instead')
  static SetPinResponse create() => SetPinResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetPinResponse._();
  @$core.override
  SetPinResponse createEmptyInstance() => SetPinResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPinResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetPinResponse>(
          SetPinResponse.$_createMessage);
  static SetPinResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class InviteToSpaceRequest extends $pb.GeneratedMessage {
  factory InviteToSpaceRequest({
    $core.String? spaceId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToSpaceRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToSpaceRequest._();

  factory InviteToSpaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToSpaceRequest()..mergeFromBuffer(data, registry);
  factory InviteToSpaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToSpaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToSpaceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToSpaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToSpaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToSpaceRequest copyWith(void Function(InviteToSpaceRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToSpaceRequest))
          as InviteToSpaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToSpaceRequest() / InviteToSpaceRequest.new instead')
  static InviteToSpaceRequest create() => InviteToSpaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToSpaceRequest._();
  @$core.override
  InviteToSpaceRequest createEmptyInstance() => InviteToSpaceRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToSpaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToSpaceRequest>(
          InviteToSpaceRequest.$_createMessage);
  static InviteToSpaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  /// Up to 50 friends of the caller per call.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToSpaceResponse extends $pb.GeneratedMessage {
  factory InviteToSpaceResponse({
    $core.int? invitedCount,
  }) {
    final result = InviteToSpaceResponse._();
    if (invitedCount != null) result.invitedCount = invitedCount;
    return result;
  }

  InviteToSpaceResponse._();

  factory InviteToSpaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToSpaceResponse()..mergeFromBuffer(data, registry);
  factory InviteToSpaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToSpaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToSpaceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToSpaceResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'invitedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToSpaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToSpaceResponse copyWith(
          void Function(InviteToSpaceResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToSpaceResponse))
          as InviteToSpaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToSpaceResponse() / InviteToSpaceResponse.new instead')
  static InviteToSpaceResponse create() => InviteToSpaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToSpaceResponse._();
  @$core.override
  InviteToSpaceResponse createEmptyInstance() => InviteToSpaceResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToSpaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToSpaceResponse>(
          InviteToSpaceResponse.$_createMessage);
  static InviteToSpaceResponse? _defaultInstance;

  /// How many new invitations went out.
  @$pb.TagNumber(1)
  $core.int get invitedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set invitedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInvitedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearInvitedCount() => $_clearField(1);
}

class RevokeSpaceInviteRequest extends $pb.GeneratedMessage {
  factory RevokeSpaceInviteRequest({
    $core.String? spaceId,
    $core.String? userId,
  }) {
    final result = RevokeSpaceInviteRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RevokeSpaceInviteRequest._();

  factory RevokeSpaceInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSpaceInviteRequest()..mergeFromBuffer(data, registry);
  factory RevokeSpaceInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSpaceInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeSpaceInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RevokeSpaceInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSpaceInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSpaceInviteRequest copyWith(
          void Function(RevokeSpaceInviteRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeSpaceInviteRequest))
          as RevokeSpaceInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeSpaceInviteRequest() / RevokeSpaceInviteRequest.new instead')
  static RevokeSpaceInviteRequest create() => RevokeSpaceInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeSpaceInviteRequest._();
  @$core.override
  RevokeSpaceInviteRequest createEmptyInstance() =>
      RevokeSpaceInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeSpaceInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeSpaceInviteRequest>(
          RevokeSpaceInviteRequest.$_createMessage);
  static RevokeSpaceInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RevokeSpaceInviteResponse extends $pb.GeneratedMessage {
  factory RevokeSpaceInviteResponse() => RevokeSpaceInviteResponse._();

  RevokeSpaceInviteResponse._();

  factory RevokeSpaceInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSpaceInviteResponse()..mergeFromBuffer(data, registry);
  factory RevokeSpaceInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeSpaceInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeSpaceInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RevokeSpaceInviteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSpaceInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeSpaceInviteResponse copyWith(
          void Function(RevokeSpaceInviteResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeSpaceInviteResponse))
          as RevokeSpaceInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeSpaceInviteResponse() / RevokeSpaceInviteResponse.new instead')
  static RevokeSpaceInviteResponse create() => RevokeSpaceInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeSpaceInviteResponse._();
  @$core.override
  RevokeSpaceInviteResponse createEmptyInstance() =>
      RevokeSpaceInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeSpaceInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeSpaceInviteResponse>(
          RevokeSpaceInviteResponse.$_createMessage);
  static RevokeSpaceInviteResponse? _defaultInstance;
}

class ListSpaceInvitesRequest extends $pb.GeneratedMessage {
  factory ListSpaceInvitesRequest({
    $core.String? spaceId,
    $0.PageRequest? page,
  }) {
    final result = ListSpaceInvitesRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (page != null) result.page = page;
    return result;
  }

  ListSpaceInvitesRequest._();

  factory ListSpaceInvitesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSpaceInvitesRequest()..mergeFromBuffer(data, registry);
  factory ListSpaceInvitesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSpaceInvitesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSpaceInvitesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListSpaceInvitesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSpaceInvitesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSpaceInvitesRequest copyWith(
          void Function(ListSpaceInvitesRequest) updates) =>
      super.copyWith((message) => updates(message as ListSpaceInvitesRequest))
          as ListSpaceInvitesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSpaceInvitesRequest() / ListSpaceInvitesRequest.new instead')
  static ListSpaceInvitesRequest create() => ListSpaceInvitesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSpaceInvitesRequest._();
  @$core.override
  ListSpaceInvitesRequest createEmptyInstance() => ListSpaceInvitesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSpaceInvitesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSpaceInvitesRequest>(
          ListSpaceInvitesRequest.$_createMessage);
  static ListSpaceInvitesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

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

/// An invitation to a room.
class SpaceInvite extends $pb.GeneratedMessage {
  factory SpaceInvite({
    $0.UserSummary? user,
    $core.String? invitedById,
    $1.Timestamp? invitedAt,
  }) {
    final result = SpaceInvite._();
    if (user != null) result.user = user;
    if (invitedById != null) result.invitedById = invitedById;
    if (invitedAt != null) result.invitedAt = invitedAt;
    return result;
  }

  SpaceInvite._();

  factory SpaceInvite.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceInvite()..mergeFromBuffer(data, registry);
  factory SpaceInvite.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceInvite()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceInvite',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceInvite.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'invitedById')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'invitedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceInvite clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceInvite copyWith(void Function(SpaceInvite) updates) =>
      super.copyWith((message) => updates(message as SpaceInvite))
          as SpaceInvite;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceInvite() / SpaceInvite.new instead')
  static SpaceInvite create() => SpaceInvite._();
  static $pb.GeneratedMessage $_createMessage() => SpaceInvite._();
  @$core.override
  SpaceInvite createEmptyInstance() => SpaceInvite._();
  @$core.pragma('dart2js:noInline')
  static SpaceInvite getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceInvite>(
          SpaceInvite.$_createMessage);
  static SpaceInvite? _defaultInstance;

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
  $core.String get invitedById => $_getSZ(1);
  @$pb.TagNumber(2)
  set invitedById($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedById() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedById() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get invitedAt => $_getN(2);
  @$pb.TagNumber(3)
  set invitedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasInvitedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearInvitedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureInvitedAt() => $_ensure(2);
}

class ListSpaceInvitesResponse extends $pb.GeneratedMessage {
  factory ListSpaceInvitesResponse({
    $core.Iterable<SpaceInvite>? invites,
    $0.PageInfo? page,
  }) {
    final result = ListSpaceInvitesResponse._();
    if (invites != null) result.invites.addAll(invites);
    if (page != null) result.page = page;
    return result;
  }

  ListSpaceInvitesResponse._();

  factory ListSpaceInvitesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSpaceInvitesResponse()..mergeFromBuffer(data, registry);
  factory ListSpaceInvitesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSpaceInvitesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSpaceInvitesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListSpaceInvitesResponse.$_createMessage)
    ..pPM<SpaceInvite>(1, _omitFieldNames ? '' : 'invites',
        subBuilder: SpaceInvite.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSpaceInvitesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSpaceInvitesResponse copyWith(
          void Function(ListSpaceInvitesResponse) updates) =>
      super.copyWith((message) => updates(message as ListSpaceInvitesResponse))
          as ListSpaceInvitesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSpaceInvitesResponse() / ListSpaceInvitesResponse.new instead')
  static ListSpaceInvitesResponse create() => ListSpaceInvitesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSpaceInvitesResponse._();
  @$core.override
  ListSpaceInvitesResponse createEmptyInstance() =>
      ListSpaceInvitesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSpaceInvitesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSpaceInvitesResponse>(
          ListSpaceInvitesResponse.$_createMessage);
  static ListSpaceInvitesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SpaceInvite> get invites => $_getList(0);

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

class SetReminderRequest extends $pb.GeneratedMessage {
  factory SetReminderRequest({
    $core.String? spaceId,
    $core.bool? remind,
  }) {
    final result = SetReminderRequest._();
    if (spaceId != null) result.spaceId = spaceId;
    if (remind != null) result.remind = remind;
    return result;
  }

  SetReminderRequest._();

  factory SetReminderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderRequest()..mergeFromBuffer(data, registry);
  factory SetReminderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReminderRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetReminderRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOB(2, _omitFieldNames ? '' : 'remind')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderRequest copyWith(void Function(SetReminderRequest) updates) =>
      super.copyWith((message) => updates(message as SetReminderRequest))
          as SetReminderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetReminderRequest() / SetReminderRequest.new instead')
  static SetReminderRequest create() => SetReminderRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetReminderRequest._();
  @$core.override
  SetReminderRequest createEmptyInstance() => SetReminderRequest._();
  @$core.pragma('dart2js:noInline')
  static SetReminderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReminderRequest>(
          SetReminderRequest.$_createMessage);
  static SetReminderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get remind => $_getBF(1);
  @$pb.TagNumber(2)
  set remind($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRemind() => $_has(1);
  @$pb.TagNumber(2)
  void clearRemind() => $_clearField(2);
}

class SetReminderResponse extends $pb.GeneratedMessage {
  factory SetReminderResponse({
    Space? space,
  }) {
    final result = SetReminderResponse._();
    if (space != null) result.space = space;
    return result;
  }

  SetReminderResponse._();

  factory SetReminderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderResponse()..mergeFromBuffer(data, registry);
  factory SetReminderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetReminderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetReminderResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetReminderResponse.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetReminderResponse copyWith(void Function(SetReminderResponse) updates) =>
      super.copyWith((message) => updates(message as SetReminderResponse))
          as SetReminderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetReminderResponse() / SetReminderResponse.new instead')
  static SetReminderResponse create() => SetReminderResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetReminderResponse._();
  @$core.override
  SetReminderResponse createEmptyInstance() => SetReminderResponse._();
  @$core.pragma('dart2js:noInline')
  static SetReminderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetReminderResponse>(
          SetReminderResponse.$_createMessage);
  static SetReminderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class ListLiveSpacesRequest extends $pb.GeneratedMessage {
  factory ListLiveSpacesRequest({
    LiveScope? scope,
    $core.String? tag,
    $core.String? language,
    $0.PageRequest? page,
  }) {
    final result = ListLiveSpacesRequest._();
    if (scope != null) result.scope = scope;
    if (tag != null) result.tag = tag;
    if (language != null) result.language = language;
    if (page != null) result.page = page;
    return result;
  }

  ListLiveSpacesRequest._();

  factory ListLiveSpacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSpacesRequest()..mergeFromBuffer(data, registry);
  factory ListLiveSpacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSpacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveSpacesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListLiveSpacesRequest.$_createMessage)
    ..aE<LiveScope>(1, _omitFieldNames ? '' : 'scope',
        enumValues: LiveScope.values)
    ..aOS(2, _omitFieldNames ? '' : 'tag')
    ..aOS(3, _omitFieldNames ? '' : 'language')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSpacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSpacesRequest copyWith(
          void Function(ListLiveSpacesRequest) updates) =>
      super.copyWith((message) => updates(message as ListLiveSpacesRequest))
          as ListLiveSpacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveSpacesRequest() / ListLiveSpacesRequest.new instead')
  static ListLiveSpacesRequest create() => ListLiveSpacesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveSpacesRequest._();
  @$core.override
  ListLiveSpacesRequest createEmptyInstance() => ListLiveSpacesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLiveSpacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveSpacesRequest>(
          ListLiveSpacesRequest.$_createMessage);
  static ListLiveSpacesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  LiveScope get scope => $_getN(0);
  @$pb.TagNumber(1)
  set scope(LiveScope value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasScope() => $_has(0);
  @$pb.TagNumber(1)
  void clearScope() => $_clearField(1);

  /// PUBLIC only: rooms carrying this tag.
  @$pb.TagNumber(2)
  $core.String get tag => $_getSZ(1);
  @$pb.TagNumber(2)
  set tag($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTag() => $_has(1);
  @$pb.TagNumber(2)
  void clearTag() => $_clearField(2);

  /// PUBLIC only: rooms held in this language.
  @$pb.TagNumber(3)
  $core.String get language => $_getSZ(2);
  @$pb.TagNumber(3)
  set language($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLanguage() => $_has(2);
  @$pb.TagNumber(3)
  void clearLanguage() => $_clearField(3);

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

class ListLiveSpacesResponse extends $pb.GeneratedMessage {
  factory ListLiveSpacesResponse({
    $core.Iterable<Space>? spaces,
    $0.PageInfo? page,
  }) {
    final result = ListLiveSpacesResponse._();
    if (spaces != null) result.spaces.addAll(spaces);
    if (page != null) result.page = page;
    return result;
  }

  ListLiveSpacesResponse._();

  factory ListLiveSpacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSpacesResponse()..mergeFromBuffer(data, registry);
  factory ListLiveSpacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSpacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveSpacesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListLiveSpacesResponse.$_createMessage)
    ..pPM<Space>(1, _omitFieldNames ? '' : 'spaces',
        subBuilder: Space.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSpacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSpacesResponse copyWith(
          void Function(ListLiveSpacesResponse) updates) =>
      super.copyWith((message) => updates(message as ListLiveSpacesResponse))
          as ListLiveSpacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveSpacesResponse() / ListLiveSpacesResponse.new instead')
  static ListLiveSpacesResponse create() => ListLiveSpacesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveSpacesResponse._();
  @$core.override
  ListLiveSpacesResponse createEmptyInstance() => ListLiveSpacesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLiveSpacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveSpacesResponse>(
          ListLiveSpacesResponse.$_createMessage);
  static ListLiveSpacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Space> get spaces => $_getList(0);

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

class ListUpcomingSpacesRequest extends $pb.GeneratedMessage {
  factory ListUpcomingSpacesRequest({
    $core.String? tag,
    $core.String? language,
    $core.bool? remindersOnly,
    $0.PageRequest? page,
  }) {
    final result = ListUpcomingSpacesRequest._();
    if (tag != null) result.tag = tag;
    if (language != null) result.language = language;
    if (remindersOnly != null) result.remindersOnly = remindersOnly;
    if (page != null) result.page = page;
    return result;
  }

  ListUpcomingSpacesRequest._();

  factory ListUpcomingSpacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingSpacesRequest()..mergeFromBuffer(data, registry);
  factory ListUpcomingSpacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingSpacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUpcomingSpacesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListUpcomingSpacesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aOS(2, _omitFieldNames ? '' : 'language')
    ..aOB(3, _omitFieldNames ? '' : 'remindersOnly')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingSpacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingSpacesRequest copyWith(
          void Function(ListUpcomingSpacesRequest) updates) =>
      super.copyWith((message) => updates(message as ListUpcomingSpacesRequest))
          as ListUpcomingSpacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUpcomingSpacesRequest() / ListUpcomingSpacesRequest.new instead')
  static ListUpcomingSpacesRequest create() => ListUpcomingSpacesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUpcomingSpacesRequest._();
  @$core.override
  ListUpcomingSpacesRequest createEmptyInstance() =>
      ListUpcomingSpacesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUpcomingSpacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUpcomingSpacesRequest>(
          ListUpcomingSpacesRequest.$_createMessage);
  static ListUpcomingSpacesRequest? _defaultInstance;

  /// Rooms carrying this tag.
  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Rooms held in this language.
  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);

  /// Only rooms the caller asked to be reminded of.
  @$pb.TagNumber(3)
  $core.bool get remindersOnly => $_getBF(2);
  @$pb.TagNumber(3)
  set remindersOnly($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemindersOnly() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemindersOnly() => $_clearField(3);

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

class ListUpcomingSpacesResponse extends $pb.GeneratedMessage {
  factory ListUpcomingSpacesResponse({
    $core.Iterable<Space>? spaces,
    $0.PageInfo? page,
  }) {
    final result = ListUpcomingSpacesResponse._();
    if (spaces != null) result.spaces.addAll(spaces);
    if (page != null) result.page = page;
    return result;
  }

  ListUpcomingSpacesResponse._();

  factory ListUpcomingSpacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingSpacesResponse()..mergeFromBuffer(data, registry);
  factory ListUpcomingSpacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUpcomingSpacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUpcomingSpacesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListUpcomingSpacesResponse.$_createMessage)
    ..pPM<Space>(1, _omitFieldNames ? '' : 'spaces',
        subBuilder: Space.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingSpacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUpcomingSpacesResponse copyWith(
          void Function(ListUpcomingSpacesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListUpcomingSpacesResponse))
          as ListUpcomingSpacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUpcomingSpacesResponse() / ListUpcomingSpacesResponse.new instead')
  static ListUpcomingSpacesResponse create() => ListUpcomingSpacesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUpcomingSpacesResponse._();
  @$core.override
  ListUpcomingSpacesResponse createEmptyInstance() =>
      ListUpcomingSpacesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUpcomingSpacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUpcomingSpacesResponse>(
          ListUpcomingSpacesResponse.$_createMessage);
  static ListUpcomingSpacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Space> get spaces => $_getList(0);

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

class ListMySpacesRequest extends $pb.GeneratedMessage {
  factory ListMySpacesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMySpacesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMySpacesRequest._();

  factory ListMySpacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySpacesRequest()..mergeFromBuffer(data, registry);
  factory ListMySpacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySpacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMySpacesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListMySpacesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySpacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySpacesRequest copyWith(void Function(ListMySpacesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMySpacesRequest))
          as ListMySpacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMySpacesRequest() / ListMySpacesRequest.new instead')
  static ListMySpacesRequest create() => ListMySpacesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMySpacesRequest._();
  @$core.override
  ListMySpacesRequest createEmptyInstance() => ListMySpacesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMySpacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMySpacesRequest>(
          ListMySpacesRequest.$_createMessage);
  static ListMySpacesRequest? _defaultInstance;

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

class ListMySpacesResponse extends $pb.GeneratedMessage {
  factory ListMySpacesResponse({
    $core.Iterable<Space>? spaces,
    $0.PageInfo? page,
  }) {
    final result = ListMySpacesResponse._();
    if (spaces != null) result.spaces.addAll(spaces);
    if (page != null) result.page = page;
    return result;
  }

  ListMySpacesResponse._();

  factory ListMySpacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySpacesResponse()..mergeFromBuffer(data, registry);
  factory ListMySpacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMySpacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMySpacesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListMySpacesResponse.$_createMessage)
    ..pPM<Space>(1, _omitFieldNames ? '' : 'spaces',
        subBuilder: Space.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySpacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMySpacesResponse copyWith(void Function(ListMySpacesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMySpacesResponse))
          as ListMySpacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMySpacesResponse() / ListMySpacesResponse.new instead')
  static ListMySpacesResponse create() => ListMySpacesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMySpacesResponse._();
  @$core.override
  ListMySpacesResponse createEmptyInstance() => ListMySpacesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMySpacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMySpacesResponse>(
          ListMySpacesResponse.$_createMessage);
  static ListMySpacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Space> get spaces => $_getList(0);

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
    $core.String? language,
    $core.int? limit,
  }) {
    final result = ListPopularTagsRequest._();
    if (language != null) result.language = language;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListPopularTagsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'language')
    ..aI(2, _omitFieldNames ? '' : 'limit')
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

  /// Tags of rooms held in this language; empty for all.
  @$pb.TagNumber(1)
  $core.String get language => $_getSZ(0);
  @$pb.TagNumber(1)
  set language($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLanguage() => $_has(0);
  @$pb.TagNumber(1)
  void clearLanguage() => $_clearField(1);

  /// How many tags (default 20, at most 50).
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

/// A tag with what is happening under it right now.
class PopularTag extends $pb.GeneratedMessage {
  factory PopularTag({
    $core.String? tag,
    $core.int? spaceCount,
    $core.int? listenerCount,
  }) {
    final result = PopularTag._();
    if (tag != null) result.tag = tag;
    if (spaceCount != null) result.spaceCount = spaceCount;
    if (listenerCount != null) result.listenerCount = listenerCount;
    return result;
  }

  PopularTag._();

  factory PopularTag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PopularTag()..mergeFromBuffer(data, registry);
  factory PopularTag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PopularTag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PopularTag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: PopularTag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aI(2, _omitFieldNames ? '' : 'spaceCount')
    ..aI(3, _omitFieldNames ? '' : 'listenerCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PopularTag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PopularTag copyWith(void Function(PopularTag) updates) =>
      super.copyWith((message) => updates(message as PopularTag)) as PopularTag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PopularTag() / PopularTag.new instead')
  static PopularTag create() => PopularTag._();
  static $pb.GeneratedMessage $_createMessage() => PopularTag._();
  @$core.override
  PopularTag createEmptyInstance() => PopularTag._();
  @$core.pragma('dart2js:noInline')
  static PopularTag getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PopularTag>(PopularTag.$_createMessage);
  static PopularTag? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tag => $_getSZ(0);
  @$pb.TagNumber(1)
  set tag($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTag() => $_has(0);
  @$pb.TagNumber(1)
  void clearTag() => $_clearField(1);

  /// Live public rooms carrying it.
  @$pb.TagNumber(2)
  $core.int get spaceCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set spaceCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSpaceCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearSpaceCount() => $_clearField(2);

  /// People inside those rooms.
  @$pb.TagNumber(3)
  $core.int get listenerCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set listenerCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasListenerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearListenerCount() => $_clearField(3);
}

class ListPopularTagsResponse extends $pb.GeneratedMessage {
  factory ListPopularTagsResponse({
    $core.Iterable<PopularTag>? tags,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListPopularTagsResponse.$_createMessage)
    ..pPM<PopularTag>(1, _omitFieldNames ? '' : 'tags',
        subBuilder: PopularTag.$_createMessage)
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
  $pb.PbList<PopularTag> get tags => $_getList(0);
}

class ListFriendsInRoomsRequest extends $pb.GeneratedMessage {
  factory ListFriendsInRoomsRequest() => ListFriendsInRoomsRequest._();

  ListFriendsInRoomsRequest._();

  factory ListFriendsInRoomsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsInRoomsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendsInRoomsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsInRoomsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsInRoomsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListFriendsInRoomsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsInRoomsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsInRoomsRequest copyWith(
          void Function(ListFriendsInRoomsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendsInRoomsRequest))
          as ListFriendsInRoomsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsInRoomsRequest() / ListFriendsInRoomsRequest.new instead')
  static ListFriendsInRoomsRequest create() => ListFriendsInRoomsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsInRoomsRequest._();
  @$core.override
  ListFriendsInRoomsRequest createEmptyInstance() =>
      ListFriendsInRoomsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsInRoomsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsInRoomsRequest>(
          ListFriendsInRoomsRequest.$_createMessage);
  static ListFriendsInRoomsRequest? _defaultInstance;
}

/// A friend who is inside a room or hangout the caller could enter.
class FriendInRoom extends $pb.GeneratedMessage {
  factory FriendInRoom({
    $0.UserSummary? user,
    $core.String? spaceId,
    $core.String? hangoutId,
    $core.String? title,
    $core.String? emoji,
    SpaceRole? role,
    $1.Timestamp? since,
  }) {
    final result = FriendInRoom._();
    if (user != null) result.user = user;
    if (spaceId != null) result.spaceId = spaceId;
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (title != null) result.title = title;
    if (emoji != null) result.emoji = emoji;
    if (role != null) result.role = role;
    if (since != null) result.since = since;
    return result;
  }

  FriendInRoom._();

  factory FriendInRoom.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendInRoom()..mergeFromBuffer(data, registry);
  factory FriendInRoom.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendInRoom()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendInRoom',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: FriendInRoom.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'spaceId')
    ..aOS(3, _omitFieldNames ? '' : 'hangoutId')
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aE<SpaceRole>(6, _omitFieldNames ? '' : 'role',
        enumValues: SpaceRole.values)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'since',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendInRoom clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendInRoom copyWith(void Function(FriendInRoom) updates) =>
      super.copyWith((message) => updates(message as FriendInRoom))
          as FriendInRoom;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendInRoom() / FriendInRoom.new instead')
  static FriendInRoom create() => FriendInRoom._();
  static $pb.GeneratedMessage $_createMessage() => FriendInRoom._();
  @$core.override
  FriendInRoom createEmptyInstance() => FriendInRoom._();
  @$core.pragma('dart2js:noInline')
  static FriendInRoom getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendInRoom>(
          FriendInRoom.$_createMessage);
  static FriendInRoom? _defaultInstance;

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

  /// Exactly one of the two is set.
  @$pb.TagNumber(2)
  $core.String get spaceId => $_getSZ(1);
  @$pb.TagNumber(2)
  set spaceId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSpaceId() => $_has(1);
  @$pb.TagNumber(2)
  void clearSpaceId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get hangoutId => $_getSZ(2);
  @$pb.TagNumber(3)
  set hangoutId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHangoutId() => $_has(2);
  @$pb.TagNumber(3)
  void clearHangoutId() => $_clearField(3);

  /// The room's title or the hangout's name.
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  /// The hangout's emoji; empty for rooms.
  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  /// Rooms only.
  @$pb.TagNumber(6)
  SpaceRole get role => $_getN(5);
  @$pb.TagNumber(6)
  set role(SpaceRole value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRole() => $_has(5);
  @$pb.TagNumber(6)
  void clearRole() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get since => $_getN(6);
  @$pb.TagNumber(7)
  set since($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasSince() => $_has(6);
  @$pb.TagNumber(7)
  void clearSince() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureSince() => $_ensure(6);
}

class ListFriendsInRoomsResponse extends $pb.GeneratedMessage {
  factory ListFriendsInRoomsResponse({
    $core.Iterable<FriendInRoom>? friends,
  }) {
    final result = ListFriendsInRoomsResponse._();
    if (friends != null) result.friends.addAll(friends);
    return result;
  }

  ListFriendsInRoomsResponse._();

  factory ListFriendsInRoomsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsInRoomsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendsInRoomsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsInRoomsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsInRoomsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListFriendsInRoomsResponse.$_createMessage)
    ..pPM<FriendInRoom>(1, _omitFieldNames ? '' : 'friends',
        subBuilder: FriendInRoom.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsInRoomsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsInRoomsResponse copyWith(
          void Function(ListFriendsInRoomsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendsInRoomsResponse))
          as ListFriendsInRoomsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsInRoomsResponse() / ListFriendsInRoomsResponse.new instead')
  static ListFriendsInRoomsResponse create() => ListFriendsInRoomsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsInRoomsResponse._();
  @$core.override
  ListFriendsInRoomsResponse createEmptyInstance() =>
      ListFriendsInRoomsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsInRoomsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsInRoomsResponse>(
          ListFriendsInRoomsResponse.$_createMessage);
  static ListFriendsInRoomsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FriendInRoom> get friends => $_getList(0);
}

/// A persistent voice room of a friend group.
class Hangout extends $pb.GeneratedMessage {
  factory Hangout({
    $core.String? id,
    $core.String? name,
    $core.String? emoji,
    $0.UserSummary? owner,
    $core.bool? membersCanInvite,
    $core.int? memberCount,
    $core.int? insideCount,
    $core.Iterable<HangoutMember>? members,
    $1.Timestamp? lastActiveAt,
    $1.Timestamp? createdAt,
    HangoutViewer? viewer,
  }) {
    final result = Hangout._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (owner != null) result.owner = owner;
    if (membersCanInvite != null) result.membersCanInvite = membersCanInvite;
    if (memberCount != null) result.memberCount = memberCount;
    if (insideCount != null) result.insideCount = insideCount;
    if (members != null) result.members.addAll(members);
    if (lastActiveAt != null) result.lastActiveAt = lastActiveAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  Hangout._();

  factory Hangout.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hangout()..mergeFromBuffer(data, registry);
  factory Hangout.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hangout()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Hangout',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: Hangout.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'membersCanInvite')
    ..aI(6, _omitFieldNames ? '' : 'memberCount')
    ..aI(7, _omitFieldNames ? '' : 'insideCount')
    ..pPM<HangoutMember>(8, _omitFieldNames ? '' : 'members',
        subBuilder: HangoutMember.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'lastActiveAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<HangoutViewer>(11, _omitFieldNames ? '' : 'viewer',
        subBuilder: HangoutViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hangout clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hangout copyWith(void Function(Hangout) updates) =>
      super.copyWith((message) => updates(message as Hangout)) as Hangout;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Hangout() / Hangout.new instead')
  static Hangout create() => Hangout._();
  static $pb.GeneratedMessage $_createMessage() => Hangout._();
  @$core.override
  Hangout createEmptyInstance() => Hangout._();
  @$core.pragma('dart2js:noInline')
  static Hangout getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Hangout>(Hangout.$_createMessage);
  static Hangout? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 1–40 characters.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// One emoji standing in for an icon.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.UserSummary get owner => $_getN(3);
  @$pb.TagNumber(4)
  set owner($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasOwner() => $_has(3);
  @$pb.TagNumber(4)
  void clearOwner() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureOwner() => $_ensure(3);

  /// Members may invite their friends too; otherwise only the owner.
  @$pb.TagNumber(5)
  $core.bool get membersCanInvite => $_getBF(4);
  @$pb.TagNumber(5)
  set membersCanInvite($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasMembersCanInvite() => $_has(4);
  @$pb.TagNumber(5)
  void clearMembersCanInvite() => $_clearField(5);

  /// Members, the owner included; invitations are not counted.
  @$pb.TagNumber(6)
  $core.int get memberCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set memberCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMemberCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearMemberCount() => $_clearField(6);

  /// People in the voice room right now. The hangout is "open" when > 0.
  @$pb.TagNumber(7)
  $core.int get insideCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set insideCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasInsideCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearInsideCount() => $_clearField(7);

  /// Members first (those inside leading), then open invitations. Invitees
  /// only see the members.
  @$pb.TagNumber(8)
  $pb.PbList<HangoutMember> get members => $_getList(7);

  /// The last time somebody was inside.
  @$pb.TagNumber(9)
  $1.Timestamp get lastActiveAt => $_getN(8);
  @$pb.TagNumber(9)
  set lastActiveAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasLastActiveAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearLastActiveAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureLastActiveAt() => $_ensure(8);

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

  /// The caller's own relation to the hangout. Unset in realtime pushes.
  @$pb.TagNumber(11)
  HangoutViewer get viewer => $_getN(10);
  @$pb.TagNumber(11)
  set viewer(HangoutViewer value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasViewer() => $_has(10);
  @$pb.TagNumber(11)
  void clearViewer() => $_clearField(11);
  @$pb.TagNumber(11)
  HangoutViewer ensureViewer() => $_ensure(10);
}

class HangoutMember extends $pb.GeneratedMessage {
  factory HangoutMember({
    $0.UserSummary? user,
    HangoutMemberState? state,
    $core.bool? owner,
    $core.bool? inside,
    $1.Timestamp? insideSince,
    $core.String? invitedById,
    $1.Timestamp? joinedAt,
  }) {
    final result = HangoutMember._();
    if (user != null) result.user = user;
    if (state != null) result.state = state;
    if (owner != null) result.owner = owner;
    if (inside != null) result.inside = inside;
    if (insideSince != null) result.insideSince = insideSince;
    if (invitedById != null) result.invitedById = invitedById;
    if (joinedAt != null) result.joinedAt = joinedAt;
    return result;
  }

  HangoutMember._();

  factory HangoutMember.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutMember()..mergeFromBuffer(data, registry);
  factory HangoutMember.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutMember()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutMember',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutMember.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<HangoutMemberState>(2, _omitFieldNames ? '' : 'state',
        enumValues: HangoutMemberState.values)
    ..aOB(3, _omitFieldNames ? '' : 'owner')
    ..aOB(4, _omitFieldNames ? '' : 'inside')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'insideSince',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'invitedById')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutMember clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutMember copyWith(void Function(HangoutMember) updates) =>
      super.copyWith((message) => updates(message as HangoutMember))
          as HangoutMember;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutMember() / HangoutMember.new instead')
  static HangoutMember create() => HangoutMember._();
  static $pb.GeneratedMessage $_createMessage() => HangoutMember._();
  @$core.override
  HangoutMember createEmptyInstance() => HangoutMember._();
  @$core.pragma('dart2js:noInline')
  static HangoutMember getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutMember>(
          HangoutMember.$_createMessage);
  static HangoutMember? _defaultInstance;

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
  HangoutMemberState get state => $_getN(1);
  @$pb.TagNumber(2)
  set state(HangoutMemberState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get owner => $_getBF(2);
  @$pb.TagNumber(3)
  set owner($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOwner() => $_has(2);
  @$pb.TagNumber(3)
  void clearOwner() => $_clearField(3);

  /// In the voice room right now.
  @$pb.TagNumber(4)
  $core.bool get inside => $_getBF(3);
  @$pb.TagNumber(4)
  set inside($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasInside() => $_has(3);
  @$pb.TagNumber(4)
  void clearInside() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get insideSince => $_getN(4);
  @$pb.TagNumber(5)
  set insideSince($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasInsideSince() => $_has(4);
  @$pb.TagNumber(5)
  void clearInsideSince() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureInsideSince() => $_ensure(4);

  /// Who invited them; empty for the owner.
  @$pb.TagNumber(6)
  $core.String get invitedById => $_getSZ(5);
  @$pb.TagNumber(6)
  set invitedById($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasInvitedById() => $_has(5);
  @$pb.TagNumber(6)
  void clearInvitedById() => $_clearField(6);

  /// When they became a member (or were invited).
  @$pb.TagNumber(7)
  $1.Timestamp get joinedAt => $_getN(6);
  @$pb.TagNumber(7)
  set joinedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasJoinedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearJoinedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureJoinedAt() => $_ensure(6);
}

/// The caller's relation to a hangout.
class HangoutViewer extends $pb.GeneratedMessage {
  factory HangoutViewer({
    HangoutMemberState? state,
    $core.bool? owner,
    $core.bool? inside,
    $core.bool? muted,
    $core.bool? canInvite,
  }) {
    final result = HangoutViewer._();
    if (state != null) result.state = state;
    if (owner != null) result.owner = owner;
    if (inside != null) result.inside = inside;
    if (muted != null) result.muted = muted;
    if (canInvite != null) result.canInvite = canInvite;
    return result;
  }

  HangoutViewer._();

  factory HangoutViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutViewer()..mergeFromBuffer(data, registry);
  factory HangoutViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutViewer.$_createMessage)
    ..aE<HangoutMemberState>(1, _omitFieldNames ? '' : 'state',
        enumValues: HangoutMemberState.values)
    ..aOB(2, _omitFieldNames ? '' : 'owner')
    ..aOB(3, _omitFieldNames ? '' : 'inside')
    ..aOB(4, _omitFieldNames ? '' : 'muted')
    ..aOB(5, _omitFieldNames ? '' : 'canInvite')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutViewer copyWith(void Function(HangoutViewer) updates) =>
      super.copyWith((message) => updates(message as HangoutViewer))
          as HangoutViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutViewer() / HangoutViewer.new instead')
  static HangoutViewer create() => HangoutViewer._();
  static $pb.GeneratedMessage $_createMessage() => HangoutViewer._();
  @$core.override
  HangoutViewer createEmptyInstance() => HangoutViewer._();
  @$core.pragma('dart2js:noInline')
  static HangoutViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutViewer>(
          HangoutViewer.$_createMessage);
  static HangoutViewer? _defaultInstance;

  @$pb.TagNumber(1)
  HangoutMemberState get state => $_getN(0);
  @$pb.TagNumber(1)
  set state(HangoutMemberState value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasState() => $_has(0);
  @$pb.TagNumber(1)
  void clearState() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get owner => $_getBF(1);
  @$pb.TagNumber(2)
  set owner($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get inside => $_getBF(2);
  @$pb.TagNumber(3)
  set inside($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasInside() => $_has(2);
  @$pb.TagNumber(3)
  void clearInside() => $_clearField(3);

  /// "Someone is in the hangout" notifications are silenced.
  @$pb.TagNumber(4)
  $core.bool get muted => $_getBF(3);
  @$pb.TagNumber(4)
  set muted($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMuted() => $_has(3);
  @$pb.TagNumber(4)
  void clearMuted() => $_clearField(4);

  /// The caller may invite friends.
  @$pb.TagNumber(5)
  $core.bool get canInvite => $_getBF(4);
  @$pb.TagNumber(5)
  set canInvite($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanInvite() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanInvite() => $_clearField(5);
}

class CreateHangoutRequest extends $pb.GeneratedMessage {
  factory CreateHangoutRequest({
    $core.String? name,
    $core.String? emoji,
    $core.bool? membersCanInvite,
    $core.Iterable<$core.String>? inviteeIds,
  }) {
    final result = CreateHangoutRequest._();
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (membersCanInvite != null) result.membersCanInvite = membersCanInvite;
    if (inviteeIds != null) result.inviteeIds.addAll(inviteeIds);
    return result;
  }

  CreateHangoutRequest._();

  factory CreateHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHangoutRequest()..mergeFromBuffer(data, registry);
  factory CreateHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CreateHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOB(3, _omitFieldNames ? '' : 'membersCanInvite')
    ..pPS(4, _omitFieldNames ? '' : 'inviteeIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHangoutRequest copyWith(void Function(CreateHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as CreateHangoutRequest))
          as CreateHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateHangoutRequest() / CreateHangoutRequest.new instead')
  static CreateHangoutRequest create() => CreateHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateHangoutRequest._();
  @$core.override
  CreateHangoutRequest createEmptyInstance() => CreateHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateHangoutRequest>(
          CreateHangoutRequest.$_createMessage);
  static CreateHangoutRequest? _defaultInstance;

  /// 1–40 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// One emoji; empty picks the default.
  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get membersCanInvite => $_getBF(2);
  @$pb.TagNumber(3)
  set membersCanInvite($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMembersCanInvite() => $_has(2);
  @$pb.TagNumber(3)
  void clearMembersCanInvite() => $_clearField(3);

  /// Friends to invite right away.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get inviteeIds => $_getList(3);
}

class CreateHangoutResponse extends $pb.GeneratedMessage {
  factory CreateHangoutResponse({
    Hangout? hangout,
  }) {
    final result = CreateHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  CreateHangoutResponse._();

  factory CreateHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHangoutResponse()..mergeFromBuffer(data, registry);
  factory CreateHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: CreateHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateHangoutResponse copyWith(
          void Function(CreateHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as CreateHangoutResponse))
          as CreateHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateHangoutResponse() / CreateHangoutResponse.new instead')
  static CreateHangoutResponse create() => CreateHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateHangoutResponse._();
  @$core.override
  CreateHangoutResponse createEmptyInstance() => CreateHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateHangoutResponse>(
          CreateHangoutResponse.$_createMessage);
  static CreateHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class UpdateHangoutRequest extends $pb.GeneratedMessage {
  factory UpdateHangoutRequest({
    $core.String? hangoutId,
    $core.String? name,
    $core.String? emoji,
    $core.bool? membersCanInvite,
  }) {
    final result = UpdateHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (membersCanInvite != null) result.membersCanInvite = membersCanInvite;
    return result;
  }

  UpdateHangoutRequest._();

  factory UpdateHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHangoutRequest()..mergeFromBuffer(data, registry);
  factory UpdateHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UpdateHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOB(4, _omitFieldNames ? '' : 'membersCanInvite')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHangoutRequest copyWith(void Function(UpdateHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateHangoutRequest))
          as UpdateHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateHangoutRequest() / UpdateHangoutRequest.new instead')
  static UpdateHangoutRequest create() => UpdateHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateHangoutRequest._();
  @$core.override
  UpdateHangoutRequest createEmptyInstance() => UpdateHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateHangoutRequest>(
          UpdateHangoutRequest.$_createMessage);
  static UpdateHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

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
  $core.bool get membersCanInvite => $_getBF(3);
  @$pb.TagNumber(4)
  set membersCanInvite($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMembersCanInvite() => $_has(3);
  @$pb.TagNumber(4)
  void clearMembersCanInvite() => $_clearField(4);
}

class UpdateHangoutResponse extends $pb.GeneratedMessage {
  factory UpdateHangoutResponse({
    Hangout? hangout,
  }) {
    final result = UpdateHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  UpdateHangoutResponse._();

  factory UpdateHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHangoutResponse()..mergeFromBuffer(data, registry);
  factory UpdateHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: UpdateHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateHangoutResponse copyWith(
          void Function(UpdateHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateHangoutResponse))
          as UpdateHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateHangoutResponse() / UpdateHangoutResponse.new instead')
  static UpdateHangoutResponse create() => UpdateHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateHangoutResponse._();
  @$core.override
  UpdateHangoutResponse createEmptyInstance() => UpdateHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateHangoutResponse>(
          UpdateHangoutResponse.$_createMessage);
  static UpdateHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class DeleteHangoutRequest extends $pb.GeneratedMessage {
  factory DeleteHangoutRequest({
    $core.String? hangoutId,
  }) {
    final result = DeleteHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  DeleteHangoutRequest._();

  factory DeleteHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHangoutRequest()..mergeFromBuffer(data, registry);
  factory DeleteHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: DeleteHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHangoutRequest copyWith(void Function(DeleteHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteHangoutRequest))
          as DeleteHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHangoutRequest() / DeleteHangoutRequest.new instead')
  static DeleteHangoutRequest create() => DeleteHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHangoutRequest._();
  @$core.override
  DeleteHangoutRequest createEmptyInstance() => DeleteHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHangoutRequest>(
          DeleteHangoutRequest.$_createMessage);
  static DeleteHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class DeleteHangoutResponse extends $pb.GeneratedMessage {
  factory DeleteHangoutResponse() => DeleteHangoutResponse._();

  DeleteHangoutResponse._();

  factory DeleteHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHangoutResponse()..mergeFromBuffer(data, registry);
  factory DeleteHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: DeleteHangoutResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHangoutResponse copyWith(
          void Function(DeleteHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteHangoutResponse))
          as DeleteHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHangoutResponse() / DeleteHangoutResponse.new instead')
  static DeleteHangoutResponse create() => DeleteHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHangoutResponse._();
  @$core.override
  DeleteHangoutResponse createEmptyInstance() => DeleteHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHangoutResponse>(
          DeleteHangoutResponse.$_createMessage);
  static DeleteHangoutResponse? _defaultInstance;
}

class GetHangoutRequest extends $pb.GeneratedMessage {
  factory GetHangoutRequest({
    $core.String? hangoutId,
  }) {
    final result = GetHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  GetHangoutRequest._();

  factory GetHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHangoutRequest()..mergeFromBuffer(data, registry);
  factory GetHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHangoutRequest copyWith(void Function(GetHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as GetHangoutRequest))
          as GetHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetHangoutRequest() / GetHangoutRequest.new instead')
  static GetHangoutRequest create() => GetHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetHangoutRequest._();
  @$core.override
  GetHangoutRequest createEmptyInstance() => GetHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHangoutRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetHangoutRequest>(
          GetHangoutRequest.$_createMessage);
  static GetHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class GetHangoutResponse extends $pb.GeneratedMessage {
  factory GetHangoutResponse({
    Hangout? hangout,
  }) {
    final result = GetHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  GetHangoutResponse._();

  factory GetHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHangoutResponse()..mergeFromBuffer(data, registry);
  factory GetHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: GetHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHangoutResponse copyWith(void Function(GetHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as GetHangoutResponse))
          as GetHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetHangoutResponse() / GetHangoutResponse.new instead')
  static GetHangoutResponse create() => GetHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetHangoutResponse._();
  @$core.override
  GetHangoutResponse createEmptyInstance() => GetHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHangoutResponse>(
          GetHangoutResponse.$_createMessage);
  static GetHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class ListHangoutsRequest extends $pb.GeneratedMessage {
  factory ListHangoutsRequest() => ListHangoutsRequest._();

  ListHangoutsRequest._();

  factory ListHangoutsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHangoutsRequest()..mergeFromBuffer(data, registry);
  factory ListHangoutsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHangoutsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHangoutsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListHangoutsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHangoutsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHangoutsRequest copyWith(void Function(ListHangoutsRequest) updates) =>
      super.copyWith((message) => updates(message as ListHangoutsRequest))
          as ListHangoutsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListHangoutsRequest() / ListHangoutsRequest.new instead')
  static ListHangoutsRequest create() => ListHangoutsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListHangoutsRequest._();
  @$core.override
  ListHangoutsRequest createEmptyInstance() => ListHangoutsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListHangoutsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHangoutsRequest>(
          ListHangoutsRequest.$_createMessage);
  static ListHangoutsRequest? _defaultInstance;
}

class ListHangoutsResponse extends $pb.GeneratedMessage {
  factory ListHangoutsResponse({
    $core.Iterable<Hangout>? hangouts,
    $core.Iterable<Hangout>? invitations,
  }) {
    final result = ListHangoutsResponse._();
    if (hangouts != null) result.hangouts.addAll(hangouts);
    if (invitations != null) result.invitations.addAll(invitations);
    return result;
  }

  ListHangoutsResponse._();

  factory ListHangoutsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHangoutsResponse()..mergeFromBuffer(data, registry);
  factory ListHangoutsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListHangoutsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListHangoutsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: ListHangoutsResponse.$_createMessage)
    ..pPM<Hangout>(1, _omitFieldNames ? '' : 'hangouts',
        subBuilder: Hangout.$_createMessage)
    ..pPM<Hangout>(2, _omitFieldNames ? '' : 'invitations',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHangoutsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListHangoutsResponse copyWith(void Function(ListHangoutsResponse) updates) =>
      super.copyWith((message) => updates(message as ListHangoutsResponse))
          as ListHangoutsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListHangoutsResponse() / ListHangoutsResponse.new instead')
  static ListHangoutsResponse create() => ListHangoutsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListHangoutsResponse._();
  @$core.override
  ListHangoutsResponse createEmptyInstance() => ListHangoutsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListHangoutsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListHangoutsResponse>(
          ListHangoutsResponse.$_createMessage);
  static ListHangoutsResponse? _defaultInstance;

  /// Hangouts the caller is a member of.
  @$pb.TagNumber(1)
  $pb.PbList<Hangout> get hangouts => $_getList(0);

  /// Hangouts the caller is invited to and has not answered.
  @$pb.TagNumber(2)
  $pb.PbList<Hangout> get invitations => $_getList(1);
}

class InviteToHangoutRequest extends $pb.GeneratedMessage {
  factory InviteToHangoutRequest({
    $core.String? hangoutId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToHangoutRequest._();

  factory InviteToHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToHangoutRequest()..mergeFromBuffer(data, registry);
  factory InviteToHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToHangoutRequest copyWith(
          void Function(InviteToHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToHangoutRequest))
          as InviteToHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToHangoutRequest() / InviteToHangoutRequest.new instead')
  static InviteToHangoutRequest create() => InviteToHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToHangoutRequest._();
  @$core.override
  InviteToHangoutRequest createEmptyInstance() => InviteToHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToHangoutRequest>(
          InviteToHangoutRequest.$_createMessage);
  static InviteToHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

  /// Up to 50 friends of the caller per call.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToHangoutResponse extends $pb.GeneratedMessage {
  factory InviteToHangoutResponse({
    Hangout? hangout,
    $core.int? invitedCount,
  }) {
    final result = InviteToHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    if (invitedCount != null) result.invitedCount = invitedCount;
    return result;
  }

  InviteToHangoutResponse._();

  factory InviteToHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToHangoutResponse()..mergeFromBuffer(data, registry);
  factory InviteToHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: InviteToHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'invitedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToHangoutResponse copyWith(
          void Function(InviteToHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToHangoutResponse))
          as InviteToHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToHangoutResponse() / InviteToHangoutResponse.new instead')
  static InviteToHangoutResponse create() => InviteToHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToHangoutResponse._();
  @$core.override
  InviteToHangoutResponse createEmptyInstance() => InviteToHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToHangoutResponse>(
          InviteToHangoutResponse.$_createMessage);
  static InviteToHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);

  /// How many new invitations went out.
  @$pb.TagNumber(2)
  $core.int get invitedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set invitedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedCount() => $_clearField(2);
}

class RespondToHangoutInviteRequest extends $pb.GeneratedMessage {
  factory RespondToHangoutInviteRequest({
    $core.String? hangoutId,
    $core.bool? accept,
  }) {
    final result = RespondToHangoutInviteRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (accept != null) result.accept = accept;
    return result;
  }

  RespondToHangoutInviteRequest._();

  factory RespondToHangoutInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToHangoutInviteRequest()..mergeFromBuffer(data, registry);
  factory RespondToHangoutInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToHangoutInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToHangoutInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RespondToHangoutInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOB(2, _omitFieldNames ? '' : 'accept')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToHangoutInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToHangoutInviteRequest copyWith(
          void Function(RespondToHangoutInviteRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToHangoutInviteRequest))
          as RespondToHangoutInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToHangoutInviteRequest() / RespondToHangoutInviteRequest.new instead')
  static RespondToHangoutInviteRequest create() =>
      RespondToHangoutInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToHangoutInviteRequest._();
  @$core.override
  RespondToHangoutInviteRequest createEmptyInstance() =>
      RespondToHangoutInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToHangoutInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToHangoutInviteRequest>(
          RespondToHangoutInviteRequest.$_createMessage);
  static RespondToHangoutInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get accept => $_getBF(1);
  @$pb.TagNumber(2)
  set accept($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccept() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccept() => $_clearField(2);
}

class RespondToHangoutInviteResponse extends $pb.GeneratedMessage {
  factory RespondToHangoutInviteResponse({
    Hangout? hangout,
  }) {
    final result = RespondToHangoutInviteResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  RespondToHangoutInviteResponse._();

  factory RespondToHangoutInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToHangoutInviteResponse()..mergeFromBuffer(data, registry);
  factory RespondToHangoutInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToHangoutInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToHangoutInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RespondToHangoutInviteResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToHangoutInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToHangoutInviteResponse copyWith(
          void Function(RespondToHangoutInviteResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondToHangoutInviteResponse))
          as RespondToHangoutInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToHangoutInviteResponse() / RespondToHangoutInviteResponse.new instead')
  static RespondToHangoutInviteResponse create() =>
      RespondToHangoutInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondToHangoutInviteResponse._();
  @$core.override
  RespondToHangoutInviteResponse createEmptyInstance() =>
      RespondToHangoutInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToHangoutInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToHangoutInviteResponse>(
          RespondToHangoutInviteResponse.$_createMessage);
  static RespondToHangoutInviteResponse? _defaultInstance;

  /// Set when the invitation was accepted.
  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class RemoveHangoutMemberRequest extends $pb.GeneratedMessage {
  factory RemoveHangoutMemberRequest({
    $core.String? hangoutId,
    $core.String? userId,
  }) {
    final result = RemoveHangoutMemberRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (userId != null) result.userId = userId;
    return result;
  }

  RemoveHangoutMemberRequest._();

  factory RemoveHangoutMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveHangoutMemberRequest()..mergeFromBuffer(data, registry);
  factory RemoveHangoutMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveHangoutMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveHangoutMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RemoveHangoutMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveHangoutMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveHangoutMemberRequest copyWith(
          void Function(RemoveHangoutMemberRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveHangoutMemberRequest))
          as RemoveHangoutMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveHangoutMemberRequest() / RemoveHangoutMemberRequest.new instead')
  static RemoveHangoutMemberRequest create() => RemoveHangoutMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveHangoutMemberRequest._();
  @$core.override
  RemoveHangoutMemberRequest createEmptyInstance() =>
      RemoveHangoutMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveHangoutMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveHangoutMemberRequest>(
          RemoveHangoutMemberRequest.$_createMessage);
  static RemoveHangoutMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class RemoveHangoutMemberResponse extends $pb.GeneratedMessage {
  factory RemoveHangoutMemberResponse({
    Hangout? hangout,
  }) {
    final result = RemoveHangoutMemberResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  RemoveHangoutMemberResponse._();

  factory RemoveHangoutMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveHangoutMemberResponse()..mergeFromBuffer(data, registry);
  factory RemoveHangoutMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveHangoutMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveHangoutMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: RemoveHangoutMemberResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveHangoutMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveHangoutMemberResponse copyWith(
          void Function(RemoveHangoutMemberResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveHangoutMemberResponse))
          as RemoveHangoutMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveHangoutMemberResponse() / RemoveHangoutMemberResponse.new instead')
  static RemoveHangoutMemberResponse create() =>
      RemoveHangoutMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveHangoutMemberResponse._();
  @$core.override
  RemoveHangoutMemberResponse createEmptyInstance() =>
      RemoveHangoutMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveHangoutMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveHangoutMemberResponse>(
          RemoveHangoutMemberResponse.$_createMessage);
  static RemoveHangoutMemberResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class QuitHangoutRequest extends $pb.GeneratedMessage {
  factory QuitHangoutRequest({
    $core.String? hangoutId,
  }) {
    final result = QuitHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  QuitHangoutRequest._();

  factory QuitHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuitHangoutRequest()..mergeFromBuffer(data, registry);
  factory QuitHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuitHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuitHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: QuitHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuitHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuitHangoutRequest copyWith(void Function(QuitHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as QuitHangoutRequest))
          as QuitHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuitHangoutRequest() / QuitHangoutRequest.new instead')
  static QuitHangoutRequest create() => QuitHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => QuitHangoutRequest._();
  @$core.override
  QuitHangoutRequest createEmptyInstance() => QuitHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static QuitHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QuitHangoutRequest>(
          QuitHangoutRequest.$_createMessage);
  static QuitHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class QuitHangoutResponse extends $pb.GeneratedMessage {
  factory QuitHangoutResponse() => QuitHangoutResponse._();

  QuitHangoutResponse._();

  factory QuitHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuitHangoutResponse()..mergeFromBuffer(data, registry);
  factory QuitHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuitHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuitHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: QuitHangoutResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuitHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuitHangoutResponse copyWith(void Function(QuitHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as QuitHangoutResponse))
          as QuitHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use QuitHangoutResponse() / QuitHangoutResponse.new instead')
  static QuitHangoutResponse create() => QuitHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => QuitHangoutResponse._();
  @$core.override
  QuitHangoutResponse createEmptyInstance() => QuitHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static QuitHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QuitHangoutResponse>(
          QuitHangoutResponse.$_createMessage);
  static QuitHangoutResponse? _defaultInstance;
}

class TransferHangoutRequest extends $pb.GeneratedMessage {
  factory TransferHangoutRequest({
    $core.String? hangoutId,
    $core.String? userId,
  }) {
    final result = TransferHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (userId != null) result.userId = userId;
    return result;
  }

  TransferHangoutRequest._();

  factory TransferHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHangoutRequest()..mergeFromBuffer(data, registry);
  factory TransferHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: TransferHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHangoutRequest copyWith(
          void Function(TransferHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as TransferHangoutRequest))
          as TransferHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TransferHangoutRequest() / TransferHangoutRequest.new instead')
  static TransferHangoutRequest create() => TransferHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => TransferHangoutRequest._();
  @$core.override
  TransferHangoutRequest createEmptyInstance() => TransferHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static TransferHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferHangoutRequest>(
          TransferHangoutRequest.$_createMessage);
  static TransferHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class TransferHangoutResponse extends $pb.GeneratedMessage {
  factory TransferHangoutResponse({
    Hangout? hangout,
  }) {
    final result = TransferHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  TransferHangoutResponse._();

  factory TransferHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHangoutResponse()..mergeFromBuffer(data, registry);
  factory TransferHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: TransferHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferHangoutResponse copyWith(
          void Function(TransferHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as TransferHangoutResponse))
          as TransferHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TransferHangoutResponse() / TransferHangoutResponse.new instead')
  static TransferHangoutResponse create() => TransferHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => TransferHangoutResponse._();
  @$core.override
  TransferHangoutResponse createEmptyInstance() => TransferHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static TransferHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferHangoutResponse>(
          TransferHangoutResponse.$_createMessage);
  static TransferHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class SetHangoutMutedRequest extends $pb.GeneratedMessage {
  factory SetHangoutMutedRequest({
    $core.String? hangoutId,
    $core.bool? muted,
  }) {
    final result = SetHangoutMutedRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (muted != null) result.muted = muted;
    return result;
  }

  SetHangoutMutedRequest._();

  factory SetHangoutMutedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHangoutMutedRequest()..mergeFromBuffer(data, registry);
  factory SetHangoutMutedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHangoutMutedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHangoutMutedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetHangoutMutedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOB(2, _omitFieldNames ? '' : 'muted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHangoutMutedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHangoutMutedRequest copyWith(
          void Function(SetHangoutMutedRequest) updates) =>
      super.copyWith((message) => updates(message as SetHangoutMutedRequest))
          as SetHangoutMutedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHangoutMutedRequest() / SetHangoutMutedRequest.new instead')
  static SetHangoutMutedRequest create() => SetHangoutMutedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetHangoutMutedRequest._();
  @$core.override
  SetHangoutMutedRequest createEmptyInstance() => SetHangoutMutedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetHangoutMutedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHangoutMutedRequest>(
          SetHangoutMutedRequest.$_createMessage);
  static SetHangoutMutedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get muted => $_getBF(1);
  @$pb.TagNumber(2)
  set muted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMuted() => $_has(1);
  @$pb.TagNumber(2)
  void clearMuted() => $_clearField(2);
}

class SetHangoutMutedResponse extends $pb.GeneratedMessage {
  factory SetHangoutMutedResponse({
    Hangout? hangout,
  }) {
    final result = SetHangoutMutedResponse._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  SetHangoutMutedResponse._();

  factory SetHangoutMutedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHangoutMutedResponse()..mergeFromBuffer(data, registry);
  factory SetHangoutMutedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHangoutMutedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHangoutMutedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SetHangoutMutedResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHangoutMutedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHangoutMutedResponse copyWith(
          void Function(SetHangoutMutedResponse) updates) =>
      super.copyWith((message) => updates(message as SetHangoutMutedResponse))
          as SetHangoutMutedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHangoutMutedResponse() / SetHangoutMutedResponse.new instead')
  static SetHangoutMutedResponse create() => SetHangoutMutedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetHangoutMutedResponse._();
  @$core.override
  SetHangoutMutedResponse createEmptyInstance() => SetHangoutMutedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetHangoutMutedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHangoutMutedResponse>(
          SetHangoutMutedResponse.$_createMessage);
  static SetHangoutMutedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class JoinHangoutRequest extends $pb.GeneratedMessage {
  factory JoinHangoutRequest({
    $core.String? hangoutId,
  }) {
    final result = JoinHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  JoinHangoutRequest._();

  factory JoinHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinHangoutRequest()..mergeFromBuffer(data, registry);
  factory JoinHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: JoinHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinHangoutRequest copyWith(void Function(JoinHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as JoinHangoutRequest))
          as JoinHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinHangoutRequest() / JoinHangoutRequest.new instead')
  static JoinHangoutRequest create() => JoinHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinHangoutRequest._();
  @$core.override
  JoinHangoutRequest createEmptyInstance() => JoinHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinHangoutRequest>(
          JoinHangoutRequest.$_createMessage);
  static JoinHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class JoinHangoutResponse extends $pb.GeneratedMessage {
  factory JoinHangoutResponse({
    Hangout? hangout,
    AudioCredentials? credentials,
  }) {
    final result = JoinHangoutResponse._();
    if (hangout != null) result.hangout = hangout;
    if (credentials != null) result.credentials = credentials;
    return result;
  }

  JoinHangoutResponse._();

  factory JoinHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinHangoutResponse()..mergeFromBuffer(data, registry);
  factory JoinHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: JoinHangoutResponse.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..aOM<AudioCredentials>(2, _omitFieldNames ? '' : 'credentials',
        subBuilder: AudioCredentials.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinHangoutResponse copyWith(void Function(JoinHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as JoinHangoutResponse))
          as JoinHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use JoinHangoutResponse() / JoinHangoutResponse.new instead')
  static JoinHangoutResponse create() => JoinHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinHangoutResponse._();
  @$core.override
  JoinHangoutResponse createEmptyInstance() => JoinHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinHangoutResponse>(
          JoinHangoutResponse.$_createMessage);
  static JoinHangoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);

  @$pb.TagNumber(2)
  AudioCredentials get credentials => $_getN(1);
  @$pb.TagNumber(2)
  set credentials(AudioCredentials value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCredentials() => $_has(1);
  @$pb.TagNumber(2)
  void clearCredentials() => $_clearField(2);
  @$pb.TagNumber(2)
  AudioCredentials ensureCredentials() => $_ensure(1);
}

class LeaveHangoutRequest extends $pb.GeneratedMessage {
  factory LeaveHangoutRequest({
    $core.String? hangoutId,
  }) {
    final result = LeaveHangoutRequest._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  LeaveHangoutRequest._();

  factory LeaveHangoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveHangoutRequest()..mergeFromBuffer(data, registry);
  factory LeaveHangoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveHangoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveHangoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: LeaveHangoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveHangoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveHangoutRequest copyWith(void Function(LeaveHangoutRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveHangoutRequest))
          as LeaveHangoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use LeaveHangoutRequest() / LeaveHangoutRequest.new instead')
  static LeaveHangoutRequest create() => LeaveHangoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveHangoutRequest._();
  @$core.override
  LeaveHangoutRequest createEmptyInstance() => LeaveHangoutRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveHangoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveHangoutRequest>(
          LeaveHangoutRequest.$_createMessage);
  static LeaveHangoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class LeaveHangoutResponse extends $pb.GeneratedMessage {
  factory LeaveHangoutResponse() => LeaveHangoutResponse._();

  LeaveHangoutResponse._();

  factory LeaveHangoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveHangoutResponse()..mergeFromBuffer(data, registry);
  factory LeaveHangoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveHangoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveHangoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: LeaveHangoutResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveHangoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveHangoutResponse copyWith(void Function(LeaveHangoutResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveHangoutResponse))
          as LeaveHangoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveHangoutResponse() / LeaveHangoutResponse.new instead')
  static LeaveHangoutResponse create() => LeaveHangoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveHangoutResponse._();
  @$core.override
  LeaveHangoutResponse createEmptyInstance() => LeaveHangoutResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveHangoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveHangoutResponse>(
          LeaveHangoutResponse.$_createMessage);
  static LeaveHangoutResponse? _defaultInstance;
}

enum SpacesEvent_Event {
  spaceUpdated,
  participantUpdated,
  participantLeft,
  counts,
  reaction,
  speakerMuted,
  stageInvitation,
  spaceInvitation,
  hangoutUpdated,
  hangoutRemoved,
  hangoutPresence,
  hangoutInvitation,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// Events about a room go to the topic `space:<space id>`, which may be
/// followed by anyone who may see the room (public rooms: anyone, signed in
/// or not). Events about one person, and everything about hangouts, go to
/// the users concerned.
class SpacesEvent extends $pb.GeneratedMessage {
  factory SpacesEvent({
    SpaceUpdated? spaceUpdated,
    SpaceParticipantUpdated? participantUpdated,
    SpaceParticipantLeft? participantLeft,
    SpaceCounts? counts,
    SpaceReaction? reaction,
    SpeakerMuted? speakerMuted,
    StageInvitation? stageInvitation,
    SpaceInvitation? spaceInvitation,
    HangoutUpdated? hangoutUpdated,
    HangoutRemoved? hangoutRemoved,
    HangoutPresence? hangoutPresence,
    HangoutInvitation? hangoutInvitation,
  }) {
    final result = SpacesEvent._();
    if (spaceUpdated != null) result.spaceUpdated = spaceUpdated;
    if (participantUpdated != null)
      result.participantUpdated = participantUpdated;
    if (participantLeft != null) result.participantLeft = participantLeft;
    if (counts != null) result.counts = counts;
    if (reaction != null) result.reaction = reaction;
    if (speakerMuted != null) result.speakerMuted = speakerMuted;
    if (stageInvitation != null) result.stageInvitation = stageInvitation;
    if (spaceInvitation != null) result.spaceInvitation = spaceInvitation;
    if (hangoutUpdated != null) result.hangoutUpdated = hangoutUpdated;
    if (hangoutRemoved != null) result.hangoutRemoved = hangoutRemoved;
    if (hangoutPresence != null) result.hangoutPresence = hangoutPresence;
    if (hangoutInvitation != null) result.hangoutInvitation = hangoutInvitation;
    return result;
  }

  SpacesEvent._();

  factory SpacesEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacesEvent()..mergeFromBuffer(data, registry);
  factory SpacesEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpacesEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, SpacesEvent_Event> _SpacesEvent_EventByTag =
      {
    1: SpacesEvent_Event.spaceUpdated,
    2: SpacesEvent_Event.participantUpdated,
    3: SpacesEvent_Event.participantLeft,
    4: SpacesEvent_Event.counts,
    5: SpacesEvent_Event.reaction,
    6: SpacesEvent_Event.speakerMuted,
    7: SpacesEvent_Event.stageInvitation,
    8: SpacesEvent_Event.spaceInvitation,
    9: SpacesEvent_Event.hangoutUpdated,
    10: SpacesEvent_Event.hangoutRemoved,
    11: SpacesEvent_Event.hangoutPresence,
    12: SpacesEvent_Event.hangoutInvitation,
    0: SpacesEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpacesEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpacesEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    ..aOM<SpaceUpdated>(1, _omitFieldNames ? '' : 'spaceUpdated',
        subBuilder: SpaceUpdated.$_createMessage)
    ..aOM<SpaceParticipantUpdated>(
        2, _omitFieldNames ? '' : 'participantUpdated',
        subBuilder: SpaceParticipantUpdated.$_createMessage)
    ..aOM<SpaceParticipantLeft>(3, _omitFieldNames ? '' : 'participantLeft',
        subBuilder: SpaceParticipantLeft.$_createMessage)
    ..aOM<SpaceCounts>(4, _omitFieldNames ? '' : 'counts',
        subBuilder: SpaceCounts.$_createMessage)
    ..aOM<SpaceReaction>(5, _omitFieldNames ? '' : 'reaction',
        subBuilder: SpaceReaction.$_createMessage)
    ..aOM<SpeakerMuted>(6, _omitFieldNames ? '' : 'speakerMuted',
        subBuilder: SpeakerMuted.$_createMessage)
    ..aOM<StageInvitation>(7, _omitFieldNames ? '' : 'stageInvitation',
        subBuilder: StageInvitation.$_createMessage)
    ..aOM<SpaceInvitation>(8, _omitFieldNames ? '' : 'spaceInvitation',
        subBuilder: SpaceInvitation.$_createMessage)
    ..aOM<HangoutUpdated>(9, _omitFieldNames ? '' : 'hangoutUpdated',
        subBuilder: HangoutUpdated.$_createMessage)
    ..aOM<HangoutRemoved>(10, _omitFieldNames ? '' : 'hangoutRemoved',
        subBuilder: HangoutRemoved.$_createMessage)
    ..aOM<HangoutPresence>(11, _omitFieldNames ? '' : 'hangoutPresence',
        subBuilder: HangoutPresence.$_createMessage)
    ..aOM<HangoutInvitation>(12, _omitFieldNames ? '' : 'hangoutInvitation',
        subBuilder: HangoutInvitation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacesEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpacesEvent copyWith(void Function(SpacesEvent) updates) =>
      super.copyWith((message) => updates(message as SpacesEvent))
          as SpacesEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpacesEvent() / SpacesEvent.new instead')
  static SpacesEvent create() => SpacesEvent._();
  static $pb.GeneratedMessage $_createMessage() => SpacesEvent._();
  @$core.override
  SpacesEvent createEmptyInstance() => SpacesEvent._();
  @$core.pragma('dart2js:noInline')
  static SpacesEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpacesEvent>(
          SpacesEvent.$_createMessage);
  static SpacesEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  SpacesEvent_Event whichEvent() => _SpacesEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  @$pb.TagNumber(11)
  @$pb.TagNumber(12)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// Topic: the room started, ended, was handed over, or its title, tags,
  /// audience, schedule or pin changed.
  @$pb.TagNumber(1)
  SpaceUpdated get spaceUpdated => $_getN(0);
  @$pb.TagNumber(1)
  set spaceUpdated(SpaceUpdated value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceUpdated() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceUpdated() => $_clearField(1);
  @$pb.TagNumber(1)
  SpaceUpdated ensureSpaceUpdated() => $_ensure(0);

  /// Topic: someone came on stage, changed role, or raised or lowered a
  /// hand. Listeners entering quietly are not announced one by one; see
  /// `counts`. The hand of a listener who does not share their online
  /// status goes to the moderators and the person only (User), never to
  /// the topic.
  @$pb.TagNumber(2)
  SpaceParticipantUpdated get participantUpdated => $_getN(1);
  @$pb.TagNumber(2)
  set participantUpdated(SpaceParticipantUpdated value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasParticipantUpdated() => $_has(1);
  @$pb.TagNumber(2)
  void clearParticipantUpdated() => $_clearField(2);
  @$pb.TagNumber(2)
  SpaceParticipantUpdated ensureParticipantUpdated() => $_ensure(1);

  /// Topic, when the person was on stage or had an announced hand up; the
  /// moderators (User) when they had a hand up that only they saw; and
  /// always to the person themselves when it was not their own doing.
  @$pb.TagNumber(3)
  SpaceParticipantLeft get participantLeft => $_getN(2);
  @$pb.TagNumber(3)
  set participantLeft(SpaceParticipantLeft value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasParticipantLeft() => $_has(2);
  @$pb.TagNumber(3)
  void clearParticipantLeft() => $_clearField(3);
  @$pb.TagNumber(3)
  SpaceParticipantLeft ensureParticipantLeft() => $_ensure(2);

  /// Topic: how many people are inside. Sent on every change in small
  /// rooms and every few seconds at most in large ones.
  @$pb.TagNumber(4)
  SpaceCounts get counts => $_getN(3);
  @$pb.TagNumber(4)
  set counts(SpaceCounts value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCounts() => $_has(3);
  @$pb.TagNumber(4)
  void clearCounts() => $_clearField(4);
  @$pb.TagNumber(4)
  SpaceCounts ensureCounts() => $_ensure(3);

  /// Topic: an emoji burst, without its sender.
  @$pb.TagNumber(5)
  SpaceReaction get reaction => $_getN(4);
  @$pb.TagNumber(5)
  set reaction(SpaceReaction value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasReaction() => $_has(4);
  @$pb.TagNumber(5)
  void clearReaction() => $_clearField(5);
  @$pb.TagNumber(5)
  SpaceReaction ensureReaction() => $_ensure(4);

  /// Topic: a moderator muted a speaker.
  @$pb.TagNumber(6)
  SpeakerMuted get speakerMuted => $_getN(5);
  @$pb.TagNumber(6)
  set speakerMuted(SpeakerMuted value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSpeakerMuted() => $_has(5);
  @$pb.TagNumber(6)
  void clearSpeakerMuted() => $_clearField(6);
  @$pb.TagNumber(6)
  SpeakerMuted ensureSpeakerMuted() => $_ensure(5);

  /// User: a moderator invited them on stage, or took the invitation back.
  @$pb.TagNumber(7)
  StageInvitation get stageInvitation => $_getN(6);
  @$pb.TagNumber(7)
  set stageInvitation(StageInvitation value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasStageInvitation() => $_has(6);
  @$pb.TagNumber(7)
  void clearStageInvitation() => $_clearField(7);
  @$pb.TagNumber(7)
  StageInvitation ensureStageInvitation() => $_ensure(6);

  /// User: they were invited to a room.
  @$pb.TagNumber(8)
  SpaceInvitation get spaceInvitation => $_getN(7);
  @$pb.TagNumber(8)
  set spaceInvitation(SpaceInvitation value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasSpaceInvitation() => $_has(7);
  @$pb.TagNumber(8)
  void clearSpaceInvitation() => $_clearField(8);
  @$pb.TagNumber(8)
  SpaceInvitation ensureSpaceInvitation() => $_ensure(7);

  /// Members and invitees: the hangout or its members changed.
  @$pb.TagNumber(9)
  HangoutUpdated get hangoutUpdated => $_getN(8);
  @$pb.TagNumber(9)
  set hangoutUpdated(HangoutUpdated value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasHangoutUpdated() => $_has(8);
  @$pb.TagNumber(9)
  void clearHangoutUpdated() => $_clearField(9);
  @$pb.TagNumber(9)
  HangoutUpdated ensureHangoutUpdated() => $_ensure(8);

  /// Members and invitees: the hangout is gone, or they are no longer part
  /// of it.
  @$pb.TagNumber(10)
  HangoutRemoved get hangoutRemoved => $_getN(9);
  @$pb.TagNumber(10)
  set hangoutRemoved(HangoutRemoved value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasHangoutRemoved() => $_has(9);
  @$pb.TagNumber(10)
  void clearHangoutRemoved() => $_clearField(10);
  @$pb.TagNumber(10)
  HangoutRemoved ensureHangoutRemoved() => $_ensure(9);

  /// Members: someone entered or left the voice room.
  @$pb.TagNumber(11)
  HangoutPresence get hangoutPresence => $_getN(10);
  @$pb.TagNumber(11)
  set hangoutPresence(HangoutPresence value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasHangoutPresence() => $_has(10);
  @$pb.TagNumber(11)
  void clearHangoutPresence() => $_clearField(11);
  @$pb.TagNumber(11)
  HangoutPresence ensureHangoutPresence() => $_ensure(10);

  /// User: they were invited to a hangout.
  @$pb.TagNumber(12)
  HangoutInvitation get hangoutInvitation => $_getN(11);
  @$pb.TagNumber(12)
  set hangoutInvitation(HangoutInvitation value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasHangoutInvitation() => $_has(11);
  @$pb.TagNumber(12)
  void clearHangoutInvitation() => $_clearField(12);
  @$pb.TagNumber(12)
  HangoutInvitation ensureHangoutInvitation() => $_ensure(11);
}

class SpaceUpdated extends $pb.GeneratedMessage {
  factory SpaceUpdated({
    Space? space,
  }) {
    final result = SpaceUpdated._();
    if (space != null) result.space = space;
    return result;
  }

  SpaceUpdated._();

  factory SpaceUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceUpdated()..mergeFromBuffer(data, registry);
  factory SpaceUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceUpdated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceUpdated.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceUpdated copyWith(void Function(SpaceUpdated) updates) =>
      super.copyWith((message) => updates(message as SpaceUpdated))
          as SpaceUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceUpdated() / SpaceUpdated.new instead')
  static SpaceUpdated create() => SpaceUpdated._();
  static $pb.GeneratedMessage $_createMessage() => SpaceUpdated._();
  @$core.override
  SpaceUpdated createEmptyInstance() => SpaceUpdated._();
  @$core.pragma('dart2js:noInline')
  static SpaceUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceUpdated>(
          SpaceUpdated.$_createMessage);
  static SpaceUpdated? _defaultInstance;

  /// Without `viewer`.
  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);
}

class SpaceParticipantUpdated extends $pb.GeneratedMessage {
  factory SpaceParticipantUpdated({
    $core.String? spaceId,
    SpaceParticipant? participant,
  }) {
    final result = SpaceParticipantUpdated._();
    if (spaceId != null) result.spaceId = spaceId;
    if (participant != null) result.participant = participant;
    return result;
  }

  SpaceParticipantUpdated._();

  factory SpaceParticipantUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipantUpdated()..mergeFromBuffer(data, registry);
  factory SpaceParticipantUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipantUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceParticipantUpdated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceParticipantUpdated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOM<SpaceParticipant>(2, _omitFieldNames ? '' : 'participant',
        subBuilder: SpaceParticipant.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipantUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipantUpdated copyWith(
          void Function(SpaceParticipantUpdated) updates) =>
      super.copyWith((message) => updates(message as SpaceParticipantUpdated))
          as SpaceParticipantUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SpaceParticipantUpdated() / SpaceParticipantUpdated.new instead')
  static SpaceParticipantUpdated create() => SpaceParticipantUpdated._();
  static $pb.GeneratedMessage $_createMessage() => SpaceParticipantUpdated._();
  @$core.override
  SpaceParticipantUpdated createEmptyInstance() => SpaceParticipantUpdated._();
  @$core.pragma('dart2js:noInline')
  static SpaceParticipantUpdated getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SpaceParticipantUpdated>(
          SpaceParticipantUpdated.$_createMessage);
  static SpaceParticipantUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  SpaceParticipant get participant => $_getN(1);
  @$pb.TagNumber(2)
  set participant(SpaceParticipant value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasParticipant() => $_has(1);
  @$pb.TagNumber(2)
  void clearParticipant() => $_clearField(2);
  @$pb.TagNumber(2)
  SpaceParticipant ensureParticipant() => $_ensure(1);
}

class SpaceParticipantLeft extends $pb.GeneratedMessage {
  factory SpaceParticipantLeft({
    $core.String? spaceId,
    $core.String? userId,
    SpaceLeaveReason? reason,
  }) {
    final result = SpaceParticipantLeft._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
    return result;
  }

  SpaceParticipantLeft._();

  factory SpaceParticipantLeft.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipantLeft()..mergeFromBuffer(data, registry);
  factory SpaceParticipantLeft.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceParticipantLeft()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceParticipantLeft',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceParticipantLeft.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aE<SpaceLeaveReason>(3, _omitFieldNames ? '' : 'reason',
        enumValues: SpaceLeaveReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipantLeft clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceParticipantLeft copyWith(void Function(SpaceParticipantLeft) updates) =>
      super.copyWith((message) => updates(message as SpaceParticipantLeft))
          as SpaceParticipantLeft;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SpaceParticipantLeft() / SpaceParticipantLeft.new instead')
  static SpaceParticipantLeft create() => SpaceParticipantLeft._();
  static $pb.GeneratedMessage $_createMessage() => SpaceParticipantLeft._();
  @$core.override
  SpaceParticipantLeft createEmptyInstance() => SpaceParticipantLeft._();
  @$core.pragma('dart2js:noInline')
  static SpaceParticipantLeft getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SpaceParticipantLeft>(
          SpaceParticipantLeft.$_createMessage);
  static SpaceParticipantLeft? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  SpaceLeaveReason get reason => $_getN(2);
  @$pb.TagNumber(3)
  set reason(SpaceLeaveReason value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class SpaceCounts extends $pb.GeneratedMessage {
  factory SpaceCounts({
    $core.String? spaceId,
    $core.int? listenerCount,
    $core.int? speakerCount,
    $core.int? handCount,
    $core.int? peakListeners,
  }) {
    final result = SpaceCounts._();
    if (spaceId != null) result.spaceId = spaceId;
    if (listenerCount != null) result.listenerCount = listenerCount;
    if (speakerCount != null) result.speakerCount = speakerCount;
    if (handCount != null) result.handCount = handCount;
    if (peakListeners != null) result.peakListeners = peakListeners;
    return result;
  }

  SpaceCounts._();

  factory SpaceCounts.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceCounts()..mergeFromBuffer(data, registry);
  factory SpaceCounts.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceCounts()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceCounts',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceCounts.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aI(2, _omitFieldNames ? '' : 'listenerCount')
    ..aI(3, _omitFieldNames ? '' : 'speakerCount')
    ..aI(4, _omitFieldNames ? '' : 'handCount')
    ..aI(5, _omitFieldNames ? '' : 'peakListeners')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceCounts clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceCounts copyWith(void Function(SpaceCounts) updates) =>
      super.copyWith((message) => updates(message as SpaceCounts))
          as SpaceCounts;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceCounts() / SpaceCounts.new instead')
  static SpaceCounts create() => SpaceCounts._();
  static $pb.GeneratedMessage $_createMessage() => SpaceCounts._();
  @$core.override
  SpaceCounts createEmptyInstance() => SpaceCounts._();
  @$core.pragma('dart2js:noInline')
  static SpaceCounts getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceCounts>(
          SpaceCounts.$_createMessage);
  static SpaceCounts? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get listenerCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set listenerCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasListenerCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearListenerCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get speakerCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set speakerCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSpeakerCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearSpeakerCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get handCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set handCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHandCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearHandCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get peakListeners => $_getIZ(4);
  @$pb.TagNumber(5)
  set peakListeners($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPeakListeners() => $_has(4);
  @$pb.TagNumber(5)
  void clearPeakListeners() => $_clearField(5);
}

/// An emoji burst. It does not say who sent it: a listener who hides their
/// presence would be named to everyone following the room otherwise.
class SpaceReaction extends $pb.GeneratedMessage {
  factory SpaceReaction({
    $core.String? spaceId,
    $core.String? emoji,
    $core.String? nonce,
  }) {
    final result = SpaceReaction._();
    if (spaceId != null) result.spaceId = spaceId;
    if (emoji != null) result.emoji = emoji;
    if (nonce != null) result.nonce = nonce;
    return result;
  }

  SpaceReaction._();

  factory SpaceReaction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceReaction()..mergeFromBuffer(data, registry);
  factory SpaceReaction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceReaction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceReaction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceReaction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aOS(4, _omitFieldNames ? '' : 'nonce')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceReaction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceReaction copyWith(void Function(SpaceReaction) updates) =>
      super.copyWith((message) => updates(message as SpaceReaction))
          as SpaceReaction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceReaction() / SpaceReaction.new instead')
  static SpaceReaction create() => SpaceReaction._();
  static $pb.GeneratedMessage $_createMessage() => SpaceReaction._();
  @$core.override
  SpaceReaction createEmptyInstance() => SpaceReaction._();
  @$core.pragma('dart2js:noInline')
  static SpaceReaction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceReaction>(
          SpaceReaction.$_createMessage);
  static SpaceReaction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  /// `SendReactionRequest.nonce` as the sender gave it (often empty).
  @$pb.TagNumber(4)
  $core.String get nonce => $_getSZ(2);
  @$pb.TagNumber(4)
  set nonce($core.String value) => $_setString(2, value);
  @$pb.TagNumber(4)
  $core.bool hasNonce() => $_has(2);
  @$pb.TagNumber(4)
  void clearNonce() => $_clearField(4);
}

class SpeakerMuted extends $pb.GeneratedMessage {
  factory SpeakerMuted({
    $core.String? spaceId,
    $core.String? userId,
    $core.String? mutedById,
  }) {
    final result = SpeakerMuted._();
    if (spaceId != null) result.spaceId = spaceId;
    if (userId != null) result.userId = userId;
    if (mutedById != null) result.mutedById = mutedById;
    return result;
  }

  SpeakerMuted._();

  factory SpeakerMuted.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpeakerMuted()..mergeFromBuffer(data, registry);
  factory SpeakerMuted.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpeakerMuted()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpeakerMuted',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpeakerMuted.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOS(3, _omitFieldNames ? '' : 'mutedById')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpeakerMuted clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpeakerMuted copyWith(void Function(SpeakerMuted) updates) =>
      super.copyWith((message) => updates(message as SpeakerMuted))
          as SpeakerMuted;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpeakerMuted() / SpeakerMuted.new instead')
  static SpeakerMuted create() => SpeakerMuted._();
  static $pb.GeneratedMessage $_createMessage() => SpeakerMuted._();
  @$core.override
  SpeakerMuted createEmptyInstance() => SpeakerMuted._();
  @$core.pragma('dart2js:noInline')
  static SpeakerMuted getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpeakerMuted>(
          SpeakerMuted.$_createMessage);
  static SpeakerMuted? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get mutedById => $_getSZ(2);
  @$pb.TagNumber(3)
  set mutedById($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMutedById() => $_has(2);
  @$pb.TagNumber(3)
  void clearMutedById() => $_clearField(3);
}

class StageInvitation extends $pb.GeneratedMessage {
  factory StageInvitation({
    $core.String? spaceId,
    $core.bool? invited,
    $0.UserSummary? invitedBy,
  }) {
    final result = StageInvitation._();
    if (spaceId != null) result.spaceId = spaceId;
    if (invited != null) result.invited = invited;
    if (invitedBy != null) result.invitedBy = invitedBy;
    return result;
  }

  StageInvitation._();

  factory StageInvitation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StageInvitation()..mergeFromBuffer(data, registry);
  factory StageInvitation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StageInvitation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StageInvitation',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: StageInvitation.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'spaceId')
    ..aOB(2, _omitFieldNames ? '' : 'invited')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'invitedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StageInvitation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StageInvitation copyWith(void Function(StageInvitation) updates) =>
      super.copyWith((message) => updates(message as StageInvitation))
          as StageInvitation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StageInvitation() / StageInvitation.new instead')
  static StageInvitation create() => StageInvitation._();
  static $pb.GeneratedMessage $_createMessage() => StageInvitation._();
  @$core.override
  StageInvitation createEmptyInstance() => StageInvitation._();
  @$core.pragma('dart2js:noInline')
  static StageInvitation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StageInvitation>(
          StageInvitation.$_createMessage);
  static StageInvitation? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get spaceId => $_getSZ(0);
  @$pb.TagNumber(1)
  set spaceId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSpaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpaceId() => $_clearField(1);

  /// False when the invitation was taken back.
  @$pb.TagNumber(2)
  $core.bool get invited => $_getBF(1);
  @$pb.TagNumber(2)
  set invited($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInvited() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvited() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get invitedBy => $_getN(2);
  @$pb.TagNumber(3)
  set invitedBy($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasInvitedBy() => $_has(2);
  @$pb.TagNumber(3)
  void clearInvitedBy() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureInvitedBy() => $_ensure(2);
}

class SpaceInvitation extends $pb.GeneratedMessage {
  factory SpaceInvitation({
    Space? space,
    $0.UserSummary? invitedBy,
  }) {
    final result = SpaceInvitation._();
    if (space != null) result.space = space;
    if (invitedBy != null) result.invitedBy = invitedBy;
    return result;
  }

  SpaceInvitation._();

  factory SpaceInvitation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceInvitation()..mergeFromBuffer(data, registry);
  factory SpaceInvitation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpaceInvitation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpaceInvitation',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: SpaceInvitation.$_createMessage)
    ..aOM<Space>(1, _omitFieldNames ? '' : 'space',
        subBuilder: Space.$_createMessage)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'invitedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceInvitation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpaceInvitation copyWith(void Function(SpaceInvitation) updates) =>
      super.copyWith((message) => updates(message as SpaceInvitation))
          as SpaceInvitation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpaceInvitation() / SpaceInvitation.new instead')
  static SpaceInvitation create() => SpaceInvitation._();
  static $pb.GeneratedMessage $_createMessage() => SpaceInvitation._();
  @$core.override
  SpaceInvitation createEmptyInstance() => SpaceInvitation._();
  @$core.pragma('dart2js:noInline')
  static SpaceInvitation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpaceInvitation>(
          SpaceInvitation.$_createMessage);
  static SpaceInvitation? _defaultInstance;

  /// Without `viewer`.
  @$pb.TagNumber(1)
  Space get space => $_getN(0);
  @$pb.TagNumber(1)
  set space(Space value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSpace() => $_has(0);
  @$pb.TagNumber(1)
  void clearSpace() => $_clearField(1);
  @$pb.TagNumber(1)
  Space ensureSpace() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.UserSummary get invitedBy => $_getN(1);
  @$pb.TagNumber(2)
  set invitedBy($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedBy() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedBy() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureInvitedBy() => $_ensure(1);
}

class HangoutUpdated extends $pb.GeneratedMessage {
  factory HangoutUpdated({
    Hangout? hangout,
  }) {
    final result = HangoutUpdated._();
    if (hangout != null) result.hangout = hangout;
    return result;
  }

  HangoutUpdated._();

  factory HangoutUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutUpdated()..mergeFromBuffer(data, registry);
  factory HangoutUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutUpdated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutUpdated.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutUpdated copyWith(void Function(HangoutUpdated) updates) =>
      super.copyWith((message) => updates(message as HangoutUpdated))
          as HangoutUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutUpdated() / HangoutUpdated.new instead')
  static HangoutUpdated create() => HangoutUpdated._();
  static $pb.GeneratedMessage $_createMessage() => HangoutUpdated._();
  @$core.override
  HangoutUpdated createEmptyInstance() => HangoutUpdated._();
  @$core.pragma('dart2js:noInline')
  static HangoutUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutUpdated>(
          HangoutUpdated.$_createMessage);
  static HangoutUpdated? _defaultInstance;

  /// Without `viewer`.
  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);
}

class HangoutRemoved extends $pb.GeneratedMessage {
  factory HangoutRemoved({
    $core.String? hangoutId,
  }) {
    final result = HangoutRemoved._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    return result;
  }

  HangoutRemoved._();

  factory HangoutRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutRemoved()..mergeFromBuffer(data, registry);
  factory HangoutRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutRemoved',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutRemoved.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutRemoved copyWith(void Function(HangoutRemoved) updates) =>
      super.copyWith((message) => updates(message as HangoutRemoved))
          as HangoutRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutRemoved() / HangoutRemoved.new instead')
  static HangoutRemoved create() => HangoutRemoved._();
  static $pb.GeneratedMessage $_createMessage() => HangoutRemoved._();
  @$core.override
  HangoutRemoved createEmptyInstance() => HangoutRemoved._();
  @$core.pragma('dart2js:noInline')
  static HangoutRemoved getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutRemoved>(
          HangoutRemoved.$_createMessage);
  static HangoutRemoved? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);
}

class HangoutPresence extends $pb.GeneratedMessage {
  factory HangoutPresence({
    $core.String? hangoutId,
    $0.UserSummary? user,
    $core.bool? inside,
    $core.int? insideCount,
  }) {
    final result = HangoutPresence._();
    if (hangoutId != null) result.hangoutId = hangoutId;
    if (user != null) result.user = user;
    if (inside != null) result.inside = inside;
    if (insideCount != null) result.insideCount = insideCount;
    return result;
  }

  HangoutPresence._();

  factory HangoutPresence.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutPresence()..mergeFromBuffer(data, registry);
  factory HangoutPresence.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutPresence()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutPresence',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutPresence.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'hangoutId')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'inside')
    ..aI(4, _omitFieldNames ? '' : 'insideCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutPresence clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutPresence copyWith(void Function(HangoutPresence) updates) =>
      super.copyWith((message) => updates(message as HangoutPresence))
          as HangoutPresence;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutPresence() / HangoutPresence.new instead')
  static HangoutPresence create() => HangoutPresence._();
  static $pb.GeneratedMessage $_createMessage() => HangoutPresence._();
  @$core.override
  HangoutPresence createEmptyInstance() => HangoutPresence._();
  @$core.pragma('dart2js:noInline')
  static HangoutPresence getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutPresence>(
          HangoutPresence.$_createMessage);
  static HangoutPresence? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get hangoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set hangoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHangoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangoutId() => $_clearField(1);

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

  /// True: entered; false: left.
  @$pb.TagNumber(3)
  $core.bool get inside => $_getBF(2);
  @$pb.TagNumber(3)
  set inside($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasInside() => $_has(2);
  @$pb.TagNumber(3)
  void clearInside() => $_clearField(3);

  /// People inside after the change.
  @$pb.TagNumber(4)
  $core.int get insideCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set insideCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasInsideCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearInsideCount() => $_clearField(4);
}

class HangoutInvitation extends $pb.GeneratedMessage {
  factory HangoutInvitation({
    Hangout? hangout,
    $0.UserSummary? invitedBy,
  }) {
    final result = HangoutInvitation._();
    if (hangout != null) result.hangout = hangout;
    if (invitedBy != null) result.invitedBy = invitedBy;
    return result;
  }

  HangoutInvitation._();

  factory HangoutInvitation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutInvitation()..mergeFromBuffer(data, registry);
  factory HangoutInvitation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HangoutInvitation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HangoutInvitation',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.spaces.v1'),
      createEmptyInstance: HangoutInvitation.$_createMessage)
    ..aOM<Hangout>(1, _omitFieldNames ? '' : 'hangout',
        subBuilder: Hangout.$_createMessage)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'invitedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutInvitation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HangoutInvitation copyWith(void Function(HangoutInvitation) updates) =>
      super.copyWith((message) => updates(message as HangoutInvitation))
          as HangoutInvitation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use HangoutInvitation() / HangoutInvitation.new instead')
  static HangoutInvitation create() => HangoutInvitation._();
  static $pb.GeneratedMessage $_createMessage() => HangoutInvitation._();
  @$core.override
  HangoutInvitation createEmptyInstance() => HangoutInvitation._();
  @$core.pragma('dart2js:noInline')
  static HangoutInvitation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<HangoutInvitation>(
          HangoutInvitation.$_createMessage);
  static HangoutInvitation? _defaultInstance;

  /// Without `viewer`.
  @$pb.TagNumber(1)
  Hangout get hangout => $_getN(0);
  @$pb.TagNumber(1)
  set hangout(Hangout value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasHangout() => $_has(0);
  @$pb.TagNumber(1)
  void clearHangout() => $_clearField(1);
  @$pb.TagNumber(1)
  Hangout ensureHangout() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.UserSummary get invitedBy => $_getN(1);
  @$pb.TagNumber(2)
  set invitedBy($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasInvitedBy() => $_has(1);
  @$pb.TagNumber(2)
  void clearInvitedBy() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureInvitedBy() => $_ensure(1);
}

/// Audio rooms with a stage and an audience.
///
/// Unless noted, RPCs need a signed-in caller (SIGN_IN_REQUIRED) and answer
/// SPACE_NOT_FOUND for a room the caller may not see: a room that is not
/// public and to which they are neither invited nor (for friends rooms) a
/// friend of the host, and any room of a host on either side of a block.
/// "Moderator" below means the host or a co-host.
class SpaceServiceApi {
  final $pb.RpcClient _client;

  SpaceServiceApi(this._client);

  /// What this server offers: whether audio is configured and the limits
  /// rooms and hangouts are held to. Callable without signing in.
  $async.Future<GetSpacesConfigResponse> getSpacesConfig(
          $pb.ClientContext? ctx, GetSpacesConfigRequest request) =>
      _client.invoke<GetSpacesConfigResponse>(ctx, 'SpaceService',
          'GetSpacesConfig', request, GetSpacesConfigResponse());

  /// Creates a room. Without `scheduled_at` it goes live at once with the
  /// caller inside as host (credentials are returned); with it, the room is
  /// announced as upcoming and waits for StartSpace. A host has one live
  /// room at a time.
  /// Errors: INVALID_TITLE, INVALID_TAGS, INVALID_LANGUAGE, INVALID_AUDIENCE,
  /// INVALID_SCHEDULE (in the past, or too far ahead), TOO_MANY_SPACES (too
  /// many upcoming rooms), ALREADY_HOSTING, NOT_FRIENDS / TOO_MANY_INVITES (see
  /// InviteToSpace), AUDIO_NOT_CONFIGURED / AUDIO_UNAVAILABLE / ENTERING_ELSEWHERE
  /// (instant rooms only; see JoinSpace), RATE_LIMITED.
  $async.Future<CreateSpaceResponse> createSpace(
          $pb.ClientContext? ctx, CreateSpaceRequest request) =>
      _client.invoke<CreateSpaceResponse>(
          ctx, 'SpaceService', 'CreateSpace', request, CreateSpaceResponse());

  /// Changes a room's title, tags and language (any time before it ends) or
  /// its audience and schedule (only while it is upcoming). Host only.
  /// Errors: SPACE_NOT_FOUND, NOT_HOST, SPACE_ENDED, SPACE_NOT_SCHEDULED
  /// (audience or schedule of a room that already started), RATE_LIMITED,
  /// and the validation errors of CreateSpace.
  $async.Future<UpdateSpaceResponse> updateSpace(
          $pb.ClientContext? ctx, UpdateSpaceRequest request) =>
      _client.invoke<UpdateSpaceResponse>(
          ctx, 'SpaceService', 'UpdateSpace', request, UpdateSpaceResponse());

  /// Starts an upcoming room, early or late, with the host inside. People
  /// who asked to be reminded are told, as are the host's friends when it is
  /// a friends room.
  /// Errors: SPACE_NOT_FOUND, NOT_HOST, SPACE_NOT_SCHEDULED, ALREADY_HOSTING,
  /// AUDIO_NOT_CONFIGURED, AUDIO_UNAVAILABLE, ENTERING_ELSEWHERE (see JoinSpace),
  /// RATE_LIMITED (a host takes a few rooms live per hour).
  $async.Future<StartSpaceResponse> startSpace(
          $pb.ClientContext? ctx, StartSpaceRequest request) =>
      _client.invoke<StartSpaceResponse>(
          ctx, 'SpaceService', 'StartSpace', request, StartSpaceResponse());

  /// Calls an upcoming room off. Host only.
  /// Errors: SPACE_NOT_FOUND, NOT_HOST, SPACE_NOT_SCHEDULED.
  $async.Future<CancelSpaceResponse> cancelSpace(
          $pb.ClientContext? ctx, CancelSpaceRequest request) =>
      _client.invoke<CancelSpaceResponse>(
          ctx, 'SpaceService', 'CancelSpace', request, CancelSpaceResponse());

  /// Ends a live room for everyone. Host only. Ending a room that already
  /// ended succeeds.
  /// Errors: SPACE_NOT_FOUND, NOT_HOST, SPACE_NOT_LIVE (still upcoming).
  $async.Future<EndSpaceResponse> endSpace(
          $pb.ClientContext? ctx, EndSpaceRequest request) =>
      _client.invoke<EndSpaceResponse>(
          ctx, 'SpaceService', 'EndSpace', request, EndSpaceResponse());

  /// Removes a room that ended or was cancelled from the host's history; it
  /// reads as SPACE_NOT_FOUND from then on. What moderation needs of it
  /// (who was there) is kept for a while longer, and people who were in the
  /// room or invited to it can still report it.
  /// Errors: SPACE_NOT_FOUND, NOT_HOST, SPACE_NOT_ENDED.
  $async.Future<DeleteSpaceResponse> deleteSpace(
          $pb.ClientContext? ctx, DeleteSpaceRequest request) =>
      _client.invoke<DeleteSpaceResponse>(
          ctx, 'SpaceService', 'DeleteSpace', request, DeleteSpaceResponse());

  /// One room with its stage, as the caller sees it. Public rooms can be
  /// read without signing in.
  /// Errors: SPACE_NOT_FOUND.
  $async.Future<GetSpaceResponse> getSpace(
          $pb.ClientContext? ctx, GetSpaceRequest request) =>
      _client.invoke<GetSpaceResponse>(
          ctx, 'SpaceService', 'GetSpace', request, GetSpaceResponse());

  /// Enters a live room and returns the credentials to connect. The caller
  /// comes in with the role they hold: the host as host, a co-host as
  /// co-host, everyone else as a listener. Joining again (a reconnect,
  /// another device) returns fresh credentials for the current role.
  /// Someone who is banned from the room does not see it any more
  /// (SPACE_NOT_FOUND); BANNED_FROM_SPACE is only the answer to a ban that
  /// lands while they are on their way in.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, BANNED_FROM_SPACE, SPACE_FULL,
  /// ENTERING_ELSEWHERE (unavailable: the caller is entering another room or
  /// hangout at this very moment; try again), AUDIO_NOT_CONFIGURED,
  /// AUDIO_UNAVAILABLE, RATE_LIMITED.
  $async.Future<JoinSpaceResponse> joinSpace(
          $pb.ClientContext? ctx, JoinSpaceRequest request) =>
      _client.invoke<JoinSpaceResponse>(
          ctx, 'SpaceService', 'JoinSpace', request, JoinSpaceResponse());

  /// Leaves a room. A speaker returns as a listener; the host keeps the room
  /// for a while (see `SpacesConfig.host_grace_seconds`). Leaving a room one
  /// is not in succeeds.
  /// Errors: SPACE_NOT_FOUND.
  $async.Future<LeaveSpaceResponse> leaveSpace(
          $pb.ClientContext? ctx, LeaveSpaceRequest request) =>
      _client.invoke<LeaveSpaceResponse>(
          ctx, 'SpaceService', 'LeaveSpace', request, LeaveSpaceResponse());

  /// The people inside a live room: the stage first (host, co-hosts,
  /// speakers), then raised hands in the order they went up, then the rest
  /// of the audience. PARTICIPANT_FILTER_PAST lists who is gone instead.
  /// The stage is for everyone who may see the room. Who is listening is
  /// only listed to people who are inside themselves and to moderators (to
  /// anyone else the unfiltered list is the stage), and who is gone only to
  /// people who were inside: to moderators everyone who left, to the others
  /// the people who left the room from the stage (with that departure, also
  /// while they are back in the audience). Except for moderators, people on
  /// either side of a block with the caller are left out, and listeners who do
  /// not share their online status are only counted (`hidden_count`). Except
  /// for moderators and the person themselves, a raised hand shows only when
  /// it went up while its owner was visible (and they still are), `joined_at`
  /// is only set for people on stage, as the time they came on stage, and the
  /// order says nothing of when listeners arrived: nothing from a time someone
  /// was hidden comes out later.
  /// Errors: SPACE_NOT_FOUND, NOT_IN_SPACE (audience, hands or past asked for
  /// from outside), RATE_LIMITED.
  $async.Future<ListParticipantsResponse> listParticipants(
          $pb.ClientContext? ctx, ListParticipantsRequest request) =>
      _client.invoke<ListParticipantsResponse>(ctx, 'SpaceService',
          'ListParticipants', request, ListParticipantsResponse());

  /// Raises or lowers the caller's hand to ask for the stage. The hand of a
  /// listener who does not share their online status is announced only to
  /// the moderators and to themselves; everyone else just sees
  /// `SpaceCounts.hand_count` move.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_IN_SPACE, ALREADY_ON_STAGE,
  /// RATE_LIMITED.
  $async.Future<SetHandRaisedResponse> setHandRaised(
          $pb.ClientContext? ctx, SetHandRaisedRequest request) =>
      _client.invoke<SetHandRaisedResponse>(ctx, 'SpaceService',
          'SetHandRaised', request, SetHandRaisedResponse());

  /// Brings a listener on stage. Someone whose hand is up becomes a speaker
  /// at once (`on_stage` is set); anyone else gets an invitation to answer
  /// with RespondToStageInvite. Moderators only.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_MODERATOR,
  /// TARGET_NOT_IN_SPACE, ALREADY_ON_STAGE, STAGE_FULL, RATE_LIMITED (also when
  /// the same person is invited over and over).
  $async.Future<InviteToStageResponse> inviteToStage(
          $pb.ClientContext? ctx, InviteToStageRequest request) =>
      _client.invoke<InviteToStageResponse>(ctx, 'SpaceService',
          'InviteToStage', request, InviteToStageResponse());

  /// Accepts (the caller becomes a speaker) or declines a stage invitation.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_IN_SPACE,
  /// NO_STAGE_INVITATION, STAGE_FULL.
  $async.Future<RespondToStageInviteResponse> respondToStageInvite(
          $pb.ClientContext? ctx, RespondToStageInviteRequest request) =>
      _client.invoke<RespondToStageInviteResponse>(ctx, 'SpaceService',
          'RespondToStageInvite', request, RespondToStageInviteResponse());

  /// Moves a speaker back to the audience. With an empty `user_id` the
  /// caller steps down themselves (a co-host gives up the role too);
  /// otherwise moderators only, and it also withdraws a stage invitation and
  /// dismisses a raised hand of someone in the audience. The host cannot be
  /// moved; a co-host only by the host.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_IN_SPACE, NOT_MODERATOR,
  /// TARGET_NOT_IN_SPACE, CANNOT_MODERATE_USER, HOST_CANNOT_STEP_DOWN (use
  /// TransferHost or EndSpace), RATE_LIMITED.
  $async.Future<MoveToAudienceResponse> moveToAudience(
          $pb.ClientContext? ctx, MoveToAudienceRequest request) =>
      _client.invoke<MoveToAudienceResponse>(ctx, 'SpaceService',
          'MoveToAudience', request, MoveToAudienceResponse());

  /// Makes someone inside a co-host, or takes the role away again (they stay
  /// on stage as a speaker). Host only.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_HOST, TARGET_NOT_IN_SPACE,
  /// TOO_MANY_COHOSTS, STAGE_FULL, INVALID_USER (the host themselves),
  /// RATE_LIMITED.
  $async.Future<SetCohostResponse> setCohost(
          $pb.ClientContext? ctx, SetCohostRequest request) =>
      _client.invoke<SetCohostResponse>(
          ctx, 'SpaceService', 'SetCohost', request, SetCohostResponse());

  /// Hands the room to someone inside; the caller stays as a co-host.
  /// Host only.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_HOST, TARGET_NOT_IN_SPACE,
  /// ALREADY_HOSTING (the new host runs another live room), STAGE_FULL,
  /// INVALID_USER, RATE_LIMITED.
  $async.Future<TransferHostResponse> transferHost(
          $pb.ClientContext? ctx, TransferHostRequest request) =>
      _client.invoke<TransferHostResponse>(
          ctx, 'SpaceService', 'TransferHost', request, TransferHostResponse());

  /// Mutes a speaker's microphone on the server. They can unmute themselves;
  /// to keep someone quiet, move them to the audience. Moderators only; the
  /// host can only be muted by themselves, a co-host only by the host.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_MODERATOR,
  /// TARGET_NOT_IN_SPACE, NOT_ON_STAGE, CANNOT_MODERATE_USER,
  /// AUDIO_NOT_CONFIGURED, AUDIO_UNAVAILABLE, RATE_LIMITED.
  $async.Future<MuteSpeakerResponse> muteSpeaker(
          $pb.ClientContext? ctx, MuteSpeakerRequest request) =>
      _client.invoke<MuteSpeakerResponse>(
          ctx, 'SpaceService', 'MuteSpeaker', request, MuteSpeakerResponse());

  /// Removes someone from the room; with `ban` they cannot come back (and
  /// need not be inside to be banned). Moderators only; the host cannot be
  /// removed, a co-host only by the host.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_MODERATOR,
  /// TARGET_NOT_IN_SPACE (without `ban`), CANNOT_MODERATE_USER, INVALID_USER,
  /// RATE_LIMITED.
  $async.Future<RemoveParticipantResponse> removeParticipant(
          $pb.ClientContext? ctx, RemoveParticipantRequest request) =>
      _client.invoke<RemoveParticipantResponse>(ctx, 'SpaceService',
          'RemoveParticipant', request, RemoveParticipantResponse());

  /// Lifts a ban. Moderators only. Succeeds when there was none.
  /// Errors: SPACE_NOT_FOUND, NOT_MODERATOR.
  $async.Future<UnbanUserResponse> unbanUser(
          $pb.ClientContext? ctx, UnbanUserRequest request) =>
      _client.invoke<UnbanUserResponse>(
          ctx, 'SpaceService', 'UnbanUser', request, UnbanUserResponse());

  /// The people banned from a room, newest first. Moderators only.
  /// Errors: SPACE_NOT_FOUND, NOT_MODERATOR.
  $async.Future<ListBansResponse> listBans(
          $pb.ClientContext? ctx, ListBansRequest request) =>
      _client.invoke<ListBansResponse>(
          ctx, 'SpaceService', 'ListBans', request, ListBansResponse());

  /// Sends an emoji burst to everyone in the room. Not stored; delivered
  /// over realtime only, without saying who sent it, and thinned out when a
  /// large room sends more than anyone could watch. Callers must be inside.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_LIVE, NOT_IN_SPACE, INVALID_EMOJI,
  /// RATE_LIMITED.
  $async.Future<SendReactionResponse> sendReaction(
          $pb.ClientContext? ctx, SendReactionRequest request) =>
      _client.invoke<SendReactionResponse>(
          ctx, 'SpaceService', 'SendReaction', request, SendReactionResponse());

  /// Pins a note, a link or both at the top of the room; empty `text` and
  /// `url` unpin. Moderators only.
  /// Errors: SPACE_NOT_FOUND, SPACE_ENDED, NOT_MODERATOR, INVALID_PIN,
  /// RATE_LIMITED.
  $async.Future<SetPinResponse> setPin(
          $pb.ClientContext? ctx, SetPinRequest request) =>
      _client.invoke<SetPinResponse>(
          ctx, 'SpaceService', 'SetPin', request, SetPinResponse());

  /// Invites friends of the caller to a room and notifies them. An
  /// invitation lets its holder into a friends or invited-only room. In a
  /// public room anyone inside may invite; otherwise moderators only.
  /// People who are already invited, banned from the room or unable to see
  /// the host's rooms are skipped without a word. Someone the caller keeps
  /// inviting is told only the first few times a day.
  /// Errors: SPACE_NOT_FOUND, SPACE_ENDED, NOT_MODERATOR, NOT_FRIENDS (someone
  /// is not the caller's friend), TOO_MANY_INVITES, RATE_LIMITED.
  $async.Future<InviteToSpaceResponse> inviteToSpace(
          $pb.ClientContext? ctx, InviteToSpaceRequest request) =>
      _client.invoke<InviteToSpaceResponse>(ctx, 'SpaceService',
          'InviteToSpace', request, InviteToSpaceResponse());

  /// Takes an invitation back. Moderators only. The person is not removed
  /// from the room if they are already inside, and can still report the
  /// room they were invited to.
  /// Errors: SPACE_NOT_FOUND, NOT_MODERATOR.
  $async.Future<RevokeSpaceInviteResponse> revokeSpaceInvite(
          $pb.ClientContext? ctx, RevokeSpaceInviteRequest request) =>
      _client.invoke<RevokeSpaceInviteResponse>(ctx, 'SpaceService',
          'RevokeSpaceInvite', request, RevokeSpaceInviteResponse());

  /// The people invited to a room, newest first. Moderators only.
  /// Errors: SPACE_NOT_FOUND, NOT_MODERATOR.
  $async.Future<ListSpaceInvitesResponse> listSpaceInvites(
          $pb.ClientContext? ctx, ListSpaceInvitesRequest request) =>
      _client.invoke<ListSpaceInvitesResponse>(ctx, 'SpaceService',
          'ListSpaceInvites', request, ListSpaceInvitesResponse());

  /// Asks to be told when an upcoming room starts, or takes that back.
  /// Errors: SPACE_NOT_FOUND, SPACE_NOT_SCHEDULED, RATE_LIMITED.
  $async.Future<SetReminderResponse> setReminder(
          $pb.ClientContext? ctx, SetReminderRequest request) =>
      _client.invoke<SetReminderResponse>(
          ctx, 'SpaceService', 'SetReminder', request, SetReminderResponse());

  /// Rooms that are live right now. FRIENDS: rooms the caller may enter in
  /// which a friend is inside, with those friends. PUBLIC: public rooms
  /// ranked by listeners, optionally of one tag or language; callable
  /// without signing in. Rooms the caller is banned from and rooms of hosts
  /// on either side of a block are left out.
  /// Errors: INVALID_SCOPE, SIGN_IN_REQUIRED (FRIENDS), RATE_LIMITED.
  $async.Future<ListLiveSpacesResponse> listLiveSpaces(
          $pb.ClientContext? ctx, ListLiveSpacesRequest request) =>
      _client.invoke<ListLiveSpacesResponse>(ctx, 'SpaceService',
          'ListLiveSpaces', request, ListLiveSpacesResponse());

  /// Upcoming rooms the caller may enter, soonest first: public rooms
  /// (optionally of one tag or language), rooms of friends and rooms they are
  /// invited to. Without signing in: public rooms only.
  $async.Future<ListUpcomingSpacesResponse> listUpcomingSpaces(
          $pb.ClientContext? ctx, ListUpcomingSpacesRequest request) =>
      _client.invoke<ListUpcomingSpacesResponse>(ctx, 'SpaceService',
          'ListUpcomingSpaces', request, ListUpcomingSpacesResponse());

  /// The caller's own rooms: live and upcoming first, then past ones,
  /// newest first.
  $async.Future<ListMySpacesResponse> listMySpaces(
          $pb.ClientContext? ctx, ListMySpacesRequest request) =>
      _client.invoke<ListMySpacesResponse>(
          ctx, 'SpaceService', 'ListMySpaces', request, ListMySpacesResponse());

  /// Tags of the public rooms that are live right now, most listeners first.
  /// Callable without signing in.
  $async.Future<ListPopularTagsResponse> listPopularTags(
          $pb.ClientContext? ctx, ListPopularTagsRequest request) =>
      _client.invoke<ListPopularTagsResponse>(ctx, 'SpaceService',
          'ListPopularTags', request, ListPopularTagsResponse());

  /// Friends who are inside a room or hangout the caller could enter right
  /// now, for friend lists and the map. Friends who hide their online
  /// status are left out.
  $async.Future<ListFriendsInRoomsResponse> listFriendsInRooms(
          $pb.ClientContext? ctx, ListFriendsInRoomsRequest request) =>
      _client.invoke<ListFriendsInRoomsResponse>(ctx, 'SpaceService',
          'ListFriendsInRooms', request, ListFriendsInRoomsResponse());
}

/// Always-on voice rooms of friend groups (たまり場).
///
/// Every RPC needs a signed-in caller and answers HANGOUT_NOT_FOUND for a
/// hangout the caller neither belongs nor is invited to.
class HangoutServiceApi {
  final $pb.RpcClient _client;

  HangoutServiceApi(this._client);

  /// Creates a hangout owned by the caller and invites `invitee_ids` to it.
  /// Errors: INVALID_NAME, INVALID_EMOJI, TOO_MANY_HANGOUTS, NOT_FRIENDS,
  /// HANGOUT_FULL, RATE_LIMITED.
  $async.Future<CreateHangoutResponse> createHangout(
          $pb.ClientContext? ctx, CreateHangoutRequest request) =>
      _client.invoke<CreateHangoutResponse>(ctx, 'HangoutService',
          'CreateHangout', request, CreateHangoutResponse());

  /// Renames a hangout, changes its emoji or who may invite. Owner only.
  /// Errors: HANGOUT_NOT_FOUND, NOT_OWNER, INVALID_NAME, INVALID_EMOJI,
  /// RATE_LIMITED.
  $async.Future<UpdateHangoutResponse> updateHangout(
          $pb.ClientContext? ctx, UpdateHangoutRequest request) =>
      _client.invoke<UpdateHangoutResponse>(ctx, 'HangoutService',
          'UpdateHangout', request, UpdateHangoutResponse());

  /// Closes a hangout for good; anyone inside is disconnected. Owner only.
  /// People who belonged to it can still report it for a while.
  /// Errors: HANGOUT_NOT_FOUND, NOT_OWNER.
  $async.Future<DeleteHangoutResponse> deleteHangout(
          $pb.ClientContext? ctx, DeleteHangoutRequest request) =>
      _client.invoke<DeleteHangoutResponse>(ctx, 'HangoutService',
          'DeleteHangout', request, DeleteHangoutResponse());

  /// One hangout with its members and who is inside right now.
  /// Errors: HANGOUT_NOT_FOUND.
  $async.Future<GetHangoutResponse> getHangout(
          $pb.ClientContext? ctx, GetHangoutRequest request) =>
      _client.invoke<GetHangoutResponse>(
          ctx, 'HangoutService', 'GetHangout', request, GetHangoutResponse());

  /// The caller's hangouts — open ones first, then the most recently used —
  /// each with who is inside right now, and the invitations waiting for an
  /// answer.
  $async.Future<ListHangoutsResponse> listHangouts(
          $pb.ClientContext? ctx, ListHangoutsRequest request) =>
      _client.invoke<ListHangoutsResponse>(ctx, 'HangoutService',
          'ListHangouts', request, ListHangoutsResponse());

  /// Invites friends of the caller. The owner always may; members when the
  /// hangout allows it. People who are already part of it, or in a block
  /// with the owner, are skipped without a word. Someone the caller keeps
  /// inviting is told only the first few times a day.
  /// Errors: HANGOUT_NOT_FOUND, INVITES_NOT_ALLOWED, NOT_FRIENDS (someone is
  /// not the caller's friend), TOO_MANY_INVITES (more than 50 at a time),
  /// HANGOUT_FULL, RATE_LIMITED.
  $async.Future<InviteToHangoutResponse> inviteToHangout(
          $pb.ClientContext? ctx, InviteToHangoutRequest request) =>
      _client.invoke<InviteToHangoutResponse>(ctx, 'HangoutService',
          'InviteToHangout', request, InviteToHangoutResponse());

  /// Accepts or declines an invitation.
  /// Errors: HANGOUT_NOT_FOUND, NO_INVITATION, HANGOUT_FULL,
  /// TOO_MANY_HANGOUTS (the caller belongs to too many).
  $async.Future<RespondToHangoutInviteResponse> respondToHangoutInvite(
          $pb.ClientContext? ctx, RespondToHangoutInviteRequest request) =>
      _client.invoke<RespondToHangoutInviteResponse>(ctx, 'HangoutService',
          'RespondToHangoutInvite', request, RespondToHangoutInviteResponse());

  /// Removes a member, or takes an invitation back. The owner may remove
  /// anyone; a member may take back an invitation they sent.
  /// Errors: HANGOUT_NOT_FOUND, NOT_OWNER, TARGET_NOT_A_MEMBER,
  /// INVALID_USER (the owner themselves).
  $async.Future<RemoveHangoutMemberResponse> removeHangoutMember(
          $pb.ClientContext? ctx, RemoveHangoutMemberRequest request) =>
      _client.invoke<RemoveHangoutMemberResponse>(ctx, 'HangoutService',
          'RemoveHangoutMember', request, RemoveHangoutMemberResponse());

  /// Stops being a member. The owner hands the hangout over first
  /// (TransferHangout) or deletes it.
  /// Errors: HANGOUT_NOT_FOUND, OWNER_CANNOT_QUIT.
  $async.Future<QuitHangoutResponse> quitHangout(
          $pb.ClientContext? ctx, QuitHangoutRequest request) =>
      _client.invoke<QuitHangoutResponse>(
          ctx, 'HangoutService', 'QuitHangout', request, QuitHangoutResponse());

  /// Makes another member the owner. Owner only.
  /// Errors: HANGOUT_NOT_FOUND, NOT_OWNER, TARGET_NOT_A_MEMBER, INVALID_USER,
  /// TOO_MANY_HANGOUTS (the new owner owns too many).
  $async.Future<TransferHangoutResponse> transferHangout(
          $pb.ClientContext? ctx, TransferHangoutRequest request) =>
      _client.invoke<TransferHangoutResponse>(ctx, 'HangoutService',
          'TransferHangout', request, TransferHangoutResponse());

  /// Silences (or restores) the caller's "someone is in the hangout"
  /// notifications for one hangout.
  /// Errors: HANGOUT_NOT_FOUND.
  $async.Future<SetHangoutMutedResponse> setHangoutMuted(
          $pb.ClientContext? ctx, SetHangoutMutedRequest request) =>
      _client.invoke<SetHangoutMutedResponse>(ctx, 'HangoutService',
          'SetHangoutMuted', request, SetHangoutMutedResponse());

  /// Enters the hangout's voice room and returns the credentials to
  /// connect; everyone inside can talk. The other members see the caller
  /// inside at once, and friends among them are notified when the caller is
  /// the first one in. Joining again returns fresh credentials. Members only.
  /// Errors: HANGOUT_NOT_FOUND, NOT_A_MEMBER (invited, not yet accepted),
  /// ENTERING_ELSEWHERE (unavailable: the caller is entering another room or
  /// hangout at this very moment; try again), AUDIO_NOT_CONFIGURED,
  /// AUDIO_UNAVAILABLE, RATE_LIMITED.
  $async.Future<JoinHangoutResponse> joinHangout(
          $pb.ClientContext? ctx, JoinHangoutRequest request) =>
      _client.invoke<JoinHangoutResponse>(
          ctx, 'HangoutService', 'JoinHangout', request, JoinHangoutResponse());

  /// Leaves the voice room; the membership stays. Leaving when not inside
  /// succeeds.
  /// Errors: HANGOUT_NOT_FOUND.
  $async.Future<LeaveHangoutResponse> leaveHangout(
          $pb.ClientContext? ctx, LeaveHangoutRequest request) =>
      _client.invoke<LeaveHangoutResponse>(ctx, 'HangoutService',
          'LeaveHangout', request, LeaveHangoutResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
