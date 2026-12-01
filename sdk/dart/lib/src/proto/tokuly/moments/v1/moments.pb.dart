// This is a generated file - do not edit.
//
// Generated from tokuly/moments/v1/moments.proto.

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
    as $0;

import '../../common/v1/common.pb.dart' as $1;
import 'moments.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'moments.pbenum.dart';

/// A region's day, as far as the caller may know it.
class MomentDay extends $pb.GeneratedMessage {
  factory MomentDay({
    $core.String? date,
    $core.String? region,
    $0.Timestamp? promptAt,
    $0.Timestamp? onTimeUntil,
  }) {
    final result = MomentDay._();
    if (date != null) result.date = date;
    if (region != null) result.region = region;
    if (promptAt != null) result.promptAt = promptAt;
    if (onTimeUntil != null) result.onTimeUntil = onTimeUntil;
    return result;
  }

  MomentDay._();

  factory MomentDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentDay()..mergeFromBuffer(data, registry);
  factory MomentDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MomentDay',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: MomentDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOS(2, _omitFieldNames ? '' : 'region')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'promptAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'onTimeUntil',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentDay copyWith(void Function(MomentDay) updates) =>
      super.copyWith((message) => updates(message as MomentDay)) as MomentDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MomentDay() / MomentDay.new instead')
  static MomentDay create() => MomentDay._();
  static $pb.GeneratedMessage $_createMessage() => MomentDay._();
  @$core.override
  MomentDay createEmptyInstance() => MomentDay._();
  @$core.pragma('dart2js:noInline')
  static MomentDay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MomentDay>(MomentDay.$_createMessage);
  static MomentDay? _defaultInstance;

  /// The local date of the prompt (YYYY-MM-DD) in the region.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  /// The region, e.g. "utc+7..+11". Only on the caller's own days and
  /// moments: someone else's would say roughly where they are.
  @$pb.TagNumber(2)
  $core.String get region => $_getSZ(1);
  @$pb.TagNumber(2)
  set region($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRegion() => $_has(1);
  @$pb.TagNumber(2)
  void clearRegion() => $_clearField(2);

  /// When the prompt went out.
  @$pb.TagNumber(3)
  $0.Timestamp get promptAt => $_getN(2);
  @$pb.TagNumber(3)
  set promptAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPromptAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearPromptAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensurePromptAt() => $_ensure(2);

  /// Until when a moment counts as on time.
  @$pb.TagNumber(4)
  $0.Timestamp get onTimeUntil => $_getN(3);
  @$pb.TagNumber(4)
  set onTimeUntil($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasOnTimeUntil() => $_has(3);
  @$pb.TagNumber(4)
  void clearOnTimeUntil() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureOnTimeUntil() => $_ensure(3);
}

class Moment extends $pb.GeneratedMessage {
  factory Moment({
    $core.String? id,
    $1.UserSummary? author,
    MomentDay? day,
    $0.Timestamp? postedAt,
    $fixnum.Int64? lateSeconds,
    $core.int? retakes,
    $1.Image? back,
    $1.Image? front,
    $core.String? caption,
    $1.LatLng? location,
    $core.bool? locked,
    $core.int? reactionCount,
    $core.Iterable<MomentReaction>? reactions,
    MomentReaction? myReaction,
    $core.bool? mine,
    MomentAudience? audience,
  }) {
    final result = Moment._();
    if (id != null) result.id = id;
    if (author != null) result.author = author;
    if (day != null) result.day = day;
    if (postedAt != null) result.postedAt = postedAt;
    if (lateSeconds != null) result.lateSeconds = lateSeconds;
    if (retakes != null) result.retakes = retakes;
    if (back != null) result.back = back;
    if (front != null) result.front = front;
    if (caption != null) result.caption = caption;
    if (location != null) result.location = location;
    if (locked != null) result.locked = locked;
    if (reactionCount != null) result.reactionCount = reactionCount;
    if (reactions != null) result.reactions.addAll(reactions);
    if (myReaction != null) result.myReaction = myReaction;
    if (mine != null) result.mine = mine;
    if (audience != null) result.audience = audience;
    return result;
  }

  Moment._();

  factory Moment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Moment()..mergeFromBuffer(data, registry);
  factory Moment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Moment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Moment',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: Moment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.UserSummary>(2, _omitFieldNames ? '' : 'author',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<MomentDay>(3, _omitFieldNames ? '' : 'day',
        subBuilder: MomentDay.$_createMessage)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'postedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'lateSeconds')
    ..aI(6, _omitFieldNames ? '' : 'retakes')
    ..aOM<$1.Image>(7, _omitFieldNames ? '' : 'back',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<$1.Image>(8, _omitFieldNames ? '' : 'front',
        subBuilder: $1.Image.$_createMessage)
    ..aOS(9, _omitFieldNames ? '' : 'caption')
    ..aOM<$1.LatLng>(10, _omitFieldNames ? '' : 'location',
        subBuilder: $1.LatLng.$_createMessage)
    ..aOB(11, _omitFieldNames ? '' : 'locked')
    ..aI(12, _omitFieldNames ? '' : 'reactionCount')
    ..pPM<MomentReaction>(13, _omitFieldNames ? '' : 'reactions',
        subBuilder: MomentReaction.$_createMessage)
    ..aOM<MomentReaction>(14, _omitFieldNames ? '' : 'myReaction',
        subBuilder: MomentReaction.$_createMessage)
    ..aOB(15, _omitFieldNames ? '' : 'mine')
    ..aE<MomentAudience>(16, _omitFieldNames ? '' : 'audience',
        enumValues: MomentAudience.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Moment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Moment copyWith(void Function(Moment) updates) =>
      super.copyWith((message) => updates(message as Moment)) as Moment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Moment() / Moment.new instead')
  static Moment create() => Moment._();
  static $pb.GeneratedMessage $_createMessage() => Moment._();
  @$core.override
  Moment createEmptyInstance() => Moment._();
  @$core.pragma('dart2js:noInline')
  static Moment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Moment>(Moment.$_createMessage);
  static Moment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.UserSummary get author => $_getN(1);
  @$pb.TagNumber(2)
  set author($1.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAuthor() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuthor() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.UserSummary ensureAuthor() => $_ensure(1);

  /// The day it belongs to (the owner's day when they posted it).
  @$pb.TagNumber(3)
  MomentDay get day => $_getN(2);
  @$pb.TagNumber(3)
  set day(MomentDay value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDay() => $_has(2);
  @$pb.TagNumber(3)
  void clearDay() => $_clearField(3);
  @$pb.TagNumber(3)
  MomentDay ensureDay() => $_ensure(2);

  @$pb.TagNumber(4)
  $0.Timestamp get postedAt => $_getN(3);
  @$pb.TagNumber(4)
  set postedAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPostedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearPostedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensurePostedAt() => $_ensure(3);

  /// 0 on time; otherwise how long after the window it was posted.
  @$pb.TagNumber(5)
  $fixnum.Int64 get lateSeconds => $_getI64(4);
  @$pb.TagNumber(5)
  set lateSeconds($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLateSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearLateSeconds() => $_clearField(5);

  /// How many times the owner retook it before posting (counted by their app).
  @$pb.TagNumber(6)
  $core.int get retakes => $_getIZ(5);
  @$pb.TagNumber(6)
  set retakes($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRetakes() => $_has(5);
  @$pb.TagNumber(6)
  void clearRetakes() => $_clearField(6);

  /// The back camera (the big picture) and the front camera (the inset).
  /// When `locked`: only width, height, thumbhash and dominant colour.
  @$pb.TagNumber(7)
  $1.Image get back => $_getN(6);
  @$pb.TagNumber(7)
  set back($1.Image value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasBack() => $_has(6);
  @$pb.TagNumber(7)
  void clearBack() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Image ensureBack() => $_ensure(6);

  @$pb.TagNumber(8)
  $1.Image get front => $_getN(7);
  @$pb.TagNumber(8)
  set front($1.Image value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasFront() => $_has(7);
  @$pb.TagNumber(8)
  void clearFront() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Image ensureFront() => $_ensure(7);

  /// Empty when locked.
  @$pb.TagNumber(9)
  $core.String get caption => $_getSZ(8);
  @$pb.TagNumber(9)
  set caption($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCaption() => $_has(8);
  @$pb.TagNumber(9)
  void clearCaption() => $_clearField(9);

  /// Where it was taken, only for viewers who see the owner's precise
  /// location right now (and never while locked).
  @$pb.TagNumber(10)
  $1.LatLng get location => $_getN(9);
  @$pb.TagNumber(10)
  set location($1.LatLng value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLocation() => $_has(9);
  @$pb.TagNumber(10)
  void clearLocation() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.LatLng ensureLocation() => $_ensure(9);

  /// The caller has not posted their own moment of their day yet.
  @$pb.TagNumber(11)
  $core.bool get locked => $_getBF(10);
  @$pb.TagNumber(11)
  set locked($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasLocked() => $_has(10);
  @$pb.TagNumber(11)
  void clearLocked() => $_clearField(11);

  /// Reactions the caller may see (0 while locked).
  @$pb.TagNumber(12)
  $core.int get reactionCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set reactionCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasReactionCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearReactionCount() => $_clearField(12);

  /// The first few of them, newest first (none while locked).
  @$pb.TagNumber(13)
  $pb.PbList<MomentReaction> get reactions => $_getList(12);

  /// The caller's own reaction.
  @$pb.TagNumber(14)
  MomentReaction get myReaction => $_getN(13);
  @$pb.TagNumber(14)
  set myReaction(MomentReaction value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasMyReaction() => $_has(13);
  @$pb.TagNumber(14)
  void clearMyReaction() => $_clearField(14);
  @$pb.TagNumber(14)
  MomentReaction ensureMyReaction() => $_ensure(13);

  @$pb.TagNumber(15)
  $core.bool get mine => $_getBF(14);
  @$pb.TagNumber(15)
  set mine($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasMine() => $_has(14);
  @$pb.TagNumber(15)
  void clearMine() => $_clearField(15);

  /// Only on the owner's own moments.
  @$pb.TagNumber(16)
  MomentAudience get audience => $_getN(15);
  @$pb.TagNumber(16)
  set audience(MomentAudience value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasAudience() => $_has(15);
  @$pb.TagNumber(16)
  void clearAudience() => $_clearField(16);
}

enum MomentReaction_Reaction { realmoji, stamp, notSet }

class MomentReaction extends $pb.GeneratedMessage {
  factory MomentReaction({
    $core.String? id,
    $1.UserSummary? user,
    Realmoji? realmoji,
    $1.StampRef? stamp,
    $0.Timestamp? createdAt,
  }) {
    final result = MomentReaction._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (realmoji != null) result.realmoji = realmoji;
    if (stamp != null) result.stamp = stamp;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  MomentReaction._();

  factory MomentReaction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentReaction()..mergeFromBuffer(data, registry);
  factory MomentReaction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentReaction()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, MomentReaction_Reaction>
      _MomentReaction_ReactionByTag = {
    3: MomentReaction_Reaction.realmoji,
    4: MomentReaction_Reaction.stamp,
    0: MomentReaction_Reaction.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MomentReaction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: MomentReaction.$_createMessage)
    ..oo(0, [3, 4])
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<Realmoji>(3, _omitFieldNames ? '' : 'realmoji',
        subBuilder: Realmoji.$_createMessage)
    ..aOM<$1.StampRef>(4, _omitFieldNames ? '' : 'stamp',
        subBuilder: $1.StampRef.$_createMessage)
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentReaction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentReaction copyWith(void Function(MomentReaction) updates) =>
      super.copyWith((message) => updates(message as MomentReaction))
          as MomentReaction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MomentReaction() / MomentReaction.new instead')
  static MomentReaction create() => MomentReaction._();
  static $pb.GeneratedMessage $_createMessage() => MomentReaction._();
  @$core.override
  MomentReaction createEmptyInstance() => MomentReaction._();
  @$core.pragma('dart2js:noInline')
  static MomentReaction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MomentReaction>(
          MomentReaction.$_createMessage);
  static MomentReaction? _defaultInstance;

  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  MomentReaction_Reaction whichReaction() =>
      _MomentReaction_ReactionByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearReaction() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($1.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  Realmoji get realmoji => $_getN(2);
  @$pb.TagNumber(3)
  set realmoji(Realmoji value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRealmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearRealmoji() => $_clearField(3);
  @$pb.TagNumber(3)
  Realmoji ensureRealmoji() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.StampRef get stamp => $_getN(3);
  @$pb.TagNumber(4)
  set stamp($1.StampRef value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStamp() => $_has(3);
  @$pb.TagNumber(4)
  void clearStamp() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.StampRef ensureStamp() => $_ensure(3);

  @$pb.TagNumber(5)
  $0.Timestamp get createdAt => $_getN(4);
  @$pb.TagNumber(5)
  set createdAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureCreatedAt() => $_ensure(4);
}

class Realmoji extends $pb.GeneratedMessage {
  factory Realmoji({
    RealmojiEmoji? emoji,
    $1.Image? image,
  }) {
    final result = Realmoji._();
    if (emoji != null) result.emoji = emoji;
    if (image != null) result.image = image;
    return result;
  }

  Realmoji._();

  factory Realmoji.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Realmoji()..mergeFromBuffer(data, registry);
  factory Realmoji.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Realmoji()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Realmoji',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: Realmoji.$_createMessage)
    ..aE<RealmojiEmoji>(1, _omitFieldNames ? '' : 'emoji',
        enumValues: RealmojiEmoji.values)
    ..aOM<$1.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $1.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Realmoji clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Realmoji copyWith(void Function(Realmoji) updates) =>
      super.copyWith((message) => updates(message as Realmoji)) as Realmoji;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Realmoji() / Realmoji.new instead')
  static Realmoji create() => Realmoji._();
  static $pb.GeneratedMessage $_createMessage() => Realmoji._();
  @$core.override
  Realmoji createEmptyInstance() => Realmoji._();
  @$core.pragma('dart2js:noInline')
  static Realmoji getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Realmoji>(Realmoji.$_createMessage);
  static Realmoji? _defaultInstance;

  @$pb.TagNumber(1)
  RealmojiEmoji get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(RealmojiEmoji value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Image get image => $_getN(1);
  @$pb.TagNumber(2)
  set image($1.Image value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasImage() => $_has(1);
  @$pb.TagNumber(2)
  void clearImage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Image ensureImage() => $_ensure(1);
}

class MomentSettings extends $pb.GeneratedMessage {
  factory MomentSettings({
    $core.bool? shareLocation,
    MomentAudience? audience,
    $core.bool? prompts,
  }) {
    final result = MomentSettings._();
    if (shareLocation != null) result.shareLocation = shareLocation;
    if (audience != null) result.audience = audience;
    if (prompts != null) result.prompts = prompts;
    return result;
  }

  MomentSettings._();

  factory MomentSettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentSettings()..mergeFromBuffer(data, registry);
  factory MomentSettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentSettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MomentSettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: MomentSettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'shareLocation')
    ..aE<MomentAudience>(2, _omitFieldNames ? '' : 'audience',
        enumValues: MomentAudience.values)
    ..aOB(3, _omitFieldNames ? '' : 'prompts')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentSettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentSettings copyWith(void Function(MomentSettings) updates) =>
      super.copyWith((message) => updates(message as MomentSettings))
          as MomentSettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MomentSettings() / MomentSettings.new instead')
  static MomentSettings create() => MomentSettings._();
  static $pb.GeneratedMessage $_createMessage() => MomentSettings._();
  @$core.override
  MomentSettings createEmptyInstance() => MomentSettings._();
  @$core.pragma('dart2js:noInline')
  static MomentSettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MomentSettings>(
          MomentSettings.$_createMessage);
  static MomentSettings? _defaultInstance;

  /// Whether new moments carry the location by default (the camera's
  /// switch starts there). Off for accounts that started as minors.
  @$pb.TagNumber(1)
  $core.bool get shareLocation => $_getBF(0);
  @$pb.TagNumber(1)
  set shareLocation($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareLocation() => $_clearField(1);

  @$pb.TagNumber(2)
  MomentAudience get audience => $_getN(1);
  @$pb.TagNumber(2)
  set audience(MomentAudience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAudience() => $_has(1);
  @$pb.TagNumber(2)
  void clearAudience() => $_clearField(2);

  /// Whether the daily prompt is sent to this account.
  @$pb.TagNumber(3)
  $core.bool get prompts => $_getBF(2);
  @$pb.TagNumber(3)
  set prompts($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPrompts() => $_has(2);
  @$pb.TagNumber(3)
  void clearPrompts() => $_clearField(3);
}

class GetTodayRequest extends $pb.GeneratedMessage {
  factory GetTodayRequest() => GetTodayRequest._();

  GetTodayRequest._();

  factory GetTodayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTodayRequest()..mergeFromBuffer(data, registry);
  factory GetTodayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTodayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTodayRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetTodayRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTodayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTodayRequest copyWith(void Function(GetTodayRequest) updates) =>
      super.copyWith((message) => updates(message as GetTodayRequest))
          as GetTodayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTodayRequest() / GetTodayRequest.new instead')
  static GetTodayRequest create() => GetTodayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetTodayRequest._();
  @$core.override
  GetTodayRequest createEmptyInstance() => GetTodayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetTodayRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTodayRequest>(
          GetTodayRequest.$_createMessage);
  static GetTodayRequest? _defaultInstance;
}

class GetTodayResponse extends $pb.GeneratedMessage {
  factory GetTodayResponse({
    MomentDay? day,
    Moment? mine,
    $core.bool? posted,
    $core.bool? unlocked,
    MomentSettings? settings,
  }) {
    final result = GetTodayResponse._();
    if (day != null) result.day = day;
    if (mine != null) result.mine = mine;
    if (posted != null) result.posted = posted;
    if (unlocked != null) result.unlocked = unlocked;
    if (settings != null) result.settings = settings;
    return result;
  }

  GetTodayResponse._();

  factory GetTodayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTodayResponse()..mergeFromBuffer(data, registry);
  factory GetTodayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTodayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTodayResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetTodayResponse.$_createMessage)
    ..aOM<MomentDay>(1, _omitFieldNames ? '' : 'day',
        subBuilder: MomentDay.$_createMessage)
    ..aOM<Moment>(2, _omitFieldNames ? '' : 'mine',
        subBuilder: Moment.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'posted')
    ..aOB(4, _omitFieldNames ? '' : 'unlocked')
    ..aOM<MomentSettings>(5, _omitFieldNames ? '' : 'settings',
        subBuilder: MomentSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTodayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTodayResponse copyWith(void Function(GetTodayResponse) updates) =>
      super.copyWith((message) => updates(message as GetTodayResponse))
          as GetTodayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTodayResponse() / GetTodayResponse.new instead')
  static GetTodayResponse create() => GetTodayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetTodayResponse._();
  @$core.override
  GetTodayResponse createEmptyInstance() => GetTodayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetTodayResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTodayResponse>(
          GetTodayResponse.$_createMessage);
  static GetTodayResponse? _defaultInstance;

  /// The caller's day; unset before any prompt reached them.
  @$pb.TagNumber(1)
  MomentDay get day => $_getN(0);
  @$pb.TagNumber(1)
  set day(MomentDay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDay() => $_has(0);
  @$pb.TagNumber(1)
  void clearDay() => $_clearField(1);
  @$pb.TagNumber(1)
  MomentDay ensureDay() => $_ensure(0);

  /// The caller's moment of that day (unset if none, or deleted).
  @$pb.TagNumber(2)
  Moment get mine => $_getN(1);
  @$pb.TagNumber(2)
  set mine(Moment value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMine() => $_has(1);
  @$pb.TagNumber(2)
  void clearMine() => $_clearField(2);
  @$pb.TagNumber(2)
  Moment ensureMine() => $_ensure(1);

  /// A moment of that day was posted (also when deleted since): no other.
  @$pb.TagNumber(3)
  $core.bool get posted => $_getBF(2);
  @$pb.TagNumber(3)
  set posted($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPosted() => $_has(2);
  @$pb.TagNumber(3)
  void clearPosted() => $_clearField(3);

  /// Friends' moments are unlocked for the caller.
  @$pb.TagNumber(4)
  $core.bool get unlocked => $_getBF(3);
  @$pb.TagNumber(4)
  set unlocked($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUnlocked() => $_has(3);
  @$pb.TagNumber(4)
  void clearUnlocked() => $_clearField(4);

  @$pb.TagNumber(5)
  MomentSettings get settings => $_getN(4);
  @$pb.TagNumber(5)
  set settings(MomentSettings value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSettings() => $_has(4);
  @$pb.TagNumber(5)
  void clearSettings() => $_clearField(5);
  @$pb.TagNumber(5)
  MomentSettings ensureSettings() => $_ensure(4);
}

class PostMomentRequest extends $pb.GeneratedMessage {
  factory PostMomentRequest({
    $core.String? backAssetId,
    $core.String? frontAssetId,
    $core.String? caption,
    $1.LatLng? location,
    $core.int? retakes,
    MomentAudience? audience,
  }) {
    final result = PostMomentRequest._();
    if (backAssetId != null) result.backAssetId = backAssetId;
    if (frontAssetId != null) result.frontAssetId = frontAssetId;
    if (caption != null) result.caption = caption;
    if (location != null) result.location = location;
    if (retakes != null) result.retakes = retakes;
    if (audience != null) result.audience = audience;
    return result;
  }

  PostMomentRequest._();

  factory PostMomentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostMomentRequest()..mergeFromBuffer(data, registry);
  factory PostMomentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostMomentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PostMomentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: PostMomentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'backAssetId')
    ..aOS(2, _omitFieldNames ? '' : 'frontAssetId')
    ..aOS(3, _omitFieldNames ? '' : 'caption')
    ..aOM<$1.LatLng>(4, _omitFieldNames ? '' : 'location',
        subBuilder: $1.LatLng.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'retakes')
    ..aE<MomentAudience>(6, _omitFieldNames ? '' : 'audience',
        enumValues: MomentAudience.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostMomentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostMomentRequest copyWith(void Function(PostMomentRequest) updates) =>
      super.copyWith((message) => updates(message as PostMomentRequest))
          as PostMomentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PostMomentRequest() / PostMomentRequest.new instead')
  static PostMomentRequest create() => PostMomentRequest._();
  static $pb.GeneratedMessage $_createMessage() => PostMomentRequest._();
  @$core.override
  PostMomentRequest createEmptyInstance() => PostMomentRequest._();
  @$core.pragma('dart2js:noInline')
  static PostMomentRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PostMomentRequest>(
          PostMomentRequest.$_createMessage);
  static PostMomentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get backAssetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set backAssetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBackAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBackAssetId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get frontAssetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set frontAssetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFrontAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearFrontAssetId() => $_clearField(2);

  /// ≤ 100 characters, one line.
  @$pb.TagNumber(3)
  $core.String get caption => $_getSZ(2);
  @$pb.TagNumber(3)
  set caption($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCaption() => $_has(2);
  @$pb.TagNumber(3)
  void clearCaption() => $_clearField(3);

  /// Where it was taken; leave unset to post without.
  @$pb.TagNumber(4)
  $1.LatLng get location => $_getN(3);
  @$pb.TagNumber(4)
  set location($1.LatLng value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLocation() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocation() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.LatLng ensureLocation() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.int get retakes => $_getIZ(4);
  @$pb.TagNumber(5)
  set retakes($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRetakes() => $_has(4);
  @$pb.TagNumber(5)
  void clearRetakes() => $_clearField(5);

  /// Unset: the caller's settings.
  @$pb.TagNumber(6)
  MomentAudience get audience => $_getN(5);
  @$pb.TagNumber(6)
  set audience(MomentAudience value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasAudience() => $_has(5);
  @$pb.TagNumber(6)
  void clearAudience() => $_clearField(6);
}

class PostMomentResponse extends $pb.GeneratedMessage {
  factory PostMomentResponse({
    Moment? moment,
  }) {
    final result = PostMomentResponse._();
    if (moment != null) result.moment = moment;
    return result;
  }

  PostMomentResponse._();

  factory PostMomentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostMomentResponse()..mergeFromBuffer(data, registry);
  factory PostMomentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostMomentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PostMomentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: PostMomentResponse.$_createMessage)
    ..aOM<Moment>(1, _omitFieldNames ? '' : 'moment',
        subBuilder: Moment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostMomentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostMomentResponse copyWith(void Function(PostMomentResponse) updates) =>
      super.copyWith((message) => updates(message as PostMomentResponse))
          as PostMomentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PostMomentResponse() / PostMomentResponse.new instead')
  static PostMomentResponse create() => PostMomentResponse._();
  static $pb.GeneratedMessage $_createMessage() => PostMomentResponse._();
  @$core.override
  PostMomentResponse createEmptyInstance() => PostMomentResponse._();
  @$core.pragma('dart2js:noInline')
  static PostMomentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PostMomentResponse>(
          PostMomentResponse.$_createMessage);
  static PostMomentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Moment get moment => $_getN(0);
  @$pb.TagNumber(1)
  set moment(Moment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMoment() => $_has(0);
  @$pb.TagNumber(1)
  void clearMoment() => $_clearField(1);
  @$pb.TagNumber(1)
  Moment ensureMoment() => $_ensure(0);
}

class DeleteMomentRequest extends $pb.GeneratedMessage {
  factory DeleteMomentRequest({
    $core.String? momentId,
  }) {
    final result = DeleteMomentRequest._();
    if (momentId != null) result.momentId = momentId;
    return result;
  }

  DeleteMomentRequest._();

  factory DeleteMomentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMomentRequest()..mergeFromBuffer(data, registry);
  factory DeleteMomentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMomentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMomentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: DeleteMomentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMomentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMomentRequest copyWith(void Function(DeleteMomentRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteMomentRequest))
          as DeleteMomentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteMomentRequest() / DeleteMomentRequest.new instead')
  static DeleteMomentRequest create() => DeleteMomentRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMomentRequest._();
  @$core.override
  DeleteMomentRequest createEmptyInstance() => DeleteMomentRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteMomentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMomentRequest>(
          DeleteMomentRequest.$_createMessage);
  static DeleteMomentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);
}

class DeleteMomentResponse extends $pb.GeneratedMessage {
  factory DeleteMomentResponse() => DeleteMomentResponse._();

  DeleteMomentResponse._();

  factory DeleteMomentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMomentResponse()..mergeFromBuffer(data, registry);
  factory DeleteMomentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMomentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMomentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: DeleteMomentResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMomentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMomentResponse copyWith(void Function(DeleteMomentResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteMomentResponse))
          as DeleteMomentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteMomentResponse() / DeleteMomentResponse.new instead')
  static DeleteMomentResponse create() => DeleteMomentResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMomentResponse._();
  @$core.override
  DeleteMomentResponse createEmptyInstance() => DeleteMomentResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteMomentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMomentResponse>(
          DeleteMomentResponse.$_createMessage);
  static DeleteMomentResponse? _defaultInstance;
}

class GetMomentRequest extends $pb.GeneratedMessage {
  factory GetMomentRequest({
    $core.String? momentId,
  }) {
    final result = GetMomentRequest._();
    if (momentId != null) result.momentId = momentId;
    return result;
  }

  GetMomentRequest._();

  factory GetMomentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentRequest()..mergeFromBuffer(data, registry);
  factory GetMomentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMomentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetMomentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentRequest copyWith(void Function(GetMomentRequest) updates) =>
      super.copyWith((message) => updates(message as GetMomentRequest))
          as GetMomentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMomentRequest() / GetMomentRequest.new instead')
  static GetMomentRequest create() => GetMomentRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMomentRequest._();
  @$core.override
  GetMomentRequest createEmptyInstance() => GetMomentRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMomentRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMomentRequest>(
          GetMomentRequest.$_createMessage);
  static GetMomentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);
}

class GetMomentResponse extends $pb.GeneratedMessage {
  factory GetMomentResponse({
    Moment? moment,
  }) {
    final result = GetMomentResponse._();
    if (moment != null) result.moment = moment;
    return result;
  }

  GetMomentResponse._();

  factory GetMomentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentResponse()..mergeFromBuffer(data, registry);
  factory GetMomentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMomentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetMomentResponse.$_createMessage)
    ..aOM<Moment>(1, _omitFieldNames ? '' : 'moment',
        subBuilder: Moment.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentResponse copyWith(void Function(GetMomentResponse) updates) =>
      super.copyWith((message) => updates(message as GetMomentResponse))
          as GetMomentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMomentResponse() / GetMomentResponse.new instead')
  static GetMomentResponse create() => GetMomentResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMomentResponse._();
  @$core.override
  GetMomentResponse createEmptyInstance() => GetMomentResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMomentResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMomentResponse>(
          GetMomentResponse.$_createMessage);
  static GetMomentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Moment get moment => $_getN(0);
  @$pb.TagNumber(1)
  set moment(Moment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMoment() => $_has(0);
  @$pb.TagNumber(1)
  void clearMoment() => $_clearField(1);
  @$pb.TagNumber(1)
  Moment ensureMoment() => $_ensure(0);
}

class ListFriendMomentsRequest extends $pb.GeneratedMessage {
  factory ListFriendMomentsRequest({
    $1.PageRequest? page,
  }) {
    final result = ListFriendMomentsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFriendMomentsRequest._();

  factory ListFriendMomentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendMomentsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendMomentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendMomentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendMomentsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListFriendMomentsRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendMomentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendMomentsRequest copyWith(
          void Function(ListFriendMomentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendMomentsRequest))
          as ListFriendMomentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendMomentsRequest() / ListFriendMomentsRequest.new instead')
  static ListFriendMomentsRequest create() => ListFriendMomentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFriendMomentsRequest._();
  @$core.override
  ListFriendMomentsRequest createEmptyInstance() =>
      ListFriendMomentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendMomentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendMomentsRequest>(
          ListFriendMomentsRequest.$_createMessage);
  static ListFriendMomentsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($1.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.PageRequest ensurePage() => $_ensure(0);
}

class ListFriendMomentsResponse extends $pb.GeneratedMessage {
  factory ListFriendMomentsResponse({
    $core.Iterable<Moment>? moments,
    $1.PageInfo? page,
    $core.bool? unlocked,
  }) {
    final result = ListFriendMomentsResponse._();
    if (moments != null) result.moments.addAll(moments);
    if (page != null) result.page = page;
    if (unlocked != null) result.unlocked = unlocked;
    return result;
  }

  ListFriendMomentsResponse._();

  factory ListFriendMomentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendMomentsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendMomentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendMomentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendMomentsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListFriendMomentsResponse.$_createMessage)
    ..pPM<Moment>(1, _omitFieldNames ? '' : 'moments',
        subBuilder: Moment.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'unlocked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendMomentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendMomentsResponse copyWith(
          void Function(ListFriendMomentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFriendMomentsResponse))
          as ListFriendMomentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendMomentsResponse() / ListFriendMomentsResponse.new instead')
  static ListFriendMomentsResponse create() => ListFriendMomentsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendMomentsResponse._();
  @$core.override
  ListFriendMomentsResponse createEmptyInstance() =>
      ListFriendMomentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendMomentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendMomentsResponse>(
          ListFriendMomentsResponse.$_createMessage);
  static ListFriendMomentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Moment> get moments => $_getList(0);

  @$pb.TagNumber(2)
  $1.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageInfo ensurePage() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.bool get unlocked => $_getBF(2);
  @$pb.TagNumber(3)
  set unlocked($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnlocked() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnlocked() => $_clearField(3);
}

class ListMapMomentsRequest extends $pb.GeneratedMessage {
  factory ListMapMomentsRequest() => ListMapMomentsRequest._();

  ListMapMomentsRequest._();

  factory ListMapMomentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapMomentsRequest()..mergeFromBuffer(data, registry);
  factory ListMapMomentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapMomentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMapMomentsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListMapMomentsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapMomentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapMomentsRequest copyWith(
          void Function(ListMapMomentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMapMomentsRequest))
          as ListMapMomentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMapMomentsRequest() / ListMapMomentsRequest.new instead')
  static ListMapMomentsRequest create() => ListMapMomentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMapMomentsRequest._();
  @$core.override
  ListMapMomentsRequest createEmptyInstance() => ListMapMomentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMapMomentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMapMomentsRequest>(
          ListMapMomentsRequest.$_createMessage);
  static ListMapMomentsRequest? _defaultInstance;
}

class ListMapMomentsResponse extends $pb.GeneratedMessage {
  factory ListMapMomentsResponse({
    $core.Iterable<Moment>? moments,
    $core.bool? unlocked,
  }) {
    final result = ListMapMomentsResponse._();
    if (moments != null) result.moments.addAll(moments);
    if (unlocked != null) result.unlocked = unlocked;
    return result;
  }

  ListMapMomentsResponse._();

  factory ListMapMomentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapMomentsResponse()..mergeFromBuffer(data, registry);
  factory ListMapMomentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMapMomentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMapMomentsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListMapMomentsResponse.$_createMessage)
    ..pPM<Moment>(1, _omitFieldNames ? '' : 'moments',
        subBuilder: Moment.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'unlocked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapMomentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMapMomentsResponse copyWith(
          void Function(ListMapMomentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMapMomentsResponse))
          as ListMapMomentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMapMomentsResponse() / ListMapMomentsResponse.new instead')
  static ListMapMomentsResponse create() => ListMapMomentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMapMomentsResponse._();
  @$core.override
  ListMapMomentsResponse createEmptyInstance() => ListMapMomentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMapMomentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMapMomentsResponse>(
          ListMapMomentsResponse.$_createMessage);
  static ListMapMomentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Moment> get moments => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get unlocked => $_getBF(1);
  @$pb.TagNumber(2)
  set unlocked($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnlocked() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnlocked() => $_clearField(2);
}

class GetCalendarRequest extends $pb.GeneratedMessage {
  factory GetCalendarRequest({
    $core.int? year,
    $core.int? month,
  }) {
    final result = GetCalendarRequest._();
    if (year != null) result.year = year;
    if (month != null) result.month = month;
    return result;
  }

  GetCalendarRequest._();

  factory GetCalendarRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarRequest()..mergeFromBuffer(data, registry);
  factory GetCalendarRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCalendarRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetCalendarRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'year')
    ..aI(2, _omitFieldNames ? '' : 'month')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarRequest copyWith(void Function(GetCalendarRequest) updates) =>
      super.copyWith((message) => updates(message as GetCalendarRequest))
          as GetCalendarRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCalendarRequest() / GetCalendarRequest.new instead')
  static GetCalendarRequest create() => GetCalendarRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCalendarRequest._();
  @$core.override
  GetCalendarRequest createEmptyInstance() => GetCalendarRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCalendarRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCalendarRequest>(
          GetCalendarRequest.$_createMessage);
  static GetCalendarRequest? _defaultInstance;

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

class CalendarDay extends $pb.GeneratedMessage {
  factory CalendarDay({
    $core.String? date,
    $core.String? momentId,
    $1.Image? back,
    $fixnum.Int64? lateSeconds,
  }) {
    final result = CalendarDay._();
    if (date != null) result.date = date;
    if (momentId != null) result.momentId = momentId;
    if (back != null) result.back = back;
    if (lateSeconds != null) result.lateSeconds = lateSeconds;
    return result;
  }

  CalendarDay._();

  factory CalendarDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarDay()..mergeFromBuffer(data, registry);
  factory CalendarDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CalendarDay',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: CalendarDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOS(2, _omitFieldNames ? '' : 'momentId')
    ..aOM<$1.Image>(3, _omitFieldNames ? '' : 'back',
        subBuilder: $1.Image.$_createMessage)
    ..aInt64(4, _omitFieldNames ? '' : 'lateSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarDay copyWith(void Function(CalendarDay) updates) =>
      super.copyWith((message) => updates(message as CalendarDay))
          as CalendarDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CalendarDay() / CalendarDay.new instead')
  static CalendarDay create() => CalendarDay._();
  static $pb.GeneratedMessage $_createMessage() => CalendarDay._();
  @$core.override
  CalendarDay createEmptyInstance() => CalendarDay._();
  @$core.pragma('dart2js:noInline')
  static CalendarDay getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CalendarDay>(
          CalendarDay.$_createMessage);
  static CalendarDay? _defaultInstance;

  /// YYYY-MM-DD, the date of the day's prompt in its region.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get momentId => $_getSZ(1);
  @$pb.TagNumber(2)
  set momentId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMomentId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMomentId() => $_clearField(2);

  /// The back picture, for the grid.
  @$pb.TagNumber(3)
  $1.Image get back => $_getN(2);
  @$pb.TagNumber(3)
  set back($1.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBack() => $_has(2);
  @$pb.TagNumber(3)
  void clearBack() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Image ensureBack() => $_ensure(2);

  @$pb.TagNumber(4)
  $fixnum.Int64 get lateSeconds => $_getI64(3);
  @$pb.TagNumber(4)
  set lateSeconds($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLateSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearLateSeconds() => $_clearField(4);
}

class GetCalendarResponse extends $pb.GeneratedMessage {
  factory GetCalendarResponse({
    $core.Iterable<CalendarDay>? days,
    $core.int? postedCount,
    $core.int? onTimeCount,
  }) {
    final result = GetCalendarResponse._();
    if (days != null) result.days.addAll(days);
    if (postedCount != null) result.postedCount = postedCount;
    if (onTimeCount != null) result.onTimeCount = onTimeCount;
    return result;
  }

  GetCalendarResponse._();

  factory GetCalendarResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarResponse()..mergeFromBuffer(data, registry);
  factory GetCalendarResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCalendarResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCalendarResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetCalendarResponse.$_createMessage)
    ..pPM<CalendarDay>(1, _omitFieldNames ? '' : 'days',
        subBuilder: CalendarDay.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'postedCount')
    ..aI(3, _omitFieldNames ? '' : 'onTimeCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCalendarResponse copyWith(void Function(GetCalendarResponse) updates) =>
      super.copyWith((message) => updates(message as GetCalendarResponse))
          as GetCalendarResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetCalendarResponse() / GetCalendarResponse.new instead')
  static GetCalendarResponse create() => GetCalendarResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCalendarResponse._();
  @$core.override
  GetCalendarResponse createEmptyInstance() => GetCalendarResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCalendarResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCalendarResponse>(
          GetCalendarResponse.$_createMessage);
  static GetCalendarResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CalendarDay> get days => $_getList(0);

  /// Moments posted that month, and how many of them on time.
  @$pb.TagNumber(2)
  $core.int get postedCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set postedCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPostedCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPostedCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get onTimeCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set onTimeCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOnTimeCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearOnTimeCount() => $_clearField(3);
}

class GetMomentSettingsRequest extends $pb.GeneratedMessage {
  factory GetMomentSettingsRequest() => GetMomentSettingsRequest._();

  GetMomentSettingsRequest._();

  factory GetMomentSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetMomentSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMomentSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetMomentSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentSettingsRequest copyWith(
          void Function(GetMomentSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetMomentSettingsRequest))
          as GetMomentSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMomentSettingsRequest() / GetMomentSettingsRequest.new instead')
  static GetMomentSettingsRequest create() => GetMomentSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMomentSettingsRequest._();
  @$core.override
  GetMomentSettingsRequest createEmptyInstance() =>
      GetMomentSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMomentSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMomentSettingsRequest>(
          GetMomentSettingsRequest.$_createMessage);
  static GetMomentSettingsRequest? _defaultInstance;
}

class GetMomentSettingsResponse extends $pb.GeneratedMessage {
  factory GetMomentSettingsResponse({
    MomentSettings? settings,
  }) {
    final result = GetMomentSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetMomentSettingsResponse._();

  factory GetMomentSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetMomentSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMomentSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMomentSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: GetMomentSettingsResponse.$_createMessage)
    ..aOM<MomentSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: MomentSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMomentSettingsResponse copyWith(
          void Function(GetMomentSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetMomentSettingsResponse))
          as GetMomentSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMomentSettingsResponse() / GetMomentSettingsResponse.new instead')
  static GetMomentSettingsResponse create() => GetMomentSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetMomentSettingsResponse._();
  @$core.override
  GetMomentSettingsResponse createEmptyInstance() =>
      GetMomentSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMomentSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMomentSettingsResponse>(
          GetMomentSettingsResponse.$_createMessage);
  static GetMomentSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MomentSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(MomentSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  MomentSettings ensureSettings() => $_ensure(0);
}

class UpdateMomentSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateMomentSettingsRequest({
    $core.bool? shareLocation,
    MomentAudience? audience,
    $core.bool? prompts,
  }) {
    final result = UpdateMomentSettingsRequest._();
    if (shareLocation != null) result.shareLocation = shareLocation;
    if (audience != null) result.audience = audience;
    if (prompts != null) result.prompts = prompts;
    return result;
  }

  UpdateMomentSettingsRequest._();

  factory UpdateMomentSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMomentSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateMomentSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMomentSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMomentSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: UpdateMomentSettingsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'shareLocation')
    ..aE<MomentAudience>(2, _omitFieldNames ? '' : 'audience',
        enumValues: MomentAudience.values)
    ..aOB(3, _omitFieldNames ? '' : 'prompts')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMomentSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMomentSettingsRequest copyWith(
          void Function(UpdateMomentSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateMomentSettingsRequest))
          as UpdateMomentSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMomentSettingsRequest() / UpdateMomentSettingsRequest.new instead')
  static UpdateMomentSettingsRequest create() =>
      UpdateMomentSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateMomentSettingsRequest._();
  @$core.override
  UpdateMomentSettingsRequest createEmptyInstance() =>
      UpdateMomentSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateMomentSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMomentSettingsRequest>(
          UpdateMomentSettingsRequest.$_createMessage);
  static UpdateMomentSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get shareLocation => $_getBF(0);
  @$pb.TagNumber(1)
  set shareLocation($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareLocation() => $_clearField(1);

  @$pb.TagNumber(2)
  MomentAudience get audience => $_getN(1);
  @$pb.TagNumber(2)
  set audience(MomentAudience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAudience() => $_has(1);
  @$pb.TagNumber(2)
  void clearAudience() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get prompts => $_getBF(2);
  @$pb.TagNumber(3)
  set prompts($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPrompts() => $_has(2);
  @$pb.TagNumber(3)
  void clearPrompts() => $_clearField(3);
}

class UpdateMomentSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateMomentSettingsResponse({
    MomentSettings? settings,
  }) {
    final result = UpdateMomentSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateMomentSettingsResponse._();

  factory UpdateMomentSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMomentSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateMomentSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMomentSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMomentSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: UpdateMomentSettingsResponse.$_createMessage)
    ..aOM<MomentSettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: MomentSettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMomentSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMomentSettingsResponse copyWith(
          void Function(UpdateMomentSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateMomentSettingsResponse))
          as UpdateMomentSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMomentSettingsResponse() / UpdateMomentSettingsResponse.new instead')
  static UpdateMomentSettingsResponse create() =>
      UpdateMomentSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateMomentSettingsResponse._();
  @$core.override
  UpdateMomentSettingsResponse createEmptyInstance() =>
      UpdateMomentSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateMomentSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMomentSettingsResponse>(
          UpdateMomentSettingsResponse.$_createMessage);
  static UpdateMomentSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MomentSettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(MomentSettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  MomentSettings ensureSettings() => $_ensure(0);
}

enum ReactRequest_Reaction { realmoji, stampId, notSet }

class ReactRequest extends $pb.GeneratedMessage {
  factory ReactRequest({
    $core.String? momentId,
    RealmojiEmoji? realmoji,
    $core.String? stampId,
    $core.String? assetId,
  }) {
    final result = ReactRequest._();
    if (momentId != null) result.momentId = momentId;
    if (realmoji != null) result.realmoji = realmoji;
    if (stampId != null) result.stampId = stampId;
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  ReactRequest._();

  factory ReactRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactRequest()..mergeFromBuffer(data, registry);
  factory ReactRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ReactRequest_Reaction>
      _ReactRequest_ReactionByTag = {
    2: ReactRequest_Reaction.realmoji,
    3: ReactRequest_Reaction.stampId,
    0: ReactRequest_Reaction.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ReactRequest.$_createMessage)
    ..oo(0, [2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..aE<RealmojiEmoji>(2, _omitFieldNames ? '' : 'realmoji',
        enumValues: RealmojiEmoji.values)
    ..aOS(3, _omitFieldNames ? '' : 'stampId')
    ..aOS(4, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactRequest copyWith(void Function(ReactRequest) updates) =>
      super.copyWith((message) => updates(message as ReactRequest))
          as ReactRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactRequest() / ReactRequest.new instead')
  static ReactRequest create() => ReactRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReactRequest._();
  @$core.override
  ReactRequest createEmptyInstance() => ReactRequest._();
  @$core.pragma('dart2js:noInline')
  static ReactRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactRequest>(
          ReactRequest.$_createMessage);
  static ReactRequest? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  ReactRequest_Reaction whichReaction() =>
      _ReactRequest_ReactionByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearReaction() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);

  @$pb.TagNumber(2)
  RealmojiEmoji get realmoji => $_getN(1);
  @$pb.TagNumber(2)
  set realmoji(RealmojiEmoji value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRealmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearRealmoji() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get stampId => $_getSZ(2);
  @$pb.TagNumber(3)
  set stampId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasStampId() => $_has(2);
  @$pb.TagNumber(3)
  void clearStampId() => $_clearField(3);

  /// With REALMOJI_EMOJI_INSTANT: the selfie just taken.
  @$pb.TagNumber(4)
  $core.String get assetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set assetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearAssetId() => $_clearField(4);
}

class ReactResponse extends $pb.GeneratedMessage {
  factory ReactResponse({
    MomentReaction? reaction,
  }) {
    final result = ReactResponse._();
    if (reaction != null) result.reaction = reaction;
    return result;
  }

  ReactResponse._();

  factory ReactResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactResponse()..mergeFromBuffer(data, registry);
  factory ReactResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ReactResponse.$_createMessage)
    ..aOM<MomentReaction>(1, _omitFieldNames ? '' : 'reaction',
        subBuilder: MomentReaction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactResponse copyWith(void Function(ReactResponse) updates) =>
      super.copyWith((message) => updates(message as ReactResponse))
          as ReactResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactResponse() / ReactResponse.new instead')
  static ReactResponse create() => ReactResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReactResponse._();
  @$core.override
  ReactResponse createEmptyInstance() => ReactResponse._();
  @$core.pragma('dart2js:noInline')
  static ReactResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactResponse>(
          ReactResponse.$_createMessage);
  static ReactResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MomentReaction get reaction => $_getN(0);
  @$pb.TagNumber(1)
  set reaction(MomentReaction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReaction() => $_has(0);
  @$pb.TagNumber(1)
  void clearReaction() => $_clearField(1);
  @$pb.TagNumber(1)
  MomentReaction ensureReaction() => $_ensure(0);
}

class RemoveReactionRequest extends $pb.GeneratedMessage {
  factory RemoveReactionRequest({
    $core.String? momentId,
  }) {
    final result = RemoveReactionRequest._();
    if (momentId != null) result.momentId = momentId;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: RemoveReactionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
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
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);
}

class RemoveReactionResponse extends $pb.GeneratedMessage {
  factory RemoveReactionResponse() => RemoveReactionResponse._();

  RemoveReactionResponse._();

  factory RemoveReactionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionResponse()..mergeFromBuffer(data, registry);
  factory RemoveReactionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveReactionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveReactionResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: RemoveReactionResponse.$_createMessage)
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
}

class ListReactionsRequest extends $pb.GeneratedMessage {
  factory ListReactionsRequest({
    $core.String? momentId,
    $1.PageRequest? page,
  }) {
    final result = ListReactionsRequest._();
    if (momentId != null) result.momentId = momentId;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListReactionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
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
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageRequest ensurePage() => $_ensure(1);
}

class ListReactionsResponse extends $pb.GeneratedMessage {
  factory ListReactionsResponse({
    $core.Iterable<MomentReaction>? reactions,
    $1.PageInfo? page,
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListReactionsResponse.$_createMessage)
    ..pPM<MomentReaction>(1, _omitFieldNames ? '' : 'reactions',
        subBuilder: MomentReaction.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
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
  $pb.PbList<MomentReaction> get reactions => $_getList(0);

  @$pb.TagNumber(2)
  $1.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($1.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.PageInfo ensurePage() => $_ensure(1);
}

class ListRealmojisRequest extends $pb.GeneratedMessage {
  factory ListRealmojisRequest() => ListRealmojisRequest._();

  ListRealmojisRequest._();

  factory ListRealmojisRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRealmojisRequest()..mergeFromBuffer(data, registry);
  factory ListRealmojisRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRealmojisRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRealmojisRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListRealmojisRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRealmojisRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRealmojisRequest copyWith(void Function(ListRealmojisRequest) updates) =>
      super.copyWith((message) => updates(message as ListRealmojisRequest))
          as ListRealmojisRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRealmojisRequest() / ListRealmojisRequest.new instead')
  static ListRealmojisRequest create() => ListRealmojisRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRealmojisRequest._();
  @$core.override
  ListRealmojisRequest createEmptyInstance() => ListRealmojisRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRealmojisRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRealmojisRequest>(
          ListRealmojisRequest.$_createMessage);
  static ListRealmojisRequest? _defaultInstance;
}

class ListRealmojisResponse extends $pb.GeneratedMessage {
  factory ListRealmojisResponse({
    $core.Iterable<Realmoji>? realmojis,
  }) {
    final result = ListRealmojisResponse._();
    if (realmojis != null) result.realmojis.addAll(realmojis);
    return result;
  }

  ListRealmojisResponse._();

  factory ListRealmojisResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRealmojisResponse()..mergeFromBuffer(data, registry);
  factory ListRealmojisResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRealmojisResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRealmojisResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListRealmojisResponse.$_createMessage)
    ..pPM<Realmoji>(1, _omitFieldNames ? '' : 'realmojis',
        subBuilder: Realmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRealmojisResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRealmojisResponse copyWith(
          void Function(ListRealmojisResponse) updates) =>
      super.copyWith((message) => updates(message as ListRealmojisResponse))
          as ListRealmojisResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRealmojisResponse() / ListRealmojisResponse.new instead')
  static ListRealmojisResponse create() => ListRealmojisResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListRealmojisResponse._();
  @$core.override
  ListRealmojisResponse createEmptyInstance() => ListRealmojisResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRealmojisResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRealmojisResponse>(
          ListRealmojisResponse.$_createMessage);
  static ListRealmojisResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Realmoji> get realmojis => $_getList(0);
}

class SetRealmojiRequest extends $pb.GeneratedMessage {
  factory SetRealmojiRequest({
    RealmojiEmoji? emoji,
    $core.String? assetId,
  }) {
    final result = SetRealmojiRequest._();
    if (emoji != null) result.emoji = emoji;
    if (assetId != null) result.assetId = assetId;
    return result;
  }

  SetRealmojiRequest._();

  factory SetRealmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRealmojiRequest()..mergeFromBuffer(data, registry);
  factory SetRealmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRealmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetRealmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: SetRealmojiRequest.$_createMessage)
    ..aE<RealmojiEmoji>(1, _omitFieldNames ? '' : 'emoji',
        enumValues: RealmojiEmoji.values)
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRealmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRealmojiRequest copyWith(void Function(SetRealmojiRequest) updates) =>
      super.copyWith((message) => updates(message as SetRealmojiRequest))
          as SetRealmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetRealmojiRequest() / SetRealmojiRequest.new instead')
  static SetRealmojiRequest create() => SetRealmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetRealmojiRequest._();
  @$core.override
  SetRealmojiRequest createEmptyInstance() => SetRealmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static SetRealmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetRealmojiRequest>(
          SetRealmojiRequest.$_createMessage);
  static SetRealmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RealmojiEmoji get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(RealmojiEmoji value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);
}

class SetRealmojiResponse extends $pb.GeneratedMessage {
  factory SetRealmojiResponse({
    Realmoji? realmoji,
  }) {
    final result = SetRealmojiResponse._();
    if (realmoji != null) result.realmoji = realmoji;
    return result;
  }

  SetRealmojiResponse._();

  factory SetRealmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRealmojiResponse()..mergeFromBuffer(data, registry);
  factory SetRealmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetRealmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetRealmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: SetRealmojiResponse.$_createMessage)
    ..aOM<Realmoji>(1, _omitFieldNames ? '' : 'realmoji',
        subBuilder: Realmoji.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRealmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetRealmojiResponse copyWith(void Function(SetRealmojiResponse) updates) =>
      super.copyWith((message) => updates(message as SetRealmojiResponse))
          as SetRealmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetRealmojiResponse() / SetRealmojiResponse.new instead')
  static SetRealmojiResponse create() => SetRealmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetRealmojiResponse._();
  @$core.override
  SetRealmojiResponse createEmptyInstance() => SetRealmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static SetRealmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetRealmojiResponse>(
          SetRealmojiResponse.$_createMessage);
  static SetRealmojiResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Realmoji get realmoji => $_getN(0);
  @$pb.TagNumber(1)
  set realmoji(Realmoji value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRealmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearRealmoji() => $_clearField(1);
  @$pb.TagNumber(1)
  Realmoji ensureRealmoji() => $_ensure(0);
}

class DeleteRealmojiRequest extends $pb.GeneratedMessage {
  factory DeleteRealmojiRequest({
    RealmojiEmoji? emoji,
  }) {
    final result = DeleteRealmojiRequest._();
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  DeleteRealmojiRequest._();

  factory DeleteRealmojiRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRealmojiRequest()..mergeFromBuffer(data, registry);
  factory DeleteRealmojiRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRealmojiRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteRealmojiRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: DeleteRealmojiRequest.$_createMessage)
    ..aE<RealmojiEmoji>(1, _omitFieldNames ? '' : 'emoji',
        enumValues: RealmojiEmoji.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRealmojiRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRealmojiRequest copyWith(
          void Function(DeleteRealmojiRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteRealmojiRequest))
          as DeleteRealmojiRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteRealmojiRequest() / DeleteRealmojiRequest.new instead')
  static DeleteRealmojiRequest create() => DeleteRealmojiRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteRealmojiRequest._();
  @$core.override
  DeleteRealmojiRequest createEmptyInstance() => DeleteRealmojiRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteRealmojiRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteRealmojiRequest>(
          DeleteRealmojiRequest.$_createMessage);
  static DeleteRealmojiRequest? _defaultInstance;

  @$pb.TagNumber(1)
  RealmojiEmoji get emoji => $_getN(0);
  @$pb.TagNumber(1)
  set emoji(RealmojiEmoji value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEmoji() => $_has(0);
  @$pb.TagNumber(1)
  void clearEmoji() => $_clearField(1);
}

class DeleteRealmojiResponse extends $pb.GeneratedMessage {
  factory DeleteRealmojiResponse() => DeleteRealmojiResponse._();

  DeleteRealmojiResponse._();

  factory DeleteRealmojiResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRealmojiResponse()..mergeFromBuffer(data, registry);
  factory DeleteRealmojiResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRealmojiResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteRealmojiResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: DeleteRealmojiResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRealmojiResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRealmojiResponse copyWith(
          void Function(DeleteRealmojiResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteRealmojiResponse))
          as DeleteRealmojiResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteRealmojiResponse() / DeleteRealmojiResponse.new instead')
  static DeleteRealmojiResponse create() => DeleteRealmojiResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteRealmojiResponse._();
  @$core.override
  DeleteRealmojiResponse createEmptyInstance() => DeleteRealmojiResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteRealmojiResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteRealmojiResponse>(
          DeleteRealmojiResponse.$_createMessage);
  static DeleteRealmojiResponse? _defaultInstance;
}

/// A region's day of today, as staff see it.
class PromptRegion extends $pb.GeneratedMessage {
  factory PromptRegion({
    $core.String? region,
    $core.String? date,
    $0.Timestamp? sentAt,
    $core.String? sentBy,
  }) {
    final result = PromptRegion._();
    if (region != null) result.region = region;
    if (date != null) result.date = date;
    if (sentAt != null) result.sentAt = sentAt;
    if (sentBy != null) result.sentBy = sentBy;
    return result;
  }

  PromptRegion._();

  factory PromptRegion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptRegion()..mergeFromBuffer(data, registry);
  factory PromptRegion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptRegion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PromptRegion',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: PromptRegion.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'region')
    ..aOS(2, _omitFieldNames ? '' : 'date')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'sentAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'sentBy')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptRegion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptRegion copyWith(void Function(PromptRegion) updates) =>
      super.copyWith((message) => updates(message as PromptRegion))
          as PromptRegion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PromptRegion() / PromptRegion.new instead')
  static PromptRegion create() => PromptRegion._();
  static $pb.GeneratedMessage $_createMessage() => PromptRegion._();
  @$core.override
  PromptRegion createEmptyInstance() => PromptRegion._();
  @$core.pragma('dart2js:noInline')
  static PromptRegion getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PromptRegion>(
          PromptRegion.$_createMessage);
  static PromptRegion? _defaultInstance;

  /// e.g. "utc+7..+11".
  @$pb.TagNumber(1)
  $core.String get region => $_getSZ(0);
  @$pb.TagNumber(1)
  set region($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRegion() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegion() => $_clearField(1);

  /// Today's date in the region (YYYY-MM-DD).
  @$pb.TagNumber(2)
  $core.String get date => $_getSZ(1);
  @$pb.TagNumber(2)
  set date($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearDate() => $_clearField(2);

  /// When today's prompt went out; unset until then.
  @$pb.TagNumber(3)
  $0.Timestamp get sentAt => $_getN(2);
  @$pb.TagNumber(3)
  set sentAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSentAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearSentAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureSentAt() => $_ensure(2);

  /// The admin who sent it with SendPromptNow; empty when the planner did.
  @$pb.TagNumber(4)
  $core.String get sentBy => $_getSZ(3);
  @$pb.TagNumber(4)
  set sentBy($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSentBy() => $_has(3);
  @$pb.TagNumber(4)
  void clearSentBy() => $_clearField(4);
}

class ListPromptRegionsRequest extends $pb.GeneratedMessage {
  factory ListPromptRegionsRequest() => ListPromptRegionsRequest._();

  ListPromptRegionsRequest._();

  factory ListPromptRegionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptRegionsRequest()..mergeFromBuffer(data, registry);
  factory ListPromptRegionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptRegionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptRegionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListPromptRegionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptRegionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptRegionsRequest copyWith(
          void Function(ListPromptRegionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPromptRegionsRequest))
          as ListPromptRegionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPromptRegionsRequest() / ListPromptRegionsRequest.new instead')
  static ListPromptRegionsRequest create() => ListPromptRegionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPromptRegionsRequest._();
  @$core.override
  ListPromptRegionsRequest createEmptyInstance() =>
      ListPromptRegionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPromptRegionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptRegionsRequest>(
          ListPromptRegionsRequest.$_createMessage);
  static ListPromptRegionsRequest? _defaultInstance;
}

class ListPromptRegionsResponse extends $pb.GeneratedMessage {
  factory ListPromptRegionsResponse({
    $core.Iterable<PromptRegion>? regions,
  }) {
    final result = ListPromptRegionsResponse._();
    if (regions != null) result.regions.addAll(regions);
    return result;
  }

  ListPromptRegionsResponse._();

  factory ListPromptRegionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptRegionsResponse()..mergeFromBuffer(data, registry);
  factory ListPromptRegionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptRegionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptRegionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ListPromptRegionsResponse.$_createMessage)
    ..pPM<PromptRegion>(1, _omitFieldNames ? '' : 'regions',
        subBuilder: PromptRegion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptRegionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptRegionsResponse copyWith(
          void Function(ListPromptRegionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPromptRegionsResponse))
          as ListPromptRegionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPromptRegionsResponse() / ListPromptRegionsResponse.new instead')
  static ListPromptRegionsResponse create() => ListPromptRegionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPromptRegionsResponse._();
  @$core.override
  ListPromptRegionsResponse createEmptyInstance() =>
      ListPromptRegionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPromptRegionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptRegionsResponse>(
          ListPromptRegionsResponse.$_createMessage);
  static ListPromptRegionsResponse? _defaultInstance;

  /// West to east.
  @$pb.TagNumber(1)
  $pb.PbList<PromptRegion> get regions => $_getList(0);
}

class SendPromptNowRequest extends $pb.GeneratedMessage {
  factory SendPromptNowRequest({
    $core.String? region,
  }) {
    final result = SendPromptNowRequest._();
    if (region != null) result.region = region;
    return result;
  }

  SendPromptNowRequest._();

  factory SendPromptNowRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPromptNowRequest()..mergeFromBuffer(data, registry);
  factory SendPromptNowRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPromptNowRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendPromptNowRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: SendPromptNowRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'region')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPromptNowRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPromptNowRequest copyWith(void Function(SendPromptNowRequest) updates) =>
      super.copyWith((message) => updates(message as SendPromptNowRequest))
          as SendPromptNowRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendPromptNowRequest() / SendPromptNowRequest.new instead')
  static SendPromptNowRequest create() => SendPromptNowRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendPromptNowRequest._();
  @$core.override
  SendPromptNowRequest createEmptyInstance() => SendPromptNowRequest._();
  @$core.pragma('dart2js:noInline')
  static SendPromptNowRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendPromptNowRequest>(
          SendPromptNowRequest.$_createMessage);
  static SendPromptNowRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get region => $_getSZ(0);
  @$pb.TagNumber(1)
  set region($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRegion() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegion() => $_clearField(1);
}

class SendPromptNowResponse extends $pb.GeneratedMessage {
  factory SendPromptNowResponse({
    PromptRegion? region,
  }) {
    final result = SendPromptNowResponse._();
    if (region != null) result.region = region;
    return result;
  }

  SendPromptNowResponse._();

  factory SendPromptNowResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPromptNowResponse()..mergeFromBuffer(data, registry);
  factory SendPromptNowResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPromptNowResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendPromptNowResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: SendPromptNowResponse.$_createMessage)
    ..aOM<PromptRegion>(1, _omitFieldNames ? '' : 'region',
        subBuilder: PromptRegion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPromptNowResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPromptNowResponse copyWith(
          void Function(SendPromptNowResponse) updates) =>
      super.copyWith((message) => updates(message as SendPromptNowResponse))
          as SendPromptNowResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendPromptNowResponse() / SendPromptNowResponse.new instead')
  static SendPromptNowResponse create() => SendPromptNowResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendPromptNowResponse._();
  @$core.override
  SendPromptNowResponse createEmptyInstance() => SendPromptNowResponse._();
  @$core.pragma('dart2js:noInline')
  static SendPromptNowResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendPromptNowResponse>(
          SendPromptNowResponse.$_createMessage);
  static SendPromptNowResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PromptRegion get region => $_getN(0);
  @$pb.TagNumber(1)
  set region(PromptRegion value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRegion() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegion() => $_clearField(1);
  @$pb.TagNumber(1)
  PromptRegion ensureRegion() => $_ensure(0);
}

enum MomentsEvent_Event {
  prompt,
  friendPosted,
  deleted,
  reactionsChanged,
  notSet
}

/// Realtime pushes of this domain (tokuly.realtime.v1.Event).
class MomentsEvent extends $pb.GeneratedMessage {
  factory MomentsEvent({
    MomentDay? prompt,
    MomentRef? friendPosted,
    MomentRef? deleted,
    ReactionsChanged? reactionsChanged,
  }) {
    final result = MomentsEvent._();
    if (prompt != null) result.prompt = prompt;
    if (friendPosted != null) result.friendPosted = friendPosted;
    if (deleted != null) result.deleted = deleted;
    if (reactionsChanged != null) result.reactionsChanged = reactionsChanged;
    return result;
  }

  MomentsEvent._();

  factory MomentsEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentsEvent()..mergeFromBuffer(data, registry);
  factory MomentsEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentsEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, MomentsEvent_Event>
      _MomentsEvent_EventByTag = {
    1: MomentsEvent_Event.prompt,
    2: MomentsEvent_Event.friendPosted,
    3: MomentsEvent_Event.deleted,
    4: MomentsEvent_Event.reactionsChanged,
    0: MomentsEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MomentsEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: MomentsEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOM<MomentDay>(1, _omitFieldNames ? '' : 'prompt',
        subBuilder: MomentDay.$_createMessage)
    ..aOM<MomentRef>(2, _omitFieldNames ? '' : 'friendPosted',
        subBuilder: MomentRef.$_createMessage)
    ..aOM<MomentRef>(3, _omitFieldNames ? '' : 'deleted',
        subBuilder: MomentRef.$_createMessage)
    ..aOM<ReactionsChanged>(4, _omitFieldNames ? '' : 'reactionsChanged',
        subBuilder: ReactionsChanged.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentsEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentsEvent copyWith(void Function(MomentsEvent) updates) =>
      super.copyWith((message) => updates(message as MomentsEvent))
          as MomentsEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MomentsEvent() / MomentsEvent.new instead')
  static MomentsEvent create() => MomentsEvent._();
  static $pb.GeneratedMessage $_createMessage() => MomentsEvent._();
  @$core.override
  MomentsEvent createEmptyInstance() => MomentsEvent._();
  @$core.pragma('dart2js:noInline')
  static MomentsEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MomentsEvent>(
          MomentsEvent.$_createMessage);
  static MomentsEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  MomentsEvent_Event whichEvent() => _MomentsEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// 「いまの瞬間を撮ろう!」: the region's prompt went out. To everyone in
  /// the region who takes prompts and has no day of that date yet.
  @$pb.TagNumber(1)
  MomentDay get prompt => $_getN(0);
  @$pb.TagNumber(1)
  set prompt(MomentDay value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrompt() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrompt() => $_clearField(1);
  @$pb.TagNumber(1)
  MomentDay ensurePrompt() => $_ensure(0);

  /// A friend posted (to the audience of the moment); fetch it to see it
  /// as you may.
  @$pb.TagNumber(2)
  MomentRef get friendPosted => $_getN(1);
  @$pb.TagNumber(2)
  set friendPosted(MomentRef value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFriendPosted() => $_has(1);
  @$pb.TagNumber(2)
  void clearFriendPosted() => $_clearField(2);
  @$pb.TagNumber(2)
  MomentRef ensureFriendPosted() => $_ensure(1);

  /// A moment the receiver could see was deleted.
  @$pb.TagNumber(3)
  MomentRef get deleted => $_getN(2);
  @$pb.TagNumber(3)
  set deleted(MomentRef value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDeleted() => $_has(2);
  @$pb.TagNumber(3)
  void clearDeleted() => $_clearField(3);
  @$pb.TagNumber(3)
  MomentRef ensureDeleted() => $_ensure(2);

  /// The reactions on one of the receiver's moments changed.
  @$pb.TagNumber(4)
  ReactionsChanged get reactionsChanged => $_getN(3);
  @$pb.TagNumber(4)
  set reactionsChanged(ReactionsChanged value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReactionsChanged() => $_has(3);
  @$pb.TagNumber(4)
  void clearReactionsChanged() => $_clearField(4);
  @$pb.TagNumber(4)
  ReactionsChanged ensureReactionsChanged() => $_ensure(3);
}

class MomentRef extends $pb.GeneratedMessage {
  factory MomentRef({
    $core.String? momentId,
    $core.String? authorId,
  }) {
    final result = MomentRef._();
    if (momentId != null) result.momentId = momentId;
    if (authorId != null) result.authorId = authorId;
    return result;
  }

  MomentRef._();

  factory MomentRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentRef()..mergeFromBuffer(data, registry);
  factory MomentRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MomentRef()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MomentRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: MomentRef.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..aOS(2, _omitFieldNames ? '' : 'authorId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MomentRef copyWith(void Function(MomentRef) updates) =>
      super.copyWith((message) => updates(message as MomentRef)) as MomentRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MomentRef() / MomentRef.new instead')
  static MomentRef create() => MomentRef._();
  static $pb.GeneratedMessage $_createMessage() => MomentRef._();
  @$core.override
  MomentRef createEmptyInstance() => MomentRef._();
  @$core.pragma('dart2js:noInline')
  static MomentRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MomentRef>(MomentRef.$_createMessage);
  static MomentRef? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get authorId => $_getSZ(1);
  @$pb.TagNumber(2)
  set authorId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAuthorId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuthorId() => $_clearField(2);
}

class ReactionsChanged extends $pb.GeneratedMessage {
  factory ReactionsChanged({
    $core.String? momentId,
    $core.int? reactionCount,
  }) {
    final result = ReactionsChanged._();
    if (momentId != null) result.momentId = momentId;
    if (reactionCount != null) result.reactionCount = reactionCount;
    return result;
  }

  ReactionsChanged._();

  factory ReactionsChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionsChanged()..mergeFromBuffer(data, registry);
  factory ReactionsChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReactionsChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReactionsChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.moments.v1'),
      createEmptyInstance: ReactionsChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'momentId')
    ..aI(2, _omitFieldNames ? '' : 'reactionCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionsChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReactionsChanged copyWith(void Function(ReactionsChanged) updates) =>
      super.copyWith((message) => updates(message as ReactionsChanged))
          as ReactionsChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReactionsChanged() / ReactionsChanged.new instead')
  static ReactionsChanged create() => ReactionsChanged._();
  static $pb.GeneratedMessage $_createMessage() => ReactionsChanged._();
  @$core.override
  ReactionsChanged createEmptyInstance() => ReactionsChanged._();
  @$core.pragma('dart2js:noInline')
  static ReactionsChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReactionsChanged>(
          ReactionsChanged.$_createMessage);
  static ReactionsChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get momentId => $_getSZ(0);
  @$pb.TagNumber(1)
  set momentId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMomentId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMomentId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get reactionCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set reactionCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReactionCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearReactionCount() => $_clearField(2);
}

/// The daily moment, friends' moments, the map and the calendar.
///
/// A moment the caller may not see is MOMENT_NOT_FOUND: someone else's that is
/// not of its owner's current day, not shared with the caller (friends, or the
/// owner's close friends), or of an owner on either side of a block,
/// suspended or deleted.
class MomentServiceApi {
  final $pb.RpcClient _client;

  MomentServiceApi(this._client);

  /// The caller's day: whether the prompt went out in their region, when,
  /// until when a moment is on time, their own moment and whether friends'
  /// moments are unlocked.
  $async.Future<GetTodayResponse> getToday(
          $pb.ClientContext? ctx, GetTodayRequest request) =>
      _client.invoke<GetTodayResponse>(
          ctx, 'MomentService', 'GetToday', request, GetTodayResponse());

  /// Posts the caller's moment of their current day: the back and front
  /// pictures (uploads of ASSET_PURPOSE_MOMENT, ready), an optional caption
  /// and location, and how many times the caller retook it.
  /// Errors: NO_PROMPT_YET (no prompt has reached the caller yet), ALREADY_POSTED
  /// (one moment per day, a deleted one included), ASSET_NOT_FOUND /
  /// ASSET_WRONG_PURPOSE / ASSET_NOT_READY (the asset reasons of
  /// `tokuly.media.v1`), SAME_PICTURE (front and back are one upload),
  /// INVALID_CAPTION (more than 100 characters, or a line
  /// break), INVALID_LOCATION, INVALID_RETAKES (not 0–99), INVALID_AUDIENCE,
  /// RATE_LIMITED.
  $async.Future<PostMomentResponse> postMoment(
          $pb.ClientContext? ctx, PostMomentRequest request) =>
      _client.invoke<PostMomentResponse>(
          ctx, 'MomentService', 'PostMoment', request, PostMomentResponse());

  /// Deletes one of the caller's moments. The day stays used: no second
  /// moment that day.
  /// Errors: MOMENT_NOT_FOUND (not the caller's).
  $async.Future<DeleteMomentResponse> deleteMoment(
          $pb.ClientContext? ctx, DeleteMomentRequest request) =>
      _client.invoke<DeleteMomentResponse>(ctx, 'MomentService', 'DeleteMoment',
          request, DeleteMomentResponse());

  /// One moment, as the caller sees it (locked or not).
  /// Errors: MOMENT_NOT_FOUND.
  $async.Future<GetMomentResponse> getMoment(
          $pb.ClientContext? ctx, GetMomentRequest request) =>
      _client.invoke<GetMomentResponse>(
          ctx, 'MomentService', 'GetMoment', request, GetMomentResponse());

  /// Friends' moments of their current day that the caller may see, newest
  /// first. Locked until the caller has posted (`unlocked`).
  $async.Future<ListFriendMomentsResponse> listFriendMoments(
          $pb.ClientContext? ctx, ListFriendMomentsRequest request) =>
      _client.invoke<ListFriendMomentsResponse>(ctx, 'MomentService',
          'ListFriendMoments', request, ListFriendMomentsResponse());

  /// Friends' moments of their current day with a location the caller may
  /// see, for the map; empty while locked. At most 500.
  $async.Future<ListMapMomentsResponse> listMapMoments(
          $pb.ClientContext? ctx, ListMapMomentsRequest request) =>
      _client.invoke<ListMapMomentsResponse>(ctx, 'MomentService',
          'ListMapMoments', request, ListMapMomentsResponse());

  /// The caller's own moments of one month, one per day, by the day they
  /// belong to.
  /// Errors: INVALID_MONTH.
  $async.Future<GetCalendarResponse> getCalendar(
          $pb.ClientContext? ctx, GetCalendarRequest request) =>
      _client.invoke<GetCalendarResponse>(
          ctx, 'MomentService', 'GetCalendar', request, GetCalendarResponse());
  $async.Future<GetMomentSettingsResponse> getMomentSettings(
          $pb.ClientContext? ctx, GetMomentSettingsRequest request) =>
      _client.invoke<GetMomentSettingsResponse>(ctx, 'MomentService',
          'GetMomentSettings', request, GetMomentSettingsResponse());

  /// Changes the caller's settings; unset fields stay as they are.
  /// Errors: INVALID_AUDIENCE, RATE_LIMITED.
  $async.Future<UpdateMomentSettingsResponse> updateMomentSettings(
          $pb.ClientContext? ctx, UpdateMomentSettingsRequest request) =>
      _client.invoke<UpdateMomentSettingsResponse>(ctx, 'MomentService',
          'UpdateMomentSettings', request, UpdateMomentSettingsResponse());
}

/// Reactions and the caller's RealMoji library.
///
/// Reacting needs the moment to be visible and unlocked to the caller
/// (MOMENT_NOT_FOUND, MOMENT_LOCKED); the owner cannot react to their own
/// (OWN_MOMENT).
class MomentReactionServiceApi {
  final $pb.RpcClient _client;

  MomentReactionServiceApi(this._client);

  /// Reacts to a moment, replacing the caller's earlier reaction. With a
  /// RealMoji the picture is the one in the caller's library at this
  /// moment (a later change of the library does not change the reaction);
  /// REALMOJI_EMOJI_INSTANT takes a picture taken just now (`asset_id`,
  /// ASSET_PURPOSE_REALMOJI) instead. The owner is told.
  /// Errors: MOMENT_NOT_FOUND, MOMENT_LOCKED, OWN_MOMENT, INVALID_REACTION
  /// (neither or an unknown emoji), NO_REALMOJI (none in the library for that
  /// emoji), ASSET_NOT_FOUND / ASSET_WRONG_PURPOSE / ASSET_NOT_READY,
  /// STAMP_NOT_USABLE, RATE_LIMITED.
  $async.Future<ReactResponse> react(
          $pb.ClientContext? ctx, ReactRequest request) =>
      _client.invoke<ReactResponse>(
          ctx, 'MomentReactionService', 'React', request, ReactResponse());

  /// Takes the caller's reaction back, whether or not they still see the
  /// moment. Nothing to take back succeeds.
  $async.Future<RemoveReactionResponse> removeReaction(
          $pb.ClientContext? ctx, RemoveReactionRequest request) =>
      _client.invoke<RemoveReactionResponse>(ctx, 'MomentReactionService',
          'RemoveReaction', request, RemoveReactionResponse());

  /// Who reacted to a moment, newest first, without people on either side
  /// of a block with the caller.
  /// Errors: MOMENT_NOT_FOUND, MOMENT_LOCKED.
  $async.Future<ListReactionsResponse> listReactions(
          $pb.ClientContext? ctx, ListReactionsRequest request) =>
      _client.invoke<ListReactionsResponse>(ctx, 'MomentReactionService',
          'ListReactions', request, ListReactionsResponse());

  /// The caller's RealMoji library: at most one picture per emoji (not for
  /// REALMOJI_EMOJI_INSTANT).
  $async.Future<ListRealmojisResponse> listRealmojis(
          $pb.ClientContext? ctx, ListRealmojisRequest request) =>
      _client.invoke<ListRealmojisResponse>(ctx, 'MomentReactionService',
          'ListRealmojis', request, ListRealmojisResponse());

  /// Puts a selfie (ASSET_PURPOSE_REALMOJI, ready) into the library for an
  /// emoji, replacing the one before.
  /// Errors: INVALID_REACTION,
  /// ASSET_NOT_FOUND / ASSET_WRONG_PURPOSE / ASSET_NOT_READY, RATE_LIMITED.
  $async.Future<SetRealmojiResponse> setRealmoji(
          $pb.ClientContext? ctx, SetRealmojiRequest request) =>
      _client.invoke<SetRealmojiResponse>(ctx, 'MomentReactionService',
          'SetRealmoji', request, SetRealmojiResponse());

  /// Removes a library entry; reactions made with it keep their picture.
  $async.Future<DeleteRealmojiResponse> deleteRealmoji(
          $pb.ClientContext? ctx, DeleteRealmojiRequest request) =>
      _client.invoke<DeleteRealmojiResponse>(ctx, 'MomentReactionService',
          'DeleteRealmoji', request, DeleteRealmojiResponse());
}

/// The prompt regions, for operators. Every RPC needs the `admin` role.
class MomentAdminServiceApi {
  final $pb.RpcClient _client;

  MomentAdminServiceApi(this._client);

  /// The six regions with their day of today: its date, and whether its
  /// prompt went out, when and on whose word. A prompt not yet sent keeps
  /// its drawn time to itself.
  $async.Future<ListPromptRegionsResponse> listPromptRegions(
          $pb.ClientContext? ctx, ListPromptRegionsRequest request) =>
      _client.invoke<ListPromptRegionsResponse>(ctx, 'MomentAdminService',
          'ListPromptRegions', request, ListPromptRegionsResponse());

  /// Sends a region's prompt of today now instead of at its drawn time: the
  /// day starts as the planner's job starts it and the region is told in
  /// the background. Once per region and date, whoever sends it; a day that
  /// was skipped (workers were down) may still go out this way.
  /// Errors: REGION_NOT_FOUND, PROMPT_ALREADY_SENT.
  $async.Future<SendPromptNowResponse> sendPromptNow(
          $pb.ClientContext? ctx, SendPromptNowRequest request) =>
      _client.invoke<SendPromptNowResponse>(ctx, 'MomentAdminService',
          'SendPromptNow', request, SendPromptNowResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
